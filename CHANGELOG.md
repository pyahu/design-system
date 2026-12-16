# Changelog

## 0.3.1

- Use compiled JavaScript in development and production. This fixes loading components in Next.js with Turbopack. Only the local lab opts into TypeScript sources.

## 0.3.0

- Add [portal controls](https://design.pyahu.io/docs/#build-a-portal) in `@pyahu/react/portal` for responsive navigation, app and organization selection, user actions, notifications and access states.
- Add an optional toolbar to `AppShell` and an expired state to `DataState`. Update the CSS, tokens and React packages together.
- Try the [reference portal](https://design.pyahu.io/lab/#portal) in English or Portuguese.

## 0.2.0

- Separate optional chart, calendar, forms, data and editor packages. Follow the [migration guide](https://design.pyahu.io/docs/#extend-and-upgrade) before upgrading from 0.1.
- Add a searchable component gallery, application patterns, an export catalog, live theme preview and agent skill.
- Connect combobox hints, pending state, validation and focus to the input.

## 0.1.0

Initial workspace with shared tokens, CSS, React components and an application lab.
