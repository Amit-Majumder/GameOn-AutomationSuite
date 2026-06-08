import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Page object for the My Bookings page (`/bookings`).
 *
 * Shows "Upcoming" / "Past" tabs (each with a count), a list of booking cards,
 * a "Cancel" action per upcoming booking, and an empty state with a
 * "Book a Turf" call-to-action.
 */
export class BookingsPage extends BasePage {
  protected readonly path = ROUTES.bookings;

  constructor(page: Page) {
    super(page);
  }

  get heading(): Locator {
    return this.page.getByRole('heading', { name: 'My Bookings' });
  }

  get upcomingTab(): Locator {
    return this.page.getByRole('button', { name: /^Upcoming \(/ });
  }

  get pastTab(): Locator {
    return this.page.getByRole('button', { name: /^Past \(/ });
  }

  /** All "Cancel" buttons for the currently shown tab. */
  get cancelButtons(): Locator {
    return this.page.getByRole('button', { name: 'Cancel', exact: true });
  }

  /** The empty-state CTA shown when a tab has no bookings. */
  get bookATurfCta(): Locator {
    return this.page.getByRole('link', { name: 'Book a Turf' });
  }

  /** Booking cards (each contains a turf-name heading). */
  get bookingCards(): Locator {
    // Each booking renders the turf name as a level-2 heading inside the main
    // content area ("My Bookings" itself is the level-1 page heading).
    return this.page.getByRole('main').getByRole('heading', { level: 2 });
  }

  async openAndWait(): Promise<void> {
    await this.open();
    await this.waitForHydration();
    await this.heading.waitFor({ state: 'visible' });
  }

  /** Read the count shown on the Upcoming tab. */
  async upcomingCount(): Promise<number> {
    const text = (await this.upcomingTab.textContent()) ?? '';
    const match = text.match(/\((\d+)\)/);
    return match ? Number(match[1]) : 0;
  }
}
