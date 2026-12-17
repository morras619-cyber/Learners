// Only learner-selected tokens can contribute chalk. The surrounding sentence
// disambiguates a selected phrase, but never supplies an unselected operand.
const signs = new Map();
for (const [sign, words] of Object.entries({
  "+": ["+", "plus", "add", "sum", "combine", "bymekaar", "som"],
  "−": ["−", "-", "minus", "subtract", "difference", "verskil", "spends", "bestee"],
  "×": ["×", "*", "times", "multiply", "product", "maal", "vermenigvuldig", "produk"],
  "÷": ["÷", "/", "divide", "divided", "gedeel", "verdeel", "quotient", "kwosiënt"],
  "=": ["=", "equals", "equal", "gelyk"],
}))
  for (const word of words) signs.set(word, sign);

const numberWords = new Map();
for (const list of [
  "zero one two three four five six seven eight nine ten eleven twelve",
  "nul een twee drie vier vyf ses sewe agt nege tien elf twaalf",
])
  list.split(" ").forEach((word, number) => numberWords.set(word, String(number)));

function chalkExpression(parts, marks) {
  const selected = new Set(marks);
  const words = parts.map((part) => part.toLowerCase());
  const text = words.join("").replace(/\s+/g, " ");
  const sharing = /\b(share|shares|shared|sharing|gelykop)\b/.test(text);
  const groups = /\b(each|elk|elke|groups of|groepe van)\b/.test(text);
  const numbers = [];
  const operations = new Set();
  for (const [i, word] of words.entries()) {
    if (!selected.has(i)) continue;
    if (numberWords.has(word) || /^\d/.test(word)) {
      numbers.push(numberWords.get(word) ?? parts[i]);
      continue;
    }
    const before = words[i - 1]?.trim() === "" ? words[i - 2] : null,
      after = words[i + 1]?.trim() === "" ? words[i + 2] : null;
    const phrase = (a, b) => (word === a && after === b) || (before === a && word === b);
    let sign = signs.get(word);
    if (phrase("equal", "parts") || phrase("equal", "groups")) continue;
    if (
      sharing &&
      [
        "share",
        "shares",
        "shared",
        "sharing",
        "equally",
        "gelykop",
        "deel",
        "each",
        "elke",
      ].includes(word)
    )
      sign = "÷";
    else if (phrase("put", "together") || phrase("tel", "op") || phrase("voeg", "saam")) sign = "+";
    else if (
      phrase("take", "away") ||
      phrase("taken", "away") ||
      phrase("trek", "af") ||
      phrase("less", "than") ||
      phrase("minder", "as")
    )
      sign = "−";
    else if (
      phrase("groups", "of") ||
      phrase("groepe", "van") ||
      ["each", "elk", "elke"].includes(word)
    )
      sign = "×";
    else if (["altogether", "altesaam"].includes(word)) sign = groups ? "×" : "+";
    else if (phrase("deel", "deur")) sign = "÷";
    if (sign) operations.add(sign);
  }
  // For ambiguous or multi-step selections leave the calculation to the child.
  if (operations.size !== 1 || numbers.length > 2) return numbers.join("   ");
  const [op] = operations;
  const reverse =
    (op === "÷" && /\b(friends share|children share|maats deel|kinders deel)\b/.test(text)) ||
    (op === "−" &&
      /\b(less than|minder as|take away .+ from|subtract .+ from|trek .+ van)\b/.test(text));
  if (reverse) numbers.reverse();
  if (!numbers.length) return op;
  if (numbers.length === 1) return reverse ? op + " " + numbers[0] : numbers[0] + " " + op;
  return numbers.join(" " + op + " ");
}
module.exports = { chalkExpression };
