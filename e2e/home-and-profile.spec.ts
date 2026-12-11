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

  await page.goto('/fitness-tracker');
  await expect(page.getByRole('button', { name: fitnessStrings.home.weighIn })).toBeVisible();
  await expect(bodyweightHeading).toHaveCount(0);
});
