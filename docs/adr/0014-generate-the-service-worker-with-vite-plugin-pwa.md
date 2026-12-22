# 14. Generate the service worker with vite-plugin-pwa

Date: 2026-11-01

## Status

Accepted

## Context

The installed app must reload without a network after the first visit, so a service worker has to precache every build file, some under names that change with their content. A new version must never apply while someone reads.

## Decision

We will generate the service worker and the web app manifest with vite-plugin-pwa (MIT, a dev dependency), in its [`generateSW` mode](https://vite-pwa-org.netlify.app/guide/service-worker-strategies-and-behaviors), which writes the service worker for us. The app's own origin serves the worker and its Workbox runtime (MIT).

Updates use the plugin's `prompt` mode, with Workbox's `skipWaiting` and `clientsClaim` off. A new version installs in the background and waits while a page is open, so it never applies while someone reads.

We rejected a hand-written worker because it would need a build step of its own for the precache list.

We rejected the plugin's `injectManifest` mode because it would add a worker of our own to maintain, and the app needs nothing beyond precaching. [Workbox advises against it](https://developer.chrome.com/docs/workbox/modules/workbox-build) when the easiest path to a service worker is the goal.

We rejected the plugin's [`autoUpdate` mode](https://vite-pwa-org.netlify.app/guide/auto-update) because in it "the plugin will force `workbox.clientsClaim` and `workbox.skipWaiting` to `true`", so a new version would take control of an open page while someone reads.

## Consequences

- The first launch after a deploy can still show the old version.
- vite-plugin-pwa brings in `workbox-build`, and with it build-time packages and their npm advisories.
