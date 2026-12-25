import React, { useEffect, useRef, useState, useCallback, lazy, Suspense } from "react";
import type {
  BoltSpec,
  BoltStatus,
  PlateLayout,
  TorqueUnit,
} from "../types/service";
import {
  formatTorqueSpec,
  getBoltStatusMeta,
  getThreadlockerBadgeClass,
  nextBoltStatus,
} from "../utils/torque";
import { CubeIcon, PrintIcon } from "./Icons";

const PartsAssembly3D = lazy(() =>
  import("./PartsAssembly3D").then((m) => ({ default: m.PartsAssembly3D }))
);

interface DigitalPizzaBox3DProps {
  projectId: string;
  plate: PlateLayout;
  boltStatuses: Record<string, BoltStatus>;
  selectedBoltId: string | null;
  jumpCounter?: number;
  torqueUnit: TorqueUnit;
  onSelectBolt: (boltId: string) => void;
  onCycleBoltStatus: (boltId: string) => void;
  onPullAllOut: () => void;
  onResetBolts: () => void;
  onPrintSheet: () => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
  scale: number;
}

interface BoltHitTarget {
  id: string;
  sx: number;
  sy: number;
  depth: number;
  radius: number;
}

function rotatePoint(p: Vec3, yaw: number, pitch: number): Vec3 {
  // Rotate around Z (yaw), then around X (pitch) so Z is plate height (+up)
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

function projectPoint(
  p: Vec3,
  yaw: number,
  pitch: number,
  zoom: number,
  cx: number,
  cy: number,
  baseScale: number
): ProjectedPoint {
  const r = rotatePoint(p, yaw, pitch);
  const camDist = 5.4;
  const persp = camDist / Math.max(1.4, camDist - r.z);
  const s = baseScale * zoom * persp;
  return {
    x: cx + r.x * s,
    y: cy + r.y * s,
    depth: r.z,
    scale: s,
  };
}

export const DigitalPizzaBox3D: React.FC<DigitalPizzaBox3DProps> = ({
  projectId,
  plate,
  boltStatuses,
  selectedBoltId,
  jumpCounter = 0,
  torqueUnit,
  onSelectBolt,
  onCycleBoltStatus,
  onPullAllOut,
  onResetBolts,
  onPrintSheet,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<"3d" | "flat" | "assembly">("3d");
  const [seqPlaying, setSeqPlaying] = useState(false);

  // Camera state stored in refs for smooth 60fps drag + transition
  const camRef = useRef({
    yaw: -0.34,
    pitch: 0.72,
    zoom: 1.0,
    targetYaw: -0.34,
    targetPitch: 0.72,
    targetZoom: 1.0,
  });

  // Animated lift offsets per bolt (0 = seated flush, 0.55 = floated out on pizza box)
  const boltLiftRef = useRef<Record<string, number>>({});
  const hitTargetsRef = useRef<BoltHitTarget[]>([]);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });

  const sortedBolts = [...plate.bolts].sort((a, b) => a.order - b.order);
  const activeBolt: BoltSpec =
    sortedBolts.find((b) => b.id === selectedBoltId) ?? sortedBolts[0];

  // Switch between 3D Orbit, Flat Pizza Box, and 3D Parts Assembly
  const toggleViewMode = useCallback((mode: "3d" | "flat" | "assembly") => {
    setViewMode(mode);
    if (mode === "assembly") {
      setSeqPlaying(false);
      return;
    }
    if (mode === "flat") {
      camRef.current.targetYaw = 0;
      camRef.current.targetPitch = 0;
      camRef.current.targetZoom = 1.04;
    } else {
      camRef.current.targetYaw = -0.34;
      camRef.current.targetPitch = 0.72;
      camRef.current.targetZoom = 1.0;
    }
  }, []);

  // When jumping from Master Torque table to a specific bolt, ensure bolt view is visible
  useEffect(() => {
    if (jumpCounter > 0 && viewMode === "assembly") {
      toggleViewMode("3d");
    }
  }, [jumpCounter, viewMode, toggleViewMode]);

  const handleZoom = (delta: number) => {
    camRef.current.targetZoom = Math.min(
      1.85,
      Math.max(0.65, camRef.current.targetZoom + delta)
    );
  };

  // Reset camera & stop sequence when switching projects
  useEffect(() => {
    setSeqPlaying(false);
    if (viewMode === "flat") {
      camRef.current.targetYaw = 0;
      camRef.current.targetPitch = 0;
      camRef.current.targetZoom = 1.04;
    } else {
      camRef.current.targetYaw = -0.34;
      camRef.current.targetPitch = 0.72;
      camRef.current.targetZoom = 1.0;
    }
  }, [plate.title, viewMode]);

  // Torque Sequence auto-stepper
  useEffect(() => {
    if (!seqPlaying || sortedBolts.length === 0) return;
    const currentIndex = sortedBolts.findIndex((b) => b.id === activeBolt?.id);
    const timer = window.setInterval(() => {
      const nextIdx = (currentIndex + 1) % sortedBolts.length;
      onSelectBolt(sortedBolts[nextIdx].id);
    }, 1350);
    return () => window.clearInterval(timer);
  }, [seqPlaying, sortedBolts, activeBolt?.id, onSelectBolt]);

  // Non-passive wheel listener so zooming never logs passive preventDefault warnings
  useEffect(() => {
    if (viewMode === "assembly") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      camRef.current.targetZoom = Math.min(
        1.85,
        Math.max(0.65, camRef.current.targetZoom + delta)
      );
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [viewMode]);

  // Canvas animation & rendering loop (runs only in bolt plate modes)
  useEffect(() => {
    if (viewMode === "assembly") return;
    let rafId = 0;
    let running = true;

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

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Smoothly ease camera
      const cam = camRef.current;
      cam.yaw += (cam.targetYaw - cam.yaw) * 0.14;
      cam.pitch += (cam.targetPitch - cam.pitch) * 0.14;
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.14;

      // Ease each bolt's Z lift
      for (const b of plate.bolts) {
        const st = boltStatuses[b.id] ?? "in-bike";
        const targetLift =
          st === "on-box" ? 0.56 : st === "finger-tight" ? 0.22 : 0.0;
        const cur = boltLiftRef.current[b.id] ?? targetLift;
        boltLiftRef.current[b.id] = cur + (targetLift - cur) * 0.18;
      }

      const cx = width / 2;
      const cy = height / 2 + (viewMode === "3d" ? 12 : 4);
      const scaleX = plate.aspect >= 1 ? 1 : plate.aspect;
      const scaleY = plate.aspect >= 1 ? 1 / plate.aspect : 1;
      const baseScale = Math.min(width * 0.39, height * 0.42);

      const toWorld = (nx: number, ny: number, z: number): Vec3 => ({
        x: nx * scaleX * 1.15,
        y: ny * scaleY * 1.15,
        z,
      });

      const proj = (nx: number, ny: number, z: number) =>
        projectPoint(toWorld(nx, ny, z), cam.yaw, cam.pitch, cam.zoom, cx, cy, baseScale);

      // Background
      const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(width, height) * 0.72);
      if (viewMode === "flat") {
        bgGrad.addColorStop(0, "#1c1915");
        bgGrad.addColorStop(1, "#110f0c");
      } else {
        bgGrad.addColorStop(0, "#171d27");
        bgGrad.addColorStop(1, "#0b0e13");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle shop blueprint / pizza-box grid
      ctx.strokeStyle = viewMode === "flat" ? "rgba(217, 155, 82, 0.11)" : "rgba(148, 163, 184, 0.07)";
      ctx.lineWidth = 1;
      const gridStep = 28;
      for (let gx = (cx % gridStep); gx < width; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = (cy % gridStep); gy < height; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Draw subtle pizza-box border frame in Flat mode
      if (viewMode === "flat") {
        ctx.strokeStyle = "rgba(217, 155, 82, 0.35)";
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(14, 14, width - 28, height - 28);
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(251, 191, 36, 0.55)";
        ctx.font = "700 10px ui-monospace, monospace";
        ctx.textAlign = "left";
        ctx.fillText("FLAT PIZZA BOX MODE — TAP ANY HOLE TO CYCLE BOLT STATUS", 24, 30);
      }

      // Plate 3D geometry
      const depth = plate.plateDepth;
      const topPts = plate.outline.map(([ox, oy]) => proj(ox, oy, 0));
      const botPts = plate.outline.map(([ox, oy]) => proj(ox, oy, -depth));

      // Drop shadow under plate
      ctx.save();
      ctx.beginPath();
      botPts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y + 12);
        else ctx.lineTo(pt.x, pt.y + 12);
      });
      ctx.closePath();
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fill();
      ctx.restore();

      // Extruded machined side walls (painter's sorted by depth)
      if (Math.abs(cam.pitch) > 0.04 || Math.abs(cam.yaw) > 0.04) {
        const sides = plate.outline.map((_, idx) => {
          const next = (idx + 1) % plate.outline.length;
          const avgDepth =
            (topPts[idx].depth + topPts[next].depth + botPts[idx].depth + botPts[next].depth) / 4;
          return { idx, next, avgDepth };
        });
        sides.sort((a, b) => a.avgDepth - b.avgDepth);

        for (const s of sides) {
          ctx.beginPath();
          ctx.moveTo(topPts[s.idx].x, topPts[s.idx].y);
          ctx.lineTo(topPts[s.next].x, topPts[s.next].y);
          ctx.lineTo(botPts[s.next].x, botPts[s.next].y);
          ctx.lineTo(botPts[s.idx].x, botPts[s.idx].y);
          ctx.closePath();
          const shade = Math.max(24, Math.min(68, Math.round(46 + s.avgDepth * 16)));
          ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 14})`;
          ctx.fill();
          ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Top machined aluminum face
      ctx.beginPath();
      topPts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      const plateGrad = ctx.createLinearGradient(cx - 160, cy - 120, cx + 160, cy + 120);
      if (viewMode === "flat") {
        plateGrad.addColorStop(0, "#2f2a24");
        plateGrad.addColorStop(0.5, "#26221d");
        plateGrad.addColorStop(1, "#1e1a16");
      } else {
        plateGrad.addColorStop(0, "#3a4454");
        plateGrad.addColorStop(0.5, "#28313e");
        plateGrad.addColorStop(1, "#1e2530");
      }
      ctx.fillStyle = plateGrad;
      ctx.fill();
      ctx.strokeStyle = viewMode === "flat" ? "#d97706" : "#64748b";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Machined plate features (bores, rings, slots, rectangles)
      const drawCircleOnPlate = (
        fx: number,
        fy: number,
        r: number,
        z: number,
        fill: string | null,
        stroke: string | null,
        lw = 1.5
      ) => {
        const segs = 28;
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const pt = proj(fx + Math.cos(a) * r, fy + Math.sin(a) * r, z);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw;
          ctx.stroke();
        }
      };

      for (const feat of plate.features) {
        const accentFill =
          feat.accent === "bore"
            ? "#0f141c"
            : feat.accent === "warning"
            ? "rgba(249, 115, 22, 0.22)"
            : feat.accent === "copper"
            ? "rgba(217, 119, 6, 0.28)"
            : feat.accent === "dark"
            ? "#131922"
            : "rgba(148, 163, 184, 0.15)";
        const accentStroke =
          feat.accent === "warning"
            ? "#fb923c"
            : feat.accent === "copper"
            ? "#f59e0b"
            : "rgba(148, 163, 184, 0.45)";

        if (feat.type === "ring" && feat.r) {
          drawCircleOnPlate(feat.x, feat.y, feat.r, 0.005, "rgba(148,163,184,0.16)", accentStroke, 1.5);
          if (feat.rInner) {
            drawCircleOnPlate(feat.x, feat.y, feat.rInner, 0.006, "#0b0e14", "#475569", 1.2);
          }
        } else if ((feat.type === "circle" || feat.type === "arc") && feat.r) {
          drawCircleOnPlate(feat.x, feat.y, feat.r, 0.005, accentFill, accentStroke, 1.5);
        } else if ((feat.type === "rect" || feat.type === "slot") && feat.w && feat.h) {
          const hw = feat.w / 2;
          const hh = feat.h / 2;
          const corners = [
            proj(feat.x - hw, feat.y - hh, 0.005),
            proj(feat.x + hw, feat.y - hh, 0.005),
            proj(feat.x + hw, feat.y + hh, 0.005),
            proj(feat.x - hw, feat.y + hh, 0.005),
          ];
          ctx.beginPath();
          corners.forEach((c, idx) => (idx === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
          ctx.closePath();
          ctx.fillStyle = accentFill;
          ctx.fill();
          ctx.strokeStyle = accentStroke;
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }

        if (feat.label) {
          const lblPos = proj(feat.x, feat.y, 0.01);
          ctx.fillStyle =
            feat.accent === "warning" ? "#fdba74" : "rgba(226, 232, 240, 0.72)";
          ctx.font = "700 10px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(feat.label, lblPos.x, lblPos.y);
        }
      }

      // Draw threaded holes on the plate surface for every bolt
      for (const bolt of plate.bolts) {
        drawCircleOnPlate(bolt.x, bolt.y, 0.055, 0.008, "#090c10", "#475569", 1.2);
      }

      // Depth-sort bolts back-to-front so nearer bolts overlap cleanly
      const boltRenderList = plate.bolts.map((bolt) => {
        const lift = boltLiftRef.current[bolt.id] ?? 0;
        const basePt = proj(bolt.x, bolt.y, 0.01);
        const headZ = 0.06 + lift;
        const headPt = proj(bolt.x, bolt.y, headZ);
        return { bolt, lift, basePt, headPt };
      });

      boltRenderList.sort((a, b) => a.headPt.depth - b.headPt.depth);

      const newHits: BoltHitTarget[] = [];
      const pulse = 0.5 + 0.5 * Math.sin(timeMs / 240);

      for (const item of boltRenderList) {
        const { bolt, lift, basePt, headPt } = item;
        const status = boltStatuses[bolt.id] ?? "in-bike";
        const meta = getBoltStatusMeta(status);
        const isSelected = activeBolt?.id === bolt.id;

        // If lifted out ("on-box" or "finger-tight"), draw dashed extraction guide + 3D threaded shank!
        if (lift > 0.03) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(basePt.x, basePt.y);
          ctx.lineTo(headPt.x, headPt.y);
          ctx.strokeStyle =
            status === "on-box"
              ? "rgba(249, 115, 22, 0.7)"
              : "rgba(56, 189, 248, 0.65)";
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.setLineDash([]);

          // Draw proportional bolt shank cylinder hanging under head
          const shankLen = Math.min(lift, 0.14 + bolt.shankRatio * 0.2);
          const tipPt = proj(bolt.x, bolt.y, Math.max(0.01, 0.06 + lift - shankLen));
          ctx.beginPath();
          ctx.moveTo(headPt.x, headPt.y);
          ctx.lineTo(tipPt.x, tipPt.y);
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = Math.max(4, headPt.scale * 0.042);
          ctx.lineCap = "round";
          ctx.stroke();

          // Thread ribs on shank
          ctx.beginPath();
          ctx.moveTo(headPt.x, headPt.y);
          ctx.lineTo(tipPt.x, tipPt.y);
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = Math.max(2, headPt.scale * 0.02);
          ctx.setLineDash([2, 2]);
          ctx.stroke();
          ctx.restore();
        }

        // Hex bolt head geometry
        const hexRadius = Math.max(12, Math.min(20, headPt.scale * 0.088));

        // Selection halo ring
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(headPt.x, headPt.y, hexRadius + 5 + pulse * 3, 0, Math.PI * 2);
          ctx.strokeStyle = seqPlaying
            ? `rgba(249, 115, 22, ${0.65 + pulse * 0.35})`
            : "rgba(251, 146, 60, 0.9)";
          ctx.lineWidth = 2.6;
          ctx.stroke();
        }

        // Hex head extruded skirt (subtle 3D thickness)
        const drawHex = (hx: number, hy: number, r: number) => {
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3 - Math.PI / 6;
            const px = hx + Math.cos(a) * r;
            const py = hy + Math.sin(a) * r * (viewMode === "flat" ? 1 : Math.max(0.65, Math.cos(cam.pitch * 0.65)));
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        };

        // Washer flange
        drawHex(headPt.x, headPt.y + 3, hexRadius * 1.05);
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fill();

        // Top hex cap
        drawHex(headPt.x, headPt.y, hexRadius);
        ctx.fillStyle = meta.hexFill;
        ctx.fill();
        ctx.strokeStyle = isSelected ? "#ffffff" : meta.hexStroke;
        ctx.lineWidth = isSelected ? 2.2 : 1.4;
        ctx.stroke();

        // Order number (or checkmark when torqued)
        ctx.fillStyle = status === "in-bike" ? "#0f172a" : "#06100a";
        ctx.font = `800 ${hexRadius >= 15 ? 11 : 10}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const badgeText = status === "torqued" ? "✓" : String(bolt.order);
        ctx.fillText(badgeText, headPt.x, headPt.y + 0.5);

        // One-time-use / LH small corner pip
        if (bolt.oneTimeUse || bolt.leftHandThread) {
          ctx.beginPath();
          ctx.arc(headPt.x + hexRadius * 0.72, headPt.y - hexRadius * 0.72, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = bolt.leftHandThread ? "#a855f7" : "#ef4444";
          ctx.fill();
          ctx.strokeStyle = "#0b0d10";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        newHits.push({
          id: bolt.id,
          sx: headPt.x,
          sy: headPt.y,
          depth: headPt.depth,
          radius: Math.max(22, hexRadius + 7),
        });
      }

      hitTargetsRef.current = newHits;
      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
  }, [plate, boltStatuses, activeBolt?.id, viewMode, seqPlaying]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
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
      if (viewMode === "flat") setViewMode("3d");
      camRef.current.targetYaw += dx * 0.0085;
      camRef.current.targetPitch = Math.max(
        0.0,
        Math.min(1.22, camRef.current.targetPitch + dy * 0.0075)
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

      // Pick topmost (highest depth) bolt within tap radius
      let best: BoltHitTarget | null = null;
      for (const t of hitTargetsRef.current) {
        const dist = Math.hypot(px - t.sx, py - t.sy);
        if (dist <= t.radius) {
          if (!best || t.depth > best.depth) {
            best = t;
          }
        }
      }
      if (best) {
        setSeqPlaying(false);
        onSelectBolt(best.id);
      }
    }
  };

  const torquedCount = sortedBolts.filter(
    (b) => (boltStatuses[b.id] ?? "in-bike") === "torqued"
  ).length;
  const onBoxCount = sortedBolts.filter(
    (b) => (boltStatuses[b.id] ?? "in-bike") === "on-box"
  ).length;

  const activeStatus: BoltStatus = activeBolt
    ? boltStatuses[activeBolt.id] ?? "in-bike"
    : "in-bike";
  const activeStatusMeta = getBoltStatusMeta(activeStatus);
  const nextMeta = getBoltStatusMeta(nextBoltStatus(activeStatus));

  return (
    <div className="rounded-xl border border-garage-border bg-garage-card overflow-hidden print-surface">
      {/* Viewer Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-garage-border bg-garage-surface no-print">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/30 shrink-0">
            <CubeIcon className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-white truncate">
              {viewMode === "assembly"
                ? `3D Parts Diagram — ${plate.title}`
                : `3D Digital Pizza Box — ${plate.title}`}
            </h3>
            <p className="text-xs text-garage-muted truncate">
              {viewMode === "assembly"
                ? "Simplified 3D exploded mechanical stack · Drag to orbit · Tap any layer"
                : plate.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* 3-Way View Mode Toggle: 3D Parts / 3D Bolts / Flat Pizza Box */}
          <div className="inline-flex rounded-lg bg-garage-bg p-0.5 border border-garage-border">
            <button
              type="button"
              onClick={() => toggleViewMode("assembly")}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition ${
                viewMode === "assembly"
                  ? "bg-orange-500 text-black"
                  : "text-orange-200 hover:text-white"
              }`}
            >
              3D Parts View
            </button>
            <button
              type="button"
              onClick={() => toggleViewMode("3d")}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition ${
                viewMode === "3d"
                  ? "bg-orange-500 text-black"
                  : "text-garage-muted hover:text-white"
              }`}
            >
              3D Bolts
            </button>
            <button
              type="button"
              onClick={() => toggleViewMode("flat")}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition ${
                viewMode === "flat"
                  ? "bg-orange-500 text-black"
                  : "text-garage-muted hover:text-white"
              }`}
            >
              Flat Pizza Box
            </button>
          </div>

          {viewMode !== "assembly" && (
            <>
              <button
                type="button"
                onClick={onPullAllOut}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-orange-500/15 hover:bg-orange-500/25 text-orange-300 border border-orange-500/40 transition"
              >
                Pull All Out
              </button>

              <button
                type="button"
                onClick={() => setSeqPlaying((v) => !v)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition ${
                  seqPlaying
                    ? "bg-amber-500 text-black border-amber-400"
                    : "bg-garage-elevated hover:bg-slate-700 text-slate-100 border-garage-border"
                }`}
              >
                {seqPlaying ? "⏸ Stop Seq" : "▶ Torque Seq"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSeqPlaying(false);
                  onResetBolts();
                }}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-garage-elevated hover:bg-slate-700 text-slate-300 border border-garage-border transition"
              >
                Reset Bolts
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onPrintSheet}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-garage-elevated hover:bg-slate-700 text-slate-100 border border-garage-border transition"
          >
            <PrintIcon className="w-3.5 h-3.5" />
            Print Sheet
          </button>
        </div>
      </div>

      {/* Mode A: 3D Exploded Parts Assembly View (lazy-loaded on demand) */}
      {viewMode === "assembly" ? (
        <Suspense
          fallback={
            <div className="h-[360px] flex items-center justify-center text-xs text-garage-muted bg-garage-bg">
              Loading 3D parts diagram…
            </div>
          }
        >
          <PartsAssembly3D projectId={projectId} />
        </Suspense>
      ) : (
        <>
          {/* Main Split: 3D Canvas + Live Bolt Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 no-print">
        {/* Interactive Canvas Area */}
        <div className="lg:col-span-7 relative border-b lg:border-b-0 lg:border-r border-garage-border">
          <div
            ref={containerRef}
            className="relative w-full h-[330px] sm:h-[390px] touch-none select-none"
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full block cursor-grab active:cursor-grabbing"
              aria-label={`Interactive 3D bolt plate viewer for ${plate.title}`}
            />

            {/* Zoom & Reset Controls */}
            <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleZoom(-0.18)}
                className="w-9 h-9 rounded-lg bg-garage-bg/90 hover:bg-garage-elevated text-white font-bold text-base border border-garage-border shadow"
                aria-label="Zoom out"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => handleZoom(0.18)}
                className="w-9 h-9 rounded-lg bg-garage-bg/90 hover:bg-garage-elevated text-white font-bold text-base border border-garage-border shadow"
                aria-label="Zoom in"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => toggleViewMode(viewMode)}
                className="px-2.5 h-9 rounded-lg bg-garage-bg/90 hover:bg-garage-elevated text-xs font-semibold text-slate-200 border border-garage-border shadow"
              >
                Center
              </button>
            </div>

            {/* Live Legend Pill */}
            <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2 text-[11px] bg-garage-bg/85 px-2.5 py-1.5 rounded-lg border border-garage-border/80">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> In Bike
              </span>
              <span className="inline-flex items-center gap-1 text-orange-300">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> On Box ({onBoxCount})
              </span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Finger
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Torqued ({torquedCount}/{sortedBolts.length})
              </span>
            </div>

            <div className="absolute top-2.5 right-3 text-[11px] text-slate-400 bg-garage-bg/75 px-2 py-0.5 rounded border border-garage-border/60 pointer-events-none">
              Drag to orbit · Scroll to zoom · Tap bolt
            </div>
          </div>
        </div>

        {/* Selected Bolt Inspector Panel */}
        <div className="lg:col-span-5 p-4 flex flex-col justify-between bg-garage-card gap-4">
          {activeBolt ? (
            <>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-orange-500 text-black font-extrabold text-xs font-mono">
                        #{activeBolt.order}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wide text-orange-300">
                        {activeBolt.group}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-white mt-1">
                      {activeBolt.label}
                    </h4>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-bold border shrink-0 ${activeStatusMeta.badgeClass}`}
                  >
                    {activeStatusMeta.shortLabel}
                  </span>
                </div>

                {/* Big Torque Readout */}
                <div className="rounded-lg bg-garage-bg border border-garage-border p-3">
                  <div className="text-[11px] uppercase tracking-wider text-garage-muted font-semibold">
                    Torque Spec ({torqueUnit})
                  </div>
                  <div className="text-xl sm:text-2xl font-extrabold font-mono text-orange-400 mt-0.5 leading-snug">
                    {formatTorqueSpec(activeBolt.torque, torqueUnit)}
                  </div>
                  {activeBolt.torque.displayNote && (
                    <div className="text-xs text-slate-300 mt-1">
                      {activeBolt.torque.displayNote}
                    </div>
                  )}
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-garage-surface border border-garage-border p-2.5">
                    <div className="text-garage-muted">Socket / Tool</div>
                    <div className="font-mono font-bold text-white mt-0.5">
                      {activeBolt.socket}
                    </div>
                  </div>
                  <div className="rounded-lg bg-garage-surface border border-garage-border p-2.5">
                    <div className="text-garage-muted">Threadlocker</div>
                    <div className="mt-1">
                      <span
                        className={`inline-block px-2 py-0.5 rounded border text-xs font-bold ${getThreadlockerBadgeClass(
                          activeBolt.threadlocker
                        )}`}
                      >
                        {activeBolt.threadlocker}
                      </span>
                    </div>
                  </div>
                  <div className="col-span-2 rounded-lg bg-garage-surface border border-garage-border p-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-garage-muted">Shank / Hardware Note</div>
                      <div className="font-medium text-slate-100 mt-0.5">
                        {activeBolt.shankNote}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {activeBolt.oneTimeUse && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/50">
                          ONE-TIME USE
                        </span>
                      )}
                      {activeBolt.leftHandThread && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/50">
                          LH THREAD
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {(activeBolt.warning || activeBolt.torque.varianceWarning) && (
                  <div className="rounded-lg bg-red-950/50 border border-red-500/50 p-2.5 text-xs text-red-200 space-y-1">
                    {activeBolt.warning && (
                      <p>
                        <strong className="text-red-300">Watch-Out:</strong> {activeBolt.warning}
                      </p>
                    )}
                    {activeBolt.torque.varianceWarning && (
                      <p>
                        <strong className="text-amber-300">Model/Kit Variance:</strong>{" "}
                        {activeBolt.torque.varianceWarning}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Big Garage Tap-to-Cycle Status Button */}
              <div className="space-y-2 pt-2 border-t border-garage-border">
                <button
                  type="button"
                  onClick={() => onCycleBoltStatus(activeBolt.id)}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base border transition active:scale-[0.99] shadow-md ${activeStatusMeta.buttonClass}`}
                >
                  Status: {activeStatusMeta.label} — Tap for &ldquo;{nextMeta.label}&rdquo;
                </button>
                <div className="flex items-center justify-between text-[11px] text-garage-muted px-1">
                  <span>In Bike → On Pizza Box → Finger Tight → Torqued ✓</span>
                  <span className="font-mono">
                    {torquedCount}/{sortedBolts.length} done
                  </span>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Synced Torque-Order Organizer Tray */}
      <div className="border-t border-garage-border bg-garage-surface p-3 sm:p-4 no-print">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-garage-muted">
            Torque-Order Organizer Tray (Tap to Inspect · Double-Tap or Use Button to Cycle)
          </h4>
          <span className="text-xs font-mono text-emerald-400 font-semibold">
            {torquedCount} / {sortedBolts.length} Torqued
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2">
          {sortedBolts.map((bolt) => {
            const st = boltStatuses[bolt.id] ?? "in-bike";
            const meta = getBoltStatusMeta(st);
            const isSelected = activeBolt?.id === bolt.id;
            return (
              <button
                key={bolt.id}
                type="button"
                onClick={() => {
                  setSeqPlaying(false);
                  if (isSelected) {
                    onCycleBoltStatus(bolt.id);
                  } else {
                    onSelectBolt(bolt.id);
                  }
                }}
                className={`text-left p-2.5 rounded-lg border transition min-h-[68px] flex flex-col justify-between ${
                  isSelected
                    ? "bg-orange-500/15 border-orange-400 ring-1 ring-orange-400/60"
                    : "bg-garage-card hover:bg-garage-elevated border-garage-border"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-extrabold text-orange-400">
                    #{bolt.order}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${meta.badgeClass}`}
                  >
                    {meta.shortLabel}
                  </span>
                </div>
                <div className="text-xs font-semibold text-white truncate mt-1">
                  {bolt.label}
                </div>
                <div className="text-[11px] font-mono text-garage-muted truncate">
                  {formatTorqueSpec(bolt.torque, torqueUnit)}
                </div>
              </button>
            );
          })}
        </div>
      </div>
        </>
      )}

      {/* Print-Only Shop Torque Sheet for this Plate */}
      <div className="print-only p-4">
        <h3 className="text-base font-bold mb-2">
          Fastener Torque Sequence — {plate.title} ({torqueUnit})
        </h3>
        <table className="print-table text-xs">
          <thead>
            <tr>
              <th>#</th>
              <th>Group</th>
              <th>Fastener</th>
              <th>Torque ({torqueUnit})</th>
              <th>Tool</th>
              <th>Locker</th>
              <th>Shank / Note</th>
              <th>✓</th>
            </tr>
          </thead>
          <tbody>
            {sortedBolts.map((bolt) => (
              <tr key={bolt.id}>
                <td className="font-mono font-bold">{bolt.order}</td>
                <td>{bolt.group}</td>
                <td className="font-semibold">
                  {bolt.label}
                  {bolt.oneTimeUse ? " [NEW ONLY]" : ""}
                  {bolt.leftHandThread ? " [LH]" : ""}
                </td>
                <td className="font-mono">{formatTorqueSpec(bolt.torque, torqueUnit)}</td>
                <td className="font-mono">{bolt.socket}</td>
                <td>{bolt.threadlocker}</td>
                <td>{bolt.shankNote}</td>
                <td className="text-center">☐</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
