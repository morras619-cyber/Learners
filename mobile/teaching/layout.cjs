// Pure responsive geometry for TeachingScene (WUI5d, refined in WUI6 after design review),
// following the founder-approved Wraggies universal design standard
// (docs/standards/wraggies-universal-design-standard.md). One scene, three arrangements, chosen
// from the available window, never from the device name:
//   stack - one column (phone portrait, narrow browser, tablet portrait)
//   split - the question desk beside one lesson card (landscape phone and tablet, desktop)
//   wide  - the same two panels with room inside the lesson card for the picture and its
//           reasons and action side by side (ultrawide)
// The picture, the reasons ("Look", "Keep", "Clue") and the action always sit together in one
// lesson card, so what to look at and what to do stay connected. On narrow portrait screens
// the chalkboard desk is a slim strip so the maths stays near the top. Content widths are
// bounded so lines stay readable, and touch targets never drop below 48.

const FORMATS = {
  "phone-portrait": { width: 390, height: 844 },
  "phone-landscape": { width: 844, height: 390 },
  "tablet-portrait": { width: 768, height: 1024 },
  "tablet-landscape": { width: 1024, height: 768 },
  desktop: { width: 1440, height: 900 },
  ultrawide: { width: 2560, height: 1080 },
};
// Further sizes named by the standard: compact phones, mobile browser, square split-screen.
const EXTRA = {
  "compact-portrait": { width: 320, height: 568 },
  "compact-landscape": { width: 568, height: 320 },
  "mobile-browser": { width: 360, height: 800 },
  "split-square": { width: 800, height: 800 },
  "narrow-browser": { width: 1024, height: 700 },
};

const MIN_TOUCH = 48;

function formatOf(width, height) {
  const short = Math.min(width, height);
  const landscape = width > height;
  if (width >= 1920 && width / height >= 2.1) return "ultrawide";
  if (short < 600) return landscape ? "phone-landscape" : "phone-portrait";
  if (width >= 1280 && short >= 800) return "desktop";
  return landscape ? "tablet-landscape" : "tablet-portrait";
}

function layout({ width, height }) {
  const w = Math.max(280, Math.floor(width));
  const h = Math.max(280, Math.floor(height));
  const format = formatOf(w, h);
  const landscape = w > h;
  const short = Math.min(w, h);
  const pad = short < 400 ? 12 : short < 600 ? 16 : 24;
  const gutter = short < 600 ? 12 : 20;
  const arrangement = w >= 1800 && w / h >= 1.9 ? "wide" : landscape && w >= 560 ? "split" : "stack";
  const bound = { stack: 720, split: 1320, wide: 2000 }[arrangement];
  const content = Math.min(w - 2 * pad, bound);
  let columns;
  if (arrangement === "stack") columns = [{ role: "all", width: content }];
  else {
    const question = Math.max(230, Math.round((content - gutter) * (arrangement === "wide" ? 0.34 : 0.42)));
    columns = [
      { role: "question", width: question },
      { role: "lesson", width: content - gutter - question },
    ];
  }
  const lesson = columns.at(-1).width;
  // Inside the lesson card (13px padding each side): picture above its reasons and action, or
  // beside them when the card is wide enough for both to stay comfortable.
  const inner = lesson - 26;
  const row = inner >= 860;
  const card = row
    ? { row, visual: Math.round((inner - gutter) * 0.62), side: inner - gutter - Math.round((inner - gutter) * 0.62) }
    : { row, visual: inner, side: inner };
  // Pictures share the height left after the header bar in side-by-side arrangements; in a
  // stack they take a proportion of the width so the question stays near the top.
  const header = short < 400 ? 48 : 56;
  const modelHeight =
    arrangement === "stack"
      ? Math.round(Math.min(card.visual * 0.5, h * 0.3))
      : Math.round(Math.min(card.visual * 0.55, (h - header - 2 * pad) * 0.55));
  // The desk: a slim strip on narrow portrait screens, the compact bar on landscape phones,
  // otherwise the full illustrated chalkboard scene.
  const desk = format === "phone-landscape" ? "compact" : arrangement === "stack" && w < 600 ? "slim" : "full";
  const big = short >= 600;
  return {
    format,
    arrangement,
    width: w,
    height: h,
    pad,
    gutter,
    content,
    columns,
    card,
    desk,
    modelHeight: Math.max(96, modelHeight),
    key: Math.max(MIN_TOUCH, Math.min(64, Math.floor((card.side - 3 * 8) / 4))),
    touch: big ? 56 : MIN_TOUCH,
    type: {
      body: big ? 20 : short < 400 ? 17 : 18,
      title: big ? 26 : short < 400 ? 20 : 22,
      math: big ? 36 : short < 400 ? 26 : 30,
    },
  };
}

module.exports = { FORMATS, EXTRA, MIN_TOUCH, formatOf, layout };
