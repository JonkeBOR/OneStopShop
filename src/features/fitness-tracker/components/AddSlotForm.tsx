'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useId, useState } from 'react';
import { fitnessStrings } from '@/lib/strings/fitness';
import type { Exercise } from '@/domain/types';
import styles from './AddSlotForm.module.css';
import { InlineError } from './InlineError';
import { readId } from './read-id';
import { useFitnessAction } from './useFitnessAction';

type AddSlotFormProps = { workoutId: string; exercises: readonly Exercise[]; doneHref: string };

const newExerciseValue = '__new__';
const wholeNumber = /^\d+$/;

function parseCount(text: string): number | null {
  return wholeNumber.test(text.trim()) ? Number(text.trim()) : null;
}

export function AddSlotForm({ workoutId, exercises, doneHref }: AddSlotFormProps) {
  const router = useRouter();
  const selectId = useId();
  const nameId = useId();
  const setsId = useId();
  const repsId = useId();
  const [selected, setSelected] = useState(exercises.length === 0 ? newExerciseValue : '');
  const [newName, setNewName] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [isPeriodized, setIsPeriodized] = useState(false);
  const [created, setCreated] = useState<Exercise[]>([]);
  const action = useFitnessAction();

  const options = [
    ...exercises,
    ...created.filter((entry) => !exercises.some((exercise) => exercise.id === entry.id)),
  ];
  const setCount = parseCount(sets);
  const repCount = parseCount(reps);
  const hasValidNumbers =
    setCount !== null && setCount >= 1 && repCount !== null && repCount >= 1 && repCount <= 999;
  const hasExercise = selected === newExerciseValue ? newName.trim().length > 0 : selected !== '';
  const canSave = hasExercise && hasValidNumbers && !action.pending;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) {
      return;
    }
    let exerciseId = selected;
    if (selected === newExerciseValue) {
      const result: { id: string | null } = { id: null };
      const succeeded = await action.run(
        'POST',
        '/api/fitness/exercises',
        { name: newName },
        (body) => {
          result.id = readId(body);
        },
      );
      if (!succeeded || result.id === null) {
        return;
      }
      exerciseId = result.id;
      setCreated((previous) => [
        ...previous,
        { id: result.id ?? '', name: newName.trim(), isArchived: false },
      ]);
      setSelected(exerciseId);
    }
    await action.run(
      'POST',
      `/api/fitness/workouts/${workoutId}/slots`,
      { exerciseId, sets: setCount, reps: repCount, isPeriodized },
      () => router.replace(doneHref),
    );
  }

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)}>
      <label className={styles.label} htmlFor={selectId}>
        {fitnessStrings.workoutEdit.exerciseLabel}
      </label>
      <select
        id={selectId}
        className={styles.input}
        value={selected}
        onChange={(event) => setSelected(event.target.value)}
      >
        <option value="">{fitnessStrings.workoutEdit.choose}</option>
        {options.map((exercise) => (
          <option key={exercise.id} value={exercise.id}>
            {exercise.name}
          </option>
        ))}
        <option value={newExerciseValue}>{fitnessStrings.workoutEdit.newExerciseOption}</option>
      </select>
      {selected === newExerciseValue ? (
        <>
          <label className={styles.label} htmlFor={nameId}>
            {fitnessStrings.workoutEdit.newExerciseNameLabel}
          </label>
          <input
            id={nameId}
            className={styles.input}
            type="text"
            autoComplete="off"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
          />
        </>
      ) : null}
      <div className={styles.numbers}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={setsId}>
            {fitnessStrings.workoutEdit.setsLabel}
          </label>
          <input
            id={setsId}
            className={styles.input}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={sets}
            onChange={(event) => setSets(event.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={repsId}>
            {fitnessStrings.workoutEdit.repsLabel}
          </label>
          <input
            id={repsId}
            className={styles.input}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={reps}
            onChange={(event) => setReps(event.target.value)}
          />
        </div>
      </div>
      <label className={styles.toggle}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={isPeriodized}
          onChange={(event) => setIsPeriodized(event.target.checked)}
        />
        {fitnessStrings.workoutEdit.periodizedLabel}
      </label>
      <button type="submit" className={styles.submit} disabled={!canSave}>
        {fitnessStrings.workoutEdit.save}
      </button>
      <InlineError message={action.errorMessage} />
    </form>
  );
}
