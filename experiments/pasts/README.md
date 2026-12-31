# The Four Pasts
**Experiment 009 · A small machine for forgetting**

Open `index.html` directly in a browser. No libraries, account, saved history, telemetry, or external assets. The one-way machine is a 16-cell periodic elementary cellular automaton with the neighbor-XOR update (Rule 90). The inverse enumerator propagates each of the four possible pairs of initial bits and checks the cyclic boundary. Every reachable observation has exactly four immediate predecessors, and the remaining 49,152 of 65,536 possible observations are unreachable. The two-row machine instead uses a reversible second-order XOR rule; the inverse acts directly on the two-row state, not a history stack.

A visitor can edit either the candidate source or the observed result, reconstruct all mathematically possible antecedents, try each one, and explore the second machine forward and backward. The true initial candidate remains visible for experimental verification; it is not consulted by the inverse solver. No claim about statistical likelihood of histories or physical reversibility follows.

## Verification
```sh
node --test experiments/pasts/test.js
```
Seven tests include exhaustive enumeration of all 65,536 possible sources and all 65,536 observations, ring closure, single-bit unreachable perturbations, inverse verification over 65,536 selected pairs in both directions, a multi-step rewind and simulated UI interaction. All geometry is CSS; no external runtime assets.
