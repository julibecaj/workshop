import { expect, test } from "@playwright/test";

const routes = [
  ["/", "Learn. Create. Explore."],
  ["/about", "Curiosity is a starting point."],
  ["/contact", "Let’s talk."],
  ["/privacy", "Privacy policy"],
  ["/terms", "Terms of service"],
  ["/workshops", "Find your thing."],
  ["/workshops/creative-coding-lab", "Creative coding lab"],
  ["/forgot-password", "Forgot your password?"],
  ["/login", "Welcome back."],
  ["/register", "Join WORKSHOP."],
  ["/reset-password", "A fresh start."],
  ["/profile", "Hello, Jamie."],
  ["/saved", "Saved for later."],
  ["/settings", "Make it yours."],
  ["/admin", "Make good things happen."],
  ["/admin/organizers", "Organizers"],
  ["/admin/users", "Users"],
  ["/admin/workshops", "Workshops"],
  ["/admin/workshops/new", "New workshop"],
  ["/admin/workshops/example-id/edit", "Edit workshop"],
] as const;

for (const [path, title] of routes) {
  test(`${path} serves its expected heading in one main landmark`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    const main = page.getByRole("main");
    await expect(main).toHaveCount(1);
    const heading = main.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    if (path === "/forgot-password") {
      await expect(heading.locator("span:visible")).toHaveText(title);
    } else {
      await expect(heading).toHaveText(title);
    }
  });
}

test("system follows OS; explicit themes persist without hydration errors", async ({ page }) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });

  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/login");
  const theme = page.getByRole("combobox", { name: "Theme" });
  const html = page.locator("html");

  await expect(theme).toHaveValue("system");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(11, 13, 20)");

  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveAttribute("data-theme", "light");

  await theme.selectOption("dark");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.getByRole("link", { name: "WORKSHOP" }).click();
  await expect(page).toHaveURL("/");
  await expect(theme).toHaveValue("dark");
  await page.reload();
  await expect(theme).toHaveValue("dark");
  await expect(html).toHaveAttribute("data-theme", "dark");

  await theme.selectOption("light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(243, 246, 252)");

  await theme.selectOption("system");
  await page.reload();
  await expect(theme).toHaveValue("system");
  await expect(html).toHaveAttribute("data-theme", "dark");
  expect(browserErrors).toEqual([]);
});

test("saved theme applies before the React bundles run", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("workshop-theme", "dark"));
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("combobox", { name: "Theme" })).toBeDisabled();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(11, 13, 20)");
});

test("keyboard navigation exposes skip link, theme control and visible focus", async ({ page }) => {
  await page.goto("/");
  const theme = page.getByRole("combobox", { name: "Theme" });
  await expect(theme).toBeEnabled();

  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveCSS("outline-width", "2px");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(theme).toBeFocused();
  await page.keyboard.press("End");
  await expect(theme).toHaveValue("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("responsive grid and typography match breakpoint edges and content cap", async ({ page }) => {
  // The administration area now has its own layout. Exercise the original grid utilities in isolation.
  await page.goto("/");
  const styles = await page.locator('link[rel="stylesheet"]').evaluateAll(nodes => nodes.map(n => n.outerHTML).join(""));
  await page.setContent(`<!doctype html><html><head>${styles}</head><body><div class="page-container">
    <main class="page-grid"><h1>Grid</h1></main></div></body></html>`);
  const main = page.getByRole("main");
  const heading = main.getByRole("heading", { level: 1 });
  const cases = [
    { width: 320, columns: 4, gutter: 16, padding: 16, headingSize: 32 },
    { width: 639, columns: 4, gutter: 16, padding: 16, headingSize: 32 },
    { width: 640, columns: 4, gutter: 16, padding: 24, headingSize: 32 },
    { width: 767, columns: 4, gutter: 16, padding: 24, headingSize: 32 },
    { width: 768, columns: 8, gutter: 24, padding: 32, headingSize: 36 },
    { width: 1023, columns: 8, gutter: 24, padding: 32, headingSize: 36 },
    { width: 1024, columns: 12, gutter: 24, padding: 48, headingSize: 40 },
    { width: 1279, columns: 12, gutter: 24, padding: 48, headingSize: 40 },
    { width: 1280, columns: 12, gutter: 24, padding: 64, headingSize: 40 },
    { width: 1800, columns: 12, gutter: 24, padding: 64, headingSize: 40 },
  ];

  for (const { width, columns, gutter, padding, headingSize } of cases) {
    await page.setViewportSize({ width, height: 700 });
    await expect(main).toHaveCSS("column-gap", `${gutter}px`);
    expect(await main.evaluate((node) => {
      return {
        columns: getComputedStyle(node).gridTemplateColumns.split(" ").length,
        padding: Number.parseInt(getComputedStyle(node.parentElement!).paddingInlineStart, 10),
        contentWidth: Math.round(node.getBoundingClientRect().width),
        viewportWidth: document.documentElement.scrollWidth,
      };
    })).toEqual({
      columns,
      padding,
      contentWidth: Math.min(1440, width - 2 * padding),
      viewportWidth: width,
    });
    await expect(heading).toHaveCSS("font-size", `${headingSize}px`);
  }
});
