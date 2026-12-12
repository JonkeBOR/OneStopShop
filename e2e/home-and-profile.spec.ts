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

test('Home shows the active program with its block progress', async ({ page, context }) => {
  const run = Date.now().toString(36);
  const programName = `Card ${run}`;
  const workoutName = `Day ${run}`;
  const exerciseName = `Press ${run}`;
  await signIn(context);

  await page.goto('/fitness-tracker/profile');
  await page.getByRole('link', { name: fitnessStrings.profile.programsLink }).click();
  await page.getByRole('link', { name: fitnessStrings.programs.add }).click();
  await page.getByLabel(fitnessStrings.programEdit.nameLabel, { exact: true }).fill(programName);
  await page.getByRole('button', { name: fitnessStrings.common.submit }).click();
  await expect(page.getByRole('heading', { level: 1, name: programName })).toBeVisible();

  await page.getByRole('link', { name: fitnessStrings.programEdit.addWorkout }).click();
  await page.getByLabel(fitnessStrings.workoutEdit.nameLabel, { exact: true }).fill(workoutName);
  await page.getByRole('button', { name: fitnessStrings.common.submit }).click();
  await expect(page.getByRole('heading', { level: 1, name: workoutName })).toBeVisible();

  await page.getByRole('link', { name: fitnessStrings.workoutEdit.addExercise }).click();
  await page
    .getByLabel(fitnessStrings.workoutEdit.exerciseLabel, { exact: true })
    .selectOption({ label: fitnessStrings.workoutEdit.newExerciseOption });
  await page.getByLabel(fitnessStrings.workoutEdit.newExerciseNameLabel).fill(exerciseName);
  await page.getByLabel(fitnessStrings.workoutEdit.setsLabel, { exact: true }).fill('1');
  await page.getByLabel(fitnessStrings.workoutEdit.repsLabel, { exact: true }).fill('10');
  await page.getByRole('button', { name: fitnessStrings.workoutEdit.save }).click();
  await expect(page.getByRole('heading', { level: 1, name: workoutName })).toBeVisible();

  await page.getByRole('link', { name: fitnessStrings.navigation.toProgram }).click();
  await page.getByRole('button', { name: fitnessStrings.programEdit.activate }).click();
  await expect(page.getByText(fitnessStrings.programEdit.active, { exact: true })).toBeVisible();

  await page
    .getByRole('navigation', { name: fitnessStrings.tabBar.label })
    .getByRole('link', { name: fitnessStrings.tabBar.home })
    .click();
  const card = page.getByRole('link', { name: new RegExp(programName) });
  await expect(card).toHaveAttribute('href', '/fitness-tracker/active');
  await expect(card).toContainText('Block 1 of 1');
  await expect(card).toContainText(fitnessStrings.activeProgram.progress(0, 1));
  const upNext = page.getByRole('button', { name: new RegExp(workoutName) });
  await expect(upNext).toContainText(fitnessStrings.block.suggested);
  await upNext.click();
  await expect(page).toHaveURL(/\/fitness-tracker\/active\/sessions\//);
});
