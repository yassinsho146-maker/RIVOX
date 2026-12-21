import { ProfessionalAvatar } from "../components/common/ProfessionalAvatar";
import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getProfessional } from "../data/catalog";
import { useReservations } from "../hooks/useReservations";
import { formatDate, localDateOffset, statusLabel } from "../utils/booking";
import { IconSlot } from "../components/common/Icon";

const statuses = ["pending", "confirmed", "completed", "cancelled"];

export default function Reservations() {
  const { reservations, cancelReservation, rateReservation } = useReservations();
  const location = useLocation();
  const [tab, setTab] = useState("upcoming");
  const [rated, setRated] = useState({});
  const [message, setMessage] = useState(location.state?.justBooked ? "Votre réservation est confirmée et enregistrée dans cet appareil." : "");
  const visibleReservations = useMemo(() => {
    const list = [...reservations].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (tab === "upcoming") return list.filter((item) => ["pending", "confirmed"].includes(item.status));
    if (tab === "history") return list.filter((item) => ["completed", "cancelled"].includes(item.status));
    return list.filter((item) => statuses.includes(item.status));
  }, [reservations, tab]);
  const upcomingCount = reservations.filter((item) => ["pending", "confirmed"].includes(item.status)).length;
  const historyCount = reservations.filter((item) => ["completed", "cancelled"].includes(item.status)).length;

  function cancel(item) {
    if (item.status !== "pending" && item.status !== "confirmed") return;
    if (!window.confirm(`Annuler la réservation « ${item.service} » ?`)) return;
    cancelReservation(item.id);
    setMessage("La réservation a été annulée dans votre liste de démonstration.");
  }

  function submitRating(id, value) {
    rateReservation(id, value);
    setRated((items) => ({ ...items, [id]: value }));
    setMessage("Votre évaluation de démonstration a été enregistrée.");
  }

  function reservationCard(item) {
    const professional = getProfessional(item.professionalId);
    const dateParts = item.date ? item.date.split("-").map(Number) : [];
    const date = dateParts.length ? new Date(dateParts[0], dateParts[1] - 1, dateParts[2]) : new Date();
    const isUpcoming = ["pending", "confirmed"].includes(item.status) && item.date >= localDateOffset(0);
    return <article className="reservation-card" data-status={item.status} data-reservation-id={item.id} key={item.id}>
      <div className="reservation-card__date"><span>{new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(date).replace(".", "").toUpperCase()}</span><strong>{String(date.getDate()).padStart(2, "0")}</strong><small>{new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(date).replace(".", "")}</small></div>
      <div className="reservation-card__main"><div className="reservation-card__top"><div><span className="eyebrow"><span className="eyebrow-dot" /> {item.service}</span><h2>{item.problem?.toLowerCase().includes("fuite") ? "Fuite sous l’évier" : item.service}</h2></div><span className={`status ${item.status === "pending" ? "status--pending" : ""} ${item.status === "cancelled" ? "status--cancelled" : ""}`}>{statusLabel(item.status)}</span></div>
        <div className="reservation-card__details"><span><IconSlot name="Clock3" size={15} className="icon--sm" />{formatDate(item.date)} · {item.time}</span><span><IconSlot name="MapPin" size={15} className="icon--sm" />{item.address}</span></div>
        <div className="reservation-card__professional"><ProfessionalAvatar name={item.professionalName || professional?.name || "RIVOX"} /><div><strong>{item.professionalName || professional?.name || "Professionnel de démonstration"}</strong><small>{professional?.trade || "Service à domicile"}{professional && <> · {professional.rating.toFixed(1).replace(".", ",")} <IconSlot name="Star" size={12} className="icon--sm" /></>}</small></div>{professional && <Link className="text-link" to={`/professionnels/${professional.id}`}>Voir le profil <IconSlot name="ArrowRight" size={15} className="icon--sm" /></Link>}</div>
      </div>
      <div className="reservation-card__side"><span className="small muted">{item.acceptedPrice ? "Prix accepté" : "Budget proposé"}</span><strong className="reservation-price">{item.acceptedPrice || item.budget} <small>MAD</small></strong>
        {isUpcoming ? <button className="button button--secondary button--small" type="button" onClick={() => cancel(item)}>Annuler</button> : item.status === "completed" ? <span className="field-help">{item.rating || rated[item.id] ? `Évaluée : ${item.rating || rated[item.id]}/5` : "Évaluez l’exemple"}</span> : null}
      </div>
      {item.status === "completed" && !item.rating && <div className="reservation-rating"><span className="field-help">Votre note</span><div className="rating-choice" role="group" aria-label={`Évaluer ${item.professionalName}`}>
        {[1, 2, 3, 4, 5].map((rating) => <button type="button" key={rating} aria-label={`${rating} sur 5`} aria-pressed={rated[item.id] === rating} onClick={() => submitRating(item.id, rating)}><IconSlot name="Star" size={16} /></button>)}
      </div></div>}
    </article>;
  }

  return <>
    <section className="container reservations-intro"><span className="eyebrow"><span className="eyebrow-dot" /> Votre espace RIVOX</span><h1>Vos interventions, <em>en toute clarté.</em></h1><p>Retrouvez les détails, horaires et tarifs de vos demandes sur cet appareil.</p><Link className="button button--primary" to="/services">Trouver un professionnel <IconSlot name="ArrowRight" size={16} className="icon--sm" /></Link></section>
    <section className="container reservation-list-section">
      <div className="reservation-tabs" role="tablist" aria-label="Filtrer vos réservations"><button className="reservation-tab" type="button" role="tab" aria-selected={tab === "upcoming"} onClick={() => setTab("upcoming")}>À venir <span className="tab-count">{upcomingCount}</span></button><button className="reservation-tab" type="button" role="tab" aria-selected={tab === "history"} onClick={() => setTab("history")}>Historique <span className="tab-count">{historyCount}</span></button><button className="reservation-tab" type="button" role="tab" aria-selected={tab === "all"} onClick={() => setTab("all")}>Tout voir</button></div>
      {message && <div className="notice notice--success reservation-feedback" role="status" aria-live="polite"><IconSlot name="CheckCircle2" />{message}<button className="feedback-close" type="button" aria-label="Masquer le message" onClick={() => setMessage("")}><IconSlot name="X" size={16} /></button></div>}
      <div role="tabpanel" aria-label={tab === "upcoming" ? "Réservations à venir" : tab === "history" ? "Historique des réservations" : "Toutes les réservations"} className="reservation-record-list">
        {visibleReservations.length ? visibleReservations.map(reservationCard) : <div className="empty-state"><div className="empty-state__icon"><IconSlot name="CalendarDays" size={24} /></div><h2>Votre liste est vide pour le moment.</h2><p>Les demandes et interventions de démonstration apparaîtront ici.</p><Link className="button button--primary" to="/services">Découvrir les services</Link></div>}
      </div>
      <p className="field-help" style={{ marginTop: 16 }}>Toutes les réservations de démonstration restent enregistrées dans le LocalStorage de ce navigateur.</p>
    </section>
  </>;
}
