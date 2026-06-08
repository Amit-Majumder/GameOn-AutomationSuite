import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Page object for the Turf Detail page (`/turfs/[id]`).
 *
 * Shows the turf hero/gallery, details, amenities, a favorite toggle, and the
 * booking widget. Booking confirmation happens through a modal: a "Confirm
 * Booking" action creates the booking and redirects to `/bookings`.
 */
export class TurfDetailPage extends BasePage {
  // Detail pages are opened by navigating from the home grid, so `path` is only
  // used when opening a known id directly in a test.
  protected path: string = ROUTES.home;

  constructor(page: Page, turfId?: string) {
    super(page);
    if (turfId) this.path = ROUTES.turfDetail(turfId);
  }

  /** The turf's main title heading (the first level-1 heading on the page). */
  get title(): Locator {
    return this.page.getByRole('heading', { level: 1 }).first();
  }

  /** The "Turf not found" message shown for an unknown id. */
  get notFoundHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Turf not found' });
  }

  /** The booking widget heading (proves the widget rendered). */
  get bookingWidgetHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Book Your Slot' });
  }

  /** The confirmation modal's confirm button. */
  get confirmBookingButton(): Locator {
    return this.page.getByRole('button', { name: /Confirm Booking/i });
  }

  /** Back-to-home link in the not-found state. */
  get goHomeLink(): Locator {
    return this.page.getByRole('link', { name: 'Go back home' });
  }

  /** Wait for the detail content (title + booking widget) to render. */
  async waitForLoaded(): Promise<void> {
    await this.waitForHydration();
    await this.bookingWidgetHeading.first().waitFor({ state: 'visible' });
  }
}
