# Indian first-marriage month audit

Run `node marriage-holdout.cjs --india`. The public [source list](marriage-india.json) contains 14 India-born public figures (12 Rodden A and 2 AA). Each entry pairs an Astro-Databank record with a wedding source. This convenience sample is concentrated in entertainment and sport. The observations are retrospective. Published times can be rounded. Maximum deviation from the published tropical Sun, Moon and ascendant was 0.0177 degrees, rounded up. This checks transcription and calculation, not the accuracy of a reported birth time.

The original 19 definitions are retained. Two additional exploratory readings are reported separately. The Indian run samples at the midpoint of each India civil day from the 18th birthday through the day before the 45th birthday. The earlier 100-person run samples at UTC noon. Coverage averages the fraction of distinct sampled calendar months selected per chart, including partial months. The control compares each chart with the 13 other first-marriage ages in calendar months (182 dependent comparisons). A joint condition must hold at a single sample instant. A hit is any selected day in the recorded wedding month.

## Source review

- [Phaladeepika X.12–14, Sanskrit](https://sanskritdocuments.org/doc_z_misc_sociology_astrology/phaladIpika.html) and [Sastri translation](https://www.wisdomlib.org/hinduism/book/phaladeepika-by-mantreswara-text-and-translation/d/doc1621582.html). X.12 uses Venus or seventh-lord transit relative to the ascendant lord's sign and navamsa. X.13 combines a seventh-house dasha connection with the ascendant lord transiting the seventh. X.14 compares two pairs and uses Jupiter transit. The code tests MD, AD and PD separately. Treating all three levels as independently sufficient is not established by these verses.
- [Jataka Parijata XIV.28–29, Sanskrit](https://sa.wikisource.org/wiki/जातकपारिजातः/सप्तमाष्टमनवमभावफलध्यायः) and [translation, printed page 860](https://astrofoxx.wordpress.com/wp-content/uploads/2018/11/jataka-parijata-vol-3.pdf#page=154). XIV.28 parallels X.14 and supplies no independent vote. In XIV.29 the Sanskrit reading karmayur points to houses 10 and 8, whereas the English rendering gives 10 and 9. JP_10_8 and JP_10_9 test only this clause, in MD/AD order. Neither is promoted based on fit.
- [Brihat Parashara Hora Shastra, seventh-house section](https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par1120.html). Verses 22–32 specify years of life, sometimes more than one. No particular wedding month was inferred from them.
- The numerical strength conventions, zero-remainder convention, Chara and KP variants are experimental. See [implementation and sources](marriage-methods.cjs). The existing Ashtakavarga outputs are read directly.

| Method | Hits / 14 | Coverage | Control | Charts without a window |
|---|---:|---:|---:|---:|
| JP_10_8 | 1 | 1.1% | 0% | 11 |
| JP_10_9 | 0 | 3.12% | 4.4% | 8 |
| X12 | 12 | 86.37% | 84.62% | 0 |
| X13_MD | 3 | 7.82% | 7.14% | 2 |
| X13_AD | 1 | 6.04% | 5.49% | 2 |
| X13_PD | 1 | 7.67% | 4.95% | 0 |
| X14_MD | 2 | 7.76% | 6.59% | 6 |
| X14_AD | 3 | 8.7% | 7.69% | 0 |
| X14_PD | 2 | 11.41% | 8.79% | 0 |
| AV_star | 0 | 4.66% | 4.4% | 0 |
| AV_sign | 2 | 9.1% | 7.69% | 0 |
| AV_lord | 3 | 17.32% | 10.44% | 0 |
| AV_any | 4 | 28.59% | 21.98% | 0 |
| double | 8 | 40.73% | 42.86% | 0 |
| jaimini | 14 | 93.52% | 94.51% | 0 |
| KP | 2 | 21.67% | 19.23% | 4 |
| Phala_any | 12 | 88.31% | 86.26% | 0 |
| Phala_all | 0 | 0.24% | 0.55% | 11 |
| Phala_double | 7 | 35.19% | 36.81% | 0 |
| Phala_AV | 3 | 25.21% | 19.23% | 0 |
| joint | 1 | 2.7% | 1.1% | 5 |

Chara selected 93.52% of months. The joint rule selected 2.70% and captured one wedding. Neither result establishes reliable month-level prediction. These observations do not determine the production rule set.
