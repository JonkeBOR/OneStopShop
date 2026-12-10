import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleAddExercise } from '@/application/fitness-tracker/handlers/exercises';

export const POST = fitnessRoute(handleAddExercise);
