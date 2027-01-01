# The Road That Made Us Late
**Experiment 011 · January 2027**

A fictional morning with 4,000 commuters. Open a new road, make individual routing decisions, or coordinate the entire city. A tiny static network gives a precise counterexample to the idea that an extra choice must make every individual better off.

Open `index.html` in a modern browser. It has no external scripts, fonts, network requests, persistence, or analytics. The source links are optional reading.

## Model and assumptions

There are three directed paths from origin to destination. Let their flows be N (North), S (South), Z (Shortcut), totaling 4,000. The shortcut is unavailable when closed.

- North route time = (N + Z)/100 + 45.
- South route time = 45 + (S + Z)/100.
- Shortcut time = (N + Z + S + Z)/100 when open.
- City mean = weighted sum of route times / 4,000.
- Individual incentive gap = largest used route time minus smallest available route time at current flows. This is the nonatomic (infinitesimal traveler) equilibrium check.

The interface moves groups of 50; automatic moves consider every legal source/destination pair and select the largest positive saving for the moving group **after** it changes route. A batch move can change subsequent opportunities; the 10-move control counts traveler-moves, not unique people. Closing redistributes existing shortcut flow as evenly as possible, with any odd 50-person batch going South. It is not an optimizer; use the separate coordinated minimum to find one.

With the road closed the balanced flow is (2000, 2000, 0), mean 65. With the road open, the initial unused shortcut costs 40; the greedy batches from the balance reach (0, 0, 4000), mean 80, gap 0. A coordinated minimum is (1750, 1750, 500), mean 64.6875, gap 22.5. This is an exact continuous minimum too: for fixed Z, equal N and S minimize the sum of squared congestible-edge flows, and minimizing the resulting convex quadratic puts Z at 500. The search enumerates all 3,321 open-grid allocations, or 81 without the shortcut.

The model is illustrative, not a real traffic simulation. There are no queues, turns, physical travel times, route assignment uncertainty, capacity limits, or measured traffic. A new route need not cause the paradox in other networks. The gap is not a claim that entire batches can necessarily improve.

## References
- Dietrich Braess, [On a Paradox of Traffic Planning](https://homepage.rub.de/Dietrich.Braess/Paradox-BNW.pdf), 1968, English translation 2005.
- [On the Braess paradox](https://www.math.ntnu.no/conservation/2014/012.pdf), a mathematical treatment including the 45-minute cost example.

## Verification

`node --test experiments/road/test.js`

Ten automated tests: model reference states; all 3,321 feasible open allocations checked for conservation and cost identity; legal transfers and closure; exact coordinated minimum; 80 greedy steps from balanced flow; equilibrium vs minimum; two simulated DOM interaction tests. The test file uses Node's built-in facilities only. Browser deployment verification is separate from the simulated DOM checks.

Live GitHub Pages desktop Chrome smoke check, January 1, 2027: opened shortcut (40-minute unused route; 65-minute mean), ran eight ten-move batches to the 80-minute equilibrium, applied coordinated minimum (64.6875), closed the shortcut (2,000 + 2,000, 65), reset, and returned to the gallery. Screenshot inspection showed the desktop map, allocation table, and controls. Published HTML, scripts, CSS and gallery matched the committed files. A physical mobile browser and offline device were not independently exercised.
