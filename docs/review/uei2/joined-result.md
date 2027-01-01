# The joined UEI version against the app before it (issue #6, FD-0126, FD-0127)

1 January 2027. Made-up children only. This says what the software concludes, never that a real child learns more.

- **Before:** the app on the shared preview, commit `71b1937`, content version `5425d6ab…`.
- **Joined:** commit `fa778db`, content version `e4cbaefa…`, every new switch off, as the preview would run it.
- **Cases:** the 24 open development cases, then the 48 sealed cases, played once on each version after the joined version was finished. Nobody has opened the
  sealed file; only group totals were read. Both Brain settings were played (v4.3, and v4.3-b51-joined as on the preview); they gave the same changes.

## What changed

**Only one thing: what the parent's evening note says about a mix-up in Afrikaans plurals.** Times the reason shown was right or wrong:

| Reason named for the parent               | Development, before | joined | Sealed, before | joined |
| ----------------------------------------- | ------------------: | -----: | -------------: | -----: |
| Right                                     |                   4 |      0 |              4 |      1 |
| Wrong                                     |                   2 |      0 |              3 |      0 |
| Not named though there was one, or unseen |                rest |   rest |              5 |      9 |

The cause is the safety fix S2: the note now needs the same proof as the parent's topic page (the child's own work, twice, in two rounds, still recent).
**The price is plain: five wrong reasons are gone, and seven right ones too.** About plurals the parent
now hears a reason less often, and in these cases it was never a wrong one.

## What did not change

Everything else is identical, in both sets: finding a difficulty, when help comes, forgetting, later checks, the number of questions a day.
**So this version is more careful, not better at finding difficulties.** What the sealed cases still show:

- **Comparing decimals:** 4 of 20 children are called strong wrongly. The corrected questions are not in this version.
- **Reasons elsewhere are still sometimes wrong:** in 2 of the 20 decimals cases and 4 of the 8 fractions cases, as before.
- **Afrikaans plurals:** 1 of 14 difficulties is missed, and 3 are not known yet; 6 were over before the app knew them.
- **Plurals, later checks:** 29 later checks were asked (28 with the preview's setting) and the app concluded nothing from them. Closing that loop is the shared step (`docs/specs/uei-scale-plan.md`).
- **The same explanation again:** it came back in 8 of the 20 plurals cases (9 with the preview's setting).

The sealed set has now been used once. Any next claim from sealed cases needs a new set, written by someone who does not know these results.
