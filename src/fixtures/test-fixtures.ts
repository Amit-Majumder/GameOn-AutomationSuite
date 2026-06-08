import { test as base } from '@playwright/test';
import { SignInPage } from '../pages/signin.page';
import { SignUpPage } from '../pages/signup.page';
import { HomePage } from '../pages/home.page';
import { TurfDetailPage } from '../pages/turf-detail.page';
import { BookingsPage } from '../pages/bookings.page';
import { ProfilePage } from '../pages/profile.page';
import { NavbarComponent } from '../components/navbar.component';
import { ToasterComponent } from '../components/toaster.component';
import { BookingWidgetComponent } from '../components/booking-widget.component';
import { FilterPanelComponent } from '../components/filter-panel.component';

/**
 * Custom fixtures that inject page and component objects into tests, so specs
 * stay free of construction boilerplate and raw selectors.
 *
 * Add new page/component objects here as the suite grows.
 */
interface Fixtures {
  signInPage: SignInPage;
  signUpPage: SignUpPage;
  homePage: HomePage;
  turfDetailPage: TurfDetailPage;
  bookingsPage: BookingsPage;
  profilePage: ProfilePage;
  navbar: NavbarComponent;
  toaster: ToasterComponent;
  bookingWidget: BookingWidgetComponent;
  filterPanel: FilterPanelComponent;
}

export const test = base.extend<Fixtures>({
  signInPage: async ({ page }, use) => {
    await use(new SignInPage(page));
  },
  signUpPage: async ({ page }, use) => {
    await use(new SignUpPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  turfDetailPage: async ({ page }, use) => {
    await use(new TurfDetailPage(page));
  },
  bookingsPage: async ({ page }, use) => {
    await use(new BookingsPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  navbar: async ({ page }, use) => {
    await use(new NavbarComponent(page));
  },
  toaster: async ({ page }, use) => {
    await use(new ToasterComponent(page));
  },
  bookingWidget: async ({ page }, use) => {
    await use(new BookingWidgetComponent(page));
  },
  filterPanel: async ({ page }, use) => {
    await use(new FilterPanelComponent(page));
  },
});

export { expect } from '../utils/expect';
