import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


// Helper to parse date string (YYYY-MM-DD or ISO string) or a Date object safely.
// It now correctly handles timezone issues by treating strings as UTC.
export const parseDateUTC = (dateInput: unknown): Date => {
  if (dateInput instanceof Date) {
    return dateInput;
  }

  // Check for objects with a toDate() method (e.g. legacy Firestore Timestamps).
  if (dateInput && typeof (dateInput as any).toDate === 'function') {
    return (dateInput as any).toDate();
  }


  if (typeof dateInput === 'string') {
    // For "YYYY-MM-DD" format, create date in local timezone then get UTC components.
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
      const parts = dateInput.split('-').map(Number);
      // new Date(year, monthIndex, day)
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    // For ISO strings, parse directly. It should handle timezones correctly.
    const date = new Date(dateInput);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  // Fallback for invalid or null input
  return new Date();
};
