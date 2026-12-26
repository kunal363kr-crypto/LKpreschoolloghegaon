import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDemoSlotMutation,
  getAdminDemoTrusteesToShow,
  resolveLeadership,
} from './trustees';
import type { Teacher } from '../types/school';

const baseProfile = {
  centreHead: 'Vikas Mogadpalli',
  centreHeadMessage: 'Welcome message.',
};

test('resolveLeadership returns Vikas and 4 demo trustees when Firestore has no trustees', () => {
  const res = resolveLeadership([], baseProfile, true);
  assert.equal(res.primaryTrustee.name, 'Vikas Mogadpalli');
  assert.equal(res.primaryTrustee.role, 'Main Trustee');
  assert.equal(res.extraTrustees.length, 4);
  assert.equal(res.extraTrustees[0].name, 'Demo');
  assert.equal(res.extraTrustees[0].qualification, 'Demo');
  assert.equal(res.hasSavedTrustees, false);
});

test('resolveLeadership hides principal when showPrincipal is false', () => {
  const res = resolveLeadership([], baseProfile, false);
  assert.equal(res.displayPrincipal, null);
  assert.equal(res.extraTrustees.length, 4);
});

test('resolveLeadership keeps existing saved trustee and pads remaining slots up to 4 demo cards', () => {
  const saved: Teacher[] = [
    {
      id: 'existing-demo',
      name: 'demo',
      role: 'Trustee',
      qualification: 'ba',
      experience: '9+ yrs',
      bio: '',
      photoUrl: '',
      sortOrder: 3,
      isVisible: true,
    },
  ];
  const res = resolveLeadership(saved, baseProfile, true);
  assert.equal(res.primaryTrustee.name, 'Vikas Mogadpalli');
  assert.equal(res.extraTrustees.length, 4);
  assert.equal(res.extraTrustees[0].name, 'demo');
  assert.equal(res.extraTrustees[1].name, 'Demo');
  assert.equal(res.extraTrustees[2].name, 'Demo');
  assert.equal(res.extraTrustees[3].name, 'Demo');
});

test('resolveLeadership shows zero demo fillers once 4 non-Vikas trustees exist in Firestore', () => {
  const saved: Teacher[] = [1, 2, 3, 4].map((n) => ({
    id: `t-${n}`,
    name: `Trustee ${n}`,
    role: 'Trustee',
    qualification: 'MBA',
    experience: '10 yrs',
    bio: 'Real bio',
    photoUrl: '',
    sortOrder: n + 2,
    isVisible: true,
  }));
  const res = resolveLeadership(saved, baseProfile, true);
  assert.equal(res.extraTrustees.length, 4);
  assert.equal(res.extraTrustees.every((t) => t.name.startsWith('Trustee ')), true);
  assert.equal(getAdminDemoTrusteesToShow(saved).length, 0);
});

test('buildDemoSlotMutation marks deleted demo slot hidden cleanly', () => {
  const demo: Teacher = {
    id: 'demo-trustee-2',
    name: 'Demo',
    role: 'Trustee',
    qualification: 'Demo',
    experience: 'Demo',
    bio: 'Demo',
    photoUrl: '',
    sortOrder: 4,
    isVisible: true,
  };
  assert.equal(buildDemoSlotMutation(demo, 'delete').isVisible, false);
  assert.equal(buildDemoSlotMutation(demo, 'save').isVisible, true);
});
