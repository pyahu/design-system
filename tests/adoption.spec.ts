import { test, expect } from "@playwright/test";
test("incompatible storage stays untouched until explicitly replaced", async ({
  page,
}) => {
  await page.goto("/lab/");
  await page.evaluate(() => {
    localStorage.setItem("pyahu.lab.projects.v1", "{}");
    localStorage.setItem("pyahu.lab.preferences.v1", '{"theme":"bad"}');
  });
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(6);
  await expect(page.getByRole("alert")).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("pyahu.lab.projects.v1")),
  ).toBe("{}");
  await page.getByText("Replace saved projects with this list").click();
  await page.getByText("Replace saved preferences").click();
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(6);
  await expect(page.getByRole("alert")).toHaveCount(0);
});
test("failed downloads keep navigation available", async ({ page }) => {
  await page.route("**/assets/charts-*.js", (r) => r.abort());
  await page.goto("/lab/#components/charts");
  await expect(page.getByText("Reload page")).toBeVisible();
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(6);
});
test("find components, inspect types and return to the original link", async ({
  page,
}) => {
  await page.goto("/lab/#components");
  const search = page.getByLabel("Find a component");
  await search.fill("Badge");
  await expect(page.locator(".sample:visible")).toHaveCount(1);
  await page.getByText("Usage and API").filter({ visible: true }).click();
  await expect(page.locator("pre:visible")).toContainText("function Badge");
  await search.fill("recharts");
  const charts = page.getByRole("link", { name: "Charts", exact: true });
  await charts.press("Enter");
  await expect(page).toHaveTitle("Charts · Pyahu UI Lab");
  await expect(page.locator("main h1")).toBeFocused();
  await page.getByText("Code and API").click();
  await expect(page.locator(".reference pre").first()).toContainText(
    "@pyahu/charts",
  );
  await page.goBack();
  await expect(charts).toBeFocused();
});
test("search, select several options, change language and review a local file", async ({
  page,
}) => {
  await page.goto("/lab/#components/combobox");
  const input = page.getByRole("combobox", {
    name: "Applications",
    exact: true,
  });
  await input.fill("cat");
  await expect(page.getByRole("option", { name: "Catalog" })).toBeVisible();
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(page.getByLabel("Remove Catalog")).toBeVisible();
  await input.fill("gate");
  await page.getByRole("option", { name: "Gateway" }).click();
  await page.getByLabel("Remove Catalog").click();
  await page.getByLabel("Field language").selectOption("pt");
  await page
    .getByRole("combobox", { name: "Ambiente", exact: true })
    .fill("stag");
  await page.getByRole("option", { name: "Staging" }).click();
  await page.locator("input[type=file]").setInputFiles({
    name: "local.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("local"),
  });
  await page.getByText("Review filters").click();
  await expect(page.getByRole("status")).toContainText(
    "Gateway · Staging · All builds · local.txt",
  );
  await page.getByText("Edit filters").click();
  await expect(page.getByLabel("Remover Gateway")).toBeVisible();
});
test("async form keeps input and focuses a simulated server error", async ({
  page,
}) => {
  await page.goto("/lab/#components/form");
  const field = page.getByLabel("Email address");
  await field.fill("taken@example.com");
  await page.getByText("Preview invitation", { exact: true }).click();
  await expect(page.getByText("Checking…")).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(field).toHaveAccessibleDescription(
    "This address is already a member.",
  );
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("taken@example.com");
});
test("theme and control geometry remain stable", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Reference images use Chromium.");
  await page.goto("/lab/#components");
  await page.locator("progress").first().waitFor();
  // Fixed dimensions and empty labels isolate geometry from system font rendering.
  await page.evaluate(() => {
    const area = document.createElement("section");
    area.id = "palette";
    area.style.cssText =
      "display:flex;width:480px;position:fixed;inset:0 auto auto 0;z-index:100";
    for (const mode of ["dark", "light"]) {
      const scope = document.createElement("div");
      scope.dataset.pyTheme = mode;
      scope.className = "py-canvas";
      scope.style.cssText = "width:240px;padding:20px;display:grid;gap:14px";
      scope.innerHTML =
        '<button class="py-button py-button--primary" aria-label="Primary"></button><select class="py-control" aria-label="Theme"><option></option></select><label class="py-choice"><input type="checkbox" role="switch" aria-label="Preview" checked></label><div class="py-progress"><progress value="65" max="100" aria-label="Capacity"></progress></div>';
      area.append(scope);
    }
    document.body.append(area);
  });
  await expect(page.locator("#palette")).toHaveScreenshot("controls.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.005,
  });
});
