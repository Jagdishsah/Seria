# The Midnight That Wasn’t

**Experiment 007 · Civil time**

An interactive civil-clock reconstruction of Nepal’s unusual New Year in 1986. Advance one second: UTC continues normally, while local time advances from 23:59:59 to 00:15:00. Compare the ordinary 2027 midnight.

## Source and scope

[The IANA timezone database](https://data.iana.org/time-zones/tzdb/asia), Nepal section (`Asia/Kathmandu`), records a change from +05:30 to +05:45 at the start of 1986. Specifically:

| Preset | UTC just before | UTC at boundary | Nepal just before | Nepal at boundary |
|---|---|---|---|---|
| 1986 | 1985-12-31 18:29:59 | 1985-12-31 18:30:00 | 1985-12-31 23:59:59 | 1986-01-01 00:15:00 |
| 2027 | 2026-12-31 18:14:59 | 2026-12-31 18:15:00 | 2026-12-31 23:59:59 | 2027-01-01 00:00:00 |

The model uses two explicit UTC instants, constant offsets on either side, integer seconds and a ±120-second display window. It is deliberately not a general timezone or BS calendar converter. It does not model relativity or leap seconds. The minute tiles are local civil labels, not equally spaced elapsed instants. The dashed labels 00:00–00:14:59 did not occur for the modeled 1986 transition, while elapsed instants were continuous. The predecessor of the display window is also modeled for one-second comparisons.

## Run and verify

Open index.html locally or via the laboratory homepage. No external runtime assets, timezone service, storage or data fetches. The controls are native inputs and buttons; current values and skipped labels have text alternatives.

From the repo root:

`node --test experiments/midnight/test.js`

Seven tests verify the exact UTC/local boundary labels, continuity across 482 pairs, skipped-minute absence, all 482 displayed offsets/labels against Node’s Intl IANA timezone formatter, invalid inputs and simulated DOM controls. Python zoneinfo also independently confirmed both boundary instants. Live desktop Chrome verified the 1986 and 2027 boundary buttons, preset switch, keyboard Left on the slider, rendered skipped/selected labels, and navigation to and from the lab homepage. All 56 repository tests passed. Narrow-screen and offline browser runs were not completed.
