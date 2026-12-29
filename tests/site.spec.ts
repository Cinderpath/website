import path from "node:path";
import { pathToFileURL } from "node:url";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Covers features/site.feature. The site is static, so pages are opened from disk.
const SITE_DIR = path.resolve(__dirname, "../site");
const pageUrl = (file: string): string => pathToFileURL(path.join(SITE_DIR, file)).href;

const PAGES = ["index.html", "privacy.html", "404.html"] as const;
const COMPANY_LINKEDIN = "https://www.linkedin.com/company/cinderpath";
const ALLOWED_LINKS = [
  /^#[a-z-]+$/,
  /^(\/|index\.html|privacy\.html)$/,
  /^mailto:dan@cinderpath\.ai(\?|$)/,
  /^tel:\+12622780559$/,
  new RegExp(`^${COMPANY_LINKEDIN}$`),
];
const VIEWPORTS = [
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
] as const;

test.describe("Website", () => {
  test("leads with AI implementation, backed by quality", async ({ page }) => {
    await page.goto(pageUrl("index.html"));

    await expect(page.getByRole("heading", { level: 1 })).toContainText(/trust/i);
    await expect(page.locator("main > section h2")).toHaveText([
      "What I can build for you",
      "Would you ship this answer?",
      "Two ways to work together",
      "How a project runs",
      "Tell me what you're working on",
    ]);
    await expect(page.locator("#build h3")).toHaveCount(3);
    await expect(page.locator("#services h3")).toHaveText([
      "AI Implementation",
      "AI Quality Implementation",
    ]);
  });

  test("traces each sentence of an AI answer to its source", async ({ page }) => {
    await page.goto(pageUrl("index.html"));
    const example = page.locator("#example");
    const claims = example.getByRole("button");
    const activePassage = example.locator("mark.active");

    await expect(example).toContainText(/made-up/i);
    await expect(claims).toHaveCount(3);
    await expect(claims.nth(0)).toHaveAttribute("aria-expanded", "true");
    await expect(example.locator("#verdict-1")).toContainText("Contradicted");
    await expect(activePassage).toContainText("14 days");

    await claims.nth(2).focus();
    await page.keyboard.press("Enter");

    await expect(claims.nth(0)).toHaveAttribute("aria-expanded", "false");
    await expect(example.locator("#verdict-1")).toBeHidden();
    await expect(example.locator("#verdict-3")).toContainText("Supported");
    await expect(activePassage).toHaveCount(1);
    await expect(activePassage).toContainText("original payment method");
  });

  test("shows every verdict without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto(pageUrl("index.html"));

    for (const id of ["#verdict-1", "#verdict-2", "#verdict-3"]) {
      await expect(page.locator(id)).toBeVisible();
    }
    await context.close();
  });

  test("offers a readable email address that opens a mail client", async ({ page }) => {
    await page.goto(pageUrl("index.html"));

    const email = page.getByRole("link", { name: "dan@cinderpath.ai" }).first();

    await expect(email).toBeVisible();
    await expect(email).toHaveAttribute("href", /^mailto:dan@cinderpath\.ai/);
  });

  test("offers a phone number that starts a call", async ({ page }) => {
    await page.goto(pageUrl("index.html"));

    const phone = page.getByRole("link", { name: "(262) 278-0559" });

    await expect(phone).toBeVisible();
    await expect(phone).toHaveAttribute("href", "tel:+12622780559");
  });

  test("introduces the founder's specialty as Quality", async ({ page }) => {
    await page.goto(pageUrl("index.html"));

    await expect(page.locator(".hero p")).toContainText("specializing in Quality");
    await expect(page).toHaveTitle("Cinderpath | AI Implementation and Quality Consulting");
  });

  test("links to the company LinkedIn page", async ({ page }) => {
    await page.goto(pageUrl("index.html"));

    const company = page.getByRole("link", { name: "Cinderpath on LinkedIn" });

    await expect(company).toHaveAttribute("href", COMPANY_LINKEDIN);
  });

  for (const file of ["index.html", "privacy.html"]) {
    test(`${file} footer names Cinderpath AI`, async ({ page }) => {
      await page.goto(pageUrl(file));

      await expect(page.locator("footer span")).toHaveText("© 2027 Cinderpath AI");
    });
  }

  for (const file of PAGES) {
    test(`${file} links only to expected places`, async ({ page }) => {
      await page.goto(pageUrl(file));

      const hrefs = await page
        .locator("a")
        .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));

      expect(hrefs.length).toBeGreaterThan(0);
      expect(hrefs.filter((h) => !ALLOWED_LINKS.some((link) => link.test(h)))).toEqual([]);
    });

    for (const viewport of VIEWPORTS) {
      test(`${file} is accessible, fits, and self-contained at ${viewport.width}px`, async ({
        page,
      }) => {
        const external: string[] = [];
        page.on("request", (r) => {
          if (!r.url().startsWith("file:")) external.push(r.url());
        });
        await page.setViewportSize(viewport);
        await page.goto(pageUrl(file));

        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );

        expect(violations).toEqual([]);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(external).toEqual([]);
      });
    }
  }
});
