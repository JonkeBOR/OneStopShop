import { describe, expect, it } from 'vitest';
import { fitnessErrorCodes } from '@/domain/errors';
import { fitnessErrorMessage } from './error-messages';

describe('fitnessErrorMessage', () => {
  it('gives every fitness error code a non-empty message', () => {
    for (const code of fitnessErrorCodes) {
      expect(fitnessErrorMessage(code).length).toBeGreaterThan(0);
    }
  });

  it('gives each code its own message text', () => {
    expect(fitnessErrorMessage('name-taken')).toBe('That name is already used.');
    expect(fitnessErrorMessage('unexpected')).toBe('Something went wrong. Try again.');
  });
});
