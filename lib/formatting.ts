/**
 * Number formatting utilities for statistics components
 */

/**
 * Formats a number with French locale, 2 decimal places
 * @param num - The number to format
 * @returns Formatted number string (e.g., "1,234.56")
 */
export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

/**
 * Formats a number in compact notation (e.g., 1M, 1.5K, 1.2B)
 * @param num - The number to format
 * @returns Formatted compact number string
 */
export const formatCompactNumber = (num: number): string => {
  return new Intl.NumberFormat("fr-FR", {
    notation: "compact",
    compactDisplay: "short",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

/**
 * Converts a value in billions
 * @param value - The value to convert
 * @returns Value divided by 1 billion
 */
export const toBillions = (value: number): number => value / 1_000_000_000;

/**
 * Determines the color based on divergence percentage
 * @param percent - The divergence percentage
 * @returns Tailwind color class
 */
export const getDivergenceColor = (
  percent: number
): "text-red-600" | "text-green-600" | "text-gray-900" => {
  if (percent > 0) return "text-red-600";
  if (percent < 0) return "text-green-600";
  return "text-gray-900";
};

/**
 * Determines the background color for divergence badges
 * @param percent - The divergence percentage
 * @returns Tailwind background color class
 */
export const getDivergenceBgColor = (
  percent: number
): "bg-red-50" | "bg-green-50" | "bg-gray-50" => {
  if (percent > 0) return "bg-red-50";
  if (percent < 0) return "bg-green-50";
  return "bg-gray-50";
};
