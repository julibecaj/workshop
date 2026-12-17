import { expect, test, type Page } from "@playwright/test";

const create = "/admin/workshops/new";
const edit = "/admin/workshops/creative-coding-lab/edit";
const field = (page: Page, name: string) => page.getByLabel(name, { exact: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).first();

test("editor validates scheduling, payment, organizer and external registration before publishing", async ({ page }) => {
  await page.goto(create);
  const publish = button(page, "Publish");
  await publish.click();
  await expect(field(page, "Workshop title")).toBeFocused();
  await field(page, "Workshop title").fill("Sample print edition");
  await field(page, "Category").selectOption("Design");
  await field(page, "Organizer").selectOption({ index: 1 });
  await field(page, "Description").fill("Learn to print a poster.");
  await field(page, "Format").selectOption("Online");
  await field(page, "Start date").fill("2027-01-25");
  await field(page, "End date").fill("2027-01-24");
  await field(page, "Application deadline").fill("2027-01-26");
  await field(page, "Price").selectOption("Paid");
  await field(page, "Price amount").fill("-5");
  await field(page, "Registration status").selectOption("Open");
  await field(page, "External registration URL").fill("https://sample@registration.example/apply");
  await publish.click();
  for (const name of ["End date", "Application deadline", "Price amount", "External registration URL"]) {
    await expect(field(page, name)).toHaveAttribute("aria-invalid", "true");
  }
  await button(page, "Preview listing").click();
  await expect(page.getByRole("dialog")).not.toContainText("sample@");
  await page.keyboard.press("Escape");
  await field(page, "End date").fill("2027-01-25");
  await field(page, "Application deadline").fill("2027-01-24");
  await field(page, "Price amount").fill("100");
  await field(page, "External registration URL").fill("https://registration.example/apply");
  await button(page, "Preview listing").click();
  await expect(page.getByRole("dialog")).toContainText("Sample print edition");
  await expect(page.getByRole("dialog")).toContainText("registration.example");
  await expect(page.getByRole("dialog")).not.toContainText("https://registration.example/apply");
  await page.keyboard.press("Escape");
  await publish.click();
  await button(page, "Confirm").click();
  await expect(page).toHaveURL("/admin/workshops");
  await expect(page.getByText("Sample print edition", { exact: true }).first()).toBeVisible();
});

test("draft supports incomplete data, a unique slug, simulated save error and retry", async ({ page }) => {
  await page.goto(create + "?preview=error");
  await field(page, "Workshop title").fill("Creative coding lab");
  await page.getByText("Slug and search metadata").click();
  await expect(field(page, "Slug")).toHaveValue("creative-coding-lab-2");
  await button(page, "Save draft").click();
  await expect(page.getByText(/Your edits are still here/)).toBeVisible();
  await expect(field(page, "Workshop title")).toHaveValue("Creative coding lab");
  await field(page, "Workshop title").fill("Sample unfinished draft");
  await button(page, "Save draft").click();
  await expect(page).toHaveURL("/admin/workshops");
  await expect(page.getByText("Sample unfinished draft", { exact: true }).first()).toBeVisible();
});

test("published edits preserve slug, validate, confirm and update the list", async ({ page }) => {
  await page.goto(edit);
  await field(page, "Workshop title").fill("  ");
  await button(page, "Save changes").click();
  await expect(field(page, "Workshop title")).toHaveAttribute("aria-invalid", "true");
  await field(page, "Workshop title").fill("Creative coding preview");
  await page.getByText("Slug and search metadata").click();
  await expect(field(page, "Slug")).toHaveValue("creative-coding-lab");
  await expect(field(page, "Slug")).not.toBeEditable();
  await button(page, "Save changes").click();
  await button(page, "Confirm").click();
  await expect(page).toHaveURL("/admin/workshops");
  await expect(page.getByText("Creative coding preview", { exact: true }).first()).toBeVisible();
});

test("unsaved workshop edits require discard confirmation and unknown IDs have a safe exit", async ({ page }) => {
  await page.goto("/admin/workshops/missing-record/edit");
  await expect(page.getByText("Workshop not found in this preview.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to workshops" })).toHaveAttribute("href", "/admin/workshops");
  await page.goto(edit);
  await field(page, "Workshop title").fill("Changed draft");
  const cancel = page.getByRole("link", { name: "Cancel" });
  await cancel.click();
  await expect(page.getByRole("dialog", { name: "Discard changes?" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(field(page, "Workshop title")).toHaveValue("Changed draft");
  await cancel.click();
  await button(page, "Confirm").click();
  await expect(page).toHaveURL("/admin/workshops");
  await expect(page.getByText("Changed draft", { exact: true })).toHaveCount(0);
});

test("poster and gallery stay local, reject invalid files and support ordering and removal", async ({ page }) => {
  await page.goto(create);
  const buffer = await page.locator("main h1").screenshot();
  const image = { name: "poster.png", mimeType: "image/png", buffer };
  const writes: string[] = [];
  page.on("request", request => { if (request.method() !== "GET") writes.push(request.method()); });
  await field(page, "Add poster").setInputFiles({ ...image, buffer: Buffer.from("<svg/>") });
  await expect(page.getByText(/Invalid image/)).toBeVisible();
  await field(page, "Add poster").setInputFiles(image);
  await field(page, "Poster alternative text").fill("Blue poster");
  await button(page, "Remove poster").click();
  await expect(field(page, "Poster alternative text")).toHaveCount(0);
  await field(page, "Add gallery images").setInputFiles([image, { ...image, name: "second.png" }]);
  await field(page, "Image 1 alternative text").fill("First");
  await field(page, "Image 2 alternative text").fill("Second");
  await button(page, "Move image 2 up").click();
  await expect(field(page, "Image 1 alternative text")).toHaveValue("Second");
  await button(page, "Remove gallery image 1").click();
  await expect(field(page, "Image 1 alternative text")).toHaveValue("First");
  expect(writes).toEqual([]);
});

test("history restores the unsaved editor without reopening an obsolete confirmation", async ({ page }) => {
  await page.goto("/admin/workshops");
  await page.getByRole("link", { name: "New workshop" }).click();
  await field(page, "Workshop title").fill("Sample pending draft");
  await page.getByRole("link", { name: "Cancel" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/admin/workshops");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goForward();
  await expect(field(page, "Workshop title")).toHaveValue("Sample pending draft");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "Cancel" }).click();
  await button(page, "Confirm").click();
  await page.getByRole("link", { name: "New workshop" }).click();
  await expect(field(page, "Workshop title")).toHaveValue("");
});
