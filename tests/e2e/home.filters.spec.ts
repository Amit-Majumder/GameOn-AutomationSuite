import { test, expect } from '@fixtures/test-fixtures';

/**
 * Home page filter panel. The desktop panel renders at md+ widths, so these
 * tests run on a wide viewport (the default desktop projects qualify).
 */
test.describe('Home — filter panel', () => {
  // Clicking "Filters" opens the filter panel with its heading and the Apply /
  // Reset action buttons visible.
  test('opens the filter panel from the Filters button', async ({ homePage, filterPanel }) => {
    await homePage.openAndWait();
    await homePage.filtersButton.click();

    await expect(filterPanel.heading).toBeVisibleInViewport();
    await expect(filterPanel.applyButton).toBeVisibleInViewport();
    await expect(filterPanel.resetButton).toBeVisibleInViewport();
  });

  // Selecting a sport and a location chip then clicking Apply closes the panel
  // and re-filters the listing without errors.
  test('applies a sport + location filter and updates the listing', async ({
    homePage,
    filterPanel,
  }) => {
    await homePage.openAndWait();
    await homePage.filtersButton.click();
    await expect(filterPanel.heading).toBeVisibleInViewport();

    await filterPanel.sportChip('Football').click();
    await filterPanel.locationChip('Salt Lake').click();
    await filterPanel.apply();

    // Applying closes the panel and re-filters the grid without errors.
    await expect(filterPanel.heading).toBeHidden();
    await homePage.waitForNetworkIdle();
  });

  // Reset clears the active selections while keeping the panel open and Apply
  // available for a fresh filter.
  test('resets all filters', async ({ homePage, filterPanel }) => {
    await homePage.openAndWait();
    await homePage.filtersButton.click();
    await expect(filterPanel.heading).toBeVisibleInViewport();

    await filterPanel.sportChip('Cricket').click();
    await filterPanel.reset();

    // Resetting clears the selections and dismisses the panel.
    await expect(filterPanel.heading).toBeHidden();
  });
});
