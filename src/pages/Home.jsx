import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { categories, professionals, servesLocation } from "../data/catalog";
import { regionForCity, validateLocation } from "../data/geography";
import { readSelectedLocation, saveSelectedLocation } from "../services/selectedLocation";
import { CityField, RegionField } from "../components/common/LocationFields";
import { ProfessionalCard } from "../components/common/ProfessionalCard";
import { IconSlot } from "../components/common/Icon";

export default function Home() {
  const [service, setService] = useState("");
  const [city, setCity] = useState(() => readSelectedLocation().city);
  const [regionCode, setRegionCode] = useState(() => readSelectedLocation().regionCode);
  const [cityError, setCityError] = useState("");
  const navigate = useNavigate();
  useEffect(() => { if (window.location.hash === "#comment") document.getElementById("comment")?.scrollIntoView(); }, []);
  const recommended = city ? professionals.filter((professional) => servesLocation(professional, city, regionCode)).slice(0, 3)
    : regionCode ? professionals.filter((professional) => professional.regionCode === regionCode).slice(0, 3)
      : [professionals[1], professionals.find((item) => item.city === "Laâyoune"), professionals.find((item) => item.city === "Dakhla")].filter(Boolean);

  function changeCity(value) {
    setCity(value); setCityError("");
    const matchedRegion = regionForCity(value);
    if (matchedRegion) setRegionCode(matchedRegion);
  }

  function submitSearch(event) {
    event.preventDefault();
    const error = validateLocation(city, regionCode);
    if (error) { setCityError(error); return; }
    const selectedRegion = regionCode || regionForCity(city);
    saveSelectedLocation(city.trim(), selectedRegion);
    const params = new URLSearchParams({ service: service.trim(), ...(city.trim() ? { ville: city.trim() } : {}), ...(selectedRegion ? { region: selectedRegion } : {}) });
    navigate(`/services?${params.toString()}`);
  }

  return <>
    <section className="home-hero">
      <div className="container home-hero__grid">
        <div className="home-hero__copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> Votre maison, entre de bonnes mains</span>
          <h1>Le bon professionnel.<br /><span className="home-hero__accent">Au bon prix.</span></h1>
          <p>Comparez les artisans près de chez vous, proposez votre budget et choisissez l’offre qui vous convient.</p>
          <form className="search-box home-hero__search" onSubmit={submitSearch} role="search" aria-label="Rechercher un service">
            <div className="search-field"><label htmlFor="home-service">Quel service ?</label><input id="home-service" type="search" value={service} onChange={(event) => setService(event.target.value)} placeholder="Plomberie, électricité…" /></div>
            <RegionField id="home-region" value={regionCode} onChange={(value) => { setRegionCode(value); setCity(""); setCityError(""); }} />
            <CityField id="home-city" value={city} onChange={changeCity} regionCode={regionCode} error={cityError} />
            <button className="button button--primary" type="submit"><IconSlot name="Search" size={16} className="icon--sm" />Rechercher</button>
          </form>
          <div className="quick-services" role="group" aria-label="Choisir rapidement un service"><span>Votre besoin :</span>{categories.filter((category) => ["Plomberie", "Électricité", "Ménage"].includes(category.name)).map((category) => <button className="chip" type="button" key={category.name} aria-pressed={service === category.name} onClick={() => setService(category.name)}><IconSlot name={category.icon} size={15} />{category.name}</button>)}</div>
          <ul className="hero-benefits"><li><IconSlot name="Check" size={15} />Budget libre</li><li><IconSlot name="Check" size={15} />Offres comparables</li><li><IconSlot name="Check" size={15} />Sans paiement en ligne</li></ul>
        </div>
        <figure className="home-hero__visual"><img src={`${import.meta.env.BASE_URL}images/artisan-installation.jpg`} alt="Illustration d’un artisan en intervention à domicile" /><figcaption className="home-hero__caption"><IconSlot name="Check" /><span><strong>Un service fiable, tout simplement.</strong><small>Proposez votre budget. Choisissez en confiance.</small></span></figcaption></figure>
      </div>
    </section>

    <section className="section" aria-labelledby="categories-title"><div className="container">
      <div className="section-head"><div><span className="eyebrow"><span className="eyebrow-dot" /> De quoi avez-vous besoin ?</span><h2 id="categories-title">Un coup de main pour la maison.</h2></div><Link className="section-link" to="/services">Voir tous les services <IconSlot name="ArrowRight" size={16} className="icon--sm" /></Link></div>
      <div className="category-grid">{categories.map((category) => <Link className="category-card" key={category.name} to={`/services?${new URLSearchParams({ service: category.name, ...(city ? { ville: city } : {}), ...(regionCode ? { region: regionCode } : {}) })}`}><div className="category-card__image"><img loading="lazy" decoding="async" src={`${import.meta.env.BASE_URL}images/${category.image}`} alt={`Exemple de prestation : ${category.name.toLowerCase()}`} /></div><div className="category-card__label">{category.name}<IconSlot name={category.icon} size={16} /></div></Link>)}</div>
    </div></section>

    <section className="section section--soft" aria-labelledby="pros-title"><div className="container">
      <div className="section-head"><div><span className="eyebrow"><span className="eyebrow-dot" /> Sélection de démonstration</span><h2 id="pros-title">{city ? `Des professionnels à ${city}.` : "Un savoir-faire, près de chez vous."}</h2></div><Link className="section-link" to={`/services?${new URLSearchParams({ ...(city ? { ville: city } : {}), ...(regionCode ? { region: regionCode } : {}) })}`}>Explorer les profils <IconSlot name="ArrowRight" size={16} className="icon--sm" /></Link></div>
      {recommended.length ? <div className="pro-grid">{recommended.map((professional) => <ProfessionalCard key={professional.id} professional={professional} compact />)}</div> : <div className="empty-state"><h3>Aucun profil de démonstration à {city} pour le moment.</h3><p>Vous pouvez explorer une autre ville ou région.</p></div>}
      <p className="field-help" style={{ marginTop: 14 }}>Profils, tarifs, disponibilités et évaluations fictifs, utilisés pour la démonstration.</p>
    </div></section>

    <section className="section" id="comment" aria-labelledby="how-title"><div className="container">
      <div className="section-head"><div><span className="eyebrow"><span className="eyebrow-dot" /> Simple comme bonjour</span><h2 id="how-title">Votre prochaine réparation, en trois étapes.</h2></div><p>Vous gardez la main sur le professionnel, le créneau et le prix final.</p></div>
      <div className="step-grid"><article className="step-card"><div className="step-card__number">01</div><h3>Décrivez votre besoin</h3><p>Choisissez un service, votre ville et expliquez ce qu’il faut réparer.</p></article><article className="step-card"><div className="step-card__number">02</div><h3>Comparez les propositions</h3><p>Indiquez votre budget, puis comparez les offres simulées.</p></article><article className="step-card"><div className="step-card__number">03</div><h3>Confirmez votre choix</h3><p>Acceptez une offre et retrouvez le récapitulatif dans votre espace.</p></article></div>
    </div></section>

    <section className="section section--mint"><div className="container"><div className="benefit-band"><div className="benefit-band__copy"><span className="eyebrow"><span className="eyebrow-dot" /> Le choix vous appartient</span><h2>Un prix clair, avant de vous décider.</h2><p>RIVOX vous aide à formuler votre demande et à comparer des propositions, sans paiement en ligne dans cette démonstration.</p><ul className="benefit-list"><li><IconSlot name="Check" />Choisissez votre créneau et votre budget.</li><li><IconSlot name="Check" />Comparez les réponses des professionnels.</li><li><IconSlot name="Check" />Gardez une trace de vos réservations.</li></ul><Link className="button button--primary" style={{ marginTop: 24 }} to="/services">Trouver un professionnel <IconSlot name="ArrowRight" size={16} className="icon--sm" /></Link></div><div className="benefit-band__image"><img src={`${import.meta.env.BASE_URL}images/interieur-salon.jpg`} alt="Intérieur de logement pour illustrer les services à domicile" /></div></div></div></section>
  </>;
}
