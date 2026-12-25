import React, { useMemo, useState } from "react";

export const MultimeterTestTable: React.FC = () => {
  const rows = [
    {
      test: "Resting Battery Voltage",
      meterMode: "DC Volts (20V)",
      condition: "Key OFF, >= 1 hr after ride or tender",
      spec: "12.5 – 13.2 V DC",
      action: "< 12.4V: Charge & retest · < 12.0V or < 9.6V cranking: Replace battery",
    },
    {
      test: "Charging System Output",
      meterMode: "DC Volts (20V)",
      condition: "Engine running @ 2,000–2,500 RPM, across battery posts",
      spec: "13.2 – 15.0 V DC",
      action: "< 13.2V: Test stator/reg · > 15.2V: SHUT DOWN — bad regulator!",
    },
    {
      test: "Stator AC Output (3-Phase)",
      meterMode: "AC Volts (200V)",
      condition: "Stator plug UNPLUGGED, measure all 3 pin pairs (1-2, 2-3, 1-3)",
      spec: "16 – 26 V AC per 1,000 RPM",
      action: "All 3 pairs must match closely (~32–52 VAC @ 2,000 RPM)",
    },
    {
      test: "Stator Winding Resistance",
      meterMode: "Ohms (Ω)",
      condition: "Engine OFF, stator plug UNPLUGGED, across all 3 pin pairs",
      spec: "0.1 – 0.5 Ω",
      action: "Open / high Ω = burned stator winding",
    },
    {
      test: "Stator Continuity to Ground",
      meterMode: "Ohms / Continuity",
      condition: "Engine OFF, each stator pin individually to bare engine ground",
      spec: "OL (Infinite / Open Loop)",
      action: "ANY reading or beep to ground = shorted stator (replace!)",
    },
  ];

  return (
    <div className="rounded-xl border border-amber-500/40 bg-garage-card overflow-hidden print-surface print-break-inside-avoid">
      <div className="px-4 py-3 bg-amber-500/10 border-b border-amber-500/30 flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-amber-300">
            M8 Charging &amp; Stator Multimeter Quick-Reference Table
          </h3>
          <p className="text-xs text-slate-300">
            Always torque battery terminals to 60–70 in-lbs (Bulletin M-1229) before condemning the stator or regulator.
          </p>
        </div>
        <span className="px-2.5 py-1 rounded bg-garage-bg border border-amber-500/40 font-mono text-xs text-amber-200 font-bold">
          M-1229: 60–70 in-lbs
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm print-table">
          <thead className="bg-garage-surface text-garage-muted uppercase text-[11px] border-b border-garage-border">
            <tr>
              <th className="px-3.5 py-2.5">Test</th>
              <th className="px-3.5 py-2.5">Meter Mode</th>
              <th className="px-3.5 py-2.5">Test Condition</th>
              <th className="px-3.5 py-2.5">Healthy Spec</th>
              <th className="px-3.5 py-2.5">Diagnosis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-garage-border">
            {rows.map((r) => (
              <tr key={r.test} className="hover:bg-garage-elevated/40">
                <td className="px-3.5 py-2.5 font-bold text-white">{r.test}</td>
                <td className="px-3.5 py-2.5 font-mono text-sky-300">{r.meterMode}</td>
                <td className="px-3.5 py-2.5 text-slate-300">{r.condition}</td>
                <td className="px-3.5 py-2.5 font-mono font-extrabold text-emerald-400 whitespace-nowrap">
                  {r.spec}
                </td>
                <td className="px-3.5 py-2.5 text-slate-300">{r.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const DotDateDecoder: React.FC = () => {
  const [dotInput, setDotInput] = useState("2421");

  const result = useMemo(() => {
    const cleaned = dotInput.replace(/\D/g, "").slice(0, 4);
    if (cleaned.length !== 4) {
      return { valid: false as const, message: "Enter 4 digits (WWYY), e.g., 2421 = Week 24 of 2021." };
    }
    const week = parseInt(cleaned.slice(0, 2), 10);
    const yy = parseInt(cleaned.slice(2, 4), 10);
    if (week < 1 || week > 53) {
      return { valid: false as const, message: "Week (first 2 digits) must be between 01 and 53." };
    }
    const year = 2000 + yy;
    const mfgDate = new Date(year, 0, 1 + (week - 1) * 7);
    const now = new Date();
    const ageMs = now.getTime() - mfgDate.getTime();
    const ageYears = ageMs / (1000 * 60 * 60 * 24 * 365.25);

    const monthName = mfgDate.toLocaleString("en-US", { month: "short" });

    let status: "good" | "caution" | "replace" | "future" = "good";
    let verdict = "Fresh / Good Rubber Age — inspect tread & sidewalls normally.";
    if (ageYears < -0.1) {
      status = "future";
      verdict = "Date is in the future — double-check the 4-digit oval DOT stamp on the sidewall.";
    } else if (ageYears >= 6) {
      status = "replace";
      verdict = "REPLACE TIRE RECOMMENDED (6+ years old) — rubber hardens & loses wet grip even with deep tread!";
    } else if (ageYears >= 5) {
      status = "caution";
      verdict = "CAUTION (5–6 years old) — inspect closely for dry rot/cracking and plan replacement soon.";
    }

    return {
      valid: true as const,
      week,
      year,
      monthName,
      ageYears: Math.max(0, Math.round(ageYears * 10) / 10),
      status,
      verdict,
    };
  }, [dotInput]);

  return (
    <div className="rounded-xl border border-sky-500/40 bg-garage-card p-4 space-y-3 print-surface print-break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-sky-300">
            Live 4-Digit Tire DOT Date Code Decoder (WWYY)
          </h3>
          <p className="text-xs text-slate-300">
            Find the 4-digit oval stamp at the end of the sidewall <code className="font-mono text-white">DOT ... [WWYY]</code> code.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <label htmlFor="dot-code-input" className="text-xs font-semibold text-garage-muted">
            DOT Code:
          </label>
          <input
            id="dot-code-input"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={dotInput}
            onChange={(e) => setDotInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="2421"
            className="w-28 px-3 py-2 rounded-lg bg-garage-bg border border-sky-500/50 text-center font-mono text-lg font-extrabold tracking-widest text-white focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {!result.valid ? (
        <div className="text-xs text-amber-300 bg-garage-bg border border-garage-border rounded-lg p-3">
          {result.message}
        </div>
      ) : (
        <div
          className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            result.status === "replace"
              ? "bg-red-950/50 border-red-500/60 text-red-100"
              : result.status === "caution"
              ? "bg-amber-950/40 border-amber-500/60 text-amber-100"
              : result.status === "future"
              ? "bg-slate-900 border-slate-600 text-slate-200"
              : "bg-emerald-950/40 border-emerald-500/50 text-emerald-100"
          }`}
        >
          <div className="space-y-0.5">
            <div className="text-sm font-bold">
              Manufactured: Week {String(result.week).padStart(2, "0")} of {result.year}{" "}
              <span className="font-normal opacity-85">(~{result.monthName} {result.year})</span>
            </div>
            <p className="text-xs opacity-95">{result.verdict}</p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <div className="text-[11px] uppercase tracking-wider opacity-75">Approx. Age</div>
            <div className="text-2xl font-extrabold font-mono">{result.ageYears} yrs</div>
          </div>
        </div>
      )}
    </div>
  );
};
