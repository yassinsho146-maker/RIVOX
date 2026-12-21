import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/services?service=Plomberie&ville=Casablanca",
  "/professionnels/rachid-ait-lahcen",
  "/reservation/rachid-ait-lahcen",
  "/mes-reservations",
];

test("structure sémantique, noms accessibles, labels, images et focus clavier", async ({ page }) => {
  test.setTimeout(60_000);
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator("main h1")).toHaveCount(1);
    const audit = await page.evaluate(() => {
      const accessibleName = (element) => element.getAttribute("aria-label") || element.getAttribute("aria-labelledby") || element.innerText?.trim() || element.querySelector("img[alt]")?.alt || "";
      const missingLabels = [...document.querySelectorAll("input, select, textarea")].filter((element) => !element.labels?.length && !element.getAttribute("aria-label") && !element.getAttribute("aria-labelledby")).map((element) => element.outerHTML.slice(0, 120));
      const unnamedControls = [...document.querySelectorAll("button, a[href]")].filter((element) => !accessibleName(element)).map((element) => element.outerHTML.slice(0, 120));
      const missingAlt = [...document.images].filter((image) => !image.hasAttribute("alt")).map((image) => image.src);
      return { headings: document.querySelectorAll("main h1").length, missingLabels, unnamedControls, missingAlt };
    });
    expect(audit.headings, `${route} titre principal`).toBe(1);
    expect(audit.missingLabels, `${route} labels de champs`).toEqual([]);
    expect(audit.unnamedControls, `${route} noms des contrôles`).toEqual([]);
    expect(audit.missingAlt, `${route} textes alternatifs`).toEqual([]);
  }

  await page.goto("/");
  await page.keyboard.press("Tab");
  const focus = await page.evaluate(() => ({ tag: document.activeElement.tagName, width: getComputedStyle(document.activeElement).outlineWidth, style: getComputedStyle(document.activeElement).outlineStyle }));
  expect(focus.tag).not.toBe("BODY");
  expect(focus.width).toBe("3px");
  expect(focus.style).toBe("solid");
});
