# 5. Build and test with Vite, TypeScript 7, Oxlint, Vitest and Playwright

Date: 2026-11-09

## Status

Accepted

## Context

The unit tests have to stay fast for the Stop hook, and a break of core's boundary should fail the turn that makes it (ADR 0003). The app runs on iPhone, Android and desktop browsers, but neither phone's browser runs in the dev container, and Playwright doesn't drive Safari itself, "since it relies on patches" ([Playwright, Browsers](https://playwright.dev/docs/browsers#webkit)).

## Decision

We will build, typecheck and lint with the tools of Vite's `react-ts` template ([create-vite 9.3.3](https://github.com/vitejs/vite/blob/cce559ab158cc6b177d0911a0bea73436b48faff/packages/create-vite/template-react-ts/package.json)): Vite, TypeScript 7 and Oxlint.

Vitest runs the unit tests in plain Node, with no DOM emulation, so they start fast.

Core's boundary is enforced twice, since each check catches what the other can't. Core's typecheck has no DOM or Node types, so a global that core doesn't declare fails it. A lint rule bans imports of React and of `src/ui/` in core, which TypeScript alone would resolve without complaint.

Playwright runs the browser tests against the production build: in Chromium for desktop, in WebKit with iPhone emulation for Safari, and in Chromium with a narrow and a wide Android phone for Android Chrome. CI runs the checks and the browser tests on every pull request, so a broken UI blocks a merge even when a session skipped the browser tests.

## Consequences

- Playwright's WebKit "is derived from the latest WebKit main branch sources, often before these updates are incorporated into Apple Safari" ([Playwright, Browsers](https://playwright.dev/docs/browsers#webkit)). It catches differences in the engine, but it can pass a feature that a phone's older Safari lacks.
- WebKit misses what only an iPhone shows, such as the installed app, the on-screen keyboard, safe areas and device speed.
- No real Android browser runs in the checks.
- The dev container's image holds the browsers for one Playwright version, so a Playwright update needs the owner to rebuild it.
- Each browser project runs the whole suite again, which adds to its time.
