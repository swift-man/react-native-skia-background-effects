import type {
  QuizBackgroundTheme,
  QuizBackgroundThemeOverrides
} from "../contracts/QuizBackgroundTheme";
import { normalizeColorVector } from "../shared/ColorVector";

const JAM_NEON_THEME: QuizBackgroundTheme = Object.freeze({
  blobs: Object.freeze({
    accent: normalizeColorVector([1.0, 0.82, 0.56]),
    primary: normalizeColorVector([0.54, 0.84, 1.0]),
    secondary: normalizeColorVector([0.98, 0.62, 0.82])
  }),
  flash: normalizeColorVector([1.0, 0.95, 0.88]),
  grainStrength: 0.08,
  surface: Object.freeze({
    bottom: normalizeColorVector([0.4, 0.28, 0.62]),
    top: normalizeColorVector([0.28, 0.58, 0.82])
  }),
  vignetteStrength: 0.34
});

export const defaultQuizBackgroundTheme = JAM_NEON_THEME;
export const jamNeonTheme = JAM_NEON_THEME;

export function createQuizBackgroundTheme(
  overrides: QuizBackgroundThemeOverrides = {}
): QuizBackgroundTheme {
  return Object.freeze({
    blobs: Object.freeze({
      accent: normalizeColorVector(
        overrides.blobs?.accent ?? defaultQuizBackgroundTheme.blobs.accent
      ),
      primary: normalizeColorVector(
        overrides.blobs?.primary ?? defaultQuizBackgroundTheme.blobs.primary
      ),
      secondary: normalizeColorVector(
        overrides.blobs?.secondary ?? defaultQuizBackgroundTheme.blobs.secondary
      )
    }),
    flash: normalizeColorVector(
      overrides.flash ?? defaultQuizBackgroundTheme.flash
    ),
    grainStrength: clampNumber(
      overrides.grainStrength ?? defaultQuizBackgroundTheme.grainStrength,
      0,
      0.35
    ),
    surface: Object.freeze({
      bottom: normalizeColorVector(
        overrides.surface?.bottom ?? defaultQuizBackgroundTheme.surface.bottom
      ),
      top: normalizeColorVector(
        overrides.surface?.top ?? defaultQuizBackgroundTheme.surface.top
      )
    }),
    vignetteStrength: clampNumber(
      overrides.vignetteStrength ?? defaultQuizBackgroundTheme.vignetteStrength,
      0,
      1
    )
  });
}

function clampNumber(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
