import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import {
  handleRemoveVariant,
  handleUpdateVariant,
} from '@/application/fitness-tracker/handlers/variants';

export const PATCH = fitnessRoute(handleUpdateVariant);
export const DELETE = fitnessRoute(handleRemoveVariant);
