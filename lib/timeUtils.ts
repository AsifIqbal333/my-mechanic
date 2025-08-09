import {
  parse,
  format,
  addHours as dateAddHours,
  isSameHour as dateIsSameHour,
} from "date-fns";

// Parse time string like "8:00 AM" to Date object
export function parseTime(timeString: string): Date {
  // Create a base date to add the time to
  const baseDate = new Date(2000, 0, 1);

  // Parse the time string
  const [time, period] = timeString.split(" ");
  const [hourStr, minuteStr] = time.split(":");

  let hour = parseInt(hourStr);
  const minute = parseInt(minuteStr);

  // Adjust for PM
  if (period === "PM" && hour < 12) {
    hour += 12;
  }
  // Adjust for 12 AM
  if (period === "AM" && hour === 12) {
    hour = 0;
  }

  const result = new Date(baseDate);
  result.setHours(hour, minute, 0, 0);

  return result;
}

// Add hours to a Date object and return a new Date
export function addHours(date: Date, hours: number): Date {
  return dateAddHours(date, hours);
}

// Check if two times represent the same hour
export function isSameHour(date1: Date, date2: Date): boolean {
  return dateIsSameHour(date1, date2);
}

// Format a Date to time string like "8:00 AM"
export function formatTimeSlot(date: Date): string {
  return format(date, "h:mm a");
}
