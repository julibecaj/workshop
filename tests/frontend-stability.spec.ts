import { expect, test } from "@playwright/test";

test("Home search keeps the current profile and bookmarks through discovery and back", async ({ page }) => {
  await page.goto("/settings");
  await page.getByLabel("Your name").fill("Sample Visitor");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Preview changes saved.")).toBeVisible();
  await page.getByRole("banner").getByRole("link", { name: "WORKSHOP" }).click();
  const save = page.getByRole("button", { name: "Save Creative coding lab (preview only)" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("searchbox").fill("coding");
  await page.getByRole("button", { name: "Find workshops" }).click();
  await expect(page).toHaveURL(/workshops\?q=coding/);
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("contentinfo").getByText("Saved workshops").click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("navigation", { name: "Member", exact: true }).getByText("Profile").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hello, Sample.");
});

test("desktop filters close on Escape and removing chips keeps keyboard focus", async ({ page }) => {
  await page.goto("/workshops?category=art&price=free");
  const summary = page.locator(".explore-facets summary").first();
  await summary.press("Enter");
  const choice = page.getByRole("checkbox", { name: "Art", exact: true });
  await expect(choice).toBeVisible();
  await choice.press("Escape");
  await expect(choice).toBeHidden();
  await expect(summary).toBeFocused();
  const free = page.getByRole("button", { name: "Remove Free" });
  await page.getByRole("button", { name: "Remove Art" }).press("Enter");
  await expect(free).toBeFocused();
  await expect(page).toHaveURL("/workshops?price=free");
  await free.press("Enter");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await expect(page).toHaveURL("/workshops");
});

test("desktop breakpoint dismisses mobile navigation and filters without trapping focus", async ({ page }) => {
  for (const [route, trigger] of [["/", "Menu"], ["/workshops", "Filters"], ["/admin", "Menu"]]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await page.getByRole("button", { name: trigger, exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("main")).toBeFocused();
  }
});

test("contact and password recovery reject the same malformed mailbox", async ({ page }) => {
  for (const [route, action] of [["/contact", "Send message"], ["/forgot-password", "Send reset link"]]) {
    await page.goto(route);
    if (route === "/contact") await page.getByLabel("Your name").fill("Sample");
    const email = page.getByLabel("Email address");
    await email.fill("sample..member@example.com");
    await page.getByRole("button", { name: action }).click();
    await expect(email).toBeFocused();
    await expect(email).toHaveAccessibleDescription("Enter a valid email address.");
  }
});
