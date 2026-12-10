import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleActivateProgram } from '@/application/fitness-tracker/handlers/activation';

export const POST = fitnessRoute(handleActivateProgram);
