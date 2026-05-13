import type { ColorVector3 } from "../shared/ColorVector";

export interface QuizBackgroundSurfaceColors {
  readonly bottom: ColorVector3;
  readonly top: ColorVector3;
}

export interface QuizBackgroundTheme {
  readonly blobs: {
    readonly accent: ColorVector3;
    readonly primary: ColorVector3;
    readonly secondary: ColorVector3;
  };
  readonly flash: ColorVector3;
  readonly grainStrength: number;
  readonly surface: QuizBackgroundSurfaceColors;
  readonly vignetteStrength: number;
}

export interface QuizBackgroundThemeOverrides {
  readonly blobs?: Partial<QuizBackgroundTheme["blobs"]>;
  readonly flash?: ColorVector3;
  readonly grainStrength?: number;
  readonly surface?: Partial<QuizBackgroundSurfaceColors>;
  readonly vignetteStrength?: number;
}
