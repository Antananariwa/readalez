# 5. Build and test with Vite, TypeScript 7, Oxlint, Vitest and Playwright

Date: 2026-11-09
Status: Accepted

## Context

- The unit tests have to stay fast for the Stop hook (ADR 0003).
- Core's boundary (ADR 0003) should fail the turn that breaks it, not wait for review.
- The app runs on iPhone, Android and desktop browsers ([SPEC.md, Devices and browsers](../../SPEC.md#devices-and-browsers)). Neither phone's browser runs in the dev container ([known issue](../known-issues.md#android-is-checked-only-by-emulation) for Android). Playwright doesn't drive Safari itself, "since it relies on patches" ([Playwright, Browsers](https://playwright.dev/docs/browsers#webkit)).

## Decision

- **Build, typecheck and lint:** the tools of Vite's `react-ts` template ([create-vite 9.3.3](https://github.com/vitejs/vite/blob/cce559ab158cc6b177d0911a0bea73436b48faff/packages/create-vite/template-react-ts/package.json)): Vite, TypeScript 7 and Oxlint.
- **Unit tests:** Vitest runs them in plain Node, with no DOM emulation, so they start fast.
- **Core's boundary, enforced in two layers, since each catches what the other can't:**
  - `tsconfig.core.json` has no DOM library and `types: []`, so a global that `src/core/webApis.d.ts` doesn't declare fails the typecheck.
  - `.oxlintrc.json` bans imports of React and of `ui/` in `src/core/**`, which TypeScript alone would resolve without complaint.
- **Browser tests:** Playwright runs `e2e/` against the production build, in four projects:
  - Chromium with the Desktop Chrome preset;
  - WebKit with the iPhone 16 preset, for iPhone Safari;
  - Chromium with two Android phone presets, a narrow one and a wide one, for Android Chrome.
- **CI** runs `npm run check` and `npm run e2e` on every PR. So a broken UI blocks a merge even when a session skipped the browser tests.

## Consequences

- Playwright's WebKit "is derived from the latest WebKit main branch sources, often before these updates are incorporated into Apple Safari" ([Playwright, Browsers](https://playwright.dev/docs/browsers#webkit)). So it catches differences in the engine. It can also pass a feature that the phone's older Safari lacks.
- WebKit misses what only an iPhone shows, such as the installed app, the on-screen keyboard, safe areas and device speed.
- No real Android browser runs in these checks ([known issue](../known-issues.md#android-is-checked-only-by-emulation)).
- The dev container's image holds the browsers, so a Playwright bump needs the owner to rebuild it (`tests/tooling/playwright-version.test.ts`).
- Each Playwright project runs the suite again, so each one adds to the time `npm run e2e` takes.
