import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { categories, categoryForSearch, matchesService, professionals, servesLocation } from "../data/catalog";
import { regionForCity, regionName, validateLocation } from "../data/geography";
import { readSelectedLocation, saveSelectedLocation } from "../services/selectedLocation";
import { CityField, RegionField } from "../components/common/LocationFields";
import { ProfessionalCard } from "../components/common/ProfessionalCard";
import { IconSlot } from "../components/common/Icon";

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("service") || "");
  const [city, setCity] = useState(() => searchParams.get("ville") || readSelectedLocation().city);
  const [regionCode, setRegionCode] = useState(() => searchParams.get("region") || regionForCity(searchParams.get("ville") || "") || readSelectedLocation().regionCode);
  const [cityError, setCityError] = useState("");
  const [category, setCategory] = useState(categoryForSearch(searchParams.get("service") || ""));
  const [maxPrice, setMaxPrice] = useState(800);
  const [availability, setAvailability] = useState("all");
  const [minimumRating, setMinimumRating] = useState(0);
  const [sort, setSort] = useState("recommended");
  const [filtersOpen, setFiltersOpen] = useState(() => typeof window === "undefined" || window.innerWidth > 760);

  function submitSearch(event) {
    event.preventDefault();
    const error = validateLocation(city, regionCode);
    if (error) { setCityError(error); return; }
    const selectedRegion = regionCode || regionForCity(city);
    saveSelectedLocation(city.trim(), selectedRegion);
    setSearchParams({ ...(query.trim() ? { service: query.trim() } : {}), ...(city.trim() ? { ville: city.trim() } : {}), ...(selectedRegion ? { region: selectedRegion } : {}) });
    setCategory(categoryForSearch(query));
    setCityError("");
  }

  const results = useMemo(() => {
    const filtered = professionals.filter((professional) => {
      const matchesSearch = matchesService(professional, query, category);
      const matchesCity = servesLocation(professional, city, regionCode);
      const matchesPrice = professional.price <= Number(maxPrice);
      const matchesAvailability = availability !== "today" || professional.availability === "Aujourd’hui";
      return matchesSearch && matchesCity && matchesPrice && matchesAvailability && professional.rating >= Number(minimumRating);
    });
    if (sort === "price") filtered.sort((a, b) => a.price - b.price);
    if (sort === "rating") filtered.sort((a, b) => b.rating - a.rating);
    if (sort === "availability") filtered.sort((a, b) => ["Aujourd’hui", "Demain", "Cette semaine"].indexOf(a.availability) - ["Aujourd’hui", "Demain", "Cette semaine"].indexOf(b.availability));
    return filtered;
  }, [query, category, city, regionCode, maxPrice, availability, minimumRating, sort]);

  function resetFilters() {
    setQuery(""); setCategory(""); setMaxPrice(800); setAvailability("all"); setMinimumRating(0); setSort("recommended");
    setSearchParams({ ...(city ? { ville: city } : {}), ...(regionCode ? { region: regionCode } : {}) });
  }

  function resetSearch() {
    setQuery(""); setCity(""); setRegionCode(""); setCityError(""); setCategory(""); setMaxPrice(800); setAvailability("all"); setMinimumRating(0); setSort("recommended");
    saveSelectedLocation("", ""); setSearchParams({});
  }

  const placeLabel = city || (regionCode ? regionName(regionCode) : "tout le Maroc");

  return <>
    <div className="container page-intro">
      <div className="breadcrumbs"><Link to="/">Accueil</Link><span>›</span><span>Professionnels</span></div>
      <div className="services-heading"><div><span className="eyebrow"><span className="eyebrow-dot" /> {placeLabel}</span><h1>Un bon artisan, juste à côté.</h1><p>Comparez les profils de démonstration disponibles dans votre ville ou région. Prix indicatifs en dirhams marocains (MAD).</p></div><div className="availability-hint"><span className="status" />Disponibilités de démonstration</div></div>
      <form className="search-box" onSubmit={submitSearch} role="search" aria-label="Modifier la recherche">
        <div className="search-field"><label htmlFor="service-query">Service</label><input id="service-query" type="search" value={query} onChange={(event) => { setQuery(event.target.value); setCategory(categoryForSearch(event.target.value)); }} placeholder="Plomberie, électricité…" /></div>
        <RegionField id="service-region" value={regionCode} onChange={(value) => { setRegionCode(value); setCity(""); setCityError(""); }} />
        <CityField id="city-query" value={city} onChange={(value) => { setCity(value); setCityError(""); const matchedRegion = regionForCity(value); if (matchedRegion) setRegionCode(matchedRegion); }} regionCode={regionCode} error={cityError} />
        <button className="button button--primary" type="submit"><IconSlot name="Search" size={16} className="icon--sm" />Rechercher</button>
      </form>
    </div>

    <div className="container results-layout">
      <details className="filter-panel" open={filtersOpen} onToggle={(event) => { if (event.currentTarget.open !== filtersOpen) setFiltersOpen(event.currentTarget.open); }}>
        <summary><span className="filter-mobile-title"><IconSlot name="Filter" /> Filtres</span><span className="filter-mobile-title">Afficher / masquer</span></summary>
        <div className="filter-panel__content">
          <div className="filter-group"><h3>Catégorie</h3><select aria-label="Catégorie de service" value={category} onChange={(event) => { setCategory(event.target.value); setQuery(event.target.value); }}><option value="">Toutes les catégories</option>{categories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></div>
          <div className="filter-group"><h3>Prix indicatif · jusqu’à <span>{maxPrice} MAD</span></h3><input className="price-range" type="range" min="100" max="800" step="10" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} aria-label="Prix maximum" /></div>
          <div className="filter-group"><h3>Disponibilité</h3><label className="filter-option"><input type="radio" name="availability" checked={availability === "all"} onChange={() => setAvailability("all")} /> Toutes</label><label className="filter-option"><input type="radio" name="availability" checked={availability === "today"} onChange={() => setAvailability("today")} /> Aujourd’hui</label></div>
          <div className="filter-group"><h3>Note minimum</h3><label className="filter-option"><input type="radio" name="rating" checked={minimumRating === 0} onChange={() => setMinimumRating(0)} /> Toutes les notes</label><label className="filter-option"><input type="radio" name="rating" checked={minimumRating === 4.5} onChange={() => setMinimumRating(4.5)} /> 4,5 et plus</label></div>
          <div className="filter-group"><p className="field-help">Les résultats se mettent à jour dès que vous changez un filtre.</p><button className="button button--quiet" style={{ width: "100%", marginTop: 5 }} type="button" onClick={resetFilters}>Effacer les filtres</button></div>
        </div>
      </details>

      <section aria-label="Résultats de recherche">
        <div className="results-toolbar"><div className="chip-row">
          <button className="chip" type="button" aria-pressed={Boolean(category)} onClick={() => { const next = category ? "" : "Plomberie"; setCategory(next); setQuery(next); }}><IconSlot name="Check" size={15} />{category || "Plomberie"}</button>
          <button className="chip" type="button" aria-pressed={availability === "today"} onClick={() => setAvailability(availability === "today" ? "all" : "today")}>Disponible aujourd’hui</button>
          <button className="chip" type="button" aria-pressed={maxPrice <= 180} onClick={() => setMaxPrice(maxPrice <= 180 ? 800 : 180)}>Budget maîtrisé</button>
        </div></div>
        <div className="results-head"><strong aria-live="polite">{results.length} professionnel{results.length > 1 ? "s" : ""} · {placeLabel}</strong><select className="sort-select" aria-label="Trier les résultats" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">Recommandés</option><option value="price">Prix croissant</option><option value="rating">Meilleures notes</option><option value="availability">Disponibilité</option></select></div>
        {results.length > 0 ? <div className="results-list">{results.map((professional) => <ProfessionalCard key={professional.id} professional={professional} />)}</div> : <div className="empty-state"><div className="empty-state__icon"><IconSlot name="Search" size={24} /></div><h2>Aucun professionnel pour ces critères.</h2><p>Aucun profil fictif ne couvre actuellement {placeLabel} avec ces filtres. Essayez une autre ville, une autre catégorie ou un budget plus large.</p><button className="button button--primary" type="button" onClick={resetSearch}>Voir tous les profils</button></div>}
      </section>
    </div>
  </>;
}
