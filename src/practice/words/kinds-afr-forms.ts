/**
 * Afrikaans word forms, sentences and reading (DRAFT): see kinds-afr.ts. Grades 1 to 3 first, then
 * the few word and sentence tasks of Grades 4 to 7 that the older rules do not know.
 */
import type { Ask } from "./kinds";
import type { AfrAsk } from "./kinds-afr";
import { beats, plainAsk } from "./kinds-afr-letters";
import { pluralAsk } from "./kinds-young";

const set = (s: string) => new Set(s.split("|"));
type Parts = { p: string; o: string[]; right: string; wrong: string[]; gap: boolean };
const parts = (q: Ask): Parts => {
  const p = plainAsk(q.prompt);
  const o = q.options.map(plainAsk);
  const right = plainAsk(q.right[0] ?? "");
  return {
    p,
    o,
    right,
    wrong: o.filter((x) => !q.right.map(plainAsk).includes(x)),
    gap: q.format === "word_bank" && p.includes("___"),
  };
};
const one = (q: Ask) => q.format === "choose_one" || q.format === "best_explanation";
const pick = (q: Ask) => one(q) || q.format === "choose_all";

// ---- one and more than one
/** Does this pair follow "kort of lank" or "-e of -s"? The rule itself is in kinds-young.ts. */
const way = (q: Ask, single: string, more: string, options: string[] = [single]) =>
  pluralAsk({
    ...q,
    prompt: `Een ${single}, twee ...`,
    options: [more, ...options],
    right: [more],
  });
const COUNTED = /\b(twee|drie|vier|vyf|ses|agt|tien|baie|al die)( \p{L}+)? ___/u;
function plural(q: Ask, { p, o, right, gap }: Parts): string | null {
  if (q.grade > 3) return null;
  if (
    /^watter (woorde? (is ('n )?meervoude?|sê meer as een|beteken meer as een)|twee is meer as een)\?$/.test(
      p,
    ) ||
    /^\p{L}+ is ('n meervoud|meer as een \p{L}+)\.$/u.test(p)
  )
    return q.grade === 1 && q.format === "true_false" ? null : "which-more";
  const pair = /^een (\p{L}+), twee (\p{L}+)\.$/u.exec(p);
  // A false one ("een stoel, twee stoels") still asks which ending.
  if (pair)
    return (
      way(q, pair[1], pair[2]) ??
      (pair[2] === `${pair[1]}s` && beats(pair[1]) === 1 ? "s-or-e" : null)
    );
  const make = /^maak die meervoud van (\p{L}+)\.$/u.exec(p)?.[1];
  if (make) {
    const stem = make.replace(/([aeou])\1([^aeiou])$/, "$1$2");
    if (stem !== make) return "short-long";
    if (beats(make) > 1) return "s-or-e";
    return /[^aeiou][aeiou][^aeiou]$/.test(make) ? "short-long" : null;
  }
  if (gap && COUNTED.test(p) && o.length >= 3) {
    // The shortest choice that the others start with is the word for one.
    const single = o.find((x) => x !== right && o.filter((y) => y.startsWith(x)).length >= 2);
    return single ? way(q, single, right, o) : null;
  }
  return null;
}

// ---- when
const PAST = /^(\p{L}+ )*het( \p{L}+)* ge\p{L}+\.?$/u;
const ASKS_TIME =
  /\b(verlede|teenwoordige|toekomende) tyd\b|\bteenwoordig:|\b(gebeur|het) (nou|later|reeds|al|gister)\b.*(gebeur)?|\b(gaan|moet) nog gebeur\b|^nou of (later|verby)\?$|^wat doen die \p{L}+ nou\?$|^pas die (sin|dele) (by die tyd|saam)\.$|\bvertel van (gister|môre)|\bwat nou gebeur\b/u;
/** Verbs without ge-, and was, is, had: another rule. */
const NO_GE = /\b(ver(trek|koop|loor|tel)|besoek|begin|onthou|was|is|wees|kon|wou|moes)\b/;
function tense(q: Ask, { p, o, right, wrong, gap }: Parts): string | null {
  const said = [/['"](.+?)['"]/.exec(p)?.[1] ?? "", /: (.+)$/.exec(p)?.[1] ?? "", ...o];
  if (gap) {
    if (q.grade > 3) return null;
    if (/^ge\p{L}+$/u.test(right) && /\bhet\b/.test(p))
      return wrong.some((w) => right.endsWith(w)) && !/[ëê]/.test(right) ? "make-past" : null;
    if (right === "sal" && !/[?]/.test(p) && wrong.includes("het")) return "helper";
    const bare = wrong.some((w) => w === `ge${right}` || w === `sal ${right}`);
    return bare && !/\b(sal|het|gister|verlede|môre|volgende)\b/.test(p) ? "now" : null;
  }
  if (q.grade <= 3 && /^(maak dit teenwoordig:|teenwoordige tyd van) ['"]?.*\bhet\b.*\bge/.test(p))
    return "to-now";
  const sides = (q.targets ?? []).map(plainAsk);
  const named =
    sides.length > 1 && sides.every((t) => /^(verlede|teenwoordige|toekomende) tyd$/.test(t));
  if (!named && !ASKS_TIME.test(p)) return null;
  if (/\btydwoord\b|\bwatter woorde? (wys|sê)\b/.test(p)) return null;
  // "Het gewas": was is a verb for washing there. "Was" alone, and verbs without ge-, are not.
  if ([...said, ...(named ? [] : sides)].some((s) => NO_GE.test(s))) return null;
  if (q.grade > 3) return named ? "which-time" : null;
  if (
    /^(verlede tyd van|maak dit verlede tyd|verander na verlede tyd|pas by die verlede tyd)/.test(
      p,
    ) &&
    (q.format === "match" || PAST.test(right.replace(/^\p{Lu}/u, "")))
  )
    return "make-past";
  return "which-time";
}

// ---- small words
const WHO = set("hy|sy|dit|hulle|ons|ek|jy|julle|hom|haar");
const WHOSE = set("my|jou|sy|haar|ons|hulle");
/** The owner is named, and the thing stands after the gap: "die meisie pak ___ eie tas". */
const AN_OWNER = /\bbehoort aan die \p{L}+\. dit is ___ |^die \p{L}+ \p{L}+ ___ eie /u;
/** The usual board says "hy: seun of man": with these questions that would be the answer itself. */
const A_CHILD = /^die (seun|meisie) /;
const HE_OR_SHE =
  /\b(pa|oupa|oom|seun|broer|man|sy|hom|ma|mamma|ouma|tannie|meisie|suster|vrou|haar)\b/;
function standIn(q: Ask, { p, right, wrong, gap }: Parts): string | null {
  if (q.grade > 3) return null;
  if (q.format === "match") {
    const all = (re: RegExp) => (q.targets ?? []).length > 1 && q.targets!.every((t) => re.test(t));
    if (/^wie se \p{L}+ is dit\?$/u.test(p) && all(/^(sy|haar|hulle) \p{L}+$/u)) return "whose";
    if (p !== "watter woord pas?" || !all(/^(hy|sy|hulle)$/)) return null;
    return q.options.some((x) => A_CHILD.test(`${plainAsk(x)} `)) ? "who-child" : "who";
  }
  if (gap && /^(sy|haar)$/.test(right) && wrong.every((w) => WHOSE.has(w)) && AN_OWNER.test(p))
    return "whose";
  // My never stands for a person by itself.
  const small = wrong.filter((w) => WHO.has(w) || w === "my").length;
  if (gap && WHO.has(right) && small === wrong.length) {
    // Who it is must be said before the gap, and nothing that is owned may follow it.
    // A name alone does not say whether it is a boy or a girl: Pa, Ouma, sy or haar does.
    if (/^(hy|sy)$/.test(right) && !HE_OR_SHE.test(p)) return null;
    return /^(hy|sy|dit|hulle|ons)$/.test(right) &&
      /([.;,] (want )?___|^\p{L}+( \p{L}+)*[.:,;] ___)/u.test(p) &&
      !/___ (hond|skoen|klaskamer|boek|bal)/.test(p)
      ? /^(hy|sy)$/.test(right) && A_CHILD.test(p)
        ? "who-child"
        : "who"
      : null;
  }
  return null;
}
function theOrA(q: Ask, { p, o, right, gap }: Parts): string | null {
  if (gap && o.length === 2 && o.includes("'n") && o.includes("die"))
    return right === "die" ? "known" : right === "'n" ? "any" : null;
  if (q.grade <= 3 && /^watter sin is spesifiek\?$/.test(p)) return "known";
  // Every choice is a whole sentence, with 'n or die in it already.
  if (q.grade <= 3 && /^watter sinne praat van enige ding\?$/.test(p)) return "any-line";
  return null;
}
const PLACES = set("op|in|onder|bo-op|deur|uit|oor|langs|agter|voor|na|bo|tussen|by");
/** "Stap ___ die park": across, through and on are all possible. */
const TWO_PLACES = /\bstap ___ die park\b|\bhardloop\b/;
function place(q: Ask, { p, o, right, gap }: Parts): string | null {
  return q.grade <= 3 &&
    gap &&
    PLACES.has(right) &&
    o.every((x) => PLACES.has(x)) &&
    !TWO_PLACES.test(p) &&
    !/^(na|deur|oor|uit)$/.test(right)
    ? "where"
    : null;
}
function compare(q: Ask, { p, right, wrong }: Parts): string | null {
  // Lank, langer, langste: the word itself changes, and "lankste" follows the rule.
  const first = /^(\p{L}+),/u.exec(p)?.[1];
  if (q.grade > 3) return null;
  if (wrong.includes(`${first}ste`) && !right.startsWith(`${first}`)) return "changed";
  if (
    /^\p{L}+, (\p{L}+|\.\.\.), (\.\.\.|\p{L}+)$/u.test(p) ||
    /^die trappe is: .+\.$|^sit die trappe in volgorde\.$/.test(p)
  )
    return "steps";
  return null;
}
function count(q: Ask, { p }: Parts): string | null {
  if (q.grade > 3) return null;
  return /\b(ontelbaar|telbaar)\b|\bkan ons (nie )?tel( nie)?\?$|^ons kan \p{L}+ tel\.$|^voor watter woord pas 'drie'\?$/u.test(
    p,
  )
    ? "can-count"
    : null;
}

// ---- sentences
const words = (s: string) =>
  plainAsk(s)
    .replace(/[.?!,]/g, "")
    .split(" ")
    .sort()
    .join(" ");
/** "Spaar water": a command has no who. */
const A_DOER = /^(Die|Ons|Ek|Hy|Sy|Hulle|Sipho|Neo) /;
function order(q: Ask, { o, right }: Parts): string | null {
  if (!one(q) || q.grade > 3 || right.split(" ").length < 3 || /["']/.test(right)) return null;
  const say = (s: string) => s.replace(/[.?!,]/g, "");
  return o.length >= 3 &&
    o.every((x) => words(x) === words(right)) &&
    new Set(o.map(say)).size === o.length &&
    !/\?$/.test(right)
    ? A_DOER.test(q.right[0])
      ? "which"
      : "command"
    : null;
}
const A_NAME =
  /^watter (twee name is|naam is) reg geskryf\?$|^watter woorde? (kry|moet) (altyd )?'n hoofletter( kry)?\?$|^watter een het 'n hoofletter\?$/;
function marks(q: Ask, { p, right }: Parts): string | null {
  if (q.grade > 3 || !pick(q)) return null;
  // Days and months follow a rule of their own.
  if (A_NAME.test(p)) return /(dag|desember|maart|mei)$/.test(right) ? null : "name-word";
  if (/^wat ontbreek( in)?: .+|^watter teken kort: .+/.test(p)) {
    // "Pa ry na durban.": nothing is missing at the front or at the end.
    if (/hoofletter/.test(right) && /: \p{Lu}/u.test(q.prompt)) return "name-in-line";
    return /komma|^,$/.test(right) ? null : "missing";
  }
  return null;
}
function job(q: Ask, { p }: Parts): string | null {
  return q.grade <= 3 &&
    pick(q) &&
    /^watter (een|sin) is 'n (vraag|vraagsin|bevelsin|stelsin|stelling)\?$|^watter twee is vrae\?$/.test(
      p,
    )
    ? "find"
    : null;
}
/** Only things to count: no words and no figures. */
const DOTS = /^[^\p{L}\d]+$/u;
function moreLess(q: Ask, { p, gap }: Parts): string | null {
  if (q.grade > 3) return null;
  if (
    one(q) &&
    /\b(meer|minder|minste|meeste)\b/.test(p) &&
    !/\bhand\b/.test(p) &&
    q.options.every((x) => DOTS.test(x))
  )
    return "pairs";
  return gap &&
    /[●★■🐄].*[●★■🐄]/u.test(p) &&
    /\b(meer|minder)\b/.test([p, ...q.options].join(" ").toLowerCase())
    ? "pairs"
    : null;
}

// ---- a word that makes sense
/** Words that need their own reason (who, when, whose): "does it make sense?" does not settle those. */
const FUNCTION = set(
  "die|het|is|was|sal|kan|wil|gaan|moet|word|hy|sy|ons|jy|ek|julle|hulle|dit|my|jou|haar|hom|myne|joune|syne|hare|en|maar|want|of|dat|wat|wie|waar|daar|hier|nie|nog|ook|dan|toe|nou|eers|elke|hoe|vir|van|met|meer|minder|baie|op|in|onder|by|uit|deur|oor|na|aan|langs|agter|voor|sonder|bo-op|so|se|sê",
);
const edits = (a: string, b: string) => {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let k = 1; k <= b.length; k++)
      next[k] = Math.min(row[k] + 1, next[k - 1] + 1, row[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};
function sense(q: Ask, { p, o, right, wrong, gap }: Parts): string | null {
  if (q.grade > 3) return null;
  const words = o.every((x) => /^\p{L}{2,}$/u.test(x));
  const apart = o.every((a, i) => o.every((b, k) => k <= i || edits(a, b) > 1));
  if (q.format === "match")
    return /^pas die woord by die sin\.$/.test(p) &&
      (q.targets ?? []).every((t) => t.includes("___")) &&
      words &&
      apart &&
      !o.some((x) => FUNCTION.has(x))
      ? "pairs"
      : null;
  const stems = o.map((x) => x.replace(/^ge/, "").slice(0, 4));
  return gap &&
    /^lees die sin/.test(plainAsk(q.hint)) &&
    words &&
    apart &&
    right.length > 2 &&
    !FUNCTION.has(right) &&
    wrong.length > 1 &&
    !/^(wie|wat|rym|kies)\b|[●★■🐄\d]/u.test(p) &&
    new Set(stems).size === stems.length
    ? "sense"
    : null;
}

// ---- reading, Grades 1 to 3
const ABOUT =
  /^waaroor gaan (die|hierdie) (storie|teks|gedig|boodskap|brief|berig|kennisgewing|plakkaat)\?$/;
const TITLE = /^(watter ander titel pas|wat is 'n goeie (nuwe |ander )(titel|nuwe titel))\?$/;
const small = set("die|van|vir|met|het|sy|haar|hul|hulle|is|in|op|en|dit|na|hy|nie|by|toe|om|te");
const content = (t: string) =>
  (t.match(/[\p{L}\d]+/gu) ?? []).filter((w) => !small.has(w) && (w.length > 2 || /\d/.test(w)));
const stem = (w: string) => w.replace(/^ge(?=\p{L}{3})/u, "").slice(0, 5);
const NOT_ONE_SENTENCE =
  /\b(hoekom|waarom|voel|dink|dalk|titel|storie|teks|gedig|digter|skrywer|reëls?|sinne?|woorde?|beteken|probleem|les|eerste|laaste|volgende|ná|voor|meeste|minste|meer|minder|hoofkarakter|karakter|warmste|koudste|einde|begin|advertensie|plakkaat|prent|kaart|grafiek|waaroor|rym|soort|strofe|opskrif|bladsy|hoeveel|vertel|leer ons|teenoorgestelde|wys|nie|as)\b/;
/** One sentence of the text holds the whole answer and a word of the question, and no wrong choice. */
function find(q: Ask, { p, right, wrong }: Parts): string | null {
  if (
    !one(q) ||
    !/^(wie|wat|waar|wanneer|watter|waarheen|vir wie|waarmee|in watter|op watter|hoe laat|hoe oud|met wie)\b/.test(
      p,
    )
  )
    return null;
  if (NOT_ONE_SENTENCE.test(p) || right.length > 60) return null;
  const need = content(right).map(stem);
  const asked = content(p)
    .filter((w) => !/^(wie|wat|waar|wanneer|watter|waarheen|waarmee|hoe|doen|gaan)$/.test(w))
    .map(stem);
  if (need.length === 0 || asked.length === 0) return null;
  const lines = plainAsk(q.passage!)
    .split(/(?<=[.!?:])\s+/)
    .map((l) => content(l).map(stem));
  const has = (line: string[], list: string[]) => list.every((w) => line.includes(w));
  const found = lines.filter((l) => has(l, need) && asked.some((w) => l.includes(w)));
  return found.length === 1 &&
    wrong.every((w) => content(w).length === 0 || !has(found[0], content(w).map(stem)))
    ? "one-sentence"
    : null;
}

// ---- words or sentences to put in order
const WHEN = /^(Môre|Vandag|Gister|Vanaand|Vanoggend|Vanmiddag) ?/;
/** Where the verb must stand: second, at the end of the last part, or next to the comma. */
function wordOrder(q: Ask, { p }: Parts): string | null {
  if (q.format !== "order" || !/^rangskik die woorde om 'n (korrekte )?sin te maak\.$/.test(p))
    return null;
  const first = q.options.find((o) => /^\p{Lu}/u.test(o)) ?? "";
  if (/^(Toe|Omdat|As|Terwyl|Nadat|Voordat) /.test(first))
    return q.options.some((o) => /,$/.test(o)) ? "comma" : null;
  if (q.options.some((o) => /^(dat|waar|of|hoekom|omdat|wie|wat)\b/.test(o))) return "verb-end";
  return WHEN.test(first) ? "second" : null;
}
/** The sentences are a story, and only one of them can be the start. */
const story = (q: Ask, { p }: Parts) =>
  q.format === "order" &&
  p === "sit die sinne in volgorde." &&
  q.options.some((o) => /^(Eendag|Eers) /.test(o))
    ? "story"
    : null;

// ---- Grades 4 to 7
function built(q: Ask, { p }: Parts): string | null {
  if (/noem ons|wat noem/.test(p) || q.format === "true_false") return null;
  if (/^watter woord is 'n samestelling\?$/.test(p)) return "two-words";
  // Here every part is a word already: another reason has to choose.
  if (/^pas die twee dele om samestellings te maak\.$/.test(p)) return "which-pair";
  if (/^watter woord is 'n samestelling van 'n byvoeglike naamwoord en /.test(p))
    return "first-part";
  return /^(watter woord is 'n afleiding( van '\p{L}+')?\?|kies al die afleidings\.)$/u.test(p)
    ? "with-piece"
    : null;
}
export function formsAsk(q: Ask): AfrAsk | null {
  const x = parts(q);
  const say = (kind: AfrAsk["kind"], ask: string | null): AfrAsk | null =>
    ask ? { kind, ask } : null;
  const young = q.grade <= 3;
  if (q.passage) {
    if (young && one(q) && (ABOUT.test(x.p) || TITLE.test(x.p)))
      return { kind: "main-idea", ask: "whole" };
    return say("read-find", find(q, x));
  }
  return (
    say("plural-af", plural(q, x)) ??
    say("tense", tense(q, x)) ??
    say("before-noun", theOrA(q, x)) ??
    say("stand-in", standIn(q, x)) ??
    say("place-word", place(q, x)) ??
    say("compare", compare(q, x)) ??
    say("count-noun", count(q, x)) ??
    say("sentence-order", order(q, x)) ??
    say("sentence-marks", marks(q, x)) ??
    say("sentence-job", job(q, x)) ??
    say("more-less", moreLess(q, x)) ??
    say("gap-word", sense(q, x)) ??
    (young
      ? say("order-events", story(q, x))
      : (say("built-word", built(q, x)) ?? say("word-order", wordOrder(q, x))))
  );
}
