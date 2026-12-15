# Pyahu Design System

Private workspace for web applications. [UI Lab](apps/lab/src) uses the same components in a project manager, an operations console and an interactive gallery. Projects and preferences stay in your browser's local storage. Use sample data only.

## Run UI Lab

Use Node.js 24 or newer and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Open **Projects** to create and edit a record. In **Console**, choose an environment, filter the table and open a row’s details. Use **Components** to explore states, controls and keyboard interactions.

## Use the components

Each package is local to this workspace. Import the shared styles once at the app entry point. Set the theme on the root element or on a container around your controls.

```tsx
import "@pyahu/css/styles.css";
import { Button, TextField } from "@pyahu/react";

export function ProjectSearch() {
  return (
    <form data-py-theme="light" role="search">
      <TextField name="q" label="Project name" />
      <Button type="submit">Search</Button>
    </form>
  );
}
```

- [Tokens](packages/tokens/tokens.css) define CSS variables for light and dark themes. Use `@pyahu/tokens/tokens.css` directly for custom controls.
- [CSS](packages/css/styles.css) includes the tokens and provides framework-independent classes such as `py-button py-button--primary`.
- [React](packages/react/src/index.tsx) adds typed controls for React 19. Mount `Dialog` while open, unmount it on dismissal and include a visible close or cancel button.

## How we build components

Pyahu owns the design tokens, themes, visual states, labels, accessible markup and integration tests. Start with semantic HTML for standard controls. For complex interactions, adapt a maintained community implementation and keep its behavior in the dependency. Keep product data, permissions and business rules in the consuming app.

| Behavior                                        | Implementation                                                                     | Pyahu integration                                                                                    |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Sorting, filtering and pagination               | [TanStack Table](https://tanstack.com/table/latest/docs/guide/features)            | [DataTable and useDataTable](packages/react/src/table.tsx)                                           |
| Focus, keyboard navigation and floating content | [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction) | [Tabs](packages/react/src/tabs.tsx), [menus, popovers and tooltips](packages/react/src/overlays.tsx) |
| Command search, ranking and selection           | [cmdk](https://github.com/dip/cmdk)                                                | [CommandDialog](packages/react/src/overlays.tsx)                                                     |
| Form fields, disclosure and modal dialogs       | Browser controls                                                                   | [Controls](packages/react/src/controls.tsx), [forms](packages/react/src/forms.tsx)                   |

Before adding a dependency, check maintenance, licensing, keyboard access, theme isolation, supported React versions and the production bundle. Reuse an existing dependency when it meets the requirements. Verify behavior in the lab and keep optional code out of unrelated screens.

### Which table should I use?

Use `Table` for static rows. Use `DataTable` with `useDataTable` for interactive data. Pass stable data, a unique row ID and TanStack column definitions. The hook registers filtering, sorting and pagination. The app supplies column content, accessible labels and optional controls. See the [Console directory](apps/lab/src/console.tsx) for a working example with numeric sorting, search, pagination and row details.

## Component guide

| Task                             | Components                                                                       | Working example                                     |
| -------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| Organize an application          | AppShell, Navigation, Breadcrumbs, PageHeader, Avatar, Card, Separator           | [Console layout](apps/lab/src/console.tsx)          |
| Collect input                    | Button, TextField, TextArea, Select, Checkbox, RadioGroup, Switch                | [Form controls](apps/lab/src/components.tsx)        |
| Browse records                   | Table, DataTable, Pagination, KeyValueList, Tabs, Progress, CopyButton           | [Directory and details](apps/lab/src/console.tsx)   |
| Explain a state                  | Badge, DataState, Skeleton, InlineNotice                                         | [Status examples](apps/lab/src/components.tsx)      |
| Present an action or explanation | Dialog, ConfirmDialog, DropdownMenu, Popover, Tooltip, Disclosure, CommandDialog | [Interactive examples](apps/lab/src/components.tsx) |

Use status labels alongside color. Keep errors, missing permissions and empty results distinct. For dense tables, keep the record name, state and detail action visible on narrow screens. Put any hidden values in the detail view. Provide explicit labels for icon buttons and translate labels in the consuming app.

## Optional integrations

Open **Components** in UI Lab and choose an example. Each link below opens the working source. Import the shared styles once and load `@pyahu/css/integrations.css` on views that use these components. Import React modules by subpath to keep unrelated features out of the initial bundle. All dependencies install with the workspace.

| Import path                  | Community library                                                           | Example and usage                                                                                                                                                                  |
| ---------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@pyahu/react/charts`        | [Recharts](https://recharts.github.io/)                                     | [TrendChart](apps/lab/src/examples/charts.tsx) renders a line or bar series and a table from the same points. Supply a chart name, axis labels and an empty message.               |
| `@pyahu/react/calendar`      | [React DayPicker](https://daypicker.dev/)                                   | [Calendar](apps/lab/src/examples/calendar.tsx) accepts DayPicker props, including locale, disabled dates and single, multiple or range selection.                                  |
| `@pyahu/react/form`          | [React Hook Form](https://react-hook-form.com/) and [Zod](https://zod.dev/) | [useZodForm](apps/lab/src/project-editor.tsx) infers input and parsed values from your schema. Register native fields and pass each error message to its field.                    |
| `@pyahu/react/virtual`       | [TanStack Virtual](https://tanstack.com/virtual/latest)                     | [VirtualList](apps/lab/src/examples/virtual.tsx) measures visible rows. Provide stable keys and an estimated row height. Use the ref to jump to a zero-based index.                |
| `@pyahu/react/notifications` | [Sonner](https://sonner.emilkowal.ski/)                                     | Mount one [Toaster](apps/lab/src/examples/notifications.tsx) in the themed app. Call `toast` with a message and optional action. Keep essential actions available after dismissal. |
| `@pyahu/react/sortable`      | [dnd kit](https://dndkit.com/)                                              | [SortableList](apps/lab/src/examples/sortable.tsx) reorders one controlled array by stable ID. Provide accessible names for the drag handle and move buttons.                      |
| `@pyahu/react/editor`        | [Tiptap](https://tiptap.dev/)                                               | [RichTextEditor](apps/lab/src/examples/editor.tsx) takes an initial JSON document and emits updated JSON. Store it in the host app if drafts should survive navigation.            |

## Customize a theme

Set attributes on the same element. Use the smallest scope that covers all affected controls.

| Attribute                  | Values                          |
| -------------------------- | ------------------------------- |
| `data-py-theme` (required) | `light`, `dark`                 |
| `data-py-accent`           | `blue` (default), `teal`        |
| `data-py-radius`           | `rounded` (default), `square`   |
| `data-py-density`          | `standard` (default), `compact` |

### Use your own brand color

In **Appearance**, choose **Red** for a black canvas in dark mode and a white canvas in light mode. To use another color, select **Custom** and enter a six-digit hex value. **Background** lets you pair any accent with **Black & white** or a **Brand gradient** tinted by the accent. The previews show both modes. **Apply** saves your choices locally. Escape discards the preview.

Use **Copy CSS** to export the palette and background. Load the result after the shared CSS and put `class="my-app" data-py-theme="dark"` on your container. Set radius and density separately with the attributes above.

### Set a theme at runtime

Use `createTheme(color, background)` with `"neutral"` for black and white or `"gradient"` for tinted surfaces. Apply the `py-canvas` class to paint the page.

```js
import { createTheme } from "@pyahu/tokens/theme";

const root = document.querySelector(".my-app");
root.classList.add("py-canvas");
for (const [key, value] of Object.entries(createTheme("#6c2dd4", "neutral"))) {
  root.style.setProperty(key, value);
}
```

Use `createAccent(color)` when the host already defines its own surfaces. Both helpers preserve the primary fill and calculate contrasting text, focus and indicator colors. Status colors remain independent. Check contrast and focus again if you change the background or panel tokens. Fonts and logos belong to the application.

## Adopt in an existing app

Start with one read-only view. Keep the existing router, identity, permissions and data fetching in the host app. Scope the theme to the view, map the host’s existing variables to semantic tokens, then replace individual controls. Test empty, loading, failure and restricted states before migrating a second view.

React components use React 19 and a client entry point. Framework-independent CSS can also be used with older React versions. The examples target modern browsers with native dialog and CSS light-dark support. The packages are private workspaces. External installation and production migration are separate steps.

## Verify changes

```sh
npx playwright install chromium
npm run verify
```

Verification runs lint, type checks, formatting checks, a production build and Chromium tests with axe. Use `npm run format` to apply formatting.

## Refresh Pyahu brand assets

The checked-in assets are sufficient for development and CI. Maintainers with a local copy of the brand folder can run `npm run sync:brand -- /path/to/brand` to refresh the generated palette, spacing, typography, logos and font licenses. Review the diff and run verification before committing.

## Share a private build

### Next.js App Router

Import `Card`, `Badge`, `Table` and layout components from `@pyahu/react/server` in Server Components. They render HTML without a client boundary. Use `@pyahu/react` for interactive controls. The [directory](tests/consumer/app/page.jsx) keeps search and pagination on the server.

The [queue](tests/consumer/app/queue.jsx) is a separate example of a read that users refresh without navigating. Only that widget mounts a TanStack Query client. It preserves the last good count after a failed refresh. Install `@tanstack/react-query` in the consuming app if you need that behavior.

Run `npm run verify` on Node 24 or newer. The consumer test packs the three workspaces, installs them outside the repository and checks every export with TypeScript and Vite. Its [Next.js directory](tests/consumer/app/page.jsx) demonstrates server pagination, search, details and an independent theme. It uses synthetic data. Port 4198 must be free during this test.

To try the same build locally, run `npm pack -w @pyahu/tokens -w @pyahu/css -w @pyahu/react` and install the three archives together in a React 19 app. Keep the packages private. Treat the exported paths, documented props, classes and semantic tokens as the compatibility surface. During 0.x, announce breaking changes in a minor release with a migration example. Use patch versions for compatible fixes. Test an upgrade in a second application before marking a component stable.

## Explore and extend

Search **Components** by task or library. Expand **Usage and API** for declarations. **Code and API** on each integration loads its running TSX example and declarations on demand. Rebuild the React workspace after changing props to refresh the declarations.

- Use the native Select for a short list. For search and multiple values use [Combobox](packages/react/src/combobox.tsx) from `@pyahu/react/combobox`, powered by [Base UI](https://base-ui.com/react/components/combobox). [Filter an export](apps/lab/src/examples/combobox.tsx) also shows translated labels, right-to-left input, a native file field and review before submission. The application owns the upload and its validation.
- Pass `pendingLabel` to Button while a request runs and guard submission in the form. [Preview an invitation](apps/lab/src/examples/form.tsx) keeps values after a simulated server rejection.
- Supply stable tab IDs and control `value` with `onValueChange` for deep links. Set `keepMounted={false}` for panels that should reset on exit.
- `npm run export:tokens` writes DTCG primitives to `packages/tokens/dist/pyahu.tokens.json`. Import the JSON in compatible design tools. CSS and the theme helper own context-dependent values.
- `npm run export:starter` generates `dist/pyahu.css` for the public Initializer. The first line records the SHA-256 of the remaining bytes. Copy the file to the Initializer’s `templates/nextjs/frontends/web/src/app/` directory, run `npm run export:starter -- --check` with both repositories side by side, then run the generator tests and check a fresh archive. Only the standalone starter CSS belongs in the template.

CI also exercises WebKit and selected Firefox flows. Clipboard integration runs natively on Chromium. Other engines use a test clipboard. Review the [visual reference](tests/visual/controls.png) before updating it. Check keyboard navigation, zoom and screen reader feedback with real users before adoption.
