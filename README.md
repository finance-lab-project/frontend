# Finance Lab frontend

The monthly income view reads the signed-in owner's Budget API. Switch between Russian and English, choose a month, and open the existing month editor to save changes. The product checkout packages the compiled client under `/budget-app/index.html` in the Spring application.

Use Node 24, then run `npm ci`, `npm test` and `npm run build`. The typed client lives in `src/budget.ts`. The existing March groceries fixture belongs to the category-card design and is independent of the income flow.

## Shared Budget components

Run `npm ci`, `npm test` and `npm run build` with Node 24 and Chrome. Set `CHROME_BIN` if Chrome lives outside its default installation. For a frontend-only demo, run `npm run dev` and open `/budget-app/foundations.html` on the displayed host. The signed-in income screen uses the same language selector and money component as the grocery example.

DTCG tokens in [design/tokens.json](design/tokens.json) generate CSS custom properties and TypeScript values on each build. The accepted March grocery fixture supplies both the unknown and recorded-zero carryover cases. CI captures English and Russian desktop and mobile layouts as the `budget-foundations` artifact.

## Category gallery and API

`npm run storybook` opens the reusable Budget stories on port 6006. Use `npm run dev:mock` for a frontend-only March grocery preview, or `npm run dev` with a same-origin Budget API for the signed-in product. `npm run build:storybook` and `npm run build:examples` generate separate public-ready previews. The production JAR receives only `dist/`.

The signed-in category screen uses [the Budget API contract](https://github.com/finance-lab-project/backend/blob/8717ec4df780b72b5942d8cb92feb5dfe19a6d78/contracts/openapi/budget-categories.yml). The API supplies each amount as a decimal string or null. The frontend preserves the owner-defined category name and renders unknown values in Russian and English. The [approved visual decision](https://github.com/finance-lab-project/finance-lab/issues/208) and [original preview](https://github.com/finance-lab-project/finance-lab/pull/231) document the baseline.
