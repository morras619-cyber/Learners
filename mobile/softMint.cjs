// The Soft Mint colours (founder approval, 2 January 2027), for every learner screen in the one
// look: the phone's only place for them. They are the website's own
// (src/components/sketch/sketch.module.css, .paper); src/components/sketch/soft-mint.test.ts
// keeps the two the same.
const MINT = Object.freeze({
  // Surfaces, line icons and buttons; then words, and quieter words.
  ink: "#105b56",
  text: "#124d48",
  inkSoft: "#2f5f5b",
  paper: "#fafaf6",
  mint1: "#def3ec",
  mint2: "#c2e9de",
  mint3: "#9ad9ca",
  grid: "rgba(56, 126, 114, 0.05)",
  dot: "rgba(33, 92, 81, 0.13)",
  // A quiet line between things, and the edge of something to tap or type in.
  line: "rgba(23, 73, 54, 0.14)",
  edge: "#739a92",
  gold: "#efc36c",
  tape: "rgba(230, 214, 172, 0.7)",
  amber: "#efaf47",
  coral: "#e58b73",
  tealPin: "#1e7069",
  lavender: "#8b80e8",
  focus: "#215e99",
  noteMint: "#c2e8dd",
  noteAmber: "#ffe4ab",
  noteLavender: "#e4ddf5",
  noteCoral: "#f8d9ce",
  noteSky: "#d7e9f3",
  noteYellow: "#f9edbc",
});
/** The curves behind the top of a page, drawn on 390 x 310. */
const CURVES = Object.freeze([
  { fill: MINT.mint1, d: "M0 0H390V283Q240 180 0 259Z" },
  { fill: MINT.mint2, d: "M390 30C240 55 293 195 102 245L390 288Z" },
  { fill: MINT.mint3, d: "M390 106C315 118 323 198 185 248L390 280Z" },
]);
const CURVE_LINE = "M390 52C265 75 296 210 110 246";
module.exports = { MINT, CURVES, CURVE_LINE };
