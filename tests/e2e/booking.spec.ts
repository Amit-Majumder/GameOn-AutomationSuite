import { test, expect } from '@fixtures/test-fixtures';
import { istDayOfMonthInDays } from '@utils/dates';

/**
 * Booking flow on the turf detail page.
 *
 * A future date (well inside the 14-day window) is used so that slots are not
 * disabled as "past", reducing flakiness. The happy-path test mocks the
 * create-booking API so it never writes to the shared backend.
 */
test.describe('Booking', () => {
  // Use a date a week out: inside the window, no past-slot disabling.
  const futureDay = istDayOfMonthInDays(7);

  async function openFirstTurf(homePage: import('@pages/home.page').HomePage) {
    await homePage.openAndWait();
    await homePage.openTurfByIndex(0);
  }

  // Booking rules: selecting only a single 30-minute cell is below the 1-hour
  // minimum, so the widget shows the minimum-duration message instead of
  // enabling booking.
  test('requires a minimum of 1 hour', async ({ homePage, bookingWidget, page }) => {
    await openFirstTurf(homePage);
    await bookingWidget.heading.waitFor();
    await bookingWidget.selectDay(futureDay);
    await bookingWidget.waitForAvailability();

    // Tap a start slot, then the very next half-hour cell (only 30 min).
    await bookingWidget.enabledSlots.nth(0).click();
    await bookingWidget.enabledSlots.nth(1).click();

    await expect(
      page.getByText('Minimum 1 hour required').or(bookingWidget.minDurationMessage),
    ).toBeVisibleInViewport();
  });

  // Selecting a valid contiguous range (3 cells = 1 hour) computes and shows a
  // price total and enables the "Book Now" button.
  test('builds a valid selection and shows a total', async ({ homePage, bookingWidget }) => {
    await openFirstTurf(homePage);
    await bookingWidget.heading.waitFor();
    await bookingWidget.selectDay(futureDay);
    await bookingWidget.waitForAvailability();

    // 3 cells = 1 hour.
    await bookingWidget.selectRange(0, 3);

    await expect(bookingWidget.totalRow).toBeVisibleInViewport();
    await expect(bookingWidget.bookButton).toBeVisibleInViewport();
    await expect(bookingWidget.bookButton).toBeEnabled();
    await expect(bookingWidget.bookButton).toContainText('Book Now');
  });

  // "Book Now" opens a confirmation modal; cancelling dismisses it and leaves
  // the user on the turf page with no booking created.
  test('opens the confirmation modal and can be cancelled without booking', async ({
    homePage,
    bookingWidget,
    page,
  }) => {
    await openFirstTurf(homePage);
    await bookingWidget.heading.waitFor();
    await bookingWidget.selectDay(futureDay);
    await bookingWidget.waitForAvailability();
    await bookingWidget.selectRange(0, 3);

    await bookingWidget.bookButton.click();

    const modalHeading = page.getByRole('heading', { name: 'Confirm Booking' });
    await expect(modalHeading).toBeVisibleInViewport();

    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(modalHeading).toBeHidden();
    await expect(page).toHaveURL(/\/turfs\/.+/);
  });

  // Full happy path with the create-booking API mocked: confirming shows a
  // "Booking Confirmed!" toast and redirects to the My Bookings page, all
  // without writing to the shared backend.
  test('confirms a booking (mocked API) and redirects to My Bookings', async ({
    homePage,
    bookingWidget,
    toaster,
    page,
  }) => {
    // Mock the create-booking call so we never write to the shared backend.
    await page.route('**/api/bookings', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ _id: 'mock-booking-id', status: 'confirmed' }),
        });
      } else {
        await route.fallback();
      }
    });

    await openFirstTurf(homePage);
    await bookingWidget.heading.waitFor();
    await bookingWidget.selectDay(futureDay);
    await bookingWidget.waitForAvailability();
    await bookingWidget.selectRange(0, 3);
    await bookingWidget.bookButton.click();

    await page.getByRole('button', { name: 'Confirm Booking' }).click();

    await expect(toaster.toastByText('Booking Confirmed!')).toBeVisible();
    await page.waitForURL('**/bookings');
  });
});
