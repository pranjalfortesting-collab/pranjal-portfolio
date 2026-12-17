import { expect, test } from "@playwright/test";

test("drive the 2D map, interrupt a tour and open a destination", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".driving-world canvas")).toBeVisible();
  await page.getByRole("button", { name: "Overview" }).click();
  await page.getByRole("button", { name: "Follow" }).click();
  await page.getByRole("button", { name: "Auto Tour" }).click();
  await page.keyboard.down("w");
  await expect(page.getByText("Auto Tour", { exact: true })).toBeVisible();
  await expect(page.locator(".drive-hud")).toContainText(/[1-9]\d* km\/h/);
  await page.keyboard.up("w");
  await page.getByRole("button", { name: "Reset" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator(".zone-inspector h2")).toHaveText(
    "Projects Pavilion",
    { timeout: 12000 },
  );
  await page.getByRole("button", { name: "Close panel" }).click();
  await page.getByRole("button", { name: "Classic View" }).click();
  await expect(page.locator("h1")).toContainText("Pranjal");
  await page.getByRole("button", { name: "Drive the map" }).click();
  await expect(page.locator(".drive-hud")).toContainText("Projects Pavilion");
  expect(errors).toEqual([]);
});
