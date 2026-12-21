import { locationsInRegion, regionName, regions } from "../../data/geography";

export function RegionField({ id, value, onChange, className = "search-field" }) {
  return <div className={className}>
    <label htmlFor={id}>Région</label>
    <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">Toutes les régions</option>
      {regions.map((region) => <option key={region.code} value={region.code}>{region.name}</option>)}
    </select>
  </div>;
}

export function CityField({ id, value, onChange, regionCode, className = "search-field", error = "" }) {
  const listId = `${id}-locations`;
  const suggestions = locationsInRegion(regionCode);
  return <div className={className}>
    <label htmlFor={id}>Ville ou commune</label>
    <input id={id} list={listId} value={value} onChange={(event) => onChange(event.target.value)} placeholder="Ex. Agadir, Laâyoune…" autoComplete="address-level2" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
    <datalist id={listId}>{suggestions.map((location) => <option key={`${location.regionCode}-${location.name}`} value={location.name} label={regionName(location.regionCode)} />)}</datalist>
    {error && <span id={`${id}-error`} className="field-error">{error}</span>}
  </div>;
}
