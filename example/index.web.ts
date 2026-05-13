import "@expo/metro-runtime";

import { registerRootComponent } from "expo";
import { LoadSkiaWeb } from "@shopify/react-native-skia/lib/module/web";

void LoadSkiaWeb().then(async () => {
  const { default: App } = await import("./App");
  registerRootComponent(App);
});
