/**
 * Afrikaans sounds, letters and spelling (DRAFT): see kinds-afr.ts. Mostly Grades 1 to 3; the two
 * dots, the hyphen and the long or short sound are also asked in Grades 4 to 7.
 */
import type { Ask } from "./kinds";
import type { AfrAsk } from "./kinds-afr";

/** Small letters, straight quotes, one space: what the rules look at. */
export const plainAsk = (s: string) =>
  s
    .toLocaleLowerCase("en")
    .replace(/[‘’`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
const V = "aeiouyêëïôûáéíóú";
export const beats = (w: string) =>
  w.replace(/([aeiou])(?=[ëïö])/g, "$1-").match(new RegExp(`[${V}]+`, "gu"))?.length ?? 0;
const WHICH = "(?:in )?watter (?:een|twee|woorde?|woordjie|prent|getalwoorde)";

/** The letters that a "which word starts with, ends with or has" question is about, and where. */
export function soundAsked(q: Ask): { where: "start" | "end" | "in"; letters: string } | null {
  const p = plainAsk(q.prompt);
  const right = plainAsk(q.right[0] ?? "").replace(/^-|-$/g, "");
  const letters = (re: RegExp) => re.exec(p)?.[1];
  const start =
    letters(new RegExp(`^${WHICH} begin met (?:die |'n )?([a-z]{1,3})\\?$`, "u")) ??
    letters(/^(?:dit|hierdie dier|[\p{L}]+) begin met (?:die )?([a-z]{1,3})\.$/u);
  if (start) return { where: "start", letters: start };
  if (/^(wat is die beginklank van|met watter (?:twee |drie )?klanke begin) \p{L}+\?$/u.test(p))
    return { where: "start", letters: right };
  const end =
    letters(new RegExp(`^${WHICH} eindig (?:met|op) (?:die )?-?([a-z]{1,4})\\?$`, "u")) ??
    letters(new RegExp(`^${WHICH} (?:is|hoort) in die -([a-z]{2,3})-familie\\?$`, "u")) ??
    letters(/^(?:dit|[\p{L} ]+) eindig (?:met|op) -?([a-z]{1,4})\.$/u) ??
    letters(/^waar is -([a-z]{1,3}) aan die einde\?$/u);
  if (end) return { where: "end", letters: end };
  const inside =
    letters(
      new RegExp(
        `^${WHICH} (?:het|hoor jy|hoor ons) (?:die klank |die |'n )?(?:lang |kort )?([${V}]{1,3})(?:-klank)?\\?$`,
        "u",
      ),
    ) ??
    letters(new RegExp(`^ons hoor ([${V}]{1,3}) in (?:\\p{L}+|hierdie woord)\\.$`, "u")) ??
    letters(
      new RegExp(
        `^\\p{L}+(?: en \\p{L}+)? het (?:albei )?(?:die klank |'n (?:lang |kort )?)?([${V}]{1,3})(?:-klank)?\\.$`,
        "u",
      ),
    );
  if (inside) return { where: "in", letters: inside };
  if (/^(watter klank hoor jy in|watter vokaal is in) \p{L}+\?$/u.test(p))
    return new RegExp(`^[${V}]{1,3}$`, "u").test(right) ? { where: "in", letters: right } : null;
  return null;
}
function findLetters(q: Ask): string | null {
  const s = soundAsked(q);
  if (!s) return null;
  const { where, letters } = s;
  const wrong = q.options.map(plainAsk).filter((o) => !q.right.map(plainAsk).includes(o));
  if (where === "in") {
    if (/^(aa|ee|oo|uu)$/.test(letters)) return "in-long";
    if (/^(oe|ie|eu|ui|ei|ou)$/.test(letters))
      // Y sounds like ei: the ear cannot tell those two.
      return letters === "ei" && wrong.some((o) => /y/.test(o)) ? null : "in-pair";
    if (/^(aai|ooi|oei|eeu)$/.test(letters)) return "in-three";
    // Buur has the letter u but not that sound: eye and ear would then disagree.
    if (!/^[aeiouy]$/.test(letters)) return null;
    if (/\bkort [aeiou]\?$/.test(plainAsk(q.prompt))) return "in-short";
    return wrong.some((o) => o.includes(letters)) ? null : "in-one";
  }
  // V sounds like f, and an x or a c does not say its own name.
  // N and g make one sound together, so "hear both" is not true there.
  if (/[xcqv]/.test(letters) || (where === "end" && letters === "ng")) return null;
  if (where === "start") {
    if (letters === "f" && wrong.some((o) => o.startsWith("v"))) return null;
    if (letters.length > 1 && /[aeiouy]/.test(letters)) return null;
    return `start-${letters.length}`;
  }
  if (/[aeiouy]/.test(letters)) return "end-part";
  // One last t sounds like one last d: nothing to hear there.
  if (/[dt]$/.test(letters)) return letters.length > 1 ? "end-t" : null;
  return letters.length === 1 ? "end-1" : letters.length === 2 ? "end-2" : null;
}

function box(p: string, q: Ask): string | null {
  if (/^waar hoor jy die \p{L}\?$|^die \p{L} is (aan die (begin|einde)|in die middel)\.$/u.test(p))
    return "place";
  if (
    /^hoeveel klanke (hoor jy|het)( in)?( \p{L}+)?\?$|^watter twee het (twee|drie|vier) klanke\?$|^\p{L}+ het (twee|drie|vier|vyf) klanke\.$/u.test(
      p,
    )
  )
    return "count";
  return /^(watter klank is in die middel\?|(\p{L}+: )?wat is die middelste klank\?|die (eerste|middelste|laaste) klank in \p{L}+\?|wat hoor jy (eerste|laaste) in \p{L}+\?)$/u.test(
    p,
  ) && q.format === "choose_one"
    ? "spot"
    : null;
}
function swap(p: string): string | null {
  if (/^(sê )?\p{L}+ sonder \p{L}+( is (\p{L}+|___))?\.$/u.test(p)) return "without";
  return /^(vervang \p{L}+ in \p{L}+|\p{L}+: vervang \p{L}+) met \p{L}+\.$|^sit \p{L}+ voor -\p{L}+\. watter woord\?$/u.test(
    p,
  )
    ? "swap"
    : null;
}
function blend(p: string, q: Ask): string | null {
  if (
    /^(voeg (die klanke )?|sê die klanke )saam: [\p{L}-]+\.?$|^\p{L}+ en \p{L}+ maak \p{L}+\.$/u.test(
      p,
    )
  )
    return "blend";
  if (/^watter woord is (\p{L}+-)+\p{L}+\?$|^pas die prent by die stukkies\.$/u.test(p))
    return "beats";
  return q.format === "order" && /^sit die (lettergrepe|stukkies) in volgorde\.$/.test(p)
    ? "pieces"
    : null;
}
const INSIDE =
  /^(watter woordjie is in \p{L}+\?|watter twee woord(jies|e) is in \p{L}+\?|watter twee het die woordjie \p{L}+\?|in watter twee woorde staan \p{L}+\?|\p{L}+ het die woordjie \p{L}+ in\.)$/u;

/** Words whose longer form lets you hear the last letter: honde, brode, planete. */
const LONGER =
  /^(hond|hand|brood|geld|woord|perd|kameelperd|arend|duisend|vriend|planeet|voete|hande|ruit|land|maand|bord)$/;
function spellEnd(p: string, q: Ask): string | null {
  const said = /^ons skryf (\p{L}+) met 'n [dt]\.$|^hoekom eindig (\p{L}+) met d\?$/u.exec(p);
  if (said) return LONGER.test(said[1] ?? said[2]) ? "longer" : null;
  if (q.format !== "choose_one" && q.format !== "word_bank") return null;
  const right = plainAsk(q.right[0] ?? "");
  const other = right.replace(/[dt](?=e?$)/, (c) => (c === "d" ? "t" : "d"));
  return LONGER.test(right) && q.options.map(plainAsk).includes(other) ? "longer" : null;
}

/** All double letters written once: "lekker" and "leker" are then the same. */
const once = (w: string) => w.replace(/(\p{L})\1+/gu, "$1");
function spellLength(p: string, q: Ask): string | null {
  if (
    /\b(oop|geslote) lettergreep\?$|^watter lettergreep is |^watter lettergrepe is oop|^in (\p{L}+-)+\p{L}+ is \p{L}+ (oop|geslote)\.$|^hoekom (het|kry) \p{L}+ (net een \p{L}|twee \p{L}'s)\?$|^\p{L}+ het een \p{L}\. hoekom\?$|^ons skryf twee \p{L}'s in \p{L}+\.$/u.test(
      p,
    )
  )
    return "open";
  if (q.format !== "choose_one" && q.format !== "word_bank") return null;
  if (
    q.format === "choose_one" &&
    !/^(watter woord is reg gespel|hoe spel ons hierdie prent)\?$/.test(p)
  )
    return null;
  const right = plainAsk(q.right[0] ?? "");
  if (!/^\p{L}{3,}$/u.test(right) || /[ëêôûï]/.test(right)) return null;
  const wrong = q.options.map(plainAsk).filter((o) => o !== right);
  // Three of the same letter are never right: then there is nothing to hear.
  const near = wrong.filter((o) => once(o) === once(right) && !/(\p{L})\1\1/u.test(o));
  if (near.length === 0 || near.length < wrong.length / 2) return null;
  // Nagg, sterr: long or short does not say why that is not right.
  if (beats(right) === 1 && wrong.some((o) => /([^aeiou])\1$/.test(o)))
    return /^[^aeiouy]+[aeiou][^aeiouy]+$/.test(right) ? "one-end" : null;
  const long = /(aa|ee|oo|uu)(?![iu])/;
  if (beats(right) === 1)
    return !/(eeu|aai|ooi|oei)/.test(right) && near.some((o) => long.test(o) !== long.test(right))
      ? "one-beat"
      : null;
  if (/([bdfgklmnprst])\1[aeiour]/.test(right)) return "short-two";
  return !long.test(right) && near.some((o) => long.test(o)) ? "long-one" : null;
}

/** Two vowels that must stay apart: re-ën, ge-ëet, vo-ël. */
const DOTTED = /[eio][ëï]/;
function dots(p: string, q: Ask): string | null {
  if (/\b(kappie|gravis|akuut)\b/.test(p)) return null;
  if (/\bdeelteken\b/.test(p) && q.format !== "match") return "apart";
  if (q.format !== "choose_one" && q.format !== "word_bank") return null;
  const bones = (s: string) =>
    plainAsk(s).replace(/^het /, "").normalize("NFD").replace(/\p{M}/gu, "");
  const right = plainAsk(q.right[0] ?? "").replace(/^het /, "");
  return DOTTED.test(right) &&
    /^\p{L}+$/u.test(right) &&
    q.options.some((o) => plainAsk(o) !== plainAsk(q.right[0]) && bones(o) === bones(right))
    ? "apart"
    : null;
}
/** "Pan en pen rym": not with the words that the older rhyme lessons use as their example. */
const RHYMED = /\b(bok|bak|bos|rok|hok|sok|sand|hand|hond|sak|land|band)\b/;
function rhyme(p: string): string | null {
  if (/^\p{L}+(, \p{L}+)? en \p{L}+ rym\.$/u.test(p)) return RHYMED.test(p) ? null : "pair";
  if (/^watter (paar|twee|prent) rym( met \p{L}+)?\?$/u.test(p)) return "which";
  return /^pas die (rymwoorde|woorde wat rym)\.$/.test(p) ? "match" : null;
}
function same(p: string): string | null {
  if (
    /^watter woorde? is (dieselfde|anders) as '?\p{L}+'?\?$|^pas (die woorde wat dieselfde is|dieselfde woorde)\.$|^'?\p{L}+'? en '?\p{L}+'? is dieselfde( woord)?\.$|^soek dié woorde:/u.test(
      p,
    )
  )
    return "letters";
  return /^'[\p{L} ]+' staan in: .+$|^in watter sinne staan '[\p{L} ]+'\?$/u.test(p)
    ? "in-line"
    : null;
}
const SYLLABLES =
  /^(hoeveel lettergrepe( het \p{L}+)?\?|watter (een|twee|woorde) het (een|twee|drie|vier) lettergre(ep|pe)\?|\p{L}+ het (een|twee|drie|vier) lettergre(ep|pe)\.)$/u;
function split(p: string): string | null {
  const word =
    /^verdeel (\p{L}+) in lettergrepe\.$|^hoe breek ons (\p{L}+) op\?$|^ons verdeel (\p{L}+) so:/u.exec(
      p,
    );
  const w = word?.slice(1).find(Boolean);
  if (!w) return null;
  // How many letters stand between the first two vowels: le-pel, kat-te, win-ter.
  const between = /^[^aeiou]*[aeiouy]+([^aeiouy]+)[aeiouy]/.exec(w)?.[1].length;
  return between === 1 ? "one" : between === 2 ? "two" : null;
}

export function lettersAsk(q: Ask): AfrAsk | null {
  if (q.passage) return null;
  const p = plainAsk(q.prompt);
  const say = (kind: AfrAsk["kind"], ask: string | null): AfrAsk | null =>
    ask ? { kind, ask } : null;
  const dotted = say("two-dots", dots(p, q));
  if (dotted || q.grade > 3) return dotted;
  return (
    say("spell-length", spellLength(p, q)) ??
    say("sound-box", box(p, q)) ??
    say("letter-find", findLetters(q)) ??
    say("sound-swap", swap(p)) ??
    say("join-parts", blend(p, q)) ??
    // "kom + buistafel": the letters of every choice are there, so looking does not settle it.
    say(
      "word-inside",
      !INSIDE.test(p) ? null : q.options.some((o) => /\+/.test(o)) ? "two-parts" : "small",
    ) ??
    say("spell-end", spellEnd(p, q)) ??
    say("rhyme", rhyme(p)) ??
    say("same-letters", same(p)) ??
    say("syllables", SYLLABLES.test(p) ? "claps" : null) ??
    say("split-word", split(p))
  );
}
