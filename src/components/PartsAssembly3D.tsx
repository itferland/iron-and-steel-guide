import React, { useEffect, useRef, useState } from "react";
import type {
  AssemblyPart,
  AssemblyShape,
  PartMaterialTone,
} from "../types/service";
import { getAssemblyForProject } from "../data/assemblies";

interface PartsAssembly3DProps {
  projectId: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Face3D {
  pts: Vec3[];
  partId: string;
  tone: PartMaterialTone;
  isSelected: boolean;
  /** True for smooth curved barrel strips (no noisy wireframe seams!) */
  smooth?: boolean;
}

interface PartHitTarget {
  id: string;
  sx: number;
  sy: number;
  depth: number;
}

const MATERIAL_PALETTE: Record<
  PartMaterialTone,
  { rgb: [number, number, number]; stroke: string; specular: number }
> = {
  aluminum: { rgb: [192, 202, 216], stroke: "rgba(226,232,240,0.42)", specular: 0.42 },
  steel: { rgb: [132, 144, 162], stroke: "rgba(203,213,225,0.38)", specular: 0.36 },
  "dark-iron": { rgb: [54, 61, 72], stroke: "rgba(148,163,184,0.32)", specular: 0.2 },
  copper: { rgb: [216, 132, 58], stroke: "rgba(253,186,116,0.48)", specular: 0.38 },
  gasket: { rgb: [52, 158, 118], stroke: "rgba(110,231,183,0.55)", specular: 0.1 },
  chrome: { rgb: [232, 238, 248], stroke: "rgba(255,255,255,0.62)", specular: 0.72 },
  orange: { rgb: [249, 115, 22], stroke: "rgba(254,215,170,0.58)", specular: 0.26 },
  red: { rgb: [215, 52, 52], stroke: "rgba(254,202,202,0.55)", specular: 0.28 },
  blue: { rgb: [52, 144, 238], stroke: "rgba(186,230,253,0.55)", specular: 0.3 },
  rubber: { rgb: [38, 42, 48], stroke: "rgba(100,116,139,0.38)", specular: 0.08 },
  fluid: { rgb: [42, 198, 224], stroke: "rgba(165,243,252,0.55)", specular: 0.44 },
  porcelain: { rgb: [242, 244, 248], stroke: "rgba(226,232,240,0.6)", specular: 0.45 },
  brass: { rgb: [218, 178, 76], stroke: "rgba(253,230,138,0.55)", specular: 0.48 },
};

function subV(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function crossV(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function normV(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function dotV(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function orientAxis(v: Vec3, axis: "x" | "y" | "z"): Vec3 {
  if (axis === "z") return v;
  if (axis === "x") return { x: v.z, y: v.y, z: -v.x };
  return { x: v.x, y: v.z, z: -v.y };
}

function applyLocalEuler(v: Vec3, rx: number, ry: number, rz: number): Vec3 {
  let { x, y, z } = v;
  if (rx !== 0) {
    const c = Math.cos(rx);
    const s = Math.sin(rx);
    const y1 = y * c - z * s;
    const z1 = y * s + z * c;
    y = y1;
    z = z1;
  }
  if (ry !== 0) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const x1 = x * c + z * s;
    const z1 = -x * s + z * c;
    x = x1;
    z = z1;
  }
  if (rz !== 0) {
    const c = Math.cos(rz);
    const s = Math.sin(rz);
    const x1 = x * c - y * s;
    const y1 = x * s + y * c;
    x = x1;
    y = y1;
  }
  return { x, y, z };
}

function buildShapeFaces(
  shape: AssemblyShape,
  partOffset: Vec3,
  partId: string,
  isSelected: boolean,
  out: Face3D[]
): void {
  const ox = partOffset.x + (shape.x ?? 0);
  const oy = partOffset.y + (shape.y ?? 0);
  const oz = partOffset.z + (shape.z ?? 0);
  const rx = shape.rotX ?? 0;
  const ry = shape.rotY ?? 0;
  const rz = shape.rotZ ?? 0;
  const axis = shape.axis ?? "z";
  const tone = shape.tone;

  const transformLocal = (p: Vec3, useAxis = true): Vec3 => {
    const a = useAxis ? orientAxis(p, axis) : p;
    const r = rx || ry || rz ? applyLocalEuler(a, rx, ry, rz) : a;
    return { x: ox + r.x, y: oy + r.y, z: oz + r.z };
  };

  const pushFace = (localPts: Vec3[], smooth = false, useAxis = true) => {
    out.push({
      pts: localPts.map((p) => transformLocal(p, useAxis)),
      partId,
      tone,
      isSelected,
      smooth,
    });
  };

  // 1. BOX
  if (shape.kind === "box") {
    const hw = (shape.w ?? 0.4) / 2;
    const hh = (shape.h ?? 0.4) / 2;
    const hd = (shape.d ?? 0.2) / 2;
    const v: Vec3[] = [
      { x: -hw, y: -hh, z: -hd },
      { x: hw, y: -hh, z: -hd },
      { x: hw, y: hh, z: -hd },
      { x: -hw, y: hh, z: -hd },
      { x: -hw, y: -hh, z: hd },
      { x: hw, y: -hh, z: hd },
      { x: hw, y: hh, z: hd },
      { x: -hw, y: hh, z: hd },
    ];
    const quads = [
      [4, 5, 6, 7],
      [3, 2, 1, 0],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
      [1, 2, 6, 5],
      [3, 0, 4, 7],
    ];
    for (const q of quads) {
      pushFace(
        q.map((idx) => v[idx]),
        false,
        false
      );
    }
    return;
  }

  // 2. CUSTOM CONTOURED EXTRUSION WITH MACHINED BEVEL (Harley covers, plates, tanks, calipers!)
  if (shape.kind === "extrude" && shape.polygon && shape.polygon.length >= 3) {
    const poly = shape.polygon;
    const hl = (shape.length ?? shape.d ?? 0.16) / 2;
    const bev = Math.max(0, Math.min(0.28, shape.bevel ?? 0.08));
    const n = poly.length;

    // Centroid for clean inward chamfer scaling
    let cx = 0;
    let cy = 0;
    for (const [px, py] of poly) {
      cx += px;
      cy += py;
    }
    cx /= n;
    cy /= n;

    const shrink = (px: number, py: number, s: number): [number, number] => [
      cx + (px - cx) * s,
      cy + (py - cy) * s,
    ];

    const zMidTop = bev > 0 ? hl * (1 - bev * 1.4) : hl;
    const zMidBot = bev > 0 ? -hl * (1 - bev * 1.4) : -hl;
    const capScale = bev > 0 ? 1 - bev * 0.48 : 1;

    const topCap: Vec3[] = [];
    const botCap: Vec3[] = [];

    for (let i = 0; i < n; i++) {
      const [x0, y0] = poly[i];
      const [x1, y1] = poly[(i + 1) % n];
      const [tx0, ty0] = shrink(x0, y0, capScale);
      const [tx1, ty1] = shrink(x1, y1, capScale);

      topCap.push({ x: tx0, y: ty0, z: hl });
      botCap.unshift({ x: tx0, y: ty0, z: -hl });

      // Main outer sidewall
      pushFace(
        [
          { x: x0, y: y0, z: zMidBot },
          { x: x1, y: y1, z: zMidBot },
          { x: x1, y: y1, z: zMidTop },
          { x: x0, y: y0, z: zMidTop },
        ],
        true
      );

      if (bev > 0) {
        // Upper 45-deg machined chamfer bevel
        pushFace(
          [
            { x: x0, y: y0, z: zMidTop },
            { x: x1, y: y1, z: zMidTop },
            { x: tx1, y: ty1, z: hl },
            { x: tx0, y: ty0, z: hl },
          ],
          true
        );
        // Lower chamfer bevel
        pushFace(
          [
            { x: tx0, y: ty0, z: -hl },
            { x: tx1, y: ty1, z: -hl },
            { x: x1, y: y1, z: zMidBot },
            { x: x0, y: y0, z: zMidBot },
          ],
          true
        );
      }
    }

    pushFace(topCap, false);
    pushFace(botCap, false);
    return;
  }

  // 3. TURNED LATHE PROFILE (spark plugs, O2 sensors, mufflers, filters, fork sliders, pistons!)
  if (shape.kind === "revolve" && shape.profile && shape.profile.length >= 2) {
    const prof = shape.profile;
    const segs = 16;

    for (let s = 0; s < prof.length - 1; s++) {
      const [z0, r0] = prof[s];
      const [z1, r1] = prof[s + 1];
      if (r0 <= 0.001 && r1 <= 0.001) continue;

      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0);
        const s0 = Math.sin(a0);
        const c1 = Math.cos(a1);
        const s1 = Math.sin(a1);

        pushFace(
          [
            { x: c0 * r0, y: s0 * r0, z: z0 },
            { x: c1 * r0, y: s1 * r0, z: z0 },
            { x: c1 * r1, y: s1 * r1, z: z1 },
            { x: c0 * r1, y: s0 * r1, z: z1 },
          ],
          true
        );
      }
    }

    // End caps if profile ends open
    const [zStart, rStart] = prof[0];
    const [zEnd, rEnd] = prof[prof.length - 1];
    if (rStart > 0.004) {
      const cap: Vec3[] = [];
      for (let i = segs - 1; i >= 0; i--) {
        const a = (i / segs) * Math.PI * 2;
        cap.push({ x: Math.cos(a) * rStart, y: Math.sin(a) * rStart, z: zStart });
      }
      pushFace(cap, false);
    }
    if (rEnd > 0.004) {
      const cap: Vec3[] = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        cap.push({ x: Math.cos(a) * rEnd, y: Math.sin(a) * rEnd, z: zEnd });
      }
      pushFace(cap, false);
    }
    return;
  }

  // 4. REAL EGG-SHAPED CAMSHAFT LOBE
  if (shape.kind === "cam-lobe") {
    const rBase = shape.r ?? 0.11;
    const lift = shape.lift ?? 0.095;
    const phase = shape.phase ?? 0;
    const hl = (shape.length ?? 0.075) / 2;
    const segs = 22;
    const ringPts: Array<[number, number]> = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const nose = Math.max(0, Math.cos(a - phase));
      const rad = rBase + lift * nose * nose * nose;
      ringPts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    const topCap: Vec3[] = [];
    const botCap: Vec3[] = [];
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = ringPts[i];
      const [x1, y1] = ringPts[(i + 1) % segs];
      topCap.push({ x: x0, y: y0, z: hl });
      botCap.unshift({ x: x0, y: y0, z: -hl });
      pushFace(
        [
          { x: x0, y: y0, z: -hl },
          { x: x1, y: y1, z: -hl },
          { x: x1, y: y1, z: hl },
          { x: x0, y: y0, z: hl },
        ],
        true
      );
    }
    pushFace(topCap, false);
    pushFace(botCap, false);
    return;
  }

  // 5. CLOSED ROLLER CHAIN / DRIVE BELT LOOP AROUND TWO SPROCKETS
  if (shape.kind === "chain" && shape.loop) {
    const [x1, y1, r1, x2, y2, r2] = shape.loop;
    const hl = (shape.length ?? 0.1) / 2;
    const thickness = Math.max(0.03, shape.w ?? 0.045);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const baseAng = Math.atan2(dy, dx);
    const arcSegs = 10;

    const outerLoop: Array<[number, number]> = [];
    const innerLoop: Array<[number, number]> = [];

    // Arc around sprocket 2 (front half)
    for (let i = 0; i <= arcSegs; i++) {
      const a = baseAng - Math.PI / 2 + (i / arcSegs) * Math.PI;
      outerLoop.push([x2 + Math.cos(a) * (r2 + thickness), y2 + Math.sin(a) * (r2 + thickness)]);
      innerLoop.push([x2 + Math.cos(a) * r2, y2 + Math.sin(a) * r2]);
    }
    // Arc around sprocket 1 (back half)
    for (let i = 0; i <= arcSegs; i++) {
      const a = baseAng + Math.PI / 2 + (i / arcSegs) * Math.PI;
      outerLoop.push([x1 + Math.cos(a) * (r1 + thickness), y1 + Math.sin(a) * (r1 + thickness)]);
      innerLoop.push([x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1]);
    }

    const total = outerLoop.length;
    for (let i = 0; i < total; i++) {
      const ni = (i + 1) % total;
      const [ox0, oy0] = outerLoop[i];
      const [ox1, oy1] = outerLoop[ni];
      const [ix0, iy0] = innerLoop[i];
      const [ix1, iy1] = innerLoop[ni];

      // Outer band
      pushFace(
        [
          { x: ox0, y: oy0, z: -hl },
          { x: ox1, y: oy1, z: -hl },
          { x: ox1, y: oy1, z: hl },
          { x: ox0, y: oy0, z: hl },
        ],
        true
      );
      // Top link plate
      pushFace(
        [
          { x: ix0, y: iy0, z: hl },
          { x: ox0, y: oy0, z: hl },
          { x: ox1, y: oy1, z: hl },
          { x: ix1, y: iy1, z: hl },
        ],
        true
      );
      // Bottom link plate
      pushFace(
        [
          { x: ix1, y: iy1, z: -hl },
          { x: ox1, y: oy1, z: -hl },
          { x: ox0, y: oy0, z: -hl },
          { x: ix0, y: iy0, z: -hl },
        ],
        true
      );
    }
    return;
  }

  // 6. CYLINDER
  if (shape.kind === "cylinder") {
    const r = shape.r ?? 0.2;
    const hl = (shape.length ?? 0.3) / 2;
    const segs = 16;
    const topCap: Vec3[] = [];
    const botCap: Vec3[] = [];

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0) * r;
      const s0 = Math.sin(a0) * r;
      const c1 = Math.cos(a1) * r;
      const s1 = Math.sin(a1) * r;

      topCap.push({ x: c0, y: s0, z: hl });
      botCap.unshift({ x: c0, y: s0, z: -hl });

      pushFace(
        [
          { x: c0, y: s0, z: -hl },
          { x: c1, y: s1, z: -hl },
          { x: c1, y: s1, z: hl },
          { x: c0, y: s0, z: hl },
        ],
        true
      );
    }
    pushFace(topCap, false);
    pushFace(botCap, false);
    return;
  }

  // 7. RING OR TOOTHED GEAR / SPROCKET
  if (shape.kind === "ring" || shape.kind === "gear") {
    const rOut = shape.r ?? 0.32;
    const rIn = shape.rInner ?? rOut * 0.55;
    const hl = (shape.length ?? 0.14) / 2;
    const isGear = shape.kind === "gear";
    const teeth = shape.teeth ?? 16;
    const segs = isGear ? teeth * 2 : 18;

    const getR = (idx: number) => {
      if (!isGear) return rOut;
      return idx % 2 === 0 ? rOut * 1.09 : rOut * 0.93;
    };

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const ro0 = getR(i);
      const ro1 = getR(i + 1);
      const cos0 = Math.cos(a0);
      const sin0 = Math.sin(a0);
      const cos1 = Math.cos(a1);
      const sin1 = Math.sin(a1);

      pushFace(
        [
          { x: cos0 * ro0, y: sin0 * ro0, z: -hl },
          { x: cos1 * ro1, y: sin1 * ro1, z: -hl },
          { x: cos1 * ro1, y: sin1 * ro1, z: hl },
          { x: cos0 * ro0, y: sin0 * ro0, z: hl },
        ],
        !isGear
      );
      pushFace(
        [
          { x: cos1 * rIn, y: sin1 * rIn, z: -hl },
          { x: cos0 * rIn, y: sin0 * rIn, z: -hl },
          { x: cos0 * rIn, y: sin0 * rIn, z: hl },
          { x: cos1 * rIn, y: sin1 * rIn, z: hl },
        ],
        true
      );
      pushFace(
        [
          { x: cos0 * rIn, y: sin0 * rIn, z: hl },
          { x: cos0 * ro0, y: sin0 * ro0, z: hl },
          { x: cos1 * ro1, y: sin1 * ro1, z: hl },
          { x: cos1 * rIn, y: sin1 * rIn, z: hl },
        ],
        true
      );
      pushFace(
        [
          { x: cos1 * rIn, y: sin1 * rIn, z: -hl },
          { x: cos1 * ro1, y: sin1 * ro1, z: -hl },
          { x: cos0 * ro0, y: sin0 * ro0, z: -hl },
          { x: cos0 * rIn, y: sin0 * rIn, z: -hl },
        ],
        true
      );
    }
    return;
  }

  // 8. HELICAL COIL SPRING
  if (shape.kind === "coil") {
    const r = shape.r ?? 0.18;
    const len = shape.length ?? 0.5;
    const turns = shape.turns ?? 6;
    const wireR = Math.max(0.022, r * 0.16);
    const steps = turns * 12;

    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const a0 = t0 * turns * Math.PI * 2;
      const a1 = t1 * turns * Math.PI * 2;
      const z0 = (t0 - 0.5) * len;
      const z1 = (t1 - 0.5) * len;

      const x0 = Math.cos(a0) * r;
      const y0 = Math.sin(a0) * r;
      const x1 = Math.cos(a1) * r;
      const y1 = Math.sin(a1) * r;

      pushFace(
        [
          { x: x0, y: y0, z: z0 - wireR },
          { x: x1, y: y1, z: z1 - wireR },
          { x: x1, y: y1, z: z1 + wireR },
          { x: x0, y: y0, z: z0 + wireR },
        ],
        true
      );
      pushFace(
        [
          { x: x0 * 0.82, y: y0 * 0.82, z: z0 + wireR },
          { x: x1 * 0.82, y: y1 * 0.82, z: z1 + wireR },
          { x: x1, y: y1, z: z1 + wireR },
          { x: x0, y: y0, z: z0 + wireR },
        ],
        true
      );
    }
    return;
  }

  // 9. SWEPT CURVED PIPE / HANDLEBAR / EXHAUST HEADER
  if (shape.kind === "pipe" && shape.points && shape.points.length >= 2) {
    const r = shape.r ?? 0.09;
    const radialSegs = 10;
    const pts = shape.points.map(([px, py, pz]) =>
      transformLocal({ x: px, y: py, z: pz }, false)
    );

    const rings: Vec3[][] = [];
    for (let i = 0; i < pts.length; i++) {
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const tangent = normV(subV(next, prev));
      const upRef =
        Math.abs(tangent.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 0, y: 1, z: 0 };
      const binorm = normV(crossV(tangent, upRef));
      const norm = normV(crossV(binorm, tangent));

      const ring: Vec3[] = [];
      for (let k = 0; k < radialSegs; k++) {
        const ang = (k / radialSegs) * Math.PI * 2;
        const ca = Math.cos(ang) * r;
        const sa = Math.sin(ang) * r;
        ring.push({
          x: pts[i].x + binorm.x * ca + norm.x * sa,
          y: pts[i].y + binorm.y * ca + norm.y * sa,
          z: pts[i].z + binorm.z * ca + norm.z * sa,
        });
      }
      rings.push(ring);
    }

    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];
      for (let k = 0; k < radialSegs; k++) {
        const kn = (k + 1) % radialSegs;
        out.push({
          pts: [r0[k], r0[kn], r1[kn], r1[k]],
          partId,
          tone,
          isSelected,
          smooth: true,
        });
      }
    }
    // End caps
    out.push({ pts: [...rings[0]].reverse(), partId, tone, isSelected, smooth: false });
    out.push({ pts: rings[rings.length - 1], partId, tone, isSelected, smooth: false });
  }
}

function rotateCam(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY - p.y * sinY;
  const y1 = p.x * sinY + p.y * cosY;
  const z1 = p.z;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = y1 * cosP - z1 * sinP;
  const z2 = y1 * sinP + z1 * cosP;
  return { x: x1, y: y2, z: z2 };
}

export const PartsAssembly3D: React.FC<PartsAssembly3DProps> = ({ projectId }) => {
  const assembly = getAssemblyForProject(projectId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [explodePct, setExplodePct] = useState(80);
  const [animateStack, setAnimateStack] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const [xrayCovers, setXrayCovers] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState<string>(
    assembly?.parts[0]?.id ?? ""
  );

  const defaultYaw = assembly?.defaultYaw ?? -0.58;
  const defaultPitch = assembly?.defaultPitch ?? 0.96;

  const camRef = useRef({
    yaw: defaultYaw,
    pitch: defaultPitch,
    zoom: 0.82,
    targetYaw: defaultYaw,
    targetPitch: defaultPitch,
    targetZoom: 0.82,
  });

  const explodeAnimRef = useRef(0.72);
  const hitTargetsRef = useRef<PartHitTarget[]>([]);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });

  useEffect(() => {
    if (!assembly) return;
    setSelectedPartId(assembly.parts[0]?.id ?? "");
    setExplodePct(80);
    setAnimateStack(false);
    camRef.current.targetYaw = assembly.defaultYaw ?? -0.58;
    camRef.current.targetPitch = assembly.defaultPitch ?? 0.96;
    camRef.current.targetZoom = 0.82;
  }, [assembly]);

  // Non-passive wheel listener to zoom smoothly with zero browser console warnings
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      camRef.current.targetZoom = Math.min(
        1.85,
        Math.max(0.55, camRef.current.targetZoom + delta)
      );
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  const sortedParts = assembly ? [...assembly.parts].sort((a, b) => a.order - b.order) : [];
  const activePart: AssemblyPart | undefined =
    sortedParts.find((p) => p.id === selectedPartId) ?? sortedParts[0];

  useEffect(() => {
    if (!assembly) return;
    let rafId = 0;
    let running = true;

    const keyLight = normV({ x: -0.42, y: -0.62, z: 0.85 });
    const rimLight = normV({ x: 0.72, y: 0.35, z: -0.35 });

    const render = (timeMs: number) => {
      if (!running) return;
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = container.getBoundingClientRect();
      const width = Math.max(280, Math.floor(rect.width));
      const height = Math.max(300, Math.floor(rect.height));

      if (
        canvas.width !== Math.floor(width * dpr) ||
        canvas.height !== Math.floor(height * dpr)
      ) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      const cam = camRef.current;
      if (autoSpin && !dragRef.current.active) {
        cam.targetYaw += 0.006;
      }
      cam.yaw += (cam.targetYaw - cam.yaw) * 0.14;
      cam.pitch += (cam.targetPitch - cam.pitch) * 0.14;
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.14;

      const targetExplode = animateStack
        ? 0.5 + 0.5 * Math.sin(timeMs / 1050)
        : explodePct / 100;
      explodeAnimRef.current += (targetExplode - explodeAnimRef.current) * 0.14;
      const exp = explodeAnimRef.current;

      const cx = width / 2;
      const cy = height / 2 + 24;
      const baseScale = Math.min(width * 0.27, height * 0.31);
      const explodeSpread = 1.2;

      const proj = (world: Vec3) => {
        const r = rotateCam(world, cam.yaw, cam.pitch);
        const camDist = 5.8;
        const persp = camDist / Math.max(1.5, camDist - r.z);
        const s = baseScale * cam.zoom * persp;
        return {
          x: cx + r.x * s,
          y: cy + r.y * s,
          depth: r.z,
          rotated: r,
        };
      };

      // Studio CAD dark background
      const bg = ctx.createRadialGradient(
        cx,
        cy,
        24,
        cx,
        cy,
        Math.max(width, height) * 0.72
      );
      bg.addColorStop(0, "#1c2535");
      bg.addColorStop(1, "#0b0e14");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle blueprint grid
      ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = cx % 30; gx < width; gx += 30) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = cy % 30; gy < height; gy += 30) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Dashed exploded assembly alignment centerlines
      if (exp > 0.04) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.25;
        for (const part of sortedParts) {
          const pA = proj({
            x: part.basePos[0],
            y: part.basePos[1],
            z: part.basePos[2],
          });
          const pE = proj({
            x: part.basePos[0] + part.explodeOffset[0] * exp * explodeSpread,
            y: part.basePos[1] + part.explodeOffset[1] * exp * explodeSpread,
            z: part.basePos[2] + part.explodeOffset[2] * exp * explodeSpread,
          });
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pE.x, pE.y);
          ctx.strokeStyle =
            part.id === activePart?.id
              ? "rgba(251, 146, 60, 0.75)"
              : "rgba(148, 163, 184, 0.28)";
          ctx.stroke();
        }
        ctx.restore();
      }

      // Generate all 3D faces
      const faces: Face3D[] = [];
      const partCenters: Array<{ part: AssemblyPart; world: Vec3 }> = [];

      for (const part of sortedParts) {
        const pos: Vec3 = {
          x: part.basePos[0] + part.explodeOffset[0] * exp * explodeSpread,
          y: part.basePos[1] + part.explodeOffset[1] * exp * explodeSpread,
          z: part.basePos[2] + part.explodeOffset[2] * exp * explodeSpread,
        };
        partCenters.push({ part, world: pos });
        const isSelected = part.id === activePart?.id;
        for (const sh of part.shapes) {
          buildShapeFaces(sh, pos, part.id, isSelected, faces);
        }
      }

      // Project & depth-sort faces back-to-front
      const projectedFaces = faces.map((f) => {
        const pPts = f.pts.map(proj);
        const avgDepth =
          pPts.reduce((acc, p) => acc + p.depth, 0) / pPts.length;
        const r0 = pPts[0].rotated;
        const r1 = pPts[1].rotated;
        const r2 = pPts[2].rotated;
        const n = normV(crossV(subV(r1, r0), subV(r2, r0)));
        const keyDiff = Math.abs(dotV(n, keyLight));
        const rimDiff = Math.abs(dotV(n, rimLight));
        return { f, pPts, avgDepth, keyDiff, rimDiff };
      });

      projectedFaces.sort((a, b) => a.avgDepth - b.avgDepth);

      const activeOrder = activePart?.order ?? 0;
      const orderByPartId = new Map(sortedParts.map((p) => [p.id, p.order]));

      for (const item of projectedFaces) {
        const { f, pPts, keyDiff, rimDiff } = item;
        const mat = MATERIAL_PALETTE[f.tone];
        const specBoost = Math.pow(keyDiff, 4) * mat.specular * 0.45;
        const lit = 0.44 + keyDiff * 0.56 + rimDiff * 0.18 + specBoost;
        const dim = f.isSelected ? 1.12 : 1.0;

        const r = Math.min(255, Math.round(mat.rgb[0] * lit * dim));
        const g = Math.min(255, Math.round(mat.rgb[1] * lit * dim));
        const b = Math.min(255, Math.round(mat.rgb[2] * lit * dim));

        const partOrder = orderByPartId.get(f.partId) ?? 0;
        const isGhostCovering = xrayCovers && !f.isSelected && partOrder > activeOrder;

        ctx.save();
        if (isGhostCovering) {
          ctx.globalAlpha = 0.35;
        }
        ctx.beginPath();
        pPts.forEach((pt, idx) =>
          idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)
        );
        ctx.closePath();

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fill();

        if (f.isSelected) {
          ctx.strokeStyle = f.smooth
            ? "rgba(251, 146, 60, 0.35)"
            : "rgba(251, 146, 60, 0.92)";
          ctx.lineWidth = f.smooth ? 0.75 : 1.5;
          ctx.stroke();
        } else if (!f.smooth) {
          ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
          ctx.lineWidth = 0.85;
          ctx.stroke();
        } else {
          ctx.strokeStyle = `rgb(${Math.max(0, r - 18)}, ${Math.max(0, g - 18)}, ${Math.max(0, b - 18)})`;
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Non-crossing callout pills placed naturally on each part's own side of the assembly
      const callouts = partCenters
        .map(({ part, world }, idx) => {
          const anchor = proj(world);
          const side =
            Math.abs(anchor.x - cx) > 10
              ? anchor.x < cx
                ? -1
                : 1
              : idx % 2 === 0
              ? -1
              : 1;
          const labelX = Math.max(
            68,
            Math.min(width - 68, anchor.x + side * (width > 460 ? 118 : 78))
          );
          return {
            part,
            ax: anchor.x,
            ay: anchor.y,
            lx: labelX,
            ly: anchor.y,
            depth: anchor.depth,
          };
        })
        .sort((a, b) => a.ly - b.ly);

      for (let i = 1; i < callouts.length; i++) {
        for (let j = 0; j < i; j++) {
          const sameSide = Math.abs(callouts[i].lx - callouts[j].lx) < 100;
          if (sameSide && Math.abs(callouts[i].ly - callouts[j].ly) < 25) {
            callouts[i].ly = callouts[j].ly + 25;
          }
        }
      }

      const hits: PartHitTarget[] = [];
      for (const c of callouts) {
        const isSelected = c.part.id === activePart?.id;
        const ly = Math.max(44, Math.min(height - 46, c.ly));

        ctx.beginPath();
        ctx.moveTo(c.ax, c.ay);
        ctx.lineTo(c.lx, ly);
        ctx.strokeStyle = isSelected
          ? "rgba(251, 146, 60, 0.95)"
          : "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = isSelected ? 1.8 : 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(c.ax, c.ay, isSelected ? 4 : 2.8, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? "#f97316" : "#94a3b8";
        ctx.fill();

        const pillText = `${c.part.order} · ${c.part.shortLabel}`;
        ctx.font = `700 ${isSelected ? 11 : 10}px system-ui, sans-serif`;
        const tw = ctx.measureText(pillText).width;
        const pw = tw + 14;
        const ph = 20;
        const px = c.lx - pw / 2;
        const py = ly - ph / 2;

        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 6);
        ctx.fillStyle = isSelected
          ? "rgba(249, 115, 22, 0.96)"
          : "rgba(15, 23, 42, 0.92)";
        ctx.fill();
        ctx.strokeStyle = isSelected ? "#fff7ed" : "rgba(148, 163, 184, 0.55)";
        ctx.lineWidth = isSelected ? 1.8 : 1;
        ctx.stroke();

        ctx.fillStyle = isSelected ? "#0b0d10" : "#f1f5f9";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pillText, c.lx, ly + 0.5);

        hits.push({
          id: c.part.id,
          sx: c.lx,
          sy: ly,
          depth: c.depth,
        });
      }

      hitTargetsRef.current = hits;
      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
  }, [assembly, sortedParts, activePart?.id, explodePct, animateStack, autoSpin, xrayCovers]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.moved += Math.hypot(dx, dy);

    if (dragRef.current.moved > 4) {
      camRef.current.targetYaw += dx * 0.0085;
      camRef.current.targetPitch = Math.max(
        -0.4,
        Math.min(1.45, camRef.current.targetPitch + dy * 0.0075)
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const moved = dragRef.current.moved;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (moved < 8 && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      let best: PartHitTarget | null = null;
      for (const h of hitTargetsRef.current) {
        const d = Math.hypot(px - h.sx, py - h.sy);
        if (d <= 44) {
          if (!best || h.depth > best.depth) best = h;
        }
      }
      if (best) {
        setSelectedPartId(best.id);
      }
    }
  };

  if (!assembly) return null;

  return (
    <div className="no-print">
      {/* Explode & Animation Control Strip */}
      <div className="px-4 py-2.5 bg-garage-bg/80 border-b border-garage-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap flex-1 min-w-[240px]">
          <span className="text-xs font-bold text-orange-300 uppercase tracking-wider shrink-0">
            Explode Stack:
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={explodePct}
            onChange={(e) => {
              setAnimateStack(false);
              setExplodePct(Number(e.target.value));
            }}
            aria-label="Explode 3D parts stack"
            className="w-36 sm:w-48 accent-orange-500 cursor-pointer"
          />
          <span className="font-mono text-xs font-bold text-white w-10">
            {animateStack ? "AUTO" : `${explodePct}%`}
          </span>

          <div className="inline-flex rounded-lg bg-garage-surface border border-garage-border p-0.5">
            <button
              type="button"
              onClick={() => {
                setAnimateStack(false);
                setExplodePct(0);
              }}
              className={`px-2 py-1 rounded text-[11px] font-bold transition ${
                !animateStack && explodePct === 0
                  ? "bg-emerald-500 text-black"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Assembled
            </button>
            <button
              type="button"
              onClick={() => {
                setAnimateStack(false);
                setExplodePct(100);
              }}
              className={`px-2 py-1 rounded text-[11px] font-bold transition ${
                !animateStack && explodePct === 100
                  ? "bg-orange-500 text-black"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Exploded
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setXrayCovers((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
              xrayCovers
                ? "bg-emerald-500 text-black border-emerald-400"
                : "bg-garage-elevated hover:bg-slate-700 text-slate-200 border-garage-border"
            }`}
          >
            {xrayCovers ? "X-Ray: ON" : "X-Ray Covers"}
          </button>
          <button
            type="button"
            onClick={() => setAnimateStack((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
              animateStack
                ? "bg-orange-500 text-black border-orange-400"
                : "bg-garage-elevated hover:bg-slate-700 text-slate-200 border-garage-border"
            }`}
          >
            {animateStack ? "⏸ Stop Fit" : "▶ Animate Fit"}
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
              autoSpin
                ? "bg-sky-500 text-black border-sky-400"
                : "bg-garage-elevated hover:bg-slate-700 text-slate-200 border-garage-border"
            }`}
          >
            {autoSpin ? "⏸ Spin" : "↻ 360° Spin"}
          </button>
        </div>
      </div>

      {/* Main Split: 3D Shaded Assembly Canvas + Part Stack Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 relative border-b lg:border-b-0 lg:border-r border-garage-border">
          <div
            ref={containerRef}
            className="relative w-full h-[350px] sm:h-[420px] touch-none select-none"
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full block cursor-grab active:cursor-grabbing"
              aria-label={`Interactive 3D exploded parts view for ${assembly.title}`}
            />

            <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span className="text-[11px] font-semibold text-orange-200 bg-garage-bg/85 px-2.5 py-1 rounded border border-orange-500/30 truncate">
                {assembly.explodeAxisHint}
              </span>
              <span className="hidden sm:inline text-[11px] text-slate-400 bg-garage-bg/75 px-2 py-0.5 rounded border border-garage-border/60 shrink-0">
                Drag to orbit · Tap any part
              </span>
            </div>

            {/* Zoom & Center Controls */}
            <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  camRef.current.targetZoom = Math.max(
                    0.55,
                    camRef.current.targetZoom - 0.18
                  );
                }}
                className="w-9 h-9 rounded-lg bg-garage-bg/90 hover:bg-garage-elevated text-white font-bold text-base border border-garage-border shadow"
                aria-label="Zoom out"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => {
                  camRef.current.targetZoom = Math.min(
                    1.85,
                    camRef.current.targetZoom + 0.18
                  );
                }}
                className="w-9 h-9 rounded-lg bg-garage-bg/90 hover:bg-garage-elevated text-white font-bold text-base border border-garage-border shadow"
                aria-label="Zoom in"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoSpin(false);
                  camRef.current.targetYaw = assembly.defaultYaw ?? -0.58;
                  camRef.current.targetPitch = assembly.defaultPitch ?? 0.96;
                  camRef.current.targetZoom = 0.82;
                }}
                className="px-2.5 h-9 rounded-lg bg-garage-bg/90 hover:bg-garage-elevated text-xs font-semibold text-slate-200 border border-garage-border shadow"
              >
                Center
              </button>
            </div>
          </div>
        </div>

        {/* Active Part Inspector & Stack List */}
        <div className="lg:col-span-5 p-4 flex flex-col justify-between gap-3 bg-garage-card">
          {activePart && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-orange-500 text-black font-mono text-xs font-extrabold">
                    LAYER #{activePart.order} of {sortedParts.length}
                  </span>
                  <span className="text-xs font-semibold text-sky-300">
                    3D Assembly Stack
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white mt-1">
                  {activePart.name}
                </h4>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {activePart.role}
                </p>
              </div>

              <div className="rounded-lg bg-garage-bg border border-garage-border p-3 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold">
                  How It Goes Together / Orientation
                </div>
                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                  {activePart.installNote}
                </p>
              </div>

              {activePart.warning && (
                <div className="rounded-lg bg-red-950/60 border border-red-500/60 p-2.5 text-xs text-red-100">
                  <strong className="text-red-300">Watch-Out:</strong> {activePart.warning}
                </div>
              )}
            </div>
          )}

          {/* Stack Order Quick Picker */}
          <div className="pt-2 border-t border-garage-border space-y-1.5">
            <div className="text-[11px] uppercase tracking-wider text-garage-muted font-bold">
              Assembly Stack Order (Tap Layer to Highlight in 3D)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
              {sortedParts.map((part) => {
                const isSelected = part.id === activePart?.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => setSelectedPartId(part.id)}
                    className={`text-left px-2.5 py-2 rounded-lg border text-xs transition flex items-center gap-2 ${
                      isSelected
                        ? "bg-orange-500/20 border-orange-400 text-white font-bold"
                        : "bg-garage-surface hover:bg-garage-elevated border-garage-border text-slate-300"
                    }`}
                  >
                    <span className="font-mono text-[11px] font-extrabold text-orange-400 shrink-0">
                      #{part.order}
                    </span>
                    <span className="truncate">{part.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
