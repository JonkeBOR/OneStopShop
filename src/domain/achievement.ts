import type { AffirmationCategory } from './affirmation';
import { isSetImproved } from './last-performance';
import type { SessionSlot, SessionView } from './types';

function isSlotImproved(slot: SessionSlot): boolean {
  return slot.loggedSets.some((log) => {
    const planned = slot.plannedSets.find((set) => set.setNumber === log.setNumber);
    return (
      planned !== undefined &&
      isSetImproved({
        previous: log.previousLast,
        logged: { weightKg: log.weightKg, reps: log.reps },
        targetReps: planned.targetReps,
      })
    );
  });
}

export function sessionAchievement(session: SessionView): AffirmationCategory {
  if (session.slots.every((slot) => slot.loggedSets.length === 0)) {
    return 'skipped-whole-workout';
  }
  const required = session.slots.filter((slot) => !slot.isOptional && slot.plannedSets.length > 0);
  if (required.some((slot) => slot.loggedSets.length === 0)) {
    return 'skipped-whole-exercise';
  }
  if (required.some((slot) => slot.loggedSets.length < slot.plannedSets.length)) {
    return 'skipped-sets';
  }
  const improvedCount = session.slots.filter(isSlotImproved).length;
  if (improvedCount > 1) {
    return 'fully-completed-with-improvements-on-several-exercises';
  }
  if (improvedCount === 1) {
    return 'fully-completed-with-improvements';
  }
  return 'fully-completed';
}
