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
  await page.goto("/lab/");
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

test("console keeps environment context through search, pagination, details and releases", async ({
  page,
}) => {
  await page.getByRole("link", { name: "Console" }).click();
  await expect(page.getByRole("table")).toHaveAccessibleName(
    "Applications in Production",
  );
  await checkAccessibility(page);
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByRole("button", { name: "Inspect reports" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Application" }).click();
  await expect(page.getByRole("rowheader").first()).toContainText("search");
  const search = page.getByRole("searchbox");
  await search.fill("missing");
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.getByLabel("Environment").selectOption("Staging");
  await expect(page.getByRole("table")).toHaveAccessibleName(
    "Applications in Staging",
  );
  const trigger = page.getByRole("button", { name: "Inspect gateway" });
  await trigger.click();
  await expect(page.getByRole("dialog")).toContainText("Staging");
  await page.getByRole("tab", { name: "Overview" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Release" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("gateway:2.8.1");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("Blocked")) },
    }),
  );
  await page.getByRole("button", { name: "Copy image" }).click();
  await expect(page.getByRole("dialog")).toContainText("Copy failed");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.getByRole("link", { name: "Releases" }).click();
  await expect(page.getByRole("table")).toHaveAccessibleName(
    "Releases in Staging",
  );
  await page.getByRole("link", { name: "Resources" }).click();
  await expect(page.getByRole("progressbar")).toHaveCount(3);
  await expect(page.getByLabel("Environment")).toHaveValue("Staging");
  await checkAccessibility(page);
});

test("custom accent can be validated, copied, persisted and removed without changing status colors", async ({
  page,
  context,
}) => {
  if (context.browser()?.browserType().name() === "chromium")
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  else await mockClipboard(page);
  const button = page.getByRole("button", { name: "New project" });
  const badge = page.locator(".py-badge--positive").first();
  const successColor = await badge.evaluate((el) => getComputedStyle(el).color);
  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByLabel("Accent color").selectOption("custom");
  const color = page.getByLabel("Brand color");
  await color.fill("xyz");
  await expect(page.getByRole("button", { name: "Apply" })).toBeDisabled();
  await color.fill("#fff120");
  await page.getByRole("button", { name: "Copy CSS" }).click();
  await expect(page.getByRole("dialog")).toContainText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "--py-action: #fff120;",
  );
  await page.getByLabel("Density").selectOption("compact");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.reload();
  await expect(button).toHaveCSS("background-color", "rgb(255, 241, 32)");
  await expect(button).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(button).toHaveCSS("min-height", "36px");
  await expect(badge).toHaveCSS("color", successColor);
  await checkAccessibility(page);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await checkAccessibility(page);
  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByLabel("Accent color").selectOption("blue");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(button).toHaveCSS("background-color", "rgb(23, 84, 238)");
});

test("gallery supports keyboard choices, visible error states and safe confirmation", async ({
  page,
}) => {
  await page.getByRole("link", { name: "Components" }).click();
  const toggle = page.getByRole("switch");
  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(toggle).not.toBeChecked();
  await page.getByRole("radio", { name: "Weekly" }).check();
  await page.getByLabel("State", { exact: true }).selectOption("error");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText("Loading records…")).toBeVisible();
  await page.getByRole("button", { name: "Discard draft" }).click();
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Draft", { exact: true })).toHaveValue(
    "Release notes",
  );
  await page.getByRole("button", { name: "Discard draft" }).click();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  await expect(page.getByLabel("Draft", { exact: true })).toHaveValue("");
  await checkAccessibility(page);
});

test("console keeps details reachable on small screens", async ({ page }) => {
  await page.goto("/lab/#console");
  for (const width of [320, 375, 740, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.getByRole("table")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "Inspect catalog" }).click();
    await expect(page.getByRole("dialog")).toContainText("48%");
    await page.getByRole("button", { name: "Close" }).click();
  }
});

test("exported CSS scopes plain HTML controls and preserves sibling theme", async ({
  page,
  context,
}) => {
  if (context.browser()?.browserType().name() === "chromium")
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  else await mockClipboard(page);
  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByLabel("Accent color").selectOption("custom");
  await page.getByLabel("Brand color").fill("#6c2dd4");
  await page.getByRole("button", { name: "Copy CSS" }).click();
  await expect(page.getByRole("dialog")).toContainText("Copied");
  const css = await page.evaluate(() => navigator.clipboard.readText());
  await page.keyboard.press("Escape");
  await page.addStyleTag({ content: css });
  await page.evaluate(() => {
    for (const name of ["my-app", "sibling"]) {
      const area = document.createElement("div");
      area.className = name;
      area.dataset.pyTheme = "light";
      area.innerHTML =
        '<button class="py-button py-button--primary">Plain button</button>';
      document.body.append(area);
    }
  });
  await expect(page.locator(".my-app button")).toHaveCSS(
    "background-color",
    "rgb(108, 45, 212)",
  );
  await expect(page.locator(".sibling button")).toHaveCSS(
    "background-color",
    "rgb(23, 84, 238)",
  );
  await expect(page.getByRole("button", { name: "New project" })).toHaveCSS(
    "background-color",
    "rgb(23, 84, 238)",
  );
});

test("menu, tooltip, popover and commands work without a mouse", async ({
  page,
}) => {
  await page.goto("/lab/#components");
  const trigger = page.getByRole("button", { name: "Set label" });
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem").first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("menuitem", { name: "Invite member" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(trigger).toBeFocused();
  await expect(page.getByLabel("Button label")).toHaveValue("Invite member");
  const tip = page.getByRole("button", { name: "Replica count" });
  await tip.scrollIntoViewIfNeeded();
  await tip.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
  const about = page.getByRole("button", { name: "About this preview" });
  await about.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("group", { name: "About this preview" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(about).toBeFocused();
  await page.getByRole("button", { name: "Go to page" }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("combobox", { name: "Find a page" }),
  ).toBeFocused();
  await page.keyboard.type("rsrc");
  await expect(
    page.getByRole("dialog").getByRole("option", { selected: true }),
  ).toHaveText("Resources");
  await checkAccessibility(page);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Resources" })).toBeVisible();
});

test("single selects reserve space for the chevron and keep native keyboard controls", async ({
  page,
}) => {
  await page.goto("/lab/#console");
  const field = page.getByLabel("Environment");
  await expect(field).toHaveCSS("padding-inline-end", "40px");
  await expect(field).toHaveCSS("background-position", /100% - 12px/);
  await expect(field).toHaveCSS("background-image", /svg/);
  await field.focus();
  await page.keyboard.press("s");
  await expect(field).toHaveValue("Staging");
  await field.evaluate((el) => el.setAttribute("dir", "rtl"));
  await expect(field).toHaveCSS("background-position", "12px 50%");
  await field.evaluate((el) => el.setAttribute("multiple", ""));
  await expect(field).toHaveCSS("background-image", "none");
  await field.evaluate((el) => el.removeAttribute("multiple"));
  await page.emulateMedia({ forcedColors: "active" });
  await expect(field).toHaveCSS("appearance", "auto");
});

test("red preset previews neutral surfaces, can be cancelled and persists across modes", async ({
  page,
}) => {
  await page.goto("/lab/#console");
  const appearance = page.getByRole("button", { name: "Appearance" });
  const body = page.locator("body");
  await appearance.click();
  await page.getByLabel("Accent color").selectOption("red");
  await expect(page.getByLabel("Background")).toHaveValue("neutral");
  await expect(body).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(page.getByRole("dialog")).toHaveCSS(
    "background-color",
    "rgb(18, 18, 18)",
  );
  await expect(page.locator('.theme-preview[data-py-theme="light"]')).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await checkAccessibility(page);
  await page.keyboard.press("Escape");
  await expect(body).toHaveCSS("background-color", "rgb(4, 8, 14)");
  await appearance.click();
  await page.getByLabel("Accent color").selectOption("red");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.reload();
  await expect(body).toHaveCSS("background-image", "none");
  await expect(body).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(page.locator(".metrics svg").first()).toHaveCSS(
    "color",
    "rgb(238, 28, 39)",
  );
  await checkAccessibility(page);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(body).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.getByLabel("Environment")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await checkAccessibility(page);
});

test("custom gradients change with the brand and export as a complete theme", async ({
  page,
  context,
}) => {
  if (context.browser()?.browserType().name() === "chromium")
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  else await mockClipboard(page);
  await page.setViewportSize({ width: 320, height: 680 });
  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByLabel("Accent color").selectOption("custom");
  const color = page.getByLabel("Brand color");
  await color.fill("#d06000");
  const body = page.locator("body");
  await expect(body).toHaveCSS("background-image", /radial-gradient/);
  const gradient = await body.evaluate(
    (el) => getComputedStyle(el).backgroundImage,
  );
  await color.fill("#009966");
  await expect(body).not.toHaveCSS("background-image", gradient);
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.getByLabel("Background").selectOption("neutral");
  await expect(body).toHaveCSS("background-image", "none");
  await page.getByRole("button", { name: "Copy CSS" }).click();
  await expect(page.getByRole("dialog")).toContainText("Copied");
  const css = await page.evaluate(() => navigator.clipboard.readText());
  await page.keyboard.press("Escape");
  await page.addStyleTag({ content: css });
  await page.evaluate(() => {
    const area = document.createElement("section");
    area.className = "my-app";
    area.dataset.pyTheme = "dark";
    area.innerHTML =
      '<select class="py-control" aria-label="Example"><option>Example</option></select>';
    document.body.append(area);
  });
  const exported = page.locator(".my-app");
  await expect(exported).toHaveCSS("background-image", "none");
  await expect(exported).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(exported.locator("select")).toHaveCSS(
    "background-color",
    "rgb(18, 18, 18)",
  );
  await exported.evaluate((el) => (el.dataset.pyTheme = "light"));
  await expect(exported).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("directory sorts numbers and resets pagination when a name filter changes", async ({
  page,
}) => {
  await page.goto("/lab/#console");
  const cpu = page.getByRole("columnheader", { name: "CPU" });
  await cpu.getByRole("button").click();
  await expect(cpu).toHaveAttribute("aria-sort", "descending");
  await expect(page.getByRole("rowheader").first()).toContainText("catalog");
  await cpu.getByRole("button").click();
  await expect(cpu).toHaveAttribute("aria-sort", "ascending");
  await expect(page.getByRole("rowheader").first()).toContainText("reports");
  await expect(page.getByRole("rowheader").nth(1)).toContainText("events");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("searchbox").fill(" GATE ");
  await expect(page.getByRole("rowheader")).toHaveCount(1);
  await expect(page.getByRole("rowheader")).toHaveText(/gateway/);
  await expect(page.getByRole("navigation", { name: "Results" })).toHaveCount(
    0,
  );
  await page.getByRole("searchbox").clear();
  await expect(page.getByRole("button", { name: "Previous" })).toBeDisabled();
  await expect(cpu).toHaveAttribute("aria-sort", "ascending");
});

test("command palette follows the active keyboard option", async ({ page }) => {
  await page.goto("/lab/#components");
  await page.getByRole("button", { name: "Go to page" }).click();
  await page.keyboard.type("zzz");
  await expect(page.getByText("No matching pages")).toBeVisible();
  await page.getByRole("combobox", { name: "Find a page" }).clear();
  await expect(
    page.getByRole("dialog").getByRole("option", { selected: true }),
  ).toHaveText("Projects");
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("dialog").getByRole("option", { selected: true }),
  ).toHaveText("Applications");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Applications" }),
  ).toBeVisible();
});

async function mockClipboard(page: Page) {
  await page.evaluate(() => {
    let text = "";
    Object.defineProperty(navigator, "clipboard", {
      value: {
        readText: async () => text,
        writeText: async (s: string) => {
          text = s;
        },
      },
    });
  });
}
