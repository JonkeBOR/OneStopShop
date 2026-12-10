import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleSwitchVariant } from '@/application/fitness-tracker/handlers/variants';

export const PUT = fitnessRoute(handleSwitchVariant);
