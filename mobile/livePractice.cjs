// Encode only the child's selection. This module has no marking keys or scoring rules.
const single = new Set(["choose_one", "best_explanation", "word_bank", "true_false"]);
function answerFor(question, selection) {
  const { text = "", keys = [], pairs = {} } = selection;
  if (question.type === "numeric") return /^\d{1,7}$/.test(text) ? text : null;
  if (question.type === "multiple_choice")
    return keys.length === 1 &&
      typeof keys[0] === "string" &&
      /^(0|[1-9]\d*)$/.test(keys[0]) &&
      question.choices?.[Number(keys[0])] !== undefined
      ? keys[0]
      : null;
  if (question.type !== "tap") return null;
  const tap = question.tap;
  if (!tap) return null;
  const options = (tap.options || []).map((o) => o.key);
  const valid = keys.every((k) => options.includes(k)) && new Set(keys).size === keys.length;
  if (single.has(tap.format)) return valid && keys.length === 1 ? keys[0] : null;
  if (tap.format === "spell")
    return /^\p{L}{1,20}$/u.test(text.normalize("NFC")) ? text.normalize("NFC") : null;
  if (tap.format === "match") {
    const targets = (tap.targets || []).map((o) => o.key);
    const chosen = options.map((k) => pairs[k]);
    if (
      !options.length ||
      chosen.some((k) => !targets.includes(k)) ||
      new Set(chosen).size !== chosen.length
    )
      return null;
    const encoded = options.map((k) => k + ":" + pairs[k]).join(",");
    return encoded.length <= 50 ? encoded : null;
  }
  if (!valid || !keys.length) return null;
  if (tap.format === "order" && keys.length !== options.length) return null;
  if (!["choose_all", "order", "build_word"].includes(tap.format)) return null;
  const encoded = keys.join(",");
  return encoded.length <= 50 ? encoded : null;
}
function supported(question) {
  if (!question || (question.visual && !question.visualText)) return false;
  if (question.type === "numeric" || question.type === "multiple_choice") return true;
  const tap = question.tap;
  if (question.type !== "tap" || !tap) return false;
  // Only allow picture-only options if the server supplies the actual picture for each.
  if (tap.picture && (typeof tap.picture.emoji !== "string" || !tap.picture.emoji)) return false;
  if (
    tap.showWords === false &&
    (!tap.options?.length || tap.options.some((o) => typeof o.emoji !== "string" || !o.emoji))
  )
    return false;
  return (
    single.has(tap.format) ||
    ["choose_all", "order", "match", "spell", "build_word"].includes(tap.format)
  );
}
/**
 * Whether an option's word is hidden: only when the question hides picture words
 * (showWords: false) AND the option has a picture to show instead. A word-only option (letters,
 * words to read) always shows its word, or the button would be blank (A-SAF-5, 24 Dec 2026).
 */
function optionWordHidden(tap, option) {
  return tap?.showWords === false && Boolean(option?.emoji);
}

/**
 * Which way of explaining a lesson shows (its server sends `way`): the first one, and after "Another
 * way" the other. Null where the server did not say: then nothing is told with the answer either.
 */
const WAYS = ["lesson", "second_way"];
const wayOpened = (data) => (WAYS.includes(data?.way) ? { first: data.way, now: data.way } : null);
const wayChanged = (way, second) =>
  way && { ...way, now: second ? WAYS.find((w) => w !== way.first) : way.first };

module.exports = { answerFor, supported, optionWordHidden, wayOpened, wayChanged };
