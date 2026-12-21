import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { IconSlot } from "./Icon";
import { ProfessionalAvatar } from "./ProfessionalAvatar";
import { categories } from "../../data/catalog";

export function ProfessionalCard({ professional, compact = false }) {
  const shouldReduceMotion = useReducedMotion();
  const cardClass = compact ? "pro-card" : "result-card";
  const imageClass = compact ? "pro-card__photo" : "result-card__image";
  const serviceIcon = categories.find((category) => category.name === professional.category)?.icon;
  return <motion.article className={cardClass} whileHover={shouldReduceMotion ? undefined : { y: compact ? -4 : -2 }} transition={{ duration: 0.22, ease: "easeOut" }}>
    <div className={imageClass}>
      <img loading="lazy" decoding="async" src={`${import.meta.env.BASE_URL}images/${professional.image}`} alt={`Illustration du service : ${professional.category.toLowerCase()}`} />
      {compact && <span className="pill service-cover-label"><IconSlot name={serviceIcon} size={14} />{professional.category}</span>}
      <ProfessionalAvatar name={professional.name} className="professional-avatar--cover" />
    </div>
    <div className={compact ? "pro-card__body" : undefined}>
      <div className="pro-card__top">{compact ? <h3>{professional.name}</h3> : <h2>{professional.name}</h2>}<span className="rating"><IconSlot name="Star" size={15} />{professional.rating.toFixed(1).replace(".", ",")}</span></div>
      <p className={compact ? "pro-card__trade" : undefined}>{professional.trade} · {professional.experience} ans d’expérience{!compact && ` · ${professional.neighborhood}, ${professional.city}`}</p>
      {compact && <div className="pro-card__details"><span className="pro-card__location"><IconSlot name="MapPin" size={14} />{professional.city}</span><span className={`pro-card__availability ${professional.availability === "Aujourd’hui" ? "is-available" : ""}`}>{professional.availability === "Aujourd’hui" ? "Disponible aujourd’hui" : `Disponible ${professional.availability.toLowerCase()}`}</span></div>}
      {!compact && <div className="result-card__facts"><span className={professional.availability === "Aujourd’hui" ? "status" : "status status--pending"}>{professional.availability === "Aujourd’hui" ? "Disponible aujourd’hui" : `Disponible ${professional.availability.toLowerCase()}`}</span><span className="muted small">{professional.reviews} avis de démonstration</span></div>}
      {compact && <div className="pro-card__bottom"><span className="price">Dès {professional.price} MAD <small>/ intervention</small></span><Link className="button button--small button--soft" to={`/professionnels/${professional.id}`}>Voir le profil</Link></div>}
    </div>
    {!compact && <div className="result-card__action"><span className="price">{professional.price} MAD <small>à partir de</small></span><Link className="button button--small button--primary" to={`/professionnels/${professional.id}`}>Voir le profil <IconSlot name="ArrowRight" size={16} className="icon--sm" /></Link></div>}
  </motion.article>;
}
