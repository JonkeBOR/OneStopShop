'use client';

import { useId, useState } from 'react';
import { fitnessStrings } from '@/lib/strings/fitness';
import type { ExerciseVariant } from '@/domain/types';
import { InlineError } from './InlineError';
import { useFitnessAction } from './useFitnessAction';
import styles from './VariantPicker.module.css';

type VariantPickerProps = {
  sessionId: string;
  slotId: string;
  exerciseName: string;
  variants: readonly ExerciseVariant[];
  selectedVariantId: string | null;
  locked: boolean;
  onSwitchStart: () => void;
};

export function VariantPicker({
  sessionId,
  slotId,
  exerciseName,
  variants,
  selectedVariantId,
  locked,
  onSwitchStart,
}: VariantPickerProps) {
  const selectId = useId();
  const hintId = useId();
  const descriptionId = useId();
  const action = useFitnessAction();
  const [choice, setChoice] = useState(selectedVariantId ?? '');
  const description = variants.find((variant) => variant.id === choice)?.description ?? null;
  const describedBy = [description === null ? null : descriptionId, locked ? hintId : null]
    .filter((id) => id !== null)
    .join(' ');

  async function choose(variantId: string) {
    setChoice(variantId);
    onSwitchStart();
    const ok = await action.run(
      'PUT',
      `/api/fitness/sessions/${sessionId}/slots/${slotId}/variant`,
      { variantId },
    );
    if (!ok) {
      setChoice(selectedVariantId ?? '');
    }
  }

  return (
    <div className={styles.picker}>
      <div className={styles.group}>
        <label htmlFor={selectId} className={styles.visuallyHidden}>
          {fitnessStrings.session.variantLabel(exerciseName)}
        </label>
        <select
          id={selectId}
          className={styles.select}
          value={choice}
          disabled={locked || variants.length < 2 || action.pending}
          aria-describedby={describedBy === '' ? undefined : describedBy}
          onChange={(event) => void choose(event.target.value)}
        >
          {variants.map((variant) => (
            <option key={variant.id} value={variant.id}>
              {variant.name}
            </option>
          ))}
        </select>
        {locked ? (
          <p id={hintId} className={styles.hint}>
            {fitnessStrings.session.variantLockedHint}
          </p>
        ) : null}
        <InlineError message={action.errorMessage} />
      </div>
      <div className={styles.group}>
        <h2 className={styles.heading}>{fitnessStrings.slotSectionEdit.descriptionHeading}</h2>
        {description === null ? (
          <p className={styles.empty}>{fitnessStrings.slotSectionEdit.noDescription}</p>
        ) : (
          <p id={descriptionId} className={styles.description}>
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
