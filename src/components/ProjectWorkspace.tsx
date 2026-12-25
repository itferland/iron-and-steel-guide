import React, { useMemo, useState, useEffect, useRef } from "react";
import type {
  BikeModel,
  BoltStatus,
  DiyProject,
  ProjectCategory,
  ProjectPartItem,
  ProjectProgressState,
  TorqueUnit,
} from "../types/service";
import { getAssemblyForProject } from "../data";
import { loadProjectProgress, saveProjectProgress } from "../utils/storage";
import { nextBoltStatus } from "../utils/torque";
import { DigitalPizzaBox3D } from "./DigitalPizzaBox3D";
import { DotDateDecoder, MultimeterTestTable } from "./SpecialWidgets";
import { AlertIcon, CheckIcon, SearchIcon } from "./Icons";

interface ProjectWorkspaceProps {
  projects: DiyProject[];
  bike: BikeModel;
  torqueUnit: TorqueUnit;
  activeProjectId: string;
  selectedBoltId: string | null;
  jumpCounter: number;
  onSelectProject: (projectId: string) => void;
  onSelectBolt: (boltId: string) => void;
}

const CATEGORIES: Array<ProjectCategory | "All"> = [
  "All",
  "Engine & Power",
  "Exhaust & Tune",
  "Maintenance",
  "Controls & Chassis",
];

function resolveBikeAwareSpec(part: ProjectPartItem, bike: BikeModel): string {
  switch (part.bikeAwareKey) {
    case "oilFilter":
      return `M1510 Filter: ${bike.parts.oilFilterBlack} (Black) / ${bike.parts.oilFilterChrome} (Chrome) · Engine Oil: ${bike.fluids.engineOilRefillQt}`;
    case "engineOil":
      return `${bike.fluids.engineOilRefillQt} (${bike.fluids.engineOilSpec})`;
    case "transmissionOil":
      return `${bike.fluids.transmissionRefillOz} wet / ${bike.fluids.transmissionDryOz} dry (${bike.fluids.transmissionSpec})`;
    case "primaryOil":
      return `${bike.fluids.primaryRefillOz} — ${bike.primaryWidth} Primary (${bike.fluids.primarySpec})`;
    case "coolant":
      return bike.fluids.coolantQt
        ? `${bike.fluids.coolantQt} — ${bike.fluids.coolantSpec}`
        : `N/A — Your ${bike.name} is ${bike.cooling}`;
    case "sparkPlugs":
      return `${bike.parts.sparkPlugCount}× ${bike.parts.sparkPlugRef} · Gap ${bike.parts.sparkPlugGapIn}`;
    case "drainORings":
      return `${bike.parts.drainPlugORing} · ${bike.parts.derbyGasketNote}`;
    case "brakeFluid":
      return bike.fluids.brakeFluidSpec;
    case "hydraulicClutch":
      return (
        bike.fluids.hydraulicClutchFluid ??
        "N/A — Your selected bike uses a mechanical cable clutch."
      );
    default:
      return part.specOrPart;
  }
}

export const ProjectWorkspace: React.FC<ProjectWorkspaceProps> = ({
  projects,
  bike,
  torqueUnit,
  activeProjectId,
  selectedBoltId,
  jumpCounter,
  onSelectProject,
  onSelectBolt,
}) => {
  const [category, setCategory] = useState<ProjectCategory | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const pizzaBoxRef = useRef<HTMLDivElement | null>(null);

  const activeProject: DiyProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const [progress, setProgress] = useState<ProjectProgressState>(() =>
    loadProjectProgress(bike.id, activeProject.id)
  );

  // Reload per-bike + per-project persisted progress when bike or project changes
  useEffect(() => {
    setProgress(loadProjectProgress(bike.id, activeProject.id));
  }, [bike.id, activeProject.id]);

  // Smooth scroll to 3D Digital Pizza Box when jumped from Master Torque table
  useEffect(() => {
    if (jumpCounter > 0 && pizzaBoxRef.current) {
      pizzaBoxRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [jumpCounter]);

  const updateProgress = (updater: (prev: ProjectProgressState) => ProjectProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProjectProgress(bike.id, activeProject.id, next);
      return next;
    });
  };

  const handleCycleBolt = (boltId: string) => {
    updateProgress((prev) => {
      const cur: BoltStatus = prev.bolts[boltId] ?? "in-bike";
      return {
        ...prev,
        bolts: {
          ...prev.bolts,
          [boltId]: nextBoltStatus(cur),
        },
      };
    });
  };

  const handlePullAllOut = () => {
    updateProgress((prev) => {
      const nextBolts: Record<string, BoltStatus> = { ...prev.bolts };
      for (const b of activeProject.plate.bolts) {
        nextBolts[b.id] = "on-box";
      }
      return { ...prev, bolts: nextBolts };
    });
  };

  const handleResetBolts = () => {
    updateProgress((prev) => ({ ...prev, bolts: {} }));
  };

  const toggleTool = (idx: number) => {
    const key = `t-${idx}`;
    updateProgress((prev) => ({
      ...prev,
      tools: { ...prev.tools, [key]: !prev.tools[key] },
    }));
  };

  const toggleStep = (idx: number) => {
    const key = `s-${idx}`;
    updateProgress((prev) => ({
      ...prev,
      steps: { ...prev.steps, [key]: !prev.steps[key] },
    }));
  };

  const resetChecklists = () => {
    updateProgress((prev) => ({ ...prev, tools: {}, steps: {} }));
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      const hay = `${p.number} ${p.title} ${p.category} ${p.summary} ${p.tips.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [projects, category, searchQuery]);

  // Dynamic bike-aware banner computation
  const resolvedBanner = useMemo(() => {
    const b = activeProject.banner;
    if (!b) return null;

    if (b.dynamicRule === "coolant-check") {
      if (bike.cooling === "Oil-Cooled") {
        return {
          severity: "warning" as const,
          title: `Heads Up: Your ${bike.name} is Oil-Cooled (No Liquid Coolant)`,
          body: `Your currently selected bike uses air/oil cooling and does NOT have a liquid coolant pump or radiators. Switch to a Twin-Cooled ('17–'24) or Liquid-Cooled Heads ('23–'26) bike in the Garage Selector if servicing a liquid-cooled M8.`,
        };
      }
      return {
        severity: "info" as const,
        title: `Liquid-Cooled Confirmed: ${bike.name} (${bike.cooling})`,
        body: `Capacity: ${bike.fluids.coolantQt ?? "0.8 qt"} H-D Genuine Extended Life 50/50 Coolant. Use built-in bleed mode (Ign ON + RUN ON + hold >50% throttle 3 sec) and protect fragile plastic pump hose barbs!`,
      };
    }

    if (b.dynamicRule === "clutch-hydraulic-check") {
      if (bike.clutchType === "Hydraulic") {
        return {
          severity: "critical" as const,
          title: `HYDRAULIC CLUTCH on Your ${bike.name} — No Cable Adjustment!`,
          body: `2017–2020 Touring, CVO & Trike models use a self-adjusting DOT 4 hydraulic clutch with NO mechanical pushrod or cable freeplay adjustment. Flush fresh DOT 4 brake fluid every 2 years instead.`,
        };
      }
      return {
        severity: "info" as const,
        title: `Mechanical 2-Piece Cable Clutch Confirmed (${bike.name})`,
        body: `Always adjust clutch pushrod COLD (~1/2 turn back from light seat), use the red mid-cable locking clip to collapse & auto-tension cable slack, and verify 1/16"–1/8" (nickel) lever freeplay.`,
      };
    }

    if (b.dynamicRule === "trike-fallaway-check") {
      if (bike.chassisFamily === "Trike") {
        return {
          severity: "critical" as const,
          title: `2-WHEEL ONLY — Do NOT Perform Fall-Away on Your ${bike.name} Trike!`,
          body: `Harley-Davidson Trikes (Tri Glide / Freewheeler / Road Glide 3) are equipped with a hydraulic steering damper and follow a separate Trike steering-head torque/inspection procedure.`,
        };
      }
      return {
        severity: "info" as const,
        title: `2-Wheel Fall-Away Applicable (${bike.name})`,
        body: `Level frame rails front-to-rear & side-to-side, hang wheels freely, disconnect mechanical clutch cable if dragging (hydraulic stays connected), torque upper stem pinch screw 22–26 ft-lbs, and inspect for brinelled race notch.`,
      };
    }

    if (b.dynamicRule === "rear-shock-family") {
      if (bike.chassisFamily === "Softail") {
        return {
          severity: "warning" as const,
          title: `Softail Mono-Shock Active (${bike.name})`,
          body: `Your Softail uses a single under-seat mono-shock: Upper mount 80–90 ft-lbs · Lower mount 70–75 ft-lbs · Lower preload clamp 12–15 ft-lbs. Target 25–30% rider sag!`,
        };
      }
      return {
        severity: "warning" as const,
        title: `Touring/CVO Dual Shocks Active (${bike.name}) — Watch Aftermarket Legend 50 ft-lb Cap!`,
        body: `OEM Touring dual shock bolts torque to 63–70 ft-lbs — HOWEVER, aftermarket Legend Revo/Revo-A shocks with aluminum spacers have a strict 50 ft-lb MAX cap so you don't crush the spacer. Target 25–30% rider sag.`,
      };
    }

    return b;
  }, [activeProject.banner, bike]);

  const checkedToolsCount = activeProject.tools.filter(
    (_, idx) => Boolean(progress.tools[`t-${idx}`])
  ).length;
  const checkedStepsCount = activeProject.steps.filter(
    (_, idx) => Boolean(progress.steps[`s-${idx}`])
  ).length;

  return (
    <div className="space-y-5">
      {/* Category Filter Pills + Search + 22-Project Picker */}
      <div className="rounded-xl border border-garage-border bg-garage-card p-3.5 sm:p-4 space-y-3 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                  category === cat
                    ? "bg-orange-500 text-black border-orange-400"
                    : "bg-garage-surface text-slate-300 border-garage-border hover:border-slate-500"
                }`}
              >
                {cat === "All" ? `All Projects (${projects.length})` : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <SearchIcon className="w-4 h-4 text-garage-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter 22 DIY projects..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-garage-bg border border-garage-border text-xs sm:text-sm text-white placeholder:text-garage-muted focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        {/* Horizontal/Grid Project Selector Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2 max-h-52 overflow-y-auto pr-1">
          {filteredProjects.map((proj) => {
            const isActive = proj.id === activeProject.id;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  onSelectProject(proj.id);
                  if (proj.plate.bolts[0]) {
                    onSelectBolt(proj.plate.bolts[0].id);
                  }
                }}
                className={`text-left px-3 py-2 rounded-lg border transition min-h-[54px] flex flex-col justify-between ${
                  isActive
                    ? "bg-orange-500/20 border-orange-400 ring-1 ring-orange-400/50 text-white"
                    : "bg-garage-surface hover:bg-garage-elevated border-garage-border text-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[11px] font-extrabold text-orange-400">
                    #{String(proj.number).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-garage-muted truncate">
                    {proj.estTime}
                  </span>
                </div>
                <div className="text-xs font-bold leading-tight mt-0.5 line-clamp-2">
                  {proj.shortTitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Print-Only Active Bike & Job Header */}
      <div className="print-only border-b-2 border-black pb-2 mb-3">
        <div className="text-xs uppercase font-bold tracking-wider">
          Iron &amp; Steel Guide — Milwaukee-Eight Garage Shop Sheet
        </div>
        <h1 className="text-xl font-extrabold mt-0.5">
          #{activeProject.number} {activeProject.title}
        </h1>
        <div className="text-xs mt-1">
          <strong>Bike:</strong> {bike.name} ({bike.modelCode}, M8 {bike.displacement}, {bike.cooling},{" "}
          {bike.primaryWidth} Primary, {bike.clutchType} Clutch) · <strong>Unit:</strong> {torqueUnit}
        </div>
      </div>

      {/* Active Project Header Card */}
      <div className="rounded-xl border border-garage-border bg-garage-card p-4 sm:p-5 print-surface">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded bg-orange-500 text-black font-mono text-xs font-extrabold">
                JOB #{activeProject.number}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-garage-bg border border-garage-border text-xs font-semibold text-slate-300">
                {activeProject.category}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-garage-bg border border-garage-border text-xs font-semibold text-amber-300">
                {activeProject.difficulty} · {activeProject.estTime}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              {activeProject.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-4xl">
              {activeProject.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Critical / Warning / Dynamic Bike-Aware Banner */}
      {resolvedBanner && (
        <div
          className={`rounded-xl border-2 p-4 flex items-start gap-3 print-surface print-break-inside-avoid ${
            resolvedBanner.severity === "critical"
              ? "bg-red-950/70 border-red-500 text-red-50 shadow-lg shadow-red-950/40"
              : resolvedBanner.severity === "warning"
              ? "bg-amber-950/45 border-amber-500/70 text-amber-50"
              : "bg-sky-950/40 border-sky-500/60 text-sky-50"
          }`}
        >
          <AlertIcon
            className={`w-6 h-6 shrink-0 mt-0.5 ${
              resolvedBanner.severity === "critical"
                ? "text-red-400"
                : resolvedBanner.severity === "warning"
                ? "text-amber-400"
                : "text-sky-400"
            }`}
          />
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-extrabold">{resolvedBanner.title}</h3>
            <p className="text-xs sm:text-sm leading-relaxed opacity-95">
              {resolvedBanner.body}
            </p>
          </div>
        </div>
      )}

      {/* Interactive 3D Digital Pizza Box & 3D Parts Assembly */}
      <div ref={pizzaBoxRef} className="scroll-mt-24">
        <DigitalPizzaBox3D
          plate={activeProject.plate}
          assembly={getAssemblyForProject(activeProject.id)}
          boltStatuses={progress.bolts}
          selectedBoltId={selectedBoltId}
          jumpCounter={jumpCounter}
          torqueUnit={torqueUnit}
          onSelectBolt={onSelectBolt}
          onCycleBoltStatus={handleCycleBolt}
          onPullAllOut={handlePullAllOut}
          onResetBolts={handleResetBolts}
          onPrintSheet={() => window.print()}
        />
      </div>

      {/* Special Embedded Garage Widgets (Multimeter Table / Live DOT Decoder) */}
      {activeProject.specialWidget === "multimeter-table" && <MultimeterTestTable />}
      {activeProject.specialWidget === "dot-decoder" && <DotDateDecoder />}

      {/* Tools Needed + Bike-Aware Fluids/Parts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Checkable Tools Needed */}
        <div className="rounded-xl border border-garage-border bg-garage-card p-4 sm:p-5 print-surface print-break-inside-avoid">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              Tools Needed
            </h3>
            <span className="text-xs font-mono text-emerald-400 font-semibold no-print">
              {checkedToolsCount}/{activeProject.tools.length} ready
            </span>
          </div>
          <ul className="space-y-2">
            {activeProject.tools.map((tool, idx) => {
              const checked = Boolean(progress.tools[`t-${idx}`]);
              return (
                <li key={tool}>
                  <button
                    type="button"
                    onClick={() => toggleTool(idx)}
                    className={`w-full text-left flex items-start gap-3 p-2.5 rounded-lg border transition ${
                      checked
                        ? "bg-emerald-950/30 border-emerald-500/40 text-slate-400 line-through"
                        : "bg-garage-surface hover:bg-garage-elevated border-garage-border text-slate-200"
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                        checked
                          ? "bg-emerald-500 border-emerald-400 text-black"
                          : "bg-garage-bg border-slate-500"
                      }`}
                    >
                      {checked && <CheckIcon className="w-3.5 h-3.5" />}
                    </span>
                    <span className="text-xs sm:text-sm leading-snug">{tool}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Bike-Aware Fluids, Gaskets & Parts */}
        <div className="rounded-xl border border-garage-border bg-garage-card p-4 sm:p-5 print-surface print-break-inside-avoid">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              Fluids, Gaskets &amp; Parts ({bike.modelCode})
            </h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-orange-500/15 text-orange-300 border border-orange-500/30">
              Bike-Aware
            </span>
          </div>
          <ul className="space-y-2.5">
            {activeProject.parts.map((part) => (
              <li
                key={part.name}
                className="p-3 rounded-lg bg-garage-surface border border-garage-border print-surface"
              >
                <div className="text-xs sm:text-sm font-bold text-white">{part.name}</div>
                <div className="text-xs font-mono text-orange-300 mt-0.5">
                  {resolveBikeAwareSpec(part, bike)}
                </div>
                {part.note && (
                  <div className="text-[11px] text-garage-muted mt-0.5">{part.note}</div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Tips & Watch-Outs */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 sm:p-5 print-surface print-break-inside-avoid">
        <h3 className="text-sm sm:text-base font-extrabold text-amber-300 mb-2.5">
          Garage Tips &amp; Watch-Outs
        </h3>
        <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
          {activeProject.tips.map((tip) => (
            <li key={tip} className="flex items-start gap-2.5">
              <span className="text-amber-400 font-extrabold mt-0.5">▸</span>
              <span className="leading-relaxed">{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Checkable Step-by-Step Procedure */}
      <div className="rounded-xl border border-garage-border bg-garage-card p-4 sm:p-5 print-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              Step-by-Step Procedure
            </h3>
            <p className="text-xs text-garage-muted no-print">
              Tap any step to check it off — saved automatically for {bike.name}.
            </p>
          </div>
          <div className="flex items-center gap-2 no-print">
            <span className="text-xs font-mono font-bold text-emerald-400">
              {checkedStepsCount} / {activeProject.steps.length} complete
            </span>
            {(checkedStepsCount > 0 || checkedToolsCount > 0) && (
              <button
                type="button"
                onClick={resetChecklists}
                className="px-2.5 py-1 rounded-lg bg-garage-elevated hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-garage-border"
              >
                Reset Checks
              </button>
            )}
          </div>
        </div>

        <ol className="space-y-2">
          {activeProject.steps.map((step, idx) => {
            const done = Boolean(progress.steps[`s-${idx}`]);
            return (
              <li key={step} className="print-break-inside-avoid">
                <button
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition ${
                    done
                      ? "bg-emerald-950/30 border-emerald-500/40 text-slate-400 line-through"
                      : "bg-garage-surface hover:bg-garage-elevated border-garage-border text-slate-100"
                  }`}
                >
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-md flex items-center justify-center font-mono text-xs font-extrabold border shrink-0 ${
                      done
                        ? "bg-emerald-500 border-emerald-400 text-black"
                        : "bg-garage-bg border-slate-500 text-orange-400"
                    }`}
                  >
                    {done ? <CheckIcon className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed">{step}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};
