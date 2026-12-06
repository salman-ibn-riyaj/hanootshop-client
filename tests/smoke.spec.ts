import { expect, test } from "@playwright/test";

test("home renders seeded content", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Curated luxury. Delivered to your doorstep." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Shop by Category" })).toBeVisible();
});

test("shop filters and product route render", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "Shop", exact: true })).toBeVisible();
  await page.goto("/product/football-size-5");
  await expect(page.getByRole("heading", { name: "Football Size 5" })).toBeVisible();
});

test("cart and checkout are reachable", async ({ page }) => {
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
});

test("auth and account routes render", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "Create account" })).toBeVisible();
});
