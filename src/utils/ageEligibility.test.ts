import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateAgeParts, recommendPreschoolClass } from './ageEligibility';
import { DEFAULT_CLASSES } from '../data/defaults';

const REF_DATE = new Date(2026, 5, 15); // 15 June 2026

describe('ageEligibility helpers', () => {
  it('calculates exact years and months accounting for day of month', () => {
    const beforeBirthday = calculateAgeParts('2023-06-20', REF_DATE);
    assert.ok(beforeBirthday);
    assert.equal(beforeBirthday.years, 2);
    assert.equal(beforeBirthday.months, 11);
    assert.equal(beforeBirthday.totalMonths, 35);
    assert.equal(beforeBirthday.label, '2 years, 11 months');

    const exactBirthday = calculateAgeParts('2023-06-15', REF_DATE);
    assert.ok(exactBirthday);
    assert.equal(exactBirthday.years, 3);
    assert.equal(exactBirthday.months, 0);
    assert.equal(exactBirthday.label, '3 years');
  });

  it('rejects future dates and invalid calendar dates', () => {
    assert.equal(calculateAgeParts('2027-01-01', REF_DATE), null);
    assert.equal(calculateAgeParts('2023-02-30', REF_DATE), null);
    assert.equal(calculateAgeParts('not-a-date', REF_DATE), null);
    const rec = recommendPreschoolClass('2027-01-01', DEFAULT_CLASSES, REF_DATE);
    assert.equal(rec.status, 'invalid');
  });

  it('recommends each preschool stage accurately', () => {
    assert.equal(
      recommendPreschoolClass('2024-03-10', DEFAULT_CLASSES, REF_DATE).recommendedClass,
      'Playgroup',
    );
    assert.equal(
      recommendPreschoolClass('2023-01-10', DEFAULT_CLASSES, REF_DATE).recommendedClass,
      'Nursery',
    );
    assert.equal(
      recommendPreschoolClass('2022-01-10', DEFAULT_CLASSES, REF_DATE).recommendedClass,
      'Junior Kindergarten',
    );
    assert.equal(
      recommendPreschoolClass('2021-01-10', DEFAULT_CLASSES, REF_DATE).recommendedClass,
      'Senior Kindergarten',
    );
  });

  it('handles younger (under 2 yrs) and older (6+ years) cases gracefully', () => {
    const young = recommendPreschoolClass('2025-05-01', DEFAULT_CLASSES, REF_DATE);
    assert.equal(young.status, 'too_young');
    assert.equal(young.recommendedClass, 'Playgroup');

    const older = recommendPreschoolClass('2019-08-10', DEFAULT_CLASSES, REF_DATE);
    assert.equal(older.status, 'older');
    assert.equal(older.recommendedClass, 'Senior Kindergarten');
  });
});
