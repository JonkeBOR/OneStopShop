import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { overviewFixture } from '@/app/(features)/fitness-tracker/_components/test-fixtures';
import { fitnessStrings } from '@/lib/strings/fitness';
import { ActiveProgramCard } from './ActiveProgramCard';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const cardName = 'Active program: Strength, Block 2 of 3 · Deload';

describe('ActiveProgramCard', () => {
  it('is a link to the Active program screen that sums the program up, beside the Up next button', () => {
    render(<ActiveProgramCard overview={overviewFixture()} />);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('/fitness-tracker/active');
    expect(links[0]?.getAttribute('aria-label')).toBe(cardName);
    const button = screen.getByRole('button');
    expect(links[0]?.contains(button)).toBe(false);
  });

  it('shows the program and its current block out of the block count', () => {
    render(<ActiveProgramCard overview={overviewFixture()} />);

    const card = screen.getByRole('link', { name: cardName });
    expect(within(card).getByText(fitnessStrings.home.activeProgram)).toBeDefined();
    expect(within(card).getByText('Strength')).toBeDefined();
    expect(within(card).getByText('Block 2 of 3 · Deload')).toBeDefined();
  });

  it('leaves the label out of a block that has none', () => {
    render(
      <ActiveProgramCard
        overview={overviewFixture({
          currentBlock: { id: 'b1', number: 1, label: null, isLast: false },
        })}
      />,
    );

    expect(screen.getByText('Block 1 of 3')).toBeDefined();
  });

  it('shows the workouts finished in the current block as a count and a bar', () => {
    render(<ActiveProgramCard overview={overviewFixture()} />);

    expect(screen.getByText('1 / 2 workouts')).toBeDefined();
    const bar = screen.getByRole('progressbar', { name: fitnessStrings.home.blockProgress });
    expect(bar.getAttribute('value')).toBe('1');
    expect(bar.getAttribute('max')).toBe('2');
    expect(bar.getAttribute('aria-valuetext')).toBe('1 of 2 workouts finished');
  });

  it('names the suggested workout under Up next', () => {
    render(<ActiveProgramCard overview={overviewFixture()} />);

    const button = screen.getByRole('button');
    expect(within(button).getByText(fitnessStrings.block.suggested)).toBeDefined();
    expect(within(button).getByText('Lower A')).toBeDefined();
  });

  it('leaves Up next out when every workout is finished', () => {
    render(<ActiveProgramCard overview={overviewFixture({ suggestedWorkoutId: null })} />);

    expect(screen.queryByText(fitnessStrings.block.suggested)).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows an empty bar for a program with no workouts', () => {
    render(
      <ActiveProgramCard
        overview={overviewFixture({
          workouts: [],
          workoutCount: 0,
          suggestedWorkoutId: null,
          blocks: [{ id: 'b2', number: 2, label: 'Deload', status: 'current', finishedCount: 0 }],
        })}
      />,
    );

    expect(screen.getByText('0 / 0 workouts')).toBeDefined();
    const bar = screen.getByRole('progressbar', { name: fitnessStrings.home.blockProgress });
    expect(bar.getAttribute('value')).toBe('0');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('without an active program says so and links to Programs', () => {
    render(<ActiveProgramCard overview={null} />);

    expect(screen.getByText(fitnessStrings.home.activeProgram)).toBeDefined();
    expect(screen.getByText(fitnessStrings.home.noActiveProgram)).toBeDefined();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/fitness-tracker/programs']);
    expect(links[0]?.textContent).toBe(fitnessStrings.home.chooseProgram);
  });
});
