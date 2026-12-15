import { type LastPerformance, nextLastPerformance } from './last-performance';
import { fail, type Result, succeed } from './result';
import type { SessionPlannedSet, SessionStatus } from './types';
import { gramsToKg, parseLoggedReps, parseWeightKg } from './values';

export type LogSetDecision = {
  reps: number;
  weightGrams: number;
  nextLast: LastPerformance;
};

type SetValuesInput = { reps: number; weightKg?: number | null };

type LogSetError =
  'session-not-in-progress' | 'planned-set-not-in-session' | 'invalid-reps' | 'invalid-weight';

export function prefill(
  plannedSets: readonly {
    id: string;
    setNumber: number;
    targetReps: number;
    lastWeightGrams: number | null;
    lastReps: number | null;
  }[],
): SessionPlannedSet[] {
  return [...plannedSets]
    .sort((left, right) => left.setNumber - right.setNumber)
    .map((plannedSet) => ({
      id: plannedSet.id,
      setNumber: plannedSet.setNumber,
      targetReps: plannedSet.targetReps,
      suggestedWeightKg:
        plannedSet.lastWeightGrams === null ? null : gramsToKg(plannedSet.lastWeightGrams),
      lastReps: plannedSet.lastReps,
    }));
}

export function decideLogSet(input: {
  session: { status: SessionStatus; workoutId: string; trainingBlockId: string };
  plannedSet: {
    slotWorkoutId: string;
    trainingBlockId: string;
    targetReps: number;
    last: LastPerformance;
  };
  input: SetValuesInput;
}): Result<LogSetDecision, LogSetError> {
  const { session, plannedSet } = input;
  if (session.status !== 'in_progress') {
    return fail('session-not-in-progress');
  }
  if (
    plannedSet.slotWorkoutId !== session.workoutId ||
    plannedSet.trainingBlockId !== session.trainingBlockId
  ) {
    return fail('planned-set-not-in-session');
  }
  return decideValues(input.input, plannedSet.targetReps, plannedSet.last);
}

export function decideSetEdit(input: {
  sessionStatus: SessionStatus;
  targetReps: number;
  previousLast: LastPerformance;
  input: SetValuesInput;
}): Result<LogSetDecision, 'session-not-in-progress' | 'invalid-reps' | 'invalid-weight'> {
  if (input.sessionStatus !== 'in_progress') {
    return fail('session-not-in-progress');
  }
  return decideValues(input.input, input.targetReps, input.previousLast);
}

function decideValues(
  input: SetValuesInput,
  targetReps: number,
  previous: LastPerformance,
): Result<LogSetDecision, 'invalid-reps' | 'invalid-weight'> {
  const reps = parseLoggedReps(input.reps);
  if (!reps.ok) {
    return fail(reps.error);
  }
  if (input.weightKg === null || input.weightKg === undefined) {
    return fail('invalid-weight');
  }
  const weightGrams = parseWeightKg(input.weightKg);
  if (!weightGrams.ok) {
    return fail(weightGrams.error);
  }
  return succeed({
    reps: reps.value,
    weightGrams: weightGrams.value,
    nextLast: nextLastPerformance({
      previous,
      logged: { weightGrams: weightGrams.value, reps: reps.value },
      targetReps,
    }),
  });
}

export function isPlannedSetLogged(
  session: {
    slots: readonly {
      plannedSets: readonly { id: string; setNumber: number }[];
      loggedSets: readonly { setNumber: number }[];
    }[];
  },
  plannedSetId: string,
): boolean {
  const slot = session.slots.find((candidate) =>
    candidate.plannedSets.some((plannedSet) => plannedSet.id === plannedSetId),
  );
  const plannedSet = slot?.plannedSets.find((candidate) => candidate.id === plannedSetId);
  return (
    slot !== undefined &&
    plannedSet !== undefined &&
    slot.loggedSets.some((logged) => logged.setNumber === plannedSet.setNumber)
  );
}
