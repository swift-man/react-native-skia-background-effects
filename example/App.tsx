import React, { useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View
} from "react-native";

import {
  BackgroundEffectView,
  type BackgroundEffectPhase
} from "@swift-man/react-native-skia-background-effects";

const phases: readonly BackgroundEffectPhase[] = [
  "idle",
  "countdown",
  "correct",
  "wrong",
  "jackpot"
] as const;

export default function App() {
  const [phase, setPhase] = useState<BackgroundEffectPhase>("countdown");
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [enablePhaseFlash, setEnablePhaseFlash] = useState(false);
  const [intensity, setIntensity] = useState(1.02);
  const [blobCount, setBlobCount] = useState(4);
  const [blobScale, setBlobScale] = useState(1.08);
  const [colorDrift, setColorDrift] = useState(0.22);
  const [jellyStrength, setJellyStrength] = useState(0.52);

  return (
    <View style={styles.screen}>
      <BackgroundEffectView
        blobCount={blobCount}
        blobScale={blobScale}
        colorDrift={colorDrift}
        enablePhaseFlash={enablePhaseFlash}
        intensity={intensity}
        jellyStrength={jellyStrength}
        paused={paused}
        phase={phase}
      />
      <StatusBar style="light" />

      <Pressable
        accessibilityRole="button"
        onPress={() => setHidden((value) => !value)}
        style={styles.hiddenButton}
      >
        <Text style={styles.hiddenButtonText}>{hidden ? "Show UI" : "Hidden UI"}</Text>
      </Pressable>

      {!hidden ? (
        <>
          <View style={styles.panel}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>Background mode</Text>
              <Text style={styles.value}>{phase}</Text>
            </View>

            <View style={styles.phaseRow}>
              {phases.map((item) => (
                <PhaseChip
                  key={item}
                  active={item === phase}
                  label={item}
                  onPress={() => setPhase(item)}
                />
              ))}
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Pause animation</Text>
              <Switch
                onValueChange={setPaused}
                thumbColor="#f4f6ff"
                trackColor={{ false: "#25324c", true: "#ff8a3d" }}
                value={paused}
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Phase flash</Text>
              <Switch
                onValueChange={setEnablePhaseFlash}
                thumbColor="#f4f6ff"
                trackColor={{ false: "#25324c", true: "#5f7cff" }}
                value={enablePhaseFlash}
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Intensity</Text>
              <Text style={styles.value}>{intensity.toFixed(2)}</Text>
            </View>

            <View style={styles.phaseRow}>
              <PhaseChip
                active={false}
                label="-"
                onPress={() => setIntensity((value) => Math.max(0.4, value - 0.15))}
              />
              <PhaseChip
                active={false}
                label="+"
                onPress={() => setIntensity((value) => Math.min(1.8, value + 0.15))}
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Circle count</Text>
              <Text style={styles.value}>{blobCount}</Text>
            </View>

            <View style={styles.phaseRow}>
              <PhaseChip
                active={false}
                label="-"
                onPress={() => setBlobCount((value) => Math.max(1, value - 1))}
              />
              <PhaseChip
                active={false}
                label="+"
                onPress={() => setBlobCount((value) => Math.min(15, value + 1))}
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Circle size</Text>
              <Text style={styles.value}>{blobScale.toFixed(2)}x</Text>
            </View>

            <View style={styles.phaseRow}>
              <PhaseChip
                active={false}
                label="-"
                onPress={() => {
                  setBlobScale((value) =>
                    Number(Math.max(0.55, value - 0.15).toFixed(2))
                  );
                }}
              />
              <PhaseChip
                active={false}
                label="+"
                onPress={() =>
                  setBlobScale((value) => Number(Math.min(2.4, value + 0.15).toFixed(2)))
                }
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Color drift</Text>
              <Text style={styles.value}>{colorDrift.toFixed(2)}</Text>
            </View>

            <View style={styles.phaseRow}>
              <PhaseChip
                active={false}
                label="-"
                onPress={() =>
                  setColorDrift((value) => Number(Math.max(0, value - 0.05).toFixed(2)))
                }
              />
              <PhaseChip
                active={false}
                label="+"
                onPress={() =>
                  setColorDrift((value) => Number(Math.min(0.8, value + 0.05).toFixed(2)))
                }
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Jelly</Text>
              <Text style={styles.value}>{jellyStrength.toFixed(2)}</Text>
            </View>

            <View style={styles.phaseRow}>
              <PhaseChip
                active={false}
                label="-"
                onPress={() => {
                  setJellyStrength((value) =>
                    Number(Math.max(0, value - 0.06).toFixed(2))
                  );
                }}
              />
              <PhaseChip
                active={false}
                label="+"
                onPress={() =>
                  setJellyStrength((value) => Number(Math.min(1, value + 0.06).toFixed(2)))
                }
              />
            </View>
          </View>
        </>
      ) : null}
    </View>
  );
}

interface PhaseChipProps {
  readonly active: boolean;
  readonly label: string;
  readonly onPress: () => void;
}

function PhaseChip({ active, label, onPress }: PhaseChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active ? styles.chipActive : undefined]}
    >
      <Text style={[styles.chipText, active ? styles.chipTextActive : undefined]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: "center",
    backgroundColor: "rgba(10, 18, 38, 0.7)",
    borderColor: "rgba(149, 167, 255, 0.18)",
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 42,
    minWidth: 42,
    paddingHorizontal: 14
  },
  chipActive: {
    backgroundColor: "rgba(102, 123, 255, 0.34)",
    borderColor: "rgba(194, 204, 255, 0.78)"
  },
  chipText: {
    color: "#d7dcff",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize"
  },
  chipTextActive: {
    color: "#ffffff"
  },
  hiddenButton: {
    alignItems: "center",
    alignSelf: "flex-end",
    backgroundColor: "rgba(6, 9, 20, 0.78)",
    borderColor: "rgba(155, 170, 255, 0.24)",
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: "center",
    marginRight: 20,
    marginTop: 28,
    minHeight: 42,
    paddingHorizontal: 16
  },
  hiddenButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.2
  },
  label: {
    color: "#b8c0f3",
    fontSize: 15,
    fontWeight: "600"
  },
  panel: {
    backgroundColor: "rgba(6, 9, 20, 0.72)",
    borderColor: "rgba(155, 170, 255, 0.18)",
    borderRadius: 28,
    borderWidth: 1,
    gap: 18,
    marginHorizontal: 20,
    marginTop: "auto",
    marginBottom: 28,
    padding: 20
  },
  phaseRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  rowBetween: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  screen: {
    backgroundColor: "#050313",
    flex: 1
  },
  value: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
    textTransform: "capitalize"
  }
});
