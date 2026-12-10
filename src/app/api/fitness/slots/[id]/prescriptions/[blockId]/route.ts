import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleSetPrescription } from '@/application/fitness-tracker/handlers/slots';

export const PUT = fitnessRoute(handleSetPrescription);
