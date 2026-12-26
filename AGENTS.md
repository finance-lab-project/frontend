# Finance Lab frontend contributors

Read the [shared Finance Lab instructions](.github/copilot-instructions.md) together with this file. The shared profiles and skills in this checkout are pinned in [the governance revision](.github/finance-lab-agents.rev).

React, TypeScript, the component gallery, Material 3 tokens, translations and frontend tests belong at the repository root.

Use the [product backlog](https://github.com/finance-lab-project/product#product-backlog) for public work. Anton selects the issue. Open one draft PR in each affected repository against `main` with `Refs finance-lab-project/product#N`. Keep one handoff in that issue, including review, checks and merged revisions. Keep it open until all components and required product pins are accepted. Anton marks drafts ready and merges after passing CI and independent Codex or Copilot review on the current head.

For the first foundations handoff, use the [accepted category card and desktop/phone references](https://github.com/finance-lab-project/finance-lab/issues/208) and the [pinned synthetic grocery example](fixtures/groceries-2027-03.json). Preserve the distinction between missing incoming carryover and an explicit zero. Product acceptance requires the locked package tests and build, the specified RU/EN viewport evidence and the exact reviewed SHA. The protected job is `Build and tests / verify`.
