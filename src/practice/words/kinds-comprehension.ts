/**
 * More reading comprehension of Grades 4 to 7 (DRAFT, 1 January 2027): what words mean in their
 * text, what an action shows, mood, setting, the problem, who tells it, a summary, and why
 * something looks the way it does. The same promise as kinds-reading.ts: a rule only answers when
 * the question settles which skill it asks for.
 */
import type { Ask } from "./kinds";

export const COMPREHENSION_KINDS = [
  "read-words",
  "read-shows",
  "read-mood",
  "read-setting",
  "read-problem",
  "read-teller",
  "read-summary",
  "read-design",
] as const;
export type ComprehensionKind = (typeof COMPREHENSION_KINDS)[number];

const QUOTED = /(^|[\s(])['‘"“][^'’"”]*\p{L}.*?['’"”]($|[\s.,?!:;)-])/u;

const SUMMARY =
  /\b(best|beste|good|goeie) ((one|een)-(sentence|sin) )?(summary|opsomming)\b|\b(best sums? up|best summaris\w+)\b|\bsom\b.*\bbeste op\b|\bopsomming\b.*\b(die beste|in een sin)\b/i;
const TELLER =
  /^(who (tells|is telling) (this|the)|who is the narrator|which kind of narrator|wie vertel (die|hierdie)|wie is die verteller)\b(?! of this legend)|^(hoe weet .*\bpersoon-?verteller)/i;
const SETTING =
  /^(what is the setting|which words describe the setting|picture the setting|wat is die (ruimte|milieu|agtergrond \(tyd)|waar (en wanneer )?(speel|begin) (die|hierdie)|watter woorde beskryf die ruimte)/i;
const PROBLEM =
  /^(what (is|was) (the |\p{Lu}\p{L}+'s )?(main )?(problem|conflict)\b|what problem did|wat (is|was) (die|\p{Lu}\p{L}+ se) (hoof|\p{L}+ se )?(probleem|konflik)\b)/iu;
const MOOD =
  /^(what is the mood\b|what kind of feeling does|watter (gevoel|atmosfeer|stemming)\b|how does the \p{L}+ stanza make|which word (best )?describes the mood|wat is die (stemming|atmosfeer)|watter woorde? beskryf die (gevoel|stemming|atmosfeer) (by|in|van))/iu;
/** The mood of a person, or how it changes, is another task. */
const NOT_MOOD = /\b(change|changes|verander|se stemming|toneel)\b/i;
const DESIGN_LOOK =
  /\b(capital letters?|hoofletters|(big|large|bold|jagged|groot|vet|klein)\b[^?]*\b(letters|print)|spaces between|spasies tussen|spiky|(picture|photo|prent|foto)\b[^?]*\b(choice|keuse|face|kind)|chose? this (picture|photo)|hierdie (foto|prent) gekies)\b/i;

/** What the words are asked for: their meaning, or what they show without saying it? */
const MEANS =
  /\b(what (does|do) .*\bmean\b|what does this mean|what (is|are) (a|an|the) |wat beteken|wat is ['‘"“]?(n|’n|die) )/i;
const SHOWS =
  /\b(what (does|do) .*\b(show|shows|tell|tells)\b|tells? us that|this shows that|can you (infer|tell)|what can (you|we) infer|(was|is|does) \p{L}+( \p{L}+)? feel(ing)?\b|wat wys|wat sê dit|wat leer (ons|dit)|wat kan (ons|jy|'?ʼ?’?n mens) .*aflei|hoe (voel|het) .*(voel|hy|sy|oomblik)\b)/iu;
/** What a face or a body in a drawing shows is read in the same way. */
const BODY =
  /^(?=.*\b(show|shows|wys)\b)(?!.*\bmean\b)(what (does|do)|in (frame|panel) \d, what (does|do)|wat wys) .*\b(face|eyes|eyebrows|mouth|knees|body language|words and actions|gesig|oë|frons|mond|knieë|lyftaal)\b/i;
/** One word, a comparison or a name for something: "what does 'howled' tell you?" asks for meaning. */
const A_MEANING =
  /['‘"“](\p{L}+|an? \p{L}+ \p{L}+)['’"”]\s.*\b(tell|tells|show|shows)\b|\bwys die woord\b|\b(is called|word \p{L}+ genoem)\b|['‘"“][^'’"”]*\bsoos\b/iu;
/** The kind of language, its effect, a sign or a part of the page: no person or meaning in it. */
const ABOUT_LANGUAGE =
  /\b(effect|effek|figure of speech|stylfiguur|kind of|soort|purpose|doel|title|titel|extract is called|column|kolom|heading|opskrif|persuade|oortuig|suggest to|reader feel|formal|formele|instructions?|aanwysings|instruksies|frame|raam|panel|prent(jie)?|picture|keuse|capital|breaking news|actor|akteur|speler|subject|onderwerp|poem about|rhyme|rym|example|voorbeeld|cartoonist|message|boodskap|keerpunt|opening|saam|together|spotprenttekenaar|genre|brackets|hakies|lys|list|map|kaart)\b/i;

export function comprehensionAsk(q: Ask): ComprehensionKind | null {
  if (!q.passage || q.grade < 4) return null;
  if (q.format !== "choose_one" && q.format !== "best_explanation") return null;
  const p = q.prompt.trim().replace(/^(Hersiening|Eksamenhersiening|Revision|Exam revision): /, "");
  if (SUMMARY.test(p) && !/\b(doel|purpose|notes|nota)\b/i.test(p)) return "read-summary";
  if (TELLER.test(p)) return "read-teller";
  if (SETTING.test(p)) return "read-setting";
  if (PROBLEM.test(p) && !/\bproblem with\b/i.test(p)) return "read-problem";
  if (MOOD.test(p) && !NOT_MOOD.test(p)) return "read-mood";
  if (/^(why|hoekom)\b/i.test(p))
    return DESIGN_LOOK.test(p) && !/\b(small|klein) (letters|print)\b/i.test(p)
      ? "read-design"
      : null;
  if (BODY.test(p)) return "read-shows";
  if (!QUOTED.test(p) || ABOUT_LANGUAGE.test(p)) return null;
  if (SHOWS.test(p)) {
    const meaning = A_MEANING.test(p) && !/\bwat leer ons\b/i.test(p);
    return meaning ? "read-words" : "read-shows";
  }
  return MEANS.test(p) ? "read-words" : null;
}
