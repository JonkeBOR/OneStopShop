import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { use, useEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitnessStrings } from '@/lib/strings/fitness';
import { FitnessTabBar } from './FitnessTabBar';

const navigation = vi.hoisted(() => ({
  pathname: '/fitness-tracker',
  router: { refresh: vi.fn(), push: vi.fn() },
  startLoading: (): void => undefined,
}));

function LoadingDestination() {
  const [loading, setLoading] = useState<Promise<never> | null>(null);
  useEffect(() => {
    navigation.startLoading = () => setLoading(new Promise<never>(() => undefined));
  }, []);
  if (loading) {
    use(loading);
  }
  return null;
}

function renderWhileNavigationLoads() {
  navigation.router.push.mockImplementation(() => navigation.startLoading());
  return render(
    <>
      <FitnessTabBar />
      <LoadingDestination />
    </>,
  );
}

vi.mock('next/navigation', () => ({
  useRouter: () => navigation.router,
  usePathname: () => navigation.pathname,
}));

describe('FitnessTabBar', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    navigation.router.push.mockReset();
    navigation.pathname = '/fitness-tracker';
  });

  function homeTab() {
    return screen.getByRole('link', { name: fitnessStrings.tabBar.home });
  }

  function blockTab() {
    return screen.getByRole('link', { name: fitnessStrings.tabBar.block });
  }

  function workoutTab() {
    return screen.getByRole('button', { name: fitnessStrings.tabBar.workout });
  }

  it('is a labelled navigation with three icon tabs', () => {
    render(<FitnessTabBar />);

    expect(screen.getByRole('navigation', { name: fitnessStrings.tabBar.label })).toBeDefined();
    expect(homeTab().getAttribute('href')).toBe('/fitness-tracker');
    expect(blockTab().getAttribute('href')).toBe('/fitness-tracker/active/block');
    for (const tab of [homeTab(), blockTab(), workoutTab()]) {
      expect(tab.textContent).toBe('');
      expect(tab.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it.each([
    ['/fitness-tracker', 'home'],
    ['/fitness-tracker/programs/p1', 'home'],
    ['/fitness-tracker/exercises', 'home'],
    ['/fitness-tracker/active', 'block'],
    ['/fitness-tracker/active/block', 'block'],
    ['/fitness-tracker/active/sessions/s1', 'workout'],
  ] as const)('marks the tab for %s as the current one (%s)', (pathname, current) => {
    navigation.pathname = pathname;
    render(<FitnessTabBar />);

    const tabs = { home: homeTab(), block: blockTab(), workout: workoutTab() };
    for (const [name, tab] of Object.entries(tabs)) {
      expect(tab.getAttribute('aria-current')).toBe(name === current ? 'page' : null);
    }
  });

  it('opens the upcoming session that the server picks', async () => {
    fetchMock.mockResolvedValue(Response.json({ sessionId: 's9' }));
    render(<FitnessTabBar />);

    fireEvent.click(workoutTab());

    await waitFor(() =>
      expect(navigation.router.push).toHaveBeenCalledWith('/fitness-tracker/active/sessions/s9'),
    );
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/active-program/session');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('POST');
  });

  function highlight() {
    return screen.getByRole('navigation').querySelector('[data-tab]');
  }

  it("puts the highlight on the current page's tab", () => {
    navigation.pathname = '/fitness-tracker/active/block';
    render(<FitnessTabBar />);

    expect(highlight()?.getAttribute('data-tab')).toBe('block');
    expect(highlight()?.getAttribute('aria-hidden')).toBe('true');
  });

  it('moves the highlight to a tapped tab while the page loads', () => {
    renderWhileNavigationLoads();

    fireEvent.click(blockTab());

    expect(highlight()?.getAttribute('data-tab')).toBe('block');
    expect(homeTab().getAttribute('aria-current')).toBe('page');
  });

  it('moves the highlight to the workout tab while the session opens', () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => undefined));
    render(<FitnessTabBar />);

    fireEvent.click(workoutTab());

    expect(highlight()?.getAttribute('data-tab')).toBe('workout');
    expect(workoutTab().getAttribute('aria-current')).toBeNull();
  });

  it('returns the highlight to the current tab when the tapped page redirects back', () => {
    render(<FitnessTabBar />);

    fireEvent.click(blockTab());

    expect(navigation.router.push).toHaveBeenCalledWith('/fitness-tracker/active/block');
    expect(highlight()?.getAttribute('data-tab')).toBe('home');
  });

  it('drops the workout when another tab is tapped while the session opens', async () => {
    let answer: (response: Response) => void = () => undefined;
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => (answer = resolve)));
    renderWhileNavigationLoads();

    fireEvent.click(workoutTab());
    fireEvent.click(blockTab());

    expect(highlight()?.getAttribute('data-tab')).toBe('block');
    answer(Response.json({ sessionId: 's9' }));
    await waitFor(() => expect(workoutTab().hasAttribute('disabled')).toBe(false));
    expect(navigation.router.push).not.toHaveBeenCalledWith('/fitness-tracker/active/sessions/s9');
  });

  it('follows the page when the pathname changes', () => {
    const { rerender } = render(<FitnessTabBar />);
    fireEvent.click(blockTab());

    navigation.pathname = '/fitness-tracker/exercises';
    rerender(<FitnessTabBar />);

    expect(highlight()?.getAttribute('data-tab')).toBe('home');
  });

  it('returns the highlight to the block tab when the workout falls back to the open block', async () => {
    navigation.pathname = '/fitness-tracker/active/block';
    fetchMock.mockResolvedValue(Response.json({ error: 'no-active-program' }, { status: 409 }));
    render(<FitnessTabBar />);

    fireEvent.click(workoutTab());

    await waitFor(() => expect(highlight()?.getAttribute('data-tab')).toBe('block'));
    expect(navigation.router.push).toHaveBeenCalledWith('/fitness-tracker/active/block');
  });

  it('falls back to the current block when there is no session to open', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'no-active-program' }, { status: 409 }));
    render(<FitnessTabBar />);

    fireEvent.click(workoutTab());

    await waitFor(() =>
      expect(navigation.router.push).toHaveBeenCalledWith('/fitness-tracker/active/block'),
    );
  });
});
