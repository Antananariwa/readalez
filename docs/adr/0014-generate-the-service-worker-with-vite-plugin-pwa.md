# 14. Generate the service worker with vite-plugin-pwa, and let updates wait until no page is open

Date: 2026-11-01

## Status

Accepted

## Context

The installed app must reload without a network after the first visit, so a service worker has to precache every build file, some under names that change with their content. A new version must never apply while someone reads.

## Decision

We will generate the service worker and the web app manifest with vite-plugin-pwa (MIT, a dev dependency), in its `generateSW` mode, where "you don't need to write the code for the service worker" ([vite-plugin-pwa, Service Worker Strategies And Behaviors](https://vite-pwa-org.netlify.app/guide/service-worker-strategies-and-behaviors)). The app's own origin serves the worker and its Workbox runtime (MIT).

Updates use the plugin's `prompt` mode, with Workbox's `skipWaiting` and `clientsClaim` off. A new version installs in the background and waits while a page is open, so it never applies while someone reads. The generated worker skips waiting only if a page posts a `SKIP_WAITING` message, and the app never posts it.

We rejected a hand-written worker because it would need a build step of its own for the precache list.

We rejected the plugin's `injectManifest` mode because it would add a worker of our own to maintain, and the app needs nothing beyond precaching. Workbox lists "You want the easiest path to adding a service worker to your site" under "When NOT to use injectManifest" ([Workbox, workbox-build](https://developer.chrome.com/docs/workbox/modules/workbox-build)).

We rejected the plugin's `autoUpdate` mode because "the plugin will force `workbox.clientsClaim` and `workbox.skipWaiting` to `true`" ([vite-plugin-pwa, Automatic reload](https://vite-pwa-org.netlify.app/guide/auto-update)), so a new version would take control of an open page while someone reads.

## Consequences

- The first launch after a deploy can still show the old version, as seen in #40 and #46.
- vite-plugin-pwa brings in `workbox-build`, whose build-time packages had open npm advisories on 2026-11-24.
