import { test, expect } from "@playwright/test";

test.describe("Autenticação", () => {
  test("redireciona usuário não autenticado para /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("exibe erro com credenciais inválidas", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/e-?mail/i).fill("invalido@pei.com");
    await page.getByLabel(/senha/i).fill("senha-errada");
    await page.getByRole("button", { name: /entrar/i }).click();
    await expect(page.getByText(/inválid/i)).toBeVisible();
  });

  test("login com credenciais válidas redireciona ao dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/e-?mail/i).fill("admin@pei.com");
    await page.getByLabel(/senha/i).fill("admin123");
    await page.getByRole("button", { name: /entrar/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/admin@pei.com|ADMINISTRADOR/i)).toBeVisible();
  });
});
