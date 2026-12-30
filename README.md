# Finance Lab frontend

The monthly income view reads the signed-in owner's Budget API. Switch between Russian and English, choose a month, and open the existing month editor to save changes. The product checkout packages the compiled client under `/budget-app/index.html` in the Spring application.

Use Node 24, then run `npm ci`, `npm test` and `npm run build`. The typed client lives in `src/budget.ts`. The existing March groceries fixture belongs to the category-card design and is independent of the income flow.

## Contributing

Search [product issues](https://github.com/finance-lab-project/product/issues) before [opening a request](https://github.com/finance-lab-project/product/issues/new?template=work.yml&labels=component%3Afrontend). Describe one outcome and list all affected components. Use the [private reporting form](https://github.com/finance-lab-project/product/security/advisories/new) for sensitive reports.

Open a draft PR against `main` with `Refs finance-lab-project/product#N` and your verification results. Keep that issue open until the full outcome is accepted. See the [product review and merge rules](https://github.com/finance-lab-project/product#product-backlog).

## Shared Budget components

Run `npm ci`, `npm test` and `npm run build` with Node 24 and Chrome. Set `CHROME_BIN` if Chrome lives outside its default installation. For a frontend-only demo, run `npm run dev` and open `/budget-app/foundations.html` on the displayed host. The signed-in income screen uses the same language selector and money component as the grocery example.

DTCG tokens in [design/tokens.json](design/tokens.json) generate CSS custom properties and TypeScript values on each build. The accepted March grocery fixture supplies both the unknown and recorded-zero carryover cases. CI captures English and Russian desktop and mobile layouts as the `budget-foundations` artifact.

## Category gallery and API

`npm run storybook` opens the reusable Budget stories on port 6006. Use `npm run dev:mock` for the read-only March fixture. To develop against the real backend, set `BUDGET_API_ORIGIN` to its URL before starting `npm run dev`. For shared navigation, use a backend packaged with the `navigation-assets.html` template. Sign in at `/login` on the Vite origin and open `/budget-app/index.html`. Vite serves the monthly app and proxies the session, server screens, edits and form assets to the backend.

The [public design index](https://finance-lab-project.github.io/frontend/) links the accepted decision, exact source revision, gallery and actual product releases. `npm run build:storybook` and `npm run build:examples` generate separate public-ready previews. The production JAR receives only `dist/`.

The signed-in category screen uses [the Budget API contract](https://github.com/finance-lab-project/backend/blob/cd6dbb9727436c74d354fc1510be54169bb921df/contracts/openapi/budget-categories.yml). The API supplies each amount as a decimal string or null. The frontend preserves the owner-defined category name and renders unknown values in Russian and English. The [approved visual decision](https://github.com/finance-lab-project/finance-lab/issues/208) and [original preview](https://github.com/finance-lab-project/finance-lab/pull/231) document the baseline.

[Browser and visual acceptance](design/acceptance.md) describes the baselines and how to review intentional changes.

## Workspace preference prototype

The [public Settings prototype](https://finance-lab-project.github.io/frontend/preview/settings.html) demonstrates reusable shell, summary card, table, form group, status and workspace controls in both languages. The [UX handbook](https://finance-lab-project.github.io/docs/design/) records design principles. Edit [design/tokens.json](design/tokens.json) for semantic colors, text, density, motion, icon and touch sizes. [The preference schema](src/design/preferences.ts) supports these optional panels and defaults to comfortable spacing. Compact keeps 44-pixel control targets. Required financial context is always visible. This synthetic profile uses versioned browser-local storage. Production account preferences and cross-device synchronization require an account API.
