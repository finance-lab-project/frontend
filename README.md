# Finance Lab frontend

The monthly income view reads the signed-in owner's Budget API. Switch between Russian and English, choose a month, and open the existing month editor to save changes. The product checkout packages the compiled client under `/budget-app/index.html` in the Spring application.

Use Node 24, then run `npm ci`, `npm test` and `npm run build`. The typed client lives in `src/budget.ts`. The existing March groceries fixture belongs to the category-card design and is independent of the income flow.
