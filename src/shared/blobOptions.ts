export const DEFAULT_BLOB_COUNT = 3;
export const MAX_BLOB_COUNT = 15;
export const MIN_BLOB_COUNT = 1;

export const DEFAULT_BLOB_SCALE = 1;
export const MAX_BLOB_SCALE = 2.4;
export const MIN_BLOB_SCALE = 0.55;

export function normalizeBlobCount(value: number) {
  return clampNumber(Math.round(value), MIN_BLOB_COUNT, MAX_BLOB_COUNT);
}

export function normalizeBlobScale(value: number) {
  return clampNumber(value, MIN_BLOB_SCALE, MAX_BLOB_SCALE);
}

function clampNumber(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
