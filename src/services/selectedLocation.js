const KEY = "rivox-selected-location-v1";

export function readSelectedLocation() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "null");
    return value && typeof value.city === "string" && typeof value.regionCode === "string"
      ? { city: value.city, regionCode: value.regionCode } : { city: "", regionCode: "" };
  } catch {
    return { city: "", regionCode: "" };
  }
}

export function saveSelectedLocation(city, regionCode) {
  try { localStorage.setItem(KEY, JSON.stringify({ city, regionCode })); } catch { return; }
}
