/**
 * More Afrikaans language lessons for Huistaal and Eerste Addisionele Taal (DRAFT, 2 January 2027,
 * UEI6, FD-0129): see kinds-afr-more.ts. Not yet read by a teacher or a first-language reader.
 */
import { asksAfr } from "./kinds-afr";
import { card, inOrder, tell, tryOut, type Card, type WordLesson, type WordStep } from "./lesson";

const young = { band: "1-3" } as const;
const older = { band: "4-7" } as const;
/** Something to try, with more than one line still in sight. */
const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

const YOUNG: WordLesson[] = [
  {
    ...young,
    kind: "word-count",
    prompt: "Hoeveel woorde? My pa eet 'n ryp peer.",
    when: asksAfr("word-count", "count"),
    steps: [
      tell(
        "Ek sê die sin stadig. Ek lig 'n vinger vir elke woord.",
        "[My] [pa] [eet] ['n] [ryp] [peer]",
      ),
      tryOut("Hoeveel vingers is op?", [
        card("6", true, "My, pa, eet, 'n, ryp, peer. Ook 'n is 'n woord."),
        card("5", false, "Het jy die woordjie 'n vergeet? Dit is klein, maar dit tel."),
      ]),
      tell("Nou jy. Sê jou sin stadig. Lig 'n vinger vir elke woord."),
    ],
    another: [
      see(
        ["Ma was haar twee hande."],
        "Nog 'n manier: kyk na die oop plekke. Watter stuk is een woord?",
        [
          card("twee hande", false, "Daar is 'n oop plek tussen twee en hande."),
          card("hande", true, "Geen oop plek nie. Hande is een woord, al klap jy twee keer."),
        ],
      ),
      tell("Nou jy. Trek 'n kring om elke woord. Tel die kringe."),
    ],
  },
  {
    ...young,
    kind: "gap-build",
    prompt: "Bou die woord: Die kat drink ___.",
    when: asksAfr("gap-build", "gap"),
    steps: [
      tell(
        "Ek lees eers die sin. Watter woord pas? Ek dink: melk.",
        "Die kat drink ___.",
        "stukke: lk, a, m, e",
      ),
      inOrder("Ek sê melk stadig. Tik op die stukke wat jy hoor.", [
        card("m", true, "Melk begin met m."),
        card("e", true, "Ná die m hoor ek e.", "Dit is die middel. Wat hoor jy heel eerste?"),
        card("lk", true, "Melk eindig met lk. Die a bly oor.", "Dit is die einde. Begin voor."),
      ]),
      tell("Nou jy. Watter woord pas in die sin? Sê dit stadig. Watter stukke hoor jy?"),
    ],
    another: [
      see(
        ["Ons slaap in 'n ___.", "stukke: nt, t, e, oo"],
        "Nog 'n manier: kyk eers na die stukke. Watter een kan voor staan?",
        [
          card("t", true, "Tas, tak, tafel. Probeer t, dan e, dan nt: tent."),
          card("nt", false, "Geen woord begin met nt nie. Dit kom agter."),
        ],
      ),
      tell("Nou jy. Watter stukke kan voor staan? Probeer hulle. Pas jou woord in die sin?"),
    ],
  },
  {
    ...young,
    kind: "belongs",
    prompt: "Dit is Pa se hoed. Die hoed is ___.",
    when: asksAfr("belongs", "long"),
    steps: [
      tell(
        "Agter sy staan 'n ding. Syne staan alleen.",
        "Dit is [sy] hoed.",
        "Die hoed is [syne].",
      ),
      see(["Die bal is ___."], "Dit is Pa se bal. Watter een pas?", [
        card("syne", true, "Niks kom agter syne nie. Dit staan alleen."),
        card("sy", false, "Sy wil nog 'n ding hê: sy bal."),
      ]),
      tell(
        "Party woorde kry 'n klein stertjie: s'n.",
        "Dit is [julle] bal.",
        "Die bal is [julle s'n].",
      ),
      tell("Nou jy. Aan wie behoort dit? Kom daar nog 'n ding agter jou woord?"),
    ],
    another: [
      tryOut("Nog 'n manier: sit 'hoed' agter die woord. Waar pas 'hoed' nie?", [
        card("julle hoed", false, "Dit pas. Ná julle kan 'n ding kom."),
        card("julle s'n hoed", true, "Te veel! Julle s'n staan alleen."),
      ]),
      tell("Nou jy. Van wie praat jy? Sit die ding agter elke woord. Watter een staan alleen?"),
    ],
  },
  {
    ...young,
    kind: "abc",
    prompt: "Wat kom eerste in die ABC: jas of hemp?",
    when: asksAfr("abc", "young-order"),
    steps: [
      tell(
        "Ek soek die eerste letter van elke woord in die ry.",
        "a b c d e f g h i j k l m",
        "n o p q r s t u v w x y z",
      ),
      see(["a b c d e f g h i j k l m"], "Wat kom eerste: jas of hemp?", [
        card("hemp", true, "Die h staan voor die j in die ry."),
        card("jas", false, "Soek die j en die h in die ry."),
      ]),
      see(
        ["h[u]t", "h[e]k"],
        "Hut en hek begin eenders. Kyk na die volgende letter. Wat kom eerste?",
        [
          card("hut", false, "Die u staan ver agter die e."),
          card("hek", true, "Die e kom voor die u."),
        ],
      ),
      tell(
        "Nou jy. Soek die letters in die ry. Is hulle eenders? Kyk na die volgende letter.",
        "a b c d e f g h i j k l m",
        "n o p q r s t u v w x y z",
      ),
    ],
    another: [
      tryOut("Nog 'n manier: sing die ABC. Klap by r en by l. Waar klap jy eerste?", [
        card("by die r van reën", false, "Sing weer van voor af. Jy kom eers by l."),
        card("by die l van lag", true, "Lag kom dus voor reën."),
      ]),
      tell("Nou jy. Sing en klap by jou letters. Is hulle eenders? Vat die volgende letter."),
    ],
  },
  {
    ...young,
    kind: "speech-marks",
    prompt: "Anna sê ek is klaar. Waar kom die aanhalingstekens?",
    when: asksAfr("speech-marks", "around"),
    steps: [
      tell("Aanhalingstekens staan om die woorde wat iemand sê.", 'Lebo roep: ["]Wag vir my!["]'),
      see(['Anna sê: "Ek is klaar.'], "Wat kort hierdie sin?", [
        card("niks", false, "Die tekens gaan oop. Waar gaan hulle weer toe?"),
        card("tekens aan die einde", true, "Daar hou Anna se woorde op. Die tekens gaan toe."),
      ]),
      see(['"Kom jy saam?" vra Ma.'], "Ma vra iets. Waar staan die vraagteken?", [
        card("by Ma se woorde", true, "Dit is haar vraag. Dit staan binne die tekens."),
        card("heel agter", false, "Daar staan net wie dit vra."),
      ]),
      tell("Nou jy. Wat sê iemand hardop? Gaan die tekens daar oop en toe?"),
    ],
    another: [
      see(["Ouma roep: Kom eet!"], "Nog 'n manier: teken 'n spraakborrel. Wat skryf jy binne-in?", [
        card("Ouma roep", false, "Dit sê wie praat. Ouma sê dit nie self nie."),
        card("Kom eet!", true, "Dit kom uit haar mond, met die uitroepteken by."),
      ]),
      tell("Nou jy. Teken die spraakborrel by jou sin. Die tekens staan om dieselfde woorde."),
    ],
  },
  {
    ...young,
    kind: "joining",
    prompt: "Ek bly in die bed, ___ ek is siek.",
    when: asksAfr("joining", "young"),
    steps: [
      tell(
        "Klein woorde verbind twee dele. Elkeen doen sy eie werk.",
        "en: nog iets by",
        "of: kies een",
      ),
      see(
        ["maar: dit loop anders", "want: hier kom die rede", "Ek bly in die bed, ___ ek is siek."],
        "Hier is nog twee. Wat doen die tweede deel?",
        [
          card("Dit gee die rede.", true, "Hoekom bly ek in die bed? Hier pas want."),
          card("Dit laat my kies.", false, "Daar is niks om te kies nie."),
        ],
      ),
      see(["Die mango lyk lekker, ___ dit is suur."], "Wat doen die tweede deel hier?", [
        card("Dit gee die rede.", false, "Lyk dit lekker omdat dit suur is? Nee."),
        card("Dit loop anders.", true, "Ek het gedink dit is soet. Hier pas maar."),
      ]),
      tell("Nou jy. Kom daar iets by, kies jy, hoor jy 'n rede, of loop dit anders?"),
    ],
    another: [
      see(
        ["hande saam: en | twee hande uit: of", "stop-hand: maar | wys terug: want"],
        "Nog 'n manier: gebruik jou hande. 'Sy wil slaap, ___ die hond blaf.'",
        [
          card("hande saam", false, "Die hond help haar nie slaap nie."),
          card("stop-hand", true, "Die hond keer haar. Dit loop anders."),
        ],
      ),
      tell("Nou jy. Lees jou sin. Watter hand-teken pas by die gaping?"),
    ],
  },
];

const WORDS: WordLesson[] = [
  {
    ...older,
    kind: "sound-twins",
    prompt: "'Ek was siek.' 'Ek was my hande.' Wat is 'was'?",
    when: asksAfr("sound-twins", "name"),
    steps: [
      tell(
        "So 'n woord se naam bestaan uit dele. Kyk wat hulle beteken.",
        "homo-: dieselfde",
        "-foon: net die klank",
        "-niem: die hele naam, klank en spelling",
      ),
      see(["Ek was siek.", "Ek was my hande."], "Wat is dieselfde by hierdie twee?", [
        card(
          "hoe die woord lyk en klink",
          true,
          "Dieselfde naam, maar die betekenisse het niks met mekaar te doen nie.",
        ),
        card("wat die woord beteken", false, "Siek wees en skoonmaak is nie dieselfde nie."),
      ]),
      tell(
        "Hier is nog naamdele.",
        "poli-: baie",
        "-semie: betekenis",
        "sin-: saam (twee woorde)",
        "ant-: teen (twee woorde)",
      ),
      see(["my mond", "die mond van die rivier"], "En hierdie twee? Is die betekenisse familie?", [
        card("Nee", false, "Dink aan die vorm. Wat is altwee?"),
        card("Ja", true, "Albei is 'n opening. Een woord het nou meer as een betekenis."),
      ]),
      tell(
        "Nou jy. Is net die klank dieselfde, of ook die spelling? Is die betekenisse familie? Watter naamdele pas?",
        "homo-: dieselfde",
        "-foon: net die klank",
        "-niem: die hele naam, klank en spelling",
        "poli-: baie | -semie: betekenis",
      ),
    ],
    another: [
      tell(
        "'n Ander manier: dink aan 'n woordeboek.",
        "familie: een inskrywing, met 1, 2 en 3",
        "vreemdes: elkeen kry 'n eie inskrywing",
      ),
      see(["die tand in my mond", "die tande van 'n kam"], "Hoeveel inskrywings kry 'tand'?", [
        card("een", true, "Albei is punte in 'n ry. Hulle is familie."),
        card("twee", false, "Kyk na die vorm van altwee. Lyk hulle nie na mekaar nie?"),
      ]),
      tell(
        "Nou jy. Skryf jou woord se inskrywing. Watter keuse vertel wat jy sien?",
        "homo-: dieselfde",
        "-foon: net die klank",
        "-niem: die hele naam, klank en spelling",
        "poli-: baie | -semie: betekenis",
      ),
    ],
  },
  {
    ...older,
    kind: "sound-twins",
    prompt: "Watter paar is homofone: 'graad en graat' of 'graad en draad'?",
    when: asksAfr("sound-twins", "pair"),
    steps: [
      tell(
        "Homofone klink eenders. Die spelling en die betekenis verskil.",
        "steil: die bult is steil",
        "styl: sy dans in haar eie styl",
      ),
      tryOut("Watter paar klink heeltemal eenders?", [
        card("graad en graat", true, "Aan die einde klink d soos t. 'n Graat is 'n visbeentjie."),
        card("graad en draad", false, "Hulle rym net. Die eerste klank verskil."),
      ]),
      see(["'n grys muis", "die rekenaar se muis"], "Is die twee muise homofone?", [
        card("ja, die klank is eenders", false, "Dit is waar, maar kyk ook na die spelling."),
        card("nee, die spelling is ook eenders", true, "Homofone se spelling moet verskil."),
      ]),
      tell("Nou jy. Sê die woorde hardop. Wat hoor jy? Kyk dan na die spelling en betekenis."),
    ],
    another: [
      tryOut(
        "'n Ander manier: jy lees 'styl' voor. 'n Maat skryf dit. Wat kan jou maat ook skryf?",
        [
          card("stil", false, "Die klank in die middel is korter. Jou maat sou dit hoor."),
          card("steil", true, "Jou maat hoor geen verskil nie. Net 'n sin sal help."),
        ],
      ),
      tell("Nou jy. Lees vir 'n maat voor. Watter ander woord kan jou maat neerskryf?"),
    ],
  },
  {
    ...older,
    kind: "clash-pair",
    prompt: "Hoekom klink ''n openbare geheim' vreemd?",
    when: asksAfr("clash-pair", "clash"),
    steps: [
      tell(
        "'Dit is 'n openbare geheim.' Kyk wat elke woord beteken.",
        "openbaar: almal weet dit",
        "geheim: amper niemand weet dit",
      ),
      tryOut("Wat doen die twee woorde met mekaar?", [
        card(
          "Hulle stry.",
          true,
          "Almal weet dit, maar niemand praat daaroor nie. Dis 'n oksimoron.",
        ),
        card("Hulle sê dieselfde.", false, "'Almal' en 'amper niemand' is nie dieselfde nie."),
      ]),
      tryOut("Watter een is ook 'n oksimoron?", [
        card("'n ronde bal", false, "'n Bal is rond. Niks stry hier nie."),
        card("'n ronde vierkant", true, "'n Vierkant het hoeke. Die woorde stry."),
      ]),
      tell(
        "Nou jy. Wat beteken elke woord alleen? Stry hulle, of pas hulle bymekaar? Soms sit altwee in een woord.",
      ),
    ],
    another: [
      see(
        ["koud ─────────── warm"],
        "'n Ander manier: sit 'warm sneeu' op die lyn. Waar staan die woorde?",
        [
          card("op een plek", false, "Is regte sneeu warm?"),
          card("aan twee punte", true, "Sneeu trek links en warm trek regs. Dit is 'n oksimoron."),
        ],
      ),
      tell("Nou jy. Teken so 'n lyn vir jou woorde. Watter woord trek na watter kant?"),
    ],
  },
  {
    ...older,
    kind: "stem-word",
    prompt: "Wat is die stamwoord van 'onleesbaar'?",
    when: asksAfr("stem-word", "peel"),
    steps: [
      tell(
        "Haal die stukke af wat voor en agter vasgeplak is.",
        "on | seker | heid",
        "Die stam (basisvorm) is 'seker'.",
      ),
      see(["onleesbaar"], "Wat bly oor as alles afgehaal is?", [
        card("leesbaar", false, "Agteraan sit nog 'n stukkie vas."),
        card("lees", true, "On- en -baar is af. 'Lees' kan alleen staan."),
        card("baar", false, "Dit is die plakstukkie, nie die woord self nie."),
      ]),
      tell(
        "Haal stukke af solank die woord nog by die betekenis pas.",
        "Soms verander die spelling:",
        "loper → loop",
        "visser → vis",
      ),
      tell("Nou jy. Watter stukke is vasgeplak? Kyk weer: kan daar nog een af?"),
    ],
    another: [
      inOrder("'n Ander manier: bou die woord op. Tik van kort na lank.", [
        card("gesond", true, "Dit is die stam. Alles begin hier."),
        card(
          "ongesond",
          true,
          "On- kom voor by.",
          "Vooraan is al iets bygevoeg. Soek 'n korter een.",
        ),
        card("ongesondheid", true, "Laaste kom -heid by.", "Dit is klaar gebou. Soek die begin."),
      ]),
      tell("Nou jy. Bou jou woord so op. Met watter kort woord begin jy?"),
    ],
  },
  {
    ...older,
    kind: "hyphen",
    prompt: "Kry 'radio + omroeper' 'n koppelteken?",
    when: asksAfr("hyphen", "when"),
    steps: [
      tell("Die meeste saamgestelde woorde is net een woord.", "bad + kamer → badkamer"),
      see(["radio + omroeper", "bad + kamer"], "Waar staan twee klinkers teen mekaar?", [
        card("radio + omroeper", true, "Saam lyk o en o soos een klank. Skryf dus radio-omroeper."),
        card("bad + kamer", false, "Daar staan d en k. Hulle maak geen nuwe klank nie."),
      ]),
      tell(
        "Windrigting + pleknaam kry meestal 'n koppelteken. Dan kry albei dele 'n hoofletter.",
        "Oos + Europa → Oos-Europa",
        "Oos-Europa → Oos-Europese",
        "Weskus is een woord: 'n kus is nie self 'n pleknaam nie",
      ),
      tell(
        "Nou jy. Watter dele sien jy? Bots daar klinkers? Staan 'n windrigting voor 'n pleknaam, soos Europa of die Kaap?",
      ),
    ],
    another: [
      tryOut("'n Ander manier: soek 'n windrigting. Watter pleknaam het een?", [
        card(
          "Kaapstad",
          false,
          "'Kaap' is 'n pleknaam, nie 'n windrigting nie. Kaapstad is een woord.",
        ),
        card("Oos-Londen", true, "'Oos' is 'n windrigting. Hierdie pleknaam kry 'n koppelteken."),
      ]),
      tell(
        "Nou jy. Staan 'n windrigting voor 'n pleknaam? So nie, skryf die dele aanmekaar. Kan jy dit maklik lees?",
      ),
    ],
  },
  {
    ...older,
    kind: "split-word",
    prompt: "Die reël is vol. Waar breek jy 'koning' af?",
    when: asksAfr("split-word", "line-end"),
    steps: [
      tell("Breek 'n woord net tussen lettergrepe.", "tuinhek: tuin-hek", "bakker: bak-ker"),
      see(["koning"], "Die reël is vol. Waar breek jy 'koning' af?", [
        card("kon-ing", false, "'Kon' het 'n kort o. In 'koning' is die o lank."),
        card("ko-ning", true, "Een medeklinker in die middel gaan saam met die volgende stukkie."),
      ]),
      tell("Nou jy. Is dit uit twee woorde gebou? Sê dan elke stukkie alleen."),
    ],
    another: [
      tryOut(
        "'n Ander manier: lees net die stuk voor die strepie. Watter een klink al soos 'water'?",
        [
          card("wa-", true, "Jy hoor die lang a. Dan volg -ter."),
          card("wat-", false, "Nou lees jy 'wat', met 'n kort a."),
        ],
      ),
      tell("Nou jy. Lees stukkie vir stukkie. Klink elke stukkie soos in jou woord?"),
    ],
  },
  {
    ...older,
    kind: "strong-form",
    prompt: "Wat beteken 'grasgroen'?",
    when: asksAfr("strong-form", "picture"),
    steps: [
      tell(
        "Soms maak 'n prent 'n woord sterker.",
        "kurk + droog → kurkdroog",
        "Die grond is kurkdroog: baie, baie droog.",
      ),
      tryOut("Wat beteken 'grasgroen' dan?", [
        card("effens groen", false, "Dink aan nat gras in die son. Is dit effens groen?"),
        card("baie, baie groen", true, "So groen soos gras. Dit is 'n intensiewe vorm."),
      ]),
      tryOut("Watter woord is ook 'n intensiewe vorm?", [
        card("stokoud", true, "'Stok' maak 'oud' sterker."),
        card("ouer", false, "'Ouer' vergelyk net twee mense."),
      ]),
      tell(
        "Nou jy. Kyk na die eerste deel. Maak dit die woord sterker, of word daar net vergelyk?",
      ),
    ],
    another: [
      see(
        ["4. ___", "3. baie droog", "2. droog", "1. effens droog"],
        "'n Ander manier: klim 'n leer. Waar staan 'kurkdroog'?",
        [
          card("op trap 4", true, "Dit is die sterkste. Droër as dit kry jy nie."),
          card("onder 'droog'", false, "Daar is dit nog 'n bietjie nat."),
        ],
      ),
      tell(
        "Nou jy. Teken 'n leer. Wat staan heel bo?",
        "-er en -ste vergelyk. Sit hulle langs die leer.",
      ),
    ],
  },
  {
    ...older,
    kind: "reflex",
    prompt: "Ek trek ___ warm aan.",
    when: asksAfr("reflex", "back"),
    steps: [
      tell("Partykeer doen jy iets aan jouself.", "Jy droog [jou] af.", "Julle trek [julle] aan."),
      see(["Ons trek ons aan."], "Wie kry die klere aan?", [
        card("iemand anders", false, "Dan sou daar 'n ander naam staan."),
        card("ons self", true, "Doener en kryer is dieselfde. Die tweede 'ons' is refleksief."),
      ]),
      see(["Ek trek ___ warm aan."], "Ek is die doener én die kryer. Watter woord pas?", [
        card("my", true, "Ek doen dit, en ek kry dit ook. Dan sê ons 'my'."),
        card("ek", false, "'Ek' is die doener. Die kryer het 'n ander vorm."),
      ]),
      tell("Nou jy. Wie doen dit? Wie kry dit? Is dit dieselfde mens?"),
    ],
    another: [
      see(
        ["A: Jy was jou.", "B: Jy was die hond."],
        "'n Ander manier: teken 'n pyl van die doener af. Waar draai dit terug?",
        [
          card("by B", false, "Daar loop die pyl na die hond toe."),
          card("by A", true, "Die pyl begin en eindig by jou. Dit is refleksief."),
        ],
      ),
      tell("Nou jy. Teken die pyl. Draai dit terug? Watter woord staan by die punt?"),
    ],
  },
];

const FORMS: WordLesson[] = [
  {
    ...older,
    kind: "adj-form",
    prompt: "Die muur is laag. Dit is 'n ___ muur.",
    when: asksAfr("adj-form", "two-forms"),
    steps: [
      tell(
        "Baie woorde lyk anders wanneer hulle voor 'n ding staan.",
        "Die tee is koud. → die koue tee",
        "Die tas is lig. → die ligte tas",
      ),
      see(["Die muur is laag.", "Dit is 'n ___ muur."], "Watter vorm pas voor 'muur'?", [
        card("lae", true, "Die g val weg. Elke woord verander op sy eie manier."),
        card("laag", false, "So lyk dit ná 'is'. Hier staan dit voor 'n ding."),
      ]),
      see(["Die pad is ___."], "En hier, ná 'is'?", [
        card("breë", false, "So lyk dit voor 'n ding: 'n breë pad."),
        card("breed", true, "Ná 'is' en 'voel' kom die kort vorm."),
      ]),
      tell("Nou jy. Staan jou woord voor 'n ding, of ná 'is' of 'voel'? Watter vorm hoort daar?"),
    ],
    another: [
      see(["Die tee is koud."], "'n Ander manier: bou die sin om. Begin met 'Ek drink'.", [
        card("Ek drink die koud tee.", false, "Nou staan die woord voor 'tee'. Dit moet verander."),
        card("Ek drink die koue tee.", true, "Die woord het geskuif, en toe het dit verander."),
      ]),
      tell("Nou jy. Sê dit eers met 'is'. Skuif die woord dan voor die ding. Wat verander?"),
    ],
  },
  {
    ...older,
    kind: "adj-form",
    prompt: "Die hond blaf. Dit is 'n ___ hond.",
    when: asksAfr("adj-form", "from-verb"),
    steps: [
      tell(
        "'n Werkwoord kan ook 'n ding beskryf.",
        "die slapende kat: sy slaap nou",
        "die gewaste hemp: dit is klaar gewas",
      ),
      see(["Die hond blaf nou. Dit is 'n ___ hond."], "Watter vorm pas?", [
        card("blaffende", true, "Hy is nog besig. Dan eindig dit meestal op -ende."),
        card("geblaf", false, "'Geblaf' hoort by 'het': hy het geblaf."),
      ]),
      see(["Iemand het die appel geskil: 'n ___ appel."], "Watter vorm pas hier?", [
        card("geskil", false, "So lyk dit ná 'is' of 'het'. Hier kom 'n ding agterna."),
        card("geskilde", true, "Dit is klaar gedoen: ge- voor, en meestal -de of -te agter."),
      ]),
      tell("Nou jy. Is die ding nou besig, of is iets klaar daarmee gedoen? Hoe eindig die vorm?"),
    ],
    another: [
      see(["die kind wat lag"], "'n Ander manier: begin met 'wat'. Hoe sê jy dit korter?", [
        card("die gelagte kind", false, "'Gelagte' sê ons nie. En die kind lag nou nog."),
        card("die laggende kind", true, "'Wat lag' is nou besig. Een woord sê dit."),
      ]),
      tell(
        "Nou jy. Sê dit eers met 'wat'. Watter vorm sê dieselfde?",
        "... wat nou iets doen",
        "... waarmee iets klaar gedoen is",
      ),
    ],
  },
  {
    ...older,
    kind: "passive",
    prompt: "'Die muur word deur Anna geverf.' Wie hou die kwas vas?",
    when: asksAfr("passive", "doer"),
    steps: [
      tell(
        "'n Sin kan by die doener begin, of by die ding.",
        "Anna verf die muur.",
        "Die muur word deur Anna geverf.",
      ),
      see(["Die muur word deur Anna geverf."], "Wie hou die kwas vas?", [
        card("die muur", false, "Dit staan voor, maar dit doen niks. Dit kry net verf."),
        card("Anna", true, "Kyk waar sy staan: ná 'deur'."),
      ]),
      tell(
        "Nou jy. Wie doen die werk? Wie of wat kry dit? Waar staan elkeen in die sin?",
        "bedrywend: die doener staan voor",
        "lydend: die een wat dit kry, staan voor",
      ),
    ],
    another: [
      see(
        ["1. Neo skop die bal.", "2. Die bal word deur Neo geskop."],
        "'n Ander manier: teken 'n pyl van die doener af. Hoe lyk die pyl by sin 2?",
        [
          card("Neo → bal", true, "Die woorde het geskuif. Neo se voet skop nog."),
          card("bal → Neo", false, "Skop die bal vir Neo? Kyk na 'deur'."),
        ],
      ),
      tell("Nou jy. Teken die pyl by jou sin. Begin die sin by die doener of by die ding?"),
    ],
  },
  {
    ...older,
    kind: "word-order",
    prompt: "Ons wag omdat ... Die bus is laat. Hoe lyk die res?",
    when: asksAfr("word-order", "join"),
    steps: [
      tell(
        "Ná 'en', 'maar' en 'want' bly die volgorde soos dit was.",
        "Die bel lui en ons staan op.",
        "Ek roep, maar niemand hoor my nie.",
      ),
      see(["Die bus is laat.", "Ons wag omdat ..."], "Ná 'omdat' skuif die werkwoord. Waarheen?", [
        card("omdat die bus is laat", false, "So staan dit in die los sin. Niks het geskuif nie."),
        card("omdat die bus laat is", true, "'Is' gaan heel agter staan."),
      ]),
      tell("Nou jy. Watter voegwoord sien jy? Wat maak dit met die werkwoord?"),
    ],
    another: [
      inOrder(
        "'n Ander manier: lê papiertjies neer. 'Sy lag omdat ...' Tik in volgorde op die res.",
        [
          card("Pa", true, "Eers die een oor wie dit gaan."),
          card("gister", true, "Dan kom die tyd.", "Oor wie gaan dit? Begin daar."),
          card("gedans", true, "Dan wat hy gedoen het.", "Nog nie. Wie? En wanneer?"),
          card(
            "het",
            true,
            "Ná 'omdat' bly 'het' vir laaste.",
            "'Omdat' stuur hierdie een agtertoe.",
          ),
        ],
      ),
      tell(
        "Nou jy. Lê jou sin met papiertjies. Watter voegwoord lê jy neer?",
        "en, maar, want: niks skuif nie",
        "omdat: die werkwoord gaan agter",
      ),
    ],
  },
  {
    ...older,
    kind: "word-job",
    prompt: "'Die klok lui hard.' Wat doen die woord 'hard'?",
    when: asksAfr("word-job", "job"),
    steps: [
      tell(
        "Een woord kan twee soorte werk doen. Die name help jou.",
        "by + woord: hoort meestal by die aksie",
        "byvoeglik: hoort by 'n ding, dus by 'n naamwoord",
      ),
      see(["Die klok lui hard."], "Waarvan vertel 'hard' hier?", [
        card("van die lui", true, "Dit sê hoe die klok lui. Dit vertel van die aksie."),
        card("van die klok self", false, "Voel die klok hard? Daaroor gaan die sin nie."),
      ]),
      see(["Die brood is hard."], "En hier?", [
        card("van 'n aksie", false, "Niemand doen hier iets nie."),
        card("van die brood", true, "Dit sê hoe die ding is."),
      ]),
      tell(
        "Nou jy. Vertel jou woord van 'n aksie of van 'n ding? Watter vraag beantwoord dit?",
        "hoe: wyse",
        "wanneer: tyd",
        "waar: plek",
      ),
    ],
    another: [
      see(
        ["Die ou hond blaf hard."],
        "'n Ander manier: teken 'n pyl van 'hard' af. Waar land dit?",
        [
          card("by 'hond'", false, "By 'hond' land die pyl van 'ou'."),
          card("by 'blaf'", true, "Dit land by die aksie."),
        ],
      ),
      tell("Nou jy. Teken die pyl van jou woord af. Land dit by 'n ding of by 'n aksie?"),
    ],
  },
];

export const AFR_MORE_LESSONS: WordLesson[] = [...YOUNG, ...WORDS, ...FORMS];
