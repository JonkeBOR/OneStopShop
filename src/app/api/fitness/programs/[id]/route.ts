import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import {
  handleDeleteProgram,
  handleRenameProgram,
} from '@/application/fitness-tracker/handlers/programs';

export const PATCH = fitnessRoute(handleRenameProgram);
export const DELETE = fitnessRoute(handleDeleteProgram);
