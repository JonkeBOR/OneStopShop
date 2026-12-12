import { readStringField } from './read-id';

export const blockHref = '/fitness-tracker/active/block';

export async function fetchUpcomingSessionHref(): Promise<string> {
  try {
    const response = await fetch('/api/fitness/active-program/session', { method: 'POST' });
    const body: unknown = await response.json().catch(() => null);
    const sessionId = response.ok ? readStringField(body, 'sessionId') : null;
    return sessionId === null ? blockHref : `/fitness-tracker/active/sessions/${sessionId}`;
  } catch {
    return blockHref;
  }
}
