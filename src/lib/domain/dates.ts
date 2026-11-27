const LOCAL_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Formats a Date instance into a local calendar date string (`YYYY-MM-DD`).
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's calendar date (`YYYY-MM-DD`) in the local timezone.
 */
export function localToday(now: Date = new Date()): string {
  return formatLocalDate(now);
}

/**
 * Parses a strict `YYYY-MM-DD` local calendar date string into a local midnight Date.
 * Returns `null` if the format or calendar date (e.g. Feb 30) is invalid.
 */
export function parseLocalDate(dateStr: string): Date | null {
  const match = LOCAL_DATE_REGEX.exec(dateStr);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() + 1 !== month ||
    candidate.getDate() !== day
  ) {
    return null;
  }

  return candidate;
}

export function isValidLocalDate(dateStr: string): boolean {
  return parseLocalDate(dateStr) !== null;
}

/**
 * Adds a whole number of calendar days to a valid `YYYY-MM-DD` local date string.
 */
export function addLocalDays(dateStr: string, days: number): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) {
    throw new Error(`Invalid local date string: "${dateStr}"`);
  }
  const shifted = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate() + days
  );
  return formatLocalDate(shifted);
}

/**
 * Returns the Monday (`YYYY-MM-DD`) of the Monday–Sunday calendar week containing `dateStr`.
 */
export function getWeekStartMonday(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) {
    throw new Error(`Invalid local date string: "${dateStr}"`);
  }
  const dayOfWeek = parsed.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return addLocalDays(dateStr, offsetToMonday);
}

/**
 * Returns the Sunday (`YYYY-MM-DD`) of the Monday–Sunday calendar week containing `dateStr`.
 */
export function getWeekEndSunday(dateStr: string): string {
  return addLocalDays(getWeekStartMonday(dateStr), 6);
}

export interface LocalWeekWindow {
  readonly start: string;
  readonly end: string;
}

/**
 * Returns the inclusive `[Monday, Sunday]` window (`YYYY-MM-DD`) for `referenceDate`.
 */
export function getWeekWindow(referenceDate: string): LocalWeekWindow {
  const start = getWeekStartMonday(referenceDate);
  const end = addLocalDays(start, 6);
  return { start, end };
}

/**
 * Returns true if `dateStr` falls within the Monday–Sunday local calendar week of `referenceDate`.
 */
export function isDateInWeek(dateStr: string, referenceDate: string): boolean {
  if (!isValidLocalDate(dateStr)) {
    return false;
  }
  const window = getWeekWindow(referenceDate);
  return dateStr >= window.start && dateStr <= window.end;
}

/**
 * Extracts the `YYYY-MM` local calendar month key from a valid `YYYY-MM-DD` date string.
 */
export function getMonthKey(dateStr: string): string {
  if (!isValidLocalDate(dateStr)) {
    throw new Error(`Invalid local date string: "${dateStr}"`);
  }
  return dateStr.slice(0, 7);
}
