import type { StyleProp, ViewProps, ViewStyle } from "react-native";

import type { QuizBackgroundPhase } from "./QuizBackgroundPhase";
import type {
  QuizBackgroundSurfaceColors,
  QuizBackgroundTheme
} from "./QuizBackgroundTheme";

export interface QuizBackgroundProps {
  readonly backgroundColors?: Partial<QuizBackgroundSurfaceColors>;
  readonly blobCount?: number;
  readonly blobScale?: number;
  readonly colorDrift?: number;
  readonly enablePhaseFlash?: boolean;
  readonly intensity?: number;
  readonly jellyStrength?: number;
  readonly paused?: boolean;
  readonly phase?: QuizBackgroundPhase;
  readonly pointerEvents?: ViewProps["pointerEvents"];
  readonly style?: StyleProp<ViewStyle>;
  readonly theme?: QuizBackgroundTheme;
}
