import type { Page, Response } from '@playwright/test';

/**
 * Base class for all page objects. Holds the Playwright `Page` and provides
 * small navigation/utility helpers shared across concrete pages.
 *
 * Concrete pages should expose locators as readonly getters and high-level
 * action methods; they should not leak raw selectors to the tests.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Path this page lives at (e.g. "/signin"). Used by {@link open}. */
  protected abstract readonly path: string;

  /** Navigate to this page's path and wait for the DOM to be ready. */
  async open(): Promise<Response | null> {
    return this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Wait for the client app to hydrate before interacting.
   *
   * This is a client-rendered Next.js app: interactive elements are present in
   * the DOM before React attaches its event handlers. Clicking too early gets
   * swallowed. Waiting for the network to settle is a reliable hydration signal
   * here, since the app's data fetches complete around the same time.
   */
  async waitForHydration(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /** Current full URL of the page. */
  url(): string {
    return this.page.url();
  }

  /** Wait until there are no network connections for at least 500ms. */
  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }
}
