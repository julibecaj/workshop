import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test, type Response } from "@playwright/test";

const directory = resolve("src/assets/fonts/local");
const families = [
  {
    variable: "--font-cabinet-grotesk", name: /cabinet/i, fallback: "system-ui",
    files: ["CabinetGrotesk-Variable.woff2"], weights: [400, 500, 600, 700],
  },
  {
    variable: "--font-thunder", name: /thunder/i, fallback: "system-ui",
    files: ["Thunder-BoldLC.woff2", "Thunder-ExtraBoldLC.woff2"], weights: [700, 800],
  },
  {
    variable: "--font-offbit", name: /offbit/i, fallback: "ui-monospace",
    files: ["OffBit-Regular.ttf"], weights: [400],
  },
].map((family) => ({
  ...family,
  provisioned: family.files.every((path) => existsSync(resolve(directory, path))),
}));

const digest = (body: Buffer) => createHash("sha256").update(body).digest("hex");

test("local faces serve unchanged files and render Albanian letters at each weight", async ({ page, browserName }) => {
  const responses: Response[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "font") responses.push(response);
  });
  await page.goto("/");
  await expect(page.getByRole("combobox", { name: "Theme" })).toBeEnabled();

  // FontFaceSet.load alone cannot detect a different font supplying missing glyphs.
  const cdp = browserName === "chromium" ? await page.context().newCDPSession(page) : null;
  await cdp?.send("DOM.enable");
  await cdp?.send("CSS.enable");
  const expected: string[] = [];
  for (const family of families) {
    const value = await page.locator("body").evaluate(
      (body, variable) => getComputedStyle(body).getPropertyValue(variable).trim(), family.variable,
    );
    if (!family.provisioned) {
      expect(value).toBe("");
      continue;
    }

    expect(value).toMatch(family.name);
    expected.push(...family.files.map((file) => digest(readFileSync(resolve(directory, file)))));
    for (const weight of family.weights) {
      const faces = await page.evaluate(async ({ value, weight }) => {
        const probe = document.createElement("span");
        probe.id = "font-probe";
        probe.textContent = "ëËçÇ";
        probe.style.font = `${weight} 32px ${value}`;
        document.body.append(probe);
        const loaded = await document.fonts.load(probe.style.font, probe.textContent);
        await document.fonts.ready;
        return loaded.map((face) => [face.weight, face.status]);
      }, { value, weight });
      const descriptor = family.variable === "--font-cabinet-grotesk" ? "400 700" : String(weight);
      expect(faces).toEqual([[descriptor, "loaded"]]);
      if (cdp) {
        const { root } = await cdp.send("DOM.getDocument");
        const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#font-probe" });
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        expect(fonts).toMatchObject([{ isCustomFont: true, familyName: family.name, glyphCount: 4 }]);
        if (family.variable === "--font-thunder") {
          expect(fonts[0].postScriptName).toBe(weight === 700 ? "Thunder-BoldLC" : "Thunder-ExtraBoldLC");
        } else if (family.variable === "--font-offbit") {
          expect(fonts[0].postScriptName).toBe("OffBit-Regular");
        }
      }
      await page.locator("#font-probe").evaluate((probe) => probe.remove());
    }
  }

  const served = await Promise.all(responses.map(async (response) => {
    expect(response.ok()).toBe(true);
    expect(new URL(response.url()).pathname).toMatch(/^\/_next\/static\/media\/.*\.(woff2|ttf)$/);
    return digest(await response.body());
  }));
  expect(served.sort()).toEqual(expected.sort());
});

test("Home and Explore use the intended roles and weights, including missing-family fallbacks", async ({ page, browserName }) => {
  const [ui, display, accent] = families;
  const cdp = browserName === "chromium" ? await page.context().newCDPSession(page) : null;
  await cdp?.send("DOM.enable");
  await cdp?.send("CSS.enable");
  for (const path of ["/", "/workshops"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const root = (await cdp?.send("DOM.getDocument"))?.root;
    const roles = [
      [".public-header > .public-wordmark", ui, 700],
      [".public-desktop-nav a", ui, 400],
      [".public-desktop-account label", ui, 600],
      [".public-field", ui, 400],
      ["h1 span", display, 700],
      [".workshop-poster-title span", display, 700],
      [".workshop-poster .public-eyebrow", accent, 400],
      [".workshop-card-info h3", ui, 700],
      [".public-footer nav a", ui, 400],
    ] as const;
    for (const [selector, family, weight] of roles) {
      const element = page.locator(selector).first();
      const stack = await element.evaluate((node) => getComputedStyle(node).fontFamily);
      const first = stack.split(",")[0].trim();
      if (family.provisioned) {
        expect(first, selector).toMatch(family.name);
        // Inputs paint their placeholder in a shadow tree, not a direct text node.
        if (cdp && root && selector !== ".public-field") {
          const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
          const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
          expect(fonts, selector).toMatchObject([{ isCustomFont: true, familyName: family.name }]);
        }
      } else {
        expect(first, selector).toBe(family.fallback);
      }
      await expect(element).toHaveCSS("font-weight", String(weight));
    }
  }
  await expect(page.locator(".public-desktop-nav [aria-current]")).toHaveCSS("font-weight", "400");
});

test("refined frame sizes and compact sort labels fit their viewports", async ({ page }) => {
  const [ui, display] = families;
  for (const width of [390, 1440]) {
    const mobile = width === 390;
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/workshops"]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator(".public-header > .public-wordmark")).toHaveCSS("font-size", mobile ? "24px" : "30px");
      if (display.provisioned) {
        const sizes = path === "/" ? [100, 154] : [72, 132];
        const size = sizes[mobile ? 0 : 1];
        const heading = page.locator("h1");
        await expect(heading).toHaveCSS("font-size", size + "px");
        await expect(heading).toHaveCSS("letter-spacing", "normal");
        const line = await heading.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
        expect(line).toBeCloseTo(size * 0.92, 1);
        await expect(page.locator(".workshop-poster-title").first()).toHaveCSS("font-size", mobile ? "64px" : "72px");
      }
    }
  }

  if (ui.provisioned) {
    for (const width of [320, 367, 368, 390]) {
      await page.setViewportSize({ width, height: 844 });
      const clipped = await page.locator(".explore-sort-select").evaluate((select: HTMLSelectElement) => {
        const style = getComputedStyle(select);
        const available = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const context = document.createElement("canvas").getContext("2d")!;
        context.font = style.font;
        return Array.from(select.options, (option) => option.text)
          .filter((label) => context.measureText(label).width > available);
      });
      expect(clipped, `Sort labels at ${width}px`).toEqual([]);
    }
  }
});
