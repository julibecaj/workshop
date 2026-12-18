import { expect, test, type Page } from "@playwright/test";

test("settings feedback leaves focus on navigation reached during a save", async ({ page }) => {
  await page.goto("/settings?preview=error");
  const profile = page.getByRole("navigation", { name: "Member", exact: true }).getByText("Profile");
  const save = page.getByRole("button", { name: "Save changes" });
  await expect(save).toBeEnabled();
  await save.press("Enter");
  await expect(page.locator("#member-form")).toHaveAttribute("aria-busy", "true");
  await profile.focus();
  await expect(page.getByText(/Couldn’t save/)).toBeVisible();
  await expect(profile).toBeFocused();
});

async function avatar(page: Page, width: number, height: number) {
  const buffer = await page.screenshot({ clip: { x: 0, y: 0, width, height } });
  return { name: "sample.png", mimeType: "image/png", buffer };
}

test("saved removal keeps keyboard focus on the next action, previous action or empty-state link", async ({ page }) => {
  await page.goto("/saved");
  await page.getByLabel("Sort saved workshops").selectOption("date");
  const remove = (name: string) => page.getByRole("button", { name: "Remove from saved: " + name });
  await remove("Print and experiment").press("Enter");
  await expect(remove("Visual storytelling")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(remove("Creative coding lab")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Find your first workshop" })).toBeFocused();
});

test("avatar limits apply on both axes and a rejected replacement preserves the accepted image", async ({ page }) => {
  await page.goto("/settings");
  const chooser = page.getByLabel("Choose avatar");
  const preview = page.locator("#personal img");
  await expect(chooser).toBeEnabled();
  await chooser.setInputFiles(await avatar(page, 256, 256));
  await expect(preview).toHaveAttribute("src", /^blob:/);
  const url = await preview.getAttribute("src");
  for (const [width, height] of [[257, 64], [64, 257]]) {
    await chooser.setInputFiles(await avatar(page, width, height));
    await expect(chooser).toHaveAttribute("aria-invalid", "true");
    await expect(chooser).toHaveAccessibleDescription(/256 × 256 px/);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(chooser).toBeFocused();
    await page.getByRole("button", { name: "Discard invalid selection" }).click();
    await expect(preview).toHaveAttribute("src", url!);
  }
  await page.getByRole("button", { name: "Remove avatar" }).press("Enter");
  await expect(chooser).toBeFocused();
  await expect(preview).toHaveCount(0);
  expect(await page.evaluate(src => fetch(src).then(() => true, () => false), url!)).toBe(false);
});

test("slow avatar validation cannot revive corrected errors or overwrite newer choices", async ({ page }) => {
  await page.goto("/settings");
  const chooser = page.getByLabel("Choose avatar");
  const name = page.getByLabel("Your name");
  const email = page.getByLabel("Email address");
  const save = page.getByRole("button", { name: "Save changes" });
  await name.fill(" ");
  await email.fill("invalid");
  await save.click();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  const slow = await avatar(page, 257, 32);
  const next = await avatar(page, 64, 64);
  // Pause one real decode so an unrelated field can change before it settles.
  const release = await page.evaluateHandle(() => {
    const decode = window.createImageBitmap.bind(window);
    let resume: () => void;
    const paused = new Promise<void>(resolve => { resume = resolve; });
    let pending: Promise<ImageBitmap>;
    window.createImageBitmap = (image: ImageBitmapSource) => {
      window.createImageBitmap = decode;
      pending = paused.then(() => decode(image));
      return pending;
    };
    return async () => { resume(); await pending; };
  });
  await chooser.setInputFiles(slow);
  await expect(save).toBeDisabled();
  await name.fill("Sample Member");
  await chooser.setInputFiles(next);
  await expect(page.locator("#personal img")).toHaveAttribute("src", /^blob:/);
  await release.evaluate(resume => resume());
  await expect(save).toBeEnabled();
  await expect(chooser).toHaveAttribute("aria-invalid", "false");
  await expect(name).toHaveAttribute("aria-invalid", "false");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveValue("Sample Member");
});
