// Diagnostic answers are transmitted verbatim; the server alone marks them.
function diagnosticAnswer(question, value, notSure = false) {
  if (notSure) return { answer: "", notSure: true };
  if (!question || typeof value !== "string") return null;
  const answer = value.trim();
  if (!answer || answer.length > 50) return null;
  if (question.type === "multiple_choice")
    return question.choices?.some((c) => c.key === answer) ? { answer } : null;
  if (question.type === "numeric") return /^\d{1,7}$/.test(answer) ? { answer } : null;
  if (question.type === "fraction")
    return /^(?:\d{1,7} )?\d{1,7}\/\d{1,7}$/.test(answer) ||
      (question.allowWhole && /^\d{1,7}$/.test(answer))
      ? { answer }
      : null;
  return null;
}
function checkupView(data, sessionId, topicId) {
  if (
    data?.version !== 1 ||
    data.sessionId !== sessionId ||
    data.topicId !== topicId ||
    data.kind !== "checkup" ||
    data.help !== null ||
    !Number.isInteger(data.index) ||
    !Number.isInteger(data.total) ||
    data.index < 0 ||
    data.total < 1 ||
    data.index > data.total ||
    typeof data.completed !== "boolean" ||
    (!data.completed &&
      (!data.current ||
        data.index >= data.total ||
        !["numeric", "fraction", "multiple_choice"].includes(data.current.type)))
  )
    throw Error("invalid_response");
  return data;
}
/**
 * The last screen of a check-up in the server's words, the same for every child, and the practice
 * it offers next (null: none may be offered now). An older server sends neither.
 */
function checkupEnd(view, lang) {
  const text = (x) => typeof x === "string" && x.length > 0 && x.length <= 300;
  const { end, practise } = view ?? {};
  const said = text(end?.title) && Array.isArray(end.lines) && end.lines.every(text);
  return {
    title: said ? end.title : ["Check-up finished!", "Klaar!"][lang ? 1 : 0],
    lines: said ? end.lines : [],
    practise:
      text(practise?.label) && text(practise.subjectCode)
        ? { label: practise.label, subjectCode: practise.subjectCode }
        : null,
    stop: ["Stop for now", "Stop vir eers"][lang ? 1 : 0],
  };
}
/**
 * Decision 271: the "How did you choose your answer?" question the server may send after a
 * check-up answer (`reasonAsk`), checked. Null when there is none or it is malformed (the
 * check-up then simply carries on). Only codes and labels: never right or wrong.
 */
function reasonAskOf(result, index) {
  const ask = result?.reasonAsk;
  if (!ask || !Array.isArray(ask.choices) || !ask.choices.length || ask.choices.length > 8)
    return null;
  const ok = ask.choices.every(
    (c) =>
      typeof c?.code === "string" &&
      /^[a-z_]{1,40}$/.test(c.code) &&
      typeof c.label === "string" &&
      c.label.length > 0 &&
      c.label.length <= 120,
  );
  return ok ? { index, choices: ask.choices.map((c) => ({ code: c.code, label: c.label })) } : null;
}
/** The words around the reason question (src/i18n/reason-en.ts and reason-af.ts). */
const REASON_WORDS = [
  {
    title: "How did you choose your answer?",
    intro: "Tap the one that fits best. It helps me teach you.",
    skip: "Skip",
    thanks: "Thank you for telling me!",
  },
  {
    title: "Hoe het jy jou antwoord gekies?",
    intro: "Tik die een wat die beste pas. Dit help my om jou te leer.",
    skip: "Slaan oor",
    thanks: "Dankie dat jy my vertel het!",
  },
];
/** Short labels, so the question fits one phone screen (src/i18n/reason-short.ts). */
const SHORT_REASONS = [
  {
    looked_at_top_numbers: "The top numbers",
    looked_at_bottom_numbers: "The bottom numbers",
    pictured_it: "A picture in my head",
    guessed: "I guessed",
    not_sure: "I'm not sure",
  },
  {
    looked_at_top_numbers: "Die boonste getalle",
    looked_at_bottom_numbers: "Die onderste getalle",
    pictured_it: "’n Prent in my kop",
    guessed: "Ek het geraai",
    not_sure: "Ek is nie seker nie",
  },
];
const shortReason = (c, lang) => SHORT_REASONS[lang ? 1 : 0][c.code] ?? c.label;
module.exports = {
  SHORT_REASONS,
  shortReason,
  diagnosticAnswer, checkupView, checkupEnd, reasonAskOf, REASON_WORDS };
