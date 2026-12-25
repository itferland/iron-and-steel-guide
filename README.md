# Iron & Steel Guide — M8 Harley-Davidson DIY Service Hub & 3D Digital Pizza Box

A lean, fast, offline-friendly, garage-ready DIY service hub built for **all 2017–2026 Harley-Davidson Milwaukee-Eight (M8) motorcycles** (107 / 114 / 117 / 121 across Softail, Touring, CVO, and Trike platforms).

## Product Vision: The "Digital Pizza Box"

Born out of doing cam and pushrod upgrades on an M8 107 and poking fasteners into a greasy cardboard pizza box to keep track of locations, shank lengths, threadlocker, torque values, and torque order.

- **Interactive 3D Digital Pizza Box (HTML5 Canvas)**: Drag-to-orbit 3D machined plates and **Flat Pizza Box** top-down view for all 22 DIY projects. Tap any bolt on the plate or in the synced Torque-Order Organizer Tray to cycle status (`In Bike` → `Out — On Pizza Box` [bolt visually floats out of plate] → `Finger Tight` → `Torqued ✓`), auto-step torque order (`▶ Torque Seq`), pull all bolts out, or print black-on-white shop sheets.
- **Garage Bike Selector & Dynamic Bulletins**: Filter by displacement (`107 / 114 / 117 / 121`) and chassis (`Softail / Touring / CVO / Trike`). Tracks cooling type (`Oil-Cooled`, `Twin-Cooled`, `Liquid-Cooled Heads`), primary width (`Standard` vs `Wide`), clutch type (`Hydraulic` vs `Cable`), and diagnostic port (`Gray 6-Pin` vs `Red Euro-5 6-Pin`). Dynamically surfaces service bulletins (`M1510`, `M1681`, `M1697`).
- **Global Torque Unit Toggle**: Instant live conversion across every bolt, inspector, master torque table, and print sheet (`ft-lbs` / `in-lbs` / `N·m`).
- **22 Complete DIY Projects**: Covering Engine & Power, Exhaust & Tune (including the 12 mm stock vs 18 mm wideband O2 bung placement warning), Maintenance (with embedded Battery/Stator Multimeter Table & live 4-digit Tire DOT Date Code Decoder), and Controls & Chassis.
- **All M8 Engines Comparison**, **Searchable Master Torque Table with `3D →` Jump Links**, and **DTC Read/Clear & Lookup** (`TRIP → DIAG` CAN-bus + 2024+/CVO Skyline OS notes + Current/Historic/Pending guide).
- **100% Offline-Friendly & Zero Bloat**: Pure React 18 + TypeScript + Tailwind CSS v3 + HTML5 Canvas with `localStorage` persistence and `@media print` shop sheets.

## Local Development

```bash
npm install
npm run dev
```

## Typecheck & Production Build

```bash
npm run typecheck
npm run build
```

## Safety Disclaimer

Always verify safety-critical fastener torque values, one-time-use hardware, fluid specifications, and procedures against the official Harley-Davidson Service Manual for your exact VIN and model year.
