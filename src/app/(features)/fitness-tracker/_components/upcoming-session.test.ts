import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { blockHref, fetchUpcomingSessionHref } from './upcoming-session';

describe('fetchUpcomingSessionHref', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('returns the session page the server opens', async () => {
    fetchMock.mockResolvedValue(Response.json({ sessionId: 's9' }));

    expect(await fetchUpcomingSessionHref()).toBe('/fitness-tracker/active/sessions/s9');
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/active-program/session');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('POST');
  });

  it('falls back to the block screen when the server refuses', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'no-active-program' }, { status: 409 }));

    expect(await fetchUpcomingSessionHref()).toBe(blockHref);
  });

  it('falls back when the answer has no session id', async () => {
    fetchMock.mockResolvedValue(Response.json({}));

    expect(await fetchUpcomingSessionHref()).toBe(blockHref);
  });

  it('falls back when the request fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));

    expect(await fetchUpcomingSessionHref()).toBe(blockHref);
  });
});
