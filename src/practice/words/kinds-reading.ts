/**
 * Reading comprehension of Grades 4 to 7 (DRAFT, 31 December 2026): which reading skill a question
 * about a passage asks for. The simplest ones ("read-find", "read-why", "read-true") are in
 * kinds.ts. A lesson here has a small text of its own and teaches a way to read: it never opens
 * the child's own passage or answer.
 */
import type { Ask } from "./kinds";

export const READING_KINDS = [
  "read-theme",
  "read-predict",
  "read-person",
  "read-rhyme",
  "read-most",
  "read-more",
  "read-purpose",
  "read-reader",
  "read-choice",
  "read-all",
] as const;
export type ReadingKind = (typeof READING_KINDS)[number];

const THEME =
  /\b(message|moral|theme|lesson|boodskap|moraal|tema|les)\b[^?]*\b(of|does|do|can we|pas|van|leer)\b|\bwatter tema\b|\b(boodskap|les|message) sit\b/i;
/** Not what the whole text teaches: the name of the idea, a message in the story, a new ending. */
const NOT_THEME =
  /\b(poem|gedig|kind of|called|noem|diagram|doel|purpose|which reason|new ending|rest of|value|waarde|hoekom|why|eerste boodskap|email|e-pos|sms|twiet|tweet|moes|word|woord)\b/i;
const TITLE_ONLY =
  /\b(only|net)\b.*\b(title|headline|heading|titel|opskrif)\b|\b(title|titel|headline|opskrif)\b.*\b(prediction|predict|voorspel(ling)?|most likely)\b|\bvoorspelling\b.*\btitel\b|\blees net die titel\b/i;
const PERSON =
  /^([Ww]hich words? (best )?describes? (?!the)\p{Lu}|[Ww]atter woorde? beskryf (?!die (toon|gevoel|stemming|grafiek|ruimte)))/u;
const NOT_PERSON =
  /\b(tone|toon|mood|stemming|setting|ruimte|rhyme|rym|graph|grafiek|tweet|twiet|poem|gedig)\b/i;
const RHYME =
  /^(which|watter) (word|woord)( in (the|die) (\p{L}+ )?\p{L}+( van \S+( \p{L}+)?)?)?( rhymes with| rym met) ['"‘“]?\p{L}+/iu;
const MOST =
  /\b(most|fewest|least|meeste|minste|(hot|cold|warm|wet|dri|long|short)(t)?(m)?est|(koud|warm|nat|droog|lang|kort)ste)\b/i;
const MORE =
  /^(how many|by how (much|many)|hoeveel)\b[^?]*\b(more|fewer|warmer|colder|meer|minder|kouer)\b[^?]*\b(than|as)\b/i;
const PURPOSE =
  /\bwhat is the (main )?purpose of (this|the|text)\b|^(wat is die (hoof)?doel van)\b/i;
const NOT_PURPOSE =
  /\b(lys|list|step|stap|paragraph|paragraaf|line|reël|picture|prent|heading|opskrif|boodskap|caption|byskrif|scene|toneel)\b/i;
const READER = /\b(audience|teikengehoor|teikenmark)\b|^(who is this .* for\b|vir wie is)/i;
const CHOICE =
  /^(why (does|did|do|has|is|are|might) (the|this) (\p{L}+ )?(poet|writer|author|poster|designer|advert|advertisement|cartoonist|reporter|article|notice|flyer|infographic|playwright)\b|hoekom (gebruik|herhaal|begin|eindig|wys|stel|skryf|laat|het) (die|hierdie) (\p{L}+ )?(digter|skrywer|plakkaat|advertensie|tekenaar|spotprenttekenaar|verslaggewer|berig|kennisgewing|strooibiljet|infografika)\b)/iu;
const LOOKS_AT_WORDS =
  /\b(gemeen|same|regte lewe|real life|opsomming|commands|bevele|informal|rhym\w*|rym\w*|noun|verb|adjective|naamwoord\w*|werkwoord\w*|word|words|woord|woorde|lines?|reëls?|sentences? that|true of (a|all)|kenmerke|features?|facts?|feite|opinions?|menings?|both|albei|not|nie|poet|digter|parts?|dele|steps?|stappe|sounds?|klanke?|order|rules?|reëls)\b/i;

export function readingAsk(q: Ask): ReadingKind | null {
  if (!q.passage || q.grade < 4) return null;
  const p = q.prompt.trim();
  const right = (q.right[0] ?? "").trim();
  if (q.format === "choose_all")
    return LOOKS_AT_WORDS.test(p) || q.right.length < 2 ? null : "read-all";
  if (q.format !== "choose_one" && q.format !== "best_explanation") return null;

  if (RHYME.test(p)) return "read-rhyme";
  if (TITLE_ONLY.test(p) && !/\btitle starts with\b/i.test(p)) return "read-predict";
  if (THEME.test(p) && !NOT_THEME.test(p)) return "read-theme";
  if (PERSON.test(p) && !NOT_PERSON.test(p)) return "read-person";
  // Nobody is "you" in a diary.
  if (READER.test(p) && !/\b(diary|dagboek)\b/i.test(p)) return "read-reader";
  if (PURPOSE.test(p) && !NOT_PURPOSE.test(p)) return "read-purpose";
  if (CHOICE.test(p) && !/\bwant to\b/.test(p)) return "read-choice";
  if (MORE.test(p) && /\d/.test(right)) return "read-more";
  if (
    MOST.test(p) &&
    // The second most, or metres next to kilometres: the biggest number is not the answer.
    !/\b(second|third|tweede|derde)\b/i.test(p) &&
    !(/\d\s?km\b/.test(q.passage) && /\d\s?m\b/.test(q.passage)) &&
    /^(which|what|wat|watter|wie|who|in which|in watter|waar|where)\b/i.test(p) &&
    !/\b(likely|important|belangrikste|of the story|help\w*|feeling|think|probably|words|note|language|reason|sentence|sin)\b/i.test(
      p,
    )
  )
    return "read-most";
  return null;
}
