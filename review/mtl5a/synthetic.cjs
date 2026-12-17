// Offline display script only. No answer keys, scoring, clocks, storage or API.
const { version } = require("./contract.cjs");
const order = [
  "look",
  "predict",
  "why",
  "split",
  "cut1",
  "cut2",
  "compare",
  "return1",
  "return2",
  "checked",
  "guided",
  "alone",
];
function advance(current, expected) {
  if (current !== expected || !order.includes(current)) return current;
  return order[order.indexOf(current) + 1] || order[0];
}
function frame(step, locale) {
  const af = locale === "af",
    t = (en, afrikaans) => (af ? afrikaans : en);
  const common = {
    schema: "mtl.frame/1",
    interfaceVersion: version,
    locale,
    frameRef: step,
    taskRef: "demo-ribbon",
  };
  if (step === "alone")
    return {
      ...common,
      taskRef: "demo-alone",
      mode: "independent",
      input: "fraction",
      prompt: "7/8 − 1/4 = ?",
    };
  const base = {
    ...common,
    subject: "MATH",
    struggleId: "FR-006",
    skillId: "FR6-ADDSUB",
    lessonId: "LESSON-FR-006-A",
    lessonRevision: "scissors-review-2",
    mode: "teaching",
    stepId: step,
    chalkPolicy: "manual",
    elicitation: "instruction",
    input: "none",
  };
  const prompt = (text) => [{ id: step + ".instruction", text }];
  if (step === "predict")
    return {
      ...base,
      moment: "do",
      elicitation: "prediction",
      input: "integer",
      prompt: prompt(t("How many sixths fit into one third?", "Hoeveel sesdes pas in een derde?")),
    };
  const f = (id, n, d) => ({ id, n: String(n), d: String(d) });
  const op = (symbol) => ({ id: "operator", symbol });
  const calc = (a, b, c, d) => [f("first", a, b), op("−"), f("second", c, d)];
  const bar = (id, label, slots) => ({
    id,
    label,
    whole: "metre",
    kind: "bar",
    parts: slots.length,
    slots,
  });
  const emphasis = (role, targets, why) => ({ role, targets, why });
  const focus = (targets, why) => emphasis("focus", targets, why);
  const keep = emphasis(
    "hold",
    ["first.d", "second.d"],
    t(
      "Keep both sixes. The pieces are still sixths.",
      "Hou albei sesse. Die dele is steeds sesdes.",
    ),
  );
  const next = { id: "continue", kind: "continue", label: t("Continue", "Gaan voort") };
  const original = ["a", "b", "c", "d", "e", null];
  const ribbon = (slots) => bar("remaining", t("Ribbon", "Lint"), slots);
  const reference = (split) =>
    bar(
      "reference",
      t("Measuring guide", "Meetstrook"),
      split ? ["g1", "g2", null, null, null, null] : ["guide", null, null],
    );
  if (step === "look" || step === "why") {
    const why = step === "why";
    return {
      ...base,
      moment: step,
      prompt: prompt(
        why
          ? t("Split every third into two equal pieces.", "Verdeel elke derde in twee gelyke dele.")
          : t(
              "Take one third of a metre from five sixths.",
              "Neem een derde van ’n meter van vyf sesdes weg.",
            ),
      ),
      math: calc(5, 6, 1, 3),
      objects: [ribbon(original), reference(false)],
      attention: [
        focus(
          ["first.d", "second.d"],
          why
            ? t(
                "Two sixths fit in one third. Cutting changes the count, not the length.",
                "Twee sesdes pas in een derde. Die aantal dele verander, maar die lengte bly dieselfde.",
              )
            : t(
                "The strips show the same whole metre. The pieces are different sizes.",
                "Albei stroke wys een hele meter. Die dele verskil in grootte.",
              ),
        ),
      ],
      action: why
        ? { id: "split", kind: "split", label: t("Split the thirds", "Verdeel die derdes") }
        : next,
    };
  }
  if (step === "split")
    return {
      ...base,
      moment: "do",
      prompt: prompt(t("Now the pieces match.", "Nou is die dele ewe groot.")),
      math: [f("first", 1, 3), op("="), f("second", 2, 6)],
      objects: [ribbon(original), reference(true)],
      attention: [
        focus(
          ["second.n", "second.d", "reference.part.0", "reference.part.1"],
          t(
            "Each third became two pieces. Multiply both counts by two.",
            "Elke derde het twee dele geword. Maal albei getalle met twee.",
          ),
        ),
      ],
      action: next,
    };
  if (step === "guided")
    return {
      ...base,
      taskRef: "demo-guided",
      mode: "guided",
      elicitation: "scaffolded",
      input: "fraction",
      moment: "do",
      prompt: [
        {
          id: "rename",
          text: t("Half a metre is two quarters. ", "’n Halwe meter is twee kwarte. "),
        },
        {
          id: "subtract",
          text: t(
            "Subtract two quarters from three quarters.",
            "Trek twee kwarte van drie kwarte af.",
          ),
        },
      ],
      math: calc(3, 4, 1, 2),
      objects: [bar("whole", t("Ribbon", "Lint"), ["p", "q", "r", null])],
      attention: [
        emphasis("clue", ["rename"], t("Use quarters throughout.", "Gebruik deurgaans kwarte.")),
      ],
      action: { id: "enter", kind: "enter", label: t("Try on my own", "Probeer self") },
    };
  const moves = {
    cut1: [0, 1],
    cut2: [1, 2],
    compare: [2, 2],
    return1: [2, 1],
    return2: [1, 0],
    checked: [0, 0],
  };
  const [out, after] = moves[step],
    restore = step.startsWith("return"),
    cut = step.startsWith("cut");
  const tray = [out > 0 ? "e" : null, out > 1 ? "d" : null, null, null, null, null];
  const remaining = original.map((id) => (tray.includes(id) ? null : id));
  const objects = [ribbon(remaining), bar("tray", t("Removed", "Weggeneem"), tray)].map((o) => ({
    ...o,
    patterns: { e: "●", d: "●●" },
  }));
  const checkMath = [f("left", 3, 6), op("+"), f("removed", 2, 6)];
  if (step === "checked" || step === "compare") {
    const done = step === "checked";
    return {
      ...base,
      stepId: done ? "reverse-check" : "size-check",
      moment: "check",
      prompt: prompt(
        done
          ? t("The original ribbon is back.", "Die oorspronklike lint is terug.")
          : t(
              "Is the remaining ribbon shorter than before?",
              "Is die oorblywende lint korter as voorheen?",
            ),
      ),
      objects,
      math: [
        ...(done ? checkMath : calc(5, 6, 2, 6)),
        { id: "equals", symbol: "=" },
        f(done ? "original" : "result", done ? 5 : 3, 6),
      ],
      attention: [
        focus(
          [done ? "original.n" : "result.n"],
          done
            ? t(
                "Putting both pieces back checks the subtraction.",
                "Sit albei dele terug om die aftrekking te toets.",
              )
            : t(
                "Removing a positive length leaves less ribbon.",
                "As ons ’n positiewe lengte wegneem, bly minder lint oor.",
              ),
        ),
        done ? { ...keep, targets: ["left.d", "removed.d", "original.d"] } : keep,
      ],
      action: next,
    };
  }
  const i = Math.min(out, after),
    home = "remaining.part." + (4 - i),
    away = "tray.part." + i;
  const from = restore ? away : home;
  const label = restore
    ? t("Put one piece back", "Sit een deel terug")
    : t("Cut off one piece", "Sny een deel af");
  return {
    ...base,
    stepId: cut ? "removing" : "restore",
    moment: cut ? "do" : "check",
    prompt: [
      { id: cut ? "removePiece" : "restorePiece", text: label },
      { id: "count", text: " · " + (restore ? 2 - i : i + 1) + t(" of 2", " van 2") },
    ],
    math: restore ? [f("left", 5 - out, 6), op("+"), f("pending", out, 6)] : calc(5, 6, 2, 6),
    objects,
    attention: [
      focus(
        restore ? ["left.n", "operator", "pending.n"] : ["first.n", "operator", "second.n"],
        restore
          ? t("Add back what you took away.", "Tel terug wat jy weggeneem het.")
          : t("Start with five sixths and remove two.", "Begin met vyf sesdes en neem twee weg."),
      ),
      restore ? { ...keep, targets: ["left.d", "pending.d"] } : keep,
      focus(
        [cut ? "removePiece" : "restorePiece", from],
        restore
          ? t("Return this piece to its own slot.", "Sit dié deel op sy plek terug.")
          : t("Move this sixth to the tray.", "Skuif dié sesde na die bakkie."),
      ),
    ],
    action: {
      id: "moveOne",
      kind: "moveOne",
      label,
      pieceId: original[4 - i],
      from,
      to: restore ? home : away,
    },
  };
}
module.exports = { frame, advance, order };
