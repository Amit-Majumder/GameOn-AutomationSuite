/**
 * Date helpers aligned with the app's booking logic, which operates in the
 * India Standard Time (IST, UTC+5:30) timezone. The BookingWidget builds a
 * rolling 14-day window starting "today" in IST and disables past slots.
 *
 * Tests should book on a near-future day to stay inside the window while
 * avoiding "past slot" flakiness around the current time.
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Current date-time shifted into IST wall-clock. */
function nowInIst(): Date {
  return new Date(Date.now() + IST_OFFSET_MS);
}

/** Format a Date's IST wall-clock as `YYYY-MM-DD`. */
export function toIstDateString(date: Date): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const day = String(ist.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * `YYYY-MM-DD` for a day N days ahead of today (IST).
 * @param daysAhead Offset in days (0 = today, 1 = tomorrow, ...).
 */
export function istDateStringInDays(daysAhead: number): string {
  const base = nowInIst();
  base.setUTCDate(base.getUTCDate() + daysAhead);
  // `base` is already IST wall-clock expressed as UTC fields.
  const year = base.getUTCFullYear();
  const month = String(base.getUTCMonth() + 1).padStart(2, '0');
  const day = String(base.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** IST day-of-month number for a day N days ahead (matches date picker labels). */
export function istDayOfMonthInDays(daysAhead: number): number {
  const base = nowInIst();
  base.setUTCDate(base.getUTCDate() + daysAhead);
  return base.getUTCDate();
}

/** Short weekday label (Sun..Sat) for a day N days ahead in IST. */
export function istWeekdayShortInDays(daysAhead: number): string {
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const base = nowInIst();
  base.setUTCDate(base.getUTCDate() + daysAhead);
  return labels[base.getUTCDay()];
}
