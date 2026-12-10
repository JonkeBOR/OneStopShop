import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleAddVariant } from '@/application/fitness-tracker/handlers/variants';

export const POST = fitnessRoute(handleAddVariant);
