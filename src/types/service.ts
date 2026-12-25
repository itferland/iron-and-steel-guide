export type TorqueUnit = "ft-lbs" | "in-lbs" | "N·m";

export type Displacement = 107 | 114 | 117 | 121;

export type ChassisFamily = "Softail" | "Touring" | "CVO" | "Trike";

export type CoolingType = "Oil-Cooled" | "Twin-Cooled" | "Liquid-Cooled Heads";

export type PrimaryWidth = "Standard" | "Wide";

export type ClutchType = "Hydraulic" | "Cable";

export type DiagPortType = "Gray 6-Pin (CAN-bus)" | "Red 6-Pin (Euro-5 CAN-bus)";

export type DashSystemType = "Classic CAN-bus / Softail" | "Skyline OS (12.3\" TFT)";

export type ProjectCategory =
  | "Engine & Power"
  | "Exhaust & Tune"
  | "Maintenance"
  | "Controls & Chassis";

export type ThreadlockerType =
  | "None"
  | "Blue 243"
  | "Red 262"
  | "Pipe Sealant"
  | "Anti-Seize";

export type BoltStatus = "in-bike" | "on-box" | "finger-tight" | "torqued";

export type AppTab = "projects" | "fluids" | "engines" | "torque" | "dtc";

export interface EngineVariant {
  id: string;
  name: string;
  shortName: string;
  displacement: Displacement;
  cc: number;
  boreIn: string;
  strokeIn: string;
  compressionRatio: string;
  years: string;
  chassisFamilies: ChassisFamily[];
  cooling: CoolingType;
  primaryWidth: PrimaryWidth;
  vvt: boolean;
  exampleModels: string;
  notes: string;
}

export interface FluidCapacities {
  engineOilRefillQt: string;
  engineOilDryQt: string;
  engineOilSpec: string;
  transmissionRefillOz: string;
  transmissionDryOz: string;
  transmissionSpec: string;
  primaryRefillOz: string;
  primaryDryOz: string;
  primarySpec: string;
  coolantQt: string | null;
  coolantSpec: string | null;
  brakeFluidSpec: string;
  hydraulicClutchFluid: string | null;
  forkOilNote: string;
}

export interface ServiceParts {
  oilFilterBlack: string;
  oilFilterChrome: string;
  drainPlugORing: string;
  derbyGasketNote: string;
  sparkPlugRef: string;
  sparkPlugCount: number;
  sparkPlugGapIn: string;
  rearAxleTorqueNote: string;
}

export interface BikeModel {
  id: string;
  name: string;
  modelCode: string;
  yearRange: string;
  yearStart: number;
  yearEnd: number;
  engineId: string;
  displacement: Displacement;
  chassisFamily: ChassisFamily;
  cooling: CoolingType;
  primaryWidth: PrimaryWidth;
  clutchType: ClutchType;
  diagPort: DiagPortType;
  dashSystem: DashSystemType;
  tireSizeFront: string;
  tireSizeRear: string;
  tirePsiCold: string;
  fluids: FluidCapacities;
  parts: ServiceParts;
  bulletinIds: string[];
  notes: string;
}

export interface ServiceBulletin {
  id: string;
  code: string;
  title: string;
  date: string;
  severity: "warning" | "info" | "critical";
  appliesSummary: string;
  details: string;
}

export interface TorqueStage {
  label?: string;
  baseUnit?: "ft-lbs" | "in-lbs";
  min?: number;
  max?: number;
  action?: string;
}

export interface BoltTorqueSpec {
  baseUnit: "ft-lbs" | "in-lbs";
  min?: number;
  max?: number;
  stages?: TorqueStage[];
  displayNote?: string;
  varianceWarning?: string;
}

export interface BoltSpec {
  id: string;
  order: number;
  group: string;
  label: string;
  /** Normalized plate coordinates in [-1, 1] */
  x: number;
  y: number;
  /** Relative shank length 0.5 (short) to 1.8 (long) for 3D rendering */
  shankRatio: number;
  shankNote: string;
  socket: string;
  threadlocker: ThreadlockerType;
  oneTimeUse?: boolean;
  leftHandThread?: boolean;
  torque: BoltTorqueSpec;
  warning?: string;
}

export interface PlateFeature {
  type: "circle" | "ring" | "rect" | "slot" | "arc" | "tube";
  x: number;
  y: number;
  r?: number;
  rInner?: number;
  w?: number;
  h?: number;
  angle?: number;
  label?: string;
  accent?: "bore" | "machined" | "copper" | "warning" | "dark";
}

export interface PlateLayout {
  shape:
    | "cam-plate"
    | "intake-manifold"
    | "primary-cover"
    | "clutch-hub"
    | "cylinder-head"
    | "exhaust-header"
    | "oil-pan-derby"
    | "battery-tray"
    | "spark-head"
    | "coolant-pump"
    | "clutch-perch"
    | "rear-swingarm"
    | "drive-sprocket"
    | "wheel-hub"
    | "riser-clamp"
    | "brake-rotor"
    | "fork-triple"
    | "steering-neck"
    | "shock-mount"
    | "switch-housing";
  title: string;
  subtitle: string;
  aspect: number; // width / height ratio
  plateDepth: number; // 0.14 to 0.28
  outline: Array<[number, number]>; // polygon vertices in [-1, 1]
  features: PlateFeature[];
  bolts: BoltSpec[];
}

export interface ProjectBanner {
  severity: "critical" | "warning" | "info";
  title: string;
  body: string;
  dynamicRule?: "coolant-check" | "clutch-hydraulic-check" | "trike-fallaway-check" | "rear-shock-family";
}

export interface ProjectPartItem {
  name: string;
  specOrPart: string;
  bikeAwareKey?:
    | "oilFilter"
    | "engineOil"
    | "transmissionOil"
    | "primaryOil"
    | "coolant"
    | "sparkPlugs"
    | "drainORings"
    | "brakeFluid"
    | "hydraulicClutch";
  note?: string;
}

export interface DiyProject {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  category: ProjectCategory;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estTime: string;
  summary: string;
  banner?: ProjectBanner;
  specialWidget?: "multimeter-table" | "dot-decoder";
  tools: string[];
  parts: ProjectPartItem[];
  tips: string[];
  steps: string[];
  plate: PlateLayout;
}

export interface DtcEntry {
  code: string;
  module: "ECM" | "BCM" | "ABS" | "SPDO" | "RAD";
  title: string;
  likelyCauses: string[];
  quickChecks: string[];
}

export interface ProjectProgressState {
  bolts: Record<string, BoltStatus>;
  tools: Record<string, boolean>;
  steps: Record<string, boolean>;
}

export type AssemblyPrimitiveKind =
  | "box"
  | "cylinder"
  | "ring"
  | "gear"
  | "coil"
  | "pipe"
  | "extrude"
  | "revolve"
  | "cam-lobe"
  | "chain";

export type PartMaterialTone =
  | "aluminum"
  | "steel"
  | "dark-iron"
  | "copper"
  | "gasket"
  | "chrome"
  | "orange"
  | "red"
  | "blue"
  | "rubber"
  | "fluid"
  | "porcelain"
  | "brass";

export interface AssemblyShape {
  kind: AssemblyPrimitiveKind;
  /** Local offset relative to the part's assembled origin */
  x?: number;
  y?: number;
  z?: number;
  /** Optional local Euler rotations (radians) for V-twin 45° angles, angled O2 bungs, etc. */
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  /** Dimensions depending on kind */
  w?: number;
  h?: number;
  d?: number;
  r?: number;
  rInner?: number;
  length?: number;
  teeth?: number;
  turns?: number;
  axis?: "x" | "y" | "z";
  /** Extruded 2D polygon contour in XY (for contoured Harley covers, plates, calipers, tanks) */
  polygon?: Array<[number, number]>;
  /** Optional bevel inset for extruded cast/CNC parts (0..0.3) */
  bevel?: number;
  /** Turned lathe profile: [axialPos, radius] pairs (spark plugs, O2 sensors, filters, mufflers) */
  profile?: Array<[number, number]>;
  /** Cam lobe nose phase angle (rad) & extra lift */
  phase?: number;
  lift?: number;
  /** Closed chain / belt loop wrapping two sprocket centers [x1, y1, r1, x2, y2, r2] */
  loop?: [number, number, number, number, number, number];
  /** Pipe path waypoints in local coords */
  points?: Array<[number, number, number]>;
  tone: PartMaterialTone;
}

export interface AssemblyPart {
  id: string;
  order: number;
  name: string;
  shortLabel: string;
  role: string;
  installNote: string;
  warning?: string;
  /** Assembled base position */
  basePos: [number, number, number];
  /** Offset added when explodeAmount = 1.0 */
  explodeOffset: [number, number, number];
  shapes: AssemblyShape[];
}

export interface ProjectAssembly {
  projectId: string;
  title: string;
  subtitle: string;
  defaultYaw?: number;
  defaultPitch?: number;
  explodeAxisHint: string;
  parts: AssemblyPart[];
}
