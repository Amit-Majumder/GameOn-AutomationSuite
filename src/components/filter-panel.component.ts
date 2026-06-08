import type { Locator, Page } from '@playwright/test';

/**
 * Component object for the {@link FilterPanel} slide-over.
 *
 * Opened via the "Filters" button on the home page. Contains Sort, Date/Time,
 * Location chips, Sport chips, Amenities, Minimum Rating, plus "Reset All
 * Filters" and "Apply Filters" actions.
 *
 * Both a desktop and a mobile copy of the panel exist in the DOM, but only the
 * one for the active viewport is visible (the other is `display:none`, so it is
 * absent from the accessibility tree and won't match role queries).
 */
export class FilterPanelComponent {
  constructor(private readonly page: Page) {}

  get heading(): Locator {
    return this.page.getByRole('heading', { name: 'Filters' });
  }

  /**
   * The FilterContent root. Anchored as the deepest `div` containing both the
   * "Filters" heading and the "Apply Filters" button, so chip queries are
   * scoped to the panel (and not the home page's own sport chips).
   */
  private get panel(): Locator {
    return this.page
      .locator('div')
      .filter({ has: this.heading })
      .filter({ has: this.applyButton })
      .last();
  }

  /** A location chip inside the panel, e.g. "Salt Lake". */
  locationChip(name: string): Locator {
    return this.panel.getByRole('button', { name, exact: true });
  }

  /** A sport chip inside the panel, e.g. "Football". */
  sportChip(name: string): Locator {
    return this.panel.getByRole('button', { name, exact: true });
  }

  /** An amenity chip inside the panel, e.g. "Parking". */
  amenityChip(name: string): Locator {
    return this.panel.getByRole('button', { name, exact: true });
  }

  get applyButton(): Locator {
    return this.page.getByRole('button', { name: 'Apply Filters' });
  }

  get resetButton(): Locator {
    return this.page.getByRole('button', { name: 'Reset All Filters' });
  }

  get closeButton(): Locator {
    return this.page.getByRole('button', { name: 'Close filters panel' });
  }

  async apply(): Promise<void> {
    await this.applyButton.click();
  }

  async reset(): Promise<void> {
    await this.resetButton.click();
  }
}
