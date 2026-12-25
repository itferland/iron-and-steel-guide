import type { BoltStatus, BoltTorqueSpec, ThreadlockerType, TorqueStage, TorqueUnit } from "../types/service";

const FT_LB_TO_NM = 1.35581795;
const IN_LB_TO_NM = 0.112984829;

function roundSmart(val: number): string {
  if (val >= 100) return String(Math.round(val));
  if (val >= 10) return String(Math.round(val * 10) / 10).replace(/\.0$/, "");
  return String(Math.round(val * 10) / 10);
}

export function convertTorqueValue(
  value: number,
  fromUnit: "ft-lbs" | "in-lbs",
  toUnit: TorqueUnit
): number {
  if (fromUnit === toUnit) return value;
  if (fromUnit === "ft-lbs") {
    if (toUnit === "in-lbs") return value * 12;
    return value * FT_LB_TO_NM;
  }
  // fromUnit === "in-lbs"
  if (toUnit === "ft-lbs") return value / 12;
  return value * IN_LB_TO_NM;
}

function formatRange(
  min: number,
  max: number,
  fromUnit: "ft-lbs" | "in-lbs",
  toUnit: TorqueUnit
): string {
  const cMin = convertTorqueValue(min, fromUnit, toUnit);
  const cMax = convertTorqueValue(max, fromUnit, toUnit);
  if (Math.abs(cMin - cMax) < 0.05) {
    return `${roundSmart(cMin)} ${toUnit}`;
  }
  return `${roundSmart(cMin)}–${roundSmart(cMax)} ${toUnit}`;
}

export function formatTorqueSpec(spec: BoltTorqueSpec, unit: TorqueUnit): string {
  if (spec.stages && spec.stages.length > 0) {
    return spec.stages
      .map((stage: TorqueStage) => {
        if (stage.action) {
          return stage.label ? `${stage.label}: ${stage.action}` : stage.action;
        }
        if (stage.min !== undefined && stage.max !== undefined) {
          const base = stage.baseUnit ?? spec.baseUnit;
          const formatted = formatRange(stage.min, stage.max, base, unit);
          return stage.label ? `${stage.label}: ${formatted}` : formatted;
        }
        return stage.label ?? "";
      })
      .filter(Boolean)
      .join(" → ");
  }

  if (spec.min !== undefined && spec.max !== undefined) {
    return formatRange(spec.min, spec.max, spec.baseUnit, unit);
  }

  return spec.displayNote ?? "Verify service manual";
}

export const BOLT_STATUS_ORDER: BoltStatus[] = [
  "in-bike",
  "on-box",
  "finger-tight",
  "torqued",
];

export function nextBoltStatus(current: BoltStatus): BoltStatus {
  const idx = BOLT_STATUS_ORDER.indexOf(current);
  return BOLT_STATUS_ORDER[(idx + 1) % BOLT_STATUS_ORDER.length];
}

export function getBoltStatusMeta(status: BoltStatus): {
  label: string;
  shortLabel: string;
  badgeClass: string;
  buttonClass: string;
  hexFill: string;
  hexStroke: string;
} {
  switch (status) {
    case "in-bike":
      return {
        label: "In Bike",
        shortLabel: "In Bike",
        badgeClass: "bg-slate-800 text-slate-200 border-slate-600",
        buttonClass: "bg-slate-700 hover:bg-slate-600 text-white border-slate-500",
        hexFill: "#94a3b8",
        hexStroke: "#e2e8f0",
      };
    case "on-box":
      return {
        label: "Out — On Pizza Box",
        shortLabel: "On Box",
        badgeClass: "bg-orange-500/20 text-orange-300 border-orange-500/60",
        buttonClass: "bg-orange-600 hover:bg-orange-500 text-white border-orange-400",
        hexFill: "#f97316",
        hexStroke: "#fed7aa",
      };
    case "finger-tight":
      return {
        label: "Finger Tight",
        shortLabel: "Finger Tight",
        badgeClass: "bg-sky-500/20 text-sky-300 border-sky-500/60",
        buttonClass: "bg-sky-600 hover:bg-sky-500 text-white border-sky-400",
        hexFill: "#38bdf8",
        hexStroke: "#e0f2fe",
      };
    case "torqued":
      return {
        label: "Torqued ✓",
        shortLabel: "Torqued ✓",
        badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/60",
        buttonClass: "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400",
        hexFill: "#22c55e",
        hexStroke: "#dcfce7",
      };
  }
}

export function getThreadlockerBadgeClass(type: ThreadlockerType): string {
  switch (type) {
    case "Blue 243":
      return "bg-blue-500/20 text-blue-300 border-blue-500/50";
    case "Red 262":
      return "bg-red-500/20 text-red-300 border-red-500/50";
    case "Pipe Sealant":
      return "bg-amber-500/20 text-amber-200 border-amber-500/50";
    case "Anti-Seize":
      return "bg-zinc-600/40 text-zinc-200 border-zinc-400/50";
    default:
      return "bg-slate-800/80 text-slate-400 border-slate-700";
  }
}
