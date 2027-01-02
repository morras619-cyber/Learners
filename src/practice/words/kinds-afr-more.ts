/**
 * More Afrikaans questions of Huistaal and Eerste Addisionele Taal that no other rule knows (DRAFT,
 * 2 January 2027, UEI6, FD-0129): asked after kinds-afr-letters.ts and kinds-afr-forms.ts.
 *
 * Left alone on purpose, because a lesson would have to say the answer, or the rule does not hold:
 * "Ma ___ motor" (always se), the -in of heldin, names of marks on letters, and diftonge (the mouth
 * also moves in "boom", which the questions count as no diftong).
 */
import type { Ask } from "./kinds";
import type { AfrAsk } from "./kinds-afr";
import { plainAsk } from "./kinds-afr-letters";

type Found = AfrAsk | null;
const all = (list: string[], re: RegExp) => list.length > 1 && list.every((x) => re.test(x));

function young(q: Ask, p: string, right: string): Found {
  const gap = p.includes("___");
  const o = q.options.map(plainAsk);
  if (q.format === "build_word") return gap ? { kind: "gap-build", ask: "gap" } : null;
  if (q.format === "choose_one" && /^hoeveel woorde\b/.test(p))
    return { kind: "word-count", ask: "count" };
  if (q.format === "word_bank" && gap && all(o, /^(en|maar|want|of|omdat)$/))
    return { kind: "joining", ask: "young" };
  if (
    q.format === "choose_one" &&
    /^(watter sin is (reg geskryf|heeltemal reg|korrek)|waar kom die aanhalingstekens)\?$/.test(
      p,
    ) &&
    q.options.filter((x) => x.includes('"')).length === q.options.length
  )
    return { kind: "speech-marks", ask: "around" };
  if (
    q.format !== "order" &&
    /^wat kom eerste: \p{L}+ of \p{L}+\?$|^wat kom (eerste|laaste) in die abc\?$|^kom \p{L}+ voor of ná \p{L}+\?$|^watter woord sal (eerste staan|ná \p{L}+ kom)\?$|\bin abc-volgorde\b|^die letter \p{L} kom voor \p{L}\.$/u.test(
      p,
    )
  )
    return { kind: "abc", ask: "young-order" };
  if (q.format === "word_bank" && /^(myne|joune|hare|hulle s'n|ons s'n)$/.test(right))
    return { kind: "belongs", ask: "long" };
  return q.format === "match" && all((q.targets ?? []).map(plainAsk), /^(myne|joune|hare)$/)
    ? { kind: "belongs", ask: "long" }
    : null;
}

const TWINS = /\b(homofo(on|ne)|homonie(m|me)|polisemie)\b/;
/** Words that change in a way of their own before a thing: koud, koue. Not oud: "oue" would look right. */
const CHANGED = /^(goeie|nuwe)$/;
function older(q: Ask, p: string, right: string): Found {
  const o = q.options.map(plainAsk);
  const choices = o.join(" | ");
  // ---- words that sound or look the same
  if (q.format !== "match" && q.format !== "choose_all") {
    if (
      /\bhomofone\b/.test(p) ||
      /\bklink (presies|dieselfde) (soos|as) '\p{L}+',? maar\b/u.test(p)
    )
      return { kind: "sound-twins", ask: "pair" };
    if (TWINS.test(right) || (TWINS.test(choices) && /\bverwante betekenis/.test(`${p} ${right}`)))
      return { kind: "sound-twins", ask: "name" };
  }
  if (/verskeie verwante betekenisse/.test(right)) return { kind: "sound-twins", ask: "name" };
  if (/\boksimoro(n|ne)\b/.test(p)) return { kind: "clash-pair", ask: "clash" };
  if (/^haal .* agtervoegsels? van '\p{L}+' af\. watter woord bly oor\?$/u.test(p))
    return { kind: "stem-word", ask: "peel" };
  if (/\b(basisvorm|stamwoord)\b/.test(p) && !/\b(infinitief|werkwoord|naam)\b/.test(p))
    return { kind: "stem-word", ask: "peel" };
  // ---- one word, with or without a hyphen
  if (
    q.format === "choose_one" &&
    (/\bkoppelteken\b/.test(p) || /^(suid|noord|oos|wes)-\p{L}+$/u.test(right)) &&
    o.some((x) => x.includes("-"))
  )
    return { kind: "hyphen", ask: "when" };
  if (
    /^(yskoud|papnat|sopnat|kliphard|vuurwarm|pikdonker)$/.test(right) ||
    /^wat beteken '(yskoud|pikdonker)'\?$/.test(p) ||
    (q.format === "match" && /\bintensiewe vorm\b/.test(p))
  )
    return { kind: "strong-form", ask: "picture" };
  if (
    q.format === "choose_one" &&
    /aan die einde van 'n reël|breek ons dit af\?$|\bin lettergrepe verdeel\?$/.test(p)
  )
    return { kind: "split-word", ask: "line-end" };
  // ---- the form of a word before a thing
  if (q.format === "word_bank" && /^(die|[\p{L} ]*'n) ___ \p{L}+/u.test(p)) {
    const stem = o.find((x) => x !== right && right.startsWith(x));
    if (stem && /^ge\p{L}+te$|ende$/u.test(right)) return { kind: "adj-form", ask: "from-verb" };
    if (CHANGED.test(right)) return { kind: "adj-form", ask: "two-forms" };
  }
  if (q.format === "choose_one" && /\bbyvoeglike naamwoord\b.*\breg\b/.test(p) && o.length > 2)
    return { kind: "adj-form", ask: "two-forms" };
  // ---- two sentences made one
  if (
    (q.format === "choose_one" &&
      /^voeg die sinne saam\b|\b(voeg|saamgestelde sin) .*(saam|reg)\b|\bregte woordorde\?$/.test(
        p,
      ) &&
      all(o, /\b(en|maar|want|omdat)\b/)) ||
    (q.format === "order" &&
      /^voltooi die sin in die regte volgorde:/.test(p) &&
      o.includes("omdat"))
  )
    return { kind: "word-order", ask: "join" };
  // ---- jobs of words
  if (
    (q.format === "choose_one" || q.format === "best_explanation") &&
    (/^('n )?bywoord( van wyse)?$/.test(right) ||
      /^in watter sin is '\p{L}+' 'n bywoord\?$/u.test(p))
  )
    return { kind: "word-job", ask: "job" };
  if (
    !/ is in die lydende vorm/.test(p) &&
    /\bword deur \p{L}+( \p{L}+)? (\p{L}+op)?ge\p{L}+/u.test(p) &&
    (q.format === "true_false" || /\bwie \p{L}+ die\b/u.test(p))
  )
    return { kind: "passive", ask: "doer" };
  if (
    /\brefleksiewe\b/.test(`${p} ${right}`) ||
    (q.format === "word_bank" &&
      right === "hom" &&
      all(o, /^(hom|hy|sy|hulle)$/) &&
      /\b(was|het) ___/.test(p))
  )
    return { kind: "reflex", ask: "back" };
  return null;
}

export function moreAsk(q: Ask): Found {
  if (q.passage) return null;
  const p = plainAsk(q.prompt);
  const right = plainAsk(q.right[0] ?? "");
  return q.grade <= 3 ? young(q, p, right) : older(q, p, right);
}
