import { expect, test } from '@playwright/test';
import { fitnessStrings } from '@/lib/strings/fitness';
import { signIn } from './session';

test('Profile holds the bodyweight chart and the Programs and Exercises links', async ({
  page,
  context,
}) => {
  const bodyweightHeading = page.getByRole('heading', {
    name: fitnessStrings.progress.bodyweight.heading,
  });
  await signIn(context);

  await page.goto('/fitness-tracker/profile');
  await expect(
    page.getByRole('heading', { level: 1, name: fitnessStrings.profile.title }),
  ).toBeVisible();
  await expect(bodyweightHeading).toBeVisible();
  await expect(page.getByRole('link', { name: fitnessStrings.profile.programsLink })).toBeVisible();
  await expect(
    page.getByRole('link', { name: fitnessStrings.profile.exercisesLink }),
  ).toBeVisible();

  await page
    .getByRole('navigation', { name: fitnessStrings.tabBar.label })
    .getByRole('link', { name: fitnessStrings.tabBar.home })
    .click();
  await expect(page.getByRole('button', { name: fitnessStrings.home.weighIn })).toBeVisible();
  await expect(bodyweightHeading).toHaveCount(0);
});

test('the Profile tab reaches Profile and stays highlighted on Programs', async ({
  page,
  context,
}) => {
  const tabBar = page.getByRole('navigation', { name: fitnessStrings.tabBar.label });
  const homeTab = tabBar.getByRole('link', { name: fitnessStrings.tabBar.home });
  const profileTab = tabBar.getByRole('link', { name: fitnessStrings.tabBar.profile });
  await signIn(context);

  await page.goto('/fitness-tracker');
  await profileTab.click();
  await expect(page).toHaveURL('/fitness-tracker/profile');
  await expect(profileTab).toHaveAttribute('aria-current', 'page');

  await page.getByRole('link', { name: fitnessStrings.profile.programsLink }).click();
  await expect(page).toHaveURL('/fitness-tracker/programs');
  await expect(profileTab).toHaveAttribute('aria-current', 'page');
  await expect(homeTab).not.toHaveAttribute('aria-current', 'page');
});
