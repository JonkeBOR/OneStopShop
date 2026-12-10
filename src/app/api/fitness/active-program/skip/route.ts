import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleSkip } from '@/application/fitness-tracker/handlers/activation';

export const POST = fitnessRoute(handleSkip);
