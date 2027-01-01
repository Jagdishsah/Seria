# The Bell Before the Light

Experiment 013 · a fictional harbour archive and a finite-cohort causal inference experiment.

Sixteen nights give an observed 75% light rate when the bell rang and 25% when it did not. The archive is identical in three worlds. The experiment asks for an inference before showing what a controlled intervention would predict in each fictional model.

Each night has two binary potential outcomes, light if the bell is held silent and light if it is forced to ring. Only the outcome corresponding to the archived bell state is observed. For the unobserved one:
- Relay: choose the highest possible individual treatment effect (ringing never harms; total effects +12/16, or +75 percentage points).
- Clockwork: choose the same outcome as observed (zero effect).
- Brake: choose the lowest possible individual treatment effect (ringing never helps; total effects -4/16, or -25 percentage points).

The model uses a fixed finite cohort and binary potential outcomes; the intervention holds the other background conditions fixed. It assumes the recorded outcome equals the outcome under its actual bell state. It does not assume random assignment, no unmeasured confounding in the archive, monotonicity in real-world effects, or any law assigning equal probability to completions. These models are demonstrations of nonidentifiability, not actual experimental evidence. Across all 2^16 possible completions, the possible mean effects are exactly the 17 values from -4/16 to 12/16 in steps of 1/16. The tests exhaustively check every completion.

Open index.html directly in a modern browser: the app has no external dependencies, networking, sound or storage. The archive stays unchanged as you intervene in the three model worlds, inspect individual nights, and reset.

## Verification
Run `node --test experiments/bell/test.js` from the root. Eight tests verify the exact observation counts, ordered observational equivalence, potential-outcome consistency, exact model effects and monotonicity, immutability, exhaustive completion bounds and invalid inputs. A real browser visual check is not covered by these tests.

Live desktop Chrome smoke check: original archive visible; an unsupported directional inference and the underdetermination answer both give appropriate feedback; all three worlds begin 8/16 lit; force-silent gives 2/8/10 lit out of 16 and force-rung gives 14/8/6. The keyboard night selector updated to night 5 and the table preserved the observed outcome while differing on unobserved predictions. The bounds disclosure showed all 65,536 completions, reset returned keyboard focus to the first answer and restored the original mode, and the gallery return link included Experiment 013. Deployed HTML, JavaScript and CSS matched the committed files. No physical mobile or disconnected-browser test was performed.
