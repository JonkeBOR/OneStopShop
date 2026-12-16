import type { SessionSlot, SessionView, SetLog } from '@/domain/types';
import { formatKg, parseKgInput } from '@/domain/values';
import type { SetDrafts } from './useSetDrafts';
import type { LoggedValues } from './useSetLogging';

const wholeNumber = /^\d+$/;
const maxReps = 999;

export function parseReps(text: string): number | null {
  const trimmed = text.trim();
  if (!wholeNumber.test(trimmed)) {
    return null;
  }
  const reps = Number(trimmed);
  return reps >= 1 && reps <= maxReps ? reps : null;
}

export function repsDigitsOf(text: string): string {
  return text.replace(/\D/g, '');
}

export function weightTextOf(weightKg: number | null): string {
  return weightKg === null ? '' : formatKg(weightKg);
}

export function differsFrom(shown: LoggedValues, weightText: string, repsText: string): boolean {
  const weightKg = parseKgInput(weightText);
  const reps = parseReps(repsText);
  return !weightKg.ok || weightKg.value !== shown.weightKg || reps !== shown.reps;
}

export function loggedFor(slot: SessionSlot, setNumber: number): SetLog | null {
  const matches = slot.loggedSets.filter((logged) => logged.setNumber === setNumber);
  return matches[matches.length - 1] ?? null;
}

export function hasUnsavedCorrections(
  session: SessionView,
  optimistic: Readonly<Record<string, LoggedValues>>,
  drafts: SetDrafts,
): boolean {
  return session.slots.some((slot) =>
    slot.plannedSets.some((plannedSet) => {
      const shown = optimistic[plannedSet.id] ?? loggedFor(slot, plannedSet.setNumber);
      const draft = drafts[plannedSet.id];
      return (
        shown !== null &&
        draft !== undefined &&
        differsFrom(
          shown,
          draft.weight ?? weightTextOf(shown.weightKg),
          draft.reps ?? String(shown.reps),
        )
      );
    }),
  );
}
