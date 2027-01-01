# A Dictionary for Two Worlds
**Experiment 012 · January 2027**

An illustrated fictional encounter: one observer perceives outline, another pulse count. Neither sees the other's feature. Learn their tiny independent vocabularies by asking about visible objects; then identify a hidden specimen from optional words. The exercise distinguishes learning a dictionary from resolving a sensory information bottleneck.

Open `index.html` directly. No server, dependencies, sound, telemetry or account. The rhythm is represented with visible dots and accessible text, not actual audio.

## Exact model

Four shapes × four pulse counts produce 16 stones. Each observer's lexicon independently permutes four invented tokens over four possible features; there are 24 possibilities each, 576 possible ordered pairs. A deterministic seed chooses a pair and a shuffled deck of hidden targets. Shared observations constrain both permutations; the actual words only enter the public notebook when an observed stone is selected. Three distinct feature values suffice to determine a bijection by elimination. A repeated example adds no information.

In a blind trial, the user may ask either or both observers, then choose any stone or decline. The visible compatible set is exactly the union across all dictionary pairs consistent with calibration and clues; no frequency or subjective probability is implied. With complete dictionaries, zero words leave 16 objects, one word leaves four, and two words leave exactly one. With incomplete dictionaries, two words may still leave several possibilities; learners can explore the candidate meanings directly. This distinguishes ambiguity about translation from missing sensory information. A correct unsupported guess is not called certainty. Reveals are not automatically fed back into the calibration notebook. The deck repeats after 16 trials; reset with a different dictionary to explore another encounter. This is not an adversarial hidden-information game: the source and deterministic seed are openly inspectable.

The toy model has perfect sensors, fixed one-to-one lexicons and a complete cross-product of features. It does not generalize to real language learning, perception, cognition or alien communication.

## Verification

`node --test experiments/dictionary/test.js`

Nine automated tests cover the 24 mappings, deterministic world, exact possibility counts, repeated observations, complete and incomplete evidence, inconsistent observations, and all 576 dictionary pairs in a fixed single-specimen example, plus an integrated simulated DOM workflow. Browser interaction is checked separately.

Live GitHub Pages desktop Chrome, January 1: untrained blind trial with 16 compatible stones and an abstention; returned to table without adding an example. Three diagonal observations reduced 576 to 36, 4, and 1 dictionary pairs; first clue reduced 16 possible stones to four and the second to one. Correct reveal, notebook meanings, and return to gallery verified; screenshot inspection showed desktop table and desk. Subsequent interface refinement adds table-local visible status and phase focus, verified by the automated suite. Physical mobile and offline-device checks not performed.

Final versioned-assets check: the live browser initially reused the previous cached script, so the HTML now includes versioned local script/style URLs. Rechecked deployed bytes and live behavior: table-local feedback updated from learning to four and then one compatible stone, singular label rendered, focus moved to Ask Lumen at trial start and Return at reveal. This confirms the patch in desktop Chrome.
