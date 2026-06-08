import type { Locator, Page } from '@playwright/test';

/**
 * Component object for the {@link BookingWidget} on the turf detail page.
 *
 * Booking flow: pick a date (rolling 14-day strip), tap a start slot, then an
 * end slot. A minimum of 1 hour is required (the inclusive start->end range
 * must span at least 3 half-hour cells). A summary with a total price appears,
 * and a "Book Now" button raises the confirmation modal.
 *
 * Slots are half-hourly; booked/past slots are rendered as `disabled` buttons.
 */
export class BookingWidgetComponent {
  constructor(private readonly page: Page) {}

  get heading(): Locator {
    return this.page.getByRole('heading', { name: 'Book Your Slot' });
  }

  /**
   * The full widget container. Anchored as the deepest `div` that contains both
   * the heading (top) and the primary action button (bottom) — i.e. the widget
   * root, not one of its sections.
   */
  get root(): Locator {
    return this.page
      .locator('div')
      .filter({ has: this.heading })
      .filter({ has: this.bookButton })
      .last();
  }

  /**
   * A date cell in the 14-day strip, matched by an exact day-of-month label.
   * Date cells render the weekday, day number, and price as separate spans, so
   * we match the standalone day-number text node.
   */
  dateByDayNumber(day: number): Locator {
    return this.root
      .getByRole('button')
      .filter({ has: this.page.getByText(String(day), { exact: true }) });
  }

  /** Every time-slot button (enabled or disabled). */
  get slotButtons(): Locator {
    return this.root.getByRole('button').filter({ hasText: /AM|PM/ });
  }

  /** Only selectable (not booked/past) time-slot buttons, in display order. */
  get enabledSlots(): Locator {
    return this.root.locator('button:not([disabled])').filter({ hasText: /AM|PM/ });
  }

  /** Disabled time-slot buttons (booked/past). */
  get disabledSlots(): Locator {
    return this.root.locator('button[disabled]').filter({ hasText: /AM|PM/ });
  }

  /** The widget's primary action button (label changes with selection state). */
  get bookButton(): Locator {
    return this.page.getByRole('button', {
      name: /Book Now|Select a date|Tap start time|Select a longer range/,
    });
  }

  /** The amber "Minimum 1 hour booking required" inline message. */
  get minDurationMessage(): Locator {
    return this.page.getByText('Minimum 1 hour booking required');
  }

  /** The summary's Total row. */
  get totalRow(): Locator {
    return this.root.getByText('Total', { exact: true });
  }

  /** Select a date cell by day-of-month number. */
  async selectDay(day: number): Promise<void> {
    await this.dateByDayNumber(day).first().click();
  }

  /** Wait for the availability fetch (booked slots) to settle after a date pick. */
  async waitForAvailability(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Select a contiguous range of enabled slots by index, starting at
   * `startIndex` and spanning `cells` half-hour cells (>= 3 for a valid 1-hour
   * booking). Taps the start cell, then the end cell.
   */
  async selectRange(startIndex: number, cells: number): Promise<void> {
    await this.enabledSlots.nth(startIndex).click();
    await this.enabledSlots.nth(startIndex + cells - 1).click();
  }
}
