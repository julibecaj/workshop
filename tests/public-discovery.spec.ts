import { expect, test } from "@playwright/test";

test("Home funnels a search into Explore and preserves detail navigation", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Good things are happening." })).toBeVisible();
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
  await page.getByRole("searchbox", { name: "What do you want to learn?" }).fill("coding");
  await page.getByRole("button", { name: "Find workshops" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/workshops"
    && url.searchParams.get("q") === "coding" && !url.searchParams.get("location"));
  await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Explore" }))
    .toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("status")).toHaveText("1 workshop");
  await page.getByRole("link", { name: "View workshop: Creative coding lab" }).click();
  await expect(page).toHaveURL(/\/workshops\/creative-coding-lab$/);
  expect(errors).toEqual([]);
});

test("Explore shares searches and filters, uses AND across facets, and shows empty results", async ({ page }) => {
  await page.goto("/workshops?category=art&category=design&price=free");
  await expect(page.getByRole("status")).toHaveText("1 workshop");
  await expect(page.getByRole("heading", { name: "Visual storytelling" })).toBeVisible();
  // Debounced navigation is attached at hydration. Native GET works without JS.
  await expect(page.getByRole("combobox", { name: "Theme" })).toBeEnabled();
  await page.getByRole("searchbox", { name: "Search workshops" }).fill("nonexistent skill");
  await expect(page.getByRole("heading", { name: "No workshops found" })).toBeVisible();
  await expect(page).toHaveURL(/q=nonexistent\+skill/);
  await page.getByRole("link", { name: "Clear filters", exact: true }).last().click();
  await expect(page.getByRole("status")).toHaveText("14 workshops");
  await expect(page.getByRole("searchbox")).toHaveValue("");
});

test("Explore sorts, loads more and keeps preview saves local", async ({ page }) => {
  await page.goto("/workshops");
  await expect(page.getByRole("article")).toHaveCount(12);
  await page.getByRole("combobox", { name: "Sort workshops" }).selectOption("recent");
  await expect(page).toHaveURL(/sort=recent/);
  await expect(page.getByRole("article").first().getByRole("heading")).toHaveText("Draw with light");
  await page.getByRole("link", { name: "Load more" }).click();
  await expect(page.getByRole("article")).toHaveCount(14);
  const save = page.getByRole("button", { name: "Save Draw with light (preview only)" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(save).toHaveAttribute("aria-pressed", "false");
});

test("mobile menu and filter sheet work by keyboard and restore focus on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  const menuDialog = page.getByRole("dialog", { name: "Find your next thing" });
  await expect(menuDialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await menuDialog.getByRole("link", { name: "Explore" }).click();
  const filters = page.getByRole("button", { name: "Filters", exact: true });
  await filters.click();
  const sheet = page.getByRole("dialog", { name: "Refine your search" });
  await expect(sheet).toBeVisible();
  expect(await sheet.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 });
  await page.keyboard.press("Escape");
  await expect(filters).toBeFocused();
  await filters.click();
  const price = sheet.locator("details").filter({ has: page.getByText("Price", { exact: true }) });
  const paid = price.getByRole("checkbox", { name: "Paid" });
  await price.locator("summary").click();
  await paid.check();
  await page.keyboard.press("Escape");
  await expect(filters).toBeFocused();
  await expect(page).toHaveURL((url) => !url.searchParams.has("price"));
  await filters.click();
  if (!(await paid.isVisible())) await price.locator("summary").click();
  await expect(paid).not.toBeChecked();
  await paid.check();
  await sheet.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/price=paid/);
  await expect(sheet).not.toBeVisible();
  await expect(page.getByRole("status")).toHaveText("6 workshops");
});

test("Home and Explore do not overflow at the approved comparison widths", async ({ page }) => {
  test.slow(); // Twelve navigations and per-word layout checks.
  for (const width of [320, 390, 768, 1024, 1440, 1800]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/workshops"]) {
      await page.goto(path);
      const scrollWidth = await page.locator("html").evaluate((node) => node.scrollWidth);
      await page.evaluate(() => document.fonts.ready);
      const broken = await page.locator(".home-title span, .explore-intro h1, .workshop-poster-title span").evaluateAll((nodes) => {
        return nodes.filter((node) => node.getClientRects().length > 0).flatMap((node) => {
          const bounds = node.getBoundingClientRect();
          const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
          const failures: string[] = [];
          for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            for (const match of text.textContent?.matchAll(/\S+/g) ?? []) {
              const range = document.createRange();
              range.setStart(text, match.index);
              range.setEnd(text, match.index + match[0].length);
              const rects = [...range.getClientRects()];
              if (rects.length !== 1 || rects[0].right > bounds.right + 1 || rects[0].left < bounds.left - 1) {
                failures.push(match[0]);
              }
            }
          }
          return failures;
        });
      });
      expect(broken, path + " at " + width + "px").toEqual([]);
      expect(scrollWidth, `${path} at ${width}px`).toBe(width);
    }
  }
});

test("mobile menu theme control has readable text and persists explicit preferences", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const pageTheme = page.locator("html");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  const dialog = page.getByRole("dialog", { name: "Find your next thing" });
  const theme = dialog.getByRole("combobox", { name: "Theme" });

  for (const preference of ["light", "dark", "system"]) {
    await menu.click();
    await theme.selectOption(preference);
    const resolvedTheme = preference === "system" ? "light" : preference;
    await expect(pageTheme).toHaveAttribute("data-theme", resolvedTheme);
    await page.reload();
    await menu.click();
    await expect(theme).toHaveValue(preference);
    const [textContrast, iconContrast] = await theme.evaluate((select) => {
      function luminance(color: string) {
        const channels = color.match(/\d+/g)?.slice(0, 3).map(Number);
        if (!channels || channels.length !== 3) throw new Error("Expected RGB color: " + color);
        const [r, g, b] = channels.map((channel) => {
          const component = channel / 255;
          return component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      const style = getComputedStyle(select);
      const background = luminance(style.backgroundColor);
      const icon = select.parentElement?.querySelector("svg");
      if (!icon) throw new Error("Expected theme control indicator");
      return [style.color, getComputedStyle(icon).color].map((color) => {
        const foreground = luminance(color);
        return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
      });
    });
    expect(textContrast, preference).toBeGreaterThanOrEqual(4.5);
    expect(iconContrast, preference).toBeGreaterThanOrEqual(3);
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  }
});
