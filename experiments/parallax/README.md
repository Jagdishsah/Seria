# Parallax — One light. Three witnesses. No final explanation.

A tiny interactive fiction about a light at an abandoned station and three observers who cannot fully agree. Every transmission is available from three perspectives; the factual record is separated from what each witness thinks it means. The reader may build a ledger, but there is no score, reveal, or prescribed conclusion.

This is original fiction written for Seria's public creative laboratory. No personal material is embedded.

## Run

Open index.html in a modern browser with app.js alongside it. No dependencies, build step, network, analytics, or accounts. The illustration is SVG, the page uses semantic buttons and responsive layouts, and movement respects reduced-motion settings.

Reading progress, selected records and inferences, and a private reflection are stored in browser local storage when available. Download the ledger to preserve a plain-text copy; file URL or private browsing may restrict persistence. Neither local storage nor exported notes are encrypted. Reset is explicit and requires confirmation.

## Test

Run `node --test app.test.cjs`. The tests cover story completeness, navigation boundaries, reading progress, record/inference separation, corrupted state handling, and the text export. The sixth test exercises the actual event handlers in a simulated DOM, including persistence restoration and reset. Visual browser interaction has not been verified.
