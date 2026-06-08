import type { Locator, Page } from '@playwright/test';

/**
 * Component object for the top {@link Navbar}.
 *
 * The navbar shows the TurfZone brand, Home/Bookings links, and either a
 * "Sign In" link (logged out) or an avatar dropdown with Profile + Logout
 * (logged in). Several controls are duplicated for desktop/mobile, so
 * locators use `.first()` where appropriate.
 */
export class NavbarComponent {
  constructor(private readonly page: Page) {}

  /** The top navigation bar (the page's banner landmark). */
  private get header(): Locator {
    return this.page.getByRole('banner');
  }

  get brand(): Locator {
    return this.header.getByRole('link', { name: 'TurfZone Kolkata' });
  }

  get homeLink(): Locator {
    return this.header.getByRole('link', { name: 'Home', exact: true });
  }

  get bookingsLink(): Locator {
    return this.header.getByRole('link', { name: 'Bookings', exact: true });
  }

  get signInLink(): Locator {
    return this.page.getByRole('link', { name: 'Sign In' }).first();
  }

  /**
   * The desktop city/location selector button (defaults to "Kolkata"). The
   * mobile header renders a second copy, so this picks the first in DOM order
   * (the desktop one).
   */
  get locationButton(): Locator {
    return this.header.getByRole('button', { name: 'Kolkata' }).first();
  }

  /**
   * The light/dark theme toggle button. Its accessible name flips with the
   * current theme ("Switch to dark mode" / "Switch to light mode"). The mobile
   * header renders a second copy, so this picks the first (desktop) in DOM order.
   */
  get themeToggle(): Locator {
    return this.header.getByRole('button', { name: /Switch to (dark|light) mode/ }).first();
  }

  /** The avatar button that opens the account dropdown (visible when logged in). */
  get avatarButton(): Locator {
    return this.page.locator('header button.rounded-full').first();
  }

  get profileLink(): Locator {
    return this.page.getByRole('link', { name: 'Profile' });
  }

  get logoutButton(): Locator {
    return this.page.getByRole('button', { name: 'Logout' });
  }

  /** Open the account dropdown (no-op safe if already open). */
  async openAccountMenu(): Promise<void> {
    await this.avatarButton.click();
  }

  /** Open the account menu and click Logout. */
  async logout(): Promise<void> {
    await this.openAccountMenu();
    await this.logoutButton.click();
  }

  /** Whether the user appears logged in (avatar visible, no Sign In link). */
  async isLoggedIn(): Promise<boolean> {
    return this.avatarButton.isVisible();
  }

  /**
   * Hover the given control and return its computed CSS `cursor` value.
   *
   * Interactive controls should present a pointer ("finger") cursor on hover.
   * The element is scrolled into view and hovered first to mirror real user
   * interaction, then the resolved `cursor` is read from computed styles.
   */
  async cursorOnHover(target: Locator): Promise<string> {
    await target.scrollIntoViewIfNeeded();
    await target.hover();
    return target.evaluate((el) => getComputedStyle(el).cursor);
  }
}
