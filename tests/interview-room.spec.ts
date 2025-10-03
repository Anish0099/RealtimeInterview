import { test, expect } from '@playwright/test';

test.describe('Interview Room Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate directly to a session room
    await page.goto('/session/1');
  });

  test('video controls are functional', async ({ page }) => {
    // Check video elements are present
    await expect(page.locator('video').first()).toBeVisible();
    
    // Check video control buttons
    const videoButton = page.locator('button:has-text("📹"), button:has-text("📷")');
    const audioButton = page.locator('button:has-text("🎤"), button:has-text("🔇")');
    
    await expect(videoButton).toBeVisible();
    await expect(audioButton).toBeVisible();
    
    // Test video toggle
    await videoButton.click();
    // After clicking, button should change (mocked behavior)
  });

  test('IDE is functional', async ({ page }) => {
    // Check that code editor is present
    await expect(page.locator('textarea[placeholder*="coding"]')).toBeVisible();
    
    // Type some code
    await page.fill('textarea[placeholder*="coding"]', 'console.log("test");');
    
    // Click run button
    await page.click('button:has-text("Run Code")');
    
    // Check output tab
    await page.click('button[data-slot="tabs-trigger"]:has-text("Output")');
    await expect(page.locator('pre')).toBeVisible();
  });

  test('chat functionality works', async ({ page }) => {
    // Scroll to chat section at bottom
    await page.locator('[data-slot="card"]:has-text("Chat")').scrollIntoViewIfNeeded();
    
    // Check that chat input is present
    const chatInput = page.locator('textarea[placeholder*="message"]');
    await expect(chatInput).toBeVisible();
    
    // Send a message
    await chatInput.fill('Hello, this is a test message');
    await page.click('button:has-text("Send")');
    
    // Verify message appears
    await expect(page.locator('text=Hello, this is a test message')).toBeVisible();
  });

  test('end session works', async ({ page }) => {
    // Click end session button
    await page.click('button:has-text("End Session")');
    
    // Handle confirmation dialog
    page.on('dialog', dialog => dialog.accept());
    
    // Should redirect to dashboard
    await page.waitForURL('/dashboard', { timeout: 5000 });
  });

  test('collaborative editor sync simulation', async ({ page }) => {
    // Switch to editor tab if not already there
    await page.click('button[data-slot="tabs-trigger"]:has-text("Code Editor")');
    
    // Type in editor
    const editor = page.locator('textarea[placeholder*="coding"]');
    await editor.fill('// Collaborative code\nfunction hello() {\n  return "world";\n}');
    
    // Verify content is there
    await expect(editor).toHaveValue(/hello/);
  });
});