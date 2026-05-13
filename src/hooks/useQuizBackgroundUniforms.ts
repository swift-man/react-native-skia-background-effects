import { useEffect } from "react";
import { useClock } from "@shopify/react-native-skia";
import {
  useDerivedValue,
  useSharedValue,
  withSequence,
  withTiming
} from "react-native-reanimated";

import { getPhaseAnimationPolicy } from "../animation/phaseAnimationPolicy";
import type { QuizBackgroundPhase } from "../contracts/QuizBackgroundPhase";
import type {
  QuizBackgroundSurfaceColors,
  QuizBackgroundTheme
} from "../contracts/QuizBackgroundTheme";
import {
  DEFAULT_BLOB_COUNT,
  DEFAULT_BLOB_SCALE,
  normalizeBlobCount,
  normalizeBlobScale
} from "../shared/blobOptions";
import {
  DEFAULT_COLOR_DRIFT,
  normalizeColorDrift
} from "../shared/colorDriftOptions";
import {
  DEFAULT_JELLY_STRENGTH,
  normalizeJellyStrength
} from "../shared/jellyOptions";
import { normalizeColorVector } from "../shared/ColorVector";

interface UseQuizBackgroundUniformsOptions {
  readonly backgroundColors?: Partial<QuizBackgroundSurfaceColors>;
  readonly blobCount?: number;
  readonly blobScale?: number;
  readonly colorDrift?: number;
  readonly enablePhaseFlash: boolean;
  readonly intensity: number;
  readonly jellyStrength?: number;
  readonly paused: boolean;
  readonly phase: QuizBackgroundPhase;
  readonly theme: QuizBackgroundTheme;
}

export function useQuizBackgroundUniforms({
  backgroundColors,
  blobCount = DEFAULT_BLOB_COUNT,
  blobScale = DEFAULT_BLOB_SCALE,
  colorDrift = DEFAULT_COLOR_DRIFT,
  enablePhaseFlash,
  phase,
  intensity,
  jellyStrength = DEFAULT_JELLY_STRENGTH,
  paused,
  theme
}: UseQuizBackgroundUniformsOptions) {
  const initialPolicy = getPhaseAnimationPolicy(phase);
  const size = useSharedValue({ height: 1, width: 1 });
  const clock = useClock();
  const energy = useSharedValue(initialPolicy.energyTarget);
  const pulse = useSharedValue(initialPolicy.pulseTarget);
  const flash = useSharedValue(0);
  const frozenTime = useSharedValue(0);
  const intensityValue = useSharedValue(intensity);
  const pausedValue = useSharedValue(paused ? 1 : 0);
  const themeValue = useSharedValue(theme);
  const blobCountValue = useSharedValue(normalizeBlobCount(blobCount));
  const blobScaleValue = useSharedValue(normalizeBlobScale(blobScale));
  const colorDriftValue = useSharedValue(normalizeColorDrift(colorDrift));
  const backgroundColorsValue = useSharedValue(
    normalizeBackgroundColorOverrides(backgroundColors)
  );
  const jellyStrengthValue = useSharedValue(
    normalizeJellyStrength(jellyStrength)
  );

  useEffect(() => {
    intensityValue.value = intensity;
  }, [intensity, intensityValue]);

  useEffect(() => {
    blobCountValue.value = normalizeBlobCount(blobCount);
  }, [blobCount, blobCountValue]);

  useEffect(() => {
    blobScaleValue.value = normalizeBlobScale(blobScale);
  }, [blobScale, blobScaleValue]);

  useEffect(() => {
    colorDriftValue.value = normalizeColorDrift(colorDrift);
  }, [colorDrift, colorDriftValue]);

  useEffect(() => {
    backgroundColorsValue.value = normalizeBackgroundColorOverrides(
      backgroundColors
    );
  }, [backgroundColors, backgroundColorsValue]);

  useEffect(() => {
    jellyStrengthValue.value = normalizeJellyStrength(jellyStrength);
  }, [jellyStrength, jellyStrengthValue]);

  useEffect(() => {
    pausedValue.value = paused ? 1 : 0;
  }, [paused, pausedValue]);

  useEffect(() => {
    themeValue.value = theme;
  }, [theme, themeValue]);

  useEffect(() => {
    const policy = getPhaseAnimationPolicy(phase);

    energy.value = withTiming(policy.energyTarget, {
      duration: policy.transitionDurationMs
    });
    pulse.value = withTiming(policy.pulseTarget, {
      duration: policy.transitionDurationMs
    });

    if (enablePhaseFlash && policy.flash) {
      flash.value = withSequence(
        withTiming(policy.flash.peak, {
          duration: policy.flash.inDurationMs
        }),
        withTiming(0, {
          duration: policy.flash.outDurationMs
        })
      );

      return;
    }

    flash.value = withTiming(0, { duration: 160 });
  }, [enablePhaseFlash, energy, flash, phase, pulse]);

  useDerivedValue(() => {
    if (pausedValue.value < 0.5) {
      frozenTime.value = clock.value / 1000;
    }

    return frozenTime.value;
  });

  const uniforms = useDerivedValue(() => {
    const currentTheme = themeValue.value;
    const currentBackgroundColors = backgroundColorsValue.value;
    const width = Math.max(size.value.width, 1);
    const height = Math.max(size.value.height, 1);
    const time = pausedValue.value > 0.5 ? frozenTime.value : clock.value / 1000;

    return {
      uAccentBlobColor: currentTheme.blobs.accent,
      uBlobCount: blobCountValue.value,
      uBlobScale: blobScaleValue.value,
      uBottomColor:
        currentBackgroundColors.bottom ?? currentTheme.surface.bottom,
      uColorDrift: colorDriftValue.value,
      uEnergy: Math.max(0.08, Math.min(2.2, energy.value * intensityValue.value)),
      uFlash: Math.max(0, Math.min(1.25, flash.value)),
      uFlashColor: currentTheme.flash,
      uGrainStrength: currentTheme.grainStrength,
      uJellyStrength: jellyStrengthValue.value,
      uPrimaryBlobColor: currentTheme.blobs.primary,
      uPulse: Math.max(0, Math.min(1.5, pulse.value)),
      uResolution: [width, height],
      uSecondaryBlobColor: currentTheme.blobs.secondary,
      uTime: time,
      uTopColor: currentBackgroundColors.top ?? currentTheme.surface.top,
      uVignetteStrength: currentTheme.vignetteStrength
    };
  });

  return {
    size,
    uniforms
  };
}

function normalizeBackgroundColorOverrides(
  colors?: Partial<QuizBackgroundSurfaceColors>
) {
  return {
    bottom: colors?.bottom ? normalizeColorVector(colors.bottom) : undefined,
    top: colors?.top ? normalizeColorVector(colors.top) : undefined
  };
}
