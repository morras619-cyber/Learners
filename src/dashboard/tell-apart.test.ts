import { describe, expect, it } from "vitest";
import { displayTitle } from "@/components/kids/title";
import { tellApart, type NamedTopic } from "./tell-apart";

const topic = (id: string, over: Partial<NamedTopic> = {}): NamedTopic => ({
  id,
  title: "LEES EN KYK",
  subject: "Afrikaans Huistaal",
  term: 1,
  weeks: "1-10",
  ...over,
});
const names = (xs: NamedTopic[], language: "en" | "af" = "af") =>
  xs.map((x) => displayTitle(tellApart(xs, language).get(x.id)!));

describe("two topics with the same name are told apart by the plan itself", () => {
  it("by term", () => {
    expect(names([topic("a"), topic("b", { term: 2 })])).toEqual([
      "Lees en kyk (Kwartaal 1)",
      "Lees en kyk (Kwartaal 2)",
    ]);
  });
  it("by weeks inside one term, by subject across subjects", () => {
    const time = { title: "Time", subject: "Mathematics" };
    expect(
      names([topic("a", { ...time, weeks: "1-2" }), topic("b", { ...time, weeks: "5" })], "en"),
    ).toEqual(["Time (weeks 1-2)", "Time (week 5)"]);
    expect(
      names([topic("a"), topic("b", { subject: "Afrikaans Eerste Addisionele Taal" })]),
    ).toEqual([
      "Lees en kyk (Afrikaans Huistaal)",
      "Lees en kyk (Afrikaans Eerste Addisionele Taal)",
    ]);
  });
  it("a name that stands there once stays as printed; no difference is made up", () => {
    expect(names([topic("a"), topic("b", { title: "SKRYF" })])).toEqual(["Lees en kyk", "Skryf"]);
    const unknown = { weeks: "Not given in CAPS" };
    expect(names([topic("a", unknown), topic("b", unknown)])).toEqual([
      "Lees en kyk",
      "Lees en kyk",
    ]);
  });
});
