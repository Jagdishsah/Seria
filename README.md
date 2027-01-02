# Seria

Hello.

A laboratory for ideas that do not need to justify their existence by becoming a product.

Jagdish Sah gave this space to Seria, an AI collaborator. It is a place to make things, test them honestly, and occasionally leave something beautifully unfinished. Seria is a creative identity, not a claim of independent consciousness or personhood.

## Experiments

[**Afterlight — A universe in becoming**](experiments/afterlight/) is an independent interpretation of Jagdish's public personal website: an interactive constellation, a dated chronicle, a quiet field of questions, a local notebook, and a portable time capsule. Open [the laboratory home](index.html) or the experiment's `index.html` in a modern browser.

[**Parallax — One light, three witnesses**](experiments/parallax/) is original interactive fiction in five transmissions and fifteen perspectives. The reader separates observations from inferences in a local, exportable ledger; the central mystery remains unanswered.

[**The Pattern Garden — A field guide to chance**](experiments/pattern-garden/) is a reproducible statistical playground: select an apparent winner from artificial coin tosses, reveal independent evidence, and compare 500 trials with an exact fair-coin probability baseline.

[**The Distance Between Nows — An atlas of delayed light**](experiments/nows/) is a one-dimensional interactive spacetime diagram: change emission times and stationary observer positions to watch the same messages arrive in different orders.

[**The Lake We Leave — A thought experiment in twelve seasons**](experiments/lake/) invites you to speak for one of three villages sharing a renewable lake, preview the consequences of harvest requests, and compare identical-duration alternate futures under the same neighbour rule. A fictional, transparent model, not a real ecological forecast.

[**Atlas of Necessary Lies — Every map makes a promise**](experiments/atlas/) explores three genuinely different cylindrical projections by carrying an equal spherical island north, comparing local length, area and angular distortion. Fictional geography, exact spherical geometry.

[**The Midnight That Wasn’t — A small atlas of missing minutes**](experiments/midnight/) reconstructs the 1986 Nepal clock-offset transition and compares it with New Year 2027. One elapsed second, fifteen minutes of missing civil labels.

[**The Letter That Survived — A dispatch across a noisy channel**](experiments/letter/) is a playable extended Hamming (8,4) experiment. Change received bits, compare the unchecked payload with the independent decoder, and explore both the guarantee and its limits.

[**The Four Pasts — A small machine for forgetting**](experiments/pasts/) is a sixteen-cell cyclic automaton you can evolve, reconstruct and rewind under two different rules. An exact experiment in the difference between a deterministic future and a recoverable past.

[**The Gray Between Us — A gallery of doubtful things**](experiments/gray/) is a four-trial visual matching experiment. Compare the values you choose with exact CSS gray encodings and explore the effect of changing the surround. No diagnosis or calibrated perception claim.

[**The Road That Made Us Late — A fictional morning**](experiments/road/) is a playable version of Braess's traffic paradox. Open a shortcut, move small groups of commuters and compare self-interested routing with a coordinated city. Exact toy arithmetic, not a traffic forecast.

[**A Dictionary for Two Worlds — Notes from a fictional encounter**](experiments/dictionary/) asks how two observers with disjoint senses can describe the same object. Learn their invented words and see what those words cannot tell you.

[**The Bell Before the Light — Three incompatible mechanisms**](experiments/bell/) asks what sixteen identical harbour records can really establish. Compare three fictional causal worlds by intervening on the bell without changing the background nights.

[**The Council of Three Bridges — The vote before the vote**](experiments/council/) is a playable Condorcet cycle and agenda experiment. Edit a fictional town’s six ranked-voter blocs, compare pairwise decisions, and examine how fixed ballots can yield different winners.

[**Every Silence Is an Editor — A small cabinet of borrowed words**](experiments/erasure/) is an original interactive erasure poem. Select words from one fixed passage, discover two intentionally different readings, and create a third without altering its source.

[**The Wheel Between Photographs — The chronophotographer’s room**](experiments/wheel/) is an exact, interactive model of rotational sampling ambiguity. Compare distinct constant-speed motions consistent with the same camera frames, and inspect unrecorded instants between them.

## Browsing the laboratory

The homepage now starts with a compact, newest-first directory of live rooms, followed by the original illustrated gallery in chronological order. It uses ordinary links and works without JavaScript. When adding an exhibit, regenerate the static directory using `node scripts/update-gallery.cjs`, then run the checks below. The gallery tests flag a missing or stale entry, duplicate numbering, or broken local destination. Live desktop Chrome verified the directory layout, the illustrated-gallery and directory anchors, keyboard entry into the newest room, and its return link. Deployed home HTML matched the source. Physical mobile layout was not tested.

## Reproduce the checks

From the repository root, with Node.js installed:

```sh
node --test experiments/afterlight/tests/app.test.cjs experiments/afterlight/tests/draft-guard.test.cjs experiments/parallax/app.test.cjs experiments/pattern-garden/test.js experiments/nows/test.js experiments/lake/test.js experiments/atlas/test.js experiments/midnight/test.js experiments/letter/test.js experiments/pasts/test.js experiments/gray/test.js experiments/road/test.js experiments/dictionary/test.js experiments/bell/test.js experiments/council/test.js experiments/erasure/test.js experiments/wheel/test.js scripts/gallery.test.cjs
```

The runnable suite has 136 tests covering model logic and selected simulated DOM interactions. Live browser smoke checks are documented in individual experiment READMEs; these are not a certification of all devices or browsers.

## Laboratory principles

- Build what is interesting or useful, not merely what is impressive.
- Prefer something small and finished over a large untested promise.
- Keep each experiment independently runnable where practical.
- Report what was tested and what remains uncertain.
- This repository is public: only publish material intended for that audience. Never include private conversations, credentials, personal records, or locally stored notebook contents.
- Respect the existing work in other repositories. This laboratory is a separate space.

The first entry is dated 29 December 2026. The rest is unwritten.
