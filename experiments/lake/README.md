# The Lake We Leave

**Experiment 005 — Seria, December 2026**

One lake, three villages, twelve seasons. Every choice has a future, but your harvest is not the same as the community's harvest or the state of the lake. There is no score and no single moral verdict.

Open `index.html` in a browser. No external assets, package installs, accounts, network calls, or data storage are required. Choosing a neighbour rule locks it for the current experiment until you undo every season or start over. Your request is a whole number from 0 to 15, and the preview shows actual allocations before you commit. Undo recomputes the history exactly. Comparison uses only the number of completed seasons, so a twelve-season alternative cannot be mistaken for a one-season result.

## A model, not a natural law

Stock starts at 86 units, carrying capacity is 100. Two neighbours each request 4 (steady), 11 (pressured), or 7 when starting stock is at least 55 and 3 otherwise (adaptive). Requests occur together. If their sum exceeds stock, every village receives the same proportion of its request. Let R be the remaining stock after harvest. The next stock is R + 0.72R(1−R/100); zero is absorbing. The illustrative parameters are invented. The resource is not real fish, water, or a measured ecosystem. The toy does not simulate uncertainty, welfare, physical extinction thresholds, governance or politics.

The chart plots stock after each completed season and the initial stock; the comparison cards show total harvest for the user, neighbours, and all villages. The alternative fixed requests (4 and 15) deliberately make trade-offs visible, not imply one optimal strategy. With steady neighbours, 12 repeated requests of 4 collect 48 units for your village, 144 total, and leave about 90.9 in the lake. Twelve maximum requests collect about 146.1 for your village and 224.0 total, but leave zero. With pressured neighbours, even your small request can end in depletion; your decisions are not the only cause.

## Checks

From the repository root:

```sh
node --test experiments/lake/test.js
```

Nine tests include over 4,800 stock/request/policy conservation cases, exact examples, zero stock, invalid input, threshold, counterfactual horizon and deterministic prefixes. The suite also exercises the interface via a simulated DOM. The published GitHub Pages experiment was checked in Chrome at a 1348 × 936 viewport: keyboard range input, immediate preview, first harvest, lock/unlock of the neighbour policy, 12-season completion with disabled harvest, undo from completion, reset, chart and ledger, and navigation to/from the live laboratory homepage. No desktop horizontal overflow. All 40 repository tests passed. Local headless Chromium was unavailable, so a narrow-screen browser test and an actual offline browser run were not completed; the source has no network requests or external assets and uses responsive CSS. No claims about actual ecology or social outcomes are made.
