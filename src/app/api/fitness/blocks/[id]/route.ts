import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import {
  handleLabelBlock,
  handleRemoveBlock,
} from '@/application/fitness-tracker/handlers/programs';

export const PATCH = fitnessRoute(handleLabelBlock);
export const DELETE = fitnessRoute(handleRemoveBlock);
