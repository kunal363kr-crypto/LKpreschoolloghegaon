import type { ClassProgram } from '../types/school';

export interface AgeParts {
  years: number;
  months: number;
  totalMonths: number;
  label: string;
}

export interface ClassRecommendation {
  status: 'matched' | 'too_young' | 'older' | 'invalid';
  age: AgeParts | null;
  recommendedClass: string;
  note: string;
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function formatAgeLabel(years: number, months: number): string {
  const yearPart = years === 1 ? '1 year' : `${years} years`;
  const monthPart = months === 1 ? '1 month' : `${months} months`;
  if (years === 0) return monthPart;
  if (months === 0) return yearPart;
  return `${yearPart}, ${monthPart}`;
}

export function calculateAgeParts(dobIso: string, referenceDate: Date = new Date()): AgeParts | null {
  const match = ISO_DATE_RE.exec(dobIso.trim());
  if (!match) return null;

  const birthYear = Number(match[1]);
  const birthMonth = Number(match[2]);
  const birthDay = Number(match[3]);

  if (birthMonth < 1 || birthMonth > 12 || birthDay < 1 || birthDay > 31) {
    return null;
  }

  const parsed = new Date(Date.UTC(birthYear, birthMonth - 1, birthDay));
  if (
    parsed.getUTCFullYear() !== birthYear ||
    parsed.getUTCMonth() !== birthMonth - 1 ||
    parsed.getUTCDate() !== birthDay
  ) {
    return null;
  }

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  let totalMonths = (refYear - birthYear) * 12 + (refMonth - birthMonth);
  if (refDay < birthDay) {
    totalMonths -= 1;
  }

  if (totalMonths < 0 || totalMonths > 216) {
    return null;
  }

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  return {
    years,
    months,
    totalMonths,
    label: formatAgeLabel(years, months),
  };
}

function findMatchingClassName(classes: ClassProgram[], keywords: string[], fallback: string): string {
  const found = classes.find((cls) => {
    const haystack = `${cls.slug} ${cls.name}`.toLowerCase();
    return keywords.some((kw) => haystack.includes(kw));
  });
  return found?.name || fallback;
}

export function recommendPreschoolClass(
  dobIso: string,
  classes: ClassProgram[],
  referenceDate: Date = new Date(),
): ClassRecommendation {
  const age = calculateAgeParts(dobIso, referenceDate);
  if (!age) {
    return {
      status: 'invalid',
      age: null,
      recommendedClass: '',
      note: 'Please select a valid date of birth (not in the future).',
    };
  }

  const m = age.totalMonths;

  if (m < 18) {
    return {
      status: 'too_young',
      age,
      recommendedClass: findMatchingClassName(classes, ['playgroup', 'play'], 'Playgroup'),
      note: 'Our preschool programs begin at Playgroup (2 years). Please note we do not offer Daycare — call +91 9011011320 to plan ahead for the next batch.',
    };
  }

  if (m < 24) {
    return {
      status: 'too_young',
      age,
      recommendedClass: findMatchingClassName(classes, ['playgroup', 'play'], 'Playgroup'),
      note: 'Your child will be ready for Playgroup (2–3 years) soon. Please confirm exact age cut-off dates with our Lohegaon centre.',
    };
  }

  if (m < 36) {
    return {
      status: 'matched',
      age,
      recommendedClass: findMatchingClassName(classes, ['playgroup', 'play'], 'Playgroup'),
      note: 'Suggested based on standard 2–3 years Playgroup guidelines. Confirm final placement with the centre.',
    };
  }

  if (m < 48) {
    return {
      status: 'matched',
      age,
      recommendedClass: findMatchingClassName(classes, ['nursery'], 'Nursery'),
      note: 'Suggested based on standard 3–4 years Nursery guidelines. Confirm final placement with the centre.',
    };
  }

  if (m < 60) {
    return {
      status: 'matched',
      age,
      recommendedClass: findMatchingClassName(classes, ['junior', 'jr', 'lkg'], 'Junior Kindergarten'),
      note: 'Suggested based on standard 4–5 years Junior KG guidelines. Confirm final placement with the centre.',
    };
  }

  if (m < 72) {
    return {
      status: 'matched',
      age,
      recommendedClass: findMatchingClassName(classes, ['senior', 'sr', 'ukg'], 'Senior Kindergarten'),
      note: 'Suggested based on standard 5–6 years Senior KG guidelines. Confirm final placement with the centre.',
    };
  }

  return {
    status: 'older',
    age,
    recommendedClass: findMatchingClassName(classes, ['senior', 'sr', 'ukg'], 'Senior Kindergarten'),
    note: 'Your child is 6+ years old and may be ready for Senior KG or primary school. Please call +91 9011011320 for guidance.',
  };
}
