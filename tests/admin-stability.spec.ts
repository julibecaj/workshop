import { expect, test } from "@playwright/test";

const list = "/admin/workshops";

test("a delayed poster check merges with newer title and gallery edits", async ({ page }) => {
  await page.goto(list + "/new");
  const image = { name: "sample.png", mimeType: "image/png", buffer: await page.locator("main h1").screenshot() };
  // Hold only the first decode. A gallery selection must still finish independently.
  await page.evaluate(() => {
    const decode = window.createImageBitmap;
    window.createImageBitmap = new Proxy(decode, {
      apply(target, receiver, args) {
        window.createImageBitmap = decode;
        return new Promise(resolve => window.addEventListener("finish-poster", () =>
          resolve(Reflect.apply(target, receiver, args)), { once: true }));
      },
    });
  });
  await page.getByLabel("Add poster").setInputFiles(image);
  await expect(page.getByText("Checking images…")).toBeVisible();
  const title = page.getByLabel("Workshop title");
  await title.fill("Sample poster preview");
  await page.getByLabel("Add gallery images").setInputFiles(image);
  const gallery = page.getByLabel("Image 1 alternative text");
  await gallery.fill("First gallery image");
  await page.evaluate(() => window.dispatchEvent(new Event("finish-poster")));
  await expect(page.getByLabel("Poster alternative text")).toBeVisible();
  await expect(title).toHaveValue("Sample poster preview");
  await expect(gallery).toHaveValue("First gallery image");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page).toHaveURL(list);
  await page.getByRole("link", { name: "New workshop" }).click();
  await expect(title).toHaveValue("");
  await expect(gallery).toHaveCount(0);
});

test("back navigation retains independent edits across layouts until individually discarded", async ({ page }) => {
  await page.goto(list);
  const title = page.getByLabel("Workshop title");
  const edit = page.getByRole("link", { name: "Edit Creative coding lab" });
  const create = page.getByRole("link", { name: "New workshop" });
  await edit.click();
  await title.fill("Revised coding title");
  await page.goBack();
  await create.click();
  await title.fill("New pending workshop");
  await page.getByRole("button", { name: "Add organizer" }).click();
  await page.getByLabel("Organizer name").fill("Sample draft organizer");
  await page.getByRole("button", { name: "Create organizer" }).click();
  await expect(page.getByLabel("Organizer", { exact: true }).locator("option:checked")).toHaveText("Sample draft organizer");
  await page.goBack();
  await page.getByRole("link", { name: "Back to platform" }).click();
  await expect(page).toHaveURL("/");
  await page.goBack();
  await edit.click();
  await expect(title).toHaveValue("Revised coding title");
  const cancel = page.getByRole("link", { name: "Cancel" });
  await cancel.focus();
  await cancel.press("Enter");
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await create.click();
  await expect(title).toHaveValue("New pending workshop");
  await expect(page.getByLabel("Organizer", { exact: true }).locator("option:checked")).toHaveText("Sample draft organizer");
});

test("rejected images prevent saving until replaced or explicitly discarded", async ({ page }) => {
  await page.goto(list + "/new");
  await page.getByLabel("Workshop title").fill("Sample image check");
  const bad = { name: "sample.png", mimeType: "image/png", buffer: Buffer.from("invalid") };
  const poster = page.getByLabel("Add poster");
  await poster.setInputFiles(bad);
  await expect(poster).toHaveAttribute("aria-invalid", "true");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(poster).toBeFocused();
  await page.getByRole("button", { name: "Discard invalid selection" }).click();
  await page.getByRole("button", { name: "Add organizer" }).click();
  await page.getByLabel("Organizer name").fill("Sample image organizer");
  const logo = page.getByLabel("Add logo");
  await logo.setInputFiles(bad);
  await expect(logo).toHaveAttribute("aria-invalid", "true");
  await page.getByRole("button", { name: "Create organizer" }).click();
  await expect(logo).toBeFocused();
  await page.getByRole("button", { name: "Discard invalid selection" }).click();
  await page.getByRole("button", { name: "Create organizer" }).click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page).toHaveURL(list);
});

test("publishing a list record preserves pending text and locks the published slug", async ({ page }) => {
  await page.goto(list);
  const edit = page.getByRole("link", { name: "Edit Print and experiment" });
  await edit.click();
  await page.getByLabel("Workshop title").fill("Unsaved edition");
  await page.getByText("Slug and search metadata").click();
  await page.getByLabel("Slug", { exact: true }).fill("unsaved-edition");
  await page.goBack();
  await page.getByRole("button", { name: "More actions for Print and experiment" }).click();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await edit.click();
  await expect(page.getByLabel("Workshop title")).toHaveValue("Unsaved edition");
  await page.getByText("Slug and search metadata").click();
  await expect(page.getByLabel("Slug", { exact: true })).toHaveValue("print-and-experiment");
  await expect(page.getByLabel("Slug", { exact: true })).not.toBeEditable();
});

test("organizer email errors are announced, focused and optional when blank", async ({ page }) => {
  await page.goto("/admin/organizers");
  await page.getByRole("button", { name: "Add organizer" }).click();
  const dialog = page.getByRole("dialog");
  const create = dialog.getByRole("button", { name: "Create organizer" });
  await dialog.getByLabel("Organizer name").fill("Sample collective");
  for (const label of ["Public email", "Internal email"]) {
    const input = dialog.getByLabel(label);
    await input.fill("sample@invalid");
    await create.click();
    await expect(input).toBeFocused();
    await expect(input).toHaveAccessibleDescription(/valid .* email address/);
    await input.clear();
  }
  await create.click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("row").filter({ hasText: "Sample collective" })).toBeVisible();
});
