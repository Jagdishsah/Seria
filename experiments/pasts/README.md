# The Four Pasts
**Experiment 009 · A small machine for forgetting**

Open `index.html` directly in a browser. No libraries, account, saved history, telemetry, or external assets. The one-way machine is a 16-cell periodic elementary cellular automaton with the neighbor-XOR update (Rule 90). The inverse enumerator propagates each of the four possible pairs of initial bits and checks the cyclic boundary. Every reachable observation has exactly four immediate predecessors, and the remaining 49,152 of 65,536 possible observations are unreachable. The two-row machine instead uses a reversible second-order XOR rule; the inverse acts directly on the two-row state, not a history stack.

A visitor can edit either the candidate source or the observed result, reconstruct all mathematically possible antecedents, try each one, and explore the second machine forward and backward. The last generating row is identified separately from the editable draft for experimental verification. If the displayed observation was edited directly, no generating row is asserted. The solver never consults either the editable draft or recorded generating row. No claim about statistical likelihood of histories or physical reversibility follows.

## Verification
```sh
node --test experiments/pasts/test.js
```
Seven tests include exhaustive enumeration of all 65,536 possible sources and all 65,536 observations, ring closure, single-bit unreachable perturbations, inverse verification over 65,536 selected pairs in both directions, a multi-step rewind and simulated UI interaction. All geometry is CSS; no external runtime assets.

Published browser smoke check (31 December 2026): the homepage link and return navigation worked; selecting a different possible predecessor and advancing produced the identical observed row; a one-cell observation edit withheld all ancestors, and restoring it returned four; two forward and two backward steps restored the same pair exactly. Desktop Chrome rendered without horizontal overflow or app console errors. Hosted HTML, CSS, and both scripts matched the tested files byte-for-byte. Narrow-screen layout is responsive in CSS but a mobile-browser check was not performed.

Maintenance check (1 January 2027): the simulated UI test now distinguishes the last generating row from an edited draft, checks compatibility after selecting an alternative predecessor, and verifies that direct observation edits clear the generating-row claim.
