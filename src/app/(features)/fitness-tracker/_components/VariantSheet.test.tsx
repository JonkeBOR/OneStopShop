import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitnessErrorStrings, fitnessStrings } from '@/lib/strings/fitness';
import { VariantSheet } from './VariantSheet';

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const copy = fitnessStrings.exerciseEdit.variants;

const gymA = { id: 'v1', name: 'Gym A', description: 'Pads flat' };

describe('VariantSheet', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open');
    };
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockResolvedValue(Response.json({}));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    router.refresh.mockReset();
  });

  function sheet(): HTMLDialogElement {
    const dialog = document.querySelector('dialog');
    if (!(dialog instanceof HTMLDialogElement)) {
      throw new Error('No sheet rendered');
    }
    return dialog;
  }

  function field(label: string): HTMLInputElement | HTMLTextAreaElement {
    const element = within(sheet()).getByLabelText(label);
    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
      throw new Error(`${label} is not a field`);
    }
    return element;
  }

  function requestBody(call = 0): unknown {
    const body = fetchMock.mock.calls[call]?.[1]?.body;
    return typeof body === 'string' ? JSON.parse(body) : undefined;
  }

  it('opens an empty "New variant" sheet from the add button', () => {
    render(<VariantSheet exerciseId="e1" variant={null} />);

    expect(sheet().hasAttribute('open')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: copy.add }));

    expect(sheet().hasAttribute('open')).toBe(true);
    expect(within(sheet()).getByRole('heading', { name: copy.sheet.createTitle })).toBeDefined();
    expect(sheet().getAttribute('aria-labelledby')).toBe(
      within(sheet()).getByRole('heading').getAttribute('id'),
    );
    expect(field(copy.sheet.nameLabel).value).toBe('');
    expect(field(copy.sheet.descriptionLabel).value).toBe('');
  });

  it('adds a variant with its name and description, then closes and refreshes', async () => {
    render(<VariantSheet exerciseId="e1" variant={null} />);
    fireEvent.click(screen.getByRole('button', { name: copy.add }));

    fireEvent.change(field(copy.sheet.nameLabel), { target: { value: 'Gym C' } });
    fireEvent.change(field(copy.sheet.descriptionLabel), {
      target: { value: 'Seat 4\nFeet high' },
    });
    fireEvent.click(within(sheet()).getByRole('button', { name: copy.sheet.create }));

    await waitFor(() => expect(router.refresh).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/exercises/e1/variants');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('POST');
    expect(requestBody()).toEqual({ name: 'Gym C', description: 'Seat 4\nFeet high' });
    expect(sheet().hasAttribute('open')).toBe(false);
  });

  it('opens an "Edit variant" sheet prefilled from the edit button and saves with PATCH', async () => {
    render(<VariantSheet exerciseId="e1" variant={gymA} />);

    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(within(sheet()).getByRole('heading', { name: copy.sheet.editTitle })).toBeDefined();
    expect(field(copy.sheet.nameLabel).value).toBe('Gym A');
    expect(field(copy.sheet.descriptionLabel).value).toBe('Pads flat');
    fireEvent.click(within(sheet()).getByRole('button', { name: copy.sheet.save }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/exercises/e1/variants/v1');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('PATCH');
    expect(requestBody()).toEqual({ name: 'Gym A', description: 'Pads flat' });
  });

  it('prefills an empty description for a variant without one', () => {
    render(<VariantSheet exerciseId="e1" variant={{ ...gymA, description: null }} />);

    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(field(copy.sheet.descriptionLabel).value).toBe('');
  });

  it('shows a refusal inside the sheet and keeps it open with what was typed', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'name-taken' }, { status: 409 }));
    render(<VariantSheet exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    fireEvent.change(field(copy.sheet.nameLabel), { target: { value: 'Gym B' } });
    fireEvent.click(within(sheet()).getByRole('button', { name: copy.sheet.save }));

    expect(await within(sheet()).findByText(fitnessErrorStrings['name-taken'])).toBeDefined();
    expect(sheet().hasAttribute('open')).toBe(true);
    expect(field(copy.sheet.nameLabel).value).toBe('Gym B');
    expect(router.refresh).not.toHaveBeenCalled();
  });

  it('discards the typing on Cancel and shows the stored values when reopened', () => {
    render(<VariantSheet exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));
    fireEvent.change(field(copy.sheet.nameLabel), { target: { value: 'Typo' } });
    fireEvent.change(field(copy.sheet.descriptionLabel), { target: { value: 'Typo' } });

    fireEvent.click(within(sheet()).getByRole('button', { name: fitnessStrings.common.cancel }));

    expect(sheet().hasAttribute('open')).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));
    expect(field(copy.sheet.nameLabel).value).toBe('Gym A');
    expect(field(copy.sheet.descriptionLabel).value).toBe('Pads flat');
  });

  it('clears an earlier error when reopened', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'name-taken' }, { status: 409 }));
    render(<VariantSheet exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));
    fireEvent.click(within(sheet()).getByRole('button', { name: copy.sheet.save }));
    await within(sheet()).findByText(fitnessErrorStrings['name-taken']);

    fireEvent.click(within(sheet()).getByRole('button', { name: fitnessStrings.common.cancel }));
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(within(sheet()).queryByText(fitnessErrorStrings['name-taken'])).toBeNull();
  });

  it('shows the newly stored values when reopened after the variant changes', () => {
    const { rerender } = render(<VariantSheet exerciseId="e1" variant={gymA} />);

    rerender(<VariantSheet exerciseId="e1" variant={{ ...gymA, description: 'Seat 5' }} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(field(copy.sheet.descriptionLabel).value).toBe('Seat 5');
  });

  it('sends one request and disables the submit button while saving', async () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => undefined));
    render(<VariantSheet exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));
    const save = within(sheet()).getByRole<HTMLButtonElement>('button', {
      name: copy.sheet.save,
    });

    fireEvent.click(save);
    fireEvent.click(save);

    await waitFor(() => expect(save.disabled).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('focuses the sheet itself on opening, not the name field, so the keyboard stays down', () => {
    render(<VariantSheet exerciseId="e1" variant={gymA} />);

    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(document.activeElement).not.toBe(field(copy.sheet.nameLabel));
    expect(sheet().contains(document.activeElement)).toBe(true);
  });

  it('shows a refusal beside the buttons, outside the scrolling fields', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'name-taken' }, { status: 409 }));
    render(<VariantSheet exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    fireEvent.click(within(sheet()).getByRole('button', { name: copy.sheet.save }));

    const alert = await within(sheet()).findByRole('alert');
    expect(
      alert.parentElement?.contains(within(sheet()).getByRole('button', { name: copy.sheet.save })),
    ).toBe(true);
    expect(alert.parentElement?.contains(field(copy.sheet.descriptionLabel))).toBe(false);
  });

  it('limits the description to 2000 characters', () => {
    render(<VariantSheet exerciseId="e1" variant={null} />);
    fireEvent.click(screen.getByRole('button', { name: copy.add }));

    expect(field(copy.sheet.descriptionLabel).maxLength).toBe(2000);
  });
});
