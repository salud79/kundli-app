# First-marriage month audit

Run `node marriage-holdout.cjs` at dd35c6e. The 19 variants come from 759f1d7. The original ten cases are excluded. The 100 additional public figures include 68 Astro-Databank AA records and 32 A records. Each row in [the sample](marriage-holdout.json) links to birth and wedding references. These are published records, with varying source quality. The sample is weighted toward Western entertainment and public life.

The chart check compares tropical Sun, Moon and Ascendant with published positions. The maximum absolute deviation was 0.01877 degrees (rounded up). A hit means at least one sampled day in the recorded first wedding month qualified. The calendar runs from the 18th birthday to the day before the 45th birthday, including partial months and periods after marriage. Daily sampling at noon UTC may miss very short overlaps. Months use the published local wedding label. Joint conditions must hold at the same sample instant.

Control assigns each chart the first-marriage age in whole calendar months of each of the other 99 people. The 9,900 comparisons share observations. The control estimates incidental overlap for this sample. Coverage averages each person's share of selected months.

| Method | Hits / 100 | AA hits / 68 | Coverage | Control | No months / 100 |
|---|---:|---:|---:|---:|---:|
| X12 | 87 | 62 | 83.99% | 84.11% | 0 |
| X13_MD | 3 | 3 | 5.32% | 5.26% | 43 |
| X13_AD | 6 | 3 | 6.23% | 6.03% | 6 |
| X13_PD | 6 | 4 | 6.67% | 6.46% | 0 |
| X14_MD | 16 | 11 | 12.65% | 13.28% | 40 |
| X14_AD | 12 | 9 | 10.57% | 10.61% | 1 |
| X14_PD | 13 | 10 | 14.17% | 14.36% | 0 |
| AV_star | 2 | 0 | 4.61% | 4.41% | 0 |
| AV_sign | 13 | 8 | 8.79% | 9.49% | 0 |
| AV_lord | 28 | 23 | 23.64% | 24.1% | 0 |
| AV_any | 37 | 28 | 33.73% | 34.61% | 0 |
| double | 43 | 29 | 41.41% | 42.43% | 0 |
| jaimini | 89 | 61 | 91.96% | 91.56% | 0 |
| KP | 21 | 15 | 17.42% | 16.89% | 32 |
| Phala_any | 89 | 62 | 87.02% | 87.23% | 0 |
| Phala_all | 0 | 0 | 0.67% | 0.74% | 84 |
| Phala_double | 39 | 27 | 35.39% | 35.83% | 0 |
| Phala_AV | 33 | 24 | 28.7% | 29.05% | 0 |
| joint | 2 | 0 | 1.9% | 1.89% | 44 |

X12–14 refer to Phaladeepika chapter 10. MD, AD and PD use major, sub and sub-sub periods respectively. AV uses the existing Venus Ashtakavarga and Shodhyapinda. Double denotes Jupiter and Saturn. Phala_any and Phala_all use the three verses with major periods where applicable. Joint requires Phala_any, AV_any, double transit, Chara and the experimental KP screen simultaneously. See [method definitions](marriage-methods.cjs).

The largest observed advantage over control was 4.11 percentage points for the KP variant across 19 comparisons. This exploratory comparison does not establish predictive reliability. No rule was promoted to production.
