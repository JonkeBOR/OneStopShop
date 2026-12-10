import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handlePause } from '@/application/fitness-tracker/handlers/activation';

export const DELETE = fitnessRoute(handlePause);
