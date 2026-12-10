import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleStartUpcomingSession } from '@/application/fitness-tracker/handlers/training';

export const POST = fitnessRoute(handleStartUpcomingSession);
