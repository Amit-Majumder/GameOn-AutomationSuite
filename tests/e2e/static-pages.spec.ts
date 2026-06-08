import { test, expect } from '@fixtures/test-fixtures';
import { ROUTES } from '@data/routes';

/**
 * Static legal pages. These are public and content-only.
 */
test.describe('Static pages', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  const pages: ReadonlyArray<{ path: string; heading: string }> = [
    { path: ROUTES.privacy, heading: 'Privacy Policy' },
    { path: ROUTES.terms, heading: 'Terms of Service' },
    { path: ROUTES.refund, heading: 'Refund Policy' },
  ];

  for (const { path, heading } of pages) {
    // Each public legal page loads and renders its level-1 heading.
    test(`renders the ${heading} page`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisibleInViewport();
    });
  }
});
