/**
 * @description Builds an ISO date inside the current year, which is the default range of the review filters.
 * @param {number} month - Month from 1 to 12
 * @param {number} day - Day of the month
 * @returns {string} Date as yyyy-mm-dd
 */
export function currentYearDate(month: number, day: number): string {
  return `${new Date().getFullYear()}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * @description Renders an ISO date in the order a date input announces through its placeholder.
 *   The demo's date format is a global setting, so it cannot be hard-coded.
 * @param {string} isoDate - Date as yyyy-mm-dd
 * @param {string} placeholder - Input placeholder, for example yyyy-dd-mm
 * @returns {string} Date text to type into the input
 */
export function toUiDate(isoDate: string, placeholder: string): string {
  const [year, month, day] = isoDate.split('-');
  return placeholder.replace('yyyy', year).replace('mm', month).replace('dd', day);
}
