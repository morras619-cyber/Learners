/**
 * DRAFT Afrikaans lessons for the concepts of kinds-grammar.ts, not yet read by a teacher or a
 * first-language reviewer. Written for Afrikaans itself: the plurals, diminutives and word order
 * have no English twin. No example is ever the child's question.
 */
import type { Ask } from "./kinds";
import { asks } from "./kinds-language";
import { card, keep, mixed, tell, tryOut, type Card, type WordLesson } from "./lesson";

const not = (rule: (q: Ask) => boolean) => (q: Ask) => !rule(q);

// ---- leestekens
const comma: WordLesson[] = [
  {
    kind: "comma",
    band: "4-7",
    prompt: "'Mia pak sokkies hemde en skoene in.' Waar kom die komma?",
    when: asks("list"),
    steps: [
      tell(
        "Soek eers die dinge in die lys. Hoeveel is daar?",
        "Mia pak [sokkies] [hemde] en [skoene] in.",
      ),
      keep("Mia pak sokkies hemde en skoene in.", "Waar doen 'n komma sy werk?", [
        card(
          "Mia pak sokkies, hemde en skoene in.",
          true,
          "Dit staan tussen twee dinge. 'En' skei reeds die laaste twee.",
        ),
        card(
          "Mia pak, sokkies hemde en skoene in.",
          false,
          "Hierdie komma skei 'pak' van die lys. Sokkies en hemde loop nog inmekaar.",
        ),
        card(
          "Mia pak sokkies hemde, en skoene in.",
          false,
          "Sokkies en hemde loop nog inmekaar. Die komma hoort tussen daardie twee.",
        ),
      ]),
      tell(
        "In 'n lys doen die komma die werk van 'en'. Sê 'en' daar om dit te toets.",
        "sokkies [en] hemde en skoene",
        "sokkies[,] hemde en skoene",
      ),
      tell("Nou jy. Kan jy 'en' sê waar elke komma staan? Dan staan dit op die regte plek."),
    ],
  },
  {
    kind: "comma",
    band: "4-7",
    prompt: "'Zodwa jou skoen is los.' Waar kom die komma?",
    when: asks("call"),
    steps: [
      tell(
        "Eers roep jy iemand. Dan kom jou boodskap. Waar begin die boodskap?",
        "[Zodwa] + [jou skoen is los]",
      ),
      keep("Zodwa jou skoen is los.", "Waar wag jy 'n oomblik?", [
        card(
          "Zodwa, jou skoen is los.",
          true,
          "Jy roep haar, jy wag, en dan volg die hele boodskap.",
        ),
        card(
          "Zodwa jou skoen, is los.",
          false,
          "Nou is die boodskap self in twee gesny. Dit moet heel bly.",
        ),
        card(
          "Zodwa jou, skoen is los.",
          false,
          "'Jou skoen' hoort bymekaar. Moet dit nie sny nie.",
        ),
      ]),
      tell("'Ja' en 'nee' voor 'n boodskap werk net so.", "[Nee,] dit is nie my hoed nie."),
      tell("Nou jy. Wat staan voor die boodskap? Die komma kom net daarna."),
    ],
  },
];
const colon: WordLesson = {
  kind: "colon",
  band: "4-7",
  prompt: "'Neem twee dinge saam 'n jas en 'n pet.' Waar kom die dubbelpunt?",
  steps: [
    tell(
      "'n Dubbelpunt sê: hier kom dit! Wat voor dit staan, moet alleen sin maak.",
      "[Neem twee dinge saam]: ...",
    ),
    keep(
      "Neem twee dinge saam 'n jas en 'n pet.",
      "Lees tot by die dubbelpunt en stop. Watter een werk?",
      [
        card(
          "Neem twee dinge saam: 'n jas en 'n pet.",
          true,
          "'Neem twee dinge saam' maak sin. Dan wys die dubbelpunt watter dinge.",
        ),
        card(
          "Neem: twee dinge saam 'n jas en 'n pet.",
          false,
          "Ná die dubbelpunt lees jy nou 'saam 'n jas'. Dit loop inmekaar.",
        ),
        card(
          "Neem twee dinge saam 'n jas: en 'n pet.",
          false,
          "Die lys het al begin. Die dubbelpunt kom voor die eerste ding daarin.",
        ),
      ],
    ),
    tell("Die dubbelpunt staan ook voor iemand se presiese woorde.", 'Lwazi roep[:] "Wag vir my!"'),
    tell("Nou jy. Stop by die dubbelpunt. Maak die eerste deel sin? Kom die lys nou?"),
  ],
};
const semicolon: WordLesson = {
  kind: "semicolon",
  band: "4-7",
  prompt: "'Die klok lui ons hardloop uit.' Waar kom die kommapunt?",
  steps: [
    tell(
      "'n Kommapunt verbind twee sinne. Elke kant moet alleen kan staan.",
      "[een sin] ; [een sin]",
    ),
    keep("Die klok lui ons hardloop uit.", "Toets albei kante. Watter een werk?", [
      card(
        "Die klok lui; ons hardloop uit.",
        true,
        "'Die klok lui' kan alleen staan, en 'Ons hardloop uit' ook.",
      ),
      card(
        "Die klok; lui ons hardloop uit.",
        false,
        "'Die klok' is nog nie 'n sin nie. Wat doen die klok?",
      ),
      card(
        "Die klok lui ons; hardloop uit.",
        false,
        "'Die klok lui ons' maak nie sin nie. Wie hardloop?",
      ),
    ]),
    tryOut("Watter ander teken kan op dieselfde plek staan?", [
      card(
        "'n punt",
        true,
        "Ja, want albei kante is sinne. Die kommapunt wys dat hulle bymekaar hoort.",
      ),
      card("'n komma", false, "'n Komma alleen is te swak om twee hele sinne te verbind."),
      card("'n vraagteken", false, "Niemand vra hier iets nie."),
    ]),
    tell("Nou jy. Sit 'n punt op daardie plek. Kry jy twee goeie sinne?"),
  ],
};

// ---- soorte woorde
const adverbKind: WordLesson = {
  kind: "adverb-kind",
  band: "4-7",
  prompt: "'Lwazi fluister saggies.' Watter soort bywoord is 'saggies'?",
  when: not(asks("manner")),
  steps: [
    tell(
      "Vra vier vrae. Die vraag wat die bywoord beantwoord, is sy soort.",
      "Hoe? → wyse",
      "Waar? → plek",
      "Wanneer? → tyd",
      "In watter mate? → graad",
    ),
    keep("Lwazi fluister saggies.", "Watter vraag beantwoord 'saggies'?", [
      card("Hoe fluister hy?", true, "Saggies. Dit is die manier waarop hy dit doen: die wyse."),
      card("Waar fluister hy?", false, "'Saggies' is nie 'n plek nie. 'Binne' is een."),
      card(
        "Wanneer fluister hy?",
        false,
        "'Saggies' sê nie wanneer dit gebeur nie. 'Later' sê dit wel.",
      ),
    ]),
    tell(
      "Verander die bywoord, en die vraag verander ook.",
      "Hy fluister [binne]. → Waar?",
      "Hy fluister [later]. → Wanneer?",
      "Hy fluister [taamlik] saggies. → In watter mate?",
    ),
    tell("Nou jy. Hoe, waar, wanneer of in watter mate? Watter vraag beantwoord dit?"),
  ],
};
const abstractNoun: WordLesson = {
  kind: "abstract-noun",
  band: "4-7",
  prompt: "Watter een is 'n abstrakte selfstandige naamwoord: 'woede', 'hamer' of 'woedend'?",
  steps: [
    tell(
      "'n Selfstandige naamwoord noem iets. Dink aan 'n baie groot boks. Kan hierdie ding daarin?",
      "Dit kan daarin → konkreet",
      "Dit kan nooit daarin nie → abstrak",
    ),
    tryOut("Watter een noem iets wat jy nooit in die boks kan sit nie?", [
      card("woede", true, "'Woede' is die naam van 'n gevoel. Niemand kan dit optel nie. Abstrak."),
      card("hamer", false, "'n Hamer kan in die boks. Jy kan dit vashou, dus is dit konkreet."),
      card(
        "woedend",
        false,
        "Jy kan dit nie vashou nie, maar dit is nie 'n naam nie. Dit beskryf iemand.",
      ),
    ]),
    tryOut("Hoe weet jy dat 'woede' 'n selfstandige naamwoord is?", [
      card("Ek kan 'sy woede' sê.", true, "Dit werk ná 'sy' of 'die': dit is die naam van iets."),
      card(
        "Dit gaan oor 'n gevoel.",
        false,
        "'Woedend' gaan ook oor 'n gevoel, maar dit beskryf hoe iemand is.",
      ),
    ]),
    tell("Nou jy. Is dit 'n naam? Vra dan: kan dit ooit in die boks?"),
  ],
};
const helperVerb: WordLesson[] = [
  {
    kind: "helper-verb",
    band: "4-7",
    prompt: "'Lwazi kan die bal skop.' Watter woord is die hoofwerkwoord?",
    when: not(asks("link")),
    steps: [
      tell(
        "Twee werkwoorde werk hier saam. Een noem die aksie. Die ander een help net.",
        "Lwazi [kan] die bal [skop].",
      ),
      keep("Lwazi kan die bal skop.", "Beeld dit uit. Watter woord doen jy?", [
        card("skop", true, "Jy kan dit uitbeeld. Dit noem die aksie: die hoofwerkwoord."),
        card("kan", false, "Hoe beeld jy 'kan' uit? Dit help net vir 'skop': 'n hulpwerkwoord."),
        card("bal", false, "Dit is 'n ding, nie iets wat jy doen nie."),
      ]),
      tell(
        "Die helper staan eerste. Die hoofwerkwoord wag gewoonlik tot aan die einde.",
        "Hy [sal] die bal skop.",
        "Hy [het] die bal geskop.",
        "Die bal [word] geskop.",
      ),
      tell("Nou jy. Watter woord noem die aksie? Die ander werkwoord is die hulpwerkwoord."),
    ],
  },
  {
    kind: "helper-verb",
    band: "4-7",
    prompt: "'Die blom ruik soet.' Watter woord is die koppelwerkwoord?",
    // Die les noem die term en sit "is" in: nie vir 'n vraag met een van dié twee as antwoord nie.
    when: (q) => asks("link")(q) && !["is", "koppelwerkwoord"].includes(q.right[0]),
    steps: [
      tell(
        "Hier doen niemand iets nie. Een woord koppel net die blom aan hoe dit is.",
        "die blom — [ruik] — soet",
      ),
      keep("Die blom ruik soet.", "Vervang een woord met 'is'. Waar maak die sin nog sin?", [
        card(
          "Die blom is soet.",
          true,
          "'Is' kan die plek van 'ruik' neem. Dus is 'ruik' hier 'n koppelwerkwoord.",
        ),
        card(
          "Die is ruik soet.",
          false,
          "'Blom' is die ding waaroor dit gaan, nie die koppeling nie.",
        ),
        card(
          "Die blom ruik is.",
          false,
          "Nou is die beskrywing weg. Ons weet nie meer hoe dit ruik nie.",
        ),
      ]),
      tell("Nou jy. Watter woord koppel iets aan wat dit is, of hoe dit is?"),
    ],
  },
  {
    kind: "helper-verb",
    band: "4-7",
    prompt: "'Pa skop die bal.' 'Pa bly kalm.' Wat doen die twee werkwoorde?",
    // Vir die vrae wat die les hierbo sou weggee: hierdie een noem nie die term of daardie woord nie.
    when: (q) => asks("link")(q) && ["is", "koppelwerkwoord"].includes(q.right[0]),
    steps: [
      tell(
        "Party werkwoorde noem 'n aksie. Ander is net 'n brug.",
        "Pa [skop] die bal.",
        "Pa — [bly] — kalm",
      ),
      tryOut("Wat vertel 'kalm' vir ons in 'Pa bly kalm'?", [
        card("hoe Pa voel", true, "Ja. En 'bly' is die brug tussen 'Pa' en 'kalm'."),
        card("wat Pa skop", false, "In hierdie sin skop niemand nie. Lees dit weer."),
      ]),
      keep("Die melk word suur.", "Watter woord is hier die brug?", [
        card("word", true, "Ja. Dit staan tussen die melk en hoe dit proe."),
        card("suur", false, "Dit beskryf die melk. Wat bring die twee bymekaar?"),
        card("melk", false, "Dit is die ding waaroor die sin gaan."),
      ]),
      tell("Nou jy. Is daar 'n aksie, of net 'n brug tussen twee stukke?"),
    ],
    another: [
      tell("Nog 'n manier: probeer die teken = in die plek van die werkwoord."),
      tryOut("'Die pad raak glad.' Kan jy skryf: die pad = glad?", [
        card("ja", true, "Ja. 'Glad' gaan oor dieselfde pad. Die werkwoord voeg hulle net saam."),
        card("nee", false, "Waaroor gaan 'glad'? Is dit nie dieselfde pad nie?"),
      ]),
      tryOut("'Sara gooi 'n klip.' Kan jy skryf: Sara = 'n klip?", [
        card("nee", true, "Reg. Sara en die klip bly twee dinge. 'Gooi' is 'n aksie."),
        card("ja", false, "Dan is Sara van klip gemaak! Wat doen sy?"),
      ]),
      tell("Nou jy. Waar pas die = in jou sin? Watter werk doen die woord op daardie plek?"),
    ],
  },
];

// ---- wat iemand gesê het
const told: WordLesson[] = [
  {
    kind: "told",
    band: "4-7",
    prompt: 'Lwazi vra: "Waar is my hoed?" Watter sin is die indirekte rede?',
    when: asks("question-word"),
    steps: [
      tell(
        "Nou vertel JY wat hy vra. Jy vra self niks nie, dus is dit nie meer 'n vraag nie.",
        '"Waar is my hoed?" → waar sy hoed is',
      ),
      tryOut("Watter een vertel dit?", [
        card(
          "Lwazi vra waar sy hoed is.",
          true,
          "'My' word 'sy', en die werkwoord 'is' staan heel laaste.",
        ),
        card(
          "Lwazi vra waar is sy hoed.",
          false,
          "'Waar is' het nog die volgorde van 'n vraag. Skuif 'is' na die einde.",
        ),
        card(
          "Lwazi vra waar my hoed is.",
          false,
          "Nou is dit jou hoed! 'My' was Lwazi, dus word dit 'sy'.",
        ),
      ]),
      tell(
        "Kyk na drie dinge: wie, waar die werkwoord staan, en die einde.",
        "my → [sy]",
        "waar sy hoed [is]",
        "'n punt, nie 'n vraagteken nie",
      ),
      tell("Nou jy. Ná die vraagwoord kom eers wie of wat. Al die werkwoorde wag tot die einde."),
    ],
  },
  {
    kind: "told",
    band: "4-7",
    prompt: 'Lwazi vra: "Is die winkel oop?" Watter sin is die indirekte rede?',
    when: asks("yes-no"),
    steps: [
      tell(
        "Kan die antwoord ja of nee wees? Dan verbind die woord 'of' die twee dele.",
        "Lwazi vra + [of] + ...",
      ),
      tryOut("Watter een vertel dit?", [
        card(
          "Lwazi vra of die winkel oop is.",
          true,
          "'Of' verbind die dele, en die werkwoord 'is' staan laaste.",
        ),
        card(
          "Lwazi vra of die winkel is oop.",
          false,
          "'Of' is reg. Maar daarna skuif die werkwoord na die einde.",
        ),
        card(
          "Lwazi vra dat die winkel oop is.",
          false,
          "'Dat' pas by iets wat iemand sê. By 'n ja-of-nee-vraag kom 'of'.",
        ),
      ]),
      tell("Nou jy. Begin met 'of'. Wie is 'ek' of 'jy'? Sit dan al die werkwoorde aan die einde."),
    ],
  },
  {
    kind: "told",
    band: "4-7",
    prompt: 'Ma sê vir Lwazi: "Jy is moeg." Watter sin is die indirekte rede?',
    when: asks("you"),
    steps: [
      tell(
        "Nou vertel JY dit vir iemand anders. Met wie het Ma gepraat? Wie is 'jy'?",
        "jy = Lwazi",
      ),
      tryOut("Watter een vertel dit?", [
        card(
          "Ma sê vir Lwazi dat hy moeg is.",
          true,
          "'Jy' was Lwazi, dus word dit 'hy'. Ná 'dat' staan 'is' laaste.",
        ),
        card(
          "Ma sê vir Lwazi dat jy moeg is.",
          false,
          "Nou is die een wat na jou luister moeg! 'Jy' was Lwazi.",
        ),
        card(
          "Ma sê vir Lwazi dat hy is moeg.",
          false,
          "'Hy' is reg. Maar ná 'dat' skuif 'is' na die einde.",
        ),
      ]),
      tell("Nou jy. Wie was 'jy'? Gebruik die woord vir daardie persoon, en sit 'is' laaste."),
    ],
  },
];

// ---- meervoude: die woord self besluit
const plural = (
  side: string,
  prompt: string,
  first: WordLesson["steps"][number],
  middle: WordLesson["steps"],
  end: string,
): WordLesson => ({
  kind: "plural-form",
  band: "4-7",
  prompt,
  when: asks(side),
  steps: [first, ...middle, tell(end)],
});
const pluralForm: WordLesson[] = [
  plural(
    "vowel",
    "Wat is die meervoud van 'lid'?",
    tell(
      "By 'n paar kort woorde verander die klank binne-in. Sê dit hardop en luister.",
      "een l[i]d van die span",
      "twee l[e]de van die span",
    ),
    [
      tryOut("'n Smid werk met yster. Een smid, twee ...", [
        card("smede", true, "Die kort i word 'n lang ee-klank, net soos by 'lid'."),
        card("smidde", false, "So werk dit by 'pit, pitte'. Maar 'smid' verander binne-in."),
        card("smids", false, "Sê dit hardop. So 'n kort woord kry selde net 'n s."),
      ]),
      tell("Dit is 'n klein groepie woorde. Leer elke paar saam.", "lid → lede", "smid → smede"),
    ],
    "Nou jy. Sê 'een' en 'twee' met jou woord. Watter klank hoor jy nou binne-in?",
  ),
  plural(
    "g",
    "Wat is die meervoud van 'vlag'?",
    tell(
      "By baie woorde op g hoor jy geen g in die meervoud nie. Sê dit hardop.",
      "een vla[g]",
      "twee vla[e]",
    ),
    [
      tryOut("Die pyl en die boog. Een boog, twee ...", [
        card("boë", true, "Die g is weg. Die deelteken wys: hier begin 'n nuwe lettergreep, bo-ë."),
        card("boge", false, "Luister weer: ons sê geen g in die meervoud nie."),
        card(
          "boe",
          false,
          "Die g is weg, maar 'boe' is net een lettergreep, met 'n oe-klank. Dit kort 'n teken.",
        ),
      ]),
      tell(
        "Soms wys 'n teken hoe jy dit moet sê.",
        "vlieg → vlie[ë]",
        "rug → r[û]e",
        "vlag → vlae, sonder teken",
      ),
    ],
    "Nou jy. Vat die g weg en sê die woord. Watter skryfwyse klink presies so?",
  ),
  plural(
    "own",
    "Wat is die meervoud van 'nooi'?",
    tell(
      "Party ou, bekende woorde kry 'n langer stert: ers of ens.",
      "een kalf, twee kalw[ers]",
      "een nooi, twee nooi[ens]",
    ),
    [
      tryOut("Die ooi het een lam. Nou het sy twee ...", [
        card("lammers", true, "Lam-mers. Die stert is 'ers', en die m verdubbel ná die kort a."),
        card("lamme", false, "Net 'n e is te kort. Hierdie woord het 'n langer stert."),
        card("lams", false, "Net 'n s is te kort. Hierdie woord het 'n langer stert."),
      ]),
    ],
    "Nou jy. Sê jou woord met ers en met ens. Watter een het jy al gehoor?",
  ),
  plural(
    "s-mark",
    "Skryf ons 'radio's' of 'radios'?",
    tell(
      "Hier is die stert 'n s. Kort dit 'n afkappingsteken? Kyk na die laaste letter.",
      "radi[o]",
      "skem[a]",
    ),
    [
      tryOut("Twee ... speel gelyk. Watter een is reg?", [
        card("radio's", true, "Die woord eindig op o. Ná o, i of u kom die teken voor die s."),
        card("radios", false, "Sonder die teken lyk die o kort, soos in 'bos'."),
        card("radio-s", false, "'n Koppelteken verbind woorde. Dit hoort nie hier nie."),
      ]),
      tryOut("Nou 'n woord op a. Sê hardop: SKE-ma. Watter een is reg?", [
        card("skemas", true, "Jy sê SKE harder as ma. Dan kry die woord net 'n s."),
        card(
          "skema's",
          false,
          "Die teken kom net as jy die a self die hardste sê, soos in die kort woord ma's.",
        ),
      ]),
      tell(
        "So onthou jy dit.",
        "o, i, u → [']s",
        "a, sag gesê → s",
        "a, hard gesê → [']s, soos die kort woord ma's",
      ),
    ],
    "Nou jy. Wat is die laaste letter? Is dit 'n a, watter deel sê jy die hardste?",
  ),
  plural(
    "tail",
    "Wat is die meervoud van 'emmer'?",
    tell(
      "Klap die woord. Is dit een klap? Of eindig dit sag, op -el, -em, -en of -er?",
      "stoel = 1 klap",
      "em-mer = 2 klappe, sagte einde",
    ),
    [
      tryOut("Eers die kort woord. Een stoel, twee ...", [
        card("stoele", true, "Een klap: die meeste kort woorde kry 'n e."),
        card("stoels", false, "Sê dit hardop. Kort woorde soos hierdie kry gewoonlik 'n e."),
        card("stoeltjies", false, "Dit is klein stoele. Hier is hulle net meer as een."),
      ]),
      tryOut("Nou die een met die sagte einde. Een emmer, twee ...", [
        card("emmers", true, "Dit eindig sag op er. Dan kom daar net 'n s by."),
        card("emmere", false, "Luister: ná so 'n sagte einde hoor jy 'n s."),
      ]),
    ],
    "Nou jy. Klap jou woord. Een klap, of 'n sagte einde?",
  ),
  plural(
    "all",
    "Pas die meervoude: tak, vlag, smid.",
    tell(
      "Elke woord het sy eie manier. Sê 'een' en 'twee', en luister wat verander.",
      "een tak, twee tak[ke]",
      "een vla[g], twee vla[e]",
      "een nooi, twee nooi[ens]",
    ),
    [
      tryOut("'n Smid werk met yster. Een smid, twee ...", [
        card("smede", true, "Hier verander die klank binne-in die woord."),
        card("smidde", false, "So werk dit by 'pit, pitte'. Maar 'smid' verander binne-in."),
        card("smids", false, "Sê dit hardop. So 'n kort woord kry selde net 'n s."),
      ]),
    ],
    "Nou jy. Begin by die woord wat jy die beste ken. Sê elke keer 'een' en 'twee'.",
  ),
];

// ---- verkleinwoorde: luister na die einde
const small = (
  side: string,
  word: string,
  look: string[],
  cards: Card[],
  end: string,
): WordLesson => ({
  kind: "small-form",
  band: "4-7",
  prompt: `Wat is die verkleinwoord van '${word}'?`,
  when: asks(side),
  steps: [
    tell("Die einde van die woord besluit. Sê dit stadig. Is die klank kort of lank?", ...look),
    tryOut(`'n Klein ${word} is 'n ...`, cards),
    tell(end),
  ],
});
const smallForm: WordLesson[] = [
  small(
    "jie",
    "perd",
    ["per[d]", "Ná d of t kom net: jie"],
    [
      card("perdjie", true, "Die d staan al daar. Dan kom net 'jie' by."),
      card("perdtjie", false, "Jy hoor net een t-klank, en die d maak dit al. Los die t uit."),
      card("perdpie", false, "'Pie' kom ná 'n m, soos in 'raampie'."),
    ],
    "Nou jy. Eindig jou woord op d of t? Wat kom dan by?",
  ),
  small(
    "pie",
    "raam",
    ["r[aa][m]", "Lang klank en dan m: pie"],
    [
      card("raampie", true, "Jou lippe is ná die m al toe. Dan kom 'pie' vanself."),
      card("raamtjie", false, "Sê dit hardop. Ná die m bly jou lippe toe, en jy hoor 'n p."),
      card("rammetjie", false, "Dit is 'n klein ram: 'n kort a. 'Raam' het 'n lang aa."),
    ],
    "Nou jy. Is die klank lank, en eindig dit op m? Voel wat jou lippe doen.",
  ),
  small(
    "etjie",
    "kam",
    ["k[a][m]", "Kort klank en dan l, m, n, r of ng: etjie"],
    [
      card("kammetjie", true, "Die a is kort. Dan kom 'etjie', en die m verdubbel."),
      card("kampie", false, "Dit is 'n klein kamp. By 'n kort klank kom daar 'n e tussenin."),
      card("kamtjie", false, "Sê dit hardop: jy hoor nog 'n stukkie tussenin, kam-me-tjie."),
    ],
    "Nou jy. Is die klank voor die einde kort? Sê die woord met 'etjie' en luister.",
  ),
  small(
    "tjie",
    "lepel",
    ["lep[el]", "Sagte einde op -el, -en of -er: tjie"],
    [
      card("lepeltjie", true, "Le-pel eindig sag. Dan kom net 'tjie' by."),
      card("lepelletjie", false, "'Etjie' kom ná 'n kort klank wat jy hard sê, soos in 'kam'."),
      card("lepelkie", false, "Sê dit hardop. Ná die l hoor jy 'n t, nie 'n k nie."),
    ],
    "Nou jy. Eindig jou woord sag, of is die klank lank? Dan kom net 'tjie' by.",
  ),
  small(
    "long",
    "vat",
    ["een v[a]t", "twee v[a]te", "Die a word lank, ook in die verkleinwoord."],
    [
      card("vaatjie", true, "Die klank word lank, soos in 'vate'. Daarom skryf jy aa."),
      card("vatjie", false, "Met een a is die klank kort. Luister: vaa-tjie."),
      card("vattetjie", false, "Dit is te lank. Ná die t kom net 'jie' by."),
    ],
    "Nou jy. Sê 'een' en 'twee' met jou woord. Word die klank lank? Skryf dit dan so.",
  ),
  {
    kind: "small-form",
    band: "4-7",
    prompt: "Pas die verkleinwoorde: perd, raam, kam.",
    when: asks("all"),
    steps: [
      tell(
        "Kyk na die laaste klank. Luister ook: is die klank net voor dit kort of lank?",
        "per[d] → perdjie",
        "raa[m] → raampie",
        "ka[m] → kammetjie",
        "lep[el] → lepeltjie",
      ),
      tryOut("Nou 'blok'. 'n Klein blok is 'n ...", [
        card("blokkie", true, "Ná k, p, f, g of s kom net 'ie'. Die k verdubbel ná die kort o."),
        card("blokjie", false, "'Jie' kom ná d of t. Hier is die laaste klank 'n k."),
        card(
          "bloketjie",
          false,
          "'Etjie' kom ná 'n kort klank en dan l, m, n, r of ng, nie ná k nie.",
        ),
      ]),
      tell("Nou jy. Watter klank hoor jy laaste? Is die klank voor dit kort of lank?"),
    ],
  },
];

// ---- woordorde
const wordOrder: WordLesson[] = [
  {
    kind: "word-order",
    band: "4-7",
    prompt: "Watter woordorde is reg: 'Vanaand kook Pa' of 'Vanaand Pa kook'?",
    when: asks("second"),
    steps: [
      tell(
        "In 'n gewone sin staan die werkwoord tweede. Net een ding pas voor dit.",
        "[Pa] [kook] vanaand vir ons.",
        "[Vanaand] [kook] Pa vir ons.",
      ),
      tryOut("Begin met 'Vanaand'. Watter een is reg?", [
        card(
          "Vanaand kook Pa vir ons.",
          true,
          "Een ding staan voor: vanaand. Dan kom die werkwoord, en dan eers Pa.",
        ),
        card(
          "Vanaand Pa kook vir ons.",
          false,
          "Hier staan twee dinge voor die werkwoord: vanaand en Pa. Net een pas daar.",
        ),
      ]),
      tryOut("En met 'het'? Watter een is reg?", [
        card(
          "Vanaand het Pa vir ons gekook.",
          true,
          "'Het' staan tweede. Die ander werkwoord, 'gekook', wag tot die einde.",
        ),
        card(
          "Vanaand het gekook Pa vir ons.",
          false,
          "'Het' staan reg. Maar 'gekook' moet heel aan die einde wag.",
        ),
        card("Vanaand Pa het vir ons gekook.", false, "Nou staan twee dinge voor 'het'."),
      ]),
      tell("Nou jy. Watter een ding staan eerste? Kom die werkwoord net daarna?"),
    ],
  },
  {
    kind: "word-order",
    band: "4-7",
    prompt: "Watter woordorde is reg: 'vandag met die trein' of 'met die trein vandag'?",
    when: asks("when-how-where"),
    steps: [
      tell(
        "Ná die werkwoord loop die sin gewoonlik in hierdie volgorde.",
        "1. Wanneer?",
        "2. Hoe?",
        "3. Waar?",
      ),
      tryOut("Watter sin loop so?", [
        card(
          "Sy ry vandag met die trein stad toe.",
          true,
          "Wanneer: vandag. Hoe: met die trein. Waar: stad toe.",
        ),
        card(
          "Sy ry stad toe met die trein vandag.",
          false,
          "Hier is die volgorde presies omgekeer: waar, hoe, wanneer.",
        ),
        card(
          "Vandag sy ry met die trein stad toe.",
          false,
          "Begin jy met 'vandag', dan moet die werkwoord net daarna kom: vandag ry sy.",
        ),
      ]),
      tell("Nou jy. Soek die werkwoord. Vra dan: wanneer, hoe, waar?"),
    ],
  },
  {
    kind: "make-question",
    band: "4-7",
    prompt: "Maak 'n vraagsin van: 'Pa kook kos.'",
    when: asks("question"),
    steps: [
      tell(
        "Soek eers die werkwoord. In 'n ja-of-nee-vraag spring dit heel voor.",
        "Pa [kook] kos.",
      ),
      tryOut("Watter een is 'n vraagsin?", [
        card(
          "Kook Pa kos?",
          true,
          "Die werkwoord staan voor, en die sin eindig met 'n vraagteken.",
        ),
        card(
          "Pa kook kos?",
          false,
          "Die woorde staan nog soos in 'n stelsin. Net die teken is nuut.",
        ),
        card("Kook Pa kos.", false, "Die volgorde is reg. Maar 'n vraag eindig met 'n vraagteken."),
      ]),
      tell(
        "Is daar 'n helper soos 'het' of 'sal'? Dan spring net die helper voor.",
        "Pa [sal] kos kook.",
        "[Sal] Pa kos kook?",
      ),
      tell(
        "Nou jy. Is daar 'n vraagwoord? Dit kom eerste, en dan die werkwoord. Anders kom die werkwoord eerste.",
      ),
    ],
  },
];

export const GRAMMAR_LESSONS_AF: WordLesson[] = mixed([
  ...comma,
  colon,
  semicolon,
  adverbKind,
  abstractNoun,
  ...helperVerb,
  ...told,
  ...pluralForm,
  ...smallForm,
  ...wordOrder,
]);
