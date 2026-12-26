/**
 * Date Helper Functions
 * Utility functions for date manipulation and formatting
 */

import { format, parseISO, startOfDay, endOfDay, addDays, subDays, isSameDay, differenceInDays } from 'date-fns';
import { DATE_CONFIG } from '../constants';

/**
 * Format a date according to the specified format
 */
export function formatDate(date: Date | string, formatStr: string = DATE_CONFIG.dateFormats.medium): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr);
}

/**
 * Format a date and time
 */
export function formatDateTime(date: Date | string): string {
  return formatDate(date, DATE_CONFIG.dateFormats.dateTime);
}

/**
 * Format a time only
 */
export function formatTime(date: Date | string): string {
  return formatDate(date, DATE_CONFIG.dateFormats.time);
}

/**
 * Get the start of the day for a given date
 */
export function getStartOfDay(date: Date = new Date()): Date {
  return startOfDay(date);
}

/**
 * Get the end of the day for a given date
 */
export function getEndOfDay(date: Date = new Date()): Date {
  return endOfDay(date);
}

/**
 * Add days to a date
 */
export function addDaysToDate(date: Date, days: number): Date {
  return addDays(date, days);
}

/**
 * Subtract days from a date
 */
export function subtractDaysFromDate(date: Date, days: number): Date {
  return subDays(date, days);
}

/**
 * Check if two dates are the same day
 */
export function isSameDayCheck(date1: Date | string, date2: Date | string): boolean {
  const dateObj1 = typeof date1 === 'string' ? parseISO(date1) : date1;
  const dateObj2 = typeof date2 === 'string' ? parseISO(date2) : date2;
  return isSameDay(dateObj1, dateObj2);
}

/**
 * Get the difference in days between two dates
 */
export function getDaysDifference(date1: Date | string, date2: Date | string): number {
  const dateObj1 = typeof date1 === 'string' ? parseISO(date1) : date1;
  const dateObj2 = typeof date2 === 'string' ? parseISO(date2) : date2;
  return differenceInDays(dateObj2, dateObj1);
}

/**
 * Get the day of the week for a date
 */
export function getDayOfWeek(date: Date = new Date()): string {
  return DATE_CONFIG.weekDays[date.getDay()];
}

/**
 * Get the short day of the week for a date
 */
export function getDayOfWeekShort(date: Date = new Date()): string {
  return DATE_CONFIG.weekDaysShort[date.getDay()];
}

/**
 * Get the month name for a date
 */
export function getMonthName(date: Date = new Date()): string {
  return DATE_CONFIG.months[date.getMonth()];
}

/**
 * Get the short month name for a date
 */
export function getMonthNameShort(date: Date = new Date()): string {
  return DATE_CONFIG.monthsShort[date.getMonth()];
}

/**
 * Get the start of the week for a given date
 */
export function getStartOfWeek(date: Date = new Date(), weekStartsOn: 0 | 1 = 0): Date {
  const day = date.getDay();
  const diff = (day - weekStartsOn + 7) % 7;
  return subDays(date, diff);
}

/**
 * Get the end of the week for a given date
 */
export function getEndOfWeek(date: Date = new Date(), weekStartsOn: 0 | 1 = 0): Date {
  const startOfWeek = getStartOfWeek(date, weekStartsOn);
  return addDays(startOfWeek, 6);
}

/**
 * Get the start of the month for a given date
 */
export function getStartOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/**
 * Get the end of the month for a given date
 */
export function getEndOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/**
 * Get the start of the year for a given date
 */
export function getStartOfYear(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), 0, 1);
}

/**
 * Get the end of the year for a given date
 */
export function getEndOfYear(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), 11, 31);
}

/**
 * Check if a date is today
 */
export function isToday(date: Date | string): boolean {
  return isSameDayCheck(date, new Date());
}

/**
 * Check if a date is yesterday
 */
export function isYesterday(date: Date | string): boolean {
  const yesterday = subDays(new Date(), 1);
  return isSameDayCheck(date, yesterday);
}

/**
 * Check if a date is tomorrow
 */
export function isTomorrow(date: Date | string): boolean {
  const tomorrow = addDays(new Date(), 1);
  return isSameDayCheck(date, tomorrow);
}

/**
 * Get a relative time string (e.g., "2 days ago", "in 3 hours")
 */
export function getRelativeTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - dateObj.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) {
    return 'just now';
  } else if (diffMins < 60) {
    return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  } else {
    const years = Math.floor(diffDays / 365);
    return `${years} year${years > 1 ? 's' : ''} ago`;
  }
}

/**
 * Get a date range for a given period
 */
export function getDateRange(period: 'week' | 'month' | 'quarter' | 'year'): { start: Date; end: Date } {
  const now = new Date();
  
  switch (period) {
    case 'week':
      return {
        start: getStartOfWeek(now),
        end: getEndOfWeek(now)
      };
    case 'month':
      return {
        start: getStartOfMonth(now),
        end: getEndOfMonth(now)
      };
    case 'quarter':
      const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
      const quarterEnd = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 + 3, 0);
      return {
        start: quarterStart,
        end: quarterEnd
      };
    case 'year':
      return {
        start: getStartOfYear(now),
        end: getEndOfYear(now)
      };
  }
}

/**
 * Parse a time string (HH:MM) to Date object
 */
export function parseTime(timeString: string): Date {
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

/**
 * Format a Date object to time string (HH:MM)
 */
export function formatToTimeString(date: Date): string {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Check if a time is between two times
 */
export function isTimeBetween(time: Date, start: Date, end: Date): boolean {
  const timeMs = time.getTime();
  const startMs = start.getTime();
  const endMs = end.getTime();
  return timeMs >= startMs && timeMs <= endMs;
}

/**
 * Get the number of days in a month
 */
export function getDaysInMonth(date: Date = new Date()): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/**
 * Get the week number for a date
 */
export function getWeekNumber(date: Date = new Date()): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

/**
 * Check if a date is within a range
 */
export function isDateInRange(date: Date, start: Date, end: Date): boolean {
  return date >= start && date <= end;
}

/**
 * Get an array of dates for a given range
 */
export function getDateArray(start: Date, end: Date): Date[] {
  const dates: Date[] = [];
  const current = new Date(start);
  
  while (current <= end) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
}

/**
 * Get the age from a birthdate
 */
export function getAge(birthdate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthdate.getFullYear();
  const monthDiff = today.getMonth() - birthdate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthdate.getDate())) {
    age--;
  }
  
  return age;
}
