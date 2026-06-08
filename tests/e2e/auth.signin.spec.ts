import { test, expect } from '@fixtures/test-fixtures';
import { env } from '@utils/env';
import { ROUTES } from '@data/routes';

/**
 * Sign In functional tests.
 *
 * These run logged-out: the default authenticated storageState is cleared so
 * the sign-in form is actually reachable.
 */
test.describe('Sign In', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // Happy path: submitting correct credentials shows a "Welcome back!" toast,
  // redirects to the home page, and surfaces the logged-in avatar in the navbar.
  test('signs in with valid credentials and lands on the home page', async ({
    page,
    signInPage,
    navbar,
    toaster,
  }) => {
    await signInPage.open();
    await signInPage.signIn(env.testUserEmail, env.testUserPassword);

    await expect(toaster.toastByText('Welcome back!')).toBeVisible();
    await page.waitForURL('**/');
    await expect(navbar.avatarButton).toBeVisibleInViewport();
  });

  // Wrong email/password is rejected by the backend and surfaces a
  // "Sign In Failed" error toast (the user stays on the sign-in page).
  test('rejects invalid credentials with an error toast', async ({ signInPage, toaster }) => {
    await signInPage.open();
    await signInPage.signIn('nobody@example.com', 'wrong-password-123');

    await expect(toaster.toastByText('Sign In Failed').first()).toBeVisible();
  });

  // Client-side (zod) validation: a malformed email shows an inline
  // "Please enter a valid email address" error before any network request.
  test('shows validation errors for an invalid email', async ({ signInPage }) => {
    await signInPage.open();
    // A non-empty password is supplied so the browser's native "required"
    // validation passes and the app's own (zod) email validation runs.
    await signInPage.signIn('not-an-email', 'somepassword');

    await expect(signInPage.errorByText('Please enter a valid email address').first()).toBeVisibleInViewport();
  });

  // The show/hide eye toggle flips the password field between type="password"
  // and type="text" so the user can reveal what they typed.
  test('toggles password visibility', async ({ signInPage }) => {
    await signInPage.open();
    await signInPage.waitForHydration();
    await signInPage.passwordInput.fill('secret123');

    await expect(signInPage.passwordInput).toHaveAttribute('type', 'password');
    const typeAfterToggle = await signInPage.togglePasswordVisibility();
    expect(typeAfterToggle).toBe('text');
  });

  // The "Sign up" link navigates from the sign-in page to the registration page.
  test('links to the sign-up page', async ({ page, signInPage }) => {
    await signInPage.open();
    await signInPage.waitForHydration();
    await signInPage.signUpLink.click();

    await expect(page).toHaveURL(new RegExp(`${ROUTES.signUp}$`));
  });
});
