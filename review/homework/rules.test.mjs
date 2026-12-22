import assert from "node:assert/strict";
import { interpret, segment, reviewable } from "./rules.mjs";
const cases = [
  ["1. Calculate 4 + 12", "add"],
  ["Bereken 12,3 - 4,5", "sub"],
  ["8 × 5 =", "mul"],
  ["Wat is 9 ÷ 3?", "div"],
  ["4. 0.3 + 2.5", "add"],
  ["(3) 11 − 5", "sub"],
  ["17 x 9", "mul"],
  ["2.5 + 1.5", "add"],
  ["2 bags with 4 apples each. How many apples altogether?", "groups"],
  ["3 bokse met 5 albasters elk. Hoeveel albasters altesaam?", "groups"],
  ["1/2 van 10", "of", "unit_fraction_of_whole_number"],
  ["3/5 of 20", "of", "fraction_of_whole_number"],
  ["1/7 + 3/7", "fractionAdd", "add_subtract_same_denominator"],
  ["5/6 - 1/3", "fractionSub", "add_subtract_related_denominators"],
];
for (const [input, type, key] of cases) {
  const r = interpret(input);
  assert.equal(r?.type, type, input);
  assert.equal(r.skill, key ? "maths.fractions." + key : undefined);
  assert.deepEqual(
    Object.keys(r).filter(
      (k) => !["type", "inputs", "skill", "decimal"].includes(k),
    ),
    [],
  );
}
const reject = [
  "2 +",
  "? × 3",
  "1/0 + 1/4",
  "8 ÷ 0",
  "1/2 + 1/3",
  "2/3 ÷ 5/7",
  "1,000 + 2",
  "25 cm + 7 m",
  "3/4",
  "x + 1 = 4",
  "3+4=7",
  "1+2+3=6",
  "8/2",
  "Draw a circle",
  "2 bags with 6 apples each. How many marbles altogether?",
  "1. 4 + 3 2. 5 + 6",
  "??",
  "<img onerror=x>",
  "1.2 + 4,5",
  "4/4 of 32",
];
for (const input of reject) assert.equal(interpret(input), null, input);
assert.equal(segment("").length, 0);
console.log(
  cases.length,
  "label checks including 4 pilot IDs,",
  reject.length,
  "abstentions passed",
);

const fakeScan = (...lines) =>
  segment(
    lines
      .map((s, i) => [5, 1, 1, 1, i, 1, 0, 0, 100, 30, 30, s].join("\t"))
      .join("\n"),
  );
const prose = fakeScan(
  "3 bags of rice",
  "2 large pears",
  "Stir the mixture",
  "Wait 1-3 min",
);
assert.equal(prose.length, 4);
assert.deepEqual(reviewable(prose), []);
assert.deepEqual(reviewable([...prose, { text: "1-3", low: true }]), []);
assert.deepEqual(
  reviewable(fakeScan("V W A", "a - ]", "7 IE i ON", "2. Mix well")),
  [],
);
assert.equal(
  reviewable(
    fakeScan("2 bags with 5 apples each.", "How many apples altogether?"),
  ).length,
  1,
);
assert.equal(reviewable(fakeScan("1.46 - 19", "2. 35 ÷ 5")).length, 1);
assert.equal(reviewable(fakeScan("1.46 - 0.19")).length, 1);
assert.equal(reviewable(fakeScan("2. 64 ÷ 8", "3.4%x6")).length, 1);
console.log("Scan triage passed");

for (const raw of ["30 X 10 + 5 =", "Bereken 30 × 10 + 5", "30x10+5"]) {
  assert.deepEqual(interpret(raw), {
    type: "chain",
    inputs: ["30", "10", "5"],
    operators: ["×", "+"],
  });
}
assert.equal(interpret("1+2+3").type, "chain");
for (const raw of ["20 + 4 ÷ 0", "5 × + 7", "3 × □ + 1", "30 × 10 + 5 = 1"])
  assert.equal(interpret(raw), null);
