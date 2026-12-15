import { describe, expect, it } from 'vitest';
import { sessionAchievement } from './achievement';
import type { SessionSlot, SessionView, SetLog } from './types';

type LoggedSet = readonly [
  reps: number,
  weightKg: number | null,
  previous?: readonly [weightKg: number | null, reps: number | null],
];

type SlotSpec = {
  exerciseId: string;
  optional?: boolean;
  planned: number;
  logged?: readonly LoggedSet[];
  variantId?: string;
};

function setLog(
  exerciseId: string,
  variantId: string,
  [reps, weightKg, previous = [null, null]]: LoggedSet,
  index: number,
): SetLog {
  return {
    id: `${exerciseId}-log-${index}`,
    exerciseId,
    performedAt: new Date(Date.UTC(2026, 9, 24, 9, index)),
    setNumber: index + 1,
    reps,
    weightKg,
    variantId,
    previousLast: { weightKg: previous[0], reps: previous[1] },
    context: {
      programId: 'program',
      cycleId: 'cycle',
      pass: 1,
      trainingBlockId: 'block',
      blockNumber: 1,
      workoutId: 'workout',
      exerciseSlotId: `${exerciseId}-slot`,
      workoutSessionId: 'session',
    },
  };
}

function slot({
  exerciseId,
  optional = false,
  planned,
  logged = [],
  variantId = 'v',
}: SlotSpec): SessionSlot {
  return {
    id: `${exerciseId}-slot`,
    exercise: { id: exerciseId, name: exerciseId, isArchived: false },
    isOptional: optional,
    plannedSets: Array.from({ length: planned }, (_, index) => ({
      id: `${exerciseId}-planned-${index}`,
      setNumber: index + 1,
      targetReps: 5,
      suggestedWeightKg: null,
      lastReps: null,
    })),
    loggedSets: logged.map((set, index) => setLog(exerciseId, variantId, set, index)),
    variant: { id: variantId, name: variantId, description: null },
    hasVariantChoice: false,
  };
}

function session(...slots: SessionSlot[]): SessionView {
  return {
    id: 'session',
    status: 'finished',
    startedAt: new Date('2026-10-24T09:00:00Z'),
    finishedAt: new Date('2026-10-24T10:00:00Z'),
    workout: { id: 'workout', name: 'Day' },
    block: { id: 'block', number: 1, label: null },
    slots,
  };
}

describe('sessionAchievement', () => {
  it('is skipped-whole-workout when nothing was logged', () => {
    expect(sessionAchievement(session(slot({ exerciseId: 'press', planned: 2 })))).toBe(
      'skipped-whole-workout',
    );
  });

  it('is skipped-whole-exercise when a required exercise has no logs', () => {
    const finished = session(
      slot({ exerciseId: 'press', planned: 1, logged: [[5, 50]] }),
      slot({ exerciseId: 'squat', planned: 1 }),
    );
    expect(sessionAchievement(finished)).toBe('skipped-whole-exercise');
  });

  it('is skipped-sets when a required exercise has fewer logs than planned', () => {
    const finished = session(slot({ exerciseId: 'press', planned: 3, logged: [[5, 50]] }));
    expect(sessionAchievement(finished)).toBe('skipped-sets');
  });

  it('leaves out an optional exercise with no logs', () => {
    const finished = session(
      slot({ exerciseId: 'press', planned: 1, logged: [[5, 50]] }),
      slot({ exerciseId: 'curl', planned: 1, optional: true }),
    );
    expect(sessionAchievement(finished)).toBe('fully-completed');
  });

  it('is fully-completed when no set improved', () => {
    const finished = session(slot({ exerciseId: 'press', planned: 1, logged: [[5, 50, [50, 5]]] }));
    expect(sessionAchievement(finished)).toBe('fully-completed');
  });

  it('counts a set with more reps at the same weight as improved', () => {
    const finished = session(
      slot({
        exerciseId: 'press',
        planned: 2,
        logged: [
          [5, 50, [50, 5]],
          [6, 50, [50, 5]],
        ],
      }),
    );
    expect(sessionAchievement(finished)).toBe('fully-completed-with-improvements');
  });

  it('counts a heavier set that reaches the threshold as improved', () => {
    const finished = session(slot({ exerciseId: 'press', planned: 1, logged: [[4, 55, [50, 5]]] }));
    expect(sessionAchievement(finished)).toBe('fully-completed-with-improvements');
  });

  it('does not count a heavier set below the threshold', () => {
    const finished = session(slot({ exerciseId: 'press', planned: 1, logged: [[3, 55, [50, 5]]] }));
    expect(sessionAchievement(finished)).toBe('fully-completed');
  });

  it('counts reps above twelve', () => {
    const finished = session(slot({ exerciseId: 'fly', planned: 1, logged: [[13, 30, [30, 10]]] }));
    expect(sessionAchievement(finished)).toBe('fully-completed-with-improvements');
  });

  it('ignores a set whose snapshot has no last weight or reps', () => {
    const finished = session(
      slot({
        exerciseId: 'press',
        planned: 2,
        logged: [
          [9, 60],
          [9, 60, [60, null]],
        ],
      }),
    );
    expect(sessionAchievement(finished)).toBe('fully-completed');
  });

  it('counts an exercise once however many sets improved', () => {
    const finished = session(
      slot({
        exerciseId: 'press',
        planned: 2,
        logged: [
          [6, 50, [50, 5]],
          [7, 50, [50, 5]],
        ],
      }),
    );
    expect(sessionAchievement(finished)).toBe('fully-completed-with-improvements');
  });

  it('is improvements-on-several-exercises when two exercises improved', () => {
    const finished = session(
      slot({ exerciseId: 'press', planned: 1, logged: [[6, 50, [50, 5]]] }),
      slot({ exerciseId: 'squat', planned: 1, logged: [[6, 100, [100, 5]]] }),
      slot({ exerciseId: 'row', planned: 1, logged: [[5, 60, [60, 5]]] }),
    );
    expect(sessionAchievement(finished)).toBe(
      'fully-completed-with-improvements-on-several-exercises',
    );
  });
});
