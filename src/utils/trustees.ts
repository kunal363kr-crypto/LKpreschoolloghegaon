import { CENTRE_HEAD_INFO, DEFAULT_DEMO_TRUSTEES, PRINCIPAL_INFO } from '../data/defaults';
import type { SchoolProfile, Teacher } from '../types/school';

export const PRIMARY_TRUSTEE_DEFAULT_ID = 'trustee-vikas-mogadpalli';
export const TARGET_EXTRA_TRUSTEES = 4;

export interface DisplayLeader {
  id: string;
  name: string;
  role: string;
  qualification: string;
  experience: string;
  bio: string;
  photoUrl: string;
  isDefault?: boolean;
}

export function isPrincipalRole(role: string): boolean {
  return role.toLowerCase().includes('principal');
}

export function isTrusteeRole(role: string): boolean {
  const lower = role.toLowerCase();
  return lower.includes('trustee') || lower.includes('centre head') || lower.includes('center head');
}

export function isPrimaryVikasRecord(teacher: Teacher): boolean {
  return (
    teacher.id === PRIMARY_TRUSTEE_DEFAULT_ID ||
    teacher.name.toLowerCase().includes('vikas')
  );
}

/**
 * Returns the remaining default Demo Trustee slots needed so there are always
 * 4 additional trustee cards (excluding Vikas) ready to display and edit.
 */
export function getAdminDemoTrusteesToShow(teachers: Teacher[]): Teacher[] {
  const allNonVikasTrustees = teachers.filter(
    (t) => isTrusteeRole(t.role) && !isPrimaryVikasRecord(t),
  );
  const existingIds = new Set(allNonVikasTrustees.map((t) => t.id));
  const needed = Math.max(0, TARGET_EXTRA_TRUSTEES - allNonVikasTrustees.length);
  if (needed === 0) return [];
  return DEFAULT_DEMO_TRUSTEES.filter((d) => !existingIds.has(d.id)).slice(0, needed);
}

export function resolveLeadership(
  teachers: Teacher[],
  profile: Pick<SchoolProfile, 'centreHead' | 'centreHeadMessage'>,
  showPrincipal: boolean,
): {
  displayPrincipal: DisplayLeader | null;
  primaryTrustee: DisplayLeader;
  extraTrustees: DisplayLeader[];
  hasSavedTrustees: boolean;
} {
  const principalRecord = teachers.find((t) => isPrincipalRole(t.role) && t.isVisible !== false);
  const displayPrincipal: DisplayLeader | null = showPrincipal
    ? principalRecord
      ? {
          id: principalRecord.id,
          name: principalRecord.name,
          role: principalRecord.role,
          qualification: principalRecord.qualification,
          experience: principalRecord.experience,
          bio:
            principalRecord.bio ||
            'Leads daily classroom routines, activity-based learning, celebrations, and warm parent coordination at London Kids Preschool, Lohegaon.',
          photoUrl: principalRecord.photoUrl || PRINCIPAL_INFO.photoUrl,
        }
      : {
          id: 'default-principal',
          name: PRINCIPAL_INFO.name,
          role: PRINCIPAL_INFO.role,
          qualification: '',
          experience: '',
          bio: 'Leads daily classroom routines, activity-based learning, celebrations, and warm parent coordination at London Kids Preschool, Lohegaon.',
          photoUrl: PRINCIPAL_INFO.photoUrl,
          isDefault: true,
        }
    : null;

  const allTrusteeDocs = teachers
    .filter((t) => isTrusteeRole(t.role))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const hasSavedTrustees = allTrusteeDocs.length > 0;

  const vikasRecord = allTrusteeDocs.find((t) => isPrimaryVikasRecord(t));
  const primaryTrustee: DisplayLeader = vikasRecord
    ? {
        id: vikasRecord.id,
        name: vikasRecord.name,
        role:
          !vikasRecord.role.trim() ||
          vikasRecord.role.trim().toLowerCase() === 'trustee' ||
          vikasRecord.role.toLowerCase().includes('head')
            ? 'Main Trustee'
            : vikasRecord.role,
        qualification: vikasRecord.qualification,
        experience: vikasRecord.experience,
        bio: vikasRecord.bio || profile.centreHeadMessage,
        photoUrl: vikasRecord.photoUrl || CENTRE_HEAD_INFO.photoUrl,
      }
    : {
        id: PRIMARY_TRUSTEE_DEFAULT_ID,
        name: profile.centreHead || CENTRE_HEAD_INFO.name,
        role: 'Main Trustee',
        qualification: '',
        experience: '',
        bio: profile.centreHeadMessage,
        photoUrl: CENTRE_HEAD_INFO.photoUrl,
        isDefault: true,
      };

  const savedExtraVisible = allTrusteeDocs
    .filter((t) => t.isVisible !== false)
    .filter((t) => !vikasRecord || t.id !== vikasRecord.id)
    .filter((t) => vikasRecord || !isPrimaryVikasRecord(t));

  const demoFillers = getAdminDemoTrusteesToShow(allTrusteeDocs).map((t) => ({
    id: t.id,
    name: t.name,
    role: t.role,
    qualification: t.qualification,
    experience: t.experience,
    bio: t.bio,
    photoUrl: t.photoUrl,
    isDefault: true,
  }));

  const extraTrustees: DisplayLeader[] = [
    ...savedExtraVisible.map((t) => ({
      id: t.id,
      name: t.name,
      role: t.role.toLowerCase().includes('head') ? 'Trustee' : t.role,
      qualification: t.qualification,
      experience: t.experience,
      bio: t.bio,
      photoUrl: t.photoUrl,
    })),
    ...demoFillers,
  ];

  return {
    displayPrincipal,
    primaryTrustee,
    extraTrustees,
    hasSavedTrustees,
  };
}

export function buildDefaultVikasTeacher(
  profile?: Pick<SchoolProfile, 'centreHead' | 'centreHeadMessage'>,
): Teacher {
  return {
    id: PRIMARY_TRUSTEE_DEFAULT_ID,
    name: profile?.centreHead || CENTRE_HEAD_INFO.name,
    role: 'Main Trustee',
    qualification: '',
    experience: '',
    bio:
      profile?.centreHeadMessage ||
      'Welcome to London Kids Preschool, Lohegaon. We believe the earliest school years should feel joyful, reassuring, and stimulating for both children and parents.',
    photoUrl: CENTRE_HEAD_INFO.photoUrl,
    sortOrder: 2,
    isVisible: true,
  };
}

/**
 * Persists a single default demo slot cleanly when edited/hidden/deleted.
 * If hiding or deleting a default demo slot, saves it with isVisible: false so it stays hidden.
 */
export function buildDemoSlotMutation(target: Teacher, mode: 'save' | 'hide' | 'delete'): Teacher {
  if (mode === 'delete' || mode === 'hide') {
    return { ...target, isVisible: false };
  }
  return target;
}
