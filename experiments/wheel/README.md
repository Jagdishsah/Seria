# The Wheel Between Photographs

Room 016 · 2 January 2027

A camera observes only a rotating spoke's orientation at discrete instants. The shortest arc connecting photographs may imply the wrong direction, even though every photograph is exact.

Open `index.html` in a modern browser. Change the actual speed (−720 to +720 degrees per second), choose one of six equally spaced sampling rates, and compare it with an independently enumerated compatible constant speed within ±1,440 degrees per second. There are f+1 samples in the closed one-second interval for f exposures per second; both endpoints are photographed. Inspect the same instant for each dial using the time slider, frame buttons, midpoint button or next recorded photo. No autoplay, camera permissions, image assets, network calls, external dependencies or persistent storage. No photos of a real wheel.

Model: time uses integer ticks at 120 per second, and angle is an integer number of 1/120 degrees. Starting at the same orientation, speeds differ only by an integer multiple of 360f degrees per second if their sampled orientations coincide. Computation is exact inside the bounded integer model; display labels round fractional degrees to two decimal places. The shortest-path interpretation at exactly 180 degrees per exposure is explicitly two-valued. Even an extra midpoint exposure fails to disambiguate some aliases. Without a physical speed bound the ambiguity is infinite.

Run `node --test experiments/wheel/test.js`. Eleven tests include exhaustive bounded alias enumeration across all 49 UI speeds and six rates (847,014 candidate comparisons), matched sample orientations, opposite-direction and stationary appearances, exact half-turn ties, midpoint counterexamples, and invalid inputs. This is idealized constant motion, not a reconstruction of arbitrary trajectories. Browser verification is recorded separately when performed.
