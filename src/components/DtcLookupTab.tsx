import React, { useMemo, useState } from "react";
import type { BikeModel, DtcEntry } from "../types/service";
import { SearchIcon } from "./Icons";

interface DtcLookupTabProps {
  dtcs: DtcEntry[];
  activeBike: BikeModel;
}

const MODULES: Array<DtcEntry["module"] | "All"> = [
  "All",
  "ECM",
  "BCM",
  "ABS",
  "SPDO",
  "RAD",
];

export const DtcLookupTab: React.FC<DtcLookupTabProps> = ({ dtcs, activeBike }) => {
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState<DtcEntry["module"] | "All">("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dtcs.filter((d) => {
      if (moduleFilter !== "All" && d.module !== moduleFilter) return false;
      if (!q) return true;
      const hay = `${d.code} ${d.module} ${d.title} ${d.likelyCauses.join(" ")} ${d.quickChecks.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [dtcs, query, moduleFilter]);

  const isSkyline = activeBike.dashSystem.includes("Skyline");

  return (
    <div className="space-y-5">
      {/* Dash Read/Clear Instructions — BOTH platforms side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Classic CAN-bus / Softail */}
        <div
          className={`rounded-xl border p-4 sm:p-5 print-surface ${
            !isSkyline
              ? "bg-orange-500/10 border-orange-500/50"
              : "bg-garage-card border-garage-border"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              2017–2023 Touring/Trike &amp; 2018+ Softail (CAN-Bus Dash)
            </h2>
            {!isSkyline && (
              <span className="px-2 py-0.5 rounded bg-orange-500 text-black text-[11px] font-extrabold shrink-0">
                YOUR BIKE
              </span>
            )}
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
            <li>
              Turn handlebar <strong>RUN / OFF</strong> switch to <strong>RUN</strong> (engine OFF).
            </li>
            <li>
              Press &amp; HOLD the left-hand <strong>TRIP</strong> button, then turn{" "}
              <strong>Ignition ON</strong>. Release TRIP when{" "}
              <code className="px-1.5 py-0.5 rounded bg-garage-bg font-mono text-orange-300">
                DIAG
              </code>{" "}
              appears on the odometer.
            </li>
            <li>
              Tap <strong>TRIP</strong> to cycle through modules:{" "}
              <code className="font-mono text-sky-300">ECM → BCM → SPDO → ABS → RAD</code>.
              (Each shows <code className="font-mono text-amber-300">Y</code> if codes exist, or{" "}
              <code className="font-mono text-emerald-300">N</code> for none.)
            </li>
            <li>
              Hold <strong>TRIP</strong> (5 sec) on any <code className="font-mono">Y</code> module
              to display the DTC code(s). Tap TRIP to view additional codes and module Part Number (
              <code className="font-mono">PN</code>).
            </li>
            <li>
              <strong>To CLEAR:</strong> While viewing a code, press &amp; HOLD{" "}
              <strong>TRIP</strong> (5 sec) until{" "}
              <code className="px-1.5 py-0.5 rounded bg-garage-bg font-mono text-emerald-300">
                CLR
              </code>{" "}
              appears. Cycle Ignition OFF to exit DIAG mode.
            </li>
          </ol>
        </div>

        {/* 2024+ Touring & 2023.5+ CVO Skyline OS */}
        <div
          className={`rounded-xl border p-4 sm:p-5 print-surface ${
            isSkyline
              ? "bg-orange-500/10 border-orange-500/50"
              : "bg-garage-card border-garage-border"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              2024+ Touring &amp; 2023.5+ CVO (Skyline OS 12.3&quot; TFT)
            </h2>
            {isSkyline && (
              <span className="px-2 py-0.5 rounded bg-orange-500 text-black text-[11px] font-extrabold shrink-0">
                YOUR BIKE
              </span>
            )}
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
            <p>
              Models equipped with the <strong>12.3&quot; Skyline OS TFT</strong> display do{" "}
              <strong>NOT</strong> have the legacy odometer{" "}
              <code className="font-mono text-amber-300">TRIP → DIAG</code> menu.
            </p>
            <ul className="list-disc list-inside space-y-1.5">
              <li>
                Read and clear DTCs via a <strong>Red 6-Pin Euro-5 OBD-II adapter</strong>{" "}
                connected to a compatible diagnostic scan tool, aftermarket flash tuner (e.g., Power
                Vision 4 / TechnoResearch / OBDLink), or H-D Digital Technician II.
              </li>
              <li>
                Active system alerts &amp; warning telltales also appear in the{" "}
                <strong>Skyline OS Settings / Vehicle Info</strong> alerts screen on the TFT.
              </li>
              <li>
                Diagnostic Port on your selected bike:{" "}
                <strong className="text-orange-300">{activeBike.diagPort}</strong>.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Current vs Historic vs Pending */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 print-surface">
          <div className="text-xs font-extrabold uppercase tracking-wider text-red-300">
            Current (Active)
          </div>
          <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
            The fault is happening <strong>right now</strong>. Check-engine light (MIL) is usually
            lit. Clearing a Current code will immediately return until the underlying wiring, sensor,
            or air/fuel leak is fixed.
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 print-surface">
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Historic (Stored)
          </div>
          <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
            The fault occurred earlier (e.g., low battery crank or unplugged connector during work)
            and has since passed self-test. Safe to clear via{" "}
            <code className="font-mono">CLR</code> — or it auto-clears after ~50 clean key cycles.
          </p>
        </div>
        <div className="rounded-xl border border-sky-500/40 bg-sky-950/25 p-4 print-surface">
          <div className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
            Pending (1-Trip)
          </div>
          <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
            The ECM detected an anomaly on one drive cycle and is monitoring for a second consecutive
            occurrence before promoting it to <strong>Current</strong> and illuminating the MIL.
          </p>
        </div>
      </div>

      {/* Searchable M8 DTC Database */}
      <div className="rounded-xl border border-garage-border bg-garage-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-garage-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search DTC code (P0131, P1510, B2262, C1021) or symptom (O2, limp, brake, LED, ABS)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-garage-bg border border-garage-border text-sm text-white placeholder:text-garage-muted focus:outline-none focus:border-orange-500"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {MODULES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModuleFilter(m)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  moduleFilter === m
                    ? "bg-orange-500 text-black border-orange-400"
                    : "bg-garage-surface text-slate-300 border-garage-border hover:border-slate-500"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-garage-muted">
          Showing <strong className="text-white">{filtered.length}</strong> of {dtcs.length} common
          M8 diagnostic trouble codes
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((dtc) => (
            <div
              key={dtc.code}
              className="rounded-xl border border-garage-border bg-garage-surface p-4 space-y-2.5 print-surface print-break-inside-avoid"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/40 font-mono text-sm font-extrabold">
                    {dtc.code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-garage-bg border border-garage-border font-mono text-[11px] font-bold text-sky-300">
                    {dtc.module}
                  </span>
                </div>
              </div>
              <h4 className="font-bold text-white text-sm">{dtc.title}</h4>
              <div className="text-xs space-y-1">
                <div className="text-amber-300 font-bold uppercase tracking-wider text-[10px]">
                  Likely Causes
                </div>
                <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                  {dtc.likelyCauses.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="text-xs space-y-1 pt-1.5 border-t border-garage-border">
                <div className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                  Quick Garage Checks
                </div>
                <ul className="list-disc list-inside text-slate-200 space-y-0.5">
                  {dtc.quickChecks.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
