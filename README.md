# FROST PC

A Canadian-dollar PC workbench with component compatibility, budget recommendations, optimization and a demo shopping cart.

An independent, AI-assisted frontend demonstration built with **HTML, CSS and vanilla JavaScript**. No framework, build step, backend or API keys are required for the application. Optional visitor analytics is configured separately.

**Live demo:** [FROST PC](https://kwondongha0219-dev.github.io/frost-pc/)

Published from `main / (root)` on GitHub Pages. Verified December 8, 2026.

## Features

- Twenty sample components, eight build slots, three presets and core compatibility checks.
- Tax-inclusive budget recommendations, minimal-swap optimization and white/silver case preferences.
- Component search, filters, details and same-category comparison.
- Persistent cart, integer-cent CAD arithmetic and local demo checkout.
- Optional planned $1 CAD/month premium UI: a free local preview with named build saves and an Aurora theme.

## Run locally

Open `index.html` directly, or run a local server from the repository root for consistent browser storage:

```sh
python3 -m http.server 8082 --bind 127.0.0.1
```

Open <http://127.0.0.1:8082>. Stop the server with Ctrl+C. Python is an optional preview convenience, not a deployed dependency.

## Tests

Optional development tests use Node.js 20 or newer; visitors do not need Node:

```sh
node --test tests/*.test.cjs
```

The suite covers application logic, storage recovery and deployment integrity without installing packages. See [validation notes](docs/VALIDATION.md) for results and scope, and the [feature guide](docs/FEATURES.md) for implementation details and manual scenarios.

## GitHub Pages

This repository is ready for static branch publishing. `index.html` is at the root, asset URLs are relative and `.nojekyll` disables unnecessary Jekyll processing. No build command, custom domain, paid hosting or custom deployment workflow is needed.

To configure publishing after the initial commit/push, choose **Settings → Pages → Deploy from a branch → main → /(root) → Save**. Saving that setting publishes the site; later pushes to that branch will update it. Confirm the displayed URL in Pages settings after deployment completes.

GitHub Free supports Pages from public repositories. Publishing makes this source and its bundled assets public. Setup reference: [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Data and demo limits

Prices and specifications are samples; FROST-branded parts are fictional. The fixed 13% tax is a teaching example. BIOS support and physical clearances are not checked. Both cart and subscription checkout are simulations: no card data, payment, real order, paid subscription or renewal. Cloud accounts, alerts, benchmarks and advanced checks are unavailable.

`frost-pc-v1` (workbench/cart/comparison), `frost-pc-budget-v1` (budget/color) and `frost-pc-premium-demo-v1` (free preview/theme/named saves). Preview flags are editable local data, never evidence of a paid entitlement.

Browser data is local to the origin and is not included in the repository. All three project sites on the same GitHub Pages hostname share an origin; their storage keys are separate. Moving from localhost to Pages starts a separate storage context. These are independent demonstrations, not isolation boundaries for sensitive accounts.

## Project structure

- `index.html`
- `styles.css`
- `app.js`
- `premium.js`
- `budget.js`
- `assets/`
- `tests/`
- `docs/`
- `.nojekyll`

## Assets and attribution

Hardware illustrations are original bundled SVGs. See [asset credits](assets/SOURCES.txt). Hardware names identify the sample components; no manufacturer affiliation is implied.

A source-code license has not been selected; third-party asset terms remain separate. This project is a portfolio/learning demonstration, not a claim of unaided authorship or a production service.

Any future real billing requires separate approval, an authenticated backend, payment/account setup, verified server-side entitlements and (if the operator is under 18) parent/guardian involvement. No billing integration is present here.

## Visitor statistics

Cloudflare Web Analytics is configured for this project. Counts begin with this installation; past visits cannot be recovered. See [analytics setup and privacy details](docs/ANALYTICS.md). The free application works when tracking is disabled or blocked.
