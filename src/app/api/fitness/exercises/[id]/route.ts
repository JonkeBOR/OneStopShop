import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import {
  handleDeleteExercise,
  handleUpdateExercise,
} from '@/application/fitness-tracker/handlers/exercises';

export const PATCH = fitnessRoute(handleUpdateExercise);
export const DELETE = fitnessRoute(handleDeleteExercise);
