# FROST PC

A bright, responsive component storefront with an eight-part PC builder, budget recommendations and optimization, color preferences, product comparison, shopping cart and optional premium preview. Built entirely with HTML, CSS and vanilla JavaScript. Product specifications and CAD prices are illustrative. FROST-branded products are fictional.

## Run locally

Open `index.html` in a modern browser, or serve this folder for a stable storage origin:

```sh
python3 -m http.server 8082
```

Visit <http://localhost:8082>. No build, dependencies, accounts, external APIs or network connection are required. Product illustrations are original bundled SVGs.

## Systems

- **Workbench:** Select a CPU, GPU, memory, motherboard, storage, PSU, case and cooler. Dropdowns and catalog buttons update the same `build` object. Adding another part in a category replaces the old choice. Load Balanced, Performance or Intel presets, or clear the workbench.
- **Free budget tools:** Enter an all-in CAD budget and an optional case color. “Recommend a PC” previews a compatible eight-part sample build; “Optimize my build” previews the fewest changes needed to fit the budget and color. Review the parts and totals, then explicitly apply to replace the workbench. Both tools work without the premium preview.
- **Compatibility:** `assessBuild()` checks CPU/motherboard sockets, memory standards, cooler mounts and motherboard format. Estimated system draw is CPU watts + GPU watts + a 100W allowance for remaining parts. Recommended PSU capacity adds 25% headroom, rounded up to 50W. Checkout of a complete build is enabled only when every slot is filled and these checks pass.
- **Catalog:** Combine category, text search and price filters; sort by price or name. Click a product name for details. Search covers brand, product name, category and specifications.
- **Comparison:** Compare up to three products from the same category. The comparison bar explains the rule. Clear comparison to change categories.
- **Cart:** Add individual parts or all eight build components. Quantities are limited to ten per product; decrementing one removes the line. Repeated additions combine. Adding a whole build checks limits before adding anything.
- **Totals:** All prices are integer cents. `totals()` rounds the fixed 13% demo tax to the nearest cent once per subtotal. Display formatting uses `Intl.NumberFormat('en-CA')`. This fixed sample tax is a teaching example, not a location-aware tax service.
- **Demo checkout:** Produces a local receipt and clears the cart. No payment, order, message or delivery takes place. Your workbench remains available.
- **Optional premium preview:** The planned price is **$1 CAD/month**. The separately labeled subscription demo checkout starts a free local preview: no card is collected, no payment is taken, and no paid subscription, billing or renewal exists. The complete free builder, presets, core compatibility checks, component comparison and cart remain available without the preview.
- **Build collection and theme:** During the premium preview, save up to 20 named builds on this device and select the Aurora colour theme. Incomplete builds with at least one component can be saved. Loading a save replaces the current workbench and keeps the cart unchanged. Existing saves can be loaded, renamed and removed after ending the preview; ending it restores the standard theme and preserves the free workbench and cart.

Cloud accounts, cloud storage/sync, live price alerts, performance benchmarks and advanced compatibility checks are unavailable. The plan cards disclose those limits. The preview has no expiry or renewal schedule; it remains a local demonstration until ended or its browser data is cleared.

## Budget recommendations, optimizer and color

The budget field accepts **$0.01–$100,000 CAD**, with up to two decimal places. The cap includes the same rounded, fixed **13% demo tax** used by the workbench and cart. This is a PC-tower estimate; peripherals, software and delivery are excluded. The result shows component subtotal, tax, total and remaining budget. A budget below the cheapest eligible complete build returns the minimum required amount and shortfall; an over-budget build is never offered for application.

The engine enumerates the small existing sample catalog and reuses `assessBuild(selection)` for socket, memory, motherboard/case format, cooler mount and PSU headroom checks. It caches valid candidates in memory. It adds no products, real prices, APIs, backend, SDKs or dependencies.

- **Recommendation:** Uses a fixed illustrative gaming ordering: GPU first (4070 SUPER, RX 7800 XT, RTX 4060), then CPU (7800X3D, i5-14600K, Ryzen 5 7600), memory (64GB DDR5, 32GB DDR5, 32GB DDR4), then storage (2TB, 1TB). Lower all-in price breaks ties, followed by stable component IDs. These are demonstration priorities, not measured performance, value claims or FPS predictions. Extra budget can remain unused.
- **Optimizer:** First keeps as many valid current selections as possible while fitting the cap and color; then uses the recommendation ordering and price tie-breaks. It can fill empty slots, resolve core compatibility issues or reduce cost by swapping parts. An already fitting, compatible build stays unchanged. The preview identifies retained, replaced and added parts; complete builds also show before/after totals and any savings. For maximum sample-ranked upgrades instead, use “Recommend a PC.”
- **Color preference:** Any, White case or Silver case. These correspond to the two existing cases. The only cooler is white; silver results explicitly disclose the mismatch. Other part colors are unspecified, and representative artwork does not change. The selector never invents unavailable variants or silently relaxes the selected case color.
- **Review before applying:** Generating a result never changes the workbench. Applying changes only its eight selections; the cart, comparisons, premium settings and named build saves are preserved. Any workbench or preference change clears the old preview, and application rechecks the budget and source selections. Applying moves keyboard focus to the first workbench slot.

Example with the original Balanced workbench and a **$2,000 CAD** cap: the optimizer keeps seven parts, replaces the RTX 4070 SUPER with the RX 7800 XT and previews **$1,966.11 CAD**, saving **$135.60 CAD** including demo tax. The general recommendation at that cap is **$1,988.71 CAD**. The cheapest sample complete build is **$1,593.21 CAD** with a white case; silver starts at **$1,627.11 CAD**.

Budget and color preferences use the separate localStorage key `frost-pc-budget-v1`. Invalid saved values return to defaults; blocked storage leaves the tools working for the current visit. Previews are regenerated rather than saved. Existing workbench and premium storage keys are unchanged.

## Code map

- `index.html`: semantic page structure, workbench and native dialog containers.
- `styles.css`: white/cyan/silver design, product grids, responsive workbench and cart drawer.
- `app.js`: product data, presets, state normalization, compatibility and arithmetic, event delegation and rendering.
- `budget.js`: exact-cent budget validation, catalog search and ranking, optimizer, color preferences and preview/application controls. Loaded after `app.js`. `assessBuild()` accepts an optional selection without changing live state; `renderBuild()` emits `frost:buildchange` to invalidate old previews, including after loading premium saves.
- `premium.js`: separate local preview state, named build snapshots, Aurora theme and demo subscription dialog. Loaded after `app.js`; it uses the existing catalog and workbench functions.
- `assets/`: original SVG hardware illustrations and favicon. `SOURCES.txt` documents authorship.

`frost-pc-v1` stores the build, cart and comparison on the device. Stored product IDs, categories, quantity ranges and comparison categories are validated. `frost-pc-premium-demo-v1` separately stores the preview flag, theme and named build snapshots, with validated component IDs, names and save limits. Neither key represents a paid entitlement. Corrupt JSON or inaccessible storage falls back to in-memory state. When premium storage is unavailable, the UI explains that settings and saves last only for the current visit. Clear the relevant key to reset that state, or both keys to reset the full FROST demo.

Native dialogs support keyboard focus trapping and Escape. Labels, pressed states, live feedback, visible focus, responsive tables and reduced-motion handling are included. No user input is inserted into generated HTML.

## Try these flows

1. Change the Balanced build CPU to Intel: the socket mismatch disables “Add build to cart.” Load the Intel preset to resolve it.
2. Select DDR4 memory on the AM5 build: a memory warning appears. Select DDR5 to resolve it.
3. Combine the i5-14600K and RX 7800 XT with a 550W PSU to see the power warning. Upgrade the PSU.
4. Remove a slot, verify the incomplete status, then refill it through the catalog.
5. Compare two CPUs, try adding a GPU to that comparison, and clear it to start again.
6. Add a build to the cart, change quantities, reload, remove a line and complete a demo checkout.
7. Search an impossible product and reset. Check keyboard use and 320px mobile layouts.
8. Open Premium's demo checkout, confirm the planned $1 CAD/month price, $0 CAD charged today and no renewal, then choose “Keep using Free.” The builder remains usable.
9. Start the free premium preview, save a named build, change the workbench and load the save. Rename it, switch to Aurora and reload to check local persistence.
10. End the preview. Verify the standard theme returns, the workbench/cart remain available, and existing saves can still be loaded, renamed or removed.
11. Set $2,000 CAD and Any color, then recommend. Verify an eight-part preview at $1,988.71, while the original workbench stays at $2,101.71. Apply and check that only the workbench changes.
12. Reload Balanced, optimize at $2,000, and verify the one-GPU swap and $1,966.11 total. Raise the cap to $3,000 and optimize Balanced again: no changes are needed.
13. Select Silver, recommend and verify the silver case and white-cooler disclosure. Set $1,500 to see the required minimum and shortfall; blank or negative budgets show validation feedback.
14. Generate a preview, then change a component, load a preset or load a named save. The old preview disappears. Change budget/color and verify the same behavior. Reload to confirm valid preferences persist.
15. Clear the workbench, optimize and apply to fill all eight slots. Test Enter submission, keyboard application, 320px layout and unavailable browser storage.

## Regression tests

From this repository’s root directory, run the optional dependency-free suite with Node.js 20 or newer:

```sh
node --test tests/*.test.cjs
```

The premium suite checks local-only checkout content, state validation, preview lifecycle, save limits, snapshots, blocked storage and isolation from free build/cart/comparison state. The budget suite checks exact cents and tax boundaries, minimum budgets, color constraints, compatible results across caps, sample ranking, minimal swaps, partial/invalid builds, storage recovery, stale previews and workbench-only application. See [validation notes](VALIDATION.md) for verification results and browser-check limits.

## Before any real subscription service

No Stripe scaffolding or SDK has been added. This request does not provide or authorize a billing backend or payment account. There are no real user accounts, authenticated backend, payment integration, webhook handling, cloud saves or subscription entitlements. Account/payment arrangements, production tax handling, subscription terms, privacy information and cancellation support remain to be set up. If the operator is under 18, involve a parent or guardian in account and payment setup before any real launch.

Any future integration needs separate approval. Start with safe test-mode scaffolding: an authenticated server creates Checkout using a fixed server-side plan/price; secret keys and webhook-signature verification stay on that server. Verified billing webhooks must control server-side access, with an account-linked cancellation/customer portal. Never trust this browser's editable preview flag as proof of payment, put secret keys in frontend files, or enable live billing from this demo. Test-mode work would still require the missing backend and account setup; no provider connection, paid service or publishing is performed here.

This is a standalone deployment repository. Earlier development copies and archives do not synchronize with changes here.

For a real build, separately verify BIOS support, RAM QVL/capacity, power connectors, thermal performance, all physical clearances and manufacturer specifications. The demo checks only the simplified rules above; no external stock, current prices or real compatibility database is connected.
