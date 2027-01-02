// The one learner look (Soft Mint, SketchParts.js) for the pages where a child works: questions,
// check-ups, tests, lessons and centres. Each page keeps its own styles for when the server's
// intelligent home is off; with it on, these are laid over them, under the same names.
import { StyleSheet } from "react-native";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { INK, INK_SOFT, OFF, OFF_TEXT, PAPER, TEXT, useSketch } from "./SketchParts";
const { MINT } = require("./softMint.cjs");

const BLACK = "NunitoSans_800ExtraBold";
const BOLD = "NunitoSans_700Bold";
// Help the child may ask for: lavender with a dashed edge, never the colour of an answer.
const help = {
  borderWidth: 1.5,
  borderStyle: "dashed",
  borderColor: MINT.lavender,
  borderRadius: 10,
  backgroundColor: "#f7f5fe",
};
// A white sheet with a gold edge, as the main message of the home page.
const sheet = {
  borderLeftWidth: 5,
  borderLeftColor: MINT.gold,
  borderRadius: 3,
  borderBottomRightRadius: 15,
  backgroundColor: "#fff",
  padding: 18,
  shadowColor: "#453320",
  shadowOpacity: 0.08,
  shadowRadius: 9,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
};
// Every answer and every button looks the same, until the child chooses one.
const button = {
  minHeight: 52,
  justifyContent: "center",
  borderWidth: 1.5,
  borderColor: MINT.edge,
  borderRadius: 10,
  backgroundColor: "#fff",
  paddingVertical: 10,
  paddingHorizontal: 14,
};
const mint = StyleSheet.create({
  root: {
    flex: 1,
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    gap: 16,
    padding: 16,
    backgroundColor: "transparent",
  },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  // What a question stands on: always plain white, so nothing lies behind the words.
  sheet,
  card: { ...sheet, gap: 14 },
  // A part of a sheet, without an edge of its own.
  inner: {
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: MINT.line,
    paddingTop: 12,
  },
  title: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 24, lineHeight: 30, color: TEXT },
  heading: { fontFamily: BLACK, fontSize: 23, lineHeight: 30, color: TEXT },
  label: { fontFamily: BLACK, fontSize: 17, lineHeight: 23, color: TEXT },
  body: { fontFamily: BOLD, fontSize: 17, lineHeight: 24, color: INK_SOFT },
  notice: { fontFamily: BOLD, fontSize: 14, color: INK_SOFT, textAlign: "center" },
  topic: { fontFamily: BLACK, fontSize: 15, color: INK_SOFT, textAlign: "center" },
  button,
  buttonText: { fontFamily: BLACK, fontSize: 17, color: INK, textAlign: "center" },
  primary: { borderColor: INK, backgroundColor: INK },
  primaryOff: OFF,
  primaryOffText: OFF_TEXT,
  selected: { borderColor: INK, borderWidth: 2.5, backgroundColor: MINT.mint1 },
  input: {
    borderWidth: 1.5,
    borderColor: INK,
    borderRadius: 10,
    backgroundColor: "#fff",
    padding: 12,
    fontFamily: BOLD,
    fontSize: 24,
    color: TEXT,
    textAlign: "center",
  },
  key: { ...button, width: "29%" },
  help: { ...help, padding: 12, gap: 8 },
  askHelp: {
    ...button,
    ...help,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  // An opened hint stays as easy to read as before.
  helpOff: {},
  track: {
    flex: 1,
    height: 10,
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: MINT.line,
    backgroundColor: "#fff",
  },
  fill: { height: 10, borderRadius: 6, backgroundColor: INK },
  counter: { fontFamily: BLACK, fontSize: 15, color: INK, textAlign: "center" },
});
// The practice page: the desk with its chalkboard keeps its own picture; a reading question keeps
// its own page (ReadingComprehension.js).
const column = { width: "100%", maxWidth: 860, alignSelf: "center" };
const practice = StyleSheet.create({
  // Behind a reading question: plain paper, so its words never lie on the curves.
  readingRoot: { padding: 0, gap: 0, minHeight: 0, backgroundColor: PAPER },
  root: { flex: 1, gap: 14, padding: 16 },
  progressHeader: { ...column, flexDirection: "row", alignItems: "center", gap: 12 },
  // As high as the question itself (the page around it may scroll).
  sheet: {
    ...sheet,
    ...column,
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: "auto",
    paddingTop: 18,
  },
  card: { ...sheet, ...column, gap: 14 },
  lengthNote: {
    fontFamily: BOLD,
    fontSize: 16,
    color: INK_SOFT,
    textAlign: "center",
    paddingHorizontal: 12,
  },
  deskRoot: { padding: 0, gap: 0, flex: 0, flexGrow: 1 },
  deskHeader: { maxWidth: 1136, paddingHorizontal: 12, minHeight: 52 },
  deskIcon: { color: INK },
  deskTrack: {},
  deskFill: {},
  deskCounter: {},
  desk: {
    flex: 0,
    flexGrow: 1,
    width: "100%",
    maxWidth: 1136,
    alignSelf: "center",
    gap: 8,
    paddingTop: 0,
    paddingHorizontal: 18,
    paddingBottom: 16,
    backgroundColor: "#fff",
  },
  // The answers of a question on the desk or beside a text.
  choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 56,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: MINT.edge,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  choiceSelected: { borderColor: INK, borderWidth: 2.5, backgroundColor: MINT.mint1 },
  choiceText: { flex: 1, fontFamily: BOLD, fontSize: 18, lineHeight: 24, color: TEXT },
  softChoice: { marginTop: 8 },
  check: {
    minHeight: 52,
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: INK,
    padding: 10,
  },
  inactive: OFF,
  inactiveText: OFF_TEXT,
  guide: mint.askHelp,
  guideLabel: { flexShrink: 1, fontFamily: BLACK, fontSize: 17, color: INK },
  link: help,
  firstMove: { ...help, padding: 12 },
  // After a check on your own: each question again, with a quiet line between them.
  oneAnswer: { gap: 4, borderTopWidth: 1, borderTopColor: MINT.line, paddingTop: 12 },
  answered: { fontFamily: BOLD, fontSize: 17, lineHeight: 24, color: TEXT },
});
// A topic's own page, and the cards on the list of subjects.
const topic = StyleSheet.create({
  root: { gap: 14 },
  panel: { ...sheet, gap: 14 },
  diagnostic: mint.inner,
  heading: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 20, lineHeight: 26, color: TEXT },
  label: { fontFamily: BLACK, fontSize: 17, lineHeight: 23, color: INK, textAlign: "center" },
  button: { ...button, borderColor: INK, backgroundColor: MINT.mint1 },
  row: { ...button, flexDirection: "row", alignItems: "center" },
  notice: {},
  // ChallengeCard.js and OpenPractice.js
  challenge: { ...button, flexDirection: "row", alignItems: "center", gap: 12 },
  group: { ...sheet, gap: 10 },
  round: { ...button, flexDirection: "row", alignItems: "center", gap: 10 },
  name: { fontFamily: BLACK, fontSize: 17, lineHeight: 22, color: TEXT },
  track: {
    flex: 1,
    minWidth: 20,
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: MINT.mint1,
  },
  fill: { height: 10, borderRadius: 5, backgroundColor: INK },
  progress: { fontFamily: BOLD, fontSize: 15, color: INK_SOFT },
});
const TALL = { minHeight: 64 };

/** The styles of one page in this look, for each grade group: `old`, then these, then `more`. */
export function mintLook(old, more = {}) {
  const look = { ...old, ...mint, ...more };
  // Grades 1-3: larger things to tap.
  const young = { ...look };
  for (const name of [
    "button",
    "key",
    "askHelp",
    "guide",
    "check",
    "choice",
    "row",
    "round",
    "challenge",
  ])
    if (look[name]) young[name] = [look[name], TALL];
  return { young, middle: look, senior: look };
}

export const practiceLook = (old) =>
  mintLook(old, {
    ...practice,
    // The bar of a reading page is as wide as the page, also on a very wide screen.
    readingHeader: { ...old.readingHeader, maxWidth: "100%" },
  });
export const topicLook = (old) => mintLook(old, topic);

/** The page's styles for this child: `old` with the intelligent home off. */
export function useLook(old, looks) {
  const grades = useSketch();
  return grades ? looks[grades] : old;
}
