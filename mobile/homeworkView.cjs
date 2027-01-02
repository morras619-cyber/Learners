/**
 * The Homework Helper on the phone (LE6.27): checks the server's replies and puts together only
 * what the child typed. The server reads the sum, helps and marks; it never sends the right
 * answer, and the phone keeps nothing. A malformed reply throws "invalid_response".
 */
const KINDS = ["whole", "remainder", "fraction", "decimal"];
const STATUS = ["unreadable", "right", "wrong"];
const text = (v) => typeof v === "string" && v.length > 0;
const must = (ok, data) => {
  if (!ok) throw Error("invalid_response");
  return data;
};
const NEEDED = [
  "ask",
  "extraKeys",
  "read",
  "isThis",
  "yes",
  "no",
  "exampleTitle",
  "showAnother",
  "exampleWhy",
  "yourTurn",
  "answer",
  "whole",
  "top",
  "bottom",
  "leftOver",
  "check",
  "another",
  "practise",
];

/** GET homework: the page's words and signs. */
const homeworkView = (d) =>
  must(
    d?.version === 1 &&
      NEEDED.every((k) => text(d.words?.[k])) &&
      Array.isArray(d.signs) &&
      d.signs.every(text) &&
      Number.isInteger(d.maxLength),
    d,
  );
/** A kind "not now" ({ok: false, say}) is an answer too, for every question asked. */
const refused = (d) => d?.version === 1 && d.ok === false && text(d.say);
const readView = (d) =>
  must(refused(d) || (d?.version === 1 && d.ok && text(d.shown) && KINDS.includes(d.answer)), d);
const exampleView = (d) =>
  must(
    refused(d) ||
      (d?.version === 1 &&
        d.ok &&
        text(d.prompt) &&
        Array.isArray(d.steps) &&
        d.steps.length > 0 &&
        d.steps.every((s) => text(s?.say) && Array.isArray(s.lines)) &&
        (d.topic === null || (text(d.topic?.id) && text(d.topic.title)))),
    d,
  );
const markView = (d) =>
  must(
    refused(d) ||
      (d?.version === 1 &&
        d.ok &&
        STATUS.includes(d.status) &&
        text(d.say) &&
        typeof d.finished === "boolean"),
    d,
  );

/** The button back to what is still open (null: only the kind words). Older servers send none. */
const OPEN_KINDS = ["checkup", "step", "journey", "practice", "test"];
const openDoor = (d) => {
  const o = refused(d) ? d.open : null;
  if (!o || !OPEN_KINDS.includes(o.kind) || !text(o.id) || !text(o.label)) return null;
  return o.kind === "test" || text(o.topicId) ? o : null;
};

/** A sign tapped into the sum where the child is typing. */
function insertSign(value, at, sign, max) {
  const { start = value.length, end = start } = at || {};
  return (value.slice(0, start) + sign + value.slice(end)).slice(0, max);
}

/** The answer boxes for this kind of sum, by the names of their words. */
const BOXES = {
  whole: ["answer"],
  decimal: ["answer"],
  remainder: ["answer", "leftOver"],
  fraction: ["whole", "top", "bottom"],
};

/** What the child typed in the boxes, as one answer (as the website puts it together). */
function answerText(kind, parts) {
  const [a, b, c] = [0, 1, 2].map((i) => (parts[i] ?? "").trim());
  if (kind === "fraction") return [a, b || c ? `${b}/${c}` : ""].filter(Boolean).join(" ");
  if (kind === "remainder" && b) return `${a} r ${b}`;
  return a;
}

module.exports = {
  homeworkView,
  readView,
  exampleView,
  markView,
  openDoor,
  insertSign,
  BOXES,
  answerText,
};
