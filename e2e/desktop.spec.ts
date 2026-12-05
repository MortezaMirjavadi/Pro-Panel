import { test, expect, type Page } from "@playwright/test";

/** Open the docked module menu (the sidebar replacement) if it is collapsed. */
async function openMenu(page: Page) {
  const panel = page.getByRole("dialog", { name: "منوی ماژول‌ها" });
  if (!(await panel.isVisible())) {
    await page.getByRole("button", { name: "باز کردن منوی ماژول‌ها" }).click();
  }
  await expect(panel).toBeVisible();
}

/** The expanded module menu panel (an overlay above the windows) */
function menu(page: Page) {
  return page.getByRole("dialog", { name: "منوی ماژول‌ها" });
}

/** Measure the react-rnd frame that wraps a window's content dialog */
async function frameSize(locator: ReturnType<Page["getByRole"]>) {
  return locator.evaluate((el) => {
    const frame = el.parentElement as HTMLElement;
    const rect = frame.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  });
}

test.describe("Desktop Shell", () => {
  test.beforeEach(async ({ page }) => {
    // Clear persisted state to start fresh
    await page.addInitScript(() => {
      localStorage.clear();
    });
    await page.goto("/");
  });

  test("opens an app from the sidebar and displays the window", async ({ page }) => {
    // Open the module menu and click the Dashboard module
    await openMenu(page);
    const dashboardBtn = menu(page).getByRole("button", { name: "داشبورد" });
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
    await openMenu(page);
    await menu(page).getByRole("button", { name: "داشبورد" }).click();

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
    await openMenu(page);
    await menu(page).getByRole("button", { name: "داشبورد" }).click();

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
    await openMenu(page);
    await menu(page).getByRole("button", { name: "داشبورد" }).click();
    const dashWindow = page.getByRole("dialog", { name: "داشبورد" });
    await expect(dashWindow).toBeVisible();

    // Open Users through its nested column
    await openMenu(page);
    await menu(page).getByRole("button", { name: "کاربران" }).click();
    await menu(page).getByRole("button", { name: "لیست کاربران" }).click();
    const usersWindow = page.getByRole("dialog", { name: "لیست کاربران" });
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
    await openMenu(page);
    await menu(page).getByRole("button", { name: "داشبورد" }).click();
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

  test("preserves a maximized window's layout after Show Desktop restore", async ({ page }) => {
    await openMenu(page);
    await menu(page).getByRole("button", { name: "داشبورد" }).click();
    const window = page.getByRole("dialog", { name: "داشبورد" });
    await expect(window).toBeVisible();

    // Maximize the window
    await window.getByRole("button", { name: "بزرگ‌نمایی" }).click();
    await expect(window.getByRole("button", { name: "بازگردانی" })).toBeVisible();
    await expect(window).toHaveAttribute("aria-modal", "true");

    // Show desktop minimizes every window
    await page.getByRole("button", { name: "نمایش دسکتاپ" }).click();
    await expect(window).not.toBeVisible();

    // Restoring from the taskbar must keep the maximized layout intact
    await page.locator('[role="tab"]', { hasText: "داشبورد" }).click();
    await expect(window).toBeVisible();

    // Still maximized (restore button + modal aria state), not un-maximized
    await expect(window.getByRole("button", { name: "بازگردانی" })).toBeVisible();
    await expect(window).toHaveAttribute("aria-modal", "true");

    // And it still fills the workspace after the layout settles
    const mainBox = (await page.locator("main").boundingBox())!;
    await expect
      .poll(async () => Math.round((await window.boundingBox())!.width))
      .toBeGreaterThanOrEqual(Math.round(mainBox.width) - 2);
    await expect
      .poll(async () => Math.round((await window.boundingBox())!.height))
      .toBeGreaterThanOrEqual(Math.round(mainBox.height) - 2);
  });

  test("opens a registered app as a modal without taskbar chrome", async ({ page }) => {
    // Theme picker is registered with a `modal` window role
    await openMenu(page);
    await menu(page).getByRole("button", { name: "انتخاب تم" }).click();

    const modal = page.getByRole("dialog", { name: "انتخاب تم" });
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute("aria-modal", "true");

    // Modals keep only a close control
    await expect(modal.getByRole("button", { name: "بستن" })).toBeVisible();
    await expect(modal.getByRole("button", { name: "حداقل کردن" })).toHaveCount(0);
    await expect(modal.getByRole("button", { name: "بزرگ‌نمایی" })).toHaveCount(0);

    // And they never appear in the taskbar
    await expect(page.locator('[role="tab"]')).toHaveCount(0);
  });

  test("opens quick-entry and confirm modals from the ERP menu", async ({ page }) => {
    // Accounting → ثبت سریع سند (modal with a size range)
    await openMenu(page);
    await menu(page).getByRole("button", { name: "حسابداری" }).click();
    await menu(page).getByRole("button", { name: "ثبت سریع سند" }).click();

    const quickEntry = page.getByRole("dialog", { name: "ثبت سریع سند" });
    await expect(quickEntry).toBeVisible();
    await expect(quickEntry).toHaveAttribute("aria-modal", "true");
    await expect(quickEntry.getByRole("button", { name: "حداقل کردن" })).toHaveCount(0);
    await expect(quickEntry.getByRole("button", { name: "بزرگ‌نمایی" })).toHaveCount(0);
    await expect(page.locator('[role="tab"]')).toHaveCount(0);
    // The module menu must stay open after a menu selection
    await expect(page.getByRole("dialog", { name: "منوی ماژول‌ها" })).toBeVisible();

    // Close it via the title bar
    await quickEntry.getByRole("button", { name: "بستن" }).click();
    await expect(quickEntry).not.toBeVisible();

    // Treasury → پرداخت‌ها → تأیید پرداخت (fixed-size modal)
    await openMenu(page);
    await menu(page).getByRole("button", { name: "خزانه‌داری" }).click();
    await menu(page).getByRole("button", { name: "پرداخت‌ها" }).click();
    await menu(page).getByRole("button", { name: "تأیید پرداخت" }).click();

    const confirm = page.getByRole("dialog", { name: "تأیید پرداخت" });
    await expect(confirm).toBeVisible();
    await expect(confirm).toHaveAttribute("aria-modal", "true");
    await expect(page.getByRole("dialog", { name: "منوی ماژول‌ها" })).toBeVisible();
    await page.waitForTimeout(300);
    const box = (await confirm.boundingBox())!;
    // The fixed size (440×280) is clamped only by the available workspace
    const available = await confirm.evaluate((el) => {
      const parent = el.parentElement as HTMLElement;
      const style = getComputedStyle(parent);
      return {
        width:
          parent.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight),
        height:
          parent.clientHeight -
          parseFloat(style.paddingTop) -
          parseFloat(style.paddingBottom),
      };
    });
    expect(Math.round(box.width)).toBe(Math.round(Math.min(440, available.width)));
    expect(Math.round(box.height)).toBe(Math.round(Math.min(280, available.height)));
    await expect(page.locator('[role="tab"]')).toHaveCount(0);
  });

  test("opens constrained dialogs with and without resize handles", async ({ page }) => {
    // Reports → پیش‌نمایش گزارش (dialog, resizable within min/max)
    await openMenu(page);
    await menu(page).getByRole("button", { name: "گزارش‌ها و تحلیل" }).click();
    await menu(page).getByRole("button", { name: "پیش‌نمایش گزارش" }).click();

    const preview = page.getByRole("dialog", { name: "پیش‌نمایش گزارش" });
    await expect(preview).toBeVisible();
    await expect(preview.getByRole("button", { name: "حداقل کردن" })).toHaveCount(0);
    await expect(preview.getByRole("button", { name: "بزرگ‌نمایی" })).toHaveCount(0);
    await page.waitForTimeout(300);
    // Measure the react-rnd frame (the dialog is its inner content box)
    const previewFrame = await frameSize(preview);
    // The default 760×540 is honored unless the workspace is smaller;
    // the min/max range always wins.
    const mainBox = await page
      .locator("main")
      .evaluate((el) => ({ width: el.clientWidth, height: el.clientHeight }));
    expect(Math.round(previewFrame.width)).toBe(
      Math.round(Math.min(760, mainBox.width))
    );
    expect(Math.round(previewFrame.height)).toBe(
      Math.round(Math.min(540, mainBox.height))
    );
    expect(previewFrame.width).toBeGreaterThanOrEqual(640);
    expect(previewFrame.width).toBeLessThanOrEqual(900);
    // The module menu stays open after selecting the report
    await expect(page.getByRole("dialog", { name: "منوی ماژول‌ها" })).toBeVisible();
    // Dialogs do appear in the taskbar
    await expect(page.locator('[role="tab"]')).toHaveCount(1);
    // …and are resizable (react-rnd renders unclassed resize-handle divs
    // positioned with an inline resize cursor)
    const resizeHandles = page.locator(
      'div[style*="col-resize"], div[style*="row-resize"]'
    );
    expect(await resizeHandles.count()).toBeGreaterThan(0);

    // The window also has a footer "بستن"; use the title-bar control
    await preview.getByRole("button", { name: "بستن" }).first().click();

    // Settings → میانبرهای صفحه‌کلید (fixed-size dialog, no handles)
    await openMenu(page);
    await menu(page).getByRole("button", { name: "تنظیمات", exact: true }).click();
    await menu(page).getByRole("button", { name: "میانبرهای صفحه‌کلید" }).click();

    const sheet = page.getByRole("dialog", { name: "میانبرهای صفحه‌کلید" });
    await expect(sheet).toBeVisible();
    await page.waitForTimeout(300);
    const sheetFrame = await frameSize(sheet);
    expect(Math.round(sheetFrame.width)).toBe(480);
    expect(Math.round(sheetFrame.height)).toBe(420);
    // Resizing is disabled → react-rnd renders no resize handles
    expect(await resizeHandles.count()).toBe(0);
  });

  test("opens movable dialogs with different resize restrictions", async ({ page }) => {
    const resizeHandles = page.locator(
      'div[style*="col-resize"], div[style*="row-resize"]'
    );

    // Settings → ظاهر → پنل خصوصیات (tall, resizable within limits)
    await openMenu(page);
    await menu(page).getByRole("button", { name: "تنظیمات", exact: true }).click();
    await menu(page).getByRole("button", { name: "ظاهر" }).click();
    await menu(page).getByRole("button", { name: "پنل خصوصیات" }).click();

    const properties = page.getByRole("dialog", { name: "پنل خصوصیات" });
    await expect(properties).toBeVisible();
    await expect(properties.getByRole("button", { name: "بزرگ‌نمایی" })).toHaveCount(0);
    await expect(properties.getByRole("button", { name: "حداقل کردن" })).toHaveCount(0);
    await page.waitForTimeout(300);
    const propertiesFrame = await frameSize(properties);
    expect(propertiesFrame.width).toBeGreaterThanOrEqual(320);
    expect(propertiesFrame.width).toBeLessThanOrEqual(460);
    expect(propertiesFrame.height).toBeGreaterThanOrEqual(420);
    expect(propertiesFrame.height).toBeLessThanOrEqual(760);
    expect(await resizeHandles.count()).toBeGreaterThan(0);
    await properties.getByRole("button", { name: "بستن" }).first().click();

    // Users → ویرایشگر برچسب (wide, resizable within limits)
    await openMenu(page);
    await menu(page).getByRole("button", { name: "کاربران" }).click();
    await menu(page).getByRole("button", { name: "ویرایشگر برچسب" }).click();

    const tagEditor = page.getByRole("dialog", { name: "ویرایشگر برچسب" });
    await expect(tagEditor).toBeVisible();
    await expect(tagEditor.getByRole("button", { name: "بزرگ‌نمایی" })).toHaveCount(0);
    await page.waitForTimeout(300);
    const tagFrame = await frameSize(tagEditor);
    expect(tagFrame.width).toBeGreaterThanOrEqual(420);
    expect(tagFrame.width).toBeLessThanOrEqual(640);
    expect(tagFrame.height).toBeGreaterThanOrEqual(300);
    expect(tagFrame.height).toBeLessThanOrEqual(460);
    expect(await resizeHandles.count()).toBeGreaterThan(0);
    await tagEditor.getByRole("button", { name: "انصراف" }).click();

    // Treasury → پرداخت‌ها → پیش‌نمایش فاکتور (movable, locked size)
    await openMenu(page);
    await menu(page).getByRole("button", { name: "خزانه‌داری" }).click();
    await menu(page).getByRole("button", { name: "پرداخت‌ها" }).click();
    await menu(page).getByRole("button", { name: "پیش‌نمایش فاکتور" }).click();

    const invoice = page.getByRole("dialog", { name: "پیش‌نمایش فاکتور" });
    await expect(invoice).toBeVisible();
    await page.waitForTimeout(300);
    const invoiceFrame = await frameSize(invoice);
    expect(Math.round(invoiceFrame.width)).toBe(640);
    expect(Math.round(invoiceFrame.height)).toBe(480);
    // Resizing is locked, but the window is still movable
    expect(await resizeHandles.count()).toBe(0);

    const before = (await invoice.boundingBox())!;
    const dragHandle = page.locator(".window-drag-handle").first();
    const handleBox = (await dragHandle.boundingBox())!;
    await page.mouse.move(
      handleBox.x + handleBox.width / 2,
      handleBox.y + handleBox.height / 2
    );
    await page.mouse.down();
    await page.mouse.move(handleBox.x + 120, handleBox.y + 80, { steps: 5 });
    await page.mouse.up();
    const after = (await invoice.boundingBox())!;
    expect(Math.abs(after.x - before.x) + Math.abs(after.y - before.y)).toBeGreaterThan(20);
  });

  test("opens nested columns in the module menu", async ({ page }) => {
    await openMenu(page);
    const panel = page.getByRole("dialog", { name: "منوی ماژول‌ها" });
    const widthBefore = (await panel.boundingBox())!.width;

    // First level: users branch opens a child column
    await panel.getByRole("button", { name: "کاربران" }).click();
    await expect(panel.getByRole("group", { name: "کاربران" })).toBeVisible();

    // Second level: roles branch opens another column
    await panel.getByRole("button", { name: "نقش‌ها و دسترسی‌ها" }).click();
    await expect(
      panel.getByRole("group", { name: "نقش‌ها و دسترسی‌ها" })
    ).toBeVisible();

    // The panel expands horizontally for each column
    await expect
      .poll(async () => (await panel.boundingBox())!.width)
      .toBeGreaterThan(widthBefore);
  });

  test("opens app explorer and navigates miller columns", async ({ page }) => {
    // Open App Explorer from sidebar
    await openMenu(page);
    await menu(page).getByRole("button", { name: "کاوشگر برنامه‌ها" }).click();

    const explorerWindow = page.getByRole("dialog", { name: "کاوشگر برنامه‌ها" });
    await expect(explorerWindow).toBeVisible();

    // The explorer is lazy-loaded; wait for its first column to render
    // (count() does not auto-retry, so assert visibility first).
    const categories = explorerWindow.locator('[role="option"]');
    await expect(categories.first()).toBeVisible();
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
