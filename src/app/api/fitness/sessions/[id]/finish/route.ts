import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleFinishSession } from '@/application/fitness-tracker/handlers/training';

export const POST = fitnessRoute(handleFinishSession);
