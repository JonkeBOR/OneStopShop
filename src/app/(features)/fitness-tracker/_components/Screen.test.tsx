import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Screen } from './Screen';

const body = 'Body';

it('FR-003: shows the title, a back link and the content, with the content inside main', () => {
  render(
    <Screen title="Program edit" back={{ href: '/fitness-tracker/programs', label: 'Programs' }}>
      <p>{body}</p>
    </Screen>,
  );

  expect(screen.getByRole('heading', { level: 1, name: 'Program edit' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Programs' }).getAttribute('href')).toBe(
    '/fitness-tracker/programs',
  );
  expect(screen.getByRole('main').textContent).toBe(body);
});

it('has no back link when it is given none', () => {
  render(
    <Screen title="Home" back={null}>
      <p>{body}</p>
    </Screen>,
  );

  expect(screen.queryByRole('link')).toBeNull();
});

it('shows an action beside the title when it is given one', () => {
  render(
    <Screen title="Day 1" back={null} action={<button type="button" aria-label="Finish" />}>
      <p>{body}</p>
    </Screen>,
  );

  const heading = screen.getByRole('heading', { level: 1, name: 'Day 1' });
  expect(heading.parentElement?.contains(screen.getByRole('button', { name: 'Finish' }))).toBe(
    true,
  );
});

it('puts the back link, the title and the action in one header row', () => {
  render(
    <Screen
      title="Program edit"
      back={{ href: '/fitness-tracker/programs', label: 'Programs' }}
      action={<button type="button" aria-label="Finish" />}
    >
      <p>{body}</p>
    </Screen>,
  );

  const [first, second, third, ...rest] = Array.from(screen.getByRole('banner').children);
  expect(first).toBe(screen.getByRole('link', { name: 'Programs' }));
  expect(second).toBe(screen.getByRole('heading', { level: 1, name: 'Program edit' }));
  expect(third?.contains(screen.getByRole('button', { name: 'Finish' }))).toBe(true);
  expect(rest).toHaveLength(0);
});

it('keeps the title first in the row when there is no back link', () => {
  render(
    <Screen title="Day 1" back={null} action={<button type="button" aria-label="Finish" />}>
      <p>{body}</p>
    </Screen>,
  );

  const children = Array.from(screen.getByRole('banner').children);
  expect(children).toHaveLength(2);
  expect(children[0]).toBe(screen.getByRole('heading', { level: 1, name: 'Day 1' }));
});

it('has only the title when there is neither a back link nor an action', () => {
  render(
    <Screen title="Home" back={null}>
      <p>{body}</p>
    </Screen>,
  );

  const children = Array.from(screen.getByRole('banner').children);
  expect(children).toEqual([screen.getByRole('heading', { level: 1, name: 'Home' })]);
});
