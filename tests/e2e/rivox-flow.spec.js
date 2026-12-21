import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const captures = path.resolve(here, "../../test-results/captures/react");
const routes = [
  ["accueil", "/"],
  ["services", "/services?service=Plomberie&ville=Casablanca"],
  ["professionnel", "/professionnels/rachid-ait-lahcen"],
  ["reservation", "/reservation/rachid-ait-lahcen"],
  ["mes-reservations", "/mes-reservations"],
];

const resetStorageOnce = () => {
  if (!sessionStorage.getItem("rivox-test-reset")) {
    localStorage.clear();
    sessionStorage.setItem("rivox-test-reset", "1");
  }
};

async function startSearch(page) {
  await page.goto("/");
  await page.getByLabel("Quel service ?").fill("Plomberie");
  await page.getByLabel("Ville ou commune").fill("Casablanca");
  await page.getByRole("button", { name: "Rechercher" }).click();
  await expect(page).toHaveURL(/services\?service=Plomberie&ville=Casablanca/);
  await expect(page.locator(".result-card")).toHaveCount(3);
  if (await page.evaluate(() => innerWidth <= 760)) {
    const panel = page.locator(".filter-panel");
    if (!(await panel.evaluate((node) => node.open))) await panel.locator("summary").click();
  }
}

async function completeBooking(page) {
  await startSearch(page);
  await page.getByRole("button", { name: "Budget maîtrisé" }).click();
  await expect(page.locator(".result-card")).toHaveCount(2);
  await page.getByRole("button", { name: "Effacer les filtres" }).click();
  await startSearch(page);
  await page.locator(".result-card").filter({ hasText: "Rachid Aït Lahcen" }).getByRole("link", { name: /Voir le profil/ }).click();
  await expect(page.getByRole("heading", { name: "Rachid Aït Lahcen" })).toBeVisible();
  await page.getByLabel("Créneau").selectOption({ label: "10 h - 11 h" });
  await page.getByRole("link", { name: /Réserver ou proposer un budget/ }).click();
  await expect(page.getByRole("heading", { name: "Finalisez votre intervention." })).toBeVisible();
  await expect(page.getByLabel("Votre budget (MAD)")).toHaveValue("150");
  await expect(page.getByLabel("Adresse de l’intervention")).toHaveValue("12, rue Exemple, Gauthier, Casablanca");
  await page.getByLabel("Que se passe-t-il ?").fill("Fuite d’eau sous l’évier, elle coule quand je le vide.");
  await page.getByRole("button", { name: "Recevoir les offres" }).click();
  await expect(page.locator(".offer-card")).toHaveCount(3);
  await expect(page.locator(".offer-card").nth(0)).toContainText("180 MAD");
  await expect(page.locator(".offer-card").nth(1)).toContainText("160 MAD");
  await expect(page.locator(".offer-card").nth(2)).toContainText("200 MAD");
  await page.locator(".offer-card").filter({ hasText: "Amine El Idrissi" }).getByRole("button", { name: "Refuser" }).click();
  await expect(page.locator(".offer-card")).toHaveCount(2);
  await page.getByRole("button", { name: "Mettre à jour les offres" }).click();
  await expect(page.locator(".offer-card")).toHaveCount(3);
  const rachidOffer = page.locator(".offer-card").filter({ hasText: "Rachid Aït Lahcen" });
  await rachidOffer.getByRole("button", { name: "Choisir cette offre" }).click();
  await expect(rachidOffer).toHaveAttribute("data-selected", "true");
  await expect(page.locator(".booking-summary")).toContainText("160 MAD");
  await page.getByRole("button", { name: "Confirmer ma réservation" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Confirmer" }).click();
  await expect(page).toHaveURL(/mes-reservations/);
  await expect(page.getByRole("status")).toContainText("Votre réservation est confirmée");
  await expect(page.locator(".reservation-card").filter({ hasText: "Rachid Aït Lahcen" }).first()).toContainText("160 MAD");
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("rivox-reservations-v1")));
  expect(stored.some((booking) => booking.professionalId === "rachid-ait-lahcen" && booking.acceptedPrice === 160 && booking.status === "confirmed")).toBe(true);
  await page.reload();
  await expect(page.locator(".reservation-card").filter({ hasText: "Rachid Aït Lahcen" })).toHaveCount(2);
}

test("la recherche propose les localités des douze régions", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#home-region option")).toHaveCount(13);
  await expect(page.locator("#home-city-locations option")).toHaveCount(1546);
  const locations = await page.locator("#home-city-locations option").evaluateAll((options) => options.map((option) => option.value));
  expect(locations).toContain("Oujda");
  expect(locations).toContain("Agadir");
  expect(locations).toContain("Laâyoune");
  expect(locations).toContain("Dakhla");
  await page.getByLabel("Ville ou commune").fill("Oujda");
  await page.getByRole("button", { name: "Rechercher" }).click();
  await expect(page).toHaveURL(/ville=Oujda/);
  await expect(page.locator(".result-card")).toHaveCount(1);
  await expect(page.locator(".result-card")).toContainText("Samira Bouyahia");
  await page.reload();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("rivox-selected-location-v1")));
  expect(stored).toEqual({ city: "Oujda", regionCode: "02" });
});

test("les profils suivent la ville et la région, avec un état vide honnête", async ({ page }) => {
  for (const [city, region, service] of [["Laâyoune", "11", "Ménage"], ["Dakhla", "12", "Bricolage et maintenance"], ["Marrakech", "07", "Électricité"], ["Rabat", "04", "Plomberie"], ["Casablanca", "06", "Plomberie"]]) {
    await page.goto(`/services?${new URLSearchParams({ service, ville: city, region })}`);
    await expect(page.locator(".result-card").first()).toBeVisible();
    await expect(page.locator(".results-head")).toContainText(city);
    const cards = await page.locator(".result-card").allTextContents();
    expect(cards.every((text) => text.includes(city))).toBe(true);
  }
  await page.goto("/services?ville=Essaouira&region=07");
  await expect(page.getByRole("heading", { name: "Aucun professionnel pour ces critères." })).toBeVisible();
  await expect(page.getByText(/Aucun profil fictif ne couvre actuellement Essaouira/)).toBeVisible();
});

test("les filtres et la ville changent sans conserver une catégorie contradictoire", async ({ page }) => {
  await page.goto("/services?service=Plomberie&ville=Casablanca&region=06");
  await page.getByLabel("Catégorie de service").selectOption("Électricité");
  await expect(page.locator(".result-card")).toHaveCount(1);
  await expect(page.locator(".result-card")).toContainText("Sara El Amrani");
  await page.getByLabel("Ville ou commune").fill("Marrakech");
  await expect(page.getByLabel("Région")).toHaveValue("07");
  await page.getByRole("button", { name: "Rechercher" }).click();
  await expect(page.locator(".result-card")).toContainText("Karim Mansouri");
});

test("le lien Comment ça marche rejoint la section depuis un profil", async ({ page }) => {
  await page.goto("/professionnels/rachid-ait-lahcen");
  await page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: "Comment ça marche" }).click();
  await expect(page).toHaveURL(/\/#comment$/);
  await expect(page.getByRole("heading", { name: "Votre prochaine réparation, en trois étapes." })).toBeInViewport();
});

test.describe("parcours de réservation", () => {
  for (const viewport of [{ name: "desktop", width: 1440, height: 1000 }, { name: "mobile", width: 390, height: 844 }]) {
    test(`recherche, négociation et confirmation · ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.addInitScript(resetStorageOnce);
      await completeBooking(page);
      const dimensions = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width);
    });
  }

  test("valide les champs et refuse une date passée ou un budget nul", async ({ page }) => {
    await page.goto("/reservation/rachid-ait-lahcen");
    await page.getByLabel("Adresse de l’intervention").fill("");
    await page.getByLabel("Votre budget (MAD)").fill("0");
    await page.getByLabel("Date souhaitée").fill("2020-01-01");
    await page.getByRole("button", { name: "Recevoir les offres" }).click();
    await expect(page.getByText("Renseignez l’adresse de l’intervention.")).toBeVisible();
    await expect(page.getByText("La date doit être ultérieure à aujourd’hui.")).toBeVisible();
    await expect(page.getByText("Indiquez un budget supérieur à 0 MAD.")).toBeVisible();
    await expect(page.locator(".offer-card")).toHaveCount(0);
  });

  test("refuser toutes les offres puis relancer la négociation après modification du budget", async ({ page }) => {
    await page.goto("/reservation/rachid-ait-lahcen");
    await page.getByRole("button", { name: "Recevoir les offres" }).click();
    await expect(page.locator(".offer-card")).toHaveCount(3);
    await page.getByRole("button", { name: "Refuser toutes les offres" }).click();
    await expect(page.getByRole("heading", { name: "Toutes les offres sont refusées." })).toBeVisible();
    await page.getByLabel("Votre budget (MAD)").fill("175");
    await page.getByRole("button", { name: "Relancer la négociation" }).click();
    await expect(page.locator(".offer-card")).toHaveCount(3);
    await expect(page.getByLabel("Votre budget (MAD)")).toHaveValue("175");
  });

  test("empêche de confirmer une offre après modification de la demande", async ({ page }) => {
    await page.goto("/reservation/rachid-ait-lahcen");
    await page.getByRole("button", { name: "Recevoir les offres" }).click();
    await page.locator(".offer-card").filter({ hasText: "Rachid Aït Lahcen" }).getByRole("button", { name: "Choisir cette offre" }).click();
    await page.getByLabel("Votre budget (MAD)").fill("200");
    await expect(page.getByRole("heading", { name: "Actualisez les offres." })).toBeVisible();
    await expect(page.getByRole("button", { name: "Confirmer ma réservation" })).toBeDisabled();
  });

  test("réserve dans une autre région avec la bonne ville et le bon créneau", async ({ page }) => {
    await page.addInitScript(resetStorageOnce);
    await page.goto("/professionnels/amina-ould-mbarek");
    await page.getByRole("link", { name: /Réserver ou proposer un budget/ }).click();
    await expect(page.getByLabel("Adresse de l’intervention")).toHaveValue(/Dakhla$/);
    await page.getByLabel("Que se passe-t-il ?").fill("Installer une étagère dans le salon.");
    await page.getByRole("button", { name: "Recevoir les offres" }).click();
    await expect(page.locator(".offer-card")).toHaveCount(1);
    await page.getByRole("button", { name: "Choisir cette offre" }).click();
    await page.getByRole("button", { name: "Confirmer ma réservation" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Confirmer" }).click();
    await expect(page).toHaveURL(/mes-reservations/);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("rivox-reservations-v1")));
    const booking = stored.find((item) => item.professionalId === "amina-ould-mbarek" && item.status === "confirmed");
    expect(booking).toMatchObject({ city: "Dakhla", regionCode: "12", time: "10 h - 11 h" });
    await page.reload();
    await expect(page.locator(`[data-reservation-id="${booking.id}"]`)).toContainText("Dakhla");
  });

  test("enregistre le créneau de l’offre acceptée", async ({ page }) => {
    await page.addInitScript(resetStorageOnce);
    await page.goto("/reservation/rachid-ait-lahcen");
    await page.getByRole("button", { name: "Recevoir les offres" }).click();
    await page.locator(".offer-card").filter({ hasText: "Mehdi Benali" }).getByRole("button", { name: "Choisir cette offre" }).click();
    await expect(page.locator(".booking-summary")).toContainText("09 h - 10 h");
    await page.getByRole("button", { name: "Confirmer ma réservation" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Confirmer" }).click();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("rivox-reservations-v1")));
    expect(stored.find((item) => item.professionalId === "mehdi-benali" && item.status === "confirmed")).toMatchObject({ time: "09 h - 10 h", acceptedPrice: 200 });
  });

  test("annule une réservation à venir et enregistre une évaluation terminée", async ({ page }) => {
    await page.addInitScript(resetStorageOnce);
    await page.goto("/mes-reservations");
    page.on("dialog", (dialog) => dialog.accept());
    const confirmed = page.locator('.reservation-card[data-status="confirmed"]').first();
    const reservationId = await confirmed.getAttribute("data-reservation-id");
    await confirmed.getByRole("button", { name: "Annuler" }).click();
    await page.getByRole("tab", { name: /Historique/ }).click();
    await expect(page.locator(`.reservation-card[data-reservation-id="${reservationId}"]`)).toHaveAttribute("data-status", "cancelled");
    const completed = page.locator('.reservation-card[data-status="completed"]');
    await completed.getByRole("button", { name: "5 sur 5" }).click();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("rivox-reservations-v1")));
    expect(stored.some((booking) => booking.status === "cancelled")).toBe(true);
    expect(stored.some((booking) => booking.status === "completed" && booking.rating === 5)).toBe(true);
  });
});

test("les cinq routes chargent aux huit largeurs et ne débordent pas", async ({ browser }) => {
  test.setTimeout(240_000);
  const context = await browser.newContext();
  const page = await context.newPage();
  const failures = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") failures.push(message.text()); });
  page.on("response", (response) => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  for (const width of [1920, 1440, 1280, 1024, 768, 390, 375, 320]) {
    await page.setViewportSize({ width, height: width <= 390 ? 844 : 1000 });
    for (const [, route] of routes) {
      await page.goto(route);
      await expect(page.locator("main h1")).toHaveCount(1);
      await page.locator("img").evaluateAll(async (images) => { await Promise.all(images.map(async (image) => { image.loading = "eager"; try { await image.decode(); } catch { return; } })); });
      const result = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, headings: document.querySelectorAll("main h1").length, broken: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.src) }));
      expect(result.scroll, `${route} déborde à ${width}px`).toBeLessThanOrEqual(result.width);
      expect(result.headings, `${route} doit afficher un titre principal`).toBe(1);
      expect(result.broken, `${route} images cassées`).toEqual([]);
    }
  }
  expect(failures).toEqual([]);
  await context.close();
});

test("recherche, filtres et choix d’offre restent utilisables aux sept largeurs demandées", async ({ page }) => {
  test.setTimeout(180_000);
  for (const width of [375, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: width <= 390 ? 844 : 1000 });
    await page.goto("/services?service=Plomberie&ville=Casablanca&region=06");
    await expect(page.locator(".result-card")).toHaveCount(3);
    await page.getByRole("button", { name: "Budget maîtrisé" }).click();
    await expect(page.locator(".result-card")).toHaveCount(2);
    await page.goto("/reservation/rachid-ait-lahcen");
    await page.getByRole("button", { name: "Recevoir les offres" }).click();
    await expect(page.locator(".offer-card")).toHaveCount(3);
    await page.locator(".offer-card").filter({ hasText: "Rachid Aït Lahcen" }).getByRole("button", { name: "Choisir cette offre" }).click();
    await expect(page.locator(".booking-summary")).toContainText("160 MAD");
  }
});

for (const viewport of [{ label: "desktop-1440", width: 1440, height: 1000 }, { label: "mobile-390", width: 390, height: 844 }]) {
  test(`capture de référence ${viewport.label}`, async ({ page }) => {
    await fs.mkdir(captures, { recursive: true });
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.addInitScript(resetStorageOnce);
    for (const [slug, route] of routes) {
      await page.goto(route);
      await expect(page.locator("main h1")).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      await page.locator("img").evaluateAll(async (images) => { await Promise.all(images.map(async (image) => { image.loading = "eager"; await image.decode(); })); });
      if (slug === "services" && viewport.width > 760) await page.locator(".filter-panel").evaluate((node) => { node.open = true; });
      await page.screenshot({ path: path.join(captures, `${slug}-${viewport.label}.png`), fullPage: true, animations: "disabled" });
    }
  });
}

test("menu et panneau des filtres restent utilisables sur mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".mobile-menu summary").click();
  await expect(page.getByRole("navigation", { name: "Navigation mobile" })).toBeVisible();
  await page.getByRole("navigation", { name: "Navigation mobile" }).getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL(/services/);
  const filters = page.locator(".filter-panel");
  await expect(filters).not.toHaveAttribute("open", "");
  await filters.locator("summary").click();
  await expect(filters).toHaveAttribute("open", "");
});
