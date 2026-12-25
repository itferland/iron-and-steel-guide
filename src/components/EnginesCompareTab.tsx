import React, { useMemo, useState } from "react";
import type { BikeModel, Displacement, EngineVariant } from "../types/service";

interface EnginesCompareTabProps {
  engines: EngineVariant[];
  bikes: BikeModel[];
  activeBike: BikeModel;
  onSelectBikeByEngine: (engineId: string) => void;
}

const DISPLACEMENTS: Array<Displacement | "All"> = ["All", 107, 114, 117, 121];

export const EnginesCompareTab: React.FC<EnginesCompareTabProps> = ({
  engines,
  bikes,
  activeBike,
  onSelectBikeByEngine,
}) => {
  const [dispFilter, setDispFilter] = useState<Displacement | "All">("All");

  const filtered = useMemo(() => {
    if (dispFilter === "All") return engines;
    return engines.filter((e) => e.displacement === dispFilter);
  }, [engines, dispFilter]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-garage-border bg-garage-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">
            All Milwaukee-Eight (M8) Engine Variants (2017–2026)
          </h2>
          <p className="text-xs sm:text-sm text-garage-muted mt-0.5">
            Compare displacement, bore × stroke, cooling, and primary width side-by-side.{" "}
            <strong className="text-orange-300">Click any row</strong> to switch your garage to a matching bike!
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {DISPLACEMENTS.map((d) => (
            <button
              key={String(d)}
              type="button"
              onClick={() => setDispFilter(d)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                dispFilter === d
                  ? "bg-orange-500 text-black border-orange-400"
                  : "bg-garage-surface text-slate-300 border-garage-border hover:border-slate-500"
              }`}
            >
              {d === "All" ? `All (${engines.length})` : `${d} ci`}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-garage-border bg-garage-card overflow-hidden print-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm print-table">
            <thead className="bg-garage-surface text-garage-muted uppercase text-[11px] border-b border-garage-border">
              <tr>
                <th className="px-4 py-3">Engine Variant</th>
                <th className="px-3 py-3">Disp / cc</th>
                <th className="px-3 py-3">Bore × Stroke</th>
                <th className="px-3 py-3">Years</th>
                <th className="px-3 py-3">Cooling</th>
                <th className="px-3 py-3">Primary</th>
                <th className="px-4 py-3">Example Models &amp; Key Differences</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garage-border">
              {filtered.map((eng) => {
                const isActive = activeBike.engineId === eng.id;
                const matchingBike = bikes.find((b) => b.engineId === eng.id);
                return (
                  <tr
                    key={eng.id}
                    onClick={() => onSelectBikeByEngine(eng.id)}
                    className={`cursor-pointer transition ${
                      isActive
                        ? "bg-orange-500/15 hover:bg-orange-500/20"
                        : "hover:bg-garage-elevated/70"
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white">{eng.shortName}</span>
                        {eng.vvt && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                            VVT
                          </span>
                        )}
                        {isActive && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-500 text-black">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-garage-muted mt-0.5">
                        {eng.chassisFamilies.join(" / ")} · CR {eng.compressionRatio}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-mono whitespace-nowrap">
                      <div className="font-extrabold text-orange-400">{eng.displacement} ci</div>
                      <div className="text-[11px] text-garage-muted">
                        {eng.cc.toLocaleString()} cc
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-mono text-slate-200 whitespace-nowrap">
                      {eng.boreIn} × {eng.strokeIn}
                    </td>
                    <td className="px-3 py-3.5 font-mono text-slate-300 whitespace-nowrap">
                      {eng.years}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold border ${
                          eng.cooling === "Oil-Cooled"
                            ? "bg-slate-800 text-slate-200 border-slate-600"
                            : "bg-sky-500/15 text-sky-300 border-sky-500/40"
                        }`}
                      >
                        {eng.cooling}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold border ${
                          eng.primaryWidth === "Wide"
                            ? "bg-amber-500/15 text-amber-300 border-amber-500/40"
                            : "bg-garage-bg text-slate-300 border-garage-border"
                        }`}
                      >
                        {eng.primaryWidth}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-xs font-semibold text-slate-100">
                        {eng.exampleModels}
                      </div>
                      <div className="text-[11px] text-garage-muted mt-0.5">
                        {eng.notes}
                      </div>
                      {matchingBike && !isActive && (
                        <div className="text-[11px] text-orange-400 font-semibold mt-1 no-print">
                          Click row to load {matchingBike.name} →
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
