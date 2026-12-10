import { handleRecordBodyweight } from '@/application/fitness-tracker/handlers/bodyweight';
import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';

export const POST = fitnessRoute(handleRecordBodyweight);
