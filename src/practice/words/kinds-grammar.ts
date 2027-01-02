/**
 * More language concepts of Grades 4 to 7 (DRAFT, 31 December 2026): the punctuation, word and
 * sentence tasks that kinds-language.ts does not know. The same promise: a rule only answers when
 * the question settles which concept, and which side of it, is asked.
 */
import type { Ask } from "./kinds";

export const GRAMMAR_KINDS = [
  "comma",
  "colon",
  "semicolon",
  "adverb-kind",
  "abstract-noun",
  "count-noun",
  "helper-verb",
  "finite-verb",
  "told",
  "swap-word",
  "plural-form",
  "small-form",
  "word-order",
] as const;
/** Making a question is a skill of its own, in both languages (kinds-usage.ts has the English). */
export type GrammarKind = (typeof GRAMMAR_KINDS)[number] | "make-question";
type Found = { kind: GrammarKind; ask: string } | null;

const lower = (s: string) => s.toLocaleLowerCase("en").trim();

/** Which way does this Afrikaans word make its plural? Null where it is one of its own. */
function pluralWay(one: string, more: string): string | null {
  if (/^[oiu]'s$|^a'?s$/.test(more.slice(one.length - 1)) && /[aoiu]$/.test(one)) return "s-mark";
  if (/(ers|ens)$/.test(more) && !/e[rn]$/.test(one)) return "own";
  if (/g$/.test(one) && /[eë]$/.test(more) && !/g/.test(more.slice(one.length - 1))) return "g";
  if (more === `${one}s` || more === `${one}e`) return "tail";
  const vowel = (w: string) => /[aeiou]+/.exec(w)?.[0];
  const start = /^[^aeiou]*/.exec(one)![0];
  if (more.startsWith(`${start}e`) && /^[ia]$/.test(vowel(one) ?? "")) return "vowel";
  return null;
}
/** Which ending does this Afrikaans diminutive have, and why? */
function smallWay(one: string, small: string): string | null {
  const bones = (w: string) => w.replace(/[aeiou]/g, "").length;
  if (/[td]$/.test(one))
    return small === `${one}jie` ? "jie" : bones(small) === bones(one) + 1 ? "long" : null;
  if (/pie$/.test(small) && /m$/.test(one)) return "pie";
  if (/etjie$/.test(small) && /(ng|[lmnr])$/.test(one)) return "etjie";
  return small === `${one}tjie` ? "tjie" : null;
}

/** What the speaker's words were: a yes or no question, one with a question word, an order. */
function told(q: Ask, right: string): Found {
  const said = /["“](.+?)["”]/.exec(q.prompt)?.[1] ?? "";
  if (!said || /["“?]/.test(right)) return null;
  if (/\?$/.test(said)) {
    if (/ (if|whether|of) /.test(right)) return { kind: "told", ask: "yes-no" };
    return / (where|when|why|who|what|how|waar|wanneer|hoekom|wie|wat|hoe) /.test(right)
      ? { kind: "told", ask: "question-word" }
      : null;
  }
  if (q.language === "en")
    return / told \w+ to /.test(right) ? { kind: "told", ask: "order" } : null;
  // "Jy" becomes "hy", and the one verb is last. "Moet stilbly" and "klaar is met die werk" are not.
  return /^(jy|jou)\b/i.test(said) && / dat .*\bis\.?$/.test(right) && !/\bmoet\b/.test(right)
    ? { kind: "told", ask: "you" }
    : null;
}

/** "Which sentence uses the comma correctly?": is it between things, or after a name? */
function comma(q: Ask, bare: string): Found {
  const right = q.right[0] ?? "";
  if (q.format === "true_false")
    return /\b(in ʼn lys|in a list|is reg gebruik)\b/.test(bare)
      ? { kind: "comma", ask: "list" }
      : null;
  if (q.format !== "choose_one" || /["“;:]/.test(right)) return null;
  if (/^(yes|no|ja|nee|\p{Lu}\p{Ll}+), \p{L}/u.test(right) && right.split(",").length === 2)
    return { kind: "comma", ask: "call" };
  return /, .+ (and|en) \p{L}/u.test(right) ? { kind: "comma", ask: "list" } : null;
}

const KIND_OF_ADVERB: [RegExp, string][] = [
  [/\b(manner|wyse)\b/, "manner"],
  [/\b(place|plek)\b/, "place"],
  [/\b(time|tyd)\b/, "time"],
  [/\b(degree|graad)\b/, "degree"],
];
function adverb(q: Ask, bare: string, right: string, targets: string[]): Found {
  const words = `${bare} ${right} ${targets.join(" ")}`;
  if (
    /\b(clause|bysin|phrase|frase|frequency|duration|bepaling|how often|how long|hoe gereeld)\b/.test(
      words,
    )
  )
    return null;
  if (q.format === "match")
    return targets.length > 0 &&
      targets.every((t) =>
        /\b(manner|wyse|place|plek|time|tyd|degree|graad|how|when|where|hoe|wanneer|waar)\b/.test(
          t,
        ),
      )
      ? { kind: "adverb-kind", ask: "all" }
      : null;
  const asked = /\b(kind|soort)\b/.test(bare) ? right : bare;
  const side = KIND_OF_ADVERB.find(([re]) => re.test(asked))?.[1];
  return side ? { kind: "adverb-kind", ask: side } : null;
}

/** `bare`: the prompt in small letters, without what it quotes. */
export function grammarAsk(q: Ask, bare: string): Found {
  if (q.passage) return null;
  const right = lower(q.right[0] ?? "");
  const targets = (q.targets ?? []).map(lower);
  const one = q.format === "choose_one";
  const tf = q.format === "true_false";
  const pick = one || q.format === "choose_all";
  const af = q.language === "af";
  const words = q.options.every((o) => !/\s/.test(o.trim()));

  // ---- marks
  if (/\b(semi-?colon|kommapunt)\b/.test(bare) && !/\bcolon and\b/.test(bare))
    return tf || /;/.test(right) ? { kind: "semicolon", ask: "find" } : null;
  if (/(?<!semi-)\bcolon\b|\bdubbelpunt\b/.test(bare))
    // "I need: a pen and a ruler": what stands before the colon is not a sentence yet.
    return tf || /^(\S+ ){2,}\S+:/.test(right) ? { kind: "colon", ask: "find" } : null;
  if (/\b(commas?|kommas?)\b/.test(bare)) return comma(q, bare);

  // ---- what somebody said
  if (one && /\b((indirect|reported) speech|indirekte rede)\b/.test(bare))
    return told(q, ` ${right} `.trimEnd());

  // ---- words
  if (/\b(adverb|bywoord)\b/.test(bare))
    return pick || tf || q.format === "match" ? adverb(q, bare, right, targets) : null;
  if (q.format === "match" && af && /\bbywoord\b/.test(bare))
    return adverb(q, bare, right, targets);
  if (pick && /\b(abstract|concrete) nouns?\b|\b(abstrakte|konkrete) selfstandige\b/.test(bare))
    return { kind: "abstract-noun", ask: /\b(concrete|konkrete)\b/.test(bare) ? "touch" : "idea" };
  if ((pick || tf) && !af && /\b(un)?countable\b/.test(bare))
    return { kind: "count-noun", ask: "find" };
  if (one && /\b(auxiliary|helping|hulpwerkwoord)\b/.test(bare))
    return { kind: "helper-verb", ask: "helper" };
  if (one && /\b(main verb|hoofwerkwoord)\b/.test(bare))
    return { kind: "helper-verb", ask: "main" };
  if (one && /\b(linking verb|koppelwerkwoord)\b/.test(`${bare} ${right}`))
    return { kind: "helper-verb", ask: "link" };
  if (one && !af && /\b(finite verb|infinitive)\b/.test(bare) && !/\bnot\b/.test(bare)) {
    const two = /\bto \w+/.test(lower(q.prompt)) || q.options.some((o) => /^to /.test(lower(o)));
    return two
      ? { kind: "finite-verb", ask: /infinitive/.test(bare) ? "infinitive" : "finite" }
      : null;
  }
  if (one && !af && /take the place of/.test(bare) && right === "we")
    return { kind: "swap-word", ask: "we" };

  // ---- Afrikaans word forms and word order
  if (!af) return null;
  if (/\bmeervoud(e|svorm)?\b/.test(bare)) {
    if (q.format === "match") return { kind: "plural-form", ask: "all" };
    const word = /meervoud van ['"‘]?(\p{L}+)['"’]?/u.exec(lower(q.prompt))?.[1];
    const way = word && one ? pluralWay(word, right) : null;
    return way ? { kind: "plural-form", ask: way } : null;
  }
  if (/\bverklein(woorde?|ingsvorme?)\b/.test(bare)) {
    if (q.format === "match" || q.format === "choose_all")
      return { kind: "small-form", ask: "all" };
    const word = /verkleinwoord van ['"‘]?(\p{L}+)['"’]?/u.exec(lower(q.prompt))?.[1];
    const way = word && words ? smallWay(word, right) : null;
    return way ? { kind: "small-form", ask: way } : null;
  }
  if (one && /\bvraag(vorm|sin)\b/.test(bare) && /\?$/.test(right) && !/\bsoort\b/.test(bare))
    return { kind: "make-question", ask: "question" };
  if ((one || tf) && /\bwoordorde\b/.test(bare)) {
    const asked = tf ? lower(/['"‘“](.+?)['"’”]/.exec(q.prompt)?.[1] ?? "") : right;
    if (/\bomdat\b/.test(asked)) return null;
    const time = /^(m[oô]re|gister|vandag|vanmiddag|vanaand|eergister|volgende|verlede)\b/.test(
      asked,
    );
    return { kind: "word-order", ask: time ? "second" : "when-how-where" };
  }
  return null;
}
/** The plural in a sentence with a gap: "Lerato het baie mooi ___ geneem" (foto's, fotos, foto). */
export function grammarGap(q: Ask): Found {
  if (q.language !== "af" || q.passage) return null;
  const right = lower(q.right[0] ?? "");
  const own = q.options.map(lower);
  if (
    /[oiu]'s$|[^aeiou]as$/.test(right) &&
    own.some((o) => o !== right && o.replace("'", "") === right.replace("'", ""))
  )
    return { kind: "plural-form", ask: "s-mark" };
  if (/verkleinwoord/.test(lower(q.prompt)) && /tjie$/.test(right)) {
    if (right === "gaatjie") return { kind: "small-form", ask: "long" };
    return { kind: "small-form", ask: /[lmnr]etjie$/.test(right) ? "etjie" : "tjie" };
  }
  return null;
}
