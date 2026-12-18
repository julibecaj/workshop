import { expect, test } from "@playwright/test";
import { workshops } from "../src/features/discovery/workshops";

const coding = "/workshops/creative-coding-lab";

test("Home poster opens the right listing and its category returns to filtered Explore", async ({ page }) => {
  await page.goto("/");
  const card = page.getByRole("article", { name: "Creative coding lab" }).first();
  const poster = card.locator(".workshop-poster");
  await poster.scrollIntoViewIfNeeded();
  const box = await poster.boundingBox();
  if (!box) throw new Error("Poster is missing");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(coding);
  const details = page.getByRole("region", { name: "Workshop details" });
  await expect(details).toContainText("20 December 2026");
  await expect(details).toContainText("10:00–16:00");
  await expect(details).toContainText("Tirana · In person");
  await expect(details).toContainText("Free");
  await expect(details).toContainText("Apply by 16 December 2026");
  await expect(page.getByRole("heading", { name: "Cursor Circle Studio" })).toBeVisible();
  await expect(page.locator("main ol li")).toHaveCount(3);
  const related = page.getByRole("region", { name: "Keep exploring." }).getByRole("link");
  await expect(related).toHaveCount(3);
  await expect(related.first()).toHaveAttribute("href", "/workshops/data-as-a-story");
  await expect(related.nth(1)).toHaveAttribute("href", "/workshops/make-a-small-web");
  await expect(related.nth(2)).toHaveAttribute("href", "/workshops/type-and-layout");
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Technology" }).click();
  await expect(page).toHaveURL("/workshops?category=technology");
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("every Explore card resolves to its listing and only open fixtures offer external Apply", async ({ page }) => {
  test.slow(); // Visit each of the fourteen fixture pages.
  await page.goto("/workshops?limit=24");
  const links = page.getByRole("link", { name: /^View workshop:/ });
  await expect(links).toHaveCount(workshops.length);
  const urls = await links.evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
  for (const workshop of workshops) {
    const path = `/workshops/${workshop.slug}`;
    expect(urls).toContain(path);
    await page.goto(path);
    await expect(page.locator("h1")).toHaveText(workshop.title);
    const apply = page.getByRole("link", { name: "Apply on organizer website" });
    if ("availability" in workshop && workshop.availability === "open") {
      await expect(apply).toHaveAttribute("href", `https://${workshop.organizer}.example/${workshop.slug}`);
      await expect(apply).toHaveAttribute("target", "_blank");
      await expect(apply).toHaveAttribute("rel", "noopener noreferrer");
      await expect(apply).toHaveAccessibleDescription(/Preview only/);
    } else {
      await expect(apply).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Apply unavailable" })).toBeDisabled();
    }
  }
});

test("mobile Apply follows jumps to the organizer and back to the top", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(coding);
  const apply = page.getByRole("link", { name: "Apply on organizer website" });
  await expect(apply).not.toBeInViewport();
  await page.getByRole("link", { name: "By Cursor Circle Studio" }).click();
  await expect(apply).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(apply).not.toBeInViewport();
});

test("the longest poster word stays intact at the tablet breakpoint", async ({ page }) => {
  await page.goto("/workshops/visual-storytelling");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 640, 768, 896, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const word = page.locator(".detail-poster").getByText("PERSPECTIVES.", { exact: true });
    const lines = await word.evaluate(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return range.getClientRects().length;
    });
    expect(lines, String(width)).toBe(1);
  }
});

test("a missing workshop returns 404 and offers a route back to Explore", async ({ page }) => {
  const response = await page.goto("/workshops/unknown-listing");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Workshop not found");
  await expect(page.getByRole("link", { name: /Apply/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Explore workshops" }).click();
  await expect(page).toHaveURL("/workshops");
});

test("save and report previews stay local and the report dialog restores focus", async ({ page }) => {
  // Use an initially unsaved workshop outside the member preview's sample shortlist.
  await page.goto("/workshops/learning-through-making");
  const save = page.getByRole("button", { name: "Save workshop (preview only)" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  const report = page.getByRole("button", { name: "Report an issue" });
  await report.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Report an issue" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(report).toBeFocused();
  await report.click();
  await dialog.getByRole("button", { name: "Submit report" }).click();
  await expect(dialog.getByLabel("Reason")).toBeFocused();
  await dialog.getByLabel("Reason").selectOption({ label: "Incorrect pricing" });
  await dialog.getByLabel("Description (optional)").fill("Example report");
  await dialog.getByRole("button", { name: "Submit report" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("Preview complete. No report was sent.");
  await page.reload();
  await expect(save).toHaveAttribute("aria-pressed", "false");
});

test("About leads to Contact and invalid data is explained before a simulated submission", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("link", { name: "Explore workshops" })).toHaveAttribute("href", "/workshops");
  await page.getByRole("main").getByRole("link", { name: "Contact WORKSHOP" }).click();
  await expect(page).toHaveURL("/contact");
  const form = page.getByRole("form", { name: "Contact WORKSHOP" });
  const submit = form.getByRole("button", { name: "Send message" });
  const requests: string[] = [];
  page.on("request", request => {
    if (request.method() !== "GET" || request.isNavigationRequest()) requests.push(request.url());
  });
  await submit.click();
  const name = form.getByLabel("Your name");
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription("Enter your name.");
  await name.fill("Ada Example");
  const email = form.getByLabel("Email address");
  await email.fill("invalid");
  await form.getByLabel("What’s this about?").selectOption("partnership");
  await form.getByLabel("Subject").fill("Workshop question");
  const message = form.getByRole("textbox", { name: "Message", exact: true });
  await message.fill("1234567890123456789");
  await submit.click();
  await expect(email).toBeFocused();
  await expect(email).toHaveAccessibleDescription("Enter a valid email address.");
  await expect(message).toHaveAttribute("aria-invalid", "true");
  await email.fill("ada@example.com");
  await message.fill("12345678901234567890");
  await submit.click();
  await expect(form.getByRole("status")).toHaveText("Preview complete. No message was sent.");
  await expect(page).toHaveURL("/contact");
  expect(requests).toEqual([]);
  await form.getByRole("link", { name: /privacy policy/ }).click();
  await expect(page).toHaveURL("/privacy");
});

for (const path of ["/privacy", "/terms"]) {
  test(`${path} marks its draft and links to every section`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByText(/Temporary draft/)).toBeVisible();
    const links = page.getByRole("navigation", { name: "On this page" }).getByRole("link");
    await expect(links).toHaveCount(5);
    for (const link of await links.all()) {
      const id = await link.getAttribute("href");
      await link.click();
      await expect(page).toHaveURL(path + id);
      await expect(page.locator(`h2${id}`)).toBeInViewport();
    }
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`public interfaces fit small phones and tablets in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of [coding, "/about", "/contact", "/privacy", "/terms"]) {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width);
      }
    }
  });
}
