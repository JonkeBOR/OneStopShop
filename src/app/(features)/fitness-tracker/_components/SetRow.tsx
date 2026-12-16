'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';
import { fitnessErrorStrings, fitnessStrings } from '@/lib/strings/fitness';
import type { SessionPlannedSet, SetLog } from '@/domain/types';
import { formatKg, parseKgInput } from '@/domain/values';
import { differsFrom, parseReps, repsDigitsOf, weightTextOf } from './set-values';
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

const columnCount = 4;

function repsClassNameFor(reps: number | null, targetReps: number): string {
  if (reps === null || reps === targetReps) {
    return '';
  }
  return (reps < targetReps ? styles.short : styles.over) ?? '';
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
  const repsText =
    typed?.reps ?? String(shown ? shown.reps : (plannedSet.lastReps ?? plannedSet.targetReps));
  const typedReps = parseReps(repsText);
  const repsClassName = repsClassNameFor(typedReps, plannedSet.targetReps);
  const errorMessage = inputError ?? action.errorMessage;

  function readValues(): LoggedValues | null {
    const typedWeight = shown || weightText.trim() !== '' ? weightText : suggestedWeightText;
    const weightKg = parseKgInput(typedWeight);
    if (!weightKg.ok || weightKg.value === null) {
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

  return (
    <>
      <tr className={rowClassName}>
        <td className={styles.number}>{plannedSet.setNumber}</td>
        <td>
          <input
            className={styles.input}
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
          <label className={styles.repsField}>
            <input
              className={`${styles.repsInput} ${repsClassName}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={fitnessStrings.session.repsLabel(plannedSet.setNumber, exerciseName)}
              readOnly={isLogged && logged === null}
              value={repsText}
              onChange={(event) => onDraftChange({ reps: repsDigitsOf(event.target.value) })}
            />
            <span className={styles.repsTarget}>
              {fitnessStrings.session.repsOfTarget(plannedSet.targetReps)}
            </span>
          </label>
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
