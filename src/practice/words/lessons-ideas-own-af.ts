/**
 * KONSEP-lesse in Afrikaans, 2 Januarie 2027: dieselfde denke as lessons-ideas-own-en.ts, in eie
 * Afrikaans geskryf. 'n Eerstetaalleser en 'n onderwyser moet elkeen nog nagaan.
 */
import { ownLesson } from "./kinds-sub";
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const OWN_IDEAS_AF: WordLesson[] = [
  {
    kind: "idea-classify",
    band: "4-7",
    when: ownLesson("feature and group"),
    prompt: "Insekte, spinnekoppe, slakke: watter kenmerk hoort by watter groep?",
    steps: [
      tell(
        "'n Groepnaam is moeilik om voor jou te sien. Een dier uit die groep is maklik.",
        "insekte → dink aan 'n mier",
        "spinnekoppe → dink aan 'n reënspinnekop",
        "slakke → dink aan 'n tuinslak",
      ),
      tryOut("Watter groep het agt pote?", [
        card("die spinnekoppe", true, "Ja. Jy kan hulle aan die reënspinnekop tel."),
        card("die insekte", false, "Dink aan die mier. Hoeveel pote het hy?"),
      ]),
      tryOut("'Dit kruip.' Weet jy nou watter groep dit is?", [
        card(
          "nee, al drie kruip",
          true,
          "Ja. 'n Goeie kenmerk pas by een groep, nie by almal nie.",
        ),
        card("ja, die insekte", false, "Kyk na die slak en die spinnekop. Hoe beweeg hulle?"),
      ]),
      tell("Nou jy. Dink aan een dier uit elke groep. Wat sou jy sien en voel?"),
    ],
    another: [
      tell("Nog 'n manier: 'n dier se buitekant het 'n werk. Vra waarvoor dit goed is."),
      tryOut("'n Kewer het 'n harde, toe dop. Hoe help dit in die warm son?", [
        card("dit hou water binne", true, "Ja. Daarom kan 'n kewer leef waar dit droog is."),
        card("dit laat water uit", false, "Dan droog die kewer uit. Is die dop oop of toe?"),
      ]),
      tryOut("'n Slak se lyf is sag en nat. Wanneer kom hy uit?", [
        card("ná die reën", true, "Ja. In die droë hitte sou hy sy water verloor."),
        card("in die middaghitte", false, "Wat sou die son aan 'n sagte, nat lyf doen?"),
      ]),
      tell("Nou jy. Wie leef nat, wie leef droog, wie moet warm bly? Watter buitekant help?"),
    ],
  },
  {
    kind: "idea-acid-base",
    band: "4-7",
    when: ownLesson("one sign hides another"),
    prompt: "'Hierdie seep ruik na rose, dus is dit nie 'n basis nie.' Is dit 'n goeie rede?",
    steps: [
      tell(
        "Seep is 'n basis. In die fabriek sit iemand die geur van rose by.",
        "Vra: wat is bygesit?",
        "Vra: wat is uitgehaal?",
      ),
      tryOut("Wat is nou in die koekie seep?", [
        card("seep en geur", true, "Ja. Niks is uitgehaal nie, dus is dit steeds 'n basis."),
        card("net geur", false, "Was jou hande daarmee. Werk dit nog soos seep?"),
      ]),
      tryOut("Wat sê die reuk van rose vir jou?", [
        card("net dat daar geur in is", true, "Ja. Dit sê niks oor die res nie."),
        card("alles wat daarin is", false, "Maak jou oë toe en ruik. Weet jy dan dat dit seep is?"),
      ]),
      tell("Nou jou vraag. Wat verbind die woord 'dus'? Volg die een regtig uit die ander?"),
    ],
    another: [
      tell("Nog 'n manier: maak in jou kop 'n sterk koppie swart tee. Dit is bitter."),
      tryOut("Jy roer vier lepels suiker in. Waar is die bitter goed nou?", [
        card(
          "steeds in die koppie",
          true,
          "Ja. Die suiker bedek die smaak. Dit haal niks uit nie.",
        ),
        card("weg", false, "Niks het uit die koppie gegaan nie. Het jy bygesit of weggevat?"),
      ]),
      tryOut("Hoe vind jy uit in watter groep 'n drankie hoort?", [
        card("toets dit met lakmoespapier", true, "Ja. Suiker kan nie die papier flous nie."),
        card(
          "vat 'n slukkie",
          false,
          "Jou tong proe veral die sterkste smaak. En proe kan gevaarlik wees.",
        ),
      ]),
      tell("Nou jou vraag. Wie besluit daar: die tong, of 'n toets? Is dit genoeg?"),
    ],
  },
  {
    kind: "idea-pollinator",
    band: "4-7",
    when: ownLesson("what it does for the visitor"),
    prompt:
      "'n Stalletjie verkoop boereworsrolletjies. Hoekom stop jy daar, en hoekom kom jy terug?",
    steps: [
      tell(
        "Die eienaar het drie planne. Elkeen doen iets anders vir jou.",
        "'n groot rooi vlag",
        "die rook van die braai",
        "'n gratis happie",
      ),
      tryOut("Jy staan agter 'n hoë muur. Watter plan bereik jou nog?", [
        card("die rook van die braai", true, "Ja. Jou neus werk ook om 'n hoek."),
        card("die groot rooi vlag", false, "Kan jou oë deur die muur kyk?"),
      ]),
      tryOut("Jy was een keer daar. Watter plan maak jou bly dat jy gekom het?", [
        card("die gratis happie", true, "Ja. Jy het iets vir jou moeite gekry."),
        card("die groot rooi vlag", false, "Dit het die pad gewys. Maar wat het jy daaruit gekry?"),
      ]),
      tell("Nou jou vraag. 'n Blom kry ook besoekers. Wat doen elke deel vir hulle?"),
    ],
    another: [
      tell("Nog 'n manier: vat iets weg en kyk wat dan skeefloop."),
      tryOut("Dit is 'n donker nag. 'n Mot soek 'n blom. Wat help hom nou min?", [
        card("die blom se rooi kleur", true, "Ja. In die donker lyk rooi amper swart."),
        card("die blom se reuk", false, "Hou 'n reuk op as dit donker word?"),
      ]),
      tryOut("'n By stop by 'n blom en kry niks. Waarheen gaan sy nou?", [
        card("na 'n ander soort blom", true, "Ja. Sy werk nie verniet nie."),
        card(
          "na nog tien net soos hierdie een",
          false,
          "Sy het hier niks gekry nie. Sou jy nog tien probeer?",
        ),
      ]),
      tell("Nou jou vraag. Vat elke deel om die beurt weg. Wat kom die besoeker dan kort?"),
    ],
  },
  {
    kind: "idea-renewable",
    band: "4-7",
    when: ownLesson("made again in time"),
    prompt: "'Hervulbare' en 'nie-hervulbare' bottels: wat sê die dele van die woorde?",
    steps: [
      tell(
        "Haal 'n lang woord uitmekaar. Elke deel sê iets.",
        "her- = weer, vul, -baar = dit kan gedoen word",
        "nie- = dit kan nie",
      ),
      tryOut("Jy mag hierdie bottel net een keer gebruik. Wat staan daarop?", [
        card("nie-hervulbaar", true, "Ja. Jy kan dit nie weer vul nie."),
        card("hervulbaar", false, "Lees die dele: weer, vul, kan. Is dit waar van hierdie bottel?"),
      ]),
      tryOut("'Hernu' het ook 'her' in. Wie moet meer maak van wat ons uit die natuur haal?", [
        card("die natuur, terwyl ons wag", true, "Ja. As dit te lank duur, kan dit opraak."),
        card("'n fabriek", false, "'n Fabriek gebruik goed uit die natuur. Wie maak dit?"),
      ]),
      tell("Nou jou vraag. Haal die lang woorde uitmekaar. Vra dit dan oor elke ding."),
    ],
    another: [
      tell(
        "Nog 'n manier: hoe lank neem die natuur om dit weer te maak?",
        "gras → 'n paar weke",
        "'n denneboom → baie jare",
        "olie diep in die grond → miljoene jare",
      ),
      tryOut("Jy sny die gras. Kan jy volgende jaar weer daar sny?", [
        card("ja, elke jaar", true, "Ja. Die natuur hou by."),
        card("nee, nooit weer nie", false, "Kyk na die gras ná 'n maand se reën. Wat sien jy?"),
      ]),
      tryOut("Ons pomp al die olie uit. Kan ons vir nuwe olie wag?", [
        card("nee, veels te lank", true, "Ja. As dit op is, is dit vir ons op."),
        card("ja, 'n paar jaar", false, "Kyk op die bord. Hoe lank neem olie?"),
      ]),
      tell("Nou jou vraag. Is elke ding meer soos die gras, of meer soos die olie?"),
    ],
  },
];
