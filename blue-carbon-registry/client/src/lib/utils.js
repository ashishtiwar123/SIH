import clsx from "clsx";
import { twMerge } from "tailwind-merge";

// Combine and merge Tailwind classes safely
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Helper to safely convert decimal strings to numbers
export function toNumber(value) {
  if (typeof value === "number") return value;
  if (!value) return 0;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
}
