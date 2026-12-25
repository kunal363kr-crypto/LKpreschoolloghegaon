import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractBearerToken,
  getCredentialStatus,
  hashPasswordWithScrypt,
  sha256TimingSafeEqual,
  validateAdminSetupInput,
  verifyAdminLogin,
  verifyScryptPassword,
} from './serverAuth.ts';

test('validateAdminSetupInput validates lengths and allowed characters', () => {
  assert.equal(validateAdminSetupInput('ab', 'StrongPass#1').ok, false);
  assert.equal(validateAdminSetupInput('SCHOOL_ADMIN', 'short').ok, false);
  assert.equal(validateAdminSetupInput('bad id!', 'StrongPass#1').ok, false);
  const valid = validateAdminSetupInput('  SCHOOL_ADMIN  ', 'StrongPass#1');
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.adminId, 'SCHOOL_ADMIN');
  }
});

test('scrypt hashing and verification accept valid password and reject wrong password', () => {
  const cred = hashPasswordWithScrypt('SCHOOL_ADMIN', 'ExamplePass#99');
  assert.notEqual(cred.hashHex, 'ExamplePass#99');
  assert.equal(cred.saltHex.length, 32);
  assert.equal(verifyScryptPassword(cred, 'ExamplePass#99'), true);
  assert.equal(verifyScryptPassword(cred, 'WrongPass#99'), false);
  assert.equal(verifyScryptPassword(cred, ''), false);
});

test('env credentials take precedence over claimed first-run credential', () => {
  const claimed = hashPasswordWithScrypt('CLAIMED_ADMIN', 'ClaimedPass#1');

  const statusUnset = getCredentialStatus(undefined, undefined, null);
  assert.equal(statusUnset.needsSetup, true);
  assert.equal(statusUnset.mode, 'unconfigured');

  const statusClaimed = getCredentialStatus('', '', claimed);
  assert.equal(statusClaimed.needsSetup, false);
  assert.equal(statusClaimed.mode, 'claimed');

  const statusEnv = getCredentialStatus('ENV_ADMIN', 'EnvSecret#2', claimed);
  assert.equal(statusEnv.needsSetup, false);
  assert.equal(statusEnv.mode, 'env');

  // Claimed credentials must be rejected once env secrets are configured
  const claimedAttempt = verifyAdminLogin({
    adminId: 'CLAIMED_ADMIN',
    password: 'ClaimedPass#1',
    envAdminId: 'ENV_ADMIN',
    envPassword: 'EnvSecret#2',
    claimed,
  });
  assert.equal(claimedAttempt.ok, false);

  // Env credentials succeed (case-insensitive ID, case-sensitive password)
  const envAttempt = verifyAdminLogin({
    adminId: 'env_admin',
    password: 'EnvSecret#2',
    envAdminId: 'ENV_ADMIN',
    envPassword: 'EnvSecret#2',
    claimed,
  });
  assert.equal(envAttempt.ok, true);
  if (envAttempt.ok) assert.equal(envAttempt.mode, 'env');

  const wrongCasePassword = verifyAdminLogin({
    adminId: 'ENV_ADMIN',
    password: 'envsecret#2',
    envAdminId: 'ENV_ADMIN',
    envPassword: 'EnvSecret#2',
    claimed,
  });
  assert.equal(wrongCasePassword.ok, false);
});

test('extractBearerToken and sha256TimingSafeEqual behave safely', () => {
  assert.equal(extractBearerToken(undefined), '');
  assert.equal(extractBearerToken('Basic abc123'), '');
  assert.equal(extractBearerToken('Bearer tok_12345'), 'tok_12345');
  assert.equal(sha256TimingSafeEqual('alpha', 'alpha'), true);
  assert.equal(sha256TimingSafeEqual('alpha', 'beta'), false);
});
