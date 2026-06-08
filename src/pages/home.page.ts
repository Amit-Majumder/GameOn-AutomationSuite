import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Page object for the Home page (`/`).
 *
 * The home page lists all turfs (the "All Turfs" section), exposes quick sport
 * filter chips, a "Filters" panel trigger, and an advanced search modal. When
 * search/filter URL params are present, a "search-results" section is shown.
 *
 * Turf cards render with `role="button"` (see TurfCard) and navigate to the
 * detail page on click.
 */
export class HomePage extends BasePage {
  protected readonly path = ROUTES.home;

  constructor(page: Page) {
    super(page);
  }

  /** The "All Turfs" section heading. */
  get allTurfsHeading(): Locator {
    return this.page.getByRole('heading', { name: 'All Turfs' });
  }

  /** The "All Turfs" section container. */
  get allTurfsSection(): Locator {
    return this.page.locator('#all-turfs');
  }

  /** All turf cards within the All Turfs section. */
  get turfCards(): Locator {
    return this.allTurfsSection.getByRole('button').filter({ has: this.page.locator('img') });
  }

  /** The subtitle showing "N turfs available". */
  get turfCountText(): Locator {
    return this.allTurfsSection.getByText(/turfs available/);
  }

  /** A quick sport filter chip inside the All Turfs section. */
  sportChip(name: string): Locator {
    return this.allTurfsSection.getByRole('button', { name, exact: true });
  }

  /** The "Filters" button that opens the filter panel. */
  get filtersButton(): Locator {
    return this.allTurfsSection.getByRole('button', { name: 'Filters' });
  }

  /** The advanced search trigger (placeholder button). */
  get searchTrigger(): Locator {
    return this.page.getByText('Search turfs, matches, locations...').first();
  }

  /** The search-results section (present only when search params are active). */
  get searchResultsSection(): Locator {
    return this.page.locator('#search-results');
  }

  /** Open the home page and wait for the turf list to be ready. */
  async openAndWait(): Promise<void> {
    await this.open();
    // The home page embeds a maplibre map that streams tiles continuously, so
    // `networkidle` never settles here. Wait for the listing content itself —
    // the heading plus the first turf card — as a reliable readiness signal.
    await this.page.waitForLoadState('load');
    await this.allTurfsHeading.waitFor({ state: 'visible' });
    await this.turfCards.first().waitFor({ state: 'visible' });
  }

  /** Click the nth turf card to open its detail page. */
  async openTurfByIndex(index = 0): Promise<void> {
    await this.turfCards.nth(index).click();
  }
}
