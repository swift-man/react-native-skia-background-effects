export const DEFAULT_COLOR_DRIFT = 0.18;
export const MAX_COLOR_DRIFT = 0.8;
export const MIN_COLOR_DRIFT = 0;

export function normalizeColorDrift(value: number) {
  return clampNumber(value, MIN_COLOR_DRIFT, MAX_COLOR_DRIFT);
}

function clampNumber(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
