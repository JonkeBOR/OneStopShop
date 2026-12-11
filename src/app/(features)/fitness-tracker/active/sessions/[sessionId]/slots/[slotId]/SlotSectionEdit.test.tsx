import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SessionSlotSettings } from '@/domain/types';
import { fitnessErrorStrings, fitnessStrings } from '@/lib/strings/fitness';
import { SlotSectionEdit } from './SlotSectionEdit';

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

let sessionCounter = 0;

function settingsFixture(overrides: Partial<SessionSlotSettings> = {}): SessionSlotSettings {
  sessionCounter += 1;
  return {
    sessionId: `slot-session-${sessionCounter}`,
    status: 'in_progress',
    exercise: { id: 'e1', name: 'Incline bench press', isArchived: false },
    plannedSetIds: ['p1', 'p2'],
    variants: [
      { id: 'v1', name: 'Barbell', description: 'Bench at 30°' },
      { id: 'v2', name: 'Dumbbell', description: null },
    ],
    selectedVariantId: 'v1',
    isLocked: false,
    ...overrides,
  };
}

describe('SlotSectionEdit', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockResolvedValue(Response.json({}));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    router.refresh.mockReset();
    router.push.mockReset();
    window.localStorage.clear();
  });

  function picker(): HTMLSelectElement {
    const element = screen.getByRole('combobox', {
      name: fitnessStrings.session.variantLabel('Incline bench press'),
    });
    if (!(element instanceof HTMLSelectElement)) {
      throw new Error('The picker is not a select');
    }
    return element;
  }

  it('is titled with the exercise and goes back to the session', () => {
    const settings = settingsFixture();
    render(<SlotSectionEdit slotId="s1" settings={settings} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Incline bench press' })).toBeDefined();
    expect(
      screen.getByRole('link', { name: fitnessStrings.navigation.toSession }).getAttribute('href'),
    ).toBe(`/fitness-tracker/active/sessions/${settings.sessionId}`);
    expect(picker().value).toBe('v1');
  });

  it('puts the picker under an "Exercise variant" heading', () => {
    render(<SlotSectionEdit slotId="s1" settings={settingsFixture()} />);

    const section = screen.getByRole('region', {
      name: fitnessStrings.slotSectionEdit.variantHeading,
    });
    expect(
      within(section).getByRole('heading', {
        level: 2,
        name: fitnessStrings.slotSectionEdit.variantHeading,
      }),
    ).toBeDefined();
    expect(within(section).getByRole('combobox')).toBe(picker());
  });

  it('disables the picker once a set of the slot is logged, with the hint and the description shown', () => {
    render(<SlotSectionEdit slotId="s1" settings={settingsFixture({ isLocked: true })} />);

    expect(picker().disabled).toBe(true);
    expect(screen.getByText(fitnessStrings.session.variantLockedHint)).toBeDefined();
    expect(screen.getByText('Bench at 30°')).toBeDefined();
  });

  it('drops the slot’s typed weights and stays on the page after a switch', async () => {
    const settings = settingsFixture();
    const draftsKey = `fitness:session:${settings.sessionId}`;
    window.localStorage.setItem(
      draftsKey,
      JSON.stringify({ p1: { weight: '70', reps: '8' }, p9: { weight: '50' } }),
    );
    render(<SlotSectionEdit slotId="s1" settings={settings} />);

    fireEvent.change(picker(), { target: { value: 'v2' } });

    await waitFor(() => expect(router.refresh).toHaveBeenCalledTimes(1));
    expect(router.push).not.toHaveBeenCalled();
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `/api/fitness/sessions/${settings.sessionId}/slots/s1/variant`,
    );
    expect(JSON.parse(window.localStorage.getItem(draftsKey) ?? '')).toEqual({
      p1: { reps: '8' },
      p9: { weight: '50' },
    });
  });

  it('stays and shows the message when the switch fails', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'variant-locked' }, { status: 409 }));
    render(<SlotSectionEdit slotId="s1" settings={settingsFixture()} />);

    fireEvent.change(picker(), { target: { value: 'v2' } });

    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toBe(fitnessErrorStrings['variant-locked']),
    );
    expect(picker().value).toBe('v1');
    expect(screen.getByText('Bench at 30°')).toBeDefined();
    expect(router.push).not.toHaveBeenCalled();
  });

  function variantRegion(): HTMLElement {
    return screen.getByRole('region', { name: fitnessStrings.slotSectionEdit.variantHeading });
  }

  it('orders the panel’s headings as Exercise variant then Description', () => {
    render(<SlotSectionEdit slotId="s1" settings={settingsFixture()} />);

    const headings = within(variantRegion()).getAllByRole('heading', { level: 2 });
    expect(headings.map((heading) => heading.textContent)).toEqual([
      fitnessStrings.slotSectionEdit.variantHeading,
      fitnessStrings.slotSectionEdit.descriptionHeading,
    ]);
  });

  it('shows the selected variant’s description under the picker, after the Description heading', () => {
    render(<SlotSectionEdit slotId="s1" settings={settingsFixture()} />);

    const heading = within(variantRegion()).getByRole('heading', {
      level: 2,
      name: fitnessStrings.slotSectionEdit.descriptionHeading,
    });
    const description = within(variantRegion()).getByText('Bench at 30°');
    expect(
      heading.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('shows the chosen variant’s description as soon as it is chosen, and the no-description message while it has none', () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => undefined));
    render(<SlotSectionEdit slotId="s1" settings={settingsFixture()} />);

    fireEvent.change(picker(), { target: { value: 'v2' } });

    expect(within(variantRegion()).queryByText('Bench at 30°')).toBeNull();
    expect(
      within(variantRegion()).getByText(fitnessStrings.slotSectionEdit.noDescription),
    ).toBeDefined();
  });

  it('still shows the description once the picker is locked', () => {
    render(<SlotSectionEdit slotId="s1" settings={settingsFixture({ isLocked: true })} />);

    expect(within(variantRegion()).getByText('Bench at 30°')).toBeDefined();
  });

  it('keeps the line breaks of a description', () => {
    const settings = settingsFixture({
      variants: [{ id: 'v1', name: 'Barbell', description: 'Bench at 30°\nFeet flat' }],
    });
    render(<SlotSectionEdit slotId="s1" settings={settings} />);

    expect(within(variantRegion()).getByText(/Feet flat/).textContent).toBe(
      'Bench at 30°\nFeet flat',
    );
  });

  it('describes the picker with the description', () => {
    render(<SlotSectionEdit slotId="s1" settings={settingsFixture()} />);

    const describedBy = picker().getAttribute('aria-describedby') ?? '';
    const description = within(variantRegion()).getByText('Bench at 30°');
    expect(describedBy.split(' ')).toContain(description.id);
  });

  it('loads a lone variant disabled, with its description and no locked hint', () => {
    const settings = settingsFixture({
      variants: [{ id: 'v1', name: 'Barbell', description: 'Bench at 30°' }],
    });
    render(<SlotSectionEdit slotId="s1" settings={settings} />);

    expect(picker().disabled).toBe(true);
    expect(picker().value).toBe('v1');
    expect(within(variantRegion()).getByText('Bench at 30°')).toBeDefined();
    expect(
      within(variantRegion()).queryByText(fitnessStrings.session.variantLockedHint),
    ).toBeNull();
  });

  it('shows the no-description message for a variant without one', () => {
    const settings = settingsFixture({ selectedVariantId: 'v2' });
    render(<SlotSectionEdit slotId="s1" settings={settings} />);

    expect(
      within(variantRegion()).getByText(fitnessStrings.slotSectionEdit.noDescription),
    ).toBeDefined();
  });
});
