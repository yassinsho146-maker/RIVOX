import { getProfessional, matchesService, primaryOffers, professionals, servesLocation } from "../data/catalog";
import { normalizeLocationName } from "./location";

export const STORAGE_KEY = "rivox-reservations-v1";

export function localDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function formatDate(dateValue, options = { weekday: "long", day: "numeric", month: "long" }) {
  if (!dateValue) return "Date à choisir";
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", options).format(new Date(year, month - 1, day));
}

export function readReservations() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return Array.isArray(value) ? value : createDemoReservations();
  } catch {
    return createDemoReservations();
  }
}

export function createDemoReservations() {
  const rachid = getProfessional("rachid-ait-lahcen");
  const soufiane = getProfessional("soufiane-amrani");
  const karim = getProfessional("karim-mansouri");
  const amina = getProfessional("amina-ould-mbarek");
  return [
    { id: "demo-pending", status: "pending", service: "Entretien de climatisation", problem: "Contrôler l’appareil avant l’été.", city: "Agadir", regionCode: "09", neighborhood: "Centre-ville", address: "12, rue Exemple, Centre-ville, Agadir", date: localDateOffset(5), time: "14 h - 15 h", budget: 290, acceptedPrice: null, professionalId: soufiane.id, professionalName: soufiane.name, createdAt: new Date().toISOString(), demo: true },
    { id: "demo-confirmed", status: "confirmed", service: "Réparation d’une fuite", problem: "Exemple de demande confirmée.", city: "Casablanca", regionCode: "06", neighborhood: "Gauthier", address: "12, rue Exemple, Gauthier, Casablanca", date: localDateOffset(8), time: "10 h - 11 h", budget: 150, acceptedPrice: 160, professionalId: rachid.id, professionalName: rachid.name, createdAt: new Date().toISOString(), demo: true },
    { id: "demo-completed", status: "completed", service: "Dépannage électrique", problem: "Exemple terminé pour tester l’évaluation.", city: "Marrakech", regionCode: "07", neighborhood: "Guéliz", address: "12, rue Exemple, Guéliz, Marrakech", date: localDateOffset(-20), time: "09 h - 10 h", budget: 210, acceptedPrice: 210, professionalId: karim.id, professionalName: karim.name, rating: null, createdAt: new Date().toISOString(), demo: true },
    { id: "demo-cancelled", status: "cancelled", service: "Montage de meubles", problem: "Exemple de demande annulée.", city: "Dakhla", regionCode: "12", neighborhood: "Centre-ville", address: "12, rue Exemple, Centre-ville, Dakhla", date: localDateOffset(-5), time: "16 h - 17 h", budget: 210, acceptedPrice: null, professionalId: amina.id, professionalName: amina.name, createdAt: new Date().toISOString(), demo: true },
  ];
}

export function makeOffers({ category, city, regionCode = "", budget, date, time }) {
  const normalizedCity = normalizeLocationName(city);
  if (category === "Plomberie" && normalizedCity === normalizeLocationName("Casablanca") && (!regionCode || regionCode === "06")) {
    return primaryOffers.map((offer) => ({ ...offer, professional: getProfessional(offer.professionalId), date }));
  }
  const matches = professionals.filter((professional) => servesLocation(professional, city, regionCode) && matchesService(professional, category));
  return matches.slice(0, 3).map((professional, index) => ({
    professional,
    professionalId: professional.id,
    price: Math.round(Math.min(professional.price, Math.max(professional.price * 0.85, Number(budget) + (index + 1) * 10)) / 5) * 5,
    time: professional.slots.includes(time) ? time : professional.slots[0],
    date,
    note: "Déplacement et main-d’œuvre inclus",
  }));
}

export function statusLabel(status) {
  return ({ pending: "En attente", confirmed: "Confirmée", completed: "Terminée", cancelled: "Annulée" })[status] || "En attente";
}
