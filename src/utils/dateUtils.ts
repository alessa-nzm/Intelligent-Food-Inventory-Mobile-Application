import { ExpiryStatus, FoodItem } from '../types';

/**
 * Returns local calendar date formatted as YYYY-MM-DD.
 */
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a YYYY-MM-DD string offset by `offsetDays` from today (local time).
 */
export function getOffsetDateString(offsetDays: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return toDateInputValue(date);
}

/**
 * Parses a YYYY-MM-DD string into a local midnight Date object.
 */
export function parseLocalDate(dateString: string): Date {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

/**
 * Calculates calendar days remaining from today until `expiryDate`.
 * Negative values mean expired; 0 means expires today.
 */
export function getDaysRemaining(expiryDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseLocalDate(expiryDate);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export const EXPIRING_SOON_THRESHOLD_DAYS = 3;

export function getExpiryStatus(expiryDate: string): ExpiryStatus {
  const days = getDaysRemaining(expiryDate);
  if (days < 0) return 'expired';
  if (days <= EXPIRING_SOON_THRESHOLD_DAYS) return 'soon';
  return 'fresh';
}

export function getRemainingDaysLabel(days: number): string {
  if (days < -1) return `${Math.abs(days)} days ago`;
  if (days === -1) return 'Expired yesterday';
  if (days === 0) return 'Expires today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

export function formatShortDate(dateString: string): string {
  const date = parseLocalDate(dateString);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatFullDate(dateString: string): string {
  const date = parseLocalDate(dateString);
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function sortByEarliestExpiry(items: FoodItem[]): FoodItem[] {
  return [...items].sort((a, b) => {
    const diff = getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });
}

export interface CalendarDayCell {
  dateStr: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

/**
 * Generates a 35 or 42-cell Monday-first calendar grid for a given month.
 */
export function getMonthGrid(year: number, monthIndex: number): CalendarDayCell[] {
  const todayStr = toDateInputValue(new Date());
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);

  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells: CalendarDayCell[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const prevDate = new Date(year, monthIndex, -i);
    const dateStr = toDateInputValue(prevDate);
    cells.push({
      dateStr,
      dayNumber: prevDate.getDate(),
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
    });
  }

  for (let day = 1; day <= lastDay.getDate(); day++) {
    const date = new Date(year, monthIndex, day);
    const dateStr = toDateInputValue(date);
    cells.push({
      dateStr,
      dayNumber: day,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
    });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailingCount = 7 - remainder;
    for (let i = 1; i <= trailingCount; i++) {
      const nextDate = new Date(year, monthIndex + 1, i);
      const dateStr = toDateInputValue(nextDate);
      cells.push({
        dateStr,
        dayNumber: nextDate.getDate(),
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
      });
    }
  }

  return cells;
}
