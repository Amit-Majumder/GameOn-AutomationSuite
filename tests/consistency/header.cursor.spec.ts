import type { Locator } from '@playwright/test';
import { test, expect } from '@fixtures/test-fixtures';
import type { NavbarComponent } from '@components/navbar.component';

/**
 * Header cursor consistency.
 *
 * Every interactive control in the top header should present a pointer
 * ("finger") cursor on hover so users get a consistent affordance that the
 * element is clickable. Links get `cursor: pointer` from the browser, but
 * buttons do not by default under Tailwind v4 (its Preflight no longer sets
 * `button { cursor: pointer }`), so the location, account, and theme buttons
 * are the controls most at risk of regressing to the default arrow cursor.
 *
 * These checks target the desktop header layout. On mobile the primary
 * navigation lives in the bottom nav, so the run is skipped there.
 */
test.describe('Header — interactive controls show a pointer cursor on hover', () => {
  test.beforeEach(async ({ homePage }, testInfo) => {
    // Desktop header layout only — mobile uses the bottom navigation bar.
    test.skip(
      testInfo.project.name.toLowerCase().includes('mobile'),
      'Desktop header layout only — mobile uses the bottom navigation bar.',
    );

    await homePage.openAndWait();
  });

  const controls: { name: string; locator: (navbar: NavbarComponent) => Locator }[] = [
    { name: 'TurfZone branding', locator: (navbar) => navbar.brand },
    { name: 'location selector', locator: (navbar) => navbar.locationButton },
    { name: 'Home link', locator: (navbar) => navbar.homeLink },
    { name: 'Bookings link', locator: (navbar) => navbar.bookingsLink },
    { name: 'account avatar', locator: (navbar) => navbar.avatarButton },
    { name: 'theme toggle', locator: (navbar) => navbar.themeToggle },
  ];

  for (const { name, locator } of controls) {
    test(`the ${name} shows a finger (pointer) cursor on hover`, async ({ navbar }) => {
      const cursor = await navbar.cursorOnHover(locator(navbar));

      expect(cursor, `the ${name} should use "cursor: pointer" on hover`).toBe('pointer');
    });
  }
});
