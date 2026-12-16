# Pyahu Design System

React 19 components, CSS and design tokens for web applications. Start with a card and a form, or explore complete screens for project management, access control and reporting. Use your own brand colors, typography and theme.

[Documentation](https://design.pyahu.io/docs/) · [Live components](https://design.pyahu.io/lab/#components) · [Reference portal](https://design.pyahu.io/lab/#portal) · [Application patterns](https://design.pyahu.io/lab/#patterns) · [Releases](https://github.com/pyahu/design-system/releases)

## Try it locally

Use Node.js 24 or newer and npm.

```sh
git clone https://github.com/pyahu/design-system.git
cd design-system
npm ci
npm run dev
```

Open the URL Vite prints. In **UI Lab**, choose **Appearance** to preview themes and copy the CSS. Projects and preferences stay in your browser. Use sample data only.

## Use it in your app

Follow the [installation guide](https://design.pyahu.io/docs/#install-the-packages) for versioned package archives, the Next.js server entry and optional integrations. For a small HTML page, [download the standalone CSS](https://design.pyahu.io/pyahu.css).

| Goal                                        | Start here                                                                                          |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Apply a brand without changing the controls | [Theme tokens](https://design.pyahu.io/docs/#customize-a-theme)                                     |
| Search, sort and inspect rows               | [Directory demo](https://design.pyahu.io/lab/#console)                                              |
| Connect a Next.js page to Spring Boot       | [Pyahu Next.js guide](https://guides.pyahu.io/guides/nextjs/)                                       |
| Choose a package or inspect its types       | [Component catalog](https://design.pyahu.io/catalog.json)                                           |
| Work with a coding agent                    | [Agent skill](skills/pyahu-design-system/SKILL.md) and [llms.txt](https://design.pyahu.io/llms.txt) |

The system builds on Base UI, Radix, TanStack, React Hook Form, Zod, React DayPicker, Recharts, Sonner, dnd-kit and Tiptap. The [integration guide](https://design.pyahu.io/docs/#choose-an-integration) maps each library to its package and example.

## Contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the development checks and [CHANGELOG.md](CHANGELOG.md) for upgrade notes. Report sensitive issues using [SECURITY.md](SECURITY.md).

## License

Code is available under the [MIT license](LICENSE). The Pyahu name, marks and logos are excluded. Replace them when branding your own product. Space Grotesk and IBM Plex Mono retain their [SIL Open Font Licenses](apps/lab/public/fonts). Third-party libraries retain their own licenses.
