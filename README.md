# GameOn (TurfZone) — E2E Automation Suite

End-to-end test automation for the **GameOn / TurfZone** turf-booking web app, built with
[Playwright](https://playwright.dev) + TypeScript using the Page Object Model.

- **App under test:** Next.js turf-booking app (runs locally at `http://localhost:3000`).
- **Coverage:** Chromium, Firefox, WebKit + mobile viewports, plus visual regression.
- **Design:** Page Objects + component objects + custom fixtures; one-time auth via `storageState`.

---

## Prerequisites

- Node.js 20+ and npm
- The app source available locally (default: `C:\Users\Amit\Desktop\GameOn-main`)

## Setup

```powershell
npm install
npx playwright install
```

Create your env file from the template and fill in a real test account:

```powershell
Copy-Item .env.example .env
```

| Variable             | Purpose                                                        |
| -------------------- | ------------------------------------------------------------- |
| `BASE_URL`           | Where the app is served (default `http://localhost:3000`).    |
| `TEST_USER_EMAIL`    | Login identifier for a real account on the live backend.      |
| `TEST_USER_PASSWORD` | Password for that account.                                    |
| `AUTO_START_APP`     | `true` to let Playwright launch the app; `false` to start it yourself. |
| `APP_DIR`            | Absolute path to the app source (used when `AUTO_START_APP=true`). |

> `.env` and `.auth/` are git-ignored — credentials and tokens never get committed.

## Running the app under test

Either start it yourself:

```powershell
cd C:\Users\Amit\Desktop\GameOn-main
npm run dev
```

…or set `AUTO_START_APP=true` (and `APP_DIR`) in `.env` to have Playwright start it automatically.

## Running tests

```powershell
npm test                 # full suite, all browser projects
npm run test:chromium    # Chromium only
npm run test:mobile      # mobile viewports
npm run test:e2e         # functional E2E specs
npm run test:visual      # visual regression
npm run test:ui          # interactive UI mode
npx playwright test --project=smoke   # unauthenticated smoke check (no creds needed)
```

Update visual baselines after intentional UI changes:

```powershell
npm run test:visual:update
```

View the HTML report:

```powershell
npm run report
```

## Quality checks

```powershell
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run format      # prettier --write
```

---

## Project structure

```
auth/
  global-setup.ts            # one-time UI login -> .auth/user.json (storageState)
src/
  pages/                     # page objects (base.page.ts, signin.page.ts, ...)
  components/                # reusable component objects (navbar, toaster, ...)
  fixtures/test-fixtures.ts  # injects page/component objects into tests
  utils/                     # env, IST date helpers
  data/                      # routes, constants
tests/
  smoke/                     # unauthenticated smoke checks (no creds)
  e2e/                       # authenticated functional specs
  visual/                    # visual regression specs
playwright.config.ts
```

## How auth works

The `setup` project runs `auth/global-setup.ts`, which logs in once through the UI and saves
the browser storage state (including the JWT the app keeps in `localStorage`) to
`.auth/user.json`. All authenticated browser projects reuse that state, so individual tests
never repeat the login.

## Notes

- Tests pin the timezone to **Asia/Kolkata** to match the app's IST booking logic.
- The app uses a **shared live backend** with no payment gateway — confirming a booking writes
  real data. Booking specs use near-future dates and avoid asserting exact global counts.
- The app has no `data-testid` attributes, so selectors use roles, labels, placeholders, and
  text. Keep selectors inside page/component objects so future UI changes touch one place.
```
