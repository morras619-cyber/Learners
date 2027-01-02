import { describe, expect, it } from "vitest";
import {
  contrastSetProblems,
  readContrasts,
  readContrastFile,
  readSet,
  WRONG_OPERATION,
  type ContrastAnswer,
  type ContrastSet,
  type Representation,
} from "./contrast";
import { eligible } from "./taxonomy";

const file = readContrastFile();
let n = 0;
const ans = (
  set: string,
  day: number,
  answers: Partial<Record<Representation, string>>,
  helped: Representation[] = [],
): ContrastAnswer[] =>
  Object.entries(answers).map(([representation, response]) => ({
    at: new Date(Date.UTC(2026, 10, day, 7, 0, n++)),
    set,
    representation: representation as Representation,
    response: response!,
    facts: helped.includes(representation as Representation)
      ? { attempt: "first", hintBefore: true }
      : { attempt: "first" },
  }));
const R = "correct";
const W = "other-wrong";
const OP = WRONG_OPERATION;

describe("MIF2 r2 contrast sets: mathematical equivalence (the data)", () => {
  it("every set passes the equivalence checks in English and Afrikaans", () => {
    for (const s of file.sets) expect(contrastSetProblems(s, file), s.id).toEqual([]);
  });

  it("no set is eligible for live use: none is teacher-reviewed", () => {
    expect(file.sets.filter((s) => eligible(s, "live"))).toEqual([]);
  });

  const mutate = (f: (s: ContrastSet) => void) => {
    const s = structuredClone(file.sets[0]);
    f(s);
    return contrastSetProblems(s, file).join(" | ");
  };
  it("catches a wrong key, a revealed answer, the term in everyday words and unequal numbers", () => {
    expect(mutate((s) => (s.answer = 4))).toContain("answer is not subtract");
    expect(mutate((s) => (s.forms.everyday.en += " (3 birds)"))).toContain("shows the answer 3");
    expect(
      mutate(
        (s) => (s.forms.everyday.en = s.forms.everyday.en.replace("will not get", "how many more")),
      ),
    ).toContain('contains the term "how many more"');
    expect(mutate((s) => (s.forms.written.af = s.forms.written.af.replace("7", "8")))).toContain(
      "af written: numbers",
    );
    expect(
      mutate(
        (s) =>
          (s.forms.written.en +=
            " Look at the nest and the box and think about it carefully first."),
      ),
    ).toContain("reading load not controlled");
  });
});

describe("MIF2 r2 contrast sets: operation words (language review of r2)", () => {
  const fruit = () => structuredClone(file.sets.find((s) => s.id === "cs-fruit")!);
  it("catches take-away words in the everyday form, a split Afrikaans verb included", () => {
    const s = fruit();
    s.forms.everyday.af = s.forms.everyday.af.replace(
      "Hoeveel appels het geen peer nie?",
      "Hoeveel appels bly sonder 'n peer oor?",
    );
    expect(contrastSetProblems(s, file).join(" | ")).toContain('contains the term "bly … oor"');
    const e = fruit();
    e.forms.everyday.en = e.forms.everyday.en.replace(
      "How many apples have no pear?",
      "How many apples are left?",
    );
    expect(contrastSetProblems(e, file).join(" | ")).toContain('contains the term "are left"');
  });

  it("matches whole words only", () => {
    const s = fruit();
    s.forms.everyday.af = s.forms.everyday.af.replace("'n Mandjie", "'n Verskillende mandjie");
    expect(contrastSetProblems(s, file).join(" | ")).not.toContain('"verskil"');
  });
});

describe("MIF2 r2 contrast reading: one set", () => {
  it("separates the mathematics, print, vocabulary, story language and operation selection", () => {
    const one = (a: Partial<Record<Representation, string>>) => readSet(ans("s", 1, a)).explanation;
    expect(one({ numeric: W, written: W })).toBe("the mathematics");
    expect(one({ numeric: R, written: R })).toBe("no language difference");
    expect(one({ numeric: R, written: W, "read-aloud": R })).toBe("reading comprehension");
    expect(one({ numeric: R, written: W, "read-aloud": W, everyday: R })).toBe(
      "mathematical vocabulary",
    );
    expect(one({ numeric: R, written: W, "read-aloud": W, everyday: W, visual: R })).toBe(
      "language of the story",
    );
    expect(one({ numeric: R, written: OP, "read-aloud": OP, everyday: OP, visual: OP })).toBe(
      "operation selection",
    );
  });

  it("R4: the wrong operation with the term, but right in everyday words, is vocabulary", () => {
    expect(
      readSet(ans("s", 1, { numeric: R, written: OP, "read-aloud": OP, everyday: R })).explanation,
    ).toBe("mathematical vocabulary");
  });

  it("R5: the picture form is read, and operation selection needs it too", () => {
    const pictureRight = readSet(
      ans("s", 1, { numeric: R, written: OP, "read-aloud": OP, everyday: OP, visual: R }),
    );
    expect(pictureRight.explanation).toBe("language of the story");
    const pictureMissing = readSet(
      ans("s", 1, { numeric: R, written: OP, "read-aloud": OP, everyday: OP }),
    );
    expect(pictureMissing.explanation).toBeNull();
    expect(pictureMissing.missing).toEqual(["visual"]);
  });

  it("names the representation still needed, in order", () => {
    expect(readSet(ans("s", 1, { numeric: R, written: W })).missing).toEqual(["read-aloud"]);
    expect(readSet(ans("s", 1, { written: W })).missing).toEqual(["numeric"]);
  });

  it("R11: a helped first sight of a representation spoils it; a later unhelped repeat does not count", () => {
    const a = [
      ...ans("s", 1, { numeric: R, written: W, "read-aloud": R }, ["read-aloud"]),
      ...ans("s", 1, { "read-aloud": R }),
    ];
    const r = readSet(a);
    expect(r.explanation).toBeNull();
    expect(r.missing).toEqual([]);
  });
});

describe("MIF2 r2 contrast reading: across sets", () => {
  it("one set is possible; the same explanation in two sets on two days is likely", () => {
    const voc = { numeric: R, written: W, "read-aloud": W, everyday: R };
    const one = readContrasts(ans("a", 1, voc), file.sets);
    expect(one.stage).toBe("no conclusion"); // unknown set ids are not eligible
    const a = readContrasts([...ans("cs-birds-worms", 1, voc)], file.sets);
    expect(a.stage).toBe("possible");
    expect(a.manifestation).toBe("WP-001");
    const b = readContrasts(
      [...ans("cs-birds-worms", 1, voc), ...ans("cs-cars", 2, voc)],
      file.sets,
    );
    expect(b.stage).toBe("likely");
    expect(b.confirmed).toBe(false);
  });

  it("different explanations in different sets give no conclusion", () => {
    const r = readContrasts(
      [
        ...ans("cs-birds-worms", 1, { numeric: R, written: W, "read-aloud": R }),
        ...ans("cs-cars", 2, { numeric: R, written: W, "read-aloud": W, everyday: R }),
      ],
      file.sets,
    );
    expect(r.stage).toBe("no conclusion");
  });

  it("finding 1: live mode reads nothing, even with no set list", () => {
    const voc = { numeric: R, written: W, "read-aloud": W, everyday: R };
    const answers = [...ans("cs-birds-worms", 1, voc), ...ans("cs-cars", 2, voc)];
    expect(readContrasts(answers, [], "live").stage).toBe("no conclusion");
    expect(readContrasts(answers, [], "simulation").stage).toBe("likely");
  });

  it("finding 2: sets above the child's grade are never read or proposed", () => {
    const voc = { numeric: R, written: W, "read-aloud": W, everyday: R };
    const answers = [...ans("cs-bus", 1, voc), ...ans("cs-pages", 2, voc)];
    expect(readContrasts(answers, file.sets, "simulation", 3).stage).toBe("likely");
    const g1 = readContrasts(answers, file.sets, "simulation", 1);
    expect(g1.stage).toBe("no conclusion");
    expect(g1.next).toBeNull();
  });

  it("live mode reads nothing", () => {
    const voc = { numeric: R, written: W, "read-aloud": W, everyday: R };
    const r = readContrasts(
      [...ans("cs-birds-worms", 1, voc), ...ans("cs-cars", 2, voc)],
      file.sets,
      "live",
    );
    expect(r.stage).toBe("no conclusion");
  });
});
