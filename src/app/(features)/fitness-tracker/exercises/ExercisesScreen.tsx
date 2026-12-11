import { AddLink } from '@/app/(features)/fitness-tracker/_components/AddLink';
import { ExerciseList } from '@/app/(features)/fitness-tracker/_components/ExerciseList';
import { Screen } from '@/app/(features)/fitness-tracker/_components/Screen';
import type { Exercise } from '@/domain/types';
import { fitnessStrings } from '@/lib/strings/fitness';

type ExercisesScreenProps = { exercises: readonly Exercise[] };

export function ExercisesScreen({ exercises }: ExercisesScreenProps) {
  return (
    <Screen
      title={fitnessStrings.exercises.title}
      back={{ href: '/fitness-tracker/profile', label: fitnessStrings.navigation.toProfile }}
      action={
        <AddLink href="/fitness-tracker/exercises/new" label={fitnessStrings.exercises.add} />
      }
    >
      <ExerciseList exercises={exercises} />
    </Screen>
  );
}
