# Every Silence Is an Editor

Room 015 · 2 January 2027

The original, fictional passage contains 88 words. Two precomposed erasure readings keep different words in their original order. The text never changes: the editor can only choose which words remain and where a line ends. Either curated interpretation is available, or begin with an empty page.

Open `index.html` directly in a modern browser. No external assets, libraries, account, network requests or persistent storage. A native word button toggles inclusion; arrow keys, Home and End move focus across the original word order; Space or Enter toggles; Shift+Enter or the line-ending button adds or removes a break. Veiling is reversible and does not change a selection. Undo/redo retain the last 100 edits within a visit. The resulting plain text can be copied or downloaded; if Clipboard API access fails, a selectable text box is provided instead. The original passage is readable with JavaScript disabled.

This is closer to erasure poetry than to a model of authorial intent. It demonstrates how an editor can assemble different readings from real source words, not that either interpretation is necessarily the author's intended meaning. The passage and both readings were written specifically for this experiment; they do not describe a real person.

Run `node --test experiments/erasure/test.js` from the repository root. Ten tests check lossless tokenization, literal subsequence constraints, exact preset output, repeated-word indexing, bounded selections, reversible edits, line break semantics and invalid phrase rejection. Browser smoke checks are recorded separately when performed.
