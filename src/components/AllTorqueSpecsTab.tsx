import React, { useMemo, useState } from "react";
import type { DiyProject, ProjectCategory, TorqueUnit } from "../types/service";
import { formatTorqueSpec, getThreadlockerBadgeClass } from "../utils/torque";
import { SearchIcon } from "./Icons";

interface AllTorqueSpecsTabProps {
  projects: DiyProject[];
  torqueUnit: TorqueUnit;
  onJumpToBolt: (projectId: string, boltId: string) => void;
}

const CATEGORIES: Array<ProjectCategory | "All"> = [
  "All",
  "Engine & Power",
  "Exhaust & Tune",
  "Maintenance",
  "Controls & Chassis",
];

export const AllTorqueSpecsTab: React.FC<AllTorqueSpecsTabProps> = ({
  projects,
  torqueUnit,
  onJumpToBolt,
}) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ProjectCategory | "All">("All");

  const allRows = useMemo(() => {
    return projects.flatMap((project) =>
      project.plate.bolts.map((bolt) => ({
        project,
        bolt,
      }))
    );
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRows.filter(({ project, bolt }) => {
      if (category !== "All" && project.category !== category) return false;
      if (!q) return true;
      const haystack = `${project.title} ${project.category} ${bolt.label} ${bolt.group} ${bolt.socket} ${bolt.threadlocker} ${bolt.shankNote} ${bolt.warning ?? ""} ${bolt.torque.varianceWarning ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [allRows, query, category]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-garage-border bg-garage-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-white">
              Master M8 Torque Specs ({filtered.length} of {allRows.length} fasteners)
            </h2>
            <p className="text-xs sm:text-sm text-garage-muted mt-0.5">
              Values auto-convert to <strong className="text-orange-300">{torqueUnit}</strong>. Click{" "}
              <strong className="text-white">3D →</strong> to jump straight to that fastener on its interactive 3D Digital Pizza Box.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-garage-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bolt, torque, socket, Loctite, compensator, axle, derby, spark plug..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-garage-bg border border-garage-border text-sm text-white placeholder:text-garage-muted focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  category === cat
                    ? "bg-orange-500 text-black border-orange-400"
                    : "bg-garage-surface text-slate-300 border-garage-border hover:border-slate-500"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-garage-border bg-garage-card overflow-hidden print-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm print-table">
            <thead className="bg-garage-surface text-garage-muted uppercase text-[11px] border-b border-garage-border">
              <tr>
                <th className="px-3.5 py-3">Project</th>
                <th className="px-3.5 py-3">Fastener &amp; Group</th>
                <th className="px-3.5 py-3">Torque ({torqueUnit})</th>
                <th className="px-3 py-3">Socket / Tool</th>
                <th className="px-3 py-3">Locker</th>
                <th className="px-3.5 py-3">Notes / Variance</th>
                <th className="px-3 py-3 text-right no-print">3D Box</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garage-border">
              {filtered.map(({ project, bolt }) => (
                <tr key={`${project.id}-${bolt.id}`} className="hover:bg-garage-elevated/50">
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <div className="font-bold text-slate-200">
                      #{project.number} {project.shortTitle}
                    </div>
                    <div className="text-[11px] text-garage-muted">{project.category}</div>
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="font-bold text-white flex items-center gap-1.5 flex-wrap">
                      <span>{bolt.label}</span>
                      {bolt.oneTimeUse && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/40">
                          NEW
                        </span>
                      )}
                      {bolt.leftHandThread && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                          LH
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-garage-muted">
                      Order #{bolt.order} · {bolt.group}
                    </div>
                  </td>
                  <td className="px-3.5 py-3 font-mono font-extrabold text-orange-400">
                    {formatTorqueSpec(bolt.torque, torqueUnit)}
                  </td>
                  <td className="px-3 py-3 font-mono text-slate-200 whitespace-nowrap">
                    {bolt.socket}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded border text-xs font-bold ${getThreadlockerBadgeClass(
                        bolt.threadlocker
                      )}`}
                    >
                      {bolt.threadlocker}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-xs text-slate-300 max-w-xs">
                    <div>{bolt.shankNote}</div>
                    {(bolt.warning || bolt.torque.varianceWarning) && (
                      <div className="text-amber-300 mt-0.5">
                        {bolt.warning ?? bolt.torque.varianceWarning}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap no-print">
                    <button
                      type="button"
                      onClick={() => onJumpToBolt(project.id, bolt.id)}
                      className="px-3 py-1.5 rounded-lg bg-orange-500/15 hover:bg-orange-500 text-orange-300 hover:text-black border border-orange-500/40 font-bold text-xs transition"
                    >
                      3D →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
