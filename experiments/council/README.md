# The Council of Three Bridges
Experiment 014 · collective choice

A fictional town votes on one of three designs. The six possible strict rankings have editable integer population counts, each from 0 to 20. All voters participate, compare their fixed rankings sincerely, and receive equal weight.

The default 13 residents are five A>B>C, four B>C>A, four C>A>B. A defeats B 9–4, B defeats C 9–4, C defeats A 8–5. There is no strict Condorcet winner, although A leads both first-choice plurality and Borda (2, 1, 0). Holding ballots fixed, the three agendas AB-first, BC-first, CA-first yield C, A, B respectively. This is a Condorcet majority cycle. Sequential majority decisions are only one possible procedure, not a universal voting method; the example makes no claim about actual elections.

Each tied preliminary contest branches into both tied candidates, and tied final contests retain both possibilities; no hidden random or alphabetical tiebreak. Empty hall yields no vote, not a winner. The other presets include a strict Condorcet winner, equal blocs (plurality/Borda tie but strict cycle), and opposite rankings that produce ties in all pairwise contests.

Open index.html directly. No external dependencies, data collection, storage or network calls.

## Verification
Run `node --test experiments/council/test.js` from repository root. Eight tests cover the default cycle, agenda invariance with a strict Condorcet winner, no electorate, equal blocs, tied branching, six unanimous rankings, 4,096 bounded profiles checking pairwise and scoring conservation plus Condorcet invariance/cycle reachability, and invalid inputs. A physical-device and browser visual check are separate from these arithmetic tests.

Live desktop Chrome smoke check: 13-resident default yielded C, A, B for the three agendas without a change to the population; Agreement gave A, Tied contests retained all three possibilities, Empty hall showed no vote. Adding one resident and using the keyboard number control updated the counts and result; reset restored the default cycle. The gallery return displayed the new newest-first room link and chronological exhibit. Deployed HTML, CSS and both scripts matched the committed source. No physical mobile or disconnected-browser test was performed.
