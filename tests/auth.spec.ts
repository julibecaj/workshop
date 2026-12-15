import { expect, test, type Page } from "@playwright/test";

const flows = [
  ["/login", "email", "Login preview complete"],
  ["/register", "fullName", "created no account and sent no email"],
  ["/forgot-password", "email", "If an account exists"],
  ["/reset-password", "password", "No password was changed"],
] as const;
const submit = (page: Page) => page.locator("form button[type=submit]");
const sample = "twelve chars";
const email = "demo@example.com";

async function fillPreview(page: Page, path: string) {
  if (path === "/register") {
    await page.getByLabel("Your name").fill("Sample Visitor");
    await page.getByRole("checkbox").check();
  }
  if (path !== "/reset-password") await page.getByLabel("Email address").fill(email);
  if (path !== "/forgot-password") await page.locator("#password").fill(sample);
  if (path === "/register" || path === "/reset-password") await page.locator("#confirmation").fill(sample);
}

test("guest navigation connects discovery, login, registration, policies and recovery", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL("/login");
  await page.getByRole("link", { name: /Create an account/ }).click();
  await expect(page).toHaveURL("/register");
  await expect(page.getByRole("link", { name: "Terms", exact: true })).toHaveAttribute("href", "/terms");
  await expect(page.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
  await page.getByRole("link", { name: /Already have an account/ }).click();
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page).toHaveURL("/forgot-password");
  await page.getByRole("link", { name: "Back to log in" }).click();
  await expect(page).toHaveURL("/login");
  await page.getByRole("link", { name: "Back to Explore" }).click();
  await expect(page).toHaveURL("/workshops");
});

for (const [path, first, result] of flows) {
  test(`${path} validates locally, shows progress and completes without a session`, async ({ page, context }) => {
    await page.goto(path);
    const button = submit(page);
    await expect(button).toBeEnabled();
    const unexpected: string[] = [];
    const origin = new URL(page.url()).origin;
    page.on("request", request => {
      const url = new URL(request.url());
      const headers = request.headers();
      const prefetch = headers["next-router-prefetch"] === "1" && headers.rsc === "1";
      const values = decodeURIComponent([url.href, JSON.stringify(headers), request.postData()].join(" ").replaceAll("+", " "));
      const containsInput = [email, sample, "Sample Visitor", "wrong@domain"].some(value => values.includes(value));
      if (url.origin !== origin || request.method() !== "GET" || request.isNavigationRequest() || containsInput ||
        (["fetch", "xhr"].includes(request.resourceType()) && !prefetch)) {
        unexpected.push(request.method() + " " + request.resourceType());
      }
    });
    const invalid = page.locator("#" + first);
    await invalid.press("Enter");
    await expect(invalid).toBeFocused();
    await expect(invalid).toHaveAttribute("aria-invalid", "true");
    await expect(invalid).toHaveAccessibleDescription(/Enter/);
    await expect(page.locator("main .sr-only[role=status]")).toContainText("Enter");
    if (path !== "/reset-password") {
      await page.getByLabel("Email address").fill("wrong@domain");
      await button.click();
      await expect(page.getByLabel("Email address")).toHaveAccessibleDescription("Enter a valid email address.");
    }
    await fillPreview(page, path);
    await button.click();
    await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
    await expect(button).toBeDisabled();
    await expect(invalid).toHaveValue("");
    await expect(page.locator("#auth-message")).toContainText(result);
    await expect(page.locator("main h1")).toBeFocused();
    await expect(page).toHaveURL(path);
    await expect(page.locator("form")).toHaveCount(0);
    expect(unexpected).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    const clean = await page.evaluate(() => [localStorage, sessionStorage].every(storage =>
      Object.entries(storage).every(([key, value]) => key === "workshop-theme" && ["system", "light", "dark"].includes(value))
    ));
    expect(clean).toBe(true);
    if (path === "/forgot-password" || path === "/register") {
      await page.getByRole("button", { name: "Use another email" }).click();
      await expect(page.locator("#" + first)).toBeFocused();
      await expect(page.getByLabel("Email address")).toHaveValue("");
    }
  });

  test(`${path} recovers from a simulated failure`, async ({ page }) => {
    await page.goto(path + "?preview=error");
    await fillPreview(page, path);
    await submit(page).click();
    await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator("#" + first)).toBeFocused();
    await fillPreview(page, path);
    await submit(page).click();
    await expect(page.locator("#auth-message")).toContainText(result);
  });
}

for (const path of ["/register", "/reset-password"]) {
  test(`${path} checks passphrases and toggles each password independently`, async ({ page }) => {
    await page.goto(path);
    await fillPreview(page, path);
    const password = page.locator("#password");
    const confirm = page.locator("#confirmation");
    await expect(password).toHaveAccessibleDescription(/At least 12 characters/);
    await password.fill("eleven char");
    await submit(page).click();
    await expect(password).toBeFocused();
    await expect(password).toHaveAttribute("aria-invalid", "true");
    await password.fill(sample);
    await confirm.fill(sample + "!");
    await submit(page).click();
    await expect(confirm).toBeFocused();
    await expect(confirm).toHaveAccessibleDescription(/don’t match/);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Show password confirmation" })).toBeFocused();
    await page.keyboard.press("Space");
    await expect(confirm).toHaveAttribute("type", "text");
    await expect(password).toHaveAttribute("type", "password");
    await expect(confirm).toHaveAttribute("spellcheck", "false");
    await page.keyboard.press("Enter");
    await expect(confirm).toHaveAttribute("type", "password");
    await confirm.fill(sample);
    if (path === "/register") {
      const agreement = page.getByRole("checkbox");
      await agreement.uncheck();
      await submit(page).click();
      await expect(agreement).toBeFocused();
      await expect(agreement).toHaveAccessibleDescription(/Agree to the Terms/);
    }
  });
}

test("login works from the keyboard and Google stays disconnected", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByText(/Google sign-in is unavailable/)).toBeVisible();
  await expect(page).toHaveURL("/login");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Email address")).toBeFocused();
  await page.keyboard.type(email);
  await page.keyboard.press("Tab");
  await page.keyboard.type("demo");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Show password" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#password")).toHaveAttribute("type", "text");
  await page.keyboard.press("Space");
  await expect(page.locator("#password")).toHaveAttribute("type", "password");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("#auth-message")).toContainText("still browsing as a guest");
});

test("expired and invalid reset previews only offer recovery", async ({ page }) => {
  for (const state of ["expired", "invalid"]) {
    await page.goto("/reset-password?preview=" + state);
    await expect(page.locator("h1")).toHaveText("Invalid or expired link.");
    await expect(page.locator("form")).toHaveCount(0);
    await page.getByRole("link", { name: "Request a new reset link" }).click();
    await expect(page).toHaveURL("/forgot-password");
  }
});

test("form controls cannot submit before hydration", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  for (const [path] of flows) {
    await page.goto(path);
    await expect(submit(page)).toBeDisabled();
    await expect(page.locator("form input").first()).toBeDisabled();
  }
  await page.close();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`authentication layouts fit phones, tablets and desktop in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const [path] of flows) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(page.getByRole("link", { name: "WORKSHOP", exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: "Back to Explore" })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width);
        const input = await page.locator("form input").first().boundingBox();
        expect(input!.x).toBeGreaterThanOrEqual(width >= 1024 ? width * 4 / 9 : 0);
        expect(input!.x + input!.width).toBeLessThanOrEqual(width);
      }
    }
  });
}
