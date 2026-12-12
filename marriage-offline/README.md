# Offline annual marriage audit

From the repository root with modern Node (22+), run:

    node marriage-offline/build.cjs
    node marriage-offline/test.cjs

Open NikhilJyoti.html locally in Edge or Chrome. The test writes check.xlsx.
To make the optional Windows launcher from the same directory:

    C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /target:winexe /resource:NikhilJyoti.html,offline /out:NikhilJyoti.exe marriage-offline/NikhilJyoti.cs

## Interpretation

Reanalysis of 124 previously inspected records, not independent validation. Only ten full dates. The 33 rows include variants of the same underlying rules. No rule promoted to production. Original Ashtakavarga and Shodhana functions copied at build time from index.html without edits.

Candidates at original time span age 18 inclusive to 45 exclusive. The 27-year window normally intersects 28 calendar years. Daily midpoint sampling can miss short overlaps. Venus subperiods use continuous intersection. Birth shifts of ±1, 2 and 5 minutes only recheck the recorded year. They cannot establish stability of the entire candidate list.

The five-method joint condition selected the recorded year for 7/124. It returned no year for 53, exactly one for 15 (0 correct), several for 56. Broad X12 selected 27.95 calendar years on average, so its 124/124 inclusion rate does not identify a year.

## Textual choices and limitations

* https://sanskritdocuments.org/doc_z_misc_sociology_astrology/par1120.html — kalatra 31–32. Experimental D9 reading of seventh and ascendant amsha. Count ordinal life years from preceding birthdays. A shared calendar year is an upper bound. No month/day assigned.
* https://sanskritdocuments.org/doc_z_misc_sociology_astrology/phaladIpika.html — X.12–14. Requiring both MD and AD is a sensitivity test.
* https://sanskritdocuments.org/doc_z_misc_sociology_astrology/jAtakaparijAta.pdf — XIV.29 lagna-lord reading. Second-lord and 10/9 alternatives are comparison readings only. MD or AD of the dispositor is an operational assumption.
* See marriage-methods.cjs for modern references. Seventh-only transit targets, exact D9 lord sign, KP cusp restriction, exclusion of zero remainders and additional intersections are exploratory. Venus pair tests interval overlap, not an exact ceremony time.

Freeze the methods before evaluating any new independent cohort. Report abstentions, candidate counts and exact single-year hits separately.
