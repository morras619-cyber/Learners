/** Writing and spelling for Grades 1 to 3, in Afrikaans (DRAFT): see kinds-young.ts. */
import { asksYoung } from "./kinds-young";
import { card, inOrder, mixed, tell, tryOut, type WordLesson } from "./lesson";

const ALPHABET = "a b c d e f g h i j k l m n o p q r s t u v w x y z";

const marks: WordLesson[] = [
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "die padda spring: hoe skryf ek dit?",
    when: asksYoung("start-end"),
    steps: [
      tell(
        "Elke sin kry 'n hoofletter aan die begin en 'n teken aan die einde.",
        "[D]ie padda spring[.]",
      ),
      tryOut("Kyk na die begin. Kyk dan na die einde. Watter een het albei?", [
        card("Die padda spring.", true, "'n Groot D aan die begin. 'n Punt aan die einde."),
        card("Die padda spring", false, "Die begin is reg. Maar daar is geen punt nie."),
        card("die padda spring.", false, "Die punt is daar. Maar die d is klein."),
      ]),
      tell("Nou jy. Kyk na die eerste letter. Kyk dan na die einde."),
    ],
    another: [
      tell(
        "Nog 'n manier: een vinger op die eerste letter, een vinger op die einde.",
        "[D]ie padda spring[.]",
      ),
      tell("Nou jy. Is daar 'n groot letter? Is daar 'n teken aan die einde?"),
    ],
  },
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "Wie vra, en wie vertel?",
    when: asksYoung("asking"),
    steps: [
      tell(
        "Lees elkeen hardop. Een vertel iets. Een vra iets.",
        "Ons eet om een",
        "Wanneer eet ons",
      ),
      tryOut("Tik op die een wat vra. Dit wil 'n antwoord hê.", [
        card("Wanneer eet ons?", true, "Dit wil 'n antwoord hê. Dit eindig met 'n vraagteken."),
        card("Ons eet om een.", false, "Dit vertel iets. Dit eindig met 'n punt."),
      ]),
      tell("Nou jy. Vra of vertel? Kies die teken. Kyk dan na die eerste letter."),
    ],
  },
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "Eina, dit is seer: watter teken?",
    when: asksYoung("shout"),
    steps: [
      tell("Sê dit hardop. Sê jy dit rustig, of met 'n groot gevoel?", "Eina, dit is seer"),
      tryOut("Watter een wys die groot gevoel?", [
        card(
          "Eina, dit is seer!",
          true,
          "Die uitroepteken wys 'n groot gevoel: bly, kwaad of geskrik.",
        ),
        card(
          "Eina, dit is seer?",
          false,
          "Die vraagteken is om te vra. Niemand vra hier iets nie.",
        ),
      ]),
      tell("Nou jy. Lees dit hardop. Vra iemand iets, of is dit 'n groot gevoel?"),
    ],
  },
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "lwazi woon in polokwane: waar kom hoofletters?",
    when: asksYoung("name"),
    steps: [
      tell(
        "Die eie naam van 'n mens of plek, soos Polokwane, begin met 'n hoofletter.",
        "[L]wazi  [P]olokwane",
      ),
      tryOut("Tik op die een waar elke hoofletter reg is.", [
        card(
          "Lwazi woon in Polokwane.",
          true,
          "Lwazi en Polokwane is name. Albei kry hoofletters.",
        ),
        card(
          "Lwazi woon in polokwane.",
          false,
          "Polokwane is 'n plek se naam. Dit kry 'n groot P.",
        ),
        card("Lwazi Woon in Polokwane.", false, "Woon is nie 'n naam nie. Dit bly hier klein."),
      ]),
      tell("Nou jy. Soek die name. Kyk dan na die eerste woord en die einde."),
    ],
  },
  {
    kind: "sentence-marks",
    band: "1-3",
    prompt: "matte koppies en borde: waar kom die komma?",
    when: asksYoung("list"),
    steps: [
      tell(
        "Dit is 'n lys van drie dinge. 'n Komma hou twee dinge uitmekaar.",
        "matte[,] koppies en borde",
      ),
      tryOut("Tik op die lys met die komma op die regte plek.", [
        card(
          "matte, koppies en borde",
          true,
          "Matte, komma, koppies. Die woord en kom voor die laaste.",
        ),
        card(
          "matte koppies en borde",
          false,
          "Matte koppies? Ek hoor nie waar die eerste een ophou nie.",
        ),
        card(
          "matte, koppies, en, borde",
          false,
          "Tussen koppies en borde staan en. Daar kom geen komma by en nie.",
        ),
      ]),
      tell("Nou jy. Waar staan twee dinge langs mekaar sonder die woord en?"),
    ],
  },
];

const abc: WordLesson[] = [
  {
    kind: "abc",
    band: "1-3",
    prompt: "nes, jas, web: watter woord kom eerste?",
    when: asksYoung("first"),
    steps: [
      tell(
        "Kyk na die eerste letters. Watter een kom eerste in die alfabet?",
        "[n]es   [j]as   [w]eb",
        ALPHABET,
      ),
      inOrder("Sê die alfabet. Tik op elke woord wanneer jy by sy eerste letter kom.", [
        card("jas", true, "J. Dit kry ek eerste."),
        card("nes", true, "Dan kom n. Nes is volgende.", "Ek kry j voor n. Soek eers j."),
        card("web", true, "W is naby die einde. Web is laaste.", "W is naby die einde. Wag nog."),
      ]),
      tell("Nou jy. Wys na elke eerste letter. Sê dan die alfabet."),
    ],
  },
  {
    kind: "abc",
    band: "1-3",
    prompt: "hout, hand, hek: watter woord kom eerste?",
    when: asksYoung("second"),
    steps: [
      tell(
        "Almal begin met h. Kyk dus na die volgende letter.",
        "h[o]ut   h[a]nd   h[e]k",
        ALPHABET,
      ),
      inOrder("Tik op elkeen, in volgorde van die tweede letter.", [
        card("hand", true, "A is die eerste letter van die alfabet."),
        card("hek", true, "Dan kom e. Hek is volgende.", "E kom ná a. Soek eers a."),
        card("hout", true, "O kom laaste van die drie.", "O kom later as a en e."),
      ]),
      tell("Is die tweede letter ook dieselfde? Kyk dan na die derde.", "be[d]   be[k]   be[s]"),
      tell("Nou jy. Wat is die eerste letter wat verskil?"),
    ],
  },
  {
    kind: "abc",
    band: "1-3",
    prompt: "Op watter bladsy is die woord naald?",
    when: asksYoung("page"),
    steps: [
      tell("In 'n woordeboek staan 'n woord by sy eerste letter.", "[n]aald"),
      tryOut("Waar soek ek naald?", [
        card("by die n", true, "Naald begin met n. Net die eerste letter tel."),
        card("by die d", false, "D is aan die einde. Ek kyk na die begin."),
        card("by die a", false, "A is in die middel. Ek kyk na die begin."),
      ]),
      tell("Nou jy. Kyk net na die eerste letter van elke woord."),
    ],
  },
];

const sorts: WordLesson[] = [
  {
    kind: "word-sort",
    band: "1-3",
    prompt: "bok, bring, vaak: watter een is die selfstandige naamwoord?",
    when: asksYoung("noun"),
    steps: [
      tell("'n Selfstandige naamwoord is die naam van 'n mens, dier, plek of ding."),
      tryOut("Vra: is dit die naam van iets? Tik op een.", [
        card("bok", true, "Bok is die naam van 'n dier. Dit is 'n selfstandige naamwoord."),
        card("bring", false, "Bring is iets wat ons doen. Dit is nie 'n naam nie."),
        card("vaak", false, "Vaak sê hoe iemand voel. Dit is nie 'n naam nie."),
      ]),
      tell("Nou jy. Watter woord is die naam van 'n mens, dier, plek of ding?"),
    ],
  },
  {
    kind: "word-sort",
    band: "1-3",
    prompt: "klim, lepel, modderig: watter een is die werkwoord?",
    when: asksYoung("verb"),
    steps: [
      tell("'n Werkwoord sê wat iemand of iets doen."),
      tryOut("Sê 'ek kan' voor elke woord. Tik op een.", [
        card("klim", true, "Ek kan klim. Ja! Dit is iets wat ek doen."),
        card("lepel", false, "Ek kan lepel? Nee. 'n Lepel is 'n ding."),
        card("modderig", false, "Ek kan modderig? Nee. Modderig sê hoe iets is."),
      ]),
      tell("Nou jy. Watter woord sê wat iemand of iets doen?"),
    ],
  },
  {
    kind: "word-sort",
    band: "1-3",
    prompt: "dapper, klim, bed: watter een beskryf?",
    when: asksYoung("adjective"),
    steps: [
      tell("'n Byvoeglike naamwoord beskryf. Dit sê hoe iemand of iets is."),
      tryOut("Sê elke woord voor die woord 'hond'. Tik op een.", [
        card("dapper", true, "'n Dapper hond. Ja! Nou weet ek hoe die hond is."),
        card("klim", false, "'n Klim hond? Nee. Klim is iets wat ons doen."),
        card("bed", false, "Bed is die naam van 'n ding. Dit beskryf nie die hond nie."),
      ]),
      tell("Nou jy. Watter woord sê hoe iemand of iets is?"),
    ],
  },
];

const parts: WordLesson[] = [
  {
    kind: "join-parts",
    band: "1-3",
    prompt: "kl + ap: watter woord is dit?",
    about: "klap",
    when: asksYoung("sounds"),
    steps: [
      tell("Sê die eerste deel. Sê die tweede deel dadelik daarna.", "[kl] + [ap]"),
      tryOut("Watter woord het al die letters?", [
        card("klap", true, "Kl-ap. Klap! Al die letters is daar."),
        card("kap", false, "Hier is geen l nie. Een klank is weg."),
        card("krap", false, "Hier is 'n r. Ons deel het 'n l."),
      ]),
      tell("Nou jy. Sê die dele stadig, en dan vinnig ná mekaar."),
    ],
  },
  {
    kind: "join-parts",
    band: "1-3",
    prompt: "deur + mat: watter woord is dit?",
    about: "deurmat",
    when: asksYoung("words"),
    steps: [
      tell("Twee woorde word een nuwe woord.", "[deur] + [mat]"),
      tryOut("Watter een het albei woorde, aanmekaar geskryf?", [
        card("deurmat", true, "Deur en mat, sonder 'n spasie. Dit is een woord."),
        card("deur mat", false, "Hier is 'n spasie. Dit is nog twee woorde."),
        card("deumat", false, "Waar is die r van deur? Die hele woord moet bly."),
      ]),
      tell("Nou jy. Skryf die eerste woord heel. Skryf die tweede dadelik daarna."),
    ],
  },
];

const small = (
  ask: string,
  word: string,
  first: [string, ...string[]],
  say: string,
  cards: [string, string][],
  last: string,
): WordLesson => ({
  kind: "small-form",
  band: "1-3",
  prompt: `'n Klein ${word}: hoe sê ons dit?`,
  about: word,
  when: asksYoung(ask),
  steps: [
    tell(...first),
    tryOut(
      say,
      cards.map(([text, reply], i) => card(text, i === 0, reply)),
    ),
    tell(last),
  ],
});
const smalls: WordLesson[] = [
  small(
    "ng-one",
    "tong",
    ["Klap die lettergrepe van die woord. Kyk dan hoe dit eindig.", "to[ng]: een klap"],
    "Een klap en -ng: dan kom -etjie by. Tik op een.",
    [
      ["tongetjie", "Tong-etjie. Ja! Ek hoor tong nog heel."],
      ["tongie", "Ná tong kom -etjie, nie net -ie nie."],
      ["tonkie", "Die ng is weg. Dit gebeur net by langer woorde."],
    ],
    "Nou jy. Klap jou woord. Is dit een klap of meer?",
  ),
  small(
    "ng-more",
    "doring",
    ["Klap die lettergrepe van die woord. Kyk dan hoe dit eindig.", "do-ri[ng]: twee klappe"],
    "Twee klappe en -ing: die ng word dikwels nk. Tik op een.",
    [
      ["dorinkie", "Do-rin-kie. Ja! Die ng het nk geword."],
      ["doringetjie", "Sê dit hardop. By doring kom nie -etjie by nie."],
      ["doringie", "Hier is nog ng. Dit moet nk word."],
    ],
    "Nou jy. Klap jou woord. Is dit een klap of meer?",
  ),
  small(
    "end",
    "wurm",
    [
      "Die laaste letter help jou. Dit wys dikwels watter stukkie bykom.",
      "tafe[l] → tafel[tjie]   vuu[r] → vuur[tjie]",
      "ar[m] → arm[pie]   hoe[k] → hoek[ie]",
      "ten[t] → tent[jie]   een[d] → eend[jie]",
    ],
    "Wurm eindig op m. Tik op een.",
    [
      ["wurmpie", "Wurm-pie. Ja! Net soos arm, armpie."],
      ["wurmtjie", "Die -tjie pas by l, soos in tafeltjie. Hier is 'n m."],
      ["wurmie", "Sê dit hardop. Ná die m hoor ons 'n p."],
    ],
    "Nou jy. Wat is die laaste letter? Sê die klein woord hardop.",
  ),
  small(
    "double",
    "lap",
    ["Sê die woord. Die klank in die middel is kort.", "l[a]p: kort"],
    "Die klank moet kort bly. Tik op een.",
    [
      ["lappie", "Lap-pie. Ja! Twee p's hou die a kort."],
      ["lapie", "Klap: la-pie. Nou is die a lank."],
      ["laptjie", "Ná 'n p kom net -ie by."],
    ],
    "Nou jy. Is die klank kort? Kyk dan of die laaste letter twee keer staan.",
  ),
];

const plurals: WordLesson[] = [
  {
    kind: "plural-af",
    band: "1-3",
    prompt: "Meer as een lip: een p of twee?",
    when: asksYoung("short-long"),
    steps: [
      tell("Sê die woord. Is die klank in die middel kort of lank?", "l[i]p: kort", "r[ee]p: lank"),
      tryOut("Een lip, twee ... Die klank is kort. Tik op een.", [
        card("lippe", true, "Lip-pe. Twee p's hou die klank kort."),
        card("lipe", false, "Klap: li-pe. Die klank bly nie meer kort nie."),
      ]),
      tryOut("Een reep, twee ... Die klank is lank. Tik op een.", [
        card("repe", true, "Re-pe. Een e is genoeg as die klap daarop eindig."),
        card("reepe", false, "Klap: re-pe. Hier is een e te veel."),
      ]),
      tell("Nou jy. Is die klank kort of lank? Klap dan die nuwe woord."),
    ],
  },
  {
    kind: "plural-af",
    band: "1-3",
    prompt: "Meer as een: kom -e of -s by?",
    when: asksYoung("s-or-e"),
    steps: [
      tell(
        "Meer as een: dikwels kom -e of -s aan die einde by.",
        "kers → kers[e]",
        "ketel → ketel[s]",
      ),
      tryOut("Een ketel, twee ... Klap: ke-tel. Tik op een.", [
        card("ketels", true, "Ketels. Woorde met meer as een klap kry dikwels -s."),
        card("ketele", false, "Ketel het twee klappe. Hier kom -s by, nie -e nie."),
        card("ketel", false, "Dit is net een. Daar moet iets bykom."),
      ]),
      tryOut("Een kers, twee ... Dit is een klap. Tik op een.", [
        card("kerse", true, "Kerse. Woorde met een klap kry dikwels -e."),
        card("kers", false, "Dit is net een. Daar moet iets bykom."),
      ]),
      tell("Nou jy. Klap jou woord. Sê dan elke antwoord hardop."),
    ],
  },
];

export const YOUNG_LESSONS_AF: WordLesson[] = mixed([
  ...marks,
  ...abc,
  ...sorts,
  ...parts,
  ...smalls,
  ...plurals,
]);
