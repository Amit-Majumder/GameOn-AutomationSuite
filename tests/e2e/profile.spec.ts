import { test, expect } from '@fixtures/test-fixtures';
import { env } from '@utils/env';

/**
 * Profile page (authenticated).
 *
 * KNOWN BUG (documented via test.fail): the signed-in user's avatar is served
 * from `api.dicebear.com`, but that host is missing from the app's
 * `next.config` `images.remotePatterns` (and its CSP `img-src`). `next/image`
 * throws on the unconfigured host, so the whole profile route crashes into the
 * error boundary ("Something went wrong" / 500) and none of the profile content
 * renders. These tests assert the *correct* behaviour and are marked
 * `test.fail()` so the suite tracks the bug without reporting a false failure.
 * Remove the `test.fail()` once the app whitelists `api.dicebear.com`.
 */
test.describe('Profile', () => {
  // EXPECTED behaviour (marked test.fail due to the avatar-host bug): the
  // profile shows the signed-in user's name and email.
  test('shows the signed-in user name and email', async ({ page, profilePage }) => {
    test.fail(true, 'Profile crashes: api.dicebear.com avatar host not allowed by next/image');
    await profilePage.openAndWait();

    await expect(profilePage.nameHeading).toBeVisibleInViewport();
    await expect(page.getByText(env.testUserEmail)).toBeVisibleInViewport();
  });

  // EXPECTED behaviour (marked test.fail due to the avatar-host bug): the
  // favorites stat is visible and can be toggled to reveal the favorites list.
  test('toggles the favorites list from the stats row', async ({ profilePage }) => {
    test.fail(true, 'Profile crashes: api.dicebear.com avatar host not allowed by next/image');
    await profilePage.openAndWait();
    await expect(profilePage.favoritesStat).toBeVisibleInViewport();
    await profilePage.favoritesStat.click();
  });

  // BUG REPRO: documents the current broken reality — the profile route crashes
  // into the error boundary ("Something went wrong" / 500) because of the
  // unconfigured dicebear avatar host. Flip this to the expected behaviour once
  // the host is whitelisted.
  test('currently renders the error boundary instead of the profile (bug repro)', async ({
    page,
    profilePage,
  }) => {
    await profilePage.openAndWait();
    // Documents the current broken behaviour: the route fails to load.
    await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisibleInViewport();
  });
});
