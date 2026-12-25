import React from "react";
import type { BikeModel, ServiceBulletin } from "../types/service";
import { AlertIcon, DropletIcon, PrintIcon } from "./Icons";

interface FluidsAndPartsTabProps {
  bike: BikeModel;
  bulletins: ServiceBulletin[];
  onOpenBikeSelector: () => void;
}

export const FluidsAndPartsTab: React.FC<FluidsAndPartsTabProps> = ({
  bike,
  bulletins,
  onOpenBikeSelector,
}) => {
  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-xl border border-garage-border bg-garage-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 print-surface">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/40 font-mono text-xs font-bold">
              M8 {bike.displacement}
            </span>
            <span className="text-xs font-semibold text-sky-300">{bike.cooling}</span>
            <span className="text-xs text-garage-muted">·</span>
            <span className="text-xs font-semibold text-amber-300">
              {bike.primaryWidth} Primary
            </span>
            <span className="text-xs text-garage-muted">·</span>
            <span className="text-xs text-slate-300">{bike.clutchType} Clutch</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
            Fluids, Capacities &amp; Service Parts — {bike.name}
          </h2>
          <p className="text-xs sm:text-sm text-garage-muted mt-0.5">
            {bike.notes}
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={onOpenBikeSelector}
            className="px-3.5 py-2 rounded-xl bg-garage-elevated hover:bg-slate-700 text-xs sm:text-sm font-bold text-white border border-garage-border"
          >
            Switch Bike
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs sm:text-sm font-bold"
          >
            <PrintIcon className="w-4 h-4" /> Print Specs
          </button>
        </div>
      </div>

      {/* Applicable Service Bulletins */}
      {bulletins.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-garage-muted">
            Active Service Bulletins &amp; Model-Year Callouts for This Bike
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bulletins.map((b) => (
              <div
                key={b.id}
                className={`rounded-xl border p-4 print-surface print-break-inside-avoid ${
                  b.severity === "warning"
                    ? "bg-amber-950/35 border-amber-500/50"
                    : b.severity === "critical"
                    ? "bg-red-950/40 border-red-500/60"
                    : "bg-sky-950/30 border-sky-500/40"
                }`}
              >
                <div className="flex items-center gap-2">
                  <AlertIcon
                    className={`w-4 h-4 shrink-0 ${
                      b.severity === "warning"
                        ? "text-amber-400"
                        : b.severity === "critical"
                        ? "text-red-400"
                        : "text-sky-400"
                    }`}
                  />
                  <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-garage-bg border border-garage-border text-white">
                    {b.code}
                  </span>
                  <span className="text-xs text-garage-muted">{b.date}</span>
                </div>
                <h4 className="font-bold text-white text-sm mt-2">{b.title}</h4>
                <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                  {b.details}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fluid Capacity Cards */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-garage-muted flex items-center gap-1.5">
            <DropletIcon className="w-4 h-4 text-orange-400" />
            Fluid Capacities &amp; Recommended Lubricants
          </h3>
          <span className="text-[11px] text-amber-300 font-semibold">
            Wet refill ≠ Dry capacity — NEVER pour full dry spec on a routine drain!
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="rounded-xl border border-garage-border bg-garage-card p-4 print-surface">
            <div className="text-xs uppercase tracking-wider text-orange-400 font-bold">
              1. Engine Oil (Hole #1)
            </div>
            <div className="text-lg font-extrabold text-white font-mono mt-1">
              {bike.fluids.engineOilRefillQt}
            </div>
            <div className="text-xs text-garage-muted mt-1">
              Dry capacity: {bike.fluids.engineOilDryQt}
            </div>
            <div className="text-xs text-slate-200 mt-2 pt-2 border-t border-garage-border">
              {bike.fluids.engineOilSpec}
            </div>
          </div>

          <div className="rounded-xl border border-garage-border bg-garage-card p-4 print-surface">
            <div className="text-xs uppercase tracking-wider text-orange-400 font-bold">
              2. Transmission (Hole #2)
            </div>
            <div className="text-lg font-extrabold text-white font-mono mt-1">
              {bike.fluids.transmissionRefillOz}
            </div>
            <div className="text-xs text-garage-muted mt-1">
              Dry capacity: {bike.fluids.transmissionDryOz} · Dipstick: 25–75 in-lbs
            </div>
            <div className="text-xs text-slate-200 mt-2 pt-2 border-t border-garage-border">
              {bike.fluids.transmissionSpec}
            </div>
          </div>

          <div className="rounded-xl border border-garage-border bg-garage-card p-4 print-surface">
            <div className="text-xs uppercase tracking-wider text-orange-400 font-bold">
              3. Primary Chaincase ({bike.primaryWidth})
            </div>
            <div className="text-lg font-extrabold text-white font-mono mt-1">
              {bike.fluids.primaryRefillOz}
            </div>
            <div className="text-xs text-garage-muted mt-1">
              Dry capacity: {bike.fluids.primaryDryOz} · Check upright at bottom of spring
            </div>
            <div className="text-xs text-slate-200 mt-2 pt-2 border-t border-garage-border">
              {bike.fluids.primarySpec}
            </div>
          </div>

          <div className="rounded-xl border border-garage-border bg-garage-card p-4 print-surface">
            <div className="text-xs uppercase tracking-wider text-sky-400 font-bold">
              Coolant ({bike.cooling})
            </div>
            <div className="text-lg font-extrabold text-white font-mono mt-1">
              {bike.fluids.coolantQt ?? "N/A — Air/Oil-Cooled"}
            </div>
            <div className="text-xs text-slate-200 mt-2 pt-2 border-t border-garage-border">
              {bike.fluids.coolantSpec ?? "No liquid coolant system on this model."}
            </div>
          </div>

          <div className="rounded-xl border border-garage-border bg-garage-card p-4 print-surface">
            <div className="text-xs uppercase tracking-wider text-red-400 font-bold">
              Brakes &amp; Hydraulic Clutch
            </div>
            <div className="text-base font-extrabold text-white mt-1">
              {bike.fluids.brakeFluidSpec}
            </div>
            <div className="text-xs text-slate-200 mt-2 pt-2 border-t border-garage-border">
              {bike.fluids.hydraulicClutchFluid
                ? `Clutch: ${bike.fluids.hydraulicClutchFluid}`
                : "Clutch: Mechanical 2-piece cable (no hydraulic clutch fluid)."}
            </div>
          </div>

          <div className="rounded-xl border border-garage-border bg-garage-card p-4 print-surface">
            <div className="text-xs uppercase tracking-wider text-emerald-400 font-bold">
              Front Fork Oil
            </div>
            <div className="text-sm font-semibold text-white mt-1.5">
              {bike.fluids.forkOilNote}
            </div>
            <div className="text-xs text-garage-muted mt-2 pt-2 border-t border-garage-border">
              Measure oil level by mm air gap (fork collapsed, spring removed).
            </div>
          </div>
        </div>
      </div>

      {/* Service Parts & Chassis Quick Specs Table */}
      <div className="rounded-xl border border-garage-border bg-garage-card overflow-hidden print-surface print-break-inside-avoid">
        <div className="px-4 py-3 bg-garage-surface border-b border-garage-border">
          <h3 className="text-sm font-bold text-white">
            Consumable Service Parts &amp; Chassis Specs
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm print-table">
            <tbody className="divide-y divide-garage-border">
              <tr>
                <th className="px-4 py-2.5 text-garage-muted font-semibold w-52">
                  Oil Filter (Bulletin M1510)
                </th>
                <td className="px-4 py-2.5 font-mono font-bold text-orange-300">
                  {bike.parts.oilFilterBlack} (Black) / {bike.parts.oilFilterChrome} (Chrome)
                </td>
              </tr>
              <tr>
                <th className="px-4 py-2.5 text-garage-muted font-semibold">
                  Drain Plug O-Rings
                </th>
                <td className="px-4 py-2.5 font-mono text-white">
                  {bike.parts.drainPlugORing} · Torque all 3 plugs: 14–21 ft-lbs
                </td>
              </tr>
              <tr>
                <th className="px-4 py-2.5 text-garage-muted font-semibold">
                  Derby Cover Gasket
                </th>
                <td className="px-4 py-2.5 text-slate-200">{bike.parts.derbyGasketNote}</td>
              </tr>
              <tr>
                <th className="px-4 py-2.5 text-garage-muted font-semibold">
                  Spark Plugs ({bike.parts.sparkPlugCount} per engine!)
                </th>
                <td className="px-4 py-2.5 text-white">
                  <span className="font-mono font-bold">{bike.parts.sparkPlugRef}</span> · Gap:{" "}
                  <span className="font-mono">{bike.parts.sparkPlugGapIn}</span> · Cold torque: 89–133 in-lbs
                </td>
              </tr>
              <tr>
                <th className="px-4 py-2.5 text-garage-muted font-semibold">
                  Diagnostic Port &amp; Dash
                </th>
                <td className="px-4 py-2.5 text-slate-200">
                  <span className="font-semibold text-white">{bike.diagPort}</span> · {bike.dashSystem}
                </td>
              </tr>
              <tr>
                <th className="px-4 py-2.5 text-garage-muted font-semibold">
                  Rear Axle Spec Note
                </th>
                <td className="px-4 py-2.5 text-amber-300 font-medium">
                  {bike.parts.rearAxleTorqueNote}
                </td>
              </tr>
              <tr>
                <th className="px-4 py-2.5 text-garage-muted font-semibold">
                  Tire Sizes &amp; Cold PSI
                </th>
                <td className="px-4 py-2.5 text-slate-200">
                  Front: <span className="font-mono text-white">{bike.tireSizeFront}</span> · Rear:{" "}
                  <span className="font-mono text-white">{bike.tireSizeRear}</span> · Cold:{" "}
                  <span className="font-mono text-emerald-300 font-bold">{bike.tirePsiCold}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
