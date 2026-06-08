import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Page object for the Sign Up page (`/signup`).
 *
 * Fields are located by placeholder. The form performs live (zod) validation,
 * showing inline error messages, and disables the submit button until every
 * field is valid. The phone input strips non-digits and caps length at 10.
 */
export class SignUpPage extends BasePage {
  protected readonly path = ROUTES.signUp;

  constructor(page: Page) {
    super(page);
  }

  get nameInput(): Locator {
    return this.page.getByPlaceholder('Full Name');
  }

  get emailInput(): Locator {
    return this.page.getByPlaceholder('Email Address');
  }

  get phoneInput(): Locator {
    return this.page.getByPlaceholder('Phone Number');
  }

  get passwordInput(): Locator {
    return this.page.getByPlaceholder('Password', { exact: true });
  }

  get confirmPasswordInput(): Locator {
    return this.page.getByPlaceholder('Confirm Password');
  }

  get submitButton(): Locator {
    return this.page.getByRole('button', { name: 'Sign Up' });
  }

  get signInLink(): Locator {
    return this.page.getByRole('link', { name: 'Sign in' });
  }

  /** An inline validation message by its text. */
  errorByText(text: string): Locator {
    return this.page.getByText(text, { exact: false });
  }

  /** Fill every field. Does not submit. */
  async fillForm(data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }): Promise<void> {
    await this.waitForHydration();
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.phoneInput.fill(data.phone);
    await this.passwordInput.fill(data.password);
    await this.confirmPasswordInput.fill(data.confirmPassword);
  }

  /** Fill every field and submit. */
  async signUp(data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }): Promise<void> {
    await this.fillForm(data);
    await this.submitButton.click();
  }
}
