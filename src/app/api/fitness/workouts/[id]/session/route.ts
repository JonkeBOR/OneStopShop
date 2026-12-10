import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleStartSession } from '@/application/fitness-tracker/handlers/training';

export const POST = fitnessRoute(handleStartSession);
