import { ProfessionalAvatar } from "../components/common/ProfessionalAvatar";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { categories, getProfessional, neighborhoodsForCity } from "../data/catalog";
import { regionForCity, validateLocation } from "../data/geography";
import { CityField, RegionField } from "../components/common/LocationFields";
import { saveSelectedLocation } from "../services/selectedLocation";
import { useReservations } from "../hooks/useReservations";
import { formatDate, localDateOffset, makeOffers } from "../utils/booking";
import { IconSlot } from "../components/common/Icon";

const initialProblem = "L’eau coule sous l’évier quand je le vide.";

export default function Booking() {
  const { id } = useParams();
  const professional = getProfessional(id);
  const location = useLocation();
  const navigate = useNavigate();
  const { createReservation } = useReservations();
  const confirmationDialog = useRef(null);
  const createdRef = useRef(false);
  const [service, setService] = useState(location.state?.category || professional?.category || "Plomberie");
  const [problem, setProblem] = useState(professional?.category === "Plomberie" ? initialProblem : "");
  const [city, setCity] = useState(location.state?.city || professional?.city || "");
  const [regionCode, setRegionCode] = useState(location.state?.regionCode || professional?.regionCode || "");
  const [neighborhood, setNeighborhood] = useState(location.state?.neighborhood || professional?.neighborhood || "");
  const [address, setAddress] = useState(location.state?.address || (professional ? `12, rue Exemple, ${professional.neighborhood}, ${professional.city}` : ""));
  const [date, setDate] = useState(location.state?.date || localDateOffset(2));
  const [time, setTime] = useState(location.state?.time || professional?.slots[0] || "10 h - 11 h");
  const [budget, setBudget] = useState(professional?.category === "Plomberie" ? "150" : String(professional?.price || 150));
  const [offers, setOffers] = useState([]);
  const [offersRequested, setOffersRequested] = useState(false);
  const [offerRequest, setOfferRequest] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [refusedIds, setRefusedIds] = useState([]);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const activeOffers = useMemo(() => offers.filter((offer) => !refusedIds.includes(offer.professionalId)), [offers, refusedIds]);
  const currentRequest = { service, city, regionCode, neighborhood, address: address.trim(), date, time, budget: Number(budget) };
  const offersCurrent = offerRequest && JSON.stringify(offerRequest) === JSON.stringify(currentRequest);
  const selectedOffer = offersCurrent ? activeOffers.find((offer) => offer.professionalId === selectedId) : null;

  useEffect(() => {
    if (location.hash === "#budget") document.getElementById("budget")?.focus();
  }, [location.hash]);

  if (!professional) return <section className="container page-intro"><h1>Ce professionnel est introuvable.</h1><p>Choisissez un profil dans les résultats pour préparer une demande.</p><Link className="button button--primary" to="/services">Voir les services</Link></section>;

  function validate() {
    const next = {};
    if (!service.trim()) next.service = "Choisissez le service demandé.";
    if (!problem.trim()) next.problem = "Décrivez brièvement votre besoin.";
    if (!city.trim()) next.city = "Choisissez une ville.";
    else next.city = validateLocation(city, regionCode);
    if (!address.trim()) next.address = "Renseignez l’adresse de l’intervention.";
    if (!date) next.date = "Choisissez une date.";
    else if (date < localDateOffset(1)) next.date = "La date doit être ultérieure à aujourd’hui.";
    if (!time) next.time = "Choisissez un créneau.";
    if (!Number.isFinite(Number(budget)) || Number(budget) <= 0) next.budget = "Indiquez un budget supérieur à 0 MAD.";
    if (!next.city) delete next.city;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function requestOffers(event) {
    event?.preventDefault();
    setNotice("");
    if (!validate()) {
      setOffers([]); setOfferRequest(null); setOffersRequested(false); setSelectedId(null); setNotice("Vérifiez les champs indiqués avant de relancer la demande.");
      return;
    }
    const generated = makeOffers({ category: service, city, regionCode, budget, date, time });
    saveSelectedLocation(city.trim(), regionCode || regionForCity(city));
    setOffers(generated); setOffersRequested(true); setRefusedIds([]); setSelectedId(null);
    setOfferRequest(currentRequest);
    setNotice(generated.length ? `${generated.length} offre${generated.length > 1 ? "s" : ""} de démonstration prête${generated.length > 1 ? "s" : ""} à comparer.` : `Aucun profil de démonstration ne couvre actuellement ${city} pour ce service.`);
  }

  function refuseOffer(offerId) {
    setRefusedIds((items) => items.includes(offerId) ? items : [...items, offerId]);
    if (selectedId === offerId) setSelectedId(null);
    setNotice("Offre refusée. Vous pouvez choisir une autre proposition ou modifier votre budget.");
  }

  function refuseAll() {
    if (!offers.length) return;
    setRefusedIds(offers.map((offer) => offer.professionalId)); setSelectedId(null); setNotice("Toutes les offres ont été refusées. Vous pouvez modifier votre budget et relancer la demande.");
  }

  function startConfirmation() {
    setNotice("");
    if (!validate()) { setNotice("Vérifiez les champs indiqués avant de confirmer."); return; }
    if (!offersCurrent) { setNotice("Votre demande a changé. Mettez à jour les offres avant de confirmer."); return; }
    if (!selectedOffer) { setNotice("Sélectionnez une offre disponible avant de confirmer."); return; }
    confirmationDialog.current?.showModal();
  }

  function confirmReservation() {
    if (createdRef.current || !selectedOffer || !offersCurrent) return;
    createdRef.current = true;
    const reservation = createReservation({
      status: "confirmed", service, problem, city, regionCode, neighborhood, address: address.trim(), date, time: selectedOffer.time, budget: Number(budget),
      acceptedPrice: selectedOffer.price, professionalId: selectedOffer.professionalId, professionalName: selectedOffer.professional.name,
      professionalImage: selectedOffer.professional.image,
    });
    setConfirmed(true);
    confirmationDialog.current?.close();
    navigate("/mes-reservations", { state: { justBooked: true, reservationId: reservation.id } });
  }

  const selectedCategory = service.toLocaleLowerCase("fr").includes("plomb") ? "Plomberie" : service;
  const dateLabel = formatDate(date);

  return <>
    <div className="container booking-page-hero">
      <div className="breadcrumbs"><Link to="/">Accueil</Link><span>›</span><Link to={`/professionnels/${professional.id}`}>{professional.name}</Link><span>›</span><span>Réservation</span></div>
      <span className="eyebrow"><span className="eyebrow-dot" /> Une demande, votre budget, votre choix</span>
      <h1>Finalisez votre intervention.</h1>
      <div className="steps-line" aria-label="Étapes de réservation"><span className="step-item step-item--done"><span className="step-item__circle"><IconSlot name="Check" size={15} /></span>Votre besoin</span><span className="step-connector" /><span className="step-item step-item--done"><span className="step-item__circle"><IconSlot name="Check" size={15} /></span>Votre budget</span><span className="step-connector" /><span className={`step-item ${offers.length ? "step-item--active" : ""}`}><span className="step-item__circle">3</span>Les offres</span><span className="step-connector" /><span className="step-item"><span className="step-item__circle">4</span>Confirmation</span></div>
    </div>

    <div className="container booking-layout">
      <section>
        <form className="booking-panel" id="booking-form" noValidate onSubmit={requestOffers}>
          <h2>Parlez-nous de l’intervention</h2>
          <div className="booking-form-grid">
            <div className="field field--wide"><label htmlFor="booking-service">Service demandé</label><select id="booking-service" value={service} onChange={(event) => setService(event.target.value)} aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? "service-error" : undefined}>{categories.map((category) => <option key={category.name}>{category.name}</option>)}</select>{errors.service && <span id="service-error" className="field-error">{errors.service}</span>}</div>
            <div className="field field--wide"><label htmlFor="problem">Que se passe-t-il ?</label><textarea id="problem" value={problem} onChange={(event) => setProblem(event.target.value)} placeholder="Décrivez le problème à résoudre." aria-invalid={Boolean(errors.problem)} aria-describedby={errors.problem ? "problem-error" : undefined} /><span className="field-help">Évitez d’inclure des informations sensibles.</span>{errors.problem && <span id="problem-error" className="field-error">{errors.problem}</span>}</div>
            <RegionField id="booking-region" className="field" value={regionCode} onChange={(value) => { setRegionCode(value); setCity(""); setNeighborhood(""); setAddress(""); }} />
            <CityField id="booking-city" className="field" value={city} onChange={(value) => { setCity(value); const matchedRegion = regionForCity(value); if (matchedRegion) setRegionCode(matchedRegion); setNeighborhood(""); setAddress(""); }} regionCode={regionCode} error={errors.city} />
            <div className="field"><label htmlFor="booking-neighborhood">Quartier <span className="field-help">(facultatif)</span></label><input id="booking-neighborhood" list="booking-neighborhoods" value={neighborhood} onChange={(event) => setNeighborhood(event.target.value)} placeholder="Précisez le quartier" /><datalist id="booking-neighborhoods">{neighborhoodsForCity(city).map((item) => <option key={item} value={item} />)}</datalist><span className="field-help">Suggestions issues des profils fictifs disponibles dans cette ville.</span></div>
            <div className="field"><label htmlFor="address">Adresse de l’intervention</label><input id="address" value={address} onChange={(event) => setAddress(event.target.value)} placeholder={city ? `Ex. 12 rue Exemple, ${city}` : "Précisez la ville d’abord"} autoComplete="street-address" aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? "address-error" : undefined} />{errors.address && <span id="address-error" className="field-error">{errors.address}</span>}</div>
            <div className="field"><label htmlFor="date">Date souhaitée</label><input id="date" type="date" min={localDateOffset(1)} value={date} onChange={(event) => setDate(event.target.value)} aria-invalid={Boolean(errors.date)} aria-describedby="date-help" /><span className="field-help" id="date-help">Choisissez une date à venir.</span>{errors.date && <span className="field-error">{errors.date}</span>}</div>
            <div className="field"><label htmlFor="time">Créneau souhaité</label><select id="time" value={time} onChange={(event) => setTime(event.target.value)}>{["09 h - 10 h", "10 h - 11 h", "14 h - 15 h", "16 h - 17 h"].map((slot) => <option key={slot}>{slot}</option>)}</select></div>
            <div className="field"><label htmlFor="budget">Votre budget (MAD)</label><input id="budget" type="number" min="1" step="1" value={budget} onChange={(event) => setBudget(event.target.value)} aria-invalid={Boolean(errors.budget)} aria-describedby="budget-help budget-error" /><span id="budget-help" className="field-help">Le professionnel peut proposer un autre montant.</span>{errors.budget && <span id="budget-error" className="field-error">{errors.budget}</span>}</div>
            <div className="field"><label htmlFor="estimate">Tarif indicatif (MAD)</label><input id="estimate" type="text" value={professional.category === service && professional.serviceAreas.includes(city) ? `${professional.price - 20} - ${professional.price + 60} MAD` : "Selon les profils de cette ville"} readOnly /><span className="field-help">Estimation fictive, à confirmer dans l’offre choisie.</span></div>
          </div>
          {notice && <div className={`notice ${Object.keys(errors).length ? "notice--error" : "notice--info"}`} role="status" aria-live="polite" style={{ marginTop: 16 }}><IconSlot name={Object.keys(errors).length ? "ShieldCheck" : "CheckCircle2"} /><span>{notice}</span></div>}
          <button className="button button--primary" type="submit" style={{ marginTop: 18 }}><IconSlot name="Search" size={16} className="icon--sm" />{offers.length ? "Mettre à jour les offres" : "Recevoir les offres"}</button>
        </form>

        <section className="booking-panel" style={{ marginTop: 15 }} aria-labelledby="selected-offer-title">
          <div className="booking-state-tools"><div><span className="eyebrow"><span className="eyebrow-dot" /> Réponses simulées</span><h2 id="selected-offer-title" style={{ margin: "5px 0 0" }}>Comparez les offres.</h2></div><span className="field-help">Sélectionnez une seule offre.</span></div>
          {offerRequest && !offersCurrent && <div className="notice notice--info" role="status" style={{ marginBottom: 14 }}><IconSlot name="ShieldCheck" /><span>Votre demande a changé. Mettez à jour les offres pour comparer les tarifs et les créneaux actuels.</span></div>}
          {activeOffers.length > 0 && offersCurrent ? <div className="offer-list">{activeOffers.map((offer) => {
            const selected = selectedId === offer.professionalId;
            const overBudget = offer.price - Number(budget);
            return <article className="offer-card" key={offer.professionalId} data-selected={selected}>
              <div className="offer-card__identity"><ProfessionalAvatar name={offer.professional.name} /><span><strong>{offer.professional.name}</strong><small>{offer.professional.trade} · {offer.professional.rating.toFixed(1).replace(".", ",")} <IconSlot name="Star" size={12} className="icon--sm" /></small></span></div>
              <span className="offer-card__price">{offer.price} MAD</span>
              <span className="offer-card__details"><span className="status">Disponible</span><span><IconSlot name="Clock3" size={14} className="icon--sm" /> {offer.time}</span></span>
              <div className="offer-card__action"><span className={overBudget > 0 ? "pill" : "field-help"}>{overBudget > 0 ? `${overBudget} MAD au-dessus de votre budget` : offer.note}</span><div className="offer-actions"><button className={`button button--small ${selected ? "button--primary" : "button--soft"}`} type="button" aria-pressed={selected} onClick={() => setSelectedId(offer.professionalId)}>{selected ? "Offre sélectionnée" : "Choisir cette offre"}{selected && <IconSlot name="Check" size={15} className="icon--sm" />}</button><button className="text-link offer-refuse" type="button" onClick={() => refuseOffer(offer.professionalId)}>Refuser</button></div></div>
            </article>;
          })}</div> : <div className="empty-state"><div className="empty-state__icon"><IconSlot name="Clock3" size={24} /></div><h2>{offerRequest && !offersCurrent ? "Actualisez les offres." : offers.length ? "Toutes les offres sont refusées." : offersRequested ? "Aucun professionnel de démonstration dans cette ville." : "Prêt à comparer les propositions ?"}</h2><p>{offerRequest && !offersCurrent ? "Le budget, le service, la ville ou le créneau a changé depuis la dernière comparaison." : offers.length ? "Ajustez votre budget ou vos disponibilités puis relancez la demande." : offersRequested ? `Aucun profil fictif ne couvre actuellement ${city} pour ce service.` : "Renseignez les détails de votre besoin puis demandez les offres de démonstration."}</p><button className="button button--secondary" type="button" onClick={() => offers.length ? requestOffers() : offersRequested ? document.getElementById("booking-city")?.focus() : document.getElementById("problem")?.focus()}>{offers.length ? "Relancer la négociation" : offersRequested ? "Modifier la ville" : "Renseigner ma demande"}</button></div>}
          {selectedOffer && <div className="booking-summary" aria-live="polite"><span className="booking-summary__eyebrow">Récapitulatif à confirmer</span><h3>{selectedOffer.professional.name}</h3><p>{city} · {dateLabel} · {selectedOffer.time}</p><div className="booking-summary__bottom"><span>Total convenu</span><strong>{selectedOffer.price} MAD</strong></div></div>}
          <div className="booking-actions"><button className="button button--quiet button--small" type="button" onClick={refuseAll} disabled={!offersCurrent || !offers.length || activeOffers.length === 0}>Refuser toutes les offres</button><button className="button button--primary" type="button" onClick={startConfirmation} disabled={!selectedOffer || confirmed}><IconSlot name="ShieldCheck" size={16} className="icon--sm" />Confirmer ma réservation</button></div>
        </section>
      </section>
      <aside><section className="booking-panel"><h2>Votre budget, votre décision.</h2><div className="budget-box"><div><p>Votre proposition</p><strong>{Number(budget) > 0 ? Number(budget) : "—"} MAD</strong></div><span className="pill">Budget client</span></div><div className="booking-reassurance"><div className="service-row-icons"><IconSlot name="Check" /><span className="small">Vous choisissez une seule offre.</span></div><div className="service-row-icons"><IconSlot name="Check" /><span className="small">Aucun paiement en ligne n’est demandé.</span></div><div className="service-row-icons"><IconSlot name="Check" /><span className="small">L’acceptation confirme le tarif et le créneau.</span></div></div></section><div className="notice notice--info" style={{ marginTop: 14 }}><IconSlot name="ShieldCheck" /><span>Les offres, tarifs et disponibilités sont simulés à des fins de démonstration.</span></div><div className="contact-person" style={{ marginTop: 14 }}><ProfessionalAvatar name={professional.name} /><div><strong>Profil consulté</strong><small>{professional.name} · {selectedCategory}</small></div></div></aside>
    </div>

    <dialog className="dialog" ref={confirmationDialog} aria-labelledby="confirm-title" onClose={() => setNotice((value) => value || "Confirmation annulée. Votre demande reste modifiable.")}>
      <span className="eyebrow"><span className="eyebrow-dot" /> Dernière vérification</span><h2 id="confirm-title">Confirmer cette réservation ?</h2><p><strong>{selectedOffer?.professional.name}</strong><br />{dateLabel} · {selectedOffer?.time}<br />{address || "Adresse à compléter"} · <strong>{selectedOffer?.price} MAD</strong></p><p className="field-help">La réservation est enregistrée dans ce navigateur. Aucune demande réelle n’est envoyée.</p><div className="dialog__actions"><button className="button button--small" type="button" onClick={() => confirmationDialog.current?.close()}>Retour</button><button className="button button--small button--primary" type="button" onClick={confirmReservation}>Confirmer</button></div>
    </dialog>
  </>;
}
