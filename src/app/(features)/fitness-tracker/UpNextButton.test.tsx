import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitnessStrings } from '@/lib/strings/fitness';
import { UpNextButton } from './UpNextButton';

const navigation = vi.hoisted(() => ({ router: { push: vi.fn() } }));

vi.mock('next/navigation', () => ({
  useRouter: () => navigation.router,
}));

describe('UpNextButton', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    navigation.router.push.mockReset();
  });

  it('shows the label and the workout name', () => {
    render(<UpNextButton workoutName="Lower A" />);

    const button = screen.getByRole('button');
    expect(button.textContent).toContain(fitnessStrings.block.suggested);
    expect(button.textContent).toContain('Lower A');
  });

  it('starts the session and opens it', async () => {
    fetchMock.mockResolvedValue(Response.json({ sessionId: 's9' }));
    render(<UpNextButton workoutName="Lower A" />);

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() =>
      expect(navigation.router.push).toHaveBeenCalledWith('/fitness-tracker/active/sessions/s9'),
    );
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/active-program/session');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('POST');
  });

  it('opens the block screen when no session can start', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'no-active-program' }, { status: 409 }));
    render(<UpNextButton workoutName="Lower A" />);

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() =>
      expect(navigation.router.push).toHaveBeenCalledWith('/fitness-tracker/active/block'),
    );
  });

  it('ignores a second tap while the session starts', () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => undefined));
    render(<UpNextButton workoutName="Lower A" />);

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button'));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole<HTMLButtonElement>('button').disabled).toBe(true);
  });
});
