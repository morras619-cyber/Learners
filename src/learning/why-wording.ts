/**
 * What parents are told about WHY a skill may be hard (Stage 49b-3 revision 2; plan 8.1).
 * DRAFT wording, for the founder and the teacher; the parent page (49b-5) will use it.
 *
 * Every message has three separate parts, so a parent can tell what Learners OBSERVED from what
 * it BELIEVES MIGHT be happening:
 *   saw   - facts only, about what was recorded;
 *   think - always tentative ("the answers so far suggest", "appears", "may"); never the whole
 *           topic, never certain;
 *   next  - what Learners will do.
 *
 * Founder review rules written in here:
 *  - Case D says a child was unsure or guessed ONLY when that was recorded (route "said" or
 *    "both"). Reached through scattered mistakes alone, it says so and nothing more.
 *  - Case B covers I1 AND I7, so it speaks of "what a fraction represents", not only the top and
 *    bottom numbers.
 * The Afrikaans is a developer draft, waiting for a first-language review.
 */
import type { UnsureRoute, Why, WhyCase } from "./why";

export type WhyText = { en: string; af: string };
export type WhyWords = { saw: WhyText; think: WhyText; next: WhyText };

/** The message keys: one per case, case D split by how it was reached, and "none". */
export type WhyWordsKey =
  Exclude<WhyCase, "unsure"> | `unsure_${UnsureRoute}` | "not_enough_evidence";

/** {child} is the nickname; {days} the number of different days the evidence spans. */
export const WHY_WORDS: Record<WhyWordsKey, WhyWords> = {
  slips: {
    saw: {
      en: "On {days} different days, most of {child}'s answers to questions about the idea were right. The wrong answers did not follow one pattern.",
      af: "Op {days} verskillende dae was die meeste van {child} se antwoorde op vrae oor die idee reg. Die verkeerde antwoorde het nie een patroon gevolg nie.",
    },
    think: {
      en: "The answers so far suggest {child} understands this idea, and the wrong answers may be slips in working out. This does not show that the whole topic is understood.",
      af: "Die antwoorde tot dusver dui daarop dat {child} hierdie idee verstaan, en die verkeerde antwoorde kan glipse in die uitwerk wees. Dit wys nie dat die hele onderwerp verstaan word nie.",
    },
    next: {
      en: "Keep practising, and check the working out step by step.",
      af: "Hou aan oefen, en kontroleer die uitwerk stap vir stap.",
    },
  },
  meaning: {
    saw: {
      en: "On {days} different days, the same kind of mistake about what a fraction means came up in practice, and also in short picture questions on that idea.",
      af: "Op {days} verskillende dae het dieselfde soort fout oor wat 'n breuk beteken in oefening voorgekom, en ook in kort prentvrae oor daardie idee.",
    },
    think: {
      en: "{child} appears to be still working out what a fraction represents: the whole, its equal parts, and the part we are talking about.",
      af: "Dit lyk of {child} nog besig is om uit te werk wat 'n breuk voorstel: die geheel, sy gelyke dele, en die deel waaroor ons praat.",
    },
    next: {
      en: "Teach this idea with pictures, then check again on another day.",
      af: "Leer hierdie idee met prente, en kontroleer dan weer op 'n ander dag.",
    },
  },
  steps_not_why: {
    saw: {
      en: "On {days} different days, most working-out questions were right, but most questions about why the working out works were not.",
      af: "Op {days} verskillende dae was die meeste uitwerkvrae reg, maar die meeste vrae oor hoekom die uitwerk werk, nie.",
    },
    think: {
      en: "{child} appears to be able to do the steps, but may not yet see why they work.",
      af: "Dit lyk of {child} die stappe kan doen, maar dalk nog nie sien hoekom hulle werk nie.",
    },
    next: {
      en: "Teach the idea behind the steps, then check again on another day.",
      af: "Leer die idee agter die stappe, en kontroleer dan weer op 'n ander dag.",
    },
  },
  unsure_said: {
    saw: {
      en: 'On {days} different days, {child} tapped "I\'m not sure yet" or chose "I guessed" several times.',
      af: 'Op {days} verskillende dae het {child} \'n paar keer "Ek is nog nie seker nie" gedruk of "Ek het geraai" gekies.',
    },
    think: {
      en: "We don't know yet why this is hard. We have not yet seen enough to explain the wrong answers.",
      af: "Ons weet nog nie hoekom dit moeilik is nie. Ons het nog nie genoeg gesien om die verkeerde antwoorde te verduidelik nie.",
    },
    next: {
      en: "First check the earlier skills this one needs. An earlier skill is only taught if that check shows a gap.",
      af: "Kontroleer eers die vroeëre vaardighede wat hierdie een nodig het. 'n Vroeëre vaardigheid word net geleer as daardie kontrole 'n gaping wys.",
    },
  },
  unsure_scattered: {
    saw: {
      en: "On {days} different days, {child}'s wrong answers showed several different kinds of mistake, with no one kind repeating.",
      af: "Op {days} verskillende dae het {child} se verkeerde antwoorde verskillende soorte foute gewys, sonder dat een soort herhaal het.",
    },
    think: {
      en: "We don't know yet why this is hard. The mistakes do not point to one idea, and we have not yet seen enough to explain them.",
      af: "Ons weet nog nie hoekom dit moeilik is nie. Die foute wys nie na een idee nie, en ons het nog nie genoeg gesien om hulle te verduidelik nie.",
    },
    next: {
      en: "First check the earlier skills this one needs. An earlier skill is only taught if that check shows a gap.",
      af: "Kontroleer eers die vroeëre vaardighede wat hierdie een nodig het. 'n Vroeëre vaardigheid word net geleer as daardie kontrole 'n gaping wys.",
    },
  },
  unsure_both: {
    saw: {
      en: 'On {days} different days, {child} tapped "I\'m not sure yet" or chose "I guessed" several times, and the wrong answers showed several different kinds of mistake.',
      af: 'Op {days} verskillende dae het {child} \'n paar keer "Ek is nog nie seker nie" gedruk of "Ek het geraai" gekies, en die verkeerde antwoorde het verskillende soorte foute gewys.',
    },
    think: {
      en: "We don't know yet why this is hard. We have not yet seen enough to explain the wrong answers.",
      af: "Ons weet nog nie hoekom dit moeilik is nie. Ons het nog nie genoeg gesien om die verkeerde antwoorde te verduidelik nie.",
    },
    next: {
      en: "First check the earlier skills this one needs. An earlier skill is only taught if that check shows a gap.",
      af: "Kontroleer eers die vroeëre vaardighede wat hierdie een nodig het. 'n Vroeëre vaardigheid word net geleer as daardie kontrole 'n gaping wys.",
    },
  },
  not_enough_evidence: {
    saw: {
      en: "Not enough answers on enough days yet.",
      af: "Nog nie genoeg antwoorde op genoeg dae nie.",
    },
    think: {
      en: "Not enough evidence yet to say why.",
      af: "Nog nie genoeg bewys om te sê hoekom nie.",
    },
    next: {
      en: "Keep practising and watch for a pattern.",
      af: "Hou aan oefen en kyk uit vir 'n patroon.",
    },
  },
};

/** Which message a result gets. "Not enough evidence" for mixed evidence too (plan 3.4). */
export function whyWordsKey(w: Why): WhyWordsKey {
  if (w.show === null) return "not_enough_evidence";
  if (w.show === "unsure") return `unsure_${w.route ?? "scattered"}`; // never claim it was said
  return w.show;
}

/** The three parts, filled in, in one language. */
export function parentWhy(w: Why, child: string, lang: "en" | "af") {
  const words = WHY_WORDS[whyWordsKey(w)];
  const days = w.show === null ? 0 : w.days;
  const fill = (t: WhyText) => t[lang].replaceAll("{child}", child).replaceAll("{days}", `${days}`);
  return { saw: fill(words.saw), think: fill(words.think), next: fill(words.next) };
}
