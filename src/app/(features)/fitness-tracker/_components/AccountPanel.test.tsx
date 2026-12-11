import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { authStrings } from '@/lib/strings/auth';
import { AccountPanel } from './AccountPanel';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
  };
});

function openPanel(): HTMLElement {
  render(<AccountPanel initials="AM" displayName="Alex Morgan" />);
  fireEvent.click(screen.getByRole('button', { name: authStrings.account }));
  return screen.getByRole('dialog');
}

it('shows the initials on a button named Account', () => {
  render(<AccountPanel initials="AM" displayName="Alex Morgan" />);

  expect(screen.getByRole('button', { name: authStrings.account }).textContent).toBe('AM');
});

it('opens the panel with the name and a sign-out form', () => {
  const panel = openPanel();

  expect(within(panel).getByText(authStrings.signedInAs)).toBeDefined();
  expect(within(panel).getByText('Alex Morgan')).toBeDefined();
  const form = within(panel).getByRole('button', { name: authStrings.signOut }).closest('form');
  expect(form?.getAttribute('method')).toBe('post');
  expect(form?.getAttribute('action')).toBe('/api/auth/sign-out');
});

it('closes on a tap on the backdrop', () => {
  const panel = openPanel();

  fireEvent.click(panel);

  expect(panel.hasAttribute('open')).toBe(false);
});

it('stays open on a tap inside the panel', () => {
  const panel = openPanel();

  fireEvent.click(within(panel).getByText('Alex Morgan'));

  expect(panel.hasAttribute('open')).toBe(true);
});

it('focuses the panel rather than Sign out when it opens', () => {
  const panel = openPanel();

  expect(document.activeElement).not.toBe(
    within(panel).getByRole('button', { name: authStrings.signOut }),
  );
  expect(panel.contains(document.activeElement)).toBe(true);
});
