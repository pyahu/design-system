import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function open(page: Page, key: string) {
  await page.goto("/lab/#components/" + key);
  await expect(
    page.locator('[data-example="' + key + '"] h2').first(),
  ).toBeVisible();
}
test("Recharts keeps line, bar and accessible table data in sync", async ({
  page,
}) => {
  await open(page, "charts");
  await expect(page.locator(".recharts-line-curve")).toBeVisible();
  await page.getByRole("button", { name: "Bars" }).click();
  await expect(page.locator(".recharts-bar-rectangle")).toHaveCount(14);
  await page.getByText("View data table").click();
  await expect(page.getByRole("rowheader")).toHaveCount(14);
  await expect(page.getByRole("row").last()).toContainText("91");
  await page.getByRole("button", { name: "Line", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Line", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("DayPicker selects a date range with keyboard and clears it", async ({
  page,
}) => {
  await open(page, "calendar");
  const grid = page.getByRole("grid");
  const start = grid.getByRole("button", { name: /\b10\b/ }).first();
  await start.click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.locator(".period")).toContainText("10");
  await expect(page.locator(".period")).toContainText("11");
  await page.getByRole("button", { name: "Clear dates" }).click();
  await expect(page.getByText("Choose a start date")).toBeVisible();
  const month = await grid.getAttribute("aria-label");
  await page.getByRole("button", { name: /Next Month/i }).click();
  await expect(grid).not.toHaveAttribute("aria-label", month!);
});
test("React Hook Form and Zod focus invalid input and return parsed values", async ({
  page,
}) => {
  await open(page, "form");
  const field = page.getByLabel("Email address");
  const submit = page.getByRole("button", { name: "Preview invitation" });
  await field.fill("broken");
  await submit.click();
  await expect(field).toBeFocused();
  await expect(field).toHaveAccessibleDescription(
    "Enter a valid email address.",
  );
  await field.fill("dev@example.com");
  await page.getByLabel("Project role").selectOption("Editor");
  await submit.click();
  await expect(page.getByRole("status")).toContainText(
    "dev@example.com · Editor",
  );
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(field).toHaveValue("");
  await expect(page.getByLabel("Project role")).toHaveValue("Viewer");
});
test("TanStack Virtual renders a bounded window at both ends", async ({
  page,
}) => {
  await open(page, "virtual");
  const rows = page.getByRole("listitem");
  await expect(rows.first()).toHaveAttribute("aria-posinset", "1");
  await expect(rows.first()).toHaveAttribute("aria-setsize", "10000");
  expect(await rows.count()).toBeLessThan(30);
  await page.getByRole("button", { name: "Last build" }).click();
  await expect(rows.last()).toHaveAttribute("aria-posinset", "10000");
  await expect(rows.last()).toBeInViewport();
  expect(await rows.count()).toBeLessThan(30);
  await page.getByRole("button", { name: "First build" }).click();
  await expect(rows.first()).toHaveAttribute("aria-posinset", "1");
});
test("Sonner supports undo, status messages and dismissal", async ({
  page,
}) => {
  await open(page, "notifications");
  await page.getByRole("button", { name: "Archive project" }).click();
  await expect(page.getByText("Archived", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Active", { exact: true })).toBeVisible();
  await expect(page.getByText("Orbit archived")).toHaveCount(0);
  await page.getByRole("button", { name: "Success" }).click();
  await expect(page.getByText("Changes saved")).toBeVisible();
  await page.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(page.getByText("Changes saved")).toHaveCount(0);
});

test("dnd kit supports keyboard drop, cancellation and move buttons", async ({
  page,
}) => {
  await open(page, "sortable");
  const first = page.getByRole("listitem").first();
  const handle = page.getByRole("button", { name: "Reorder Run tests" });
  await handle.focus();
  await page.keyboard.press("Space");
  await expect(page.locator("[data-dragging=true]").first()).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(first).toContainText("Build packages");
  await page.keyboard.press("Space");
  await expect(handle).toBeFocused();
  await expect(first).toContainText("Build packages");
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-dragging=true]")).toHaveCount(0);
  await expect(first).toContainText("Build packages");
  await page.getByRole("button", { name: "Move Run tests up" }).click();
  await expect(first).toContainText("Run tests");
});
test("dnd kit reorders with a pointer", async ({ page }) => {
  await open(page, "sortable");
  const source = page.getByRole("button", { name: "Reorder Run tests" });
  const target = page.getByRole("button", { name: "Reorder Build packages" });
  const box = (await target.boundingBox())!;
  await source.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + 12, box.y + box.height * 0.8, { steps: 10 });
  await expect(page.getByRole("listitem").first()).toContainText(
    "Build packages",
  );
  await page.mouse.up();
  await expect(page.locator("[data-dragging=true]")).toHaveCount(0);
  await expect(page.getByRole("listitem").nth(1)).toContainText("Run tests");
});

test("Tiptap formats text, serializes marks and supports undo and redo", async ({
  page,
}) => {
  await open(page, "editor");
  const editor = page.getByRole("textbox", { name: "Release notes" });
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("Version 2");
  await page.keyboard.press("ControlOrMeta+a");
  await page.getByRole("button", { name: "Italic" }).click();
  await expect(editor.locator("em")).toHaveText("Version 2");
  await page.getByText("Document JSON").click();
  await expect(page.locator("pre")).toContainText('"type": "italic"');
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(editor.locator("em")).toHaveCount(0);
  await page.getByRole("button", { name: "Redo" }).click();
  await expect(editor.locator("em")).toHaveText("Version 2");
});
for (const theme of ["dark", "light"]) {
  test(
    "all integration demos fit small screens and pass axe in " + theme,
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 820 });
      await page.goto("/lab/#components");
      if (theme === "light")
        await page
          .getByRole("button", { name: "Switch to light theme" })
          .click();
      for (const key of [
        "combobox",
        "charts",
        "calendar",
        "form",
        "virtual",
        "notifications",
        "sortable",
        "editor",
      ]) {
        await page.locator('a[href="#components/' + key + '"]').click();
        await expect(
          page.locator('[data-example="' + key + '"] h2').first(),
        ).toBeVisible();
        if (key === "editor")
          await expect(page.getByRole("textbox")).toBeVisible();
        if (key === "charts")
          await expect(page.locator(".recharts-line-curve")).toBeVisible();
        if (key === "notifications")
          await page.getByRole("button", { name: "Success" }).click();
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          key,
        ).toBeLessThanOrEqual(320);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(
          violations.map((v) => [
            v.id,
            v.nodes[0].target,
            v.nodes[0].failureSummary,
          ]),
          key,
        ).toEqual([]);
      }
    },
  );
}
