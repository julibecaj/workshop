import { expect, test, type Page } from "@playwright/test";

const memberNav = (page: Page) => page.getByRole("navigation", { name: "Member", exact: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const savedLink = (page: Page) => page.getByRole("contentinfo").getByRole("link", { name: "Saved workshops" });

test("keyboard navigation connects member tabs, account menu and public discovery", async ({ page }) => {
  await page.goto("/profile");
  await expect(page.getByText(/Member preview/)).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByText("Skip to content")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const menu = button(page, "My account");
  await menu.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "My account" });
  await expect(dialog).toContainText("Jamie Doe");
  await dialog.getByLabel("Theme").selectOption("dark");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  for (const path of ["/saved", "/settings", "/profile"]) {
    const link = memberNav(page).locator('a[href="' + path + '"]');
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(path);
    await expect(link).toHaveAttribute("aria-current", "page");
  }
  await page.getByRole("link", { name: "Explore workshops" }).click();
  await expect(page).toHaveURL("/workshops");
});

test("edit, validate and discard drafts, then update the in-memory profile", async ({ page, context }) => {
  await page.goto("/profile");
  await page.getByRole("link", { name: "Edit profile" }).click();
  await expect(page).toHaveURL("/settings");
  const name = page.getByLabel("Your name");
  const email = page.getByLabel("Email address");
  const save = button(page, "Save changes");
  const requests: string[] = [];
  page.on("request", req => {
    if (req.method() !== "GET" || decodeURIComponent(req.url()).includes("fictional-visitor")) requests.push(req.method());
  });
  await name.fill("   ");
  await email.fill("wrong@domain");
  await save.click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription("Enter your name.");
  await expect(email).toHaveAccessibleDescription("Enter a valid email address.");
  await button(page, "Design").click();
  await button(page, "Cancel").click();
  await expect(name).toHaveValue("Jamie Doe");
  await expect(button(page, "Design")).toHaveAttribute("aria-pressed", "true");
  await name.fill("Ava Sample");
  await email.fill("fictional-visitor@example.com");
  await page.getByLabel("Location").selectOption("Durrës");
  await button(page, "Design").click();
  await button(page, "Art").click();
  await expect(button(page, "Art")).toHaveAttribute("aria-pressed", "true");
  await save.click();
  await expect(button(page, "Saving…")).toBeDisabled();
  await expect(page.getByText(/Preview changes saved.*No email was sent/)).toBeVisible();
  await memberNav(page).getByText("Profile").click();
  await expect(page.locator("h1")).toHaveText("Hello, Ava.");
  await expect(page.getByText("Durrës, Albania")).toBeVisible();
  await expect(page.locator(".member-tags span")).toHaveText(["Technology", "Art"]);
  expect(requests).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage, sessionStorage].every(s =>
    Object.keys(s).every(key => key === "workshop-theme")))).toBe(true);
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Hello, Jamie.");
});

test("preview failure retains draft for retry and returns focus", async ({ page }) => {
  await page.goto("/settings?preview=error");
  await page.getByLabel("Your name").fill("Taylor Sample");
  const save = button(page, "Save changes");
  await save.press("Enter");
  await expect(page.getByText(/Couldn’t save/)).toBeVisible();
  await expect(save).toBeFocused();
  await expect(page.getByLabel("Your name")).toHaveValue("Taylor Sample");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Preview changes saved.")).toBeVisible();
});

test("avatar rejects invalid, oversized and corrupt files, previews locally, removes and cancels", async ({ page }) => {
  await page.goto("/settings");
  const chooser = page.getByLabel("Choose avatar");
  await expect(chooser).toBeEnabled();
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: 128, height: 128 } });
  for (const buffer of [Buffer.from("<svg/>"), Buffer.alloc(2 * 1024 * 1024 + 1), png.subarray(0, 12)]) {
    await chooser.setInputFiles({ name: "sample.png", mimeType: "image/png", buffer });
    await expect(page.getByText(/Choose a JPEG/)).toBeVisible();
    await button(page, "Cancel").click();
  }
  await chooser.setInputFiles({ name: "sample.png", mimeType: "image/png", buffer: png });
  const preview = page.locator("#personal img");
  await expect(preview).toHaveAttribute("src", /^blob:/);
  await expect.poll(() => preview.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await button(page, "Save changes").click();
  await expect(page.getByText("Preview changes saved.")).toBeVisible();
  await button(page, "Remove avatar").click();
  await expect(preview).toHaveCount(0);
  await button(page, "Cancel").click();
  await expect(preview).toHaveAttribute("src", /^blob:/);
  await memberNav(page).getByText("Profile").click();
  // Settings also has an avatar. Wait for the destination before testing reload.
  await expect(page).toHaveURL("/profile");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hello, Jamie.");
  await expect(page.locator("main .member-avatar img")).toHaveAttribute("src", /^blob:/);
  await page.reload();
  await expect(page.locator("main .member-avatar")).toHaveText("JD");
});

test("Home, Explore, details, profile and saved share one temporary shortlist", async ({ page }) => {
  await page.goto("/");
  const bookmark = button(page, "Save Creative coding lab (preview only)");
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  await bookmark.click();
  await page.getByRole("navigation", { name: "Primary" }).getByText("Explore").click();
  await expect(bookmark).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("link", { name: "View workshop: Creative coding lab" }).click();
  const detail = button(page, "Save workshop (preview only)");
  await expect(detail).toHaveAttribute("aria-pressed", "false");
  await detail.click();
  await expect(detail).toHaveAttribute("aria-pressed", "true");
  await savedLink(page).click();
  await expect(page.getByRole("article")).toHaveCount(3);
  await expect(page.getByText("Workshop full")).toBeVisible();
  await expect(page.getByText("Applications open")).toHaveCount(2);
  await button(page, "Remove from saved: Creative coding lab").click();
  await expect(button(page, "Remove from saved: Print and experiment")).toBeFocused();
  await memberNav(page).getByText("Profile").click();
  await expect(page.getByRole("main").getByText("02", { exact: true })).toHaveCount(2);
  await page.getByRole("banner").getByText("WORKSHOP").click();
  await expect(bookmark).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
});

test("sort bookmarks, open workshop details and remove through the empty state", async ({ page }) => {
  await page.goto("/workshops");
  await button(page, "Save From idea to action (preview only)").click();
  await savedLink(page).click();
  await expect(page.getByRole("article").first()).toContainText("Applications closed");
  await page.getByLabel("Sort saved workshops").selectOption("date");
  await expect(page.getByRole("article").first()).toContainText("Creative coding lab");
  await page.getByRole("link", { name: "View workshop: Print and experiment" }).click();
  await expect(page).toHaveURL("/workshops/print-and-experiment");
  await savedLink(page).click();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: /Remove from saved/ }).first().click();
  await expect(page.getByText("Nothing saved. Yet.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Find your first workshop" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/workshops");
  await expect(button(page, "Save Creative coding lab (preview only)")).toHaveAttribute("aria-pressed", "false");
});

test("password preview validates and clears values and visibility on dialog close", async ({ page }) => {
  await page.goto("/settings");
  const open = button(page, "Change password");
  const update = button(page, "Update password");
  await open.click();
  await update.click();
  await expect(page.locator("#current")).toBeFocused();
  await page.locator("#current").fill("old sample");
  await page.locator("#password").fill("short");
  await update.click();
  await expect(page.locator("#password")).toHaveAttribute("aria-invalid", "true");
  await button(page, "Show new password").click();
  await button(page, "Show password confirmation").click();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await open.click();
  for (const id of ["current", "password", "confirmation"]) {
    await expect(page.locator("#" + id)).toHaveValue("");
    await expect(page.locator("#" + id)).toHaveAttribute("type", "password");
    await page.locator("#" + id).fill(id === "current" ? "previous sample" : "a fictional passphrase");
  }
  await update.click();
  await expect(page.getByText(/No password was changed/)).toBeVisible();
});

test("theme, data request, deletion and logout previews never grant access or erase data", async ({ page }) => {
  await page.goto("/settings");
  for (const theme of ["Dark", "Light", "System"]) {
    await button(page, theme).click();
    await expect(button(page, theme)).toHaveAttribute("aria-pressed", "true");
  }
  await button(page, "Request my data").click();
  await expect(page.getByText(/No data request was sent/)).toBeVisible();
  await button(page, "Delete account").click();
  await page.getByRole("dialog").getByText("Cancel").click();
  await expect(button(page, "Delete account")).toBeFocused();
  await button(page, "Delete account").click();
  await button(page, "Confirm deletion").click();
  await expect(page.getByText(/No account or data was deleted/)).toBeVisible();
  await button(page, "Log out").click();
  await button(page, "Preview logout").click();
  await expect(page.getByText(/No session was ended/)).toBeVisible();
  await button(page, "Close").click();
  await expect(page.getByLabel("Your name")).toHaveValue("Jamie Doe");
  await expect(page).toHaveURL("/settings");
});

for (const theme of ["light", "dark"] as const) {
  test("member layouts and mobile menu in " + theme, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    for (const route of ["/profile", "/saved", "/settings"]) {
      await page.goto(route);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await expect(memberNav(page).locator('[aria-current="page"]')).toHaveAttribute("href", route);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await button(page, "Menu").click();
    await page.getByRole("dialog").getByText("Profile", { exact: true }).click();
    await expect(page).toHaveURL("/profile");
    await page.getByRole("navigation", { name: "Quick links" }).getByText("Saved").click();
    await expect(page).toHaveURL("/saved");
  });
}
