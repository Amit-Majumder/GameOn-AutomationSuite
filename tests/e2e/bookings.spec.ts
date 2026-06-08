import { test, expect } from '@fixtures/test-fixtures';

/**
 * My Bookings page. Data depends on the shared backend, so assertions stay
 * structural (tabs render, and either booking cards or an empty state is shown)
 * rather than asserting exact counts.
 */
test.describe('My Bookings', () => {
  // The page renders its heading and both the Upcoming and Past tabs.
  test('renders the page with Upcoming/Past tabs', async ({ bookingsPage }) => {
    await bookingsPage.openAndWait();

    await expect(bookingsPage.heading).toBeVisibleInViewport();
    await expect(bookingsPage.upcomingTab).toBeVisibleInViewport();
    await expect(bookingsPage.pastTab).toBeVisibleInViewport();
  });

  // The Upcoming tab shows either booking cards or the empty-state CTA,
  // depending on the account's current backend data.
  test('shows either bookings or an empty state on the Upcoming tab', async ({ bookingsPage }) => {
    await bookingsPage.openAndWait();
    await bookingsPage.upcomingTab.click();

    // Either a booking card or the empty-state CTA must be present.
    await expect(bookingsPage.bookingCards.first().or(bookingsPage.bookATurfCta)).toBeVisibleInViewport();
  });

  // Switching to the Past tab renders its content (cards or empty state)
  // without error.
  test('can switch to the Past tab', async ({ bookingsPage }) => {
    await bookingsPage.openAndWait();
    await bookingsPage.pastTab.click();

    await expect(bookingsPage.bookingCards.first().or(bookingsPage.bookATurfCta)).toBeVisibleInViewport();
  });
});
