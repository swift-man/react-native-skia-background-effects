import type { QuizBackgroundPhase } from "../contracts/QuizBackgroundPhase";

interface FlashEnvelope {
  readonly inDurationMs: number;
  readonly outDurationMs: number;
  readonly peak: number;
}

export interface PhaseAnimationPolicy {
  readonly energyTarget: number;
  readonly flash?: FlashEnvelope;
  readonly pulseTarget: number;
  readonly transitionDurationMs: number;
}

const PHASE_POLICIES: Record<QuizBackgroundPhase, PhaseAnimationPolicy> = {
  countdown: {
    energyTarget: 0.98,
    pulseTarget: 0.62,
    transitionDurationMs: 260
  },
  correct: {
    energyTarget: 1.1,
    flash: {
      inDurationMs: 90,
      outDurationMs: 260,
      peak: 1
    },
    pulseTarget: 0.82,
    transitionDurationMs: 180
  },
  idle: {
    energyTarget: 0.72,
    pulseTarget: 0.22,
    transitionDurationMs: 320
  },
  jackpot: {
    energyTarget: 1.28,
    flash: {
      inDurationMs: 110,
      outDurationMs: 420,
      peak: 1.15
    },
    pulseTarget: 1.06,
    transitionDurationMs: 220
  },
  wrong: {
    energyTarget: 0.9,
    flash: {
      inDurationMs: 70,
      outDurationMs: 220,
      peak: 0.58
    },
    pulseTarget: 0.36,
    transitionDurationMs: 160
  }
};

export function getPhaseAnimationPolicy(phase: QuizBackgroundPhase): PhaseAnimationPolicy {
  return PHASE_POLICIES[phase] ?? PHASE_POLICIES.idle;
}
