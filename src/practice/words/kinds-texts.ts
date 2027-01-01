/**
 * What a kind of text looks like, how an advert works on the reader, stereotypes, and what could
 * really happen (DRAFT, 1 January 2027). Grades 4 to 7, asked after every other language rule.
 */
import type { Ask, WordKind } from "./kinds";

export const TEXT_KINDS = ["text-kind", "persuade", "stereotype", "real-or-not"] as const;

/** "Choose ALL the features of this recipe." */
const FEATURES =
  /\b(features?|kenmerke?)\b.*\b(of|that|van|wat|kom)\b|\b(parts|clues) that show\b|\bdele wat in\b.*\bhoort\b|\bfeature shows\b/i;
/** "What kind of text is this?", "Match each kind of text to what it is." */
export const WHICH_KIND = /\b(kind|type) of text\b|\b(soort|tipe) teks\b/i;
const OTHER_FEATURES =
  /\b(poems?|gedig|poëtiese|formele|informal|formal|both|albei|does not|repeated|herhaal|plays only|fabel|notes|notas|and not a|rigtingaanwysing)\b/i;

/** Diaries, biographies and stories: true or made up, and written by whom? */
export const ABOUT_A_LIFE = (q: Ask): boolean =>
  /\b(diary|biograph\w*|dagboek|biografie|outobiografie)\b/i.test(
    [q.prompt, ...q.options, ...q.right].join(" "),
  );
/** "Choose the words that try to persuade": told apart from plain information. */
export const WHICH_WORDS = /\bwords or phrases\b|\boorredende\b|\bemoti(ewe|ve|onal)\b/i;

const PERSUADES = /\b(persuade[sd]?|oorreed|oorredende|oortuig)\b/i;
const IN_AN_ADVERT = /\b(advert|advertisement|advertensie)\b/i;
const WHY_OR_HOW = /\b(why|hoekom|how|hoe)\b/i;
/** Something else about an advert: proof, who it is for, or one kind of word. */
const NOT_THE_TRICK =
  /\b(proves|bewys|mainly|hoofsaaklik|aimed|teikengroep|plakkaat met|both|albei|letters|vir \p{L}+ oorreed|hoe lank|how long|how many|hoeveel)\b/iu;

const STEREOTYPE = /\bstereot[iy]pe\b/i;
const REAL_LIFE = /\breal life\b|\bregte lewe\b|\b(on)?realisties\w*\b|\b(un)?realistic\b/i;

export function textAsk(q: Ask): WordKind | null {
  if (q.grade < 4) return null;
  if (REAL_LIFE.test(q.prompt)) return q.passage ? "real-or-not" : null;
  if (STEREOTYPE.test(q.prompt) && q.format === "choose_one") return "stereotype";
  if (WHICH_KIND.test(q.prompt)) return q.format === "true_false" ? null : "text-kind";
  if (FEATURES.test(q.prompt) && !OTHER_FEATURES.test(q.prompt))
    return q.format === "choose_all" || q.format === "choose_one" ? "text-kind" : null;
  if (q.format === "true_false" || NOT_THE_TRICK.test(q.prompt)) return null;
  return PERSUADES.test(q.prompt) || (IN_AN_ADVERT.test(q.prompt) && WHY_OR_HOW.test(q.prompt))
    ? "persuade"
    : null;
}
