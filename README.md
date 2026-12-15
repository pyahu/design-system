# Pyahu Design System

Private workspace for web applications. [UI Lab](apps/lab/src) uses the same components in a project manager and an interactive component gallery. Projects and preferences stay in your browser's local storage. Use sample data only.

## Run UI Lab

Use Node.js 24 or newer and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Try creating a project, then open **Components** to test labels, button variants and keyboard interaction. **Appearance** applies to both views.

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

## Customize a theme

Set attributes on the same element. Use the smallest scope that covers all affected controls.

| Attribute                  | Values                        |
| -------------------------- | ----------------------------- |
| `data-py-theme` (required) | `light`, `dark`               |
| `data-py-accent`           | `blue` (default), `teal`      |
| `data-py-radius`           | `rounded` (default), `square` |

For a custom palette, override `--py-action`, `--py-on-action` and `--py-highlight` after the shared CSS. Check text contrast and keyboard focus in both themes. Fonts and logos belong to the app. The shared packages make no network requests.

## Verify changes

```sh
npx playwright install chromium
npm run verify
```

Verification runs lint, type checks, formatting checks, a production build and Chromium tests with axe. Use `npm run format` to apply formatting.

## Refresh Pyahu brand assets

The checked-in assets are sufficient for development and CI. Maintainers with a local copy of the brand folder can run `npm run sync:brand -- /path/to/brand` to refresh the generated palette, spacing, typography, logos and font licenses. Review the diff and run verification before committing.
