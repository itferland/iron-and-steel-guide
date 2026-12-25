import { useMemo, useState } from "react";
import {
  BIKES,
  DEFAULT_BIKE_ID,
  DTCS,
  ENGINES,
  PROJECTS,
  getBikeById,
  getBulletinsForBike,
} from "./data";
import type { AppTab, TorqueUnit } from "./types/service";
import {
  loadSelectedBikeId,
  loadTorqueUnit,
  saveSelectedBikeId,
  saveTorqueUnit,
} from "./utils/storage";
import { BikeSelectorModal } from "./components/BikeSelectorModal";
import { ProjectWorkspace } from "./components/ProjectWorkspace";
import { FluidsAndPartsTab } from "./components/FluidsAndPartsTab";
import { EnginesCompareTab } from "./components/EnginesCompareTab";
import { AllTorqueSpecsTab } from "./components/AllTorqueSpecsTab";
import { DtcLookupTab } from "./components/DtcLookupTab";
import {
  AlertIcon,
  BikeIcon,
  CubeIcon,
  DropletIcon,
  EngineIcon,
  GaugeIcon,
  WrenchIcon,
} from "./components/Icons";

const TORQUE_UNITS: TorqueUnit[] = ["ft-lbs", "in-lbs", "N·m"];

const TABS: Array<{ id: AppTab; label: string; shortLabel: string }> = [
  { id: "projects", label: "Projects & 3D Box", shortLabel: "3D Box & Jobs" },
  { id: "fluids", label: "Fluids & Parts", shortLabel: "Fluids & Parts" },
  { id: "engines", label: "All M8 Engines", shortLabel: "M8 Engines" },
  { id: "torque", label: "All Torque Specs", shortLabel: "Torque Specs" },
  { id: "dtc", label: "DTC Read/Clear & Lookup", shortLabel: "DTC Lookup" },
];

export function App() {
  const [selectedBikeId, setSelectedBikeId] = useState<string>(() =>
    loadSelectedBikeId(DEFAULT_BIKE_ID)
  );
  const [torqueUnit, setTorqueUnit] = useState<TorqueUnit>(() => loadTorqueUnit());
  const [activeTab, setActiveTab] = useState<AppTab>("projects");
  const [bikeModalOpen, setBikeModalOpen] = useState(false);

  const [activeProjectId, setActiveProjectId] = useState<string>(PROJECTS[0].id);
  const [selectedBoltId, setSelectedBoltId] = useState<string | null>(
    PROJECTS[0].plate.bolts[0]?.id ?? null
  );
  const [jumpCounter, setJumpCounter] = useState(0);

  const activeBike = useMemo(() => getBikeById(selectedBikeId), [selectedBikeId]);
  const activeBulletins = useMemo(
    () => getBulletinsForBike(activeBike),
    [activeBike]
  );

  const handleSelectBike = (bikeId: string) => {
    setSelectedBikeId(bikeId);
    saveSelectedBikeId(bikeId);
  };

  const handleUnitChange = (unit: TorqueUnit) => {
    setTorqueUnit(unit);
    saveTorqueUnit(unit);
  };

  const handleSelectBikeByEngine = (engineId: string) => {
    const match = BIKES.find((b) => b.engineId === engineId);
    if (match) {
      handleSelectBike(match.id);
    }
  };

  const handleJumpToBolt = (projectId: string, boltId: string) => {
    setActiveProjectId(projectId);
    setSelectedBoltId(boltId);
    setActiveTab("projects");
    setJumpCounter((c) => c + 1);
  };

  const renderTabIcon = (id: AppTab) => {
    switch (id) {
      case "projects":
        return <CubeIcon className="w-4 h-4" />;
      case "fluids":
        return <DropletIcon className="w-4 h-4" />;
      case "engines":
        return <EngineIcon className="w-4 h-4" />;
      case "torque":
        return <GaugeIcon className="w-4 h-4" />;
      case "dtc":
        return <AlertIcon className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-garage-bg text-garage-ink">
      {/* Persistent Top Garage Header */}
      <header className="sticky top-0 z-40 border-b border-garage-border bg-garage-surface/95 backdrop-blur-md no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand + Active Bike Summary */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 text-black flex items-center justify-center shadow-md shrink-0">
              <WrenchIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white truncate">
                  Iron &amp; Steel Guide
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-orange-500/15 border border-orange-500/40 text-orange-300 font-mono text-[10px] font-bold">
                  M8 2017–2026
                </span>
              </div>
              <div className="text-[11px] sm:text-xs text-garage-muted truncate">
                <strong className="text-slate-200">{activeBike.name}</strong> ·{" "}
                {activeBike.cooling} · {activeBike.primaryWidth} Primary ·{" "}
                {activeBike.clutchType}
              </div>
            </div>
          </div>

          {/* Right Controls: Global Torque Unit Toggle + Bike Selector Modal Trigger */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Global Torque Unit Segmented Control */}
            <div
              className="inline-flex rounded-xl bg-garage-bg p-1 border border-garage-border"
              role="group"
              aria-label="Global torque unit selector"
            >
              {TORQUE_UNITS.map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => handleUnitChange(unit)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                    torqueUnit === unit
                      ? "bg-orange-500 text-black shadow"
                      : "text-garage-muted hover:text-white"
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>

            {/* Garage Bike Selector Button */}
            <button
              type="button"
              onClick={() => setBikeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-garage-elevated hover:bg-slate-700 border border-orange-500/50 text-white text-xs sm:text-sm font-bold transition shadow-sm"
            >
              <BikeIcon className="w-4 h-4 text-orange-400" />
              <span>Bike</span>
              <span className="hidden sm:inline font-mono text-orange-300">
                ({activeBike.displacement})
              </span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          className="max-w-7xl mx-auto px-3 sm:px-5 flex items-center gap-1 overflow-x-auto pb-2"
          aria-label="Primary sections"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition border ${
                  isActive
                    ? "bg-orange-500 text-black border-orange-400 shadow"
                    : "bg-transparent text-slate-300 border-transparent hover:bg-garage-elevated hover:text-white"
                }`}
              >
                {renderTabIcon(tab.id)}
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 py-5">
        {activeTab === "projects" && (
          <ProjectWorkspace
            projects={PROJECTS}
            bike={activeBike}
            torqueUnit={torqueUnit}
            activeProjectId={activeProjectId}
            selectedBoltId={selectedBoltId}
            jumpCounter={jumpCounter}
            onSelectProject={setActiveProjectId}
            onSelectBolt={setSelectedBoltId}
          />
        )}

        {activeTab === "fluids" && (
          <FluidsAndPartsTab
            bike={activeBike}
            bulletins={activeBulletins}
            onOpenBikeSelector={() => setBikeModalOpen(true)}
          />
        )}

        {activeTab === "engines" && (
          <EnginesCompareTab
            engines={ENGINES}
            bikes={BIKES}
            activeBike={activeBike}
            onSelectBikeByEngine={handleSelectBikeByEngine}
          />
        )}

        {activeTab === "torque" && (
          <AllTorqueSpecsTab
            projects={PROJECTS}
            torqueUnit={torqueUnit}
            onJumpToBolt={handleJumpToBolt}
          />
        )}

        {activeTab === "dtc" && (
          <DtcLookupTab dtcs={DTCS} activeBike={activeBike} />
        )}
      </main>

      {/* Safety Disclaimer Footer */}
      <footer className="border-t border-garage-border bg-garage-surface mt-8 py-4 px-4 text-xs text-garage-muted print-surface">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="leading-relaxed">
            <strong className="text-amber-300">Shop Safety Disclaimer:</strong> Torque specs,
            capacities, and procedures are garage references compiled for 2017–2026 Milwaukee-Eight
            motorcycles. Specs vary by model year, chassis, and aftermarket kits (e.g., axle torque
            splits, front vs. rear rotor bolts, TTY head bolts, Legend shock spacers).{" "}
            <strong className="text-slate-200">
              Always verify critical safety fasteners against the official Harley-Davidson Service
              Manual for your exact VIN and model year.
            </strong>{" "}
            Independent DIY reference — not affiliated with Harley-Davidson Motor Company.
          </p>
          <span className="font-mono text-[11px] shrink-0 text-slate-400">
            Offline PWA · LocalStorage Saved
          </span>
        </div>
      </footer>

      {/* Garage Bike Selector Modal */}
      <BikeSelectorModal
        isOpen={bikeModalOpen}
        bikes={BIKES}
        selectedBikeId={activeBike.id}
        onSelectBike={handleSelectBike}
        onClose={() => setBikeModalOpen(false)}
      />
    </div>
  );
}

export default App;
