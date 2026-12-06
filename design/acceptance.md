# Budget design acceptance

The [March decision](https://github.com/finance-lab-project/finance-lab/issues/208) governs the signed-in category card and its synthetic preview. Each row displays plan, spending, monthly remainder, incoming carryover and emphasized availability. A missing balance has an explanation in the card. An explicit zero remains visible. Native language buttons keep their visible abbreviation in the accessible name.

## Repeat the checks

Run `npm ci && npm test && npm run build` on Node 24 with Chrome. `CHROME_BIN` selects the installed executable. The browser checks render the actual React monthly screen with fixture-backed HTTP responses, exercise error recovery, switch languages, test visible keyboard focus and run axe WCAG A/AA rules. The root product build exercises the separate authenticated backend and owner-isolation checks.

The repository stores the four accepted images in [tests/visual](../tests/visual). They cover English and Russian at 390×844 and 1440×900, with the matching browser locale and light color scheme. CI saves actual images; changing the fixture, labels, density, fonts or layout can require a new design review. Audit the visual difference before replacing any baseline. Keep a deliberate mismatch test passing so normal checks cannot silently overwrite the expected images. The comparator tests both global changes and localized differences in 64-pixel tiles, allowing small antialiasing variation.

The automated checks cover this Budget slice and these two viewport sizes. Keyboard and touch-target checks, document reading order and visible focus require review alongside automated axe findings. Follow the [design record](https://github.com/finance-lab-project/frontend/issues/23) for the accepted source revision and preview.
