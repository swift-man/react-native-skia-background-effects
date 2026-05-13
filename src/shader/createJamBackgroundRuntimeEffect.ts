import { Skia } from "@shopify/react-native-skia";

import { jamBackgroundShaderSource } from "./jamBackgroundShaderSource";

let cachedRuntimeEffect: ReturnType<typeof Skia.RuntimeEffect.Make> | null = null;

export function getJamBackgroundRuntimeEffect() {
  cachedRuntimeEffect ??= Skia.RuntimeEffect.Make(jamBackgroundShaderSource);

  if (cachedRuntimeEffect === null) {
    throw new Error("Failed to compile jam background runtime effect.");
  }

  return cachedRuntimeEffect;
}
