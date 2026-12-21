import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProfessional } from "../data/catalog";
import { localDateOffset } from "../utils/booking";
import { IconSlot } from "../components/common/Icon";
import { ProfessionalAvatar } from "../components/common/ProfessionalAvatar";

export default function ProfessionalDetails() {
  const { id } = useParams();
  const professional = getProfessional(id);
  const [date, setDate] = useState(localDateOffset(2));
  const [time, setTime] = useState("10 h - 11 h");
  if (!professional) return <section className="container page-intro"><h1>Ce profil est introuvable.</h1><p>Le lien demandé ne correspond à aucun profil de démonstration.</p><Link className="button button--primary" to="/services">Retour aux services</Link></section>;

  const category = professional.category;
  const detailImage = ["Ménage", "Réparation d’électroménager"].includes(category) ? "cuisine-domicile.jpg" : "outillage-artisan.jpg";
  const requestState = { category, city: professional.city, regionCode: professional.regionCode, neighborhood: professional.neighborhood, date, time, address: `12, rue Exemple, ${professional.neighborhood}, ${professional.city}` };
  const bookingLink = `/reservation/${professional.id}`;

  return <div className="container">
    <div className="page-intro" style={{ paddingBottom: 18 }}><div className="breadcrumbs"><Link to="/">Accueil</Link><span>›</span><Link to={`/services?${new URLSearchParams({ service: category, ville: professional.city })}`}>Professionnels</Link><span>›</span><span>{professional.name}</span></div></div>
    <div className="profile-gallery" aria-label={`Galerie illustrative du profil de ${professional.name}`}>
      <div className="profile-gallery__image profile-gallery__main"><img src={`${import.meta.env.BASE_URL}images/${professional.image}`} alt={`Image illustrative d’une intervention de ${professional.trade.toLowerCase()}`} /></div>
      <div className="profile-gallery__image"><img loading="lazy" decoding="async" src={`${import.meta.env.BASE_URL}images/${detailImage}`} alt={`Illustration de prestation : ${category.toLowerCase()}`} /></div>
      <div className="profile-gallery__image"><img loading="lazy" decoding="async" src={`${import.meta.env.BASE_URL}images/interieur-salon.jpg`} alt="Exemple de logement concerné par les prestations" /></div>
    </div>
    <div className="profile-title-row">
      <div className="profile-identity"><ProfessionalAvatar name={professional.name} className="professional-avatar--large" /><div><span className="eyebrow"><span className="eyebrow-dot" /> Profil de démonstration</span><h1>{professional.name}</h1><p>{professional.trade} · {professional.neighborhood}, {professional.city}</p><div className="profile-quickfacts"><span><IconSlot name="Star" size={16} />{professional.rating.toFixed(1).replace(".", ",")} · {professional.reviews} avis fictifs</span><span><IconSlot name="CheckCircle2" size={16} />{professional.experience} ans d’expérience</span><span><IconSlot name="MapPin" size={16} />{professional.city}</span></div></div></div>
      <span className="status">{professional.availability === "Aujourd’hui" ? "Disponible aujourd’hui" : `Disponible ${professional.availability.toLowerCase()}`}</span>
    </div>
    <div className="profile-layout">
      <article className="profile-content">
        <section><h2>À propos</h2><p className="profile-bio">{professional.bio}</p><p><strong>Zone d’intervention :</strong> {professional.serviceAreas.join(", ")}.</p><p className="field-help">Ce profil et ses informations sont fictifs et servent uniquement à présenter le parcours de réservation.</p></section>
        <section><h2>Prestations proposées</h2><div className="service-list">{professional.services.map((service, index) => <div className="service-row" key={service}><div className="service-row-icons"><IconSlot name={index === 0 ? "Wrench" : "Check"} /><span><strong>{service}</strong><small>Tarif à confirmer selon votre demande</small></span></div><strong>{professional.price + index * 20} MAD</strong></div>)}</div></section>
        <section><h2>Créneaux de démonstration</h2><div className="slot-row">{professional.slots.map((slot) => <button key={slot} type="button" className="slot" aria-pressed={time === slot} onClick={() => setTime(slot)}>{slot}<small>Exemple de disponibilité</small></button>)}</div></section>
        <section><h2>Quelques avis</h2><article className="review"><div className="review__head"><strong>Samira · avis de démonstration</strong><span className="rating"><IconSlot name="Star" size={15} />5,0</span></div><p>Échange clair et explications faciles à suivre.</p></article><article className="review"><div className="review__head"><strong>Yassine · avis fictif</strong><span className="rating"><IconSlot name="Star" size={15} />4,8</span></div><p>Bon contact et intervention organisée selon le créneau convenu.</p></article><span className="field-help">Noms, témoignages et évaluations fictifs.</span></section>
      </article>
      <aside className="booking-card" aria-label={`Préparer une demande pour ${professional.name}`}>
        <div className="booking-card__price"><strong>{professional.price} MAD</strong><span>tarif indicatif · à confirmer</span></div>
        <span className="status" style={{ marginTop: 16 }}>{professional.availability === "Aujourd’hui" ? "Disponible aujourd’hui" : `Disponible ${professional.availability.toLowerCase()}`}</span>
        <h2>Préparez votre demande</h2>
        <div className="field"><label htmlFor="profile-date">Date souhaitée</label><input id="profile-date" type="date" min={localDateOffset(1)} value={date} onChange={(event) => setDate(event.target.value)} /></div>
        <div className="field" style={{ marginTop: 13 }}><label htmlFor="profile-slot">Créneau</label><select id="profile-slot" value={time} onChange={(event) => setTime(event.target.value)}>{professional.slots.map((slot) => <option key={slot}>{slot}</option>)}</select></div>
        <Link className="button button--primary" to={bookingLink} state={requestState}>Réserver ou proposer un budget <IconSlot name="ArrowRight" size={16} className="icon--sm" /></Link>
        <p className="booking-card__note"><IconSlot name="ShieldCheck" size={16} className="icon--sm" />Aucun paiement en ligne. La réservation dépend de votre acceptation.</p>
        <Link className="text-link" to={bookingLink} state={requestState} style={{ marginTop: 10 }}>Proposer un budget <IconSlot name="ArrowRight" size={16} className="icon--sm" /></Link>
      </aside>
    </div>
  </div>;
}
