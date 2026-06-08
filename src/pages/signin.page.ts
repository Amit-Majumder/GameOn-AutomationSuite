import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Page object for the Sign In page (`/signin`).
 *
 * The form has no semantic labels, so fields are located by placeholder.
 * The password visibility toggle is an icon-only button adjacent to the
 * password input.
 */
export class SignInPage extends BasePage {
  protected readonly path = ROUTES.signIn;

  constructor(page: Page) {
    super(page);
  }

  get emailInput(): Locator {
    return this.page.getByPlaceholder('Email or number');
  }

  get passwordInput(): Locator {
    return this.page.locator('#password');
  }

  get passwordToggle(): Locator {
    return this.page.locator('#password ~ button');
  }

  get submitButton(): Locator {
    return this.page.getByRole('button', { name: 'Sign In' });
  }

  get signUpLink(): Locator {
    return this.page.getByRole('link', { name: 'Sign up' });
  }

  /** A validation/error message block by its text. */
  errorByText(text: string): Locator {
    return this.page.getByText(text, { exact: false });
  }

  /** Fill credentials and submit the form. */
  async signIn(email: string, password: string): Promise<void> {
    await this.waitForHydration();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  /** Toggle password visibility and return the input's resulting type. */
  async togglePasswordVisibility(): Promise<string> {
    await this.passwordToggle.click();
    return (await this.passwordInput.getAttribute('type')) ?? '';
  }
}
