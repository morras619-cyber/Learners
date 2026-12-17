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
module.exports = { diagnosticAnswer, checkupView };
