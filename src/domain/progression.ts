export type LastPerformance = { weightGrams: number | null; reps: number | null };

type SetValues = { weightKg: number | null; reps: number | null };

export function repsThreshold(targetReps: number): number {
  return Math.ceil((7 * targetReps) / 10);
}

export function nextLastPerformance(input: {
  previous: LastPerformance;
  logged: { weightGrams: number; reps: number };
  targetReps: number;
}): LastPerformance {
  const { previous, logged, targetReps } = input;
  if (previous.weightGrams === null || logged.reps >= repsThreshold(targetReps)) {
    return { weightGrams: logged.weightGrams, reps: logged.reps };
  }
  return previous;
}

export function isSetImproved(input: {
  previous: SetValues;
  logged: SetValues;
  targetReps: number;
}): boolean {
  const { previous, logged, targetReps } = input;
  if (
    previous.weightKg === null ||
    previous.reps === null ||
    logged.weightKg === null ||
    logged.reps === null
  ) {
    return false;
  }
  if (logged.weightKg === previous.weightKg) {
    return logged.reps > previous.reps;
  }
  return logged.weightKg > previous.weightKg && logged.reps >= repsThreshold(targetReps);
}
