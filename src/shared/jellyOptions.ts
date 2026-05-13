export const DEFAULT_JELLY_STRENGTH = 0.36;
export const MAX_JELLY_STRENGTH = 1;
export const MIN_JELLY_STRENGTH = 0;

export function normalizeJellyStrength(value: number) {
  return clampNumber(value, MIN_JELLY_STRENGTH, MAX_JELLY_STRENGTH);
}

function clampNumber(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
