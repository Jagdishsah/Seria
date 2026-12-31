# The Letter That Survived

Experiment 008. A fictional dispatch office converts a word from a 16-word codebook into four data bits, adds four check bits, and delivers the message over a controlled bit-flip channel. Tap the received bits, inspect the receiver's parity verdict, and compare its output with the original. The laboratory witness is deliberately separate from the decoder: it knows the original message and noise count, the decoder does not.

Open `index.html` in a modern browser with the adjacent scripts and stylesheet. No downloads or packages, network requests, personal records, or persistence. All word choices, errors and output remain on-device.

## Model

Extended Hamming (8,4), even parity. Data positions are 3, 5, 6, 7 in most-significant-first order. Check positions 1, 2 and 4 cover their binary-index groups and position 8 covers all positions. The three group-check failures form a syndrome. With odd total parity, nonzero syndrome is interpreted as the bit to flip; zero syndrome points to position 8. With even total parity, a nonzero syndrome withholds the word and zero syndrome accepts the word.

The minimum distance is four: all single flips are corrected and all double flips detected. With three or more flips there is no general guarantee; corrections can turn damage into a wrong yet valid codeword and four-bit damage can pass all checks. The code is illustrative, not a communications-system reliability model, general text code, encryption, or guarantee against arbitrary corruption.

## Tests

```sh
node --test experiments/letter/test.js
```

Seven tests cover all 16 clean words, all 128 single errors, all 448 double errors, pairwise minimum distance, explicit three/four-error failures, malformed input/nonmutation, and simulated-DOM controls including flipping, reset, word change and double-error hold. Live desktop Chrome smoke verified the published page, single-bit correction versus unchecked wrong word, double-error hold, changed message, triple-error guarantee warning, reset, and return navigation through the laboratory homepage. No application script error observed during those interactions; the browser extension itself logged unrelated metadata errors. No narrow-screen device or broad browser certification. All art and prose are original.
