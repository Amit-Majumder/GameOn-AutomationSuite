import { test, expect } from '@fixtures/test-fixtures';

/**
 * Session and access-control tests: logout and protected-route redirects.
 */
test.describe('Session', () => {
  // Logging out from the account menu clears the session: the Sign In link
  // returns, the avatar disappears, and the auth token is removed from
  // localStorage.
  test('logs out from the account menu and shows the Sign In link', async ({
    page,
    homePage,
    navbar,
  }) => {
    await homePage.openAndWait();
    await expect(navbar.avatarButton).toBeVisibleInViewport();

    await navbar.logout();

    await expect(navbar.signInLink).toBeVisibleInViewport();
    await expect(navbar.avatarButton).toHaveCount(0);
    // Token should be cleared from storage.
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();
  });
});

test.describe('Protected routes (logged out)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // Access control: visiting a protected route while logged out redirects to
  // sign-in with a returnUrl so the user comes back after authenticating.
  test('redirects /profile to sign-in with a returnUrl', async ({ page, profilePage }) => {
    await profilePage.open();
    await page.waitForURL(/\/signin\?returnUrl=/);
    expect(page.url()).toContain('returnUrl=%2Fprofile');
  });
});
