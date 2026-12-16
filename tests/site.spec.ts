import { platform } from "node:os";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const mode of ["dark", "light"] as const) {
  for (const brand of ["Blue", "Red"]) {
    for (const width of [360, 1280]) {
      test(`preview for ${brand} ${mode} at ${width}px`, async ({
        page,
        browserName,
      }) => {
        test.skip(browserName !== "chromium", "Reference images use Chromium.");
        await page.emulateMedia({ colorScheme: mode });
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/");
        await page.getByRole("button", { name: brand, exact: true }).click();
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator(".example .py-button--primary")).toHaveCSS(
          "background-color",
          brand === "Red" ? "rgb(238, 28, 39)" : "rgb(23, 84, 238)",
        );
        await expect(page.locator(".preview")).toHaveScreenshot(
          `preview-${platform() === "linux" ? "linux-" : ""}${brand}-${mode}-${width}.png`,
          { animations: "disabled", maxDiffPixelRatio: 0.005 },
        );
        await page.getByLabel("Environment").selectOption("Production");
        await page.getByRole("switch").click();
        await page.getByRole("button", { name: "Save changes" }).click();
        await expect(page.getByRole("status")).toContainText("Production");
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
        if (width === 360)
          expect((await new AxeBuilder({ page }).analyze()).violations).toEqual(
            [],
          );
      });
    }
  }
}
test("guide, catalog and themes work without a registry", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.getByText("Get started", { exact: false }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Build a React screen",
  );
  await expect(page.locator("html")).toHaveAttribute("data-py-theme", "dark");
  await expect(page.locator("#install-the-packages")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const catalog = await (await request.get("/catalog.json")).json();
  expect(catalog.modules).toContainEqual(
    expect.objectContaining({
      name: "@pyahu/data",
      exports: expect.arrayContaining(["DataTable"]),
    }),
  );
  expect(await (await request.get("/llms.txt")).text()).toContain(
    "@pyahu/charts",
  );
});
test("scoped roles, server errors, profile and translated audit log", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/lab/#patterns");
  const role = page.getByRole("combobox", { name: "Role", exact: true });
  await expect(role).toBeEnabled();
  const save = page.getByRole("button", { name: "Save access" });
  await save.click();
  await expect(role).toBeFocused();
  await expect(role).toHaveAttribute("aria-invalid", "true");
  await expect(role).toHaveAccessibleDescription(
    "Select a role before saving.",
  );
  await role.fill("edi");
  await page.getByRole("option", { name: "Editor", exact: true }).click();
  const fail = page.getByRole("switch", { name: "Simulate a server error" });
  await fail.click();
  await save.click();
  await expect(role).toHaveAccessibleDescription(/unavailable/);
  await expect(role).toHaveValue("Editor");
  await fail.click();
  await save.click();
  await expect(page.getByRole("table")).toContainText("Sam Chen");
  await page.getByLabel("Display name").fill("Nina");
  await page.getByText("Save profile").click();
  await expect(page.getByRole("table")).toContainText("Nina");
  await page.getByLabel("Language").selectOption("pt");
  await expect(page.getByRole("table")).toContainText("Perfil atualizado");
  await page.getByLabel("Organização").selectOption("1");
  await expect(page.getByText("Nenhuma alteração")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe("Static lab index", () => {
  test.use({ javaScriptEnabled: false });
  test("every catalog route has a destination before React loads", async ({
    page,
    request,
  }) => {
    const catalog = await (await request.get("/catalog.json")).json();
    await page.goto("/lab/#components");
    for (const route of catalog.routes) {
      const id = route.split("#")[1];
      await expect(page.locator(`[id="${id}"]`)).toBeVisible();
    }
    await page.getByRole("link", { name: "Access and profile forms" }).click();
    await expect(page.locator("#build-a-workflow")).toBeVisible();
  });
});
