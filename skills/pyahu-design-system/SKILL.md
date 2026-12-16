---
name: pyahu-design-system
description: Build, theme or review React and Next.js screens that use Pyahu components. Use when a project imports @pyahu packages, includes the standalone Pyahu starter stylesheet, or explicitly requests the Pyahu Design System.
---

# Pyahu Design System

Identify the host stack from its package manifest, styles and route layout. Keep the existing router, language, authentication and service contracts.

## Choose a component

- In this repository, run `npm run build` and read `apps/lab/public/catalog.json` for current exports, source files and demos. In other projects, use the [catalog](https://design.pyahu.io/catalog.json) and check the installed version before using a new export.
- Open the [UI Lab](https://design.pyahu.io/lab/#components) or read the matching file under `apps/lab/src/examples`. Prefer the smallest package that covers the task. For examples with multiple controls, start with the [patterns](https://design.pyahu.io/lab/#patterns).
- For [portal navigation](https://design.pyahu.io/docs/#build-a-portal), use `AppShell` and `Breadcrumbs` with `@pyahu/react/portal`. Scope the data to the active organization. The host manages authentication and authorization.
- For Initializer apps using only `src/app/pyahu.css`, keep the exported file intact. Use its existing CSS classes and override semantic variables in the app. Add React packages only for features that need them.
- Use `@pyahu/react/server` for static cards, tables and navigation in Next.js. Keep client boundaries around interactive controls. Use the URL for shareable filters and sortable columns. Keep data fetching and credentials outside the design system.

## Extend and verify

- Scope `data-py-theme` and `py-canvas` to the intended surface. Use the theme helper for color and contrast. Leave status colors independent. Keep text, dates, number formats and direction in the app.
- Pass accessible labels, hint and error messages to controls. Preserve entered values on failure and focus the first invalid field. Make empty results, restricted access and network failures distinguishable.
- Check keyboard navigation, narrow layouts and both themes. When working on the library, run `npm run verify` and confirm that the packed consumer still builds. In a consuming app, run that project's checks.
