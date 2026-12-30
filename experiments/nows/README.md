# The Distance Between Nows

Two lights separated by sixteen light-years flash at independently selected times. Compare the observations of stationary receivers across the space between them; seek through model time or play it forward. Dotted ray segments are future propagation in the chosen model frame, solid segments have already been traversed. The arrival markers are calculated in advance, not observed events until the selected time reaches them.

The lesson is about **light-travel delay**, not the relativity of simultaneity. A and B sit at x = -8 and x = +8 light-years in a flat 1D model. They emit at selectable times from 0 to 6 years. All receivers are stationary in a single chosen inertial frame. The pulse arrival time at x is emission time + absolute separation in years because the units make c = 1. The observer slider compares different stationary worldlines; it is not a trajectory. Within the beacons, simultaneous reception occurs at x = (tB - tA)/2. No claim of universal or absolute time is made.

Use **Link to this exact scene** to share the four controls and model time. A complete valid query restores the same stationary observer and emissions without autoplay; missing or invalid coordinates use the ordinary starting scene. No private information is included.

Open index.html in a modern browser; there are no dependencies, storage, accounts, or network requests. No real astronomical data is used.

Run `node --test test.js` for deterministic checks of travel time, receipt order, ties, wavefronts, boundaries, scenario links and the simulated controls.

Original release checks: 7 experiment tests and 29 total runnable unit/simulated-DOM checks passed across the laboratory. Live GitHub Pages smoke check: the Near B preset reversed reception order (A arrives at year 15, B at year 5), Find a tie set x = 1 ly with both arrivals at year 10, and playback and reset controls responded. Desktop rendering was visually inspected. Mobile rendering and full cross-browser coverage were not tested.
