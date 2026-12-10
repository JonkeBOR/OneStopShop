import { fitnessRoute } from '@/application/fitness-tracker/fitness-route';
import {
  handleLinkBodyPart,
  handleUnlinkBodyPart,
} from '@/application/fitness-tracker/handlers/exercises';

export const PUT = fitnessRoute(handleLinkBodyPart);
export const DELETE = fitnessRoute(handleUnlinkBodyPart);
