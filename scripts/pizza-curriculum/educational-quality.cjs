// PS2C.5: offline routing and educational quality policy. No learner release permission.
function classify(q) {
  if (q.evidence !== "DEMO_ONLY" || q.releaseAllowed !== false)
    throw Error("Offline candidate required");
  const grade = Number(q.objectiveCode.match(/^G([1-7])-/)?.[1]);
  if (!grade) throw Error("Missing grade");
  const o = q.operands,
    k = q.kind;
  const kinds = {
    count: "ingredient-prep",
    share: "ingredient-prep",
    unit: "visual-fraction",
    nonunit: "visual-fraction",
    compare: "order-planning",
    likeAdd: "topping-plan",
    relatedAdd: "topping-plan",
    unrelatedAdd: "topping-plan",
    fractionSubtract: "order-planning",
    mixed: "order-planning",
    portion: "ingredient-prep",
    equivalent: "visual-fraction",
    multiplyFraction: "ingredient-prep",
    price: "checkout-practice",
    change: "checkout-practice",
    slicePrice: "checkout-practice",
    balance: "stock-budget",
    percent: o.total === undefined ? "order-planning" : "checkout-practice",
    discount: "checkout-practice",
    conversion: "order-planning",
    decimal: q.answer.kind === "grams" ? "ingredient-prep" : "stock-budget",
  };
  if (!kinds[k]) throw Error("Unclassified activity " + k);
  let partition = null;
  if (kinds[k] === "topping-plan") {
    const d = typeof o.a === "object" ? o.a.d : o.d,
      e = typeof o.b === "object" ? o.b.d : o.e;
    if (!Number.isSafeInteger(d) || !Number.isSafeInteger(e) || d < 2 || e < 2)
      throw Error("Invalid topping denominator");
    let a = d,
      b = e;
    while (b) {
      const r = a % b;
      a = b;
      b = r;
    }
    partition = (d * e) / a;
  }
  // No actual game renderer has been verified against any candidate. All are contextual exercises.
  return {
    grade,
    stage: kinds[k],
    requiredPartition: partition,
    physicalToppingEligible: false,
    requiresRenderer: q.presentation?.kind !== "text" && !!q.presentation,
    releaseAllowed: false,
  };
}
function foundationReview(q) {
  const c = classify(q);
  if (c.grade > 3) throw Error("Foundation review only");
  const issues = [];
  if (q.objectiveCode === "G2-T2-09-01" && q.kind === "unit" && ![3, 5].includes(q.operands.d))
    issues.push(
      "FP-01: objective text specifies thirds and fifths; halves/quarters need a distinct verified mapping",
    );
  return {
    ...c,
    reviewDisposition: issues.length ? "blocked-source-scope" : "candidate-template-reviewed",
    issues,
    rendererGateOpen: true,
    learnerTestingGateOpen: true,
    releaseAllowed: false,
  };
}
function intermediateReview(q) {
  const c = classify(q);
  if (c.grade !== 4 && c.grade !== 5) throw Error("Grade 4–5 review only");
  const issues = [];
  if (q.objectiveCode === "G5-T2-03-07" && q.kind === "share" && q.answer.kind !== "fraction")
    issues.push(
      "IP-01: whole-number sharing does not directly assess the mapped common-fraction sharing objective",
    );
  if (q.objectiveCode === "G4-T3-02-05" && q.kind === "portion" && q.operands.n !== 1)
    issues.push(
      "IP-02: non-unit fraction of a quantity requires explicit source interpretation for this grouping/sharing objective",
    );
  if (q.objectiveCode === "G5-T2-03-08" && q.kind === "equivalent")
    issues.push(
      "IP-03: repository transcription is truncated; complete official objective text and exact range must be reconciled",
    );
  let stage = c.stage;
  if (q.kind === "share" && q.answer.kind === "fraction") stage = "order-planning";
  if (q.kind === "equivalent" && !q.presentation?.targetParts) stage = "order-card-calculation";
  return {
    ...c,
    stage,
    reviewDisposition: issues.length ? "blocked-source-scope" : "candidate-template-reviewed",
    issues,
    rendererGateOpen: true,
    learnerTestingGateOpen: true,
    releaseAllowed: false,
  };
}
function grade6Review(q) {
  const c = classify(q);
  if (c.grade !== 6) throw Error("Grade 6 review only");
  const issues = [],
    o = q.operands;
  if (q.kind === "equivalent" && q.objectiveCode === "G6-T2-05-07" && o.denominator > 99)
    issues.push(
      "G6-01: three-digit target denominator exceeds this objective's one- or two-digit scope",
    );
  let stage = c.stage;
  if (q.kind === "equivalent" || q.kind === "conversion" || q.kind === "compare")
    stage = "order-card-calculation";
  return {
    ...c,
    stage,
    reviewDisposition: issues.length ? "blocked-source-scope" : "candidate-template-reviewed",
    issues,
    rendererGateOpen: true,
    learnerTestingGateOpen: true,
    releaseAllowed: false,
  };
}
function grade7Review(q) {
  const c = classify(q);
  if (c.grade !== 7) throw Error("Grade 7 review only");
  const issues = [],
    limitations = [];
  if (q.objectiveCode === "G7-T1-03-06" && q.kind === "equivalent")
    issues.push(
      "G7-01: missing-numerator equivalence is prerequisite practice, not direct evidence of adding or subtracting fractions under this objective",
    );
  if (q.objectiveCode === "G7-T1-04-12" && q.kind === "conversion")
    limitations.push(
      "G7-02: fraction-to-percentage only; other conversion directions and decimal equivalence not generated",
    );
  if (q.kind === "multiplyFraction")
    limitations.push(
      "G7-03: two proper fractions only; whole-number and mixed-number multiplication not generated",
    );
  if (q.kind === "discount")
    limitations.push(
      "G7-04: final price after percentage decrease only; increases, profit, loss and other financial contexts not generated",
    );
  let stage = c.stage;
  if (["equivalent", "conversion", "percent", "unrelatedAdd"].includes(q.kind))
    stage = "order-card-calculation";
  return {
    ...c,
    stage,
    reviewDisposition: issues.length ? "blocked-source-scope" : "candidate-template-reviewed",
    issues,
    limitations,
    rendererGateOpen: true,
    learnerTestingGateOpen: true,
    releaseAllowed: false,
  };
}
module.exports = { classify, foundationReview, intermediateReview, grade6Review, grade7Review };
