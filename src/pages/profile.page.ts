import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Page object for the Profile page (`/profile`).
 *
 * This route is protected: unauthenticated visits redirect to
 * `/signin?returnUrl=%2Fprofile`. When authenticated it shows the user's name,
 * email, a Bookings/Favorites stats row, and a favorites toggle.
 */
export class ProfilePage extends BasePage {
  protected readonly path = ROUTES.profile;

  constructor(page: Page) {
    super(page);
  }

  /** The user's display-name heading. */
  get nameHeading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  /** The Favorites stat toggle button. */
  get favoritesStat(): Locator {
    return this.page.getByRole('button', { name: /Favorites/ });
  }

  async openAndWait(): Promise<void> {
    await this.open();
    await this.waitForHydration();
  }
}
