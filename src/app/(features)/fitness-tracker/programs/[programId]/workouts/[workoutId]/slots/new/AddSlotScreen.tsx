import { AddSlotForm } from '@/app/(features)/fitness-tracker/_components/AddSlotForm';
import { Screen } from '@/app/(features)/fitness-tracker/_components/Screen';
import type { Exercise } from '@/domain/types';
import { fitnessStrings } from '@/lib/strings/fitness';

type AddSlotScreenProps = {
  programId: string;
  workoutId: string;
  exercises: readonly Exercise[];
};

export function AddSlotScreen({ programId, workoutId, exercises }: AddSlotScreenProps) {
  const workoutHref = `/fitness-tracker/programs/${programId}/workouts/${workoutId}`;

  return (
    <Screen
      title={fitnessStrings.workoutEdit.addExercise}
      back={{ href: workoutHref, label: fitnessStrings.navigation.toWorkout }}
    >
      <AddSlotForm workoutId={workoutId} exercises={exercises} doneHref={workoutHref} />
    </Screen>
  );
}
