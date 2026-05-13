export type ColorVector3 = readonly [number, number, number];

function clampChannel(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function normalizeColorVector(color: ColorVector3): ColorVector3 {
  return [
    clampChannel(color[0]),
    clampChannel(color[1]),
    clampChannel(color[2])
  ] as const;
}
