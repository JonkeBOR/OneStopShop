import type { FitnessErrorCode } from '@/domain/errors';
import { fitnessErrorStrings } from '@/lib/strings/fitness';

const messages: Record<FitnessErrorCode, string> = fitnessErrorStrings;

export function fitnessErrorMessage(code: FitnessErrorCode): string {
  return messages[code];
}
