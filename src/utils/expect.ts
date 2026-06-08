import { expect as baseExpect } from '@playwright/test';
import type { Locator } from '@playwright/test';

/**
 * Custom assertions for the suite.
 *
 * Playwright's built-in `toBeVisible()` only checks that an element is rendered
 * and not hidden — it does NOT scroll the element into view, so a passing
 * assertion can leave the element off-screen. `toBeVisibleInViewport()` first
 * scrolls the element into view (the same behaviour Playwright actions like
 * `click` use), then asserts it is genuinely within the viewport. Use it
 * whenever a test validates that the user can actually see an element.
 */
export const expect = baseExpect.extend({
  async toBeVisibleInViewport(locator: Locator, options?: { timeout?: number }) {
    const assertionName = 'toBeVisibleInViewport';
    const timeout = options?.timeout;

    try {
      // 1) Wait for the element to be visible first. This web-first assertion
      //    auto-retries, so it tolerates the re-renders/hydration of this
      //    client-rendered app (a plain scroll does NOT retry and would throw
      //    "Element is not attached to the DOM" if it ran mid-render).
      await baseExpect(locator).toBeVisible({ timeout });

      // 2) Bring it into view. Retried because a React re-render can briefly
      //    detach the node between the visibility check and the scroll.
      await baseExpect(async () => {
        await locator.scrollIntoViewIfNeeded({ timeout: 2_000 });
      }).toPass({ timeout: timeout ?? 5_000 });

      // 3) Confirm it is actually within the viewport.
      await baseExpect(locator).toBeInViewport({ timeout });
    } catch (error) {
      return {
        name: assertionName,
        pass: false,
        message: () =>
          `Expected element to be scrolled into and visible within the viewport.\n` +
          `Locator: ${locator}\n\n${error instanceof Error ? error.message : String(error)}`,
      };
    }

    return {
      name: assertionName,
      pass: true,
      message: () => `Expected element not to be visible within the viewport.\nLocator: ${locator}`,
    };
  },
});
