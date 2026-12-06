# Finance Lab frontend

The monthly income view reads the signed-in owner's Budget API. Switch between Russian and English, choose a month, and open the existing month editor to save changes. The product checkout packages the compiled client under `/budget-app/index.html` in the Spring application.

Use Node 24, then run `npm ci`, `npm test` and `npm run build`. The typed client lives in `src/budget.ts`. The existing March groceries fixture belongs to the category-card design and is independent of the income flow.

## Shared Budget components

Run `npm ci`, `npm test` and `npm run build` with Node 24 and Chrome. Set `CHROME_BIN` if Chrome lives outside its default installation. For a frontend-only demo, run `npm run dev` and open `/budget-app/foundations.html` on the displayed host. The signed-in income screen uses the same language selector and money component as the grocery example.

DTCG tokens in [design/tokens.json](design/tokens.json) generate CSS custom properties and TypeScript values on each build. The accepted March grocery fixture supplies both the unknown and recorded-zero carryover cases. CI captures English and Russian desktop and mobile layouts as the `budget-foundations` artifact.
