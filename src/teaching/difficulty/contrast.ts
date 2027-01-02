/**
 * MIF2 (founder, 20 December 2026): CONTROLLED COMPARISONS for language-related difficulties.
 * Inactive and not yet connected to readAcross: no validated contrast questions exist yet, so
 * nothing here has been evaluated (implementation, not diagnostic validation).
 *
 * A contrast set is the SAME mathematics (same numbers, same operation, same number of steps)
 * asked in different representations. Because the mathematics is held constant, a difference
 * between the child's answers points to the representation, not the maths:
 *  - numeric:    the bare calculation ("6 - 2 = __"); no words at all;
 *  - visual:     a picture that shows the situation but does not show the answer (it must not
 *                be countable to the result, or it reveals its own answer);
 *  - everyday:   a short story in everyday words, without the mathematical term;
 *  - written:    the story as printed, with the mathematical term ("difference", "how many more");
 *  - read-aloud: the same written story, read to the child (Read to me).
 *
 * Three language-related explanations are kept apart (founder point 4), and none is ever a
 * judgement of ability:
 *  - reading comprehension: wrong when the child must read, right when the same words are read
 *    aloud (written wrong, read-aloud right). It cannot by itself separate decoding the print
 *    from understanding the language of learning and teaching (adjudication 3): stated as such.
 *  - mathematical vocabulary: wrong whenever the mathematical term is used, read or heard, but
 *    right in everyday words (written and read-aloud wrong, everyday right).
 *  - operation selection: the maths is right bare, but in any story the child picks the wrong
 *    operation (the predicted operation code), including in everyday words.
 * If the bare calculation is wrong, the representation explains nothing: "the mathematics".
 *
 * One contrast set is never more than "possible"; "likely" needs the same pattern in two
 * different sets on two different days (READER_RULES.likelyDays), as for every difficulty.
 */
import { saDay } from "@/diagnosis/evidence";
import { independence, type AnswerFacts } from "@/learning/independence";
import { READER_RULES } from "./hypotheses";

export type Representation = "numeric" | "visual" | "everyday" | "written" | "read-aloud";

export type ContrastAnswer = {
  at: Date;
  /** Questions in one set share the mathematics exactly. */
  set: string;
  representation: Representation;
  /** "correct", a wrong-operation code such as "WRONG_OPERATION", or "other-wrong". */
  response: string;
  facts: AnswerFacts;
};

export type LanguageExplanation =
  | "reading comprehension"
  | "mathematical vocabulary"
  | "operation selection"
  | "the mathematics"
  | "no language difference";

export type SetReading = {
  set: string;
  day: string;
  explanation: LanguageExplanation | null;
  missing: Representation[];
};

export type ContrastReading = {
  explanation: LanguageExplanation | null;
  stage: "no conclusion" | "possible" | "likely";
  sets: SetReading[];
  confirmed: false;
  why: string[];
};

/** What one set's first, independent answers show; null with the representations still needed. */
export function readSet(answers: readonly ContrastAnswer[]): SetReading {
  const first = new Map<Representation, ContrastAnswer>();
  for (const a of [...answers].sort((x, y) => x.at.getTime() - y.at.getTime()))
    if (independence(a.facts).independent && !first.has(a.representation))
      first.set(a.representation, a);
  const right = (r: Representation) => first.get(r)?.response === "correct";
  const wrong = (r: Representation) => first.has(r) && first.get(r)!.response !== "correct";
  const day = answers.length ? saDay(answers[0].at) : "";
  const set = answers[0]?.set ?? "";
  const need = (...rs: Representation[]) => rs.filter((r) => !first.has(r));
  if (wrong("numeric")) return { set, day, explanation: "the mathematics", missing: [] };
  const missingCore = need("numeric", "written");
  if (missingCore.length) return { set, day, explanation: null, missing: missingCore };
  if (right("written")) return { set, day, explanation: "no language difference", missing: [] };
  // Numeric right, written wrong: which explanation?
  const wrongOp = (r: Representation) => first.get(r)?.response === "WRONG_OPERATION";
  if (wrongOp("written") && (wrongOp("everyday") || wrongOp("read-aloud")))
    return { set, day, explanation: "operation selection", missing: [] };
  const missing = need("read-aloud", "everyday");
  if (right("read-aloud")) return { set, day, explanation: "reading comprehension", missing: [] };
  if (wrong("read-aloud") && right("everyday"))
    return { set, day, explanation: "mathematical vocabulary", missing: [] };
  return { set, day, explanation: null, missing };
}

export function readContrasts(answers: readonly ContrastAnswer[]): ContrastReading {
  const bySet = new Map<string, ContrastAnswer[]>();
  for (const a of answers) bySet.set(a.set, [...(bySet.get(a.set) ?? []), a]);
  const sets = [...bySet.values()].map(readSet);
  const decided = sets.filter(
    (s) => s.explanation !== null && s.explanation !== "no language difference",
  );
  const why: string[] = [];
  if (!decided.length) {
    why.push(
      sets.some((s) => s.missing.length)
        ? "a set still needs: " + [...new Set(sets.flatMap((s) => s.missing))].join(", ")
        : "no language difference shown",
    );
    return { explanation: null, stage: "no conclusion", sets, confirmed: false, why };
  }
  const kinds = new Set(decided.map((s) => s.explanation));
  if (kinds.size > 1) {
    why.push("the sets point to different explanations: no conclusion");
    return { explanation: null, stage: "no conclusion", sets, confirmed: false, why };
  }
  // A set that showed no language difference contradicts a language explanation.
  const clean = sets.filter((s) => s.explanation === "no language difference").length;
  const explanation = decided[0].explanation;
  const days = new Set(decided.map((s) => s.day)).size;
  const stage =
    decided.length >= 2 && days >= READER_RULES.likelyDays && clean * 2 < decided.length
      ? "likely"
      : "possible";
  if (stage === "possible")
    why.push(
      days < READER_RULES.likelyDays
        ? "one day only: never more than possible"
        : "not yet in two sets, or contradicted by a set without a difference",
    );
  if (explanation === "reading comprehension")
    why.push(
      "read-aloud cannot separate decoding the print from understanding the language of learning and teaching",
    );
  return { explanation, stage, sets, confirmed: false, why };
}
