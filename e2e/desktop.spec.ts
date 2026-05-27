import { test, expect } from "@playwright/test";

test.describe("Desktop Shell", () => {
  test.beforeEach(async ({ page }) => {
    // Clear persisted state to start fresh
    await page.addInitScript(() => {
      localStorage.clear();
    });
    await page.goto("/");
  });

  test("opens an app from the sidebar and displays the window", async ({ page }) => {
    // Click the Dashboard button in the sidebar
    const dashboardBtn = page.getByRole("button", { name: "داشبورد" });
    await dashboardBtn.click();

    // The window should appear with the correct title
    const window = page.getByRole("dialog", { name: "داشبورد" });
    await expect(window).toBeVisible();

    // The taskbar should show the window
    const taskbarTab = page.locator('[role="tab"]', { hasText: "داشبورد" });
    await expect(taskbarTab).toBeVisible();
    await expect(taskbarTab).toHaveAttribute("aria-selected", "true");
  });

  test("drags a window to a new position", async ({ page }) => {
    // Open Dashboard
    await page.getByRole("button", { name: "داشبورد" }).click();

    const window = page.getByRole("dialog", { name: "داشبورد" });
    await expect(window).toBeVisible();

    // Get the initial position from the Rnd wrapper (the parent of the dialog)
    const rndHandle = page.locator(".window-drag-handle").first();
    const box = await rndHandle.boundingBox();
    expect(box).not.toBeNull();

    // Drag the window by its title bar
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await page.mouse.move(box!.x + 200, box!.y + 100, { steps: 5 });
    await page.mouse.up();

    // The window should still be visible after dragging
    await expect(window).toBeVisible();
  });

  test("closes a window via the close button", async ({ page }) => {
    // Open Dashboard
    await page.getByRole("button", { name: "داشبورد" }).click();

    const window = page.getByRole("dialog", { name: "داشبورد" });
    await expect(window).toBeVisible();

    // Click the close button (aria-label="بستن")
    const closeBtn = window.getByRole("button", { name: "بستن" });
    await closeBtn.click();

    // The window should be removed
    await expect(window).not.toBeVisible();

    // The taskbar should be empty (no tabs)
    const tabs = page.locator('[role="tab"]');
    await expect(tabs).toHaveCount(0);
  });

  test("opens multiple windows and switches focus", async ({ page }) => {
    // Open Dashboard
    await page.getByRole("button", { name: "داشبورد" }).click();
    const dashWindow = page.getByRole("dialog", { name: "داشبورد" });
    await expect(dashWindow).toBeVisible();

    // Open Users
    await page.getByRole("button", { name: "کاربران" }).click();
    const usersWindow = page.getByRole("dialog", { name: "کاربران" });
    await expect(usersWindow).toBeVisible();

    // Both windows should have tabs in the taskbar
    const tabs = page.locator('[role="tab"]');
    await expect(tabs).toHaveCount(2);

    // Click the Dashboard tab to refocus it
    const dashTab = page.locator('[role="tab"]', { hasText: "داشبورد" });
    await dashTab.click();

    // Dashboard should now be selected
    await expect(dashTab).toHaveAttribute("aria-selected", "true");
  });

  test("minimizes and restores a window via taskbar", async ({ page }) => {
    // Open Dashboard
    await page.getByRole("button", { name: "داشبورد" }).click();
    const window = page.getByRole("dialog", { name: "داشبورد" });
    await expect(window).toBeVisible();

    // Click minimize button
    const minimizeBtn = window.getByRole("button", { name: "حداقل کردن" });
    await minimizeBtn.click();

    // Window content should be hidden (Rnd sets display:none)
    // The taskbar tab should still exist
    const tab = page.locator('[role="tab"]', { hasText: "داشبورد" });
    await expect(tab).toBeVisible();

    // Click the taskbar tab to restore
    await tab.click();

    // Window should be visible again
    await expect(window).toBeVisible();
  });

  test("opens app explorer and navigates miller columns", async ({ page }) => {
    // Open App Explorer from sidebar
    await page.getByRole("button", { name: "کاوشگر برنامه‌ها" }).click();

    const explorerWindow = page.getByRole("dialog", { name: "کاوشگر برنامه‌ها" });
    await expect(explorerWindow).toBeVisible();

    // The explorer should show the root column with categories
    const categories = explorerWindow.locator('[role="option"]');
    const count = await categories.count();
    expect(count).toBeGreaterThan(0);

    // Click the first category with children (e.g., "کاربران")
    const usersCategory = explorerWindow.locator('[role="option"]', { hasText: "کاربران" }).first();
    if (await usersCategory.isVisible()) {
      await usersCategory.click();

      // A child column should appear
      const childColumns = explorerWindow.locator('[role="group"]');
      await expect(childColumns.first()).toBeVisible();
    }
  });
});
