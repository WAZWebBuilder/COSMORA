import type {
  FrontierObject,
  TargetRuntimeState,
  TargetVisualState,
} from "@/types/frontier";

export const PULSE_COOLDOWN_MS = 1100;
export const PULSE_MAX_RANGE = 42;

export function computeTargetVisualState(
  integrityPoints: number,
  maxIntegrity: number,
  completed: boolean,
  isTransforming = false
): TargetVisualState {
  if (isTransforming) return "transforming";
  if (completed || integrityPoints <= 0) return "completed";
  const ratio = integrityPoints / Math.max(maxIntegrity, 1);
  if (ratio <= 0.4) return "unstable";
  if (ratio < 1) return "charged";
  return "stable";
}

export function createInitialTargetState(obj: FrontierObject): TargetRuntimeState {
  return {
    integrityPoints: obj.maxIntegrity,
    maxIntegrity: obj.maxIntegrity,
    completed: false,
    visualState: "stable",
  };
}

export function getTransformationSummary(obj: FrontierObject): {
  title: string;
  subtitle: string;
} {
  switch (obj.category) {
    case "asteroid":
      return {
        title: "ASTEROID FRAGMENTATION COMPLETE",
        subtitle: `${obj.name} separated into luminous mineral fragments.`,
      };
    case "comet":
      return {
        title: "COMET DISPERSION EVENT",
        subtitle: `${obj.name}'s volatile tail shimmered into a calm particle wake.`,
      };
    case "star":
      return {
        title: "STELLAR CORONA SURGE",
        subtitle: `${obj.name} entered a radiant luminous harmony state.`,
      };
    case "crystal-formation":
      return {
        title: "CRYSTAL RESONANCE COMPLETE",
        subtitle: `${obj.name} dissolved into harmonic geometric particles.`,
      };
    case "nebula":
      return {
        title: "NEBULA HARMONIC RIPPLE",
        subtitle: `${obj.name} shifted through a luminous arcade wave.`,
      };
    default:
      return {
        title: "CELESTIAL TRANSFORMATION COMPLETE",
        subtitle: `${obj.name} transitioned into a calm luminous particle field.`,
      };
  }
}
