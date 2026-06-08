import { config as loadEnv } from 'dotenv';

// Load variables from .env into process.env (no-op if the file is absent).
loadEnv();

/**
 * Read a required environment variable, throwing a clear error when missing.
 * Use for values without which tests cannot run (e.g. credentials in setup).
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') {
    throw new Error(
      `Missing required environment variable "${name}". ` +
        `Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

/** Read an optional environment variable with a fallback default. */
export function optionalEnv(name: string, fallback: string): string {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value;
}

/** Read a boolean-like environment variable ("true"/"1" => true). */
export function boolEnv(name: string, fallback = false): boolean {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') return fallback;
  return ['true', '1', 'yes', 'on'].includes(value.trim().toLowerCase());
}

/** Centralised, typed access to the suite's environment configuration. */
export const env = {
  baseURL: optionalEnv('BASE_URL', 'http://localhost:3000'),
  appDir: optionalEnv('APP_DIR', ''),
  appStartCommand: optionalEnv('APP_START_COMMAND', 'npm run dev'),
  autoStartApp: boolEnv('AUTO_START_APP', false),
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : undefined,
  isCI: boolEnv('CI', false),
  /**
   * Default project to run when no `--project` flag is passed on the CLI.
   * Blank means "run all projects". A `--project` CLI flag always wins.
   * e.g. PROJECT=chromium or PROJECT=smoke
   */
  project: optionalEnv('PROJECT', ''),
  /** Run with a visible browser window. Defaults to true locally, false in CI. */
  headed: boolEnv('HEADED', !boolEnv('CI', false)),
  /** Slow each action by N ms so the run is easy to follow. 0 = full speed. */
  slowMo: process.env.SLOW_MO ? Number(process.env.SLOW_MO) : 0,
  /** Lazily read so non-auth tests don't fail when creds are absent. */
  get testUserEmail(): string {
    return requireEnv('TEST_USER_EMAIL');
  },
  get testUserPassword(): string {
    return requireEnv('TEST_USER_PASSWORD');
  },
} as const;
