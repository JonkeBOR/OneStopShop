'use client';

import { Pencil } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useId, useRef, useState } from 'react';
import type { ExerciseVariant } from '@/domain/types';
import { maxDescriptionLength } from '@/domain/variant';
import { fitnessStrings } from '@/lib/strings/fitness';
import { AddButton } from './AddLink';
import { InlineError } from './InlineError';
import { useFitnessAction } from './useFitnessAction';
import styles from './VariantSheet.module.css';

type VariantSheetProps = { exerciseId: string; variant: ExerciseVariant | null };

const copy = fitnessStrings.exerciseEdit.variants;

export function VariantSheet({ exerciseId, variant }: VariantSheetProps) {
  const router = useRouter();
  const action = useFitnessAction();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const titleId = useId();
  const nameId = useId();
  const descriptionId = useId();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const url = `/api/fitness/exercises/${exerciseId}/variants`;

  function open() {
    setName(variant?.name ?? '');
    setDescription(variant?.description ?? '');
    action.clearError();
    dialogRef.current?.showModal();
    formRef.current?.focus();
  }

  function close() {
    dialogRef.current?.close();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void action.run(
      variant === null ? 'POST' : 'PATCH',
      variant === null ? url : `${url}/${variant.id}`,
      { name, description },
      () => {
        close();
        router.refresh();
      },
    );
  }

  return (
    <>
      {variant === null ? (
        <AddButton label={copy.add} onClick={open} />
      ) : (
        <button
          type="button"
          className={styles.editIcon}
          aria-label={copy.edit(variant.name)}
          onClick={open}
        >
          <Pencil className={styles.icon} aria-hidden="true" />
        </button>
      )}
      <dialog ref={dialogRef} className={styles.sheet} aria-labelledby={titleId}>
        <form ref={formRef} className={styles.form} tabIndex={-1} onSubmit={submit}>
          <div className={styles.body}>
            <h2 id={titleId} className={styles.title}>
              {variant === null ? copy.sheet.createTitle : copy.sheet.editTitle}
            </h2>
            <label htmlFor={nameId} className={styles.label}>
              {copy.sheet.nameLabel}
            </label>
            <input
              id={nameId}
              className={styles.input}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <label htmlFor={descriptionId} className={styles.label}>
              {copy.sheet.descriptionLabel}
            </label>
            <textarea
              id={descriptionId}
              className={styles.textarea}
              value={description}
              maxLength={maxDescriptionLength}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div className={styles.footer}>
            <InlineError message={action.errorMessage} />
            <div className={styles.actions}>
              <button type="button" className={styles.cancel} onClick={close}>
                {fitnessStrings.common.cancel}
              </button>
              <button type="submit" className={styles.submit} disabled={action.pending}>
                {variant === null ? copy.sheet.create : copy.sheet.save}
              </button>
            </div>
          </div>
        </form>
      </dialog>
    </>
  );
}
