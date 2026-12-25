import enginesRaw from "./engines.json";
import bikesRaw from "./bikes.json";
import bulletinsRaw from "./bulletins.json";
import dtcsRaw from "./dtcs.json";
import projectsEngineRaw from "./projects-engine.json";
import projectsExhaustRaw from "./projects-exhaust.json";
import projectsMaintenanceRaw from "./projects-maintenance.json";
import projectsChassisRaw from "./projects-chassis.json";
import type {
  BikeModel,
  DiyProject,
  DtcEntry,
  EngineVariant,
  ServiceBulletin,
} from "../types/service";

export const ENGINES = enginesRaw as EngineVariant[];
export const BIKES = bikesRaw as BikeModel[];
export const BULLETINS = bulletinsRaw as ServiceBulletin[];
export const DTCS = dtcsRaw as DtcEntry[];

export const PROJECTS: DiyProject[] = [
  ...(projectsEngineRaw as DiyProject[]),
  ...(projectsExhaustRaw as DiyProject[]),
  ...(projectsMaintenanceRaw as DiyProject[]),
  ...(projectsChassisRaw as DiyProject[]),
].sort((a, b) => a.number - b.number);

/** Default selected bike on first load MUST be an M8 107 */
export const DEFAULT_BIKE_ID = "flhr-107-2017-2020";

export function getBikeById(id: string): BikeModel {
  return BIKES.find((b) => b.id === id) ?? BIKES[0];
}

export function getEngineById(id: string): EngineVariant | undefined {
  return ENGINES.find((e) => e.id === id);
}

export { getAssemblyForProject, PROJECT_ASSEMBLIES } from "./assemblies";

export function getBulletinsForBike(bike: BikeModel): ServiceBulletin[] {
  return BULLETINS.filter((b) => bike.bulletinIds.includes(b.id));
}
