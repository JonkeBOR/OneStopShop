import { listExercises } from '@/application/fitness-tracker/exercises';
import { requireFitnessContext } from '@/application/fitness-tracker/page-context';
import { ExercisesScreen } from './ExercisesScreen';

export default async function ExercisesPage() {
  const { db, profileId } = await requireFitnessContext('/fitness-tracker/exercises');
  return (
    <ExercisesScreen exercises={await listExercises(db, profileId, { includeArchived: true })} />
  );
}
