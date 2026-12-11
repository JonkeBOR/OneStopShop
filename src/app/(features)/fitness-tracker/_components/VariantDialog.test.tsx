import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitnessErrorStrings, fitnessStrings } from '@/lib/strings/fitness';
import { VariantDialog } from './VariantDialog';

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const copy = fitnessStrings.exerciseEdit.variants;

const gymA = { id: 'v1', name: 'Gym A', description: 'Pads flat' };

describe('VariantDialog', () => {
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

  function dialog(): HTMLDialogElement {
    const element = document.querySelector('dialog');
    if (!(element instanceof HTMLDialogElement)) {
      throw new Error('No dialog rendered');
    }
    return element;
  }

  function field(label: string): HTMLInputElement | HTMLTextAreaElement {
    const element = within(dialog()).getByLabelText(label);
    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
      throw new Error(`${label} is not a field`);
    }
    return element;
  }

  function requestBody(call = 0): unknown {
    const body = fetchMock.mock.calls[call]?.[1]?.body;
    return typeof body === 'string' ? JSON.parse(body) : undefined;
  }

  it('opens an empty "New variant" dialog from the add button', () => {
    render(<VariantDialog exerciseId="e1" variant={null} />);

    expect(dialog().hasAttribute('open')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: copy.add }));

    expect(dialog().hasAttribute('open')).toBe(true);
    expect(within(dialog()).getByRole('heading', { name: copy.dialog.createTitle })).toBeDefined();
    expect(dialog().getAttribute('aria-labelledby')).toBe(
      within(dialog()).getByRole('heading').getAttribute('id'),
    );
    expect(field(copy.dialog.nameLabel).value).toBe('');
    expect(field(copy.dialog.descriptionLabel).value).toBe('');
  });

  it('adds a variant with its name and description, then closes and refreshes', async () => {
    render(<VariantDialog exerciseId="e1" variant={null} />);
    fireEvent.click(screen.getByRole('button', { name: copy.add }));

    fireEvent.change(field(copy.dialog.nameLabel), { target: { value: 'Gym C' } });
    fireEvent.change(field(copy.dialog.descriptionLabel), {
      target: { value: 'Seat 4\nFeet high' },
    });
    fireEvent.click(within(dialog()).getByRole('button', { name: copy.dialog.create }));

    await waitFor(() => expect(router.refresh).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/exercises/e1/variants');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('POST');
    expect(requestBody()).toEqual({ name: 'Gym C', description: 'Seat 4\nFeet high' });
    expect(dialog().hasAttribute('open')).toBe(false);
  });

  it('opens an "Edit variant" dialog prefilled from the edit button and saves with PATCH', async () => {
    render(<VariantDialog exerciseId="e1" variant={gymA} />);

    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(within(dialog()).getByRole('heading', { name: copy.dialog.editTitle })).toBeDefined();
    expect(field(copy.dialog.nameLabel).value).toBe('Gym A');
    expect(field(copy.dialog.descriptionLabel).value).toBe('Pads flat');
    fireEvent.click(within(dialog()).getByRole('button', { name: copy.dialog.save }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/exercises/e1/variants/v1');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('PATCH');
    expect(requestBody()).toEqual({ name: 'Gym A', description: 'Pads flat' });
  });

  it('prefills an empty description for a variant without one', () => {
    render(<VariantDialog exerciseId="e1" variant={{ ...gymA, description: null }} />);

    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(field(copy.dialog.descriptionLabel).value).toBe('');
  });

  it('shows a refusal inside the dialog and keeps it open with what was typed', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'name-taken' }, { status: 409 }));
    render(<VariantDialog exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    fireEvent.change(field(copy.dialog.nameLabel), { target: { value: 'Gym B' } });
    fireEvent.click(within(dialog()).getByRole('button', { name: copy.dialog.save }));

    expect(await within(dialog()).findByText(fitnessErrorStrings['name-taken'])).toBeDefined();
    expect(dialog().hasAttribute('open')).toBe(true);
    expect(field(copy.dialog.nameLabel).value).toBe('Gym B');
    expect(router.refresh).not.toHaveBeenCalled();
  });

  it('discards the typing on Cancel and shows the stored values when reopened', () => {
    render(<VariantDialog exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));
    fireEvent.change(field(copy.dialog.nameLabel), { target: { value: 'Typo' } });
    fireEvent.change(field(copy.dialog.descriptionLabel), { target: { value: 'Typo' } });

    fireEvent.click(within(dialog()).getByRole('button', { name: fitnessStrings.common.cancel }));

    expect(dialog().hasAttribute('open')).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));
    expect(field(copy.dialog.nameLabel).value).toBe('Gym A');
    expect(field(copy.dialog.descriptionLabel).value).toBe('Pads flat');
  });

  it('clears an earlier error when reopened', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'name-taken' }, { status: 409 }));
    render(<VariantDialog exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));
    fireEvent.click(within(dialog()).getByRole('button', { name: copy.dialog.save }));
    await within(dialog()).findByText(fitnessErrorStrings['name-taken']);

    fireEvent.click(within(dialog()).getByRole('button', { name: fitnessStrings.common.cancel }));
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(within(dialog()).queryByText(fitnessErrorStrings['name-taken'])).toBeNull();
  });

  it('shows the newly stored values when reopened after the variant changes', () => {
    const { rerender } = render(<VariantDialog exerciseId="e1" variant={gymA} />);

    rerender(<VariantDialog exerciseId="e1" variant={{ ...gymA, description: 'Seat 5' }} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(field(copy.dialog.descriptionLabel).value).toBe('Seat 5');
  });

  it('sends one request and disables the submit button while saving', async () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => undefined));
    render(<VariantDialog exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));
    const save = within(dialog()).getByRole<HTMLButtonElement>('button', {
      name: copy.dialog.save,
    });

    fireEvent.click(save);
    fireEvent.click(save);

    await waitFor(() => expect(save.disabled).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('focuses the dialog itself on opening, not the name field, so the keyboard stays down', () => {
    render(<VariantDialog exerciseId="e1" variant={gymA} />);

    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    expect(document.activeElement).not.toBe(field(copy.dialog.nameLabel));
    expect(dialog().contains(document.activeElement)).toBe(true);
  });

  it('shows a refusal beside the buttons, outside the scrolling fields', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'name-taken' }, { status: 409 }));
    render(<VariantDialog exerciseId="e1" variant={gymA} />);
    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym A') }));

    fireEvent.click(within(dialog()).getByRole('button', { name: copy.dialog.save }));

    const alert = await within(dialog()).findByRole('alert');
    expect(
      alert.parentElement?.contains(
        within(dialog()).getByRole('button', { name: copy.dialog.save }),
      ),
    ).toBe(true);
    expect(alert.parentElement?.contains(field(copy.dialog.descriptionLabel))).toBe(false);
  });

  it('limits the description to 2000 characters', () => {
    render(<VariantDialog exerciseId="e1" variant={null} />);
    fireEvent.click(screen.getByRole('button', { name: copy.add }));

    expect(field(copy.dialog.descriptionLabel).maxLength).toBe(2000);
  });
});
