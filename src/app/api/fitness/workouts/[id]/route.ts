import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import {
  handleRemoveWorkout,
  handleUpdateWorkout,
} from '@/application/fitness-tracker/handlers/programs';

export const PATCH = fitnessRoute(handleUpdateWorkout);
export const DELETE = fitnessRoute(handleRemoveWorkout);
