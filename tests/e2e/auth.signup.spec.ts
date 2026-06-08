import { test, expect } from '@fixtures/test-fixtures';

/**
 * Sign Up validation tests.
 *
 * These intentionally exercise client-side (zod) validation only and never
 * submit a valid form, to avoid creating junk accounts on the shared backend.
 * The submit button is disabled until every field is valid.
 */
test.describe('Sign Up validation', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ signUpPage }) => {
    await signUpPage.open();
    await signUpPage.waitForHydration();
  });

  // Guard rail: the submit button is disabled on first render because no field
  // has been filled yet, preventing submission of an empty form.
  test('keeps submit disabled while the form is empty/invalid', async ({ signUpPage }) => {
    await expect(signUpPage.submitButton).toBeDisabled();
  });

  // Name field requires at least 2 characters; a single character shows the
  // "Name must be at least 2 characters" error on blur.
  test('rejects a name shorter than 2 characters', async ({ signUpPage }) => {
    await signUpPage.nameInput.fill('A');
    await signUpPage.emailInput.click();
    await expect(signUpPage.errorByText('Name must be at least 2 characters')).toBeVisibleInViewport();
  });

  // Email field rejects a value without a valid email shape and shows the
  // "valid email" error on blur.
  test('rejects an invalid email', async ({ signUpPage }) => {
    await signUpPage.emailInput.fill('invalid');
    await signUpPage.phoneInput.click();
    await expect(signUpPage.errorByText('valid email')).toBeVisibleInViewport();
  });

  // Phone input sanitises as you type: non-digit characters are stripped and
  // the value is capped at 10 digits regardless of how much is entered.
  test('strips non-digits and caps phone at 10 digits', async ({ signUpPage }) => {
    await signUpPage.phoneInput.fill('98ab76-54 3210 999');
    await expect(signUpPage.phoneInput).toHaveValue('9876543210');
  });

  // Phone must be exactly 10 digits; a shorter number shows the
  // "Phone number must be exactly 10 digits" error on blur.
  test('rejects a phone shorter than 10 digits', async ({ signUpPage }) => {
    await signUpPage.phoneInput.fill('98765');
    await signUpPage.passwordInput.click();
    await expect(signUpPage.errorByText('Phone number must be exactly 10 digits')).toBeVisibleInViewport();
  });

  // Password strength rules are enforced individually: minimum length, at least
  // one uppercase letter, and at least one number each surface their own error.
  test('enforces each password complexity rule', async ({ signUpPage }) => {
    // Too short.
    await signUpPage.passwordInput.fill('Aa1');
    await signUpPage.confirmPasswordInput.click();
    await expect(signUpPage.errorByText('Password must be at least 8 characters')).toBeVisibleInViewport();

    // Long enough but missing an uppercase letter.
    await signUpPage.passwordInput.fill('lowercase1');
    await signUpPage.confirmPasswordInput.click();
    await expect(
      signUpPage.errorByText('Password must contain at least one uppercase letter'),
    ).toBeVisibleInViewport();

    // Missing a number.
    await signUpPage.passwordInput.fill('NoNumbersHere');
    await signUpPage.confirmPasswordInput.click();
    await expect(
      signUpPage.errorByText('Password must contain at least one number'),
    ).toBeVisibleInViewport();
  });

  // The confirm-password field must match the password; a mismatch shows the
  // "Passwords do not match" error.
  test('rejects a mismatched confirmation password', async ({ signUpPage }) => {
    await signUpPage.passwordInput.fill('ValidPass1');
    await signUpPage.confirmPasswordInput.fill('Different1');
    await signUpPage.nameInput.click();
    await expect(signUpPage.errorByText('Passwords do not match')).toBeVisibleInViewport();
  });

  // Positive case: once every field holds a valid value, the previously disabled
  // submit button becomes enabled (form is ready to submit).
  test('enables submit only once every field is valid', async ({ signUpPage }) => {
    await signUpPage.fillForm({
      name: 'Valid Name',
      email: 'valid.user@example.com',
      phone: '9876543210',
      password: 'ValidPass1',
      confirmPassword: 'ValidPass1',
    });
    await expect(signUpPage.submitButton).toBeEnabled();
  });
});
