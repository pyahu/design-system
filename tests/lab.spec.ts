import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function checkAccessibility(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("article")).toHaveCount(6);
});

test("validates names, creates projects and persists edits", async ({
  page,
}) => {
  await page.getByRole("button", { name: "New project" }).click();
  const name = page.getByLabel("Project name");
  await expect(name).toBeFocused();
  const create = page.getByRole("button", { name: "Create project" });
  await create.click();
  await expect(name).toHaveAccessibleDescription("Enter a project name.");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await name.fill(" orbit ");
  await create.click();
  await expect(name).toHaveAccessibleDescription(
    "A project with this name already exists.",
  );
  await checkAccessibility(page);
  await name.fill("Kepler");
  await page.getByLabel("Description").fill("Test project");
  await create.click();
  await expect(page.getByRole("article")).toHaveCount(7);
  await page.getByRole("button", { name: "Edit Kepler" }).click();
  await name.fill("Kepler 2");
  await page.getByRole("combobox", { name: "Status" }).selectOption("Paused");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Paused" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("searchbox").fill("test project");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article")).toContainText("Kepler 2");
  await page.getByRole("searchbox").fill("no matches");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("article")).toHaveCount(7);
});

test("Escape and Cancel discard edits and return focus", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Edit Orbit" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("Project name").fill("Renamed");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(page.getByLabel("Project name")).toHaveValue("Orbit");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(trigger).toBeFocused();
});

test("appearance choices reach both screens and survive reload", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByLabel("Accent color").selectOption("teal");
  await page.getByLabel("Control corners").selectOption("square");
  await page.getByRole("button", { name: "Apply" }).click();
  const button = page.getByRole("button", { name: "New project" });
  await expect(button).toHaveCSS("border-radius", "2px");
  await expect(button).toHaveCSS("background-color", "rgb(0, 115, 98)");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.getByRole("link", { name: "Components" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-py-theme", "light");
  await expect(button).toHaveCSS("border-radius", "2px");
  await expect(button).toHaveCSS("background-color", "rgb(0, 115, 98)");
  const input = page.getByLabel("Button label");
  await input.fill("");
  await expect(page.getByRole("button", { name: "No label" })).toBeDisabled();
  await input.fill("Invite");
  await page.getByLabel("Button variant").selectOption("secondary");
  await page.getByRole("button", { name: "Invite" }).click();
  await expect(page.getByRole("dialog", { name: "Invite" })).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await checkAccessibility(page);
});

for (const width of [320, 390, 768, 1440]) {
  test("fits the viewport at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const step of ["Projects", "New project", "Components"]) {
      if (step === "New project")
        await page.getByRole("button", { name: step }).click();
      if (step === "Components") {
        await page.keyboard.press("Escape");
        await page.getByRole("link", { name: step }).click();
        await expect(page.getByLabel("Button label")).toBeVisible();
      }
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (step === "New project")
        expect(
          await page
            .getByRole("dialog")
            .evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth),
        ).toBe(true);
    }
  });
}

test("both themes pass automated accessibility checks", async ({ page }) => {
  await checkAccessibility(page);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.getByRole("searchbox")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await checkAccessibility(page);
  await page.getByRole("button", { name: "Appearance" }).click();
  await checkAccessibility(page);
});
