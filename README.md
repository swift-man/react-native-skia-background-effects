# `@swift-man/react-native-skia-background-effects`

Skia-powered animated background effects for React Native and Expo.

The package currently ships a gooey shader background that can sit behind any
screen and react to phases such as idle, countdown, correct, wrong, and jackpot.
It was extracted from a quiz app, but the primary API is intentionally generic
so other apps can reuse the effect.

## Install

```bash
npm install @swift-man/react-native-skia-background-effects @shopify/react-native-skia react-native-reanimated
```

Finish the host-app setup required by `@shopify/react-native-skia` and
`react-native-reanimated`. For Reanimated 4, that includes the Babel plugin
configuration required by your React Native or Expo version.

## Usage

```tsx
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { BackgroundEffectView } from "@swift-man/react-native-skia-background-effects";

export function Screen() {
  return (
    <View style={styles.screen}>
      <BackgroundEffectView phase="countdown" intensity={0.92} />
      <View style={styles.content}>
        <Text style={styles.title}>Question 7</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#050313"
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  title: {
    color: "white",
    fontSize: 32,
    fontWeight: "700"
  }
});
```

`QuizBackground` is also exported as a compatibility alias for the original
quiz-oriented API.

## Public API

### `BackgroundEffectView`

Props:

- `backgroundColors`: overrides the background gradient without rebuilding a full theme
- `blobCount`: number of animated blobs to render, clamped to `1...15`
- `blobScale`: scales blob size, clamped to `0.55...2.4`
- `colorDrift`: subtly animates background and blob colors, clamped to `0...0.8`
- `enablePhaseFlash`: when `true`, flash-style phases such as `correct` and `wrong` emit a one-shot brightness hit on entry
- `phase`: `"idle" | "countdown" | "correct" | "wrong" | "jackpot"`
- `intensity`: multiplies the current animation energy
- `jellyStrength`: adds gooey wobble and soft merge behavior, clamped to `0...1`
- `paused`: freezes the background on its current frame
- `pointerEvents`: defaults to `"none"` so foreground UI keeps the touch layer
- `style`: controls layout or absolute positioning
- `theme`: optional fully resolved theme object

### Theme helpers

```tsx
import {
  BackgroundEffectView,
  createBackgroundEffectTheme,
  defaultBackgroundEffectTheme
} from "@swift-man/react-native-skia-background-effects";

const customTheme = createBackgroundEffectTheme({
  surface: {
    top: [0.03, 0.02, 0.08],
    bottom: [0.08, 0.02, 0.18]
  },
  blobs: {
    accent: [1.0, 0.72, 0.08]
  }
});

<BackgroundEffectView theme={defaultBackgroundEffectTheme} />;
<BackgroundEffectView theme={customTheme} />;
```

## Run The Example

The repository includes an Expo example app under [`example/`](./example).

```bash
npm install
cd example
npm install
cd ..
npm run example:start
```

Useful commands:

- `npm run example:ios`
- `npm run example:android`
- `npm run example:web`

For web, run the CanvasKit setup once before starting the browser target:

```bash
npm run example:setup:web
npm run example:web
```

## Development

```bash
npm run typecheck
npm run build
npm pack --dry-run
```

The package keeps the shader, theme construction, animation policy, and React
Native view wiring in separate modules:

- `src/components/QuizBackground.tsx` renders the Skia canvas view.
- `src/hooks/useQuizBackgroundUniforms.ts` owns runtime state and uniform generation.
- `src/animation/phaseAnimationPolicy.ts` owns phase behavior.
- `src/themes/createQuizBackgroundTheme.ts` owns theme construction.
- `src/shader/jamBackgroundShaderSource.ts` owns shader math.
