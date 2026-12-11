import { expect, test } from 'vitest';
import { accountIdentity } from './account-identity';

const base = { sub: 's', email: 'owner@example.com' };

test.each([
  [
    { ...base, name: 'Alex Morgan', givenName: 'Alex', familyName: 'Morgan' },
    { initials: 'AM', displayName: 'Alex Morgan' },
  ],
  [
    { ...base, givenName: 'alex', familyName: 'morgan' },
    { initials: 'AM', displayName: 'alex morgan' },
  ],
  [
    { ...base, name: '  Alex  van  Morgan ' },
    { initials: 'AM', displayName: 'Alex  van  Morgan' },
  ],
  [
    { ...base, name: 'Alex' },
    { initials: 'A', displayName: 'Alex' },
  ],
  [
    { ...base, givenName: 'Alex' },
    { initials: 'A', displayName: 'Alex' },
  ],
  [
    { ...base, familyName: 'Morgan' },
    { initials: 'M', displayName: 'Morgan' },
  ],
  [
    { ...base, name: 'Émile Zola' },
    { initials: 'ÉZ', displayName: 'Émile Zola' },
  ],
  [
    { ...base, name: '𝒜lex Morgan' },
    { initials: '𝒜M', displayName: '𝒜lex Morgan' },
  ],
  [
    { ...base, name: '   ' },
    { initials: 'O', displayName: 'owner@example.com' },
  ],
  [base, { initials: 'O', displayName: 'owner@example.com' }],
])('accountIdentity(%o) is %o', (claims, expected) => {
  expect(accountIdentity(claims)).toEqual(expected);
});
