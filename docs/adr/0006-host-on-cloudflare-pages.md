# 6. Host on Cloudflare Pages

Date: 2026-11-01

## Status

Accepted

## Context

The owner checks each pull request on physical devices before merging it, so each one needs a preview on an origin of its own, whose service worker and storage never touch production's or another preview's. The host also has to serve static files over HTTPS for free, deploy without a CI workflow file, since those need the owner's access, and add no analytics, cookies or scripts, since the app sends no requests to other sites.

## Decision

We will host the app on Cloudflare Pages, connected through Cloudflare's GitHub app. As the hosts' docs read on 2026-11-26, Cloudflare Pages meets every requirement without switching anything off:

- It serves static requests "free and unlimited" ([pricing](https://developers.cloudflare.com/pages/functions/pricing/#static-asset-requests)).
- It gives each deployment its own `pages.dev` origin, and each branch an alias that stays the same across pushes ([preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/#preview-aliases)). So an app installed from a PR's preview keeps working while the PR changes.
- It deploys without a workflow file, through Cloudflare's GitHub app, which reports each build as a check run ([GitHub integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/#check-runs)).
- Its Web Analytics stays off until enabled ([Web Analytics](https://developers.cloudflare.com/pages/how-to/web-analytics/)).

We rejected Vercel because its toolbar is "enabled by default for all preview deployments" ([Vercel Toolbar](https://vercel.com/docs/vercel-toolbar)).

We rejected Netlify because its drawer is "enabled for Deploy Previews" by default ([Netlify Drawer](https://docs.netlify.com/deploy/review-deploys/netlify-drawer-for-feedback/overview#configure-the-netlify-drawer)), and because once a month's credits are spent, "all of your web projects (sites/apps) are paused" ([credits](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/#monthly-credit-allotment)).

We rejected GitHub Pages because every project site of an owner shares the origin `<owner>.github.io` ([About GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages)).

## Consequences

- The Cloudflare account, its build settings and its connection to the repo are the owner's.
- On 2026-11-28, Cloudflare's Pages docs said "For new static sites and full-stack applications, start with Cloudflare Workers" ([Cloudflare Pages](https://developers.cloudflare.com/pages/)). If Cloudflare retires Pages, its migration guide moves a site to Workers, with a Wrangler config file in the repo and new addresses ([migration guide](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)).
