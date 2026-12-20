# 2. Build a PWA in TypeScript and React

Date: 2026-10-27

## Status

Accepted

## Context

The app has to run in Safari on iPhone, in Chrome on Android, and in Chrome, Edge and Firefox on desktop, with no app-store fees, and outside Firefox it has to install as an app from the browser. TypeScript and React are the owner's strongest stack, while C# or Python would widen the owner's portfolio, which the app is part of.

## Decision

We will build a progressive web app (PWA) in TypeScript, with React for the UI. A PWA runs in every target browser, and Safari on iPhone installs it through Add to Home Screen ([MDN, Installing PWAs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing)).

We rejected a native iOS app because it needs a Mac ([Xcode system requirements](https://developer.apple.com/xcode/system-requirements/)), and either a yearly fee ([Apple Developer Program](https://developer.apple.com/programs/)) or a reinstall every 7 days ([Apple, Developer account overview](https://developer.apple.com/help/account/basics/about-your-developer-account)), and because it doesn't reach Android or desktop.

We rejected C# (Blazor WebAssembly) and Python (Pyodide) because a phone would download their runtime before the app could start ([ASP.NET Core Blazor hosting models](https://learn.microsoft.com/en-us/aspnet/core/blazor/hosting-models), [Pyodide, Downloading and deploying](https://pyodide.org/en/stable/usage/downloading-and-deploying.html)).

## Consequences

- One codebase covers iPhone, Android and desktop.
- Every feature has to work in Safari on iPhone, since the app reaches iPhone only through Safari and the app installed from it.
- Revisit if the app needs features or distribution that only native apps get.
