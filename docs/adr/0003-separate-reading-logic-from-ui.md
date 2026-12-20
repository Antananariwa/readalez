# 3. Keep reading logic separate from the UI

Date: 2026-11-07

## Status

Accepted

## Context

The reading logic is the heart of the app: splitting text into words, the focus letter, timing, and parsing imported texts. Claude Code's Stop hook runs the unit tests at the end of every turn, so they have to finish in seconds, which browser tests can't.

## Decision

We will keep reading logic in `src/core/`, as plain TypeScript with unit tests that run in Node. `src/ui/` renders it with React and holds no reading logic.

Core imports nothing from `src/ui/` and uses no DOM, React or Node APIs. It may use a web API only if the API is in WinterTC's [Minimum Common Web API](https://github.com/WinterTC55/proposal-minimum-common-api/blob/008b840d4eb624c5ab466b069a79cbea67d57c90/index.bs), a list of web APIs for runtimes outside browsers, and every target browser has it. So core runs the same in the unit tests and in every target browser.

We rejected logic inside the React components because a UI rework would break it, and its tests would need a DOM, which the unit tests leave out so they start fast (ADR 0005).

We rejected allowing no web APIs at all because core would then carry its own code for what the platform does natively, such as inflating DEFLATE (ADR 0009).

## Consequences

- Unit tests check the reading rules exactly and quickly: a sentence and a speed go in, durations come out, with no clocks or rendering.
- A UI rework can't break the logic. Playwright tests the UI in the browser instead (ADR 0005).
- Reading logic can't use a browser-only API, such as `DOMParser` (ADR 0009).
- Revisit the rule for web APIs if core needs one that WinterTC's list lacks.
