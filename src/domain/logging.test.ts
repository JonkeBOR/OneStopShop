import { describe, expect, it } from 'vitest';
import { decideLogSet, decideSetEdit, isPlannedSetLogged, prefill } from './logging';

describe('prefill', () => {
  it('rule 14: suggests the last weight in kilograms and nothing when there is none', () => {
    expect(
      prefill([
        { id: 'p2', setNumber: 2, targetReps: 12, lastWeightGrams: 62000, lastReps: null },
        { id: 'p1', setNumber: 1, targetReps: 12, lastWeightGrams: 65000, lastReps: 8 },
        { id: 'p3', setNumber: 3, targetReps: 12, lastWeightGrams: null, lastReps: null },
      ]),
    ).toEqual([
      { id: 'p1', setNumber: 1, targetReps: 12, suggestedWeightKg: 65, lastReps: 8 },
      { id: 'p2', setNumber: 2, targetReps: 12, suggestedWeightKg: 62, lastReps: null },
      { id: 'p3', setNumber: 3, targetReps: 12, suggestedWeightKg: null, lastReps: null },
    ]);
  });
});

describe('decideSetEdit', () => {
  const previousLast = { weightGrams: 55000, reps: 10 };
  const base = { sessionStatus: 'in_progress' as const, targetReps: 10, previousLast };

  it('returns the corrected reps and weight and the new last values', () => {
    expect(decideSetEdit({ ...base, input: { reps: 8, weightKg: 47.5 } })).toEqual({
      ok: true,
      value: { reps: 8, weightGrams: 47500, nextLast: { weightGrams: 47500, reps: 8 } },
    });
  });

  it('re-runs the rule from the snapshot', () => {
    expect(decideSetEdit({ ...base, input: { reps: 6, weightKg: 60 } })).toEqual({
      ok: true,
      value: { reps: 6, weightGrams: 60000, nextLast: previousLast },
    });
    expect(decideSetEdit({ ...base, input: { reps: 8, weightKg: 60 } })).toEqual({
      ok: true,
      value: { reps: 8, weightGrams: 60000, nextLast: { weightGrams: 60000, reps: 8 } },
    });
  });

  it('a correction with no snapshot takes the corrected values', () => {
    expect(
      decideSetEdit({
        ...base,
        previousLast: { weightGrams: null, reps: null },
        input: { reps: 1, weightKg: 45 },
      }),
    ).toEqual({
      ok: true,
      value: { reps: 1, weightGrams: 45000, nextLast: { weightGrams: 45000, reps: 1 } },
    });
  });

  it('refuses a correction without a weight', () => {
    expect(decideSetEdit({ ...base, input: { reps: 8, weightKg: null } })).toEqual({
      ok: false,
      error: 'invalid-weight',
    });
    expect(decideSetEdit({ ...base, input: { reps: 8 } })).toEqual({
      ok: false,
      error: 'invalid-weight',
    });
  });

  it('refuses a session that is finished', () => {
    expect(
      decideSetEdit({ ...base, sessionStatus: 'finished', input: { reps: 8, weightKg: 40 } }),
    ).toEqual({ ok: false, error: 'session-not-in-progress' });
  });

  it('refuses invalid reps and weights', () => {
    expect(decideSetEdit({ ...base, input: { reps: 0, weightKg: 40 } })).toEqual({
      ok: false,
      error: 'invalid-reps',
    });
    expect(decideSetEdit({ ...base, input: { reps: 5, weightKg: -2 } })).toEqual({
      ok: false,
      error: 'invalid-weight',
    });
  });
});

describe('decideLogSet', () => {
  const session = { status: 'in_progress' as const, workoutId: 'w1', trainingBlockId: 'b2' };
  const plannedSet = {
    slotWorkoutId: 'w1',
    trainingBlockId: 'b2',
    targetReps: 10,
    last: { weightGrams: 55000, reps: 10 },
  };

  it('rules 15 and 16: returns the reps and weight and the new last values', () => {
    expect(decideLogSet({ session, plannedSet, input: { reps: 10, weightKg: 22.5 } })).toEqual({
      ok: true,
      value: { reps: 10, weightGrams: 22500, nextLast: { weightGrams: 22500, reps: 10 } },
    });
  });

  it('moves last weight and reps for a heavier set at the threshold', () => {
    expect(decideLogSet({ session, plannedSet, input: { reps: 7, weightKg: 60 } })).toEqual({
      ok: true,
      value: { reps: 7, weightGrams: 60000, nextLast: { weightGrams: 60000, reps: 7 } },
    });
  });

  it('logs a heavier set below the threshold without changing last weight or reps', () => {
    expect(decideLogSet({ session, plannedSet, input: { reps: 6, weightKg: 60 } })).toEqual({
      ok: true,
      value: { reps: 6, weightGrams: 60000, nextLast: plannedSet.last },
    });
  });

  it('refuses a set without a weight', () => {
    const expected = { ok: false, error: 'invalid-weight' };
    expect(decideLogSet({ session, plannedSet, input: { reps: 8 } })).toEqual(expected);
    expect(decideLogSet({ session, plannedSet, input: { reps: 8, weightKg: null } })).toEqual(
      expected,
    );
  });

  it('refuses a session that is finished', () => {
    expect(
      decideLogSet({
        session: { ...session, status: 'finished' },
        plannedSet,
        input: { reps: 5, weightKg: 40 },
      }),
    ).toEqual({ ok: false, error: 'session-not-in-progress' });
  });

  it('refuses a planned set of another workout or another block', () => {
    expect(
      decideLogSet({
        session,
        plannedSet: { ...plannedSet, slotWorkoutId: 'w2' },
        input: { reps: 5, weightKg: 40 },
      }),
    ).toEqual({ ok: false, error: 'planned-set-not-in-session' });
    expect(
      decideLogSet({
        session,
        plannedSet: { ...plannedSet, trainingBlockId: 'b1' },
        input: { reps: 5, weightKg: 40 },
      }),
    ).toEqual({ ok: false, error: 'planned-set-not-in-session' });
  });

  it('refuses invalid reps and weights', () => {
    expect(decideLogSet({ session, plannedSet, input: { reps: 0, weightKg: 40 } })).toEqual({
      ok: false,
      error: 'invalid-reps',
    });
    expect(decideLogSet({ session, plannedSet, input: { reps: 5, weightKg: 0 } })).toEqual({
      ok: false,
      error: 'invalid-weight',
    });
  });
});

describe('isPlannedSetLogged', () => {
  const session = {
    slots: [
      {
        plannedSets: [
          { id: 'p1', setNumber: 1 },
          { id: 'p2', setNumber: 2 },
        ],
        loggedSets: [{ setNumber: 1 }],
      },
      {
        plannedSets: [{ id: 'q1', setNumber: 1 }],
        loggedSets: [],
      },
    ],
  };

  it('FR-019: is true for a planned set that has a set log in its slot', () => {
    expect(isPlannedSetLogged(session, 'p1')).toBe(true);
  });

  it('FR-019: is false for a planned set of the same slot that has none', () => {
    expect(isPlannedSetLogged(session, 'p2')).toBe(false);
  });

  it('FR-019: does not mix up the same set number in another slot', () => {
    expect(isPlannedSetLogged(session, 'q1')).toBe(false);
  });

  it('is false for a planned set that is not in the session', () => {
    expect(isPlannedSetLogged(session, 'other')).toBe(false);
  });
});
