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

  function profileTab() {
    return screen.getByRole('link', { name: fitnessStrings.tabBar.profile });
  }

  function workoutTab() {
    return screen.getByRole('button', { name: fitnessStrings.tabBar.workout });
  }

  it('is a labelled navigation with three labelled tabs', () => {
    render(<FitnessTabBar />);

    expect(screen.getByRole('navigation', { name: fitnessStrings.tabBar.label })).toBeDefined();
    expect(homeTab().getAttribute('href')).toBe('/fitness-tracker');
    expect(profileTab().getAttribute('href')).toBe('/fitness-tracker/profile');
    const labelled = [
      [homeTab(), fitnessStrings.tabBar.home],
      [profileTab(), fitnessStrings.tabBar.profile],
      [workoutTab(), fitnessStrings.tabBar.workout],
    ] as const;
    for (const [tab, label] of labelled) {
      expect(tab.textContent).toBe(label);
      expect(tab.hasAttribute('aria-label')).toBe(false);
      expect(tab.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it.each([
    ['/fitness-tracker', 'home'],
    ['/fitness-tracker/active', 'home'],
    ['/fitness-tracker/active/block', 'home'],
    ['/fitness-tracker/profile', 'profile'],
    ['/fitness-tracker/programs', 'profile'],
    ['/fitness-tracker/programs/p1/workouts/w1', 'profile'],
    ['/fitness-tracker/exercises/new', 'profile'],
    ['/fitness-tracker/active/sessions/s1', 'workout'],
  ] as const)('marks the tab for %s as the current one (%s)', (pathname, current) => {
    navigation.pathname = pathname;
    render(<FitnessTabBar />);

    const tabs = { home: homeTab(), profile: profileTab(), workout: workoutTab() };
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
    navigation.pathname = '/fitness-tracker/programs';
    render(<FitnessTabBar />);

    expect(highlight()?.getAttribute('data-tab')).toBe('profile');
    expect(highlight()?.getAttribute('aria-hidden')).toBe('true');
  });

  it('moves the highlight to a tapped tab while the page loads', () => {
    renderWhileNavigationLoads();

    fireEvent.click(profileTab());

    expect(highlight()?.getAttribute('data-tab')).toBe('profile');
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

    fireEvent.click(profileTab());

    expect(navigation.router.push).toHaveBeenCalledWith('/fitness-tracker/profile');
    expect(highlight()?.getAttribute('data-tab')).toBe('home');
  });

  it('drops the workout when another tab is tapped while the session opens', async () => {
    let answer: (response: Response) => void = () => undefined;
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => (answer = resolve)));
    renderWhileNavigationLoads();

    fireEvent.click(workoutTab());
    fireEvent.click(profileTab());

    expect(highlight()?.getAttribute('data-tab')).toBe('profile');
    answer(Response.json({ sessionId: 's9' }));
    await waitFor(() => expect(workoutTab().hasAttribute('disabled')).toBe(false));
    expect(navigation.router.push).not.toHaveBeenCalledWith('/fitness-tracker/active/sessions/s9');
  });

  it('follows the page when the pathname changes', () => {
    const { rerender } = render(<FitnessTabBar />);
    fireEvent.click(profileTab());

    navigation.pathname = '/fitness-tracker/exercises';
    rerender(<FitnessTabBar />);

    expect(highlight()?.getAttribute('data-tab')).toBe('profile');
  });

  it('moves the highlight to Home when the workout falls back to the current block', async () => {
    navigation.pathname = '/fitness-tracker/profile';
    fetchMock.mockResolvedValue(Response.json({ error: 'no-active-program' }, { status: 409 }));
    render(<FitnessTabBar />);

    fireEvent.click(workoutTab());

    await waitFor(() => expect(highlight()?.getAttribute('data-tab')).toBe('home'));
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
