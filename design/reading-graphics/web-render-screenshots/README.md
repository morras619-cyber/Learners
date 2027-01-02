# Web-render screenshots (not device screenshots)

Made on 14 December 2026 by rendering the real practice screen (`mobile/LivePractice.js` with
`ReadingComprehension.js`) in a desktop browser through react-native-web, in a scratch copy, with a
stand-in server that returned stored questions unchanged:

- Afrikaans: AFRFAL-G6-T1-02-01-Q3 with passage `t1-koerant` (Erfenisdag).
- English: the first `true_false` passage question in `data/questions/enghl/grade6.json`.

Answer options appear in stored order here; the real server shuffles them as before. Sizes:
390x844, 375x667 (small: no foliage or companion), 430x932. The browser fakes the phone layout,
so fonts, shadows and scrolling can differ on a real iPhone or Android phone. Use these for review
alongside the Expo preview, not instead of it.
