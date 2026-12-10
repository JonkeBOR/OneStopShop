import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleLogSet } from '@/application/fitness-tracker/handlers/training';

export const POST = fitnessRoute(handleLogSet);
