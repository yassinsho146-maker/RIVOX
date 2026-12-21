import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://communes.pages.dev/data/v1/attributes";
const [communes, sourceRegions] = await Promise.all(["communes", "regions"].map(async (name) => {
  const response = await fetch(`${base}/${name}.json`);
  if (!response.ok) throw new Error(`Téléchargement ${name} : HTTP ${response.status}`);
  return response.json();
}));

const regions = sourceRegions.map((region) => ({ code: region.code, name: region.name.fr }));
const priority = { city: 0, centre: 1, commune: 2 };
const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr").trim();
const unique = new Map();
function add(name, regionCode, type) {
  if (!name?.trim()) return;
  const key = `${regionCode}:${normalize(name)}`;
  const previous = unique.get(key);
  if (!previous || priority[type] < priority[previous.type]) unique.set(key, { name: name.trim(), regionCode, type });
}
for (const commune of communes) {
  add(commune.name.fr, commune.parents.region, commune.type === "urban" ? "city" : "commune");
  for (const centre of commune.urbanCentres || []) add(centre.name, commune.parents.region, "centre");
}
const locations = [...unique.values()].sort((a, b) => a.name.localeCompare(b.name, "fr") || a.regionCode.localeCompare(b.regionCode));
const required = ["Casablanca", "Rabat", "Marrakech", "Tanger", "Agadir", "Fès", "Meknès", "Oujda", "Laâyoune", "Dakhla", "Tétouan", "El Jadida", "Safi", "Nador", "Kénitra"];
for (const name of required) if (!locations.some((location) => normalize(location.name) === normalize(name))) throw new Error(`Ville manquante : ${name}`);
if (regions.length !== 12 || communes.length !== 1503) throw new Error("Le référentiel a changé ; vérifier la source avant publication.");
const output = { source: `${base}/communes.json`, regions, locations };
await fs.writeFile(path.join(root, "src", "data", "moroccan-geography.json"), JSON.stringify(output));
const cityNames = new Set(locations.filter((item) => item.type !== "commune").map((item) => normalize(item.name)));
console.log(`${regions.length} régions · ${cityNames.size} villes/centres urbains uniques · ${locations.length} localités avec région`);
