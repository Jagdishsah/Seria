# The Pattern Garden

A small experiment on finding patterns in noise. It is not an argument against looking for patterns. It is an argument for asking patterns to face new evidence.

Each candidate is a Bernoulli process; all are fair coins by default. In a second mode exactly one hidden candidate has a 65% heads probability. Each gets a fresh, equally sized training and test sample. Choose a candidate using only training outcomes, lock it, then reveal the test results and underlying probability. Ties in automatic selection resolve to the lowest candidate index, before looking at the test. Independent validation is simulated using separate seeded pseudorandom streams, not cryptographic randomness.

The second experiment repeats the selection rule 500 times, comparing training winners with their new test outcomes and a candidate selected in advance (index 0). The analytical baseline for any candidate reaching 70% is a binomial tail under the independent fair-coin null. Histograms count the two score series in five-point intervals.

This is an intentionally idealized educational model. Real-world data may be dependent, changing, confounded or expensive to test. No prediction, market data, or financial advice is generated.

## Run

Open `index.html` in a modern browser. No server, dependency, storage, account or network request is required. Reuse a seed to reproduce a garden. Changing settings has no effect until planting again.

## Check

`node --test test.js` checks deterministic results, input bounds, selection/tie logic, exact probabilities, batch accounting, and the separation of apparent performance and independent outcomes. The simulated DOM check exercises selection, revealing, repeat and reset.

On the published default seed (20261230, 64 fair candidates, 40 tosses per round), the 500-trial sample produced mean training winner 68.28%, mean unseen test 49.90%, and mean fixed candidate test 50.21%. The exact probability of at least one 70%-or-higher training result is 41.319%; simulation observed 40.8%. These are reproducible model outputs, not observed market data.

Release checks: 7 experiment tests passed; all 22 runnable unit and simulated-DOM checks across the three experiments passed. The local Chromium executable is missing; a separate live GitHub Pages smoke check verified candidate selection, locking and revealing an unseen test, and the 500-garden batch output. Full browser and mobile coverage remain untested.
