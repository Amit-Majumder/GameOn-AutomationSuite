import { test, expect } from '@fixtures/test-fixtures';

/**
 * Home page: turf listing, quick sport filters, and the advanced search modal.
 */
test.describe('Home — listing & search', () => {
  // The "All Turfs" section renders with its heading, a result count, and at
  // least one turf card from the backend.
  test('renders the All Turfs section with at least one turf', async ({ homePage }) => {
    await homePage.openAndWait();

    await expect(homePage.allTurfsHeading).toBeVisibleInViewport();
    await expect(homePage.turfCountText).toBeVisibleInViewport();
    await expect(homePage.turfCards.first()).toBeVisibleInViewport();
  });

  // Clicking a quick sport chip narrows the listing: cards still render and the
  // filtered count never exceeds the unfiltered total.
  test('filters the listing via a quick sport chip', async ({ homePage }) => {
    await homePage.openAndWait();
    const totalBefore = await homePage.turfCards.count();

    await homePage.sportChip('Football').click();
    await homePage.waitForNetworkIdle();

    // The grid should still render cards, and the count should not exceed the
    // unfiltered total.
    const filtered = await homePage.turfCards.count();
    expect(filtered).toBeGreaterThan(0);
    expect(filtered).toBeLessThanOrEqual(totalBefore);
  });

  // The search trigger opens the advanced search modal, revealing its
  // "What would you like to play?" input.
  test('opens the advanced search modal from the search trigger', async ({ page, homePage }) => {
    await homePage.openAndWait();
    await homePage.searchTrigger.click();

    await expect(page.getByPlaceholder('What would you like to play?').first()).toBeVisibleInViewport();
  });

  // Deep-linking with a ?sport= URL param drives search directly and renders
  // the dedicated search-results section.
  test('shows search results when navigating with a sport URL param', async ({
    page,
    homePage,
  }) => {
    await page.goto('/?sport=Football');
    await homePage.waitForHydration();

    await expect(homePage.searchResultsSection).toBeVisibleInViewport();
  });

  // A query that matches nothing renders the "No results found" empty state
  // rather than an error or a stale grid.
  test('shows an empty state for a query that matches nothing', async ({ page }) => {
    await page.goto('/?q=zzzzzznomatch');

    await expect(page.getByText('No results found')).toBeVisibleInViewport();
  });
});
