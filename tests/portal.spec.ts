import { platform } from "node:os";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("portal links, keyboard switching and organization permissions", async ({
  page,
}) => {
  await page.goto("/lab/#portal");
  await page.getByRole("button", { name: "Switch app" }).press("Enter");
  await page.getByRole("menuitem", { name: "Billing" }).press("Enter");
  await expect(
    page.getByRole("heading", { level: 1, name: "Billing" }),
  ).toBeFocused();
  await expect(page.getByText("Cedar & Co.")).toBeVisible();
  const org = page.getByRole("button", { name: /^Organization,/ });
  await org.press("Enter");
  await expect(
    page.getByRole("menuitemradio", { name: "Atlas Works" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("End");
  await expect(
    page.getByRole("menuitemradio", { name: "Harbor Studio" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(org).toHaveAccessibleName("Organization, Harbor Studio");
  await expect(page.getByText("Access denied")).toBeVisible();
  await expect(page.getByText("Cedar & Co.")).toHaveCount(0);
  await page.getByRole("link", { name: "Back to overview" }).click();
  await expect(page.getByText("River Office")).toBeVisible();
  await expect(page.getByText("Outstanding invoices")).toHaveCount(0);
  await page.goBack();
  await expect(page.getByText("Access denied")).toBeVisible();
});

test("read receipts and shipment changes stay inside their organization", async ({
  page,
}) => {
  await page.goto("/lab/#portal/orders");
  const notifications = page.getByRole("button", { name: /^Notifications,/ });
  await notifications.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /Mark as read.*1084/ }).click();
  await expect(
    dialog.getByRole("button", { name: /^Read.*1084/ }),
  ).toBeDisabled();
  await dialog.getByRole("button", { name: "Mark all as read" }).click();
  await expect(
    dialog.getByRole("button", { name: "Mark all as read" }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(notifications).toBeFocused();
  await expect(notifications).toHaveAccessibleName("Notifications, 0 unread");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Cedar/ }).click();
  await dialog.getByRole("button", { name: "Mark as shipped" }).click();
  await expect(page.getByText("Cedar & Co.")).toHaveCount(0);
  await expect(notifications).toHaveAccessibleName("Notifications, 1 unread");
  await notifications.click();
  await expect(dialog.getByText("Shipped · #1084")).toBeVisible();
  await dialog.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: /Organization,/ }).click();
  await page.getByRole("menuitemradio", { name: "Harbor Studio" }).click();
  await expect(notifications).toHaveAccessibleName("Notifications, 2 unread");
  await expect(
    page.getByRole("button", { name: /River Office/ }),
  ).toContainText("Pending");
  await notifications.click();
  await expect(dialog).not.toContainText("Cedar");
});

test("account, locale and session reset", async ({ page }) => {
  await page.goto("/lab/#portal");
  const menu = page.getByRole("button", { name: /Alex Morgan/ });
  await menu.click();
  await page.getByRole("menuitem", { name: "Profile" }).click();
  await expect(page.getByRole("dialog")).toContainText("Alex Morgan");
  await page.keyboard.press("Escape");
  await menu.click();
  await page.getByRole("menuitem", { name: "Português" }).click();
  await expect(page).toHaveTitle("Visão geral · Pyahu UI Lab");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Visão geral",
  );
  await menu.click();
  await page.getByRole("menuitem", { name: "Simular sessão expirada" }).click();
  await expect(page.getByText("Sessão expirada")).toBeVisible();
  await expect(page.getByText("Cedar & Co.")).toHaveCount(0);
  await expect(menu).toHaveCount(0);
  await page.getByRole("button", { name: "Reiniciar demonstração" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(menu).toHaveAccessibleName(/Conta/);
});

test("catalog finds the portal and its published types", async ({ page }) => {
  await page.goto("/lab/#components");
  await page.getByLabel("Find a component").fill("organization switcher");
  await page.getByRole("link", { name: "Portal controls" }).click();
  await expect(page.locator("main h1")).toHaveText("Overview");
  await page.getByText("Code and API").click();
  await expect(page.locator(".reference pre").last()).toContainText(
    "function OrganizationSwitcher",
  );
  await expect(page.locator(".reference pre").first()).toContainText(
    "@pyahu/react/portal",
  );
  await page.setViewportSize({ width: 320, height: 760 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

for (const theme of ["light", "dark"])
  test(
    "portal layout and accessibility in " + theme,
    async ({ page, browserName }) => {
      await page.addInitScript(
        (mode) =>
          localStorage.setItem(
            "pyahu.lab.preferences.v1",
            JSON.stringify({
              theme: mode,
              accent: mode === "light" ? "red" : "blue",
            }),
          ),
        theme,
      );
      await page.goto("/lab/#portal");
      await expect(page.locator("html")).toHaveAttribute(
        "data-py-theme",
        theme,
      );
      await expect(page.getByText("Recent orders")).toBeVisible();
      for (const width of [320, 375, 741, 901, 1152]) {
        await page.setViewportSize({ width, height: 820 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
        if (width === 320 || width === 1152)
          expect((await new AxeBuilder({ page }).analyze()).violations).toEqual(
            [],
          );
      }
      await page.setViewportSize({ width: 320, height: 740 });
      const toggle = page.getByRole("button", { name: "Menu", exact: true });
      await toggle.press("Enter");
      // macOS WebKit uses Option+Tab to include links in keyboard traversal.
      await page.keyboard.press(
        browserName === "webkit" && platform() === "darwin" ? "Alt+Tab" : "Tab",
      );
      await expect(
        page.getByRole("link", { name: "Overview", exact: true }),
      ).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(toggle).toBeFocused();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await toggle.click();
      await page.getByRole("link", { name: "Orders", exact: true }).click();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("main h1")).toHaveText("Orders");
    },
  );
