# Deployment validation

Pre-publication validation recorded December 8, 2026. The signed-in owner `kwondongha0219-dev` and publication approval are confirmed. Live deployment status is recorded in the repository README.

## Feature preservation

HTML, CSS, JavaScript and bundled asset files match the original application byte for byte (SHA-256 comparison). Only deployment metadata, documentation and portable tests were added. No product features, design changes, dependencies, API connections or paid services were introduced.

## Automated tests

```sh
node --test tests/*.test.cjs
```

**34 passed, 0 failed.** Tests run independently from this repository root. They cover the preserved application behavior and Pages-specific checks for local HTML/CSS assets, case-sensitive references, fragment/hash routes, documentation links and the absence of private local files/known credential patterns.

Across all three prepared repositories: **54 passed, 0 failed**. The original combined development suite also passed **43/43** before packaging.

The staged whitespace audit reports space-only blank lines in nine original SVGs. They are pre-existing, parse correctly and were preserved byte for byte; this does not affect Pages deployment.

## Privacy check

No API keys, access tokens, private keys, local home-directory paths or private account/contact data were found in the reviewed publication files. Machine-specific handoffs, original archives, browser storage and the parent workspace were not copied. The original generic demo data remains. Publication commits use the verified account’s GitHub-provided no-reply address rather than the machine’s personal global Git email.

This was a targeted source/metadata review, not a guarantee against every possible secret format. No third-party scanning service received the source.

## Link and asset check

Static asset references, relative paths, anchors/hash routes and local documentation links passed. All 19 SVGs across the packages parsed as XML. Public GitHub Pages documentation and the original image-credit/license URLs returned HTTP 200 on this date. The planned Pages address was not live during that pre-publication check; the verified live address is recorded below. There are no external runtime asset requests.

## Browser smoke check

Balanced totals ($2,101.71 CAD), the $2,000 optimizer preview ($1,966.11 CAD), cart/demo receipt and the no-payment premium dialog were exercised under `/frost-pc/`.

At **320, 768 and 1440 CSS pixels**, the document width matched the viewport, with **0 observed broken images** and **0 observed console errors/warnings**. These local previews used project-name URL prefixes, matching the path shape of a Pages project site. They are not a substitute for checking the live deployment after approval.

## Live publication check

Published with the user's approval under `kwondongha0219-dev` and verified December 8, 2026: [FROST PC](https://kwondongha0219-dev.github.io/frost-pc/). The public repository uses **main / (root)** branch publishing with enforced HTTPS and no custom domain.

All 65 reviewed repository files across the three projects were compared byte for byte with the uploaded GitHub source before the status documentation was updated. The temporary source-import helpers were removed. All **36 live HTML, CSS, JavaScript and image paths** returned HTTP 200 and matched their reviewed local bytes; there were no missing runtime assets.

The independent tests also passed on GitHub: APEX **9/9**, FROST **34/34**, NEXUS **11/11**. Live browser checks exercised APEX vehicle search/details, FROST recommendation/apply/optimizer and demo-payment disclosures, and NEXUS library search and SVG analytics. At the live 1280-pixel desktop viewport, no horizontal overflow, broken images or console errors/warnings were observed. The 320/768/1440 responsive checks above were performed locally on the same application files.

The runtime source and artwork remain identical to the original development copies. Checkout, subscriptions, viewing requests and gameplay remain simulations. No backend, billing account, personal access token, runtime API, paid hosting or paid service was configured. Future changes pushed to `main` update the public site.
