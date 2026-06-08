import type { Locator, Page } from '@playwright/test';

/**
 * Component object for the app's toast notifications ({@link Toaster}).
 *
 * Each toast renders a bold title and an optional message inside a fixed,
 * stacked container. Toasts auto-dismiss (default 4s) unless duration is 0.
 */
export class ToasterComponent {
  constructor(private readonly page: Page) {}

  /** A toast whose visible text contains the given title. */
  toastByText(text: string | RegExp): Locator {
    return this.page.getByText(text, { exact: false });
  }

  /** The dismiss ("Dismiss") button of the first visible toast. */
  get dismissButton(): Locator {
    return this.page.getByRole('button', { name: 'Dismiss' }).first();
  }

  /** Wait until a toast containing the given text is visible. */
  async waitForToast(text: string, timeout = 7_500): Promise<void> {
    await this.toastByText(text).first().waitFor({ state: 'visible', timeout });
  }
}
