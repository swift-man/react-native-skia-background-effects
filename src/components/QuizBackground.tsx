import React, { useMemo } from "react";
import { Canvas, Fill, Shader } from "@shopify/react-native-skia";
import { StyleSheet, View } from "react-native";

import type { QuizBackgroundProps } from "../contracts/QuizBackgroundProps";
import { useQuizBackgroundUniforms } from "../hooks/useQuizBackgroundUniforms";
import { getJamBackgroundRuntimeEffect } from "../shader/createJamBackgroundRuntimeEffect";
import { defaultQuizBackgroundTheme } from "../themes/createQuizBackgroundTheme";

const styles = StyleSheet.create({
  container: {
    bottom: 0,
    left: 0,
    overflow: "hidden",
    position: "absolute",
    right: 0,
    top: 0
  },
  canvas: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0
  }
});

export function QuizBackground({
  backgroundColors,
  blobCount,
  blobScale,
  colorDrift,
  enablePhaseFlash = false,
  phase = "idle",
  intensity = 1,
  jellyStrength,
  paused = false,
  pointerEvents = "none",
  style,
  theme = defaultQuizBackgroundTheme
}: QuizBackgroundProps) {
  const runtimeEffect = useMemo(() => getJamBackgroundRuntimeEffect(), []);
  const { size, uniforms } = useQuizBackgroundUniforms({
    backgroundColors,
    blobCount,
    blobScale,
    colorDrift,
    enablePhaseFlash,
    phase,
    intensity,
    jellyStrength,
    paused,
    theme
  });

  return (
    <View pointerEvents={pointerEvents} style={[styles.container, style]}>
      <Canvas onSize={size} style={styles.canvas}>
        <Fill>
          <Shader source={runtimeEffect} uniforms={uniforms} />
        </Fill>
      </Canvas>
    </View>
  );
}
