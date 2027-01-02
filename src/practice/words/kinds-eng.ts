/**
 * English of Grades 1 to 3 (DRAFT, 1 January 2027): sounds and letters, spelling, small words,
 * time, one and many, who owns it, and what a story is about. One kind of thinking is used in many
 * objectives and grades. Asked last of all, and only in English: a question another rule knows
 * keeps its lesson. As in kinds.ts, a question these rules are not sure about has no lesson. Picture
 * words, word meanings and facts to remember are left out on purpose: there is no method to teach.
 */
import type { Ask } from "./kinds";

export const ENG_KINDS = [
  "sound-true",
  "letter-team",
  "blend",
  "spell-look",
  "gap-read",
  "magic-e",
  "when-sentence",
  "past-own",
  "time-now",
  "many-ending",
  "belong-s",
  "short-not",
  "who-word",
] as const;
/** Kinds of other files that get questions or lessons of Grades 1 to 3 here. */
type Shared =
  | "gap-when"
  | "syllables"
  | "plural-y"
  | "capitals"
  | "count-noun"
  | "place-word"
  | "sounds-alike"
  | "a-an"
  | "agree"
  | "main-idea";
export type EngAsk = { kind: (typeof ENG_KINDS)[number] | Shared; ask: string };
type Found = EngAsk | null;

const low = (s: string) => s.toLocaleLowerCase("en").replace(/[‘’`]/g, "'").trim();
const set = (s: string) => new Set(s.split(/\s+/));
const all = (list: string[], re: RegExp) => list.length > 0 && list.every((x) => re.test(x));

/** Small words of one family can often stand in the same place: then meaning alone does not decide. */
const FAMILIES = [
  "i he she it we you they me him her us them his its their our my your mine who who's",
  "is are am was were be been",
  "have has had",
  "do does did done",
  "a an the",
  "in on under over at to of with by into across between above inside for from off up out about",
  "and but or so because until before after then when",
  "can could will would shall should must may",
  "didn't couldn't can't wasn't isn't don't doesn't",
  "this that these those",
  "very too so",
  "there their they're",
].map(set);
const SMALL = new Set(FAMILIES.flatMap((f) => [...f]));

/** "love" and "loves", "help" and "helping": the ending is the task. */
function sameStem(a: string, b: string): boolean {
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  const base = s.replace(/[ey]$/, "");
  return base.length >= 2 && a !== b && l.startsWith(base) && l.length - base.length <= 4;
}
const pairs = (o: string[], f: (a: string, b: string) => boolean) =>
  o.some((a, i) => o.some((b, k) => k > i && f(a, b)));
/** "sing" and "sings", "watch" and "watches". */
const withS = (a: string, b: string) =>
  [`${a}s`, `${a}es`].includes(b) || [`${b}s`, `${b}es`].includes(a);

// ---- sounds and letters

const STARTS = /^(\p{L}+) starts with (\p{L}{1,2})\.$/iu;
const ENDS = /^(?:the word )?(\p{L}+) ends with (\p{L}{1,3})\.$/iu;
const SAME_START =
  /^(\p{L}+) and (\p{L}+) start the same\.$|^(\p{L}+) and (\p{L}+): same first sound\.$/iu;
const RHYME_TF = /^(\p{L}+) and (\p{L}+) rhyme\.$/iu;

function soundTrue(q: Ask): Found {
  const p = q.prompt.trim();
  const starts = STARTS.exec(p);
  if (starts) {
    // Sh, ch and th are one sound; st and dr are two.
    const pair = /^(sh|ch|th|wh)$/i.test(starts[2]) || /^(sh|ch|th|wh)/i.test(starts[1]);
    const ask = starts[2].length < 2 ? "start-one" : pair ? "start-pair" : "start-two";
    return { kind: "sound-true", ask };
  }
  if (ENDS.test(p)) return { kind: "sound-true", ask: "end" };
  if (SAME_START.test(p)) return { kind: "sound-true", ask: "start-same" };
  return RHYME_TF.test(p) ? { kind: "sound-true", ask: "rhyme" } : null;
}

const TEAM =
  /^which (?:word|words|one|ones) (has|have|ends? with|starts? with) -?(\p{L}{2,4})(?: in it)?(?: like \p{L}+)?\?$/iu;
const VOWEL =
  /^which (?:word|one)s? ha(?:s|ve) (?:the )?([aeiou])(?: sound)?(?: like \p{L}+)?\?$/iu;
function team(q: Ask): Found {
  const p = q.prompt.trim();
  const pictures = /\bpicture/i.test(q.hint) || /^which ones?\b/i.test(p);
  const vowel = VOWEL.exec(p)?.[1].toLowerCase();
  // A short vowel between other letters: cat, drum.
  if (vowel) {
    const short = new RegExp(`^[^aeiouy]+${vowel}[^aeiouy]+$`, "i");
    return q.right.every((r) => short.test(r.trim()))
      ? { kind: "letter-team", ask: "vowel" }
      : null;
  }
  const found = TEAM.exec(p);
  if (!found) return null;
  const where = /^ha/i.test(found[1]) ? "in" : /^start/i.test(found[1]) ? "start" : "end";
  const letters = found[2].toLowerCase();
  const fits = (w: string) =>
    where === "in"
      ? w.includes(letters)
      : where === "start"
        ? w.startsWith(letters)
        : w.endsWith(letters);
  if (!q.right.every((r) => fits(low(r)))) return null;
  // "Food" and "foot" both have oo: there, and with pictures, the ear decides.
  const wrong = q.options.filter((o) => !q.right.includes(o));
  if (pictures || wrong.some((o) => fits(low(o)))) {
    if (where !== "in") return null;
    // "Moon, food, foot": the letters are in a wrong word too, so looking for them does not help.
    return {
      kind: "letter-team",
      ask: wrong.some((o) => fits(low(o))) ? "hear-sort" : "hear",
    };
  }
  // "Photo" and "foot" sound the same there, and so do "kick" and "kit": only the eye can choose.
  // So do "rich" and "ditch" at the end, and "well" and "wheel" at the start.
  const eye =
    /^(ph|ck|wh|kn|wr|gh|t?ch|dge)$/.test(letters) && !(letters === "ch" && where !== "end");
  return { kind: "letter-team", ask: eye ? `${where}-eye` : where };
}

const BLEND = /^(?:blend the sounds:|which (?:one|word) is) (\p{L}{1,4}(?:-\p{L}{1,4})+)[.?]?$/iu;
function blend(q: Ask): Found {
  const parts = BLEND.exec(q.prompt.trim())?.[1].toLowerCase().split("-");
  if (!parts || parts.join("") !== low(q.right[0] ?? "")) return null;
  return { kind: "blend", ask: parts.some((x) => x.length > 1) ? "team" : "single" };
}

const LOOKS = /looks? (right|like the word)|look carefully at each letter/i;
const SPELT = /^which (?:word|spelling) is (?:(?:spelt|spelled) )?(?:right|correctly)\?$/i;
function spelling(q: Ask): Found {
  if (!q.options.every((o) => /^[\p{L}']+$/u.test(o.trim()))) return null;
  if (q.options.some((o) => /'/.test(o))) return null;
  const asked = q.format === "word_bank" ? LOOKS.test(q.hint) : SPELT.test(q.prompt.trim());
  return asked && /^(choose_one|word_bank)$/.test(q.format)
    ? { kind: "spell-look", ask: "look" }
    : null;
}

const LONG =
  /^add e to \p{L}+\.(?: what word\?)?$|^which (?:word |one )?has (?:a|the) (?:long [aiou](?: sound)?|silent e)\?$|^which one has [aiou]-e like \p{L}+\?$|^which words have a silent e\?$/iu;
const LONG_TF = /^\p{L}+ has a (?:long [aiou] sound|silent e)\.$/iu;
const E_AT_END = /[aiou][^aeiouyw]e$/i;
function magicE(q: Ask): Found {
  const p = q.prompt.trim();
  if (q.format === "true_false") return LONG_TF.test(p) ? { kind: "magic-e", ask: "find" } : null;
  if (!LONG.test(p) || !q.right.every((r) => E_AT_END.test(r.trim()))) return null;
  return { kind: "magic-e", ask: /^add/i.test(p) ? "add" : "find" };
}

const CLAP = /^clap the (?:word|name): \p{L}+\.$/iu;

// ---- words in a sentence

/** What a small word does in its sentence. "So", "too" and "very" are asked first. */
const JOBS: [string, Set<string>][] = [
  // Between two whole parts ("I stayed home ___ I was sick"), or in front of one thing.
  ["small-join", set("but because then")],
  ["small-link", set("and or to in on with at of for from about")],
  ["small-who", set("i you he she it we they me him us them")],
  ["small-whose", set("my your his her our their mine this that these those")],
  [
    "small-helper",
    set("do does did can can't could couldn't will would shall must may didn't don't"),
  ],
  ["small-be", set("am is are was were have has had")],
];

const GENERIC =
  /^read (?:the sentence(?: with each word)?|both sentences)\.(?: which word (?:makes sense|fits)\?)?$/i;
function read(q: Ask): Found {
  const o = q.options.map(low);
  if (!GENERIC.test(q.hint.trim()) || !o.every((w) => /^[\p{L}' -]+$/u.test(w))) return null;
  if (pairs(o, sameStem)) return null;
  // With "them" and "they" both there, the form of the word is the task.
  if (FAMILIES.some((f) => o.filter((w) => f.has(w)).length > 1)) return null;
  // "Older, younger, oldest": how many are compared is the task.
  if (o.filter((w) => /(er|est)$/.test(w)).length > 1 && /old/.test(o.join(" "))) return null;
  // A second sentence tells more about the missing word.
  if (/[.!?] \p{Lu}[^.!?]*[.!?]$/u.test(q.prompt.trim())) return { kind: "gap-read", ask: "clue" };
  const right = low(q.right[0] ?? "");
  // "Fan, van, man": they look alike and are all things, so only the meaning decides.
  if (o.length > 2 && o.every((w) => w.length < 5 && w.slice(-2) === right.slice(-2)))
    return { kind: "gap-read", ask: "meaning" };
  // "A can of beans" is a thing; "I can run" is a helper.
  if (/^(so|too|very)$/.test(right)) return { kind: "gap-read", ask: "small-much" };
  const thing = /\b(a|an|the) ___/i.test(q.prompt);
  if (thing || !SMALL.has(right)) return { kind: "gap-read", ask: "word" };
  const job = JOBS.find(([, words]) => words.has(right))?.[0];
  // "___ is my book", "Is ___ a worm?": no thing follows, so the word stands for the thing itself.
  const before = /___ (?!(?:is|an?|the|my|your|his|her|our|their)\b)\p{L}/iu.test(q.prompt);
  if (job === "small-whose" && !before)
    return { kind: "gap-read", ask: right === "mine" ? "small-mine" : "small-point" };
  return job ? { kind: "gap-read", ask: job } : null;
}

const PRONOUN = set("i you he she it we they");
const OWNER = set("my your his her our their");
function who(q: Ask): Found {
  const o = q.options.map(low);
  const right = low(q.right[0] ?? "");
  if (o.every((w) => PRONOUN.has(w)))
    return { kind: "who-word", ask: /^(he|she|it)$/.test(right) ? "one" : "others" };
  return o.every((w) => OWNER.has(w)) ? { kind: "who-word", ask: "own" } : null;
}

const PLACE = set(
  "in on under over above into across between behind out up off at to of inside by",
);
function place(q: Ask): Found {
  const o = q.options.map(low);
  // "Wait at the door": nobody can point to "at".
  return o.every((w) => PLACE.has(w) || w === "next to") &&
    /^(in|on|under|over|above|into|between|next to)$/.test(low(q.right[0] ?? "")) &&
    /where/i.test(q.hint)
    ? { kind: "place-word", ask: "one" }
    : null;
}

/** Real words that sound the same. */
const ALIKE = [
  "sea see",
  "reed read",
  "meat meet",
  "blew blue",
  "tail tale",
  "sun son",
  "hair hare",
  "pair pear",
  "here hear",
  "sail sale",
  "too to two",
  "won one",
  "right write",
  "flour flower",
  "rose rows",
].map(set);
const alike = (q: Ask) => ALIKE.some((g) => q.options.every((w) => g.has(low(w))));

// ---- time

const PAST_TIME =
  /\b(yesterday|last (?:night|week|year|summer|\p{L}+day)|\w+ (?:days|weeks) ago)\b/iu;
const LATER_TIME = /\b(tomorrow|next (?:week|year|month|\p{L}+day))\b/iu;
const WHEN_HINT = /happening now|happen before|happen later|already happened/i;
const TIME_WORD = /^(every (?:day|week|morning)|yesterday|last (?:night|week|year))$/;
function gapTime(q: Ask): Found {
  const o = q.options.map(low);
  const right = low(q.right[0] ?? "");
  const p = q.prompt;
  // "We play with the dog ___": the verb is there, and the time is missing.
  if (/^every /.test(right) && o.every((w) => TIME_WORD.test(w)))
    return { kind: "time-now", ask: "time-word" };
  // "Gogo is ___ bread": only the word with ing goes with is.
  if (/\b(is|are|am) ___/i.test(p) && /^\p{L}+ing$/u.test(right))
    return o.every((w) => w[0] === right[0]) ? { kind: "time-now", ask: "ing" } : null;
  if (!WHEN_HINT.test(q.hint) && !PAST_TIME.test(p)) return null;
  // Was or were, is or was: who it is about decides as well.
  if (o.some((w) => /^(is|are|am|was|were)$/.test(w)) || /\bwill\b/i.test(p)) return null;
  const verb = (w: string) => w.replace(/^(?:will|is|are) /, "")[0];
  if (o.some((w) => verb(w) !== verb(right)) && !/\bwent\b/.test(o.join(" "))) return null;
  if (PAST_TIME.test(p)) return { kind: "gap-when", ask: "past" };
  if (LATER_TIME.test(p)) return { kind: "gap-when", ask: "later" };
  if (/\b(look!|listen!|right now)/i.test(p) && /^(?:is|are) \p{L}+ing$/u.test(right))
    return { kind: "time-now", ask: "ing" };
  return /\bevery (day|morning)\b/i.test(p) ? { kind: "time-now", ask: "usual" } : null;
}

const TELLS =
  /^which (?:sentence |one )?(?:tells about|happened|is(?: in)?(?: happening)?) (?:the )?(past|future|tomorrow|yesterday|later|last year|before now|now|right now)\?$/i;
const MAKE = /^(?:make it|change to)(?: the)? (past|future): /i;
function sentenceTime(q: Ask): Found {
  if (q.format !== "choose_one") return null;
  const p = q.prompt.trim();
  const make = MAKE.exec(p)?.[1].toLowerCase();
  if (make) return { kind: "when-sentence", ask: `make ${make}` };
  const t = TELLS.exec(p)?.[1].toLowerCase();
  if (!t) return null;
  const right = q.right[0] ?? "";
  if (/past|yesterday|last year|before/.test(t))
    return /\b(is|are|will)\b/i.test(right) ? null : { kind: "when-sentence", ask: "past" };
  if (/now/.test(t))
    return /\b(is|are|am) \p{L}+ing\b/iu.test(right) ? { kind: "when-sentence", ask: "now" } : null;
  return /\bwill\b/i.test(right) ? { kind: "when-sentence", ask: "future" } : null;
}

const PAST_OF = /^what is the past of \p{L}+\?$/iu;
const pastOwn = (q: Ask): Found =>
  PAST_OF.test(q.prompt.trim()) && !/ed$/.test(low(q.right[0] ?? ""))
    ? { kind: "past-own", ask: "own" }
    : null;

// ---- one and many, and who owns it

function many(q: Ask): Found {
  const o = q.options.map(low);
  const right = low(q.right[0] ?? "");
  const p = q.prompt.trim();
  if (q.format === "word_bank") {
    const one = o.find((w) => w !== right && [`${w}s`, `${w}es`].includes(right));
    if (/[^aeiou]ies$/.test(right) && o.includes(right.replace(/ies$/, "y")))
      return { kind: "plural-y", ask: "y" };
    if (!one || !/\b(one|add s|es after)\b/i.test(q.hint)) return null;
    if (/doing word|person/i.test(q.hint)) return null;
    if (o.some((w) => w.slice(0, 2) !== right.slice(0, 2))) return null;
    const es = right === `${one}es`;
    return !es || /(x|s|sh|ch)$/.test(one) ? { kind: "many-ending", ask: es ? "es" : "s" } : null;
  }
  if (/^which words? (?:is|means?|mean) more than one\?$/i.test(p))
    return q.right.every((r) => /s$/i.test(r)) ? { kind: "many-ending", ask: "find" } : null;
  return /^which (?:words?|ones) (?:need|takes?) -?es\?$/i.test(p)
    ? { kind: "many-ending", ask: "es" }
    : null;
}

/** Not a sum and not "a glass of milk": only "can I count it?". */
function counting(q: Ask): Found {
  if (!/^(choose_one|word_bank)$/.test(q.format)) return null;
  if (/\bcan we (?:not )?count\?$/i.test(q.prompt)) return { kind: "count-noun", ask: "which" };
  if (q.format !== "word_bank" || !/\bcount|\bnumber\b/i.test(q.hint)) return null;
  // "Three tomatoes", "how much salt": a number, or much and some, shows which kind is missing.
  return /\b(two|three|four|five|six|how many|how much|too much|some) ___/i.test(q.prompt) &&
    q.options.every((o) => /^\p{L}+$/u.test(o.trim())) &&
    !pairs(q.options.map(low), sameStem)
    ? { kind: "count-noun", ask: "gap" }
    : null;
}

const SHORTS = /^(it|let|who|he|she|that|what|there|here|where)'s$|n't$|'(m|re|ll|ve|d)$/i;
const OWNS = /^\p{L}+'s$/u;
/** The mark up in the air: for a left-out letter, or for who owns it. */
function mark(q: Ask): Found {
  const p = low(q.prompt);
  const right = low(q.right[0] ?? "");
  const long = /^what does (\p{L}+'\p{L}+) mean\?$/u.exec(p)?.[1];
  const short = long ?? /^(\p{L}+'\p{L}+) (?:means|is short for) /u.exec(p)?.[1];
  // Won't has lost more than one letter: the rule about the left-out letter does not show that.
  if (short)
    return SHORTS.test(short) && short !== "won't" ? { kind: "short-not", ask: "mean" } : null;
  if (!/^(choose_one|word_bank)$/.test(q.format)) return null;
  if (/^what does .*\p{L}'s \p{L}+ mean\?$/u.test(p)) return { kind: "belong-s", ask: "mean" };
  const bare = (s: string) => low(s).replace(/[' .]/g, "");
  // The same words, written with the mark in another place.
  if (q.options.some((o) => bare(o).slice(0, 4) !== bare(right).slice(0, 4))) return null;
  if (q.format === "word_bank" && SHORTS.test(right))
    return right === "won't" ? null : { kind: "short-not", ask: "write" };
  const owner = right
    .replace(/[.]/g, "")
    .split(/\s+/)
    .find((w) => OWNS.test(w));
  return owner && !SHORTS.test(owner) ? { kind: "belong-s", ask: "write" } : null;
}

// ---- capital letters, a or an, one or more

function capital(q: Ask): Found {
  const o = q.options.map((x) => x.trim());
  const p = q.prompt.trim();
  const right = q.right[0]?.trim() ?? "";
  if (/^which words? needs? a capital letter\?$/i.test(p)) return { kind: "capitals", ask: "name" };
  if (o.length < 2 || new Set(o.map(low)).size > 1 || !/^\p{Lu}/u.test(right)) return null;
  return { kind: "capitals", ask: SMALL.has(low(right)) ? "first" : "name" };
}

function aOrAn(q: Ask): Found {
  const right = low(q.right[0] ?? "");
  if (q.format === "word_bank")
    return /^an?$/.test(right) && q.options.some((o) => low(o) === "an")
      ? { kind: "a-an", ask: right }
      : null;
  return q.format === "choose_one" &&
    all(q.options, /^an? \p{L}+$/iu) &&
    /^which is correct\?$/i.test(q.prompt)
    ? { kind: "a-an", ask: right.split(" ")[0] }
    : null;
}

/** One verb in two forms, in the same sentence: "The bird sings", "The bird sing". */
function agree(q: Ask): Found {
  const right = low(q.right[0] ?? "").replace(/[.]/g, "");
  if (q.format === "word_bank") {
    const o = q.options.map(low);
    if (o.every((w) => /^(is|are|am|be)$/.test(w)) && /\b(is|are|am)\b/i.test(q.hint))
      return { kind: "agree", ask: "be" };
    // "The dogs", "Lindi" or "I" straight in front of the verb, and no other time to choose from.
    const starts = /^(?:the |my )?(?!the|my|please)\p{L}+ ___/iu.test(q.prompt.trim());
    return starts &&
      o.some((w) => w !== right && withS(w, right)) &&
      !/adverb|how|belongs/i.test(q.hint) &&
      !o.some((w) => /(ed|ly|'s)$|^past$/.test(w))
      ? { kind: "agree", ask: "verb" }
      : null;
  }
  if (q.format !== "choose_one" || !/^which sentence is correct\?$/i.test(q.prompt.trim()))
    return null;
  const be = q.options.map((x) => /\b(is|are|am)\b/i.exec(x)?.[1].toLowerCase());
  // "A Earth is", "An Earth is": there the small word in front is the task.
  if (be.every((w) => w)) return new Set(be).size > 1 ? { kind: "agree", ask: "be" } : null;
  const o = q.options.map((x) => low(x).replace(/[.]/g, "").split(/\s+/));
  const r = right.split(/\s+/);
  // Everything but one word is the same, and that word is the verb.
  const at = r.findIndex((w, i) => o.some((x) => x[i] !== w));
  const same = o.filter((x) => x.length === r.length && x.every((w, i) => i === at || w === r[i]));
  if (at < 1 || same.length < 2) return null;
  const forms = same.map((x) => x[at]);
  if (forms.some((w) => /^(is|are|am)$/.test(w)))
    return forms.every((w) => /^(is|are|am)$/.test(w)) && same.length === o.length
      ? { kind: "agree", ask: "be" }
      : null;
  return pairs(forms, withS) &&
    !/^(two|three|four|five|six)$/.test(r[at - 1]) &&
    !forms.some((w) => /^an?$|'/.test(w))
    ? { kind: "agree", ask: "verb" }
    : null;
}

// ---- a story

const ABOUT = /^what is (?:the|this) (?:story (?:mostly )?about|main idea)\?$/i;
const story = (q: Ask): Found =>
  ABOUT.test(q.prompt.trim()) && q.format === "choose_one"
    ? { kind: "main-idea", ask: "story" }
    : null;

/** An English question of Grades 1 to 3 that no other rule knows, or null. */
export function engAsk(q: Ask): EngAsk | null {
  if (q.language !== "en" || !q.subject.startsWith("ENG") || q.grade > 3) return null;
  if (q.passage) return story(q) ?? (/mean\?$/i.test(q.prompt) ? mark(q) : null);
  if (q.format === "true_false") return soundTrue(q) ?? magicE(q) ?? mark(q);
  if (CLAP.test(q.prompt.trim()) && all(q.options, /^\d$/))
    return { kind: "syllables", ask: "clap" };
  const known =
    blend(q) ?? magicE(q) ?? team(q) ?? capital(q) ?? aOrAn(q) ?? mark(q) ?? many(q) ?? counting(q);
  if (known) return known;
  if (q.format !== "word_bank") return sentenceTime(q) ?? pastOwn(q) ?? agree(q) ?? spelling(q);
  if (alike(q)) return { kind: "sounds-alike", ask: "meaning" };
  return who(q) ?? place(q) ?? gapTime(q) ?? agree(q) ?? spelling(q) ?? read(q);
}
/** For a lesson's own condition: only the questions that ask this. */
export const asksEng =
  (...sides: string[]) =>
  (q: Ask) =>
    sides.includes(engAsk(q)?.ask ?? "");

/**
 * Which side of its kind a question asks, or null where the kind is one thing to learn. Taught on
 * "how a word starts" and checked on "ends with tch" is not fair: only the same side can show that
 * a lesson helped. Use it through askedSide() in kinds.ts.
 */
const SIDE_OF: Partial<Record<EngAsk["kind"], (ask: string) => string>> = {
  "sound-true": (a) => (a === "start-same" ? "start-one" : a),
  // To hear a vowel team is one skill, with or without a wrong word that has the same letters.
  "letter-team": (a) => (a === "hear-sort" ? "hear" : a.replace("-eye", "")),
  "gap-read": (a) => (a === "small-link" ? "small-join" : a),
  "who-word": (a) => a,
  "when-sentence": (a) => a,
  "time-now": (a) => a,
  "short-not": (a) => a,
  "belong-s": (a) => a,
  "many-ending": (a) => a,
  agree: (a) => a,
  "magic-e": (a) => a,
  capitals: (a) => a,
  "count-noun": (a) => a,
};
export function engSide(q: Ask, kind: string): string | null {
  if (q.language !== "en" || !q.subject.startsWith("ENG") || q.grade > 3) return null;
  if (kind === "gap-when")
    return PAST_TIME.test(q.prompt) ? "past" : LATER_TIME.test(q.prompt) ? "later" : null;
  const found = engAsk(q);
  return found?.kind === kind ? (SIDE_OF[found.kind]?.(found.ask) ?? null) : null;
}
