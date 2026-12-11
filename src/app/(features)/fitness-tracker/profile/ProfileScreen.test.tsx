import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BodyweightChart } from '@/domain/progress-chart';
import { fitnessStrings } from '@/lib/strings/fitness';
import { ProfileScreen } from './ProfileScreen';

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/app/(features)/fitness-tracker/_components/ProgressLineChart', () => ({
  ProgressLineChart: ({ label }: { label: string }) => <figure aria-label={label} />,
}));

const bodyweightFixture: BodyweightChart = {
  range: '3m',
  domain: [0, 2],
  points: [
    { time: 0, kg: 80 },
    { time: 1, kg: 79.5 },
  ],
};

function renderProfile(bodyweight: BodyweightChart = bodyweightFixture) {
  return render(<ProfileScreen bodyweight={bodyweight} />);
}

describe('ProfileScreen', () => {
  it('is titled Profile and has no back link', () => {
    renderProfile();

    expect(
      screen.getByRole('heading', { level: 1, name: fitnessStrings.profile.title }),
    ).toBeDefined();
    expect(screen.queryByRole('link', { name: fitnessStrings.navigation.toHome })).toBeNull();
  });

  it('shows the bodyweight chart with a range dropdown', () => {
    renderProfile();

    expect(
      screen.getByRole('heading', { name: fitnessStrings.progress.bodyweight.heading }),
    ).toBeDefined();
    expect(
      screen.getByRole('figure', { name: fitnessStrings.progress.bodyweight.chartLabel }),
    ).toBeDefined();
    const range = screen.getByRole<HTMLSelectElement>('combobox', {
      name: fitnessStrings.progress.rangeLabel,
    });
    expect(range.value).toBe('3m');
    expect(
      within(range)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual([
      fitnessStrings.progress.ranges['3m'],
      fitnessStrings.progress.ranges['1y'],
      fitnessStrings.progress.ranges.all,
    ]);
  });

  it('switches the bodyweight range without leaving Profile', () => {
    renderProfile();

    fireEvent.change(screen.getByRole('combobox', { name: fitnessStrings.progress.rangeLabel }), {
      target: { value: 'all' },
    });

    expect(router.push).toHaveBeenCalledWith('/fitness-tracker/profile?range=all', {
      scroll: false,
    });
  });

  it('shows the bodyweight empty state when the range has no points', () => {
    renderProfile({ range: '3m', domain: [0, 1], points: [] });

    expect(screen.getByText(fitnessStrings.progress.bodyweight.empty)).toBeDefined();
    expect(screen.queryByRole('figure')).toBeNull();
  });

  it('links to Programs and Exercises after the bodyweight chart', () => {
    renderProfile();

    const heading = screen.getByRole('heading', {
      name: fitnessStrings.progress.bodyweight.heading,
    });
    const programs = screen.getByRole('link', { name: fitnessStrings.profile.programsLink });
    const exercises = screen.getByRole('link', { name: fitnessStrings.profile.exercisesLink });
    expect(programs.getAttribute('href')).toBe('/fitness-tracker/programs');
    expect(exercises.getAttribute('href')).toBe('/fitness-tracker/exercises');
    for (const link of [programs, exercises]) {
      expect(heading.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });
});
