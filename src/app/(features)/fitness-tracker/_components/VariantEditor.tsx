import type { ExerciseVariant } from '@/domain/types';
import { fitnessStrings } from '@/lib/strings/fitness';
import { ConfirmActionButton } from './ConfirmActionButton';
import { VariantDialog } from './VariantDialog';
import styles from './VariantEditor.module.css';

type VariantEditorProps = { exerciseId: string; variants: readonly ExerciseVariant[] };

const copy = fitnessStrings.exerciseEdit.variants;

export function VariantEditor({ exerciseId, variants }: VariantEditorProps) {
  const url = `/api/fitness/exercises/${exerciseId}/variants`;

  return (
    <ul className={styles.list}>
      {variants.map((variant) => (
        <li key={variant.id} className={styles.item}>
          <span className={styles.name}>{variant.name}</span>
          <VariantDialog exerciseId={exerciseId} variant={variant} />
          {variants.length > 1 ? (
            <ConfirmActionButton
              triggerLabel={copy.remove(variant.name)}
              triggerVariant="deleteIcon"
              message={copy.removeConfirm}
              confirmLabel={copy.removeConfirmLabel}
              method="DELETE"
              url={`${url}/${variant.id}`}
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
