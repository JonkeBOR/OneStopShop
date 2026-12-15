import { describe, expect, it } from 'vitest';
import { isSetImproved, nextLastPerformance, repsThreshold } from './last-performance';

describe('repsThreshold', () => {
  it('is 70% of the target rounded up, in whole numbers', () => {
    expect([3, 5, 8, 10, 12, 15, 20].map(repsThreshold)).toEqual([3, 4, 6, 7, 9, 11, 14]);
  });
});

describe('nextLastPerformance', () => {
  const previous = { weightGrams: 55000, reps: 10 };

  it('takes a heavier set at the threshold', () => {
    expect(
      nextLastPerformance({
        previous,
        logged: { weightGrams: 60000, reps: 7 },
        targetReps: 10,
      }),
    ).toEqual({ weightGrams: 60000, reps: 7 });
  });

  it('keeps the previous values for a heavier set below the threshold', () => {
    expect(
      nextLastPerformance({
        previous,
        logged: { weightGrams: 60000, reps: 6 },
        targetReps: 10,
      }),
    ).toEqual(previous);
  });

  it('keeps the previous values for the same weight below the threshold', () => {
    expect(
      nextLastPerformance({
        previous: { weightGrams: 60000, reps: 8 },
        logged: { weightGrams: 60000, reps: 5 },
        targetReps: 10,
      }),
    ).toEqual({ weightGrams: 60000, reps: 8 });
  });

  it('takes reps over the target', () => {
    expect(
      nextLastPerformance({
        previous: { weightGrams: 30000, reps: 10 },
        logged: { weightGrams: 30000, reps: 13 },
        targetReps: 10,
      }),
    ).toEqual({ weightGrams: 30000, reps: 13 });
  });

  it('measures the threshold against the target, not last reps', () => {
    expect(
      nextLastPerformance({
        previous: { weightGrams: 30000, reps: 13 },
        logged: { weightGrams: 30000, reps: 9 },
        targetReps: 10,
      }),
    ).toEqual({ weightGrams: 30000, reps: 9 });
  });

  it('takes the first set whatever its reps when there is no last weight', () => {
    expect(
      nextLastPerformance({
        previous: { weightGrams: null, reps: null },
        logged: { weightGrams: 60000, reps: 2 },
        targetReps: 10,
      }),
    ).toEqual({ weightGrams: 60000, reps: 2 });
  });

  it('applies the rule to a known weight without last reps', () => {
    expect(
      nextLastPerformance({
        previous: { weightGrams: 55000, reps: null },
        logged: { weightGrams: 60000, reps: 5 },
        targetReps: 10,
      }),
    ).toEqual({ weightGrams: 55000, reps: null });
  });
});

describe('isSetImproved', () => {
  it('is true for more reps at the same weight', () => {
    expect(
      isSetImproved({
        previous: { weightKg: 30, reps: 10 },
        logged: { weightKg: 30, reps: 13 },
        targetReps: 10,
      }),
    ).toBe(true);
  });

  it('is true for a heavier weight at the threshold and false below it', () => {
    const previous = { weightKg: 55, reps: 10 };
    expect(isSetImproved({ previous, logged: { weightKg: 60, reps: 7 }, targetReps: 10 })).toBe(
      true,
    );
    expect(isSetImproved({ previous, logged: { weightKg: 60, reps: 6 }, targetReps: 10 })).toBe(
      false,
    );
  });

  it('is false for the same reps at the same weight, fewer reps, or a lighter weight', () => {
    const previous = { weightKg: 60, reps: 8 };
    expect(isSetImproved({ previous, logged: { weightKg: 60, reps: 8 }, targetReps: 10 })).toBe(
      false,
    );
    expect(isSetImproved({ previous, logged: { weightKg: 60, reps: 6 }, targetReps: 10 })).toBe(
      false,
    );
    expect(isSetImproved({ previous, logged: { weightKg: 55, reps: 12 }, targetReps: 10 })).toBe(
      false,
    );
  });

  it('is false without a last weight, without last reps, or without a logged weight', () => {
    expect(
      isSetImproved({
        previous: { weightKg: null, reps: null },
        logged: { weightKg: 60, reps: 10 },
        targetReps: 10,
      }),
    ).toBe(false);
    expect(
      isSetImproved({
        previous: { weightKg: 55, reps: null },
        logged: { weightKg: 60, reps: 10 },
        targetReps: 10,
      }),
    ).toBe(false);
    expect(
      isSetImproved({
        previous: { weightKg: 55, reps: 10 },
        logged: { weightKg: null, reps: 12 },
        targetReps: 10,
      }),
    ).toBe(false);
  });
});
