import { expect, test } from '@playwright/test';
import { authStrings } from '@/lib/strings/auth';
import { fitnessStrings } from '@/lib/strings/fitness';
import { signIn } from './session';

const signInErrors = [
  ['cancelled', authStrings.errors.cancelled],
  ['not-allowed', authStrings.errors.notAllowed],
  ['expired', authStrings.errors.expired],
  ['unavailable', authStrings.errors.unavailable],
] as const;

test.describe('sign-in and session', () => {
  for (const path of ['/', '/fitness-tracker']) {
    test(`signed out, ${path} shows the sign-in screen`, async ({ page }) => {
      await page.goto(path);

      const signInLink = page.getByRole('link', { name: authStrings.signInWithGoogle });
      await expect(signInLink).toBeVisible();
      await expect(signInLink).toHaveAttribute('href', /^\/api\/auth\/google/);
    });
  }

  for (const [code, message] of signInErrors) {
    test(`the sign-in screen explains the ${code} error`, async ({ page }) => {
      await page.goto(`/sign-in?error=${code}`);

      await expect(page.getByRole('alert').filter({ hasText: message })).toBeVisible();
    });
  }

  test('signed in, the sign-in screen sends the owner to the fitness home', async ({
    page,
    context,
  }) => {
    await signIn(context);
    await page.goto('/sign-in');

    await expect(page).toHaveURL('/fitness-tracker');
    await expect(
      page.getByRole('heading', { level: 1, name: fitnessStrings.home.title }),
    ).toBeVisible();
  });

  test('signed in, the app root opens the fitness home', async ({ page, context }) => {
    await signIn(context);
    await page.goto('/');

    await expect(page).toHaveURL('/fitness-tracker');
  });

  test('signing out from the account panel returns to sign-in and protects the app again', async ({
    page,
    context,
  }) => {
    await signIn(context);
    await page.goto('/fitness-tracker');
    await page.getByRole('button', { name: authStrings.account }).click();
    await page.getByRole('dialog').getByRole('button', { name: authStrings.signOut }).click();

    await expect(page.getByRole('link', { name: authStrings.signInWithGoogle })).toBeVisible();

    await page.goto('/');
    await expect(page.getByRole('link', { name: authStrings.signInWithGoogle })).toBeVisible();
  });
});

test.describe('account panel', () => {
  test.beforeEach(async ({ context }) => {
    await signIn(context);
  });

  test('the account button shows the initials and opens the panel with the name', async ({
    page,
  }) => {
    await page.goto('/fitness-tracker');

    const button = page.getByRole('button', { name: authStrings.account });
    await expect(button).toHaveText('AM');
    await button.click();

    const panel = page.getByRole('dialog');
    await expect(panel.getByText(authStrings.signedInAs)).toBeVisible();
    await expect(panel.getByText('Alex Morgan')).toBeVisible();
  });

  test('a tap outside the account panel closes it', async ({ page }) => {
    await page.goto('/fitness-tracker');
    await page.getByRole('button', { name: authStrings.account }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.mouse.click(20, 500);

    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

test.describe('fitness tracker home', () => {
  test('signed in, the fitness tracker offers the weigh-in and the programs link', async ({
    page,
    context,
  }) => {
    await signIn(context);
    await page.goto('/fitness-tracker');

    await expect(page.getByRole('button', { name: fitnessStrings.home.weighIn })).toBeVisible();
    await expect(page.getByRole('link', { name: fitnessStrings.home.programsLink })).toBeVisible();
  });

  test('the fitness tracker opens directly from its address', async ({ page, context }) => {
    await signIn(context);
    await page.goto('/fitness-tracker');

    await expect(
      page.getByRole('heading', { level: 1, name: fitnessStrings.home.title }),
    ).toBeVisible();
  });

  test('an unknown feature address is not found', async ({ page, context }) => {
    await signIn(context);
    const response = await page.goto('/no-such-feature');

    expect(response?.status()).toBe(404);
  });
});
