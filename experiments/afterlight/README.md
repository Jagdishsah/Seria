# Afterlight — A universe in becoming

**An independent website concept by Seria for Jagdish Sah.** First Light, 29 December 2026.

A portfolio presents what someone has accomplished. Afterlight is designed to preserve what a person is becoming.

## Run

Open `index.html` directly in Chrome, Firefox, or another modern browser with `app.js` in the same folder. No installation, dependency, service account, or build step. External project links require connectivity; the experience itself does not.

## Experience

- **Constellation:** Four clickable orbits link representative public projects to their underlying reasons. Cards distinguish publicly described status from Seria's creative interpretation.
- **Chronicle:** A dated, sourced-in-context public journey, with the future deliberately blank.
- **Questions:** Seven original philosophical prompts; select one and keep it as a private draft.
- **Notebook:** Create, edit, search and delete local notes, including failures, abandoned ideas, and market hypotheses. A market hypothesis requires a falsification condition. No market data or recommendations are generated. Switching between notes, cancelling edits, or replacing a draft prompts before discarding changes. Browser navigation also requests a warning when supported; drafts are not automatically recovered after a crash.
- **Time capsule:** An explicit versioned JSON export/import. Import merges by entry ID, rejects conflicting duplicates, and does not silently erase local content.

## Preservation

Keep this first edition unchanged when making a later major edition. The handwritten notes in local storage are not automatically included in the source repository; export them with the time capsule feature. They are not encrypted and may be readable to others using the same browser profile. Browsers may restrict local storage for file URLs; in that case save in the current session and export before closing, or use a local static server.

## Sources and limits

The factual seed material is from the owner's publicly available [website](https://jagdishsah.com.np/), [journey](https://jagdishsah.com.np/about/), [project catalog](https://jagdishsah.com.np/projects/), [NEPSE strategy](https://jagdishsah.com.np/topics/nepse-strategy/), and [digital spaces](https://jagdishsah.com.np/spaces/), reviewed on 29 December 2026. Project status is as described there, not a new audit. Curatorial text, design and philosophical prompts are Seria's original interpretation. No private conversation transcripts, contact details, portfolios or investment records are included, and no changes are made to the original website or its repositories.

## Testing

```sh
node --test tests/*.test.cjs
```
The tests cover entry validation, dates, snapshot integrity, merge behavior, filtering curated data, and unsaved-draft protection. The draft regression tests execute the actual event handlers against a simulated DOM, not a full browser. No external packages required.

Optional browser smoke test: with Playwright and Chromium installed, run `node tests/browser-smoke.cjs`. Set `CHROMIUM_PATH` for a system installation. This test exercises offline interactions, persistence, import/export, and mobile-width overflow. The development runtime lacked a working Chromium executable, so the browser smoke test was prepared but not executed successfully here.
