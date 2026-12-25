import React, { useMemo, useState, useEffect } from "react";
import type { BikeModel, ChassisFamily, Displacement } from "../types/service";
import { CloseIcon, SearchIcon, CheckIcon } from "./Icons";

interface BikeSelectorModalProps {
  isOpen: boolean;
  bikes: BikeModel[];
  selectedBikeId: string;
  onSelectBike: (bikeId: string) => void;
  onClose: () => void;
}

const DISPLACEMENTS: Array<Displacement | "All"> = ["All", 107, 114, 117, 121];
const FAMILIES: Array<ChassisFamily | "All"> = [
  "All",
  "Softail",
  "Touring",
  "CVO",
  "Trike",
];

export const BikeSelectorModal: React.FC<BikeSelectorModalProps> = ({
  isOpen,
  bikes,
  selectedBikeId,
  onSelectBike,
  onClose,
}) => {
  const [query, setQuery] = useState("");
  const [dispFilter, setDispFilter] = useState<Displacement | "All">("All");
  const [familyFilter, setFamilyFilter] = useState<ChassisFamily | "All">("All");

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const filteredBikes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bikes.filter((b) => {
      if (dispFilter !== "All" && b.displacement !== dispFilter) return false;
      if (familyFilter !== "All" && b.chassisFamily !== familyFilter) return false;
      if (!q) return true;
      const haystack = `${b.name} ${b.modelCode} ${b.yearRange} ${b.displacement} ${b.chassisFamily} ${b.cooling} ${b.primaryWidth} ${b.clutchType}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [bikes, query, dispFilter, familyFilter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Garage Bike Selector"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-garage-border bg-garage-surface shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-garage-border bg-garage-card">
          <div>
            <h2 className="text-lg font-extrabold text-white">
              Garage Bike Selector (2017–2026 M8)
            </h2>
            <p className="text-xs text-garage-muted">
              Select your exact displacement, chassis, cooling, and primary width — fluids, parts &amp; bulletins update automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-garage-elevated hover:bg-slate-700 text-slate-200 border border-garage-border"
            aria-label="Close selector"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-4 border-b border-garage-border space-y-3 bg-garage-bg/60">
          <div className="relative">
            <SearchIcon className="w-4 h-4 text-garage-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search model, code (FLHR, FXLRS, FLTRXSE), year, Twin-Cooled, Wide..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-garage-card border border-garage-border text-sm text-white placeholder:text-garage-muted focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-garage-muted mr-1">
                Engine:
              </span>
              {DISPLACEMENTS.map((d) => (
                <button
                  key={String(d)}
                  type="button"
                  onClick={() => setDispFilter(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    dispFilter === d
                      ? "bg-orange-500 text-black border-orange-400"
                      : "bg-garage-card text-slate-300 border-garage-border hover:border-slate-500"
                  }`}
                >
                  {d === "All" ? "All M8" : `${d} ci`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-garage-muted mr-1">
                Chassis:
              </span>
              {FAMILIES.map((fam) => (
                <button
                  key={fam}
                  type="button"
                  onClick={() => setFamilyFilter(fam)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    familyFilter === fam
                      ? "bg-orange-500 text-black border-orange-400"
                      : "bg-garage-card text-slate-300 border-garage-border hover:border-slate-500"
                  }`}
                >
                  {fam}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bike List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredBikes.length === 0 ? (
            <div className="text-center py-10 text-sm text-garage-muted">
              No Milwaukee-Eight models match those filters. Try resetting search or chassis filter.
            </div>
          ) : (
            filteredBikes.map((bike) => {
              const isSelected = bike.id === selectedBikeId;
              return (
                <button
                  key={bike.id}
                  type="button"
                  onClick={() => {
                    onSelectBike(bike.id);
                    onClose();
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-orange-500/15 border-orange-400 ring-1 ring-orange-400/50"
                      : "bg-garage-card hover:bg-garage-elevated border-garage-border"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/40 font-mono text-xs font-bold">
                        M8 {bike.displacement}
                      </span>
                      <span className="font-bold text-white text-sm sm:text-base">
                        {bike.name}
                      </span>
                      <span className="font-mono text-xs text-garage-muted">
                        ({bike.modelCode})
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-garage-bg border border-garage-border text-slate-300">
                        {bike.chassisFamily}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-garage-bg border border-garage-border text-sky-300">
                        {bike.cooling}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-garage-bg border border-garage-border text-slate-300">
                        {bike.primaryWidth} Primary ({bike.fluids.primaryRefillOz.split(" ")[0]} oz)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-garage-bg border border-garage-border text-amber-300">
                        {bike.clutchType} Clutch
                      </span>
                      <span className="px-2 py-0.5 rounded bg-garage-bg border border-garage-border text-slate-400">
                        {bike.diagPort}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 text-black font-bold text-xs">
                        <CheckIcon className="w-3.5 h-3.5" /> Active Bike
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-lg bg-garage-surface border border-garage-border text-xs font-semibold text-slate-200">
                        Select
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
