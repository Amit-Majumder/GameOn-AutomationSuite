/* eslint-disable playwright/no-networkidle -- waiting for the network to settle
   is intentional here to capture stable screenshots of this client-rendered app. */
import { test, expect } from '@fixtures/test-fixtures';
import { ROUTES } from '@data/routes';

/**
 * Visual regression baselines.
 *
 * Run `npm run test:visual:update` once to generate baselines, then
 * `npm run test:visual` to compare. Dynamic/animated regions are avoided by
 * snapshotting stable, mostly-static surfaces with animations disabled.
 */
test.describe('Visual (logged out)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // Captures a full-page screenshot of the sign-in page and compares it against
  // the stored baseline to catch unintended visual regressions.
  test('sign-in page', async ({ page }) => {
    await page.goto(ROUTES.signIn);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveScreenshot('signin.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  // Captures the home page above-the-fold viewport and compares it against the
  // stored baseline to catch unintended visual regressions.
  test('home above-the-fold', async ({ page }) => {
    await page.goto(ROUTES.home);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveScreenshot('home.png', {
      fullPage: false,
      animations: 'disabled',
    });
  });
});
