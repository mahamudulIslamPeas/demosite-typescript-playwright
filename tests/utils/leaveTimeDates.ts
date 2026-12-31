const pad = (value: number): string => String(value).padStart(2, '0');

/**
 * @description Today's local date shifted by a number of days.
 * @param {number} offsetDays - Days to add; negative values go into the past
 * @returns {Date} Local date at noon, which keeps it clear of DST edges
 */
export function localDate(offsetDays: number): Date {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return date;
}

/**
 * @description Renders a date in an OrangeHRM localisation format such as `Y-d-m`.
 * @param {Date} date - Date to render
 * @param {string} [format] - Format built from Y, m and d; defaults to the ISO form the API expects
 * @returns {string} Formatted date
 */
export function formatDate(date: Date, format = 'Y-m-d'): string {
  return format
    .replace('Y', String(date.getFullYear()))
    .replace('m', pad(date.getMonth() + 1))
    .replace('d', pad(date.getDate()));
}
