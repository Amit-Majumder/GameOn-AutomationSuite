import { test } from '@playwright/test';
import { expect } from '@utils/expect';

/**
 * Smoke checks that require no authentication. They verify the framework is
 * wired up correctly and the app under test is reachable at BASE_URL.
 *
 * Run with: `npx playwright test --project=smoke`
 */
test.describe('Smoke', () => {
  // The home page is reachable, has a recognisable title, and shows the
  // TurfZone brand link in the header.
  test('home page loads with the TurfZone brand', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/TurfZone|GameOn|Turf/i);
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'TurfZone Kolkata' }),
    ).toBeVisibleInViewport();
  });

  // The sign-in route is reachable and renders its form (email field and the
  // Sign In button).
  test('sign in page is reachable and shows the form', async ({ page }) => {
    await page.goto('/signin');

    await expect(page.getByPlaceholder('Email or number')).toBeVisibleInViewport();
    await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisibleInViewport();
  });
});
