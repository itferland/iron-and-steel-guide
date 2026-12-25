import type { ProjectProgressState, TorqueUnit } from "../types/service";

const KEYS = {
  BIKE_ID: "isg_v2_bike_id",
  TORQUE_UNIT: "isg_v2_torque_unit",
  PROGRESS_PREFIX: "isg_v2_progress_",
} as const;

export function safeGetStorage(key: string): string | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorage(key: string, value: string): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors cleanly
  }
}

export function loadSelectedBikeId(fallbackId: string): string {
  return safeGetStorage(KEYS.BIKE_ID) ?? fallbackId;
}

export function saveSelectedBikeId(bikeId: string): void {
  safeSetStorage(KEYS.BIKE_ID, bikeId);
}

export function loadTorqueUnit(): TorqueUnit {
  const raw = safeGetStorage(KEYS.TORQUE_UNIT);
  if (raw === "ft-lbs" || raw === "in-lbs" || raw === "N·m") {
    return raw;
  }
  return "ft-lbs";
}

export function saveTorqueUnit(unit: TorqueUnit): void {
  safeSetStorage(KEYS.TORQUE_UNIT, unit);
}

export function loadProjectProgress(
  bikeId: string,
  projectId: string
): ProjectProgressState {
  const empty: ProjectProgressState = { bolts: {}, tools: {}, steps: {} };
  const raw = safeGetStorage(`${KEYS.PROGRESS_PREFIX}${bikeId}__${projectId}`);
  if (!raw) return empty;
  try {
    const parsed = JSON.parse(raw) as Partial<ProjectProgressState>;
    return {
      bolts: parsed.bolts && typeof parsed.bolts === "object" ? parsed.bolts : {},
      tools: parsed.tools && typeof parsed.tools === "object" ? parsed.tools : {},
      steps: parsed.steps && typeof parsed.steps === "object" ? parsed.steps : {},
    };
  } catch {
    return empty;
  }
}

export function saveProjectProgress(
  bikeId: string,
  projectId: string,
  state: ProjectProgressState
): void {
  try {
    safeSetStorage(
      `${KEYS.PROGRESS_PREFIX}${bikeId}__${projectId}`,
      JSON.stringify(state)
    );
  } catch {
    // Ignore serialization errors
  }
}
