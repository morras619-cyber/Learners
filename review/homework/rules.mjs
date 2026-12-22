// Keep the original transcription editable. Never evaluate an expression.
const marker =
  /^\s*(?:\(\d{1,3}\)(?=\s|$)|\d{1,3}\.(?=\s|$)|(?:\d{1,3}|[a-z])\))\s*/i;
export function segment(tsv) {
  const lines = new Map();
  for (const row of tsv.split("\n")) {
    const f = row.split("\t");
    if (f[0] !== "5" || !f[11]?.trim()) continue;
    const key = f.slice(1, 5).join(".");
    if (!lines.has(key)) lines.set(key, []);
    lines.get(key).push({
      x: +f[6],
      w: +f[8],
      h: +f[9],
      low: +f[10] < 75,
      s: f[11].trim(),
    });
  }
  const items = [];
  for (const line of lines.values()) {
    let last, part;
    for (const word of line) {
      if (!last || (marker.test(word.s) && word.x - last.x - last.w > word.h)) {
        part = { text: "", low: false };
        items.push(part);
      }
      part.text += (part.text ? " " : "") + word.s;
      part.low ||= word.low;
      last = word;
    }
  }
  // Join only continuations that complete a known task. Never concatenate
  // unrelated prose, ingredients or a page of low-confidence fragments.
  const result = [];
  for (let i = 0; i < items.length; i++) {
    const first = items[i];
    let text = first.text,
      low = first.low;
    if (!interpret(text) && /[a-z]{2}/i.test(text)) {
      for (let j = i + 1; j < Math.min(items.length, i + 3); j++) {
        const next = items[j];
        if (marker.test(next.text) || interpret(next.text)) break;
        text += " " + next.text;
        low ||= next.low;
        if (interpret(text)) {
          i = j;
          break;
        }
      }
    }
    result.push(text !== first.text && interpret(text) ? { text, low } : first);
  }
  return result;
}

// Recognition, task eligibility and learner confirmation are separate.
export function reviewable(lines) {
  const numbered = lines.some(({ text }) => /^\d{1,3}\.\s/.test(text));
  const accepted = lines.filter(
    ({ text }) => !(numbered && /^\d{1,3}\.\d/.test(text)) && interpret(text),
  );
  // A single accidental calculation in a badly garbled page is unsafe.
  if (accepted.every((x) => x.low) && accepted.length * 2 < lines.length)
    return [];
  return accepted;
}
export function interpret(raw) {
  if (raw.length > 350) return null;
  const s = raw.trim().replace(marker, "").toLowerCase().replace(/\s+/g, " ");
  const group = s.match(
    /^(?:there are |daar is )?(\d+) (bags|boxes|sakke|bokse) (?:with |met )?(\d+) (apples|marbles|appels|albasters) (?:each|elk)\. (how many (?:apples|marbles) (?:altogether|in total)|hoeveel (?:appels|albasters) altesaam)\?$/,
  );
  if (
    group &&
    group[5].split(" ").includes(group[4]) &&
    +group[1] > 0 &&
    +group[3] > 0
  )
    return { type: "groups", inputs: [group[1], group[3]] };
  const clean = s
    .replace(/^(?:calculate|bereken|what is|wat is|work out)\s*:?\s+/, "")
    .replace(/\s*(?:=\s*(?:\?|_+)?|\?)$/, "")
    .trim();
  // Classify only. Preserve operation order, with no solution or grade inference.
  if (/^\d{1,7}(?:\s*[+−\-×x*÷]\s*\d{1,7}){2,7}$/.test(clean)) {
    const inputs = clean.match(/\d+/g);
    const operators = clean
      .match(/[+−\-×x*÷]/g)
      .map((op) => ({ x: "×", "*": "×", "-": "−" })[op] || op);
    if (operators.some((op, i) => op === "÷" && /^0+$/.test(inputs[i + 1])))
      return null;
    return { type: "chain", inputs, operators };
  }
  const match = clean.match(
    /^(\d{1,7}(?:[.,]\d{1,4}|\s*\/\s*\d{1,4})?)\s*([+−\-×x*÷]|of|van)\s*(\d{1,7}(?:[.,]\d{1,4}|\s*\/\s*\d{1,4})?)$/,
  );
  if (!match) return null;
  const [, a, op, b] = match,
    inputs = [a, b].map((x) => x.replaceAll(" ", ""));
  if (inputs.some((x) => /\/0+$/.test(x) || /[.,]\d{3}$/.test(x))) return null;
  if (inputs.some((x) => x.includes("/"))) {
    const [n, d] = inputs[0].split("/").map(Number),
      [m, e] = inputs[1].split("/").map(Number);
    if (!(n > 0 && n < d)) return null;
    if (["of", "van"].includes(op) && !e && /^\d+$/.test(b))
      return {
        type: "of",
        inputs,
        skill:
          n === 1
            ? "maths.fractions.unit_fraction_of_whole_number"
            : "maths.fractions.fraction_of_whole_number",
      };
    if (!/^[+−-]$/.test(op) || !(m > 0 && m < e) || (d % e && e % d))
      return null;
    return {
      type: op === "+" ? "fractionAdd" : "fractionSub",
      inputs,
      skill:
        "maths.fractions." +
        (d === e
          ? "add_subtract_same_denominator"
          : "add_subtract_related_denominators"),
    };
  }
  if (
    /of|van/.test(op) ||
    (op === "÷" && Number(b.replace(",", ".")) === 0) ||
    (clean.includes(",") && clean.includes("."))
  )
    return null;
  const type = {
    "+": "add",
    "−": "sub",
    "-": "sub",
    "×": "mul",
    "*": "mul",
    x: "mul",
    "÷": "div",
  }[op];
  return { type, inputs, decimal: /[.,]/.test(clean) };
}
