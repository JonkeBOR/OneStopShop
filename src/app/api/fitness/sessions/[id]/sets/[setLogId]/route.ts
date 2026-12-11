import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleEditSetLog } from '@/application/fitness-tracker/handlers/training';

export const PATCH = fitnessRoute(handleEditSetLog);
