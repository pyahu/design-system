# Build a React screen

Start with one screen and keep your router, authentication and service clients. [Try the controls](/lab/#components) or [open a working application](/lab/).

## Install the packages

Use React 19 and React DOM 19. The packages are distributed as versioned archives through [GitHub Releases](https://github.com/pyahu/design-system/releases). Install the matching archives together. The release manifest lists their SHA-256 checksums.

```sh
base=https://github.com/pyahu/design-system/releases/download/v0.3.1
npm install "$base/pyahu-tokens-0.3.1.tgz" \
  "$base/pyahu-css-0.3.1.tgz" \
  "$base/pyahu-react-0.3.1.tgz"
```

For plain HTML or the [Next.js starter](https://initializer.pyahu.io/guides/nextjs/), use the [standalone CSS](/pyahu.css). It includes page, card, badge and button styles. The starter already contains it.

## Render a screen

Load the shared stylesheet once. Put the theme on the smallest container that owns the page. The canvas paints its background.

```tsx
import "@pyahu/css/styles.css";
import { Badge, Card } from "@pyahu/react/server";

export default function Project() {
  return (
    <main data-py-theme="light" className="py-canvas">
      <Card>
        <h1>Atlas</h1>
        <Badge tone="positive">Active</Badge>
      </Card>
    </main>
  );
}
```

In Next.js, use the [server entry](https://github.com/pyahu/design-system/blob/main/packages/react/src/server.tsx) for static layout and tables. Keep controls with event handlers inside a client component. See the [complete directory](https://github.com/pyahu/design-system/blob/main/tests/consumer/app/page.jsx) for URL filters and pagination. The [queue](https://github.com/pyahu/design-system/blob/main/tests/consumer/app/queue.jsx) demonstrates when to add TanStack Query for one independent widget.

## Customize a theme

In [UI Lab](/lab/), open **Appearance**. Try custom colors, compact controls and square corners. Copy the generated CSS or apply a theme in your app.

```tsx
import { createTheme } from "@pyahu/tokens/theme";

const tokens = createTheme("#ee1c27", "neutral");

export function Surface({ children }: { children: React.ReactNode }) {
  return (
    <section
      className="py-canvas"
      data-py-theme="dark"
      data-py-density="compact"
      style={tokens as React.CSSProperties}
    >
      {children}
    </section>
  );
}
```

Use `neutral` for black and white surfaces or `gradient` to tint the background. Set `data-py-theme` to `light` or `dark`. The standalone starter also supports `auto`. Override semantic tokens in your own styles to keep upgrades simple. Keep success, warning and error colors independent of the brand. [Download the design tokens](/pyahu.tokens.json).

## Choose an integration

Load `@pyahu/css/integrations.css` on routes using these controls. For an optional package, install its archive from the same release. For example, run `npm install "$base/pyahu-charts-0.3.1.tgz"` after installing the core.

- [Forms](/lab/#components/form) use `@pyahu/forms` with React Hook Form and Zod. Connect server errors to the field, keep the value and return focus.
- [Search and multiple selection](/lab/#components/combobox) use `@pyahu/react/combobox` with Base UI. Prefer a native Select for short lists.
- [Tables](/lab/#console) use `@pyahu/data` for TanStack Table sorting, filtering and pagination. For long lists, try [virtualization](/lab/#components/virtual) from `@pyahu/data/virtual`.
- [Charts](/lab/#components/charts) use `@pyahu/charts` with Recharts and an equivalent data table.
- [Calendars](/lab/#components/calendar) use `@pyahu/calendar` with React DayPicker. Pass the locale and start of the week.
- [Rich text](/lab/#components/editor) uses `@pyahu/editor` with Tiptap. Keep drafts in the host app.
- [Notifications](/lab/#components/notifications) and [drag and drop](/lab/#components/sortable) are in `@pyahu/react/notifications` and `@pyahu/react/sortable`. Keep undo and move actions available by keyboard.

## Build a portal

[Try the portal](/lab/#portal). Mark an order as shipped, then open notifications. Switch to Harbor Studio and open Billing to see a permission error. In the account menu, change language or simulate an expired session. Restarting clears the sample data.

Use `AppShell` and `Breadcrumbs` from `@pyahu/react/server` for layout. Pass the toolbar and sidebar as slots. Import interactive controls from `@pyahu/react/portal` inside a client component.

```tsx
"use client";
import { Sidebar } from "@pyahu/react/portal";

export function WorkspaceNav({ path }: { path: string }) {
  return (
    <Sidebar
      label="Workspace"
      toggleLabel="Menu"
      current={path}
      items={[
        { label: "Overview", href: "/" },
        { label: "Orders", href: "/orders" },
      ]}
    />
  );
}
```

Share the same links with `AppSwitcher`. The host supplies the active organization, user actions, translations and unread count label. Scope notifications by organization and clear private state when the session ends. Show `PermissionDenied` for missing access and `SessionExpired` when the user needs to sign in again.

The [complete example](https://github.com/pyahu/design-system/blob/main/apps/lab/src/portal.tsx) simulates both states in memory. A real application must check the session and permissions on its server.

## Build a workflow

[Application patterns](/lab/#patterns) includes organization selection, member roles, profile editing and a local activity log. Switch language or simulate a failed save. All data is fictional. A real application must enforce permissions on its server.

Keep labels, error messages, numbers and dates in the host locale. Use `lang` and `dir` on translated sections. Check keyboard focus, a narrow viewport, zoom, contrast and screen reader feedback. Distinguish loading, empty, denied and failed requests with [data states](/lab/#components).

## Extend and upgrade

Compose an existing control before adding another dependency. Use semantic variables for surfaces, text, borders, focus and spacing. Run the example in both themes and verify that changing a local brand leaves sibling containers untouched.

For the 0.1 to 0.2 migration, move the chart, calendar, editor and form imports to the packages above. Move `DataTable`, `DataColumn` and `useDataTable` to `@pyahu/data`, and `VirtualList` to `@pyahu/data/virtual`. Basic `Table` stays in the server entry. See the [catalog](/catalog.json) for exact exports and the [contribution guide](https://github.com/pyahu/design-system/blob/main/CONTRIBUTING.md) for the release checks.
