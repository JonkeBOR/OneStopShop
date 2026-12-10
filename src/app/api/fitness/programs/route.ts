import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleCreateProgram } from '@/application/fitness-tracker/handlers/programs';

export const POST = fitnessRoute(handleCreateProgram);
