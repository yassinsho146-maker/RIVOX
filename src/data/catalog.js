import { regionForCity } from "./geography";
import { normalizeLocationName } from "../utils/location";

export const categories = [
  { name: "Plomberie", icon: "Wrench", image: "plomberie-installation.jpg" },
  { name: "Électricité", icon: "Zap", image: "intervention-electrique.jpg" },
  { name: "Peinture", icon: "Paintbrush", image: "renovation-interieure.jpg" },
  { name: "Ménage", icon: "Sparkles", image: "nettoyage-domicile.jpg" },
  { name: "Menuiserie", icon: "Hammer", image: "outillage-artisan.jpg" },
  { name: "Climatisation", icon: "Wind", image: "artisan-installation.jpg" },
  { name: "Réparation d’électroménager", icon: "Refrigerator", image: "cuisine-domicile.jpg" },
  { name: "Bricolage et maintenance", icon: "Settings2", image: "interieur-salon.jpg" },
];

export function categoryForTrade(trade) {
  const value = normalizeLocationName(trade);
  if (value.includes("plomb")) return "Plomberie";
  if (value.includes("electromenager")) return "Réparation d’électroménager";
  if (value.includes("electric")) return "Électricité";
  if (value.includes("peint")) return "Peinture";
  if (value.includes("menag")) return "Ménage";
  if (value.includes("menuis")) return "Menuiserie";
  if (value.includes("climatis")) return "Climatisation";
  return "Bricolage et maintenance";
}

const serviceCovers = {
  "Plomberie": "plomberie-installation.jpg",
  "Électricité": "outillage-artisan.jpg",
  "Peinture": "interieur-salon.jpg",
  "Ménage": "interieur-salon.jpg",
  "Menuiserie": "outillage-artisan.jpg",
  "Climatisation": "interieur-salon.jpg",
  "Réparation d’électroménager": "cuisine-domicile.jpg",
  "Bricolage et maintenance": "outillage-artisan.jpg",
};

const person = (id, name, trade, city, neighborhood, experience, rating, reviews, price, availability, services, bio, serviceAreas = [city]) => {
  const category = categoryForTrade(trade);
  return {
    id, name, trade, city, neighborhood, experience, rating, reviews, price, availability, services, bio, serviceAreas,
    image: serviceCovers[category], category, regionCode: regionForCity(city),
    specialties: services.slice(0, 3),
    slots: ["10 h - 11 h", "14 h - 15 h", "16 h - 17 h"],
    demo: true,
  };
};

export const professionals = [
  person("amine-el-idrissi", "Amine El Idrissi", "Plombier", "Casablanca", "Maarif", 6, 4.8, 42, 180, "Aujourd’hui", ["Réparation de fuite", "Robinetterie", "Débouchage"], "Plombier polyvalent, Amine intervient sur les réparations courantes et prend le temps d’expliquer les options avant de commencer."),
  person("rachid-ait-lahcen", "Rachid Aït Lahcen", "Plombier", "Casablanca", "Gauthier", 8, 4.9, 58, 160, "Aujourd’hui", ["Recherche de fuite", "Installation sanitaire", "Robinetterie"], "Artisan indépendant spécialisé en plomberie domestique. Il privilégie un diagnostic clair et annonce les pièces à prévoir avant l’intervention."),
  person("mehdi-benali", "Mehdi Benali", "Plombier", "Casablanca", "Bourgogne", 10, 4.7, 31, 200, "Demain", ["Canalisations", "Chauffe-eau", "Entretien"], "Professionnel de la maintenance à domicile, Mehdi accompagne les réparations et les petits travaux d’installation."),
  person("sara-el-amrani", "Sara El Amrani", "Électricienne", "Casablanca", "Sidi Maarouf", 7, 4.9, 36, 220, "Aujourd’hui", ["Diagnostic électrique", "Éclairage", "Prises et interrupteurs"], "Électricienne de démonstration proposant des interventions de diagnostic et de remplacement d’équipements domestiques."),
  person("youssef-bennis", "Youssef Bennis", "Peintre", "Casablanca", "Oasis", 9, 4.8, 27, 250, "Cette semaine", ["Peinture intérieure", "Préparation des murs", "Retouches"], "Peintre en bâtiment pour rafraîchir une pièce ou préparer une rénovation légère."),
  person("lina-alaoui", "Lina Alaoui", "Aide ménagère", "Casablanca", "Anfa", 5, 4.9, 44, 180, "Aujourd’hui", ["Ménage régulier", "Nettoyage approfondi", "Repassage"], "Profil de démonstration pour des prestations de ménage organisées selon les besoins du foyer."),
  person("omar-tazi", "Omar Tazi", "Menuisier", "Rabat", "Agdal", 12, 4.8, 33, 280, "Cette semaine", ["Réglage de portes", "Montage", "Petites réparations"], "Menuisier de démonstration pour les réparations, réglages et montages du quotidien."),
  person("noura-benali", "Noura Benali", "Technicienne climatisation", "Rabat", "Hay Riad", 8, 4.7, 26, 300, "Demain", ["Entretien", "Nettoyage", "Diagnostic"], "Technicienne de démonstration pour entretien et diagnostic d’équipements de climatisation."),
  person("karim-mansouri", "Karim Mansouri", "Électricien", "Marrakech", "Guéliz", 11, 4.8, 39, 210, "Aujourd’hui", ["Tableau électrique", "Éclairage", "Dépannage"], "Électricien de démonstration pour le dépannage et les installations domestiques courantes."),
  person("hajar-mazini", "Hajar Mazini", "Peintre", "Marrakech", "Hivernage", 6, 4.9, 22, 240, "Cette semaine", ["Peinture intérieure", "Finitions", "Conseil couleurs"], "Peintre de démonstration attentive aux finitions et à la préparation des surfaces."),
  person("adil-chraibi", "Adil Chraibi", "Technicien électroménager", "Tanger", "Centre-ville", 9, 4.7, 29, 260, "Demain", ["Diagnostic", "Lave-linge", "Réfrigérateur"], "Technicien de démonstration pour diagnostiquer les pannes d’appareils électroménagers."),
  person("meryem-fassi", "Meryem Fassi", "Bricoleuse", "Tanger", "Malabata", 7, 4.8, 24, 190, "Aujourd’hui", ["Montage de meubles", "Fixations", "Petits travaux"], "Profil de démonstration pour les petits travaux de fixation, montage et maintenance domestique."),
  person("hamza-ait-said", "Hamza Aït Said", "Plombier", "Rabat", "Océan", 7, 4.6, 19, 170, "Aujourd’hui", ["Fuites", "Robinetterie", "Entretien"], "Plombier de démonstration pour les besoins de réparation et d’entretien courant."),
  person("imane-cherkaoui", "Imane Cherkaoui", "Aide ménagère", "Marrakech", "Médina", 4, 4.8, 18, 175, "Cette semaine", ["Ménage", "Nettoyage approfondi", "Repassage"], "Profil de démonstration pour organiser les tâches ménagères selon le logement."),
  person("soufiane-amrani", "Soufiane Amrani", "Technicien climatisation", "Agadir", "Centre-ville", 8, 4.8, 21, 290, "Demain", ["Entretien de climatisation", "Diagnostic", "Nettoyage"], "Profil fictif d’entretien et de diagnostic des climatiseurs."),
  person("fatima-zahra-fassi", "Fatima Zahra Fassi", "Menuisière", "Fès", "Centre-ville", 9, 4.9, 25, 260, "Cette semaine", ["Réglage de portes", "Montage", "Petites réparations"], "Profil fictif pour les petits travaux de menuiserie."),
  person("younes-belkacem", "Younes Belkacem", "Plombier", "Meknès", "Centre-ville", 7, 4.7, 17, 175, "Aujourd’hui", ["Fuites", "Robinetterie", "Dépannage"], "Profil fictif pour les réparations courantes de plomberie."),
  person("samira-bouyahia", "Samira Bouyahia", "Électricienne", "Oujda", "Centre-ville", 10, 4.8, 23, 225, "Demain", ["Diagnostic électrique", "Éclairage", "Prises"], "Profil fictif pour les interventions électriques domestiques."),
  person("mohamed-ould-salem", "Mohamed Ould Salem", "Aide ménager", "Laâyoune", "Centre-ville", 6, 4.8, 14, 185, "Cette semaine", ["Ménage", "Nettoyage approfondi", "Entretien"], "Profil fictif pour l’entretien régulier d’un logement."),
  person("amina-ould-mbarek", "Amina Ould Mbarek", "Bricoleuse", "Dakhla", "Centre-ville", 5, 4.7, 12, 210, "Demain", ["Montage de meubles", "Fixations", "Petites réparations"], "Profil fictif pour les petits travaux et le montage."),
  person("bilal-el-harrak", "Bilal El Harrak", "Peintre", "Tétouan", "Centre-ville", 8, 4.8, 18, 245, "Aujourd’hui", ["Peinture intérieure", "Retouches", "Préparation des murs"], "Profil fictif pour rafraîchir une pièce et préparer les surfaces."),
  person("salma-berrada", "Salma Berrada", "Plombière", "El Jadida", "Centre-ville", 7, 4.8, 16, 180, "Demain", ["Recherche de fuite", "Robinetterie", "Installation sanitaire"], "Profil fictif pour les réparations et installations sanitaires."),
  person("ayoub-el-mansouri", "Ayoub El Mansouri", "Électricien", "Safi", "Centre-ville", 9, 4.7, 20, 215, "Cette semaine", ["Éclairage", "Dépannage", "Tableau électrique"], "Profil fictif pour les dépannages électriques domestiques."),
  person("leila-benabdallah", "Leila Benabdallah", "Aide ménagère", "Nador", "Centre-ville", 6, 4.9, 19, 175, "Aujourd’hui", ["Ménage régulier", "Repassage", "Nettoyage approfondi"], "Profil fictif pour l’entretien du logement."),
  person("idriss-el-alaoui", "Idriss El Alaoui", "Technicien climatisation", "Kénitra", "Centre-ville", 7, 4.7, 15, 285, "Demain", ["Entretien", "Diagnostic", "Nettoyage"], "Profil fictif pour l’entretien des climatiseurs."),
  person("hakim-benmoussa", "Hakim Benmoussa", "Menuisier", "Béni Mellal", "Centre-ville", 11, 4.8, 22, 255, "Cette semaine", ["Portes", "Montage", "Réglages"], "Profil fictif pour la menuiserie et les petits réglages."),
  person("najat-ait-omar", "Najat Aït Omar", "Technicienne électroménager", "Errachidia", "Centre-ville", 8, 4.8, 13, 265, "Demain", ["Diagnostic", "Réfrigérateur", "Lave-linge"], "Profil fictif pour le diagnostic des appareils domestiques."),
  person("khalid-ait-said", "Khalid Aït Said", "Peintre", "Guelmim", "Centre-ville", 8, 4.7, 12, 235, "Aujourd’hui", ["Peinture intérieure", "Finitions", "Retouches"], "Profil fictif pour la peinture et les finitions intérieures."),
];

const searchAliases = {
  "Plomberie": ["plomb", "fuite", "robinet"], "Électricité": ["electric"], "Peinture": ["peint"],
  "Ménage": ["menag", "nettoyage"], "Menuiserie": ["menuis"], "Climatisation": ["climatis"],
  "Réparation d’électroménager": ["electromenager", "refrigerateur", "lave linge"],
  "Bricolage et maintenance": ["bricol", "maintenance", "montage"],
};

export function categoryForSearch(query) {
  const value = normalizeLocationName(query);
  return Object.entries(searchAliases).find(([, aliases]) => aliases.some((alias) => value.includes(alias)))?.[0] || "";
}

export function matchesService(professional, query = "", category = "") {
  if (category && professional.category !== category) return false;
  const value = normalizeLocationName(query);
  if (!value) return true;
  const inferred = categoryForSearch(value);
  if (inferred) return professional.category === inferred;
  return normalizeLocationName([professional.name, professional.trade, professional.category, ...professional.services].join(" ")).includes(value);
}

export function servesLocation(professional, city = "", regionCode = "") {
  if (city) return professional.serviceAreas.some((area) => normalizeLocationName(area) === normalizeLocationName(city)) && (!regionCode || professional.regionCode === regionCode);
  return !regionCode || professional.regionCode === regionCode;
}

export function neighborhoodsForCity(city) {
  if (!city) return [];
  return [...new Set(professionals.filter((professional) => servesLocation(professional, city)).map((professional) => professional.neighborhood))];
}

export const primaryOffers = [
  { professionalId: "amine-el-idrissi", price: 180, time: "10 h - 11 h", note: "Déplacement et main-d’œuvre inclus" },
  { professionalId: "rachid-ait-lahcen", price: 160, time: "10 h - 11 h", note: "10 MAD au-dessus de votre budget" },
  { professionalId: "mehdi-benali", price: 200, time: "09 h - 10 h", note: "Déplacement et main-d’œuvre inclus" },
];

export function getProfessional(id) {
  return professionals.find((professional) => professional.id === id);
}
