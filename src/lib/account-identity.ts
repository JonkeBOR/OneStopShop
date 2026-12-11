import type { SessionClaims } from './session-token';

export type AccountIdentity = { initials: string; displayName: string };

function present(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? null : trimmed;
}

function firstCharacter(word: string): string {
  return Array.from(word)[0] ?? '';
}

function nameWords(name: string | null, givenName: string | null, familyName: string | null) {
  if (givenName !== null && familyName !== null) {
    return [givenName, familyName];
  }
  const single = name ?? givenName ?? familyName;
  return single === null ? [] : single.split(/\s+/);
}

export function accountIdentity(claims: SessionClaims): AccountIdentity {
  const name = present(claims.name);
  const givenName = present(claims.givenName);
  const familyName = present(claims.familyName);
  const words = nameWords(name, givenName, familyName);
  const first = words[0];
  const last = words[words.length - 1];
  if (first === undefined || last === undefined) {
    return { initials: firstCharacter(claims.email).toUpperCase(), displayName: claims.email };
  }
  const initials =
    words.length > 1 ? firstCharacter(first) + firstCharacter(last) : firstCharacter(first);
  const displayName = name ?? [givenName, familyName].filter((part) => part !== null).join(' ');
  return { initials: initials.toUpperCase(), displayName };
}
