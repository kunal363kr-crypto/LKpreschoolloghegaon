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

test('resolveLeadership returns Vikas and 3 official Hitarth Managing Trustees when Firestore has no trustees', () => {
  const res = resolveLeadership([], baseProfile, true);
  assert.equal(res.primaryTrustee.name, 'Vikas Mogadpalli');
  assert.equal(res.primaryTrustee.role, 'Main Trustee');
  assert.equal(res.primaryTrustee.qualification, 'M.Sc., B.Ed, UGC-NET, Ph.d.');
  assert.equal(res.extraTrustees.length, 3);
  assert.equal(res.extraTrustees[0].name, 'Dr. Kailas Tehare');
  assert.equal(res.extraTrustees[1].name, 'Mr. Sanjay Gaikwad');
  assert.equal(res.extraTrustees[2].name, 'Namrata Lokhande - Mogadpalli');
  assert.equal(res.hasSavedTrustees, false);
});

test('resolveLeadership hides principal when showPrincipal is false', () => {
  const res = resolveLeadership([], baseProfile, false);
  assert.equal(res.displayPrincipal, null);
  assert.equal(res.extraTrustees.length, 3);
});

test('resolveLeadership enriches saved Firestore trustees and fills only missing official trustee', () => {
  const saved: Teacher[] = [
    {
      id: 'demo-trustee-1',
      name: 'Prof. Sanjay Gaikwad Trustee',
      role: 'Trustee',
      qualification: '',
      experience: '',
      bio: '',
      photoUrl: '/api/media/sanjay',
      sortOrder: 1,
      isVisible: true,
    },
    {
      id: 'tch-kailas',
      name: 'Dr Kailas Tehare',
      role: 'Trustee',
      qualification: '',
      experience: '',
      bio: '',
      photoUrl: '/api/media/kailas',
      sortOrder: 2,
      isVisible: true,
    },
  ];
  const res = resolveLeadership(saved, baseProfile, true);
  assert.equal(res.primaryTrustee.name, 'Vikas Mogadpalli');
  assert.equal(res.extraTrustees.length, 3);
  assert.equal(res.extraTrustees[0].qualification, 'M.Sc., CSIR-NET');
  assert.equal(res.extraTrustees[0].role, 'Managing Trustee');
  assert.equal(res.extraTrustees[1].qualification, 'M.Sc., B.Ed., M. Phil, Ph.d., Postdoctrate');
  assert.equal(res.extraTrustees[2].name, 'Namrata Lokhande - Mogadpalli');
});

test('resolveLeadership shows zero fillers once 3 non-Vikas trustees exist in Firestore', () => {
  const saved: Teacher[] = [1, 2, 3].map((n) => ({
    id: `t-${n}`,
    name: `Trustee ${n}`,
    role: 'Managing Trustee',
    qualification: 'MBA',
    experience: '10 yrs',
    bio: 'Real bio',
    photoUrl: '',
    sortOrder: n + 2,
    isVisible: true,
  }));
  const res = resolveLeadership(saved, baseProfile, true);
  assert.equal(res.extraTrustees.length, 3);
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
