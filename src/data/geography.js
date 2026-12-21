import geography from "./moroccan-geography.json";
import { normalizeLocationName } from "../utils/location";

export const regions = geography.regions;
export const locations = geography.locations;
export const urbanLocations = locations.filter((location) => location.type !== "commune");
export const cityCount = new Set(urbanLocations.map((location) => normalizeLocationName(location.name))).size;

export function locationsInRegion(regionCode = "") {
  return regionCode ? locations.filter((location) => location.regionCode === regionCode) : locations;
}

export function findLocations(name, regionCode = "") {
  const normalized = normalizeLocationName(name);
  if (!normalized) return [];
  return locationsInRegion(regionCode).filter((location) => normalizeLocationName(location.name) === normalized);
}

export function regionForCity(name) {
  const matches = findLocations(name);
  return matches.length === 1 ? matches[0].regionCode : "";
}

export function regionName(regionCode) {
  return regions.find((region) => region.code === regionCode)?.name || "Maroc";
}

export function validateLocation(name, regionCode = "") {
  if (!name.trim()) return "";
  const matches = findLocations(name, regionCode);
  if (!matches.length) return "Choisissez une ville ou une commune présente dans la liste.";
  if (!regionCode && matches.length > 1) return "Précisez la région pour distinguer cette localité.";
  return "";
}
