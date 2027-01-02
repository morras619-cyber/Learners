/**
 * The title of a calendar entry, in the reader's language. Parents type titles themselves, and
 * many only say the subject and the kind ("Maths test"); those, and the titles of the made-up
 * examples, are shown in Afrikaans on an Afrikaans page and in English on an English one (founder,
 * 2 January 2027: no English on an Afrikaans parent screen). Anything else a parent typed is shown
 * exactly as typed. Only what is shown changes: the stored title, and the field it is edited in,
 * never do. DRAFT Afrikaans, for a first-language reader.
 */
import type { Language } from "./languages";

/**
 * The app's own subject names, the first one first. `stem`: the Afrikaans one-word form that joins
 * with the kind ("Wiskundetoets"); a name of more words stays apart ("Toets: Lewensvaardighede").
 */
const SUBJECTS: { en: string[]; af: string[]; stem?: string }[] = [
  { en: ["Maths", "Mathematics", "Math"], af: ["Wiskunde"], stem: "Wiskunde" },
  { en: ["English"], af: ["Engels"], stem: "Engels" },
  { en: ["English Home Language"], af: ["Engels Huistaal"] },
  {
    en: ["English First Additional Language", "English FAL"],
    af: ["Engels Eerste Addisionele Taal", "Engels EAT"],
  },
  { en: ["Afrikaans"], af: ["Afrikaans"], stem: "Afrikaans" },
  { en: ["Afrikaans Home Language"], af: ["Afrikaans Huistaal"] },
  {
    en: ["Afrikaans First Additional Language", "Afrikaans FAL"],
    af: ["Afrikaans Eerste Addisionele Taal", "Afrikaans EAT"],
  },
  {
    en: ["Natural Sciences and Technology", "Natural Science and Technology", "NST"],
    af: ["Natuurwetenskappe en Tegnologie", "NWT"],
  },
  { en: ["Natural Sciences", "Natural Science"], af: ["Natuurwetenskappe"] },
  { en: ["Science"], af: ["Wetenskap"], stem: "Wetenskap" },
  { en: ["Social Sciences", "Social Science"], af: ["Sosiale Wetenskappe"] },
  { en: ["History"], af: ["Geskiedenis"], stem: "Geskiedenis" },
  { en: ["Geography"], af: ["Geografie", "Aardrykskunde"], stem: "Geografie" },
  { en: ["Life Skills"], af: ["Lewensvaardighede"] },
  { en: ["Life Orientation", "LO"], af: ["Lewensoriëntering"] },
  {
    en: ["Economic and Management Sciences", "EMS"],
    af: ["Ekonomiese en Bestuurswetenskappe", "EBW"],
  },
  { en: ["Technology"], af: ["Tegnologie"], stem: "Tegnologie" },
  { en: ["Creative Arts"], af: ["Skeppende Kunste"] },
];
const KINDS: { en: string[]; af: string[] }[] = [
  { en: ["test"], af: ["toets"] },
  { en: ["exam", "examination"], af: ["eksamen"] },
  { en: ["project"], af: ["projek"] },
  { en: ["homework"], af: ["huiswerk"] },
  { en: ["worksheet"], af: ["werkkaart", "werkblad"] },
  { en: ["assignment"], af: ["werkopdrag", "opdrag"] },
];
/** The titles of the made-up examples (src/db/demo-calendar.ts). */
const SAMPLES = [
  { en: "Plant worksheet", af: "Werkkaart oor plante" },
  { en: "Netball", af: "Netbal" },
  { en: "School concert", af: "Skoolkonsert" },
  { en: "Poster: what plants need", af: "Plakkaat: wat plante nodig het" },
];

/** Capitals and spaces make no other title. */
const plain = (x: string) => x.trim().replace(/\s+/g, " ").toLowerCase();
const capital = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/** The one way we write it. */
function made(s: (typeof SUBJECTS)[number], k: (typeof KINDS)[number], language: Language) {
  if (language === "en") return `${s.en[0]} ${k.en[0]}`;
  if (!s.stem) return `${capital(k.af[0])}: ${s.af[0]}`;
  // "Wiskundetoets", but "Wiskunde-eksamen": two vowels (or an s and a vowel) read badly joined.
  return `${s.stem}${/^[aeiou]/.test(k.af[0]) ? "-" : ""}${k.af[0]}`;
}

/** Every way to write each title we know, with the language or languages it is already in. */
const KNOWN = (() => {
  const known = new Map<string, { title: Record<Language, string>; is: Set<Language> }>();
  const add = (written: string, title: Record<Language, string>, is: Language[]) => {
    const key = plain(written);
    const had = known.get(key);
    if (had) is.forEach((l) => had.is.add(l));
    else known.set(key, { title, is: new Set(is) });
  };
  for (const { en, af } of SAMPLES) {
    add(en, { en, af }, ["en"]);
    add(af, { en, af }, ["af"]);
  }
  for (const s of SUBJECTS)
    for (const k of KINDS) {
      const title = { en: made(s, k, "en"), af: made(s, k, "af") };
      for (const subject of s.en) for (const kind of k.en) add(`${subject} ${kind}`, title, ["en"]);
      add(title.af, title, ["af"]);
      for (const subject of [...s.af, ...(s.stem ? [s.stem] : [])])
        for (const kind of k.af)
          for (const gap of ["", " ", "-"]) add(`${subject}${gap}${kind}`, title, ["af"]);
      // Written half in each language ("Maths toets"): it reads right on neither screen.
      for (const subject of s.en) for (const kind of k.af) add(`${subject} ${kind}`, title, []);
      for (const subject of s.af) for (const kind of k.en) add(`${subject} ${kind}`, title, []);
    }
  return known;
})();

/** The title of a test, exam or other calendar entry for a reader in this language. */
export function eventTitle(title: string, language: Language): string {
  const known = KNOWN.get(plain(title));
  return known && !known.is.has(language) ? known.title[language] : title;
}
