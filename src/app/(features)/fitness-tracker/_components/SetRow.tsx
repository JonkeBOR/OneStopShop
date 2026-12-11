'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';
import { fitnessErrorStrings, fitnessStrings } from '@/lib/strings/fitness';
import type { SessionPlannedSet, SetLog } from '@/domain/types';
import { formatKg, parseKgInput } from '@/domain/values';
import { InlineError } from './InlineError';
import styles from './SetRow.module.css';
import { useFitnessAction } from './useFitnessAction';
import type { SetDraft } from './useSetDrafts';
import type { LoggedValues } from './useSetLogging';

type SetRowProps = {
  sessionId: string;
  exerciseName: string;
  variantId: string | null;
  plannedSet: SessionPlannedSet;
  logged: SetLog | null;
  optimistic: LoggedValues | undefined;
  draft: SetDraft | undefined;
  onDraftChange: (patch: SetDraft) => void;
  onLogStarted: (values: LoggedValues) => void;
  onLogSettled: (succeeded: boolean) => void;
};

const wholeNumber = /^\d+$/;
const maxReps = 999;
const columnCount = 4;

function parseReps(text: string): number | null {
  const trimmed = text.trim();
  if (!wholeNumber.test(trimmed)) {
    return null;
  }
  const reps = Number(trimmed);
  return reps >= 1 && reps <= maxReps ? reps : null;
}

function weightTextOf(weightKg: number | null): string {
  return weightKg === null ? '' : formatKg(weightKg);
}

function differsFrom(shown: LoggedValues, weightText: string, repsText: string): boolean {
  const weightKg = parseKgInput(weightText);
  const reps = parseReps(repsText);
  return !weightKg.ok || weightKg.value !== shown.weightKg || reps !== shown.reps;
}

export function SetRow({
  sessionId,
  exerciseName,
  variantId,
  plannedSet,
  logged,
  optimistic,
  draft,
  onDraftChange,
  onLogStarted,
  onLogSettled,
}: SetRowProps) {
  const [inputError, setInputError] = useState<string | null>(null);
  const action = useFitnessAction();
  const shown = optimistic ?? logged;
  const suggestedWeightText =
    plannedSet.suggestedWeightKg === null ? '' : formatKg(plannedSet.suggestedWeightKg);
  const typed = action.pending ? undefined : draft;
  const weightText = typed?.weight ?? (shown ? weightTextOf(shown.weightKg) : '');
  const repsText = typed?.reps ?? String(shown ? shown.reps : plannedSet.targetReps);
  const errorMessage = inputError ?? action.errorMessage;

  function readValues(): LoggedValues | null {
    const typedWeight = shown || weightText.trim() !== '' ? weightText : suggestedWeightText;
    const weightKg = parseKgInput(typedWeight);
    if (!weightKg.ok) {
      setInputError(fitnessErrorStrings['invalid-weight']);
      return null;
    }
    const reps = parseReps(repsText);
    if (reps === null) {
      setInputError(fitnessErrorStrings['invalid-reps']);
      return null;
    }
    setInputError(null);
    return { reps, weightKg: weightKg.value };
  }

  async function log() {
    const values = readValues();
    if (values === null) {
      return;
    }
    onLogStarted(values);
    const succeeded = await action.run('POST', `/api/fitness/sessions/${sessionId}/sets`, {
      plannedSetId: plannedSet.id,
      ...values,
      variantId,
    });
    onLogSettled(succeeded);
  }

  async function save(setLogId: string) {
    const values = readValues();
    if (values === null) {
      return;
    }
    onLogStarted(values);
    const succeeded = await action.run(
      'PATCH',
      `/api/fitness/sessions/${sessionId}/sets/${setLogId}`,
      values,
    );
    onLogSettled(succeeded);
  }

  const isLogged = shown !== null && shown !== undefined;
  const isEdited = isLogged && differsFrom(shown, weightText, repsText);
  const rowClassName = isLogged
    ? optimistic
      ? `${styles.logged} ${styles.sweep}`
      : styles.logged
    : styles.row;
  const inputClassName = isLogged ? styles.loggedInput : styles.input;

  return (
    <>
      <tr className={rowClassName}>
        <td className={styles.number}>{plannedSet.setNumber}</td>
        <td>
          <input
            className={inputClassName}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-label={fitnessStrings.session.weightLabel(plannedSet.setNumber, exerciseName)}
            placeholder={isLogged ? fitnessStrings.common.noValue : suggestedWeightText}
            readOnly={isLogged && logged === null}
            value={weightText}
            onChange={(event) => onDraftChange({ weight: event.target.value })}
          />
        </td>
        <td>
          <input
            className={inputClassName}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label={fitnessStrings.session.repsLabel(plannedSet.setNumber, exerciseName)}
            readOnly={isLogged && logged === null}
            value={repsText}
            onChange={(event) => onDraftChange({ reps: event.target.value })}
          />
        </td>
        <td className={styles.action}>
          {isLogged ? (
            <>
              {isEdited && logged !== null ? (
                <button
                  type="button"
                  className={styles.log}
                  aria-label={fitnessStrings.session.saveLabel(plannedSet.setNumber, exerciseName)}
                  disabled={action.pending}
                  onClick={() => void save(logged.id)}
                >
                  <Check className={styles.checkIcon} aria-hidden="true" />
                </button>
              ) : (
                <span className={styles.check} aria-hidden="true">
                  <Check className={styles.checkIcon} />
                </span>
              )}
              <span className={styles.visuallyHidden}>
                {fitnessStrings.session.loggedLabel(plannedSet.setNumber)}
              </span>
            </>
          ) : (
            <button
              type="button"
              className={styles.log}
              aria-label={fitnessStrings.session.logLabel(plannedSet.setNumber, exerciseName)}
              disabled={action.pending}
              onClick={() => void log()}
            >
              <Check className={styles.checkIcon} aria-hidden="true" />
            </button>
          )}
        </td>
      </tr>
      {errorMessage === null ? null : (
        <tr>
          <td colSpan={columnCount}>
            <InlineError message={errorMessage} />
          </td>
        </tr>
      )}
    </>
  );
}
