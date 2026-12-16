# Contributing

Run the [local setup](README.md#try-it-locally). Keep application data, routing and authorization outside the components. Use the existing primitives and semantic tokens. Include a working example for a new public control.

## Verification

Run `npx playwright install chromium` once, then `npm run verify`. This checks formatting, lint, types, the production build, keyboard interactions, axe, visual references and a separate Next.js consumer installed from the archives. The browser tests use ports 4173 and 4198. CI also checks WebKit and selected Firefox flows.

Inspect changed screenshots before accepting a new reference. Exercise both themes and check keyboard navigation, 200% zoom, translated labels and a screen reader. Never use real account data in a fixture.

## Documentation and releases

Edit [the guide](docs/guide.md) for usage and the sample in `apps/lab/src` for behavior. The site builds its catalog and llms.txt from package exports. Run `npm run build` after changing an entry point. Keep the migration notes in [the changelog](CHANGELOG.md).

Packages share a version. During 0.x, use a minor release for breaking changes and document the new imports. Use a patch for compatible fixes. Set the version on all packages and matching workspace dependencies, refresh the lockfile, check a clean installation and run `npm run pack:release`. Attach the archives and SHA-256 manifest in `dist/packages/<version>` to the corresponding GitHub release. The private flag prevents accidental npm registry publication.

The checked-in assets are sufficient for local builds. Maintainers can regenerate brand tokens and licensed assets with `npm run sync:brand -- /path/to/brand`. To refresh the Initializer, export with `npm run export:starter`, copy `dist/pyahu.css` to its `templates/nextjs/frontends/web/src/app/` directory and run `npm run export:starter -- --check` with both repositories side by side. Verify the generated project and its embedded checksum.
