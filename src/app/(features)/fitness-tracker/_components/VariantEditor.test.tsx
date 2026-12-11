import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitnessStrings } from '@/lib/strings/fitness';
import { VariantEditor } from './VariantEditor';

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const copy = fitnessStrings.exerciseEdit.variants;

describe('VariantEditor', () => {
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

  const variants = [
    { id: 'v1', name: 'Gym A', description: null },
    { id: 'v2', name: 'Gym B', description: null },
  ];

  it('lists each variant by name with an edit button and a remove button', () => {
    render(<VariantEditor exerciseId="e1" variants={variants} />);

    expect(screen.getByText('Gym A')).toBeTruthy();
    expect(screen.getByRole('button', { name: copy.edit('Gym A') })).toBeTruthy();
    expect(screen.getByRole('button', { name: copy.remove('Gym B') })).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('shows a trash icon to remove a variant', () => {
    render(<VariantEditor exerciseId="e1" variants={variants} />);

    expect(screen.getByRole('button', { name: copy.remove('Gym B') }).textContent).toBe('');
  });

  it('deletes a variant after confirming', async () => {
    render(<VariantEditor exerciseId="e1" variants={variants} />);

    fireEvent.click(screen.getByRole('button', { name: copy.remove('Gym B') }));
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: copy.removeConfirmLabel }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/fitness/exercises/e1/variants/v2');
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('DELETE');
  });

  it('warns that removing a variant deletes its last weights', () => {
    render(<VariantEditor exerciseId="e1" variants={variants} />);

    expect(screen.getAllByText(copy.removeConfirm)).toHaveLength(2);
  });

  it('lists a lone variant with an edit button and no remove button', () => {
    render(
      <VariantEditor
        exerciseId="e1"
        variants={[{ id: 'v1', name: 'Default', description: null }]}
      />,
    );

    expect(screen.getByRole('button', { name: copy.edit('Default') })).toBeTruthy();
    expect(screen.queryByRole('button', { name: copy.remove('Default') })).toBeNull();
  });

  it('opens the variant’s dialog from its edit button', () => {
    render(<VariantEditor exerciseId="e1" variants={variants} />);

    fireEvent.click(screen.getByRole('button', { name: copy.edit('Gym B') }));

    const dialog = screen.getByRole('dialog', { name: copy.dialog.editTitle });
    expect(within(dialog).getByLabelText<HTMLInputElement>(copy.dialog.nameLabel).value).toBe(
      'Gym B',
    );
  });

  it('has no add form of its own', () => {
    render(<VariantEditor exerciseId="e1" variants={variants} />);

    expect(screen.queryByRole('button', { name: copy.add })).toBeNull();
  });
});
