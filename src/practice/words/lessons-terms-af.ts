/**
 * DRAFT Afrikaans lessons for the language terms of kinds-terms.ts, not yet read by a teacher or a
 * first-language reader.
 */
import { asks } from "./kinds-language";
import { card, mixed, tell, tryOut, type WordLesson } from "./lesson";
import { SEED_NOTES } from "./second-afr-terms-af";

const band = "4-7";

export const TERM_LESSONS_AF: WordLesson[] = mixed([
  {
    kind: "sound-pattern",
    band,
    when: asks("start"),
    prompt: "'Pieter plak pers papier.' Hoekom is dit lekker om te sê?",
    steps: [
      tell(
        "Sê die reël stadig. Luister net na die eerste klank van elke woord.",
        "[P]ieter [p]lak [p]ers [p]apier.",
      ),
      tryOut("In watter reël kom een eerste klank ook telkens terug?", [
        card(
          "Die see is 'n blou kombers.",
          false,
          "Dit is 'n prentjie in woorde. Watter eerste klank kom in die meeste woorde terug?",
        ),
        card(
          "Mamma maak môre mosbolletjies.",
          true,
          "M, m, m, m: jy hoor dieselfde eerste klank in elke woord.",
        ),
        card(
          "Die muis sit in die huis.",
          false,
          "'Muis' en 'huis' eindig dieselfde. Dit is rym. Luister hoe die woorde begin.",
        ),
      ]),
      tell(
        "Gebruik jou ore, nie jou oë nie. Die klank tel, nie die letter nie.",
        "[v]ier [f]ietse: dieselfde eerste klank",
        "[s]ewe [sj]okolades: verskillende eerste klanke",
      ),
      tell("Nou jy. Sê die woorde hardop. Hoeveel van hulle begin met dieselfde klank?"),
    ],
  },
  {
    kind: "sound-pattern",
    band,
    when: asks("vowel"),
    prompt: "'Kees eet twee pere.' Wat kom binne-in die woorde terug?",
    steps: [
      tell(
        "Moenie na die eerste klanke luister nie. Luister na die klinkerklank binne-in die woorde.",
        "K[ee]s [ee]t tw[ee] p[e]re: een klinkerklank",
      ),
      tryOut("Watter reël herhaal ook een klinkerklank?", [
        card(
          "Fien sien vier diere.",
          true,
          "Fien, sien, vier, diere: dieselfde ie-klank in al die woorde.",
        ),
        card(
          "Bennie bak brood.",
          false,
          "Hier kom die eerste klank terug. Dit is alliterasie. Luister binne-in die woorde.",
        ),
        card("Die hond sit buite.", false, "Ie, o, i, ui: die klinkerklank verander telkens."),
      ]),
      tell(
        "Gebruik jou ore, nie jou oë nie. Een klank kan verskillend gespel word.",
        "m[y], v[ei]lig: dieselfde klank",
      ),
      tell("Nou jy. Sê die woorde stadig. Kom een klinkerklank telkens terug?"),
    ],
  },
  {
    kind: "sound-pattern",
    band,
    when: asks("noise"),
    prompt: "'Die bye zoem.' Hoekom pas 'zoem' so goed by bye?",
    steps: [
      tell(
        "Sommige woorde boots 'n geluid na. Sê die woord, en jy hoor amper die ding self.",
        "bye [zoem]",
        "horlosies [tik]",
      ),
      tryOut("'n Klip val in die dam. Watter woord boots die geluid na?", [
        card("plons", true, "Sê dit stadig: pl-ons. Jy hoor amper die water."),
        card("hard", false, "Dit vertel van 'n geluid, maar dit klink nie self so nie."),
        card(
          "water",
          false,
          "Dit is die naam van 'n ding. Die woord klink nie soos die geluid nie.",
        ),
      ]),
      tell("Nou jy. Sê die woorde hardop. Klink 'n woord self soos die geluid?"),
    ],
  },
  {
    kind: "not-literal",
    band,
    prompt: "'Die tyd vlieg.' Het tyd vlerke?",
    steps: [
      tell(
        "Maak 'n prentjie van presies wat die woorde sê. Kan dit regtig so gebeur?",
        "die presiese woorde: 'n horlosie met vlerke",
      ),
      tryOut("Tyd het nie vlerke nie. Wat beteken die sin dan?", [
        card(
          "Die tyd gaan vinnig verby.",
          true,
          "Die woord 'vlieg' is net 'n prentjie van hoe dit voel. Dit is figuurlike taal.",
        ),
        card(
          "Die horlosie sweef in die lug.",
          false,
          "So vat jy die woorde presies soos hulle is. Dit is letterlik. Maak dit hier sin?",
        ),
      ]),
      tryOut("Een woord kan op albei maniere gebruik word. Waar is 'breek' net 'n prentjie?", [
        card(
          "Die slegte nuus het haar hart gebreek.",
          true,
          "Daar lê geen hart in stukke nie. Sy was baie hartseer: figuurlik.",
        ),
        card("Sy het 'n bord gebreek.", false, "Daar lê regte stukke op die vloer: letterlik."),
      ]),
      tell(
        "Nou jy. Dink aan die presiese woorde. Is dit regtig so (letterlik), of net 'n prentjie (figuurlik)?",
      ),
    ],
  },
  {
    kind: "picture-plan",
    band,
    when: asks("compare"),
    prompt: "Jy wil wys hoe 'n saadjie 'n blom word. Wat teken jy?",
    another: SEED_NOTES,
    steps: [
      tell(
        "Kyk hoe elke tekening lyk. Wat kan elkeen goed wys?",
        "Venn-diagram: twee sirkels wat oormekaar lê",
        "volgordekaart of vloeidiagram: blokke met pyltjies",
        "breinkaart: een onderwerp in die middel, met takke",
      ),
      tryOut("Saad, spruit, blare, blom. Wat is hier die belangrikste?", [
        card("wat eerste, dan en laaste kom", true, "Blokke met pyltjies pas dus: 'n volgorde."),
        card(
          "wat dieselfde is en wat anders is",
          false,
          "Jy vergelyk nie twee dinge nie. Dit is een plant wat verander.",
        ),
        card(
          "baie idees oor een onderwerp",
          false,
          "Sulke idees kan jy rondskuif. Kan jy die blom voor die saad sit?",
        ),
      ]),
      tell(
        "Nou jy. Moet dit wys wat dieselfde en anders is, 'n volgorde, of idees oor een onderwerp?",
      ),
    ],
  },
  {
    kind: "picture-plan",
    band,
    when: asks("ideas"),
    prompt: "Jy wil wys hoe 'n saadjie 'n blom word. Wat teken jy?",
    another: SEED_NOTES,
    steps: [
      tell(
        "Vra eers wat die tekening moet wys.",
        "dieselfde en anders → Venn-diagram",
        "eers, dan, laaste → volgordekaart of vloeidiagram",
        "baie idees oor een onderwerp → breinkaart",
      ),
      tryOut("Saad, spruit, blare, blom. Wat is hier die belangrikste?", [
        card("wat eerste, dan en laaste kom", true, "Blokke met pyltjies pas dus: 'n volgorde."),
        card(
          "wat dieselfde is en wat anders is",
          false,
          "Jy vergelyk nie twee dinge nie. Dit is een plant wat verander.",
        ),
        card(
          "baie idees oor een onderwerp",
          false,
          "Sulke idees kan jy rondskuif. Kan jy die blom voor die saad sit?",
        ),
      ]),
      tell(
        "Nou jy. Moet dit wys wat dieselfde en anders is, 'n volgorde, of idees oor een onderwerp?",
      ),
    ],
  },
  {
    kind: "picture-plan",
    band,
    when: asks("order"),
    prompt: "Jy wil wys waarin bye en miere dieselfde en anders is. Wat teken jy?",
    steps: [
      tell(
        "Kyk hoe elke tekening lyk. Wat kan elkeen goed wys?",
        "Venn-diagram: twee sirkels wat oormekaar lê",
        "volgordekaart of vloeidiagram: blokke met pyltjies",
        "breinkaart: een onderwerp in die middel, met takke",
      ),
      tryOut("Albei leef in groepe. Net bye maak heuning. Wat is hier die belangrikste?", [
        card(
          "wat dieselfde is en wat anders is",
          true,
          "Twee sirkels wat oormekaar lê, pas dus. Wat albei doen, kom in die middel.",
        ),
        card(
          "wat eerste, dan en laaste kom",
          false,
          "Niks gebeur hier ná mekaar nie. Twee diere staan langs mekaar.",
        ),
        card("baie idees oor een onderwerp", false, "Hier is twee onderwerpe: bye en miere."),
      ]),
      tell(
        "Nou jy. Moet dit wys wat dieselfde en anders is, 'n volgorde, of idees oor een onderwerp?",
      ),
    ],
  },
  {
    kind: "feeling-word",
    band,
    prompt: "'Sies! Die melk is suur.' Wat doen die woord 'sies' hier?",
    steps: [
      tell(
        "'n Tussenwerpsel is 'n kort uitroep wat 'n gevoel wys. Dit staan los van die sin.",
        "[Sies!] Die melk is suur.",
      ),
      tryOut("Watter woord kan jy alleen uitroep, net om 'n gevoel te wys?", [
        card("hoera", true, "Dit is net blydskap. Dit noem niks en beskryf niks nie."),
        card("melk", false, "Dit noem 'n ding. Dit is 'n selfstandige naamwoord."),
        card("suur", false, "Dit beskryf die melk. Dit is 'n byvoeglike naamwoord."),
      ]),
      tell(
        "In 'n sin kan jy die woord dikwels weghaal. Dan bly 'n volledige sin oor.",
        "[Hoera!] Ons gaan see toe.",
        "Ons gaan see toe.",
      ),
      tell("Nou jy. Soek 'n woord wat net 'n gevoel wys en niks noem of beskryf nie."),
    ],
  },
  {
    kind: "before-noun",
    band,
    when: asks("known"),
    prompt: "Jy vertel vir die eerste keer van 'n hond. Hoe sê jy dit?",
    steps: [
      tell(
        "'n Lidwoord is 'n klein woordjie voor 'n selfstandige naamwoord.",
        "onbepaald: dit kan enige een wees",
        "bepaald: ons weet watter een",
      ),
      tryOut("Niemand weet nog van watter hond jy praat nie. Watter sin pas?", [
        card(
          "Ek het 'n hond gesien.",
          true,
          "Dit kan enige hond wees. Hierdie lidwoord is dus onbepaald.",
        ),
        card(
          "Ek het hond gesien.",
          false,
          "Hier kort 'n woordjie voor 'hond'. Daardie woordjie is die lidwoord.",
        ),
        card("Ek het mooi hond gesien.", false, "'Mooi' beskryf die hond. Die lidwoord kort nog."),
      ]),
      tell("Nou jy. Soek 'n lidwoord. Kan dit enige een wees, of weet ons watter een?"),
    ],
  },
  {
    kind: "before-noun",
    band,
    when: asks("any"),
    prompt: "Almal weet reeds van watter hond jy praat. Hoe sê jy dit?",
    steps: [
      tell(
        "'n Lidwoord is 'n klein woordjie voor 'n selfstandige naamwoord.",
        "bepaald: ons weet watter een",
        "onbepaald: dit kan enige een wees",
      ),
      tryOut("Jy praat van julle eie hond. Watter sin pas?", [
        card(
          "Ek gaan die hond borsel.",
          true,
          "Almal weet watter hond. Hierdie lidwoord is dus bepaald.",
        ),
        card(
          "Ek gaan hond borsel.",
          false,
          "Hier kort 'n woordjie voor 'hond'. Daardie woordjie is die lidwoord.",
        ),
      ]),
      tell("Nou jy. Watter woordjie gebruik jy as dit enige een kan wees?"),
    ],
  },
  {
    kind: "number-word",
    band,
    prompt: "'Agt busse' en 'die agtste bus'. Wat is die verskil?",
    steps: [
      tell(
        "Telwoorde gaan oor getalle. Kyk na hierdie twee soorte.",
        "hooftelwoord: hoeveel is daar?",
        "rangtelwoord: watter plek in die ry?",
      ),
      tryOut("Waar sê die woord watter plek in die ry?", [
        card(
          "die agtste bus",
          true,
          "Dit is net een bus: die een ná die sewende een. 'Agtste' is 'n rangtelwoord.",
        ),
        card("agt busse", false, "Dit sê hoeveel busse daar is. 'Agt' is 'n hooftelwoord."),
        card("groot busse", false, "'Groot' sê niks van 'n getal nie. Dit beskryf die busse."),
      ]),
      tell("Nou jy. Sê die woord hoeveel, of sê dit watter plek in die ry?"),
    ],
  },
]);
