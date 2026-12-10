import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleAddWorkout } from '@/application/fitness-tracker/handlers/programs';

export const POST = fitnessRoute(handleAddWorkout);
