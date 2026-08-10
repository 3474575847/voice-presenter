import { expect, test } from "@playwright/test";

test.describe("Voice Presenter routes", () => {
  test("home page links to audience and presenter views", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /AI Voice-Driven Presentation System/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Open Audience View/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Open Presenter HUD/i })).toBeVisible();
  });

  test("audience view renders without presenter HUD controls", async ({ page }) => {
    await page.goto("/audience");
    await expect(page.getByText(/Slide 1/i)).toBeVisible();
    await expect(page.getByText(/Welcome/i)).toBeVisible();
    await expect(page.getByText(/Voice Presenter/i)).not.toBeVisible();
  });

  test("presenter HUD renders controls", async ({ page }) => {
    await page.goto("/presenter");
    await expect(page.getByText(/Voice Presenter/i)).toBeVisible();
    await expect(page.getByText(/Current slide/i)).toBeVisible();
  });
});
