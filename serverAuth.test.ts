import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractBearerToken,
  getCredentialStatus,
  hashPasswordWithScrypt,
  isAllowedAdminEmail,
  sha256TimingSafeEqual,
  validateAdminSetupInput,
  verifyAdminLogin,
  verifyScryptPassword,
} from './serverAuth.ts';

test('isAllowedAdminEmail permits strictly the three authorized admin logins only', () => {
  assert.equal(isAllowedAdminEmail('kunal363kr@gmail.com'), true);
  assert.equal(isAllowedAdminEmail('  VIKASMOGADPALLI@GMAIL.COM  '), true);
  assert.equal(isAllowedAdminEmail('LONDONKIDSADMIN'), true);
  assert.equal(isAllowedAdminEmail('londonkidsadmin'), true);
  assert.equal(isAllowedAdminEmail('other@gmail.com'), false);
  assert.equal(isAllowedAdminEmail('SCHOOL_ADMIN'), false);
  assert.equal(isAllowedAdminEmail(''), false);
});

test('validateAdminSetupInput accepts only the three allowed logins and strong passwords', () => {
  assert.equal(validateAdminSetupInput('SCHOOL_ADMIN', 'StrongPass#1').ok, false);
  assert.equal(validateAdminSetupInput('intruder@gmail.com', 'StrongPass#1').ok, false);
  assert.equal(validateAdminSetupInput('kunal363kr@gmail.com', 'short').ok, false);

  const validEmail = validateAdminSetupInput('  KUNAL363KR@gmail.com  ', 'StrongPass#1');
  assert.equal(validEmail.ok, true);
  if (validEmail.ok) {
    assert.equal(validEmail.adminId, 'kunal363kr@gmail.com');
  }

  const validId = validateAdminSetupInput('londonkidsadmin', 'StrongPass#1');
  assert.equal(validId.ok, true);
  if (validId.ok) {
    assert.equal(validId.adminId, 'LONDONKIDSADMIN');
  }
});

test('scrypt hashing and verification accept valid password and reject wrong password', () => {
  const cred = hashPasswordWithScrypt('LONDONKIDSADMIN', 'ExamplePass#99');
  assert.equal(cred.adminId, 'LONDONKIDSADMIN');
  assert.notEqual(cred.hashHex, 'ExamplePass#99');
  assert.equal(cred.saltHex.length, 32);
  assert.equal(verifyScryptPassword(cred, 'ExamplePass#99'), true);
  assert.equal(verifyScryptPassword(cred, 'WrongPass#99'), false);
  assert.equal(verifyScryptPassword(cred, ''), false);
});

test('env credentials take precedence and non-allowlisted accounts are always denied', () => {
  const claimed = hashPasswordWithScrypt('kunal363kr@gmail.com', 'ClaimedPass#1');

  const statusUnset = getCredentialStatus(undefined, undefined, null);
  assert.equal(statusUnset.needsSetup, true);
  assert.equal(statusUnset.mode, 'unconfigured');

  const statusClaimed = getCredentialStatus('', '', claimed);
  assert.equal(statusClaimed.needsSetup, false);
  assert.equal(statusClaimed.mode, 'claimed');

  const statusEnv = getCredentialStatus('LONDONKIDSADMIN', 'EnvSecret#2', claimed);
  assert.equal(statusEnv.needsSetup, false);
  assert.equal(statusEnv.mode, 'env');

  // Claimed credentials must be rejected once env secrets are configured
  const claimedAttempt = verifyAdminLogin({
    adminId: 'kunal363kr@gmail.com',
    password: 'ClaimedPass#1',
    envAdminId: 'LONDONKIDSADMIN',
    envPassword: 'EnvSecret#2',
    claimed,
  });
  assert.equal(claimedAttempt.ok, false);

  // Even a matching env secret for a fourth account is strictly blocked
  const fourthAccountAttempt = verifyAdminLogin({
    adminId: 'other@gmail.com',
    password: 'EnvSecret#2',
    envAdminId: 'other@gmail.com',
    envPassword: 'EnvSecret#2',
    claimed,
  });
  assert.equal(fourthAccountAttempt.ok, false);

  // Env credentials succeed for LONDONKIDSADMIN (case-insensitive ID, case-sensitive password)
  const envAttempt = verifyAdminLogin({
    adminId: 'londonkidsadmin',
    password: 'EnvSecret#2',
    envAdminId: 'LONDONKIDSADMIN',
    envPassword: 'EnvSecret#2',
    claimed,
  });
  assert.equal(envAttempt.ok, true);
  if (envAttempt.ok) {
    assert.equal(envAttempt.mode, 'env');
    assert.equal(envAttempt.adminId, 'LONDONKIDSADMIN');
  }

  const wrongCasePassword = verifyAdminLogin({
    adminId: 'LONDONKIDSADMIN',
    password: 'envsecret#2',
    envAdminId: 'LONDONKIDSADMIN',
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
