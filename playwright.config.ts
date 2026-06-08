import { defineConfig, devices } from '@playwright/test';
import type { Project } from '@playwright/test';
import { env } from './src/utils/env';
import { AUTH_STATE_PATH } from './src/data/routes';

/**
 * Desktop viewport strategy.
 *
 * When headed we open the window maximized (`viewport: null` lets the page use
 * the real window size). In headless there is no real window, so `viewport: null`
 * would fall back to a small default that hides the app's desktop-only UI
 * (the booking widget is `lg:block`, the filter panel is `md:block`). We pin a
 * wide viewport in headless to keep those surfaces present and deterministic.
 */
const desktopViewport = env.headed
  ? { viewport: null, deviceScaleFactor: undefined }
  : { viewport: { width: 1440, height: 900 } };

/** All configured projects (browser/device coverage). */
const allProjects: Project[] = [
  // 1) Unauthenticated smoke checks (no credentials required). Useful to
  //    verify the framework and that the app is reachable.
  {
    name: 'smoke',
    testDir: './tests/smoke',
    use: { ...devices['Desktop Chrome'], ...desktopViewport },
  },

  // 2) Authenticated cross-browser projects. The smoke folder is excluded so
  //    those checks don't run again under every browser. Authentication is
  //    established once by `globalSetup` (auth/global-setup.ts), which writes
  //    the storage state these projects reuse.
  {
    name: 'chromium',
    testIgnore: /smoke\//,
    use: {
      ...devices['Desktop Chrome'],
      ...desktopViewport,
      storageState: AUTH_STATE_PATH,
    },
  },
  {
    name: 'firefox',
    testIgnore: /smoke\//,
    use: {
      ...devices['Desktop Firefox'],
      ...desktopViewport,
      storageState: AUTH_STATE_PATH,
    },
  },
  {
    name: 'webkit',
    testIgnore: /smoke\//,
    use: {
      ...devices['Desktop Safari'],
      ...desktopViewport,
      storageState: AUTH_STATE_PATH,
    },
  },

  // 3) Mobile viewports.
  {
    name: 'Mobile Chrome',
    testIgnore: /smoke\//,
    use: { ...devices['Pixel 7'], storageState: AUTH_STATE_PATH },
  },
  {
    name: 'Mobile Safari',
    testIgnore: /smoke\//,
    use: { ...devices['iPhone 14'], storageState: AUTH_STATE_PATH },
  },
];

/**
 * Optionally narrow the run to a single project via `PROJECT` in .env.
 * A `--project` flag on the CLI overrides this filter entirely (Playwright
 * applies it on top).
 */
function selectProjects(): Project[] {
  const wanted = env.project.trim();
  if (!wanted) return allProjects;

  const target = allProjects.find((p) => p.name === wanted);
  if (!target) {
    const names = allProjects.map((p) => p.name).join(', ');
    throw new Error(
      `PROJECT="${wanted}" does not match any configured project. ` +
        `Valid values: ${names}.`,
    );
  }

  return [target];
}

/**
 * Playwright configuration for the GameOn (TurfZone) automation suite.
 *
 * Browser/device coverage: Chromium, Firefox, WebKit + mobile viewports.
 * Auth is established once in `auth/global-setup.ts` (project "setup") and the
 * resulting storage state is reused by the authenticated projects.
 *
 * Timezone is pinned to Asia/Kolkata so client-side IST booking logic behaves
 * deterministically regardless of the machine running the tests.
 */
export default defineConfig({
  testDir: './tests',
  // One-time authentication (writes .auth/user.json). Runs before any test and
  // is NOT counted as a test in the terminal or HTML report.
  globalSetup: './auth/global-setup.ts',
  // Visual snapshots live next to their specs in a predictable folder.
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}{ext}',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.workers ?? (env.isCI ? 1 : undefined),
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        // Surface useful context on the Allure "Environment" widget.
        environmentInfo: {
          base_url: env.baseURL,
          headed: String(env.headed),
          node_version: process.version,
          os: process.platform,
        },
      },
    ],
  ],

  timeout: 30_000,
  expect: {
    timeout: 7_500,
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' },
  },

  use: {
    baseURL: env.baseURL,
    timezoneId: 'Asia/Kolkata',
    locale: 'en-IN',
    // Run with a visible browser by default (headless only in CI). Override per
    // run with HEADED=false, and slow actions down with SLOW_MO=<ms> in .env.
    headless: !env.headed,
    launchOptions: {
      slowMo: env.slowMo,
      // Open the browser window maximized (Chromium). Ignored by other engines.
      args: ['--start-maximized'],
    },
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: selectProjects(),

  // Optionally auto-start the app. Disabled by default (AUTO_START_APP=false);
  // start the app yourself with `npm run dev` in the app folder, or set the
  // env flag + APP_DIR to let Playwright manage it.
  webServer:
    env.autoStartApp && env.appDir
      ? {
          command: env.appStartCommand,
          cwd: env.appDir,
          url: env.baseURL,
          timeout: 120_000,
          reuseExistingServer: true,
          stdout: 'pipe',
          stderr: 'pipe',
        }
      : undefined,
});
