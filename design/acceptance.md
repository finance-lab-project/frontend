# Budget design acceptance

The [March decision](https://github.com/finance-lab-project/finance-lab/issues/208) governs the signed-in category card and its synthetic preview. Each row displays plan, spending, monthly remainder, incoming carryover and emphasized availability. A missing balance has an explanation in the card. An explicit zero remains visible. Native language buttons keep their visible abbreviation in the accessible name.

## Repeat the checks

Run `npm ci && npm test && npm run build` on Node 24 with Chrome. `CHROME_BIN` selects the installed executable. The browser checks render the actual React monthly screen with fixture-backed HTTP responses, exercise error recovery, switch languages, test visible keyboard focus and run axe WCAG A/AA rules. The root product build exercises the separate authenticated backend and owner-isolation checks.

The repository stores the four accepted images in [tests/visual](../tests/visual). They cover English and Russian at 390×844 and 1440×900, with the matching browser locale and light color scheme. CI saves actual images; changing the fixture, labels, density, fonts or layout can require a new design review. Audit the visual difference before replacing any baseline. Keep a deliberate mismatch test passing so normal checks cannot silently overwrite the expected images. The comparator tests both global changes and localized differences in 64-pixel tiles, allowing small antialiasing variation.

The automated checks cover this Budget slice and these two viewport sizes. Keyboard and touch-target checks, document reading order and visible focus require review alongside automated axe findings. Follow the [design record](https://github.com/finance-lab-project/frontend/issues/23) for the accepted source revision and preview.

## Shared navigation proposal

Run `npm run storybook` and open [Shell → Navigation](../stories/Navigation.stories.tsx) for [product #63](https://github.com/finance-lab-project/product/issues/63). Choose Russian or English at 1440×900 or 390×844. **Keyboard Focus** starts with Budget active and focus on Investments. The stories reuse the [March card](https://github.com/finance-lab-project/finance-lab/issues/208), `AppShell` and its `LanguageSelector`.

```mermaid
flowchart TD
  M["Desktop or phone · RU<br/>Budget active · March 2027"] -->|Choose History| H["Budget · February 2027 history"]
  H -->|Shift+Tab to Investments| K["Focus on Investments<br/>Budget and History still active"]
  K -->|Enter or tap| I["Investments active · RU<br/>Budget remembers History"]
  I -->|Choose FIRE| F["FIRE active · RU"]
  F -->|Select EN| E["FIRE active · EN"]
  E -->|Choose Budget| R["Budget active · EN<br/>February 2027 history"]
```

- Follow [#85](https://github.com/finance-lab-project/finance-lab/issues/85) for equally prominent peer links and [existing destinations](https://github.com/finance-lab-project/backend/blob/9109913c1fe8207b4dfb259c847e722b4d3d7775/src/test/java/org/financelab/budget/MarchBudgetTest.java#L994). Only Budget shows Month, Year summary, Budget settings and History. Its link remembers the last section and period. Changing language keeps the current page.
- Tab through RU, EN, Budget, Investments, FIRE and then the Budget links in reading order. An outline follows focus. Enter or a tap changes location. Budget uses `aria-current="location"` and the current page uses `aria-current="page"`. The active module is filled and the current Budget link is underlined.
- Keep targets at least 44×44 CSS pixels. On a phone the four Budget links form two rows. “Ввод истории за прошлые месяцы” wraps in full without horizontal scrolling.

The story previews each destination locally. [Product #243](https://github.com/finance-lab-project/product/issues/243) covers real page loads, deep links and reloads in the packaged app. After the package checks above, run `npm run build:examples && npm run build:storybook && node scripts/publish-gallery.mjs && node tests/gallery-build.mjs`. Inspect the synthetic captures in `artifacts/navigation/` alongside the keyboard, touch and axe results. The gallery build writes local files only.

## Packaged navigation

[Product #243](https://github.com/finance-lab-project/product/issues/243) uses the [accepted #63 flow](https://github.com/finance-lab-project/frontend/blob/7c324df8ceab45449f008200730c85ac51d4985e/design/acceptance.md#shared-navigation-proposal). The story and both application entry points render the same [navigation](../src/design/Navigation.tsx). The [monthly test](../tests/navigation.test.mjs) checks the selected period, the server's completed month and the language form. Review the four full-page baselines above for the added navigation and unchanged income and grocery content.

In the integrated product checkout, run `scripts/build` and `BUDGET_EVIDENCE_DIR=build/screens scripts/verify-budget`. Inspect the focus and return captures at both sizes. Also open a completed month directly and reload. Follow the links and use Back and Forward. The same React header stays mounted while the selected content changes. Check a form with unsaved edits before leaving. The packaged HTML contains no sidebar, even before JavaScript loads. A standalone backend without the frontend build uses simple links above its forms. A direct visit to FIRE uses its observation month, while a visit from Budget carries the last Budget route in the URL fragment.
