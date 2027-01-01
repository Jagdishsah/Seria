# The Gray Between Us
**Experiment 010 · A gallery of doubtful things**

Open `index.html` directly. Four fixed-order visual matching trials place plain, unshaded gray circles on different gray surrounds. Move the right circle's value, record a match or skip it, and compare the encoded values; the proof controls let you remove the difference in surrounds and set the patch colors equal without changing the recorded answer. Two pairs of trials preserve the reference and reverse the surrounds. Records live only in memory.

The gray values are 8-bit equal R/G/B CSS sRGB values, not perceptually uniform lightness or calibrated luminance units. The study does not measure anyone's visual ability, diagnose conditions, control display/lighting/calibration, randomize orders, or establish a population effect. The observations are personal and optional. Keyboard and skip/reveal controls permit non-visual inspection of the exact numeric values. No image assets, external libraries, telemetry or audio.

## Verification
```sh
node --test experiments/gray/test.js
```
Six tests verify all 256 gray encodings, input guards, concealed and revealed presentation, exact equal-color proof, skipped values, paired context reversal, and the simulated UI from adjustment through recording, reveal, result, and restart.

Published desktop Chrome smoke check, 1 January 2027: arrow-key adjustment changed the computed right patch from RGB(152,152,152) to RGB(151,151,151); recording yielded +23 at reference 128. Neutral surrounds matched, equal-patch mode matched encoded patch colors, and reverting surrounds did not alter the recorded answer. Four trials (two skipped) produced four rows with skipped deltas blank; restart reset the trial. Homepage/return navigation worked, desktop had no horizontal overflow or application console errors, and hosted HTML/CSS/JS matched the tested files byte-for-byte. Narrow-screen styles are present but a mobile browser was not tested.
