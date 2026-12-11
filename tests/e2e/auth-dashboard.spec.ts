import { expect, test } from "@playwright/test";

test("seeded user can access the CRM dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar no CRM" }).click();

  await expect(page.getByRole("heading", { name: "Dashboard executivo" })).toBeVisible();
  await expect(page.getByText("Pipeline aberto")).toBeVisible();
  await expect(page.getByText("R$ 88.000")).toBeVisible();
});
