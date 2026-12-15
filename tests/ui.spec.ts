import { createRequire } from "node:module";
import { expect, test } from "@playwright/test";

const { renderFixture } = createRequire(__filename)("../.next/test-fixtures/tests/fixtures/ui") as {
  renderFixture: () => string;
};

test("primitives expose native semantics and style interactive states", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const stylesheets = await page.locator('link[rel="stylesheet"]').evaluateAll((nodes) => {
    return nodes.map((node) => node.outerHTML);
  });
  expect(stylesheets.length).toBeGreaterThan(0);
  await page.setContent(`<!doctype html><html lang="en" data-theme="light"><head>${stylesheets.join("")}</head><body>${renderFixture()}</body></html>`);

  const name = page.getByRole("textbox", { name: "Name" });
  await page.keyboard.press("Tab");
  await expect(name).toBeFocused();
  await expect(name).toHaveCSS("outline-color", "rgb(10, 61, 255)");
  await expect(name).toHaveCSS("border-radius", "6px");
  await name.fill("Workshop");
  await expect(name).toHaveValue("Workshop");
  const notes = page.getByRole("textbox", { name: "Notes" });
  await expect(notes).toHaveAccessibleDescription("Notes are too short.");
  await notes.hover();
  await expect(notes).toHaveCSS("border-color", "rgb(173, 35, 53)");
  await expect(page.getByRole("textbox", { name: "Disabled field" })).toBeDisabled();

  const save = page.getByRole("button", { name: "Save", exact: true });
  await expect(save).toHaveCSS("background-color", "rgb(10, 61, 255)");
  await save.hover();
  await expect(save).toHaveCSS("background-color", "rgb(8, 49, 204)");
  await page.mouse.down();
  await expect(save).toHaveCSS("background-color", "rgb(7, 41, 172)");
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Unavailable" })).toBeDisabled();
  const saving = page.getByRole("button", { name: "Saving" });
  await expect(saving).toBeDisabled();
  await expect(saving).toHaveAttribute("aria-busy", "true");
  const add = page.getByRole("button", { name: "Add" });
  await expect(add).toHaveCSS("width", "40px");
  await expect(add).toHaveCSS("padding-inline-start", "0px");
  await expect(page.getByRole("separator")).toBeVisible();
  await expect(page.getByText("Preview")).toHaveCSS("border-radius", "4px");
  await expect(page.locator("#placeholder")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#placeholder")).toHaveCSS("animation-name", "none");
});

const normalText = [
  ["foreground", "background"],
  ["foreground", "surface"],
  ["foreground", "muted"],
  ["muted-foreground", "background"],
  ["muted-foreground", "surface"],
  ["muted-foreground", "muted"],
  ["action-foreground", "action"],
  ["action-foreground", "action-hover"],
  ["action-foreground", "action-active"],
  ["link", "background"],
  ["link", "surface"],
  ["danger", "surface"],
  ["badge-accent-foreground", "badge-accent"],
] as const;

const nonText = [
  ["control-border", "background"],
  ["control-border", "surface"],
  ["action-border", "background"],
  ["action-border", "surface"],
  ["focus", "background"],
  ["focus", "surface"],
  ["danger", "background"],
  ["danger", "surface"],
] as const;

for (const theme of ["light", "dark"] as const) {
  test(`${theme} semantic color pairs meet WCAG AA thresholds`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const ratios = await page.evaluate(({ normalText, nonText }) => {
      const styles = getComputedStyle(document.documentElement);
      function luminance(token: string) {
        const value = styles.getPropertyValue(`--${token}`).trim();
        const hex = value.replace(/^#([\da-f])([\da-f])([\da-f])$/i, "#$1$1$2$2$3$3");
        const channels = hex.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i)?.slice(1);
        if (!channels) throw new Error(`Unexpected color token ${token}: ${hex}`);
        const [r, g, b] = channels.map((channel) => {
          const value = Number.parseInt(channel, 16) / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      const pairs = [
        ...normalText.map((pair) => ({ pair, minimum: 4.5 })),
        ...nonText.map((pair) => ({ pair, minimum: 3 })),
      ];
      return pairs.map(({ pair, minimum }) => {
        const [a, b] = pair.map(luminance).sort((left, right) => right - left);
        return { label: pair.join(" on "), minimum, ratio: (a + 0.05) / (b + 0.05) };
      });
    }, { normalText, nonText });

    for (const { ratio, minimum, label } of ratios) {
      expect(ratio, label).toBeGreaterThanOrEqual(minimum);
    }
  });
}
