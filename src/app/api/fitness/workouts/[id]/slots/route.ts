import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleAddSlot } from '@/application/fitness-tracker/handlers/slots';

export const POST = fitnessRoute(handleAddSlot);
