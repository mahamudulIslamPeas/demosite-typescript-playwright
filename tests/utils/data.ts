/**
 * @description Builds a short suffix so records created on the shared demo never collide.
 * @returns {string} Lowercase alphanumeric suffix, about 8 characters
 */
export function uniqueSuffix(): string {
  return `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
}
