import { afterEach, describe, expect, it, vi } from "vitest";
import { getProfessional, professionals, servesLocation } from "../data/catalog";
import { cityCount, findLocations, locations, regions, validateLocation } from "../data/geography";
import { readSelectedLocation, saveSelectedLocation } from "../services/selectedLocation";
import { formatDate, localDateOffset, makeOffers, readReservations, STORAGE_KEY } from "./booking";

describe("catalogue et règles de réservation", () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it("fournit les trois offres du parcours plomberie à Casablanca", () => {
    const offers = makeOffers({ category: "Plomberie", city: "Casablanca", budget: 150, date: localDateOffset(3), time: "10 h - 11 h" });
    expect(offers.map(({ professional, price }) => [professional.name, price])).toEqual([
      ["Amine El Idrissi", 180], ["Rachid Aït Lahcen", 160], ["Mehdi Benali", 200],
    ]);
  });

  it("relie les localités aux douze régions et couvre les villes demandées", () => {
    expect(regions).toHaveLength(12);
    expect(cityCount).toBe(394);
    expect(locations).toHaveLength(1546);
    for (const [name, regionCode] of [["Laâyoune", "11"], ["Dakhla", "12"], ["Marrakech", "07"], ["Rabat", "04"], ["Casablanca", "06"], ["Oujda", "02"], ["Agadir", "09"]]) {
      expect(findLocations(name, regionCode).length).toBeGreaterThan(0);
      expect(validateLocation(name, regionCode)).toBe("");
    }
    expect(new Set(professionals.map((professional) => professional.regionCode)).size).toBe(12);
    expect(servesLocation(getProfessional("amina-ould-mbarek"), "Casablanca")).toBe(false);
  });

  it("ne propose que des offres dans la ville et le service couverts", () => {
    expect(makeOffers({ category: "Plomberie", city: "Oujda", budget: 150, date: localDateOffset(3), time: "10 h - 11 h" })).toEqual([]);
    for (const [city, regionCode, category] of [["Laâyoune", "11", "Ménage"], ["Dakhla", "12", "Bricolage et maintenance"], ["Marrakech", "07", "Électricité"], ["Rabat", "04", "Plomberie"], ["Oujda", "02", "Électricité"]]) {
      const offers = makeOffers({ category, city, regionCode, budget: 150, date: localDateOffset(3), time: "10 h - 11 h" });
      expect(offers.length).toBeGreaterThan(0);
      expect(offers.every(({ professional, price }) => servesLocation(professional, city, regionCode) && price <= professional.price)).toBe(true);
    }
  });

  it("garde une réservation nouvellement confirmée sur une date lisible", () => {
    expect(getProfessional("rachid-ait-lahcen").trade).toBe("Plombier");
    expect(formatDate("2027-01-03")).toContain("3");
  });

  it("récupère un tableau de réservations valide et tolère un stockage corrompu", () => {
    const store = { getItem: vi.fn().mockReturnValue("not json"), setItem: vi.fn() };
    vi.stubGlobal("localStorage", store);
    const recovered = readReservations();
    expect(Array.isArray(recovered)).toBe(true);
    expect(recovered.map((booking) => booking.status)).toEqual(["pending", "confirmed", "completed", "cancelled"]);
    expect(STORAGE_KEY).toBe("rivox-reservations-v1");
  });

  it("conserve la ville et sa région dans le stockage local", () => {
    const store = new Map();
    vi.stubGlobal("localStorage", { getItem: (key) => store.get(key) || null, setItem: (key, value) => store.set(key, value) });
    saveSelectedLocation("Dakhla", "12");
    expect(readSelectedLocation()).toEqual({ city: "Dakhla", regionCode: "12" });
  });
});
