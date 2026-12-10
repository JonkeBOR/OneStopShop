import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import { handleAddBlock } from '@/application/fitness-tracker/handlers/programs';

export const POST = fitnessRoute(handleAddBlock);
