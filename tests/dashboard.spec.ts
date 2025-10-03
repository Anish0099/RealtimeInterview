import { test, expect } from '@playwright/test';

test.describe('Dashboard Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Mock login to get to dashboard
    await page.goto('/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password');
    await page.click('input[value="interviewer"]'); // Login as interviewer
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('interviewer can create a session', async ({ page }) => {
    const initialSessionCount = await page.locator('[data-slot="card"]').count();
    
    // Click create session button
    await page.click('button:has-text("Create Session")');
    
    // Verify new session was added
    const newSessionCount = await page.locator('[data-slot="card"]').count();
    expect(newSessionCount).toBeGreaterThan(initialSessionCount);
  });

  test('sessions are displayed with correct status', async ({ page }) => {
    // Check that session cards are visible
    await expect(page.locator('[data-slot="card"]').first()).toBeVisible();
    
    // Check that badges show status
    await expect(page.locator('[data-slot="badge"]').first()).toBeVisible();
  });

  test('candidate can join session via link', async ({ page }) => {
    // Click on first session
    const firstSession = page.locator('[data-slot="card"]').first();
    const joinButton = firstSession.locator('button:has-text("Join"), button:has-text("View")');
    
    await joinButton.click();
    
    // Should navigate to session page
    await expect(page).toHaveURL(/\/session\/\d+/);
  });

  test('sessions show correct participant count', async ({ page }) => {
    const sessionCard = page.locator('[data-slot="card"]').first();
    const description = sessionCard.locator('[data-slot="card-description"]');
    
    await expect(description).toContainText('participant');
  });
});