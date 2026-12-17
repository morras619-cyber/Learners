// Pure responsive geometry for TeachingScene (WUI5d), following the founder-approved
// Wraggies universal design standard (docs/standards/wraggies-universal-design-standard.md).
// One scene, three arrangements, chosen from the available window, never from the device name:
//   stack  - one column (phone portrait, narrow browser, tablet portrait)
//   split  - picture and maths beside the question and its action (landscape phone/tablet,
//            desktop)
//   triple - question | picture and maths | action and desk (ultrawide)
// Content widths are bounded so lines stay readable, and touch targets never drop below 48.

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
  const arrangement = w >= 1800 && w / h >= 1.9 ? "triple" : landscape && w >= 560 ? "split" : "stack";
  const bound = { stack: 720, split: 1320, triple: 2000 }[arrangement];
  const content = Math.min(w - 2 * pad, bound);
  let columns;
  if (arrangement === "stack") columns = [{ role: "all", width: content }];
  else if (arrangement === "split") {
    const visual = Math.round((content - gutter) * 0.56);
    columns = [
      { role: "visual", width: visual },
      { role: "side", width: content - gutter - visual },
    ];
  } else {
    const inner = content - 2 * gutter;
    const visual = Math.round(inner * 0.42);
    const question = Math.round((inner - visual) / 2);
    columns = [
      { role: "question", width: question },
      { role: "visual", width: visual },
      { role: "side", width: inner - visual - question },
    ];
  }
  const visualWidth = columns.find((c) => c.role !== "question" && c.role !== "side").width;
  // Pictures share the height left after the header bar in side-by-side arrangements; in a
  // stack they take a proportion of the width so the question stays near the top.
  const header = short < 400 ? 48 : 56;
  const modelHeight =
    arrangement === "stack"
      ? Math.round(Math.min(visualWidth * 0.5, h * 0.3))
      : Math.round(Math.min(visualWidth * 0.55, (h - header - 2 * pad) * 0.55));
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
    modelHeight: Math.max(96, modelHeight),
    key: Math.max(MIN_TOUCH, Math.min(64, Math.floor((columns.at(-1).width - 3 * 8) / 4))),
    touch: big ? 56 : MIN_TOUCH,
    type: {
      body: big ? 20 : short < 400 ? 17 : 18,
      title: big ? 26 : short < 400 ? 20 : 22,
      math: big ? 36 : short < 400 ? 26 : 30,
    },
  };
}

module.exports = { FORMATS, EXTRA, MIN_TOUCH, formatOf, layout };
