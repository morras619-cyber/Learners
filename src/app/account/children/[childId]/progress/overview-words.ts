/**
 * LE8.03, LE8.11, LE8.35: the words of the picture at the top of "How it is going". DRAFT, for the
 * founder, a teacher and a first-language Afrikaans reviewer; same wording rules as
 * progress-words.ts.
 */
import type { ParentLanguage } from "@/learning/engine/parent-words";

const EN = {
  title: "At a glance",
  counted: (n: number) =>
    n === 1 ? "1 topic or skill practised so far" : `${n} topics and skills practised so far`,
  steps: { before: "Not yet", now: "Alone", later: "Still knows it" },
  overTimeTitle: "Change over time",
  overTime:
    "We do not draw a line over the weeks yet. The questions differ from week to week, so a line could show a change that is not real.",
};

export type OverviewWords = typeof EN;

const AF: OverviewWords = {
  title: "In een oogopslag",
  counted: (n) =>
    n === 1
      ? "1 onderwerp of vaardigheid tot nou toe geoefen"
      : `${n} onderwerpe en vaardighede tot nou toe geoefen`,
  steps: { before: "Nog nie", now: "Alleen", later: "Weet dit nog" },
  overTimeTitle: "Verandering oor tyd",
  overTime:
    "Ons teken nog nie 'n lyn oor die weke nie. Die vrae verskil van week tot week, en so 'n lyn kan 'n verandering wys wat nie werklik is nie.",
};

export const overviewWords = (language: ParentLanguage) => (language === "af" ? AF : EN);
