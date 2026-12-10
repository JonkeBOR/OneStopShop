import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { overviewFixture } from '@/app/(features)/fitness-tracker/_components/test-fixtures';
import type { TrainingOverview } from '@/domain/types';
import { fitnessStrings } from '@/lib/strings/fitness';
import { ActiveProgramScreen } from './ActiveProgramScreen';

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const fourBlocks: TrainingOverview['blocks'] = [
  { id: 'b1', number: 1, label: null, status: 'complete', finishedCount: 2 },
  { id: 'b2', number: 2, label: 'Deload', status: 'current', finishedCount: 1 },
  { id: 'b3', number: 3, label: null, status: 'upcoming', finishedCount: 0 },
  { id: 'b4', number: 4, label: 'Peak', status: 'upcoming', finishedCount: 0 },
];

describe('ActiveProgramScreen', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open');
    };
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockResolvedValue(Response.json({ newPass: false }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    router.refresh.mockReset();
    router.push.mockReset();
  });

  function renderScreen(overview: TrainingOverview = overviewFixture({ blocks: fourBlocks })) {
    return render(<ActiveProgramScreen overview={overview} />);
  }

  function blockList() {
    return screen.getByRole('list', { name: fitnessStrings.activeProgram.blocksTitle });
  }

  it('FR-010: shows the program name and no cycle number, dates or past passes', () => {
    renderScreen();

    expect(screen.getByRole('heading', { level: 1, name: 'Strength' })).toBeDefined();
    expect(screen.queryByText(/cycle/i)).toBeNull();
    expect(screen.queryByText(/pass/i)).toBeNull();
  });

  it('FR-011: lists every block in order with its label, progress and status', () => {
    renderScreen();

    const rows = within(blockList()).getAllByRole('listitem');
    expect(rows).toHaveLength(4);
    const second = rows[1] as HTMLElement;
    expect(within(second).getByText(fitnessStrings.block.title(2, 'Deload'))).toBeDefined();
    expect(within(second).getByText(fitnessStrings.activeProgram.progress(1, 2))).toBeDefined();
    expect(within(second).getByText(fitnessStrings.activeProgram.status.current)).toBeDefined();
    expect(
      within(rows[0] as HTMLElement).getByText(fitnessStrings.activeProgram.status.complete),
    ).toBeDefined();
    expect(
      within(rows[2] as HTMLElement).getByText(fitnessStrings.activeProgram.status.upcoming),
    ).toBeDefined();
  });

  it('FR-011: shows a skipped block as skipped', () => {
    renderScreen(
      overviewFixture({
        blocks: [
          { id: 'b1', number: 1, label: null, status: 'skipped', finishedCount: 0 },
          { id: 'b2', number: 2, label: null, status: 'current', finishedCount: 0 },
        ],
        currentBlock: { id: 'b2', number: 2, label: null, isLast: true },
      }),
    );

    expect(screen.getByText(fitnessStrings.activeProgram.status.skipped)).toBeDefined();
  });

  it('FR-012: only the current block is a link, and it opens the block view', () => {
    renderScreen();

    const links = within(blockList()).getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('/fitness-tracker/active/block');
    expect(links[0]?.className).toMatch(/current/);
  });

  it('links to Program edit and back to the fitness tracker', () => {
    renderScreen();

    expect(
      screen
        .getByRole('link', { name: fitnessStrings.activeProgram.editProgram })
        .getAttribute('href'),
    ).toBe('/fitness-tracker/programs/p1');
    expect(
      screen.getByRole('link', { name: fitnessStrings.navigation.toHome }).getAttribute('href'),
    ).toBe('/fitness-tracker');
  });

  describe('skip to block', () => {
    function row(blockNumber: number): HTMLElement {
      return within(blockList()).getAllByRole('listitem')[blockNumber - 1] as HTMLElement;
    }

    function blockButton(blockNumber: number): HTMLElement {
      return within(row(blockNumber)).getByRole('button');
    }

    function openDialog(): HTMLElement {
      const dialog = document.querySelector<HTMLElement>('dialog[open]');
      if (!dialog) {
        throw new Error('No dialog is open');
      }
      return dialog;
    }

    it('US4 scenario 3, FR-040: every later block and block 1 can be tapped to skip, and there is no picker', () => {
      renderScreen();

      expect(blockButton(1).textContent).toContain(fitnessStrings.block.title(1, null));
      expect(blockButton(3).textContent).toContain(fitnessStrings.block.title(3, null));
      expect(blockButton(4).textContent).toContain(fitnessStrings.block.title(4, 'Peak'));
      expect(within(row(2)).queryByRole('button')).toBeNull();
      expect(screen.queryByRole('combobox')).toBeNull();
    });

    it('names the action before the block for screen readers', () => {
      renderScreen();

      expect(blockButton(3).getAttribute('aria-label')).toBe(
        fitnessStrings.activeProgram.skipToFor(fitnessStrings.block.title(3, null)),
      );
      expect(blockButton(1).getAttribute('aria-label')).toBe(
        fitnessStrings.activeProgram.startAgainAtFor(fitnessStrings.block.title(1, null)),
      );
    });

    it('edge case: on the last block only block 1 can be tapped', () => {
      renderScreen(
        overviewFixture({
          blocks: fourBlocks.map((block) =>
            block.number === 4
              ? { ...block, status: 'current' as const }
              : { ...block, status: 'complete' as const },
          ),
          currentBlock: { id: 'b4', number: 4, label: 'Peak', isLast: true },
        }),
      );

      expect(blockButton(1)).toBeDefined();
      expect(within(row(2)).queryByRole('button')).toBeNull();
      expect(within(row(3)).queryByRole('button')).toBeNull();
    });

    it('FR-038: a later block asks which blocks are skipped and that logged sets are kept', async () => {
      renderScreen();

      fireEvent.click(blockButton(4));
      expect(
        screen.getByText(fitnessStrings.activeProgram.skipConfirmLater(4, 2, 3)),
      ).toBeDefined();
      expect(fetchMock).not.toHaveBeenCalled();
      fireEvent.click(
        screen.getByRole('button', { name: fitnessStrings.activeProgram.skipConfirmLabel }),
      );

      await waitFor(() =>
        expect(router.push).toHaveBeenCalledWith('/fitness-tracker/active/block'),
      );
      expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/active-program/skip');
      expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ blockId: 'b4' }));
    });

    it('names the one skipped block when only the current block is passed over', () => {
      renderScreen();

      fireEvent.click(blockButton(3));

      expect(
        screen.getByText(fitnessStrings.activeProgram.skipConfirmLater(3, 2, 2)),
      ).toBeDefined();
    });

    it('FR-038: starting again asks for confirmation too', () => {
      renderScreen();

      fireEvent.click(blockButton(1));

      expect(screen.getByText(fitnessStrings.activeProgram.skipConfirmStartAgain)).toBeDefined();
    });

    it('cancelling sends nothing', () => {
      renderScreen();

      fireEvent.click(blockButton(3));
      fireEvent.click(screen.getByRole('button', { name: fitnessStrings.common.cancel }));

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('US4 scenario 8: mentions the open workout that will be finished', () => {
      renderScreen(
        overviewFixture({
          blocks: fourBlocks,
          workouts: [
            { id: 'w1', name: 'Upper A', status: 'in-progress', sessionId: 's1', finishedAt: null },
          ],
        }),
      );

      fireEvent.click(blockButton(3));

      expect(
        within(openDialog()).getByText(new RegExp(fitnessStrings.activeProgram.skipOpenWorkout)),
      ).toBeDefined();
    });
  });

  describe('pause', () => {
    it('US4 scenario 7, FR-038: confirms, pauses and goes home', async () => {
      renderScreen();

      fireEvent.click(screen.getByRole('button', { name: fitnessStrings.activeProgram.pause }));
      expect(screen.getByText(fitnessStrings.activeProgram.pauseConfirm)).toBeDefined();
      fireEvent.click(
        screen.getByRole('button', { name: fitnessStrings.activeProgram.pauseConfirmLabel }),
      );

      await waitFor(() => expect(router.push).toHaveBeenCalledWith('/fitness-tracker'));
      expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/active-program');
      expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('DELETE');
    });
  });
});
