/**
 * Calendar date primitives, ported from website/src/components/DatePicker.tsx
 * and website/src/lib/api.ts so both frontends agree on what a "day" is.
 *
 * Everything here is LOCAL time on purpose. A shift day is a wall-clock day at
 * the practice: `new Date('2026-09-15')` parses as UTC and renders as the 14th
 * for anyone west of Greenwich, which is how a student ends up looking at the
 * wrong day on their own calendar.
 */

/** Local YYYY-MM-DD (never toISOString — that shifts the day across zones). */
export function isoOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

/** Parse YYYY-MM-DD as local midnight (bare `new Date(iso)` parses as UTC). */
export function parseIso(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

export function firstOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

/** Monday of the ISO week an ISO date falls in — the weekly-cap bucket. */
export function mondayOf(iso: string): string {
  const d = parseIso(iso);
  const shift = (d.getDay() + 6) % 7; // Sun=0 -> 6, Mon=1 -> 0
  d.setDate(d.getDate() - shift);
  return isoOf(d);
}

/** "Tue, Sep 15, 2026"; `short` drops the weekday and year ("Sep 15"). */
export function formatPickedDate(
  iso: string,
  opts?: { short?: boolean; noWeekday?: boolean },
): string {
  return parseIso(iso).toLocaleDateString('en-US', {
    weekday: opts?.short || opts?.noWeekday ? undefined : 'short',
    month: 'short',
    day: 'numeric',
    year: opts?.short ? undefined : 'numeric',
  });
}

export function formatPickedDates(isos: string[]): string {
  if (isos.length === 0) return '';
  if (isos.length === 1) return formatPickedDate(isos[0]);
  return isos.map((d) => formatPickedDate(d, { short: true })).join(', ');
}

export function formatMonth(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * The 42 cells (6 weeks, Sunday-first) covering the month `d` sits in.
 * Fixed size on purpose: the grid must not change height as you page months.
 */
export function monthGrid(d: Date): Date[] {
  const first = firstOfMonth(d);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const cell = new Date(start);
    cell.setDate(start.getDate() + i);
    return cell;
  });
}
