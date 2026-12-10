import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleRemoveSlot, handleUpdateSlot } from '@/application/fitness-tracker/handlers/slots';

export const PATCH = fitnessRoute(handleUpdateSlot);
export const DELETE = fitnessRoute(handleRemoveSlot);
