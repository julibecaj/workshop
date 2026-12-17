import { expect, test, type Page } from "@playwright/test";

const nav = (page: Page) => page.getByRole("navigation", { name: "Administration" });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const row = (page: Page, title: string) => page.getByRole("row").filter({ hasText: title });
const count = (page: Page, label: string) => page.locator("dl > div").filter({ hasText: label }).locator("dd");
const coding = "Creative coding lab";

test("admin sidebar, keyboard, theme and public return", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByText(/Development preview.*Use sample/)).toBeVisible();
  await expect(nav(page).getByText("Overview")).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.getByRole("combobox", { name: "Theme" }).selectOption("dark");
  await nav(page).getByText("Workshops").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(nav(page).getByText("Workshops")).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Back to platform" }).click();
  await expect(page).toHaveURL("/");
});

test("workshop search, category, status, sorting, pagination and recovery", async ({ page }) => {
  await page.goto("/admin/workshops?preview=error");
  await button(page, "Try again").click();
  await expect(page.locator("tbody tr")).toHaveCount(4);
  await button(page, "Load more").click();
  await expect(page.locator("tbody tr")).toHaveCount(8);
  await page.getByLabel("Sort workshops").selectOption("date");
  await expect(page.locator("tbody tr").first()).toContainText(coding);
  await page.getByRole("searchbox").fill("Cursor Circle");
  await page.getByRole("combobox", { name: "Category", exact: true }).selectOption("Technology");
  await expect(row(page, coding)).toContainText("Tirana");
  await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("Draft");
  await expect(page.getByText(/No matching records/)).toBeVisible();
  await page.getByRole("searchbox").clear();
  await page.getByRole("combobox", { name: "Category", exact: true }).selectOption("Design");
  await expect(row(page, "Print and experiment")).toContainText("Draft");
});

test("publishing, withdrawal, archiving and restoration update the dashboard in memory", async ({ page }) => {
  await page.goto("/admin");
  const published = count(page, "Published workshops");
  const before = Number(await published.innerText());
  await page.getByRole("link", { name: "Open drafts" }).click();
  const title = "Print and experiment";
  const more = button(page, "More actions for " + title);
  await more.click();
  await button(page, "Publish").click();
  await page.keyboard.press("Escape");
  await expect(button(page, "Publish")).toBeFocused();
  await button(page, "Publish").click();
  await button(page, "Confirm").click();
  await expect(row(page, title)).toHaveCount(0);
  await nav(page).getByText("Overview").click();
  await expect(published).toHaveText(String(before + 1));
  await expect(page.locator("tbody tr").first()).toContainText(title);
  await nav(page).getByText("Workshops").click();
  for (const [action, status] of [["Unpublish", "Unpublished"], ["Archive", "Archived"],
    ["Restore as unpublished", "Unpublished"], ["Republish", "Published"]]) {
    await more.click();
    await button(page, action).click();
    await button(page, "Confirm").click();
    await expect(row(page, title)).toContainText(status);
  }
  await page.reload();
  await expect(row(page, title)).toContainText("Draft");
});

test("unavailable workshop ID and unsaved navigation have safe exits", async ({ page }) => {
  await page.goto("/admin/workshops/missing/edit");
  await expect(page.getByText(/Workshop not found/)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await page.getByText("Back to workshops").click();
  await page.getByRole("link", { name: "New workshop" }).click();
  await page.getByLabel("Workshop title").fill("Temporary sample");
  await nav(page).getByText("Users").click();
  await button(page, "Cancel").click();
  await expect(page.getByLabel("Workshop title")).toHaveValue("Temporary sample");
  await nav(page).getByText("Users").click();
  await button(page, "Confirm").click();
  await expect(page).toHaveURL("/admin/users");
});

test("reading, reopening and resolving contact messages updates the unread queue", async ({ page }) => {
  await page.goto("/admin/messages");
  await page.getByRole("searchbox").fill("accessible");
  const open = button(page, "View Accessible venues");
  await open.click();
  await expect(page.getByRole("dialog")).toContainText("step-free");
  await button(page, "Mark unread").click();
  await expect(row(page, "Accessible venues")).toContainText("Unread");
  await open.click();
  await button(page, "Close").click();
  await expect(row(page, "Accessible venues")).toContainText("Read");
  await open.click();
  await button(page, "Resolve message").click();
  await button(page, "Confirm").click();
  await expect(row(page, "Accessible venues")).toContainText("Resolved");
  await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("New");
  await expect(page.getByText(/No matching/)).toBeVisible();
  await nav(page).getByText("Overview").click();
  await expect(page.getByText("0 unread messages")).toBeVisible();
});

test("manual report review, dismissal and resolution leave publication untouched", async ({ page }) => {
  await page.goto("/admin/reports");
  const view = button(page, "View " + coding);
  await page.getByRole("searchbox").fill("broken");
  await view.click();
  await expect(page.getByRole("dialog").getByText("Review workshop")).toHaveAttribute("href", /creative-coding-lab\/edit/);
  await button(page, "Start review").click();
  await expect(row(page, coding)).toContainText("Reviewing");
  await view.click();
  await button(page, "Resolve report").click();
  await button(page, "Confirm").click();
  await expect(row(page, coding)).toContainText("Resolved");
  await page.getByRole("searchbox").clear();
  await button(page, "View Visual storytelling").click();
  await button(page, "Dismiss report").click();
  await button(page, "Confirm").click();
  await expect(row(page, "Visual storytelling")).toContainText("Dismissed");
  await nav(page).getByText("Overview").click();
  await expect(page.getByText("0 open reports")).toBeVisible();
  await expect(row(page, coding)).toContainText("Published");
});

test("MFA walkthrough, sample validation and recovery grant no privileges", async ({ page, context }) => {
  await page.goto("/admin/mfa");
  const writes: string[] = [];
  page.on("request", req => { if (req.method() !== "GET" || req.url().includes("000000")) writes.push(req.method()); });
  await button(page, "Preview challenge").click();
  await page.getByLabel("Sample code", { exact: true }).fill("111");
  await button(page, "Verify sample code").click();
  await expect(page.locator("main [role=alert]")).toBeVisible();
  await button(page, "Lost your authenticator?").click();
  await expect(page.getByText("Recover access")).toBeFocused();
  await button(page, "Return to challenge").click();
  const input = page.getByLabel("Sample code", { exact: true });
  await input.fill("000000");
  await input.press("Enter");
  await expect(page.getByText(/No session was created/)).toBeVisible();
  await expect(page).toHaveURL("/admin/mfa");
  expect(writes).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]
    .filter(key => key !== "workshop-theme"))).toEqual([]);
});

for (const colorScheme of ["light", "dark"] as const) {
  test("responsive admin navigation, tables and forms in " + colorScheme, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ colorScheme });
    for (const path of ["", "/workshops", "/workshops/new", "/workshops/creative-coding-lab/edit",
      "/organizers", "/users", "/messages", "/reports", "/mfa"]) {
      await page.goto("/admin" + path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 820 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const open = button(page, "Menu");
    await open.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    await open.click();
    await nav(page).getByText("Messages").click();
    await expect(page).toHaveURL("/admin/messages");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
}
