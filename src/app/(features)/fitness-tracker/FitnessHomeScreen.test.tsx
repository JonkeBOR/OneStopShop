import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { overviewFixture } from '@/app/(features)/fitness-tracker/_components/test-fixtures';
import { authStrings } from '@/lib/strings/auth';
import { fitnessStrings } from '@/lib/strings/fitness';
import { FitnessHomeScreen } from './FitnessHomeScreen';

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

function renderHome(overrides: Partial<Parameters<typeof FitnessHomeScreen>[0]> = {}) {
  return render(
    <FitnessHomeScreen
      isWeighInAvailable
      lastEntryKg={74.5}
      overview={overviewFixture()}
      account={{ initials: 'AM', displayName: 'Alex Morgan' }}
      {...overrides}
    />,
  );
}

function isDisabled(element: HTMLElement): boolean {
  return element instanceof HTMLButtonElement && element.disabled;
}

describe('FitnessHomeScreen', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open');
    };
  });

  it('FR-006: the weigh-in row is the first element of the page content', () => {
    renderHome();

    const first = screen.getByRole('main').firstElementChild;
    expect(first).toBeInstanceOf(HTMLElement);
    if (first instanceof HTMLElement) {
      expect(
        within(first).getByRole('button', { name: fitnessStrings.home.weighIn }),
      ).toBeDefined();
    }
  });

  it('names the tracker, has no back link and offers the account button', () => {
    renderHome();

    expect(
      screen.getByRole('heading', { level: 1, name: fitnessStrings.home.title }),
    ).toBeDefined();
    expect(
      screen.queryAllByRole('link').filter((link) => link.getAttribute('href') === '/'),
    ).toEqual([]);
    expect(screen.getByRole('button', { name: authStrings.account }).textContent).toBe('AM');
  });

  it('US2 scenario 1: shows an enabled Weigh in button next to the last entry', () => {
    renderHome({ isWeighInAvailable: true, lastEntryKg: 74.5 });

    expect(isDisabled(screen.getByRole('button', { name: fitnessStrings.home.weighIn }))).toBe(
      false,
    );
    expect(screen.getByText(fitnessStrings.home.lastEntry('74.5'))).toBeDefined();
  });

  it('US2 scenario 3: disables the button when today already has an entry', () => {
    renderHome({ isWeighInAvailable: false, lastEntryKg: 74.2 });

    expect(isDisabled(screen.getByRole('button', { name: fitnessStrings.home.weighIn }))).toBe(
      true,
    );
    expect(screen.getByText(fitnessStrings.home.lastEntry('74.2'))).toBeDefined();
  });

  it('US2 scenario 4: with no entries the button is enabled and no last entry is shown', () => {
    renderHome({ isWeighInAvailable: true, lastEntryKg: null });

    expect(isDisabled(screen.getByRole('button', { name: fitnessStrings.home.weighIn }))).toBe(
      false,
    );
    expect(screen.queryByText(/Last entry/)).toBeNull();
  });

  it('has no bodyweight chart and no Programs or Exercises links', () => {
    renderHome();

    expect(
      screen.queryByRole('heading', { name: fitnessStrings.progress.bodyweight.heading }),
    ).toBeNull();
    expect(screen.queryByRole('figure')).toBeNull();
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(hrefs).not.toContain('/fitness-tracker/programs');
    expect(hrefs).not.toContain('/fitness-tracker/exercises');
  });

  describe('the active program card', () => {
    it('FR-008: shows the program, the current block with its label and the suggested workout', () => {
      renderHome();

      const card = screen.getByRole('link', { name: new RegExp('Strength') });
      expect(card.getAttribute('href')).toBe('/fitness-tracker/active');
      expect(within(card).getByText(fitnessStrings.home.currentProgram('Strength'))).toBeDefined();
      expect(within(card).getByText(fitnessStrings.block.title(2, 'Deload'))).toBeDefined();
      expect(within(card).getByText(new RegExp('Lower A'))).toBeDefined();
    });

    it('leaves out the suggested workout when every workout is finished', () => {
      renderHome({ overview: overviewFixture({ suggestedWorkoutId: null }) });

      const card = screen.getByRole('link', { name: new RegExp('Strength') });
      expect(within(card).queryByText(new RegExp(fitnessStrings.block.suggested))).toBeNull();
    });

    it('FR-008: without an active program it says so and links to Programs', () => {
      renderHome({ overview: null });

      expect(screen.getByText(fitnessStrings.home.noActiveProgram)).toBeDefined();
      expect(
        screen.getByRole('link', { name: fitnessStrings.home.chooseProgram }).getAttribute('href'),
      ).toBe('/fitness-tracker/programs');
    });
  });

  it('opens the weigh-in input from the button', () => {
    renderHome();

    fireEvent.click(screen.getByRole('button', { name: fitnessStrings.home.weighIn }));

    expect(
      screen.getByRole('textbox', { name: fitnessStrings.home.weighInInputLabel }),
    ).toBeDefined();
  });
});
