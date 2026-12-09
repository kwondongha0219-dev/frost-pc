# Visitor analytics

Configured December 9, 2026 at the owner's request. The owner's free Cloudflare account is connected, email verification is complete, and the shared public Web Analytics identifier is installed. Counts begin after this update is deployed. No earlier visitor history is available.

## Dashboard setup and maintenance

1. Create or sign into the owner's free Cloudflare account and verify its email. Do not buy a plan or move DNS/hosting.
2. Open **Web Analytics → Add a site** and use the hostname `kwondongha0219-dev.github.io`. All three projects share this hostname, so one analytics property is sufficient.
3. Use the manual JavaScript snippet setup. Copy only the public `token` from the provided `data-cf-beacon` attribute into `siteToken` in `analytics.js` in each repository. Never put a Cloudflare account API token or secret in these files.
4. Rerun `node --test tests/*.test.cjs`, update the pending status on the privacy page and in this guide, then publish the three reviewed changes. Check for a successful beacon and data in the dashboard before describing tracking as active.

## View each project

Use the Cloudflare dashboard's **Path** filter for `/frost-pc/` (or `/frost-pc/index.html`). The other project paths are `/apex-motors/`, `/frost-pc/` and `/nexus-gaming/`.

Cloudflare's **Visits** metric describes incoming/direct visits; **Page views** describes document loads. Neither is a verified count of distinct people. Do not report page loads or visits as exact unique users. Data begins after activation, may take a few minutes to appear and can be missed by blockers. It cannot recover pre-installation visits.

## Privacy and independence

The optional loader only runs at this project's canonical HTTPS production paths. It skips local/file previews, query-string URLs, GPC and DNT requests, and duplicate initialization. `spa:false` prevents NEXUS hash navigation and builder actions from counting as additional document visits. It reads no application storage or form values. A provider failure does not block application startup. A footer link explains the analytics to visitors.

Application code, CSS and artwork remain bundled and unchanged. Analytics intentionally introduces one optional third-party script at `https://static.cloudflareinsights.com/beacon.min.js`, reporting to Cloudflare's analytics endpoint. No tracking service receives browser storage, private workspace files or payment credentials. No paid service is required.

## References

- [Setup](https://developers.cloudflare.com/web-analytics/get-started/)
- [Metric definitions](https://developers.cloudflare.com/web-analytics/data-metrics/high-level-metrics/)
- [Path filtering](https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/)
- [SPA measurement control](https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/)
