// Founder decision, 17 December 2026 (ChatGPT educational review of WUI5c): never infer an
// operation from a keyword. Words such as "each", "elke", "difference" or "verskil" do not
// reliably name an operation, so choosing the operation stays with the child. Only tokens the
// learner selected are copied, in question order: numbers (digits or number words) and
// mathematical symbols printed in the question itself. Automatic operation inference stays
// disabled until it has been educationally reviewed.
const symbols = new Map([
  ["+", "+"],
  ["−", "−"],
  ["-", "−"],
  ["×", "×"],
  ["*", "×"],
  ["÷", "÷"],
  ["=", "="],
]);

const numberWords = new Map();
for (const list of [
  "zero one two three four five six seven eight nine ten eleven twelve",
  "nul een twee drie vier vyf ses sewe agt nege tien elf twaalf",
])
  list.split(" ").forEach((word, number) => numberWords.set(word, String(number)));

function chalkExpression(parts, marks) {
  const selected = new Set(marks);
  const chalk = [];
  for (const [i, part] of parts.entries()) {
    if (!selected.has(i)) continue;
    const word = part.trim().toLowerCase();
    if (numberWords.has(word) || /^\d/.test(word))
      chalk.push({ number: true, text: numberWords.get(word) ?? part.trim() });
    else if (symbols.has(word)) chalk.push({ number: false, text: symbols.get(word) });
  }
  // Two numbers side by side keep a wide gap: the child decides what goes between them.
  return chalk
    .map((c, i) => (i && c.number && chalk[i - 1].number ? "   " : i ? " " : "") + c.text)
    .join("");
}
module.exports = { chalkExpression, symbols };
