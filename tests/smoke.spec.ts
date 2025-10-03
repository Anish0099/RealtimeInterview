import { test, expect } from '@playwright/test';

test.describe('Smoke Tests', () => {
  test('homepage loads successfully', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Interview Platform/);
  });

  test('login page loads successfully', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('h2')).toContainText('Login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('dashboard page loads successfully', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');
  });
});

test.describe('Navigation Tests', () => {
  test('navbar buttons are interactive', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check if profile dropdown is clickable
    const profileButton = page.locator('[data-slot="dropdown-menu-trigger"]');
    await expect(profileButton).toBeVisible();
    
    await profileButton.click();
    await expect(page.locator('[data-slot="dropdown-menu-content"]')).toBeVisible();
  });
});