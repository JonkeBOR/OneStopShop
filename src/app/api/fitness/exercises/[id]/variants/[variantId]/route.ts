import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import {
  handleRemoveVariant,
  handleRenameVariant,
} from '@/application/fitness-tracker/handlers/variants';

export const PATCH = fitnessRoute(handleRenameVariant);
export const DELETE = fitnessRoute(handleRemoveVariant);
