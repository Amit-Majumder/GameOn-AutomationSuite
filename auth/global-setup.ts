import { chromium } from '@playwright/test';
import type { FullConfig } from '@playwright/test';
import { SignInPage } from '../src/pages/signin.page';
import { NavbarComponent } from '../src/components/navbar.component';
import { env } from '../src/utils/env';
import { AUTH_STATE_PATH } from '../src/data/routes';

/**
 * One-time authentication, run as a Playwright `globalSetup` (not a test).
 *
 * Because this is global setup rather than a "setup" project, it never appears
 * in the test list, the terminal test count, or the HTML report. It always runs
 * in its own headless browser regardless of the `HEADED` setting, since the
 * login UI flow is plumbing and not something we need to watch.
 *
 * Logs in through the real UI using credentials from `.env`, then persists the
 * browser storage state (which includes the JWT the app keeps in localStorage)
 * to {@link AUTH_STATE_PATH}. Authenticated projects reuse this state so
 * individual tests never log in again.
 */
async function globalSetup(_config: FullConfig): Promise<void> {
  // The smoke project is unauthenticated and must run without credentials, so
  // skip login when it's the explicitly selected project.
  if (env.project.trim() === 'smoke') return;

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      baseURL: env.baseURL,
      timezoneId: 'Asia/Kolkata',
      locale: 'en-IN',
    });
    const page = await context.newPage();

    const signIn = new SignInPage(page);
    const navbar = new NavbarComponent(page);

    await signIn.open();
    await signIn.signIn(env.testUserEmail, env.testUserPassword);

    // A successful login redirects home and shows the avatar (logged-in state).
    await page.waitForURL('**/', { timeout: 15_000 });
    await navbar.avatarButton.waitFor({ state: 'visible', timeout: 15_000 });

    await context.storageState({ path: AUTH_STATE_PATH });
    await context.close();
  } finally {
    await browser.close();
  }
}

export default globalSetup;
