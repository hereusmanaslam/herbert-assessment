import { expect, test } from "@playwright/test";

test.describe("Explore page", () => {
  test("shows locator chrome", async ({ page }) => {
    await page.goto("/explore");
    await expect(page.getByText("Sydney Facilities Locator", { exact: true })).toBeVisible();
    await expect(page.locator("#facility-search")).toBeVisible();
    await expect(page.locator("#facility-type")).toBeVisible();
    await expect(page.getByLabel(/Search as I move the map/i)).toBeVisible();
  });

  test("facility type dropdown has options and updates count line", async ({ page }) => {
    await page.goto("/explore");
    const select = page.locator("#facility-type");
    const optionCount = await select.locator("option").count();
    expect(optionCount).toBeGreaterThanOrEqual(1);
    if (optionCount > 1) {
      const value = await select.locator("option").nth(1).getAttribute("value");
      if (value) await select.selectOption(value);
    }
    await expect(page.getByText(/facilities found/i).first()).toBeVisible();
  });
});
