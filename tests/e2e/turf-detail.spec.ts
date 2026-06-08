import { test, expect } from '@fixtures/test-fixtures';

/**
 * Turf detail page: navigation from the listing, the booking widget, and the
 * not-found state for an unknown id.
 */
test.describe('Turf detail', () => {
  // Clicking a card in the listing navigates to that turf's detail page
  // (/turfs/:id) and shows the "Book Your Slot" booking widget.
  test('opens a turf detail page from the listing', async ({ page, homePage }) => {
    await homePage.openAndWait();
    await homePage.openTurfByIndex(0);

    await expect(page).toHaveURL(/\/turfs\/.+/);
    await expect(page.getByRole('heading', { name: 'Book Your Slot' })).toBeVisibleInViewport();
  });

  // Once the detail page is fully loaded, both the turf title and the booking
  // widget heading are rendered.
  test('renders the booking widget heading', async ({ homePage, turfDetailPage }) => {
    await homePage.openAndWait();
    await homePage.openTurfByIndex(0);
    await turfDetailPage.waitForLoaded();

    await expect(turfDetailPage.bookingWidgetHeading).toBeVisibleInViewport();
    await expect(turfDetailPage.title).toBeVisibleInViewport();
  });

  // An unknown turf id renders a graceful not-found state with a heading and a
  // link back to the home page (rather than a crash).
  test('shows a not-found state for an unknown turf id', async ({ page, turfDetailPage }) => {
    await page.goto('/turfs/does-not-exist-000');

    await expect(turfDetailPage.notFoundHeading).toBeVisibleInViewport();
    await expect(turfDetailPage.goHomeLink).toBeVisibleInViewport();
  });
});
