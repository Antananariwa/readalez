# 6. Host on Cloudflare Pages

Date: 2026-11-01
Status: Accepted

## Context

The owner tests features on physical devices and merges every pull request. The host must:

- serve static files over HTTPS, free for a public repo;
- deploy `main` to production and give each PR a preview URL, so the owner can check a PR on devices before merging it;
- give each preview its own origin, so its service worker and storage never touch production's or another preview's. A preview that changes the schema must not touch the owner's real library (ADR 0007);
- deploy without a workflow file, since CI workflow files need the owner's access;
- add no analytics, cookies or scripts, since the app sends no requests to other sites.

Options considered, on their free plans:

- **Cloudflare Pages:** a preview on its own origin, `<hash>.<project>.pages.dev`, per deployment, and an alias per branch ([preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/#preview-aliases)). It deploys through Cloudflare's GitHub app ([GitHub integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/#check-runs)). Web Analytics stays off until enabled ([Web Analytics](https://developers.cloudflare.com/pages/how-to/web-analytics/)). Static requests are "free and unlimited" ([pricing](https://developers.cloudflare.com/pages/functions/pricing/#static-asset-requests)).
- **Vercel Hobby:** the Vercel Toolbar is "enabled by default for all preview deployments" ([toolbar](https://vercel.com/docs/vercel-toolbar)).
- **Netlify:** the Netlify Drawer is "enabled for Deploy Previews" by default ([drawer](https://docs.netlify.com/deploy/review-deploys/netlify-drawer-for-feedback/overview#configure-the-netlify-drawer)). Once a month's credits are spent, "all of your web projects (sites/apps) are paused" ([credits](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/#monthly-credit-allotment)).
- **GitHub Pages:** every project site of an owner shares the origin `<owner>.github.io` ([about](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages)).

## Decision

- Cloudflare Pages hosts the app, connected through Cloudflare's GitHub app. It meets every requirement without switching anything off.
- Each branch's alias stays the same across pushes, so an app installed from a PR's preview keeps working while the PR changes.
- The other options lose:
  - Vercel and Netlify each add their own tool to previews.
  - Netlify also pauses every site once a month's credits are spent.
  - GitHub Pages fails the origin requirement.

## Consequences

- The Cloudflare account, and its connection to the repo, are the owner's.
- **Main risk:** On 2026-11-28, Cloudflare's Pages docs said "For new static sites and full-stack applications, start with Cloudflare Workers" ([Cloudflare Pages](https://developers.cloudflare.com/pages/)). A static site needs none of the features that only Workers have ([compatibility matrix](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#compatibility-matrix)). If Cloudflare retires Pages, the way out is its documented move to Workers, which brings new addresses ([migration guide](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)).
