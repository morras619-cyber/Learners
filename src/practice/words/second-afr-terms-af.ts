/**
 * DRAFT second ways for the Afrikaans language and reading lessons of Grades 4 to 7 that had only
 * one way (2 January 2027, UEI6, FD-0129). Not yet read by a teacher or a first-language reader.
 * Each one draws it, sorts it, turns it round or acts it out. The key is the prompt of its lesson.
 */
import { card, inOrder, tell, tryOut, type Card, type WordStep } from "./lesson";

const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

const speech: Record<string, WordStep[]> = {
  "Musa sê dat hy laat is. Watter sin is die direkte rede?": [
    see(["Musa sê dat hy laat is."], "'n Ander manier: speel 'n opname van Musa. Wat hoor jy?", [
      card("Hy is laat.", false, "So praat jy oor Musa. Op die opname praat hy self."),
      card("Ek is laat.", true, "Hy praat van homself. Net dít kom tussen die aanhalingstekens."),
    ]),
    tell("Nou jy. Speel die opname in jou kop. Watter keuse wys presies daardie woorde en tekens?"),
  ],
  'Lwazi vra: "Waar is my hoed?" Watter sin is die indirekte rede?': [
    see(['"Waar is my hoed?"'], "'n Ander manier: begin met 'Hy wonder'. Hoe gaan dit verder?", [
      card("... waar sy hoed is.", true, "Jy vertel nou. 'Is' het na die einde geskuif."),
      card("... waar is sy hoed.", false, "So vra jy iemand reguit. Nou vertel jy net daarvan."),
    ]),
    tell("Nou jy. Sê 'wonder' in plaas van 'vra'. Wie is 'my' of 'jy'? Waar staan die werkwoord?"),
  ],
  'Lwazi vra: "Is die winkel oop?" Watter sin is die indirekte rede?': [
    see(
      ['"Is die winkel oop?"'],
      "'n Ander manier: iemand vra jou wat Lwazi wou weet. Hoe begin jou antwoord?",
      [
        card("Dat ...", false, "'Dat' vertel 'n feit. Lwazi weet nog nie of dit so is nie."),
        card("Of ...", true, "Of die winkel oop is. Die antwoord kan ja of nee wees."),
      ],
    ),
    tell("Nou jy. Antwoord: 'Wat wou die mens weet?' Begin met 'of'. Waar wag die werkwoorde?"),
  ],
  'Ma sê vir Lwazi: "Jy is moeg." Watter sin is die indirekte rede?': [
    see(
      ['Ma → Lwazi: "Jy is moeg."', "Jy → Ouma: ..."],
      "'n Ander manier: speel dit. Jy vertel dit vir Ouma en wys na Lwazi. Wat sê jy?",
      [
        card("jy", false, "Dan dink Ouma jy praat van haar."),
        card("hy", true, "Jy praat nou oor Lwazi, nie met hom nie."),
      ],
    ),
    tell("Nou jy. Wys na die persoon. Watter woord gebruik jy? Hou die werkwoord vir laaste."),
  ],
};

const marks: Record<string, WordStep[]> = {
  "'in junie het ons hond wagter weggeloop.' Watter woorde kry 'n hoofletter?": [
    see(
      ["'n eiland met die naam ..."],
      "'n Ander manier: is dit die soort, of die naam van een? Watter woord is 'n naam?",
      [
        card("Robbeneiland", true, "Ja. Dit is die naam van een eiland."),
        card("eiland", false, "Dit is die soort. Daar is baie eilande."),
      ],
    ),
    tell(
      "Nou jy. Probeer: ''n ... met die naam ...'. Kyk ook na die heel eerste woord van 'n sin.",
    ),
  ],
  "'Mia pak sokkies hemde en skoene in.' Waar kom die komma?": [
    see(
      ["hemde en skoene", "sokkies, hemde en skoene"],
      "'n Ander manier: laat die lys groei. 'Pette' kom nou heel voor by. Wat volg net ná 'pette'?",
      [
        card("niks", false, "Dan lees mens 'pette sokkies' asof dit een ding is."),
        card("'n komma", true, "Pette, sokkies, hemde en skoene."),
      ],
    ),
    tell("Nou jy. Tel die dinge op jou vingers. Wat kom tussen hulle? En voor die laaste een?"),
  ],
  "'Zodwa jou skoen is los.' Waar kom die komma?": [
    see(
      ["Zodwa jou skoen is los."],
      "'n Ander manier: laat die naam weg. Watter deel is nog 'n volledige boodskap?",
      [
        card("jou skoen is los", true, "Dit werk sonder die naam. Die komma hou die twee apart."),
        card("Zodwa jou skoen", false, "Wat van haar skoen? Die boodskap is nog nie klaar nie."),
      ],
    ),
    tell("Nou jy. Laat die naam weg. Waar het jy geknip?"),
  ],
  "'Neem twee dinge saam 'n jas en 'n pet.' Waar kom die dubbelpunt?": [
    see(
      ["Neem twee dinge saam 'n jas en 'n pet."],
      "'n Ander manier: laat 'n maat 'Wat?' vra. Waar in die sin pas daardie vraag?",
      [
        card("ná 'Neem'", false, "'Neem' alleen is te kort. Jou maat het nog niks gehoor nie."),
        card("ná 'saam'", true, "'Neem twee dinge saam.' 'Wat?' 'n Jas en 'n pet!"),
      ],
    ),
    tell("Nou jy. Stop by die teken. Is dit al 'n volledige sin? Kan jou maat dan 'Wat?' vra?"),
  ],
  "'Die klok lui ons hardloop uit.' Waar kom die kommapunt?": [
    see(
      ["Die klok lui ons hardloop uit."],
      "'n Ander manier: sê 'en' waar die teken moet kom. Waar werk dit?",
      [
        card("ná 'lui'", true, "Die klok lui, en ons hardloop uit. Aan elke kant is 'n sin."),
        card("ná 'klok'", false, "'Die klok en lui ons' maak nie sin nie."),
      ],
    ),
    tell("Nou jy. Sê 'en' op daardie plek. Staan daar aan elke kant 'n hele sin?"),
  ],
  "'Iets beweeg in die donker en toe ...' Hoekom die puntjies?": [
    see(
      ["Iets beweeg in die donker en toe.", "Iets beweeg in die donker en toe ..."],
      "'n Ander manier: lees albei hardop. By watter een bly jou stem in die lug hang?",
      [
        card("die eerste een", false, "'n Punt laat jou stem sak. Dan stop jy net."),
        card("die tweede een", true, "Jou stem sak nie. Die leser luister nog."),
      ],
    ),
    tell("Nou jy. Sit 'n gewone punt daar. Wat raak dan vir die leser weg?"),
  ],
  "Waar moet hierdie storie 'n nuwe paragraaf kry?": [
    see(
      ["Opskrif: Ons skooltuin", "Vrydae speel ons netbal."],
      "'n Ander manier: gee elke paragraaf 'n opskrif. Pas hierdie sin onder die opskrif?",
      [
        card("Ja", false, "Waaroor gaan die opskrif? Netbal is iets anders."),
        card("Nee", true, "Hierdie sin het 'n eie opskrif nodig."),
      ],
    ),
    tell("Nou jy. Wanneer sou jy 'n nuwe opskrif moet skryf?"),
  ],
};

const sentences: Record<string, WordStep[]> = {
  "'Neo hark die werf en Zodwa skil aartappels.' Watter soort sin is dit?": [
    see(
      ["Neo hark die werf en Zodwa skil aartappels."],
      "'n Ander manier: twee maats lees. Elkeen moet 'n volledige sin kry. Waar knip jy?",
      [
        card("by 'en'", true, "Neo hark die werf. Zodwa skil aartappels. Albei is volledig."),
        card("ná 'hark'", false, "Dan kry die tweede maat net 'die werf en Zodwa skil ...'"),
      ],
    ),
    tell(
      "Nou jy. Hoeveel lesers kry elk 'n volledige sin?",
      "twee lesers, of 'en' + nog 'n werkwoord: saamgestel",
      "een leser, en geen bysin nie: enkelvoudig",
      "omdat, sodat of wat ... + werkwoord agter: 'n bysin",
    ),
  ],
  "'Die ou rooi bus stop hier.' Watter woorde hoort by 'bus'?": [
    see(
      ["Die drie klein seuntjies lag."],
      "'n Ander manier: vra 'wie lag?' en gee die hele antwoord.",
      [
        card("klein seuntjies lag", false, "'Lag' is wat hulle doen. Dit sê nie wie nie."),
        card("Die drie klein seuntjies", true, "Die hele antwoord is een groep woorde."),
      ],
    ),
    tell(
      "Nou jy. Vra 'wie of wat doen dit?' Watter keuse is die hele antwoord, sonder die werkwoord?",
    ),
  ],
  "'die blou, stukkende fiets' Wat is die kern?": [
    see(["die blou, stukkende fiets"], "'n Ander manier: sê 'Dit is 'n ...' met net een woord.", [
      card("Dit is 'n fiets.", true, "Nou weet almal waaroor dit gaan."),
      card("Dit is 'n blou.", false, "'n Blou wat? Iemand sal nog vra."),
    ]),
    tell("Nou jy. Sê 'Dit is 'n ...' met elke woord. By watter een vra niemand 'wat?' nie?"),
  ],
  "Waar staan 'stowwerig': voor sy naamwoord, of later?": [
    see(
      ["die stowwerige pad", "Die pad is stowwerig."],
      "'n Ander manier: lees tot by 'pad' en stop. Waar weet jy nog nie hoe die pad is nie?",
      [
        card("in die eerste een", false, "Jy het 'stowwerige' al voor 'pad' gelees."),
        card("in die tweede een", true, "Die beskrywing kom eers ná 'is'. Dit is predikatief."),
      ],
    ),
    tell("Nou jy. Lees elke sin tot by die ding en stop. Waar kom die beskrywing eers later?"),
  ],
  "'Ons het gery toe die son sak.' Wat doen die laaste deel?": [
    see(
      ["Ons het gery [toe die son sak].", "Ons het ... gery."],
      "'n Ander manier: sit een woord in die plek van die hele bysin. Watter woord pas?",
      [
        card(
          "laat",
          true,
          "'Laat' sê wanneer. So 'n woord is 'n bywoord. Die bysin is dus bywoordelik.",
        ),
        card("rooi", false, "'Rooi' beskryf 'n ding. Hierdie deel sê wanneer."),
      ],
    ),
    tell("Nou jy. Ruil die bysin vir een woord. Beskryf dit 'n ding, of sê dit wanneer of hoekom?"),
  ],
  "'Die meisie wat wen, is my maat.' Wat doen 'wat wen'?": [
    see(
      ["Die meisie [wat wen], is my maat.", "Die ... meisie is my maat."],
      "'n Ander manier: sit een woord in die plek van die bysin. Watter woord pas?",
      [
        card("gister", false, "'Die gister meisie' sê ons nie."),
        card("vinnige", true, "'Vinnige' beskryf die meisie. 'Wat wen' doen dieselfde werk."),
      ],
    ),
    tell("Nou jy. Ruil die bysin vir een woord. Beskryf dit 'n ding, of sê dit wanneer of hoekom?"),
  ],
  "'Sipho slaan die man met die sambreel.' Wat is snaaks hier?": [
    see(
      ["Sipho slaan die man met die sambreel."],
      "'n Ander manier: vra 'wie het die sambreel?' Hoeveel antwoorde kan jy gee?",
      [
        card("een", false, "Lees weer. Kan die man dalk self die sambreel dra?"),
        card("twee", true, "Sipho, of die man. Een sin met twee betekenisse is dubbelsinnig."),
      ],
    ),
    tell("Nou jy. Watter ding staan in jou sin? Vra wie dit het. Hoeveel antwoorde kry jy?"),
  ],
  "'Ons sien die seuns op die bult.' Hoe maak jy dit duidelik?": [
    see(
      ["Ons sien die seuns op die bult."],
      "'n Ander manier: besluit eers wie op die bult is. Sê nou ons is daar. Watter sin werk?",
      [
        card("Ons staan op die bult en sien die seuns.", true, "Nou kan dit net een ding beteken."),
        card(
          "Ons sien die seuns daar op die bult.",
          false,
          "Nou kan die seuns nog op die bult wees.",
        ),
      ],
    ),
    tell("Nou jy. Besluit eers wie die ding het. Watter sin kan net dít beteken?"),
  ],
};

const wordWork: Record<string, WordStep[]> = {
  "Watter woord staan tussen 'melk' en 'mier' in die woordeboek?": [
    inOrder("'n Ander manier: skryf die woorde onder mekaar. Tik hulle in volgorde.", [
      card("melk", true, "Me- kom voor mi-. En die l kom voor die r."),
      card("merk", true, "Ook me-, maar met r.", "Melk en merk begin eenders. L kom voor r."),
      card("mier", true, "Die i kom ná die e. Dit is laaste.", "Kyk na die tweede letter: e of i?"),
    ]),
    tell(
      "Nou jy. Skryf jou woord tussen die ander twee. Gaan letter vir letter af. Is die ry reg?",
    ),
  ],
  "Hoe verdeel ons 'muskiete' in lettergrepe?": [
    tryOut("'n Ander manier: sit jou hand onder jou ken. Hoeveel keer sak dit by 'kombersie'?", [
      card("twee", false, "Sê dit stadiger. Jou ken sak by elke klinkerklank."),
      card("drie", true, "Kom-ber-sie. Drie keer, dus drie lettergrepe."),
    ]),
    tell(
      "Nou jy. Voel waar jou ken sak. Toets dan elke keuse teen die bord.",
      "Kan jy elke stukkie alleen sê?",
      "'n Nuwe stukkie begin graag met 'n medeklinker.",
      "bl, br, kl en tr bly dikwels bymekaar.",
      "Twee dieselfde medeklinkers gaan uitmekaar: bal-lon",
    ),
  ],
  "'Lwazi fluister saggies.' Watter soort bywoord is 'saggies'?": [
    tryOut("'n Ander manier: wat het jy nodig om die woord te wys? Neem 'oormôre'.", [
      card("'n kalender", true, "Oormôre is 'n tyd. Jy kan dit op 'n kalender wys."),
      card("'n landkaart", false, "'n Kaart wys plekke. Oormôre is nie 'n plek nie."),
      card("'n toneelspeler", false, "'n Toneelspeler wys hoe iemand iets doen."),
    ]),
    tell(
      "Nou jy. Waarmee sou jy elke woord wys?",
      "kalender of horlosie: tyd",
      "landkaart: plek",
      "toneelspeler: wyse",
      "skaal van min tot veel: graad",
    ),
  ],
  "'Lwazi kan die bal skop.' Watter woord is die hoofwerkwoord?": [
    see(
      ["Lwazi kan die bal skop."],
      "'n Ander manier: teken 'n prent van die sin. Watter werkwoord sien jy daarin?",
      [
        card("kan", false, "'Kan' kan jy nie teken nie. Dit help net."),
        card("skop", true, "Jy teken 'n voet teen 'n bal. Dit is die hoofwerkwoord."),
      ],
    ),
    tell("Nou jy. Watter werkwoord kan jy teken? Watter een help net en is moeilik om te teken?"),
  ],
  "'Die blom ruik soet.' Watter woord is die koppelwerkwoord?": [
    see(
      ["Die blom ruik soet.", "die blom = soet"],
      "'n Ander manier: skryf 'n gelykaanteken. Watter woord het plek gemaak vir die teken?",
      [
        card("soet", false, "'Soet' staan nog daar. Dit sê hoe die blom is."),
        card("ruik", true, "Die woord op die plek van = is die koppelwerkwoord."),
      ],
    ),
    tell("Nou jy. Waar in jou sin kan jy = skryf? Watter woord staan daar?"),
  ],
  "Pas die verkleinwoorde: perd, raam, kam.": [
    see(
      [
        "arm → armpie   emmer → emmertjie",
        "tand → tandjie   pot → potjie",
        "bek → bekkie   lap → lappie",
        "tong → tongetjie",
      ],
      "'n Ander manier: soek 'n woord met dieselfde einde. Soos watter een werk 'skerm'?",
      [
        card("soos 'arm'", true, "Skerm, arm: albei eindig op -rm. Dus skermpie."),
        card("soos 'tand'", false, "Tand eindig op d. Skerm eindig op m."),
      ],
    ),
    tell(
      "Nou jy. Watter woord eindig soos joune? Gee joune dieselfde stukkie.",
      "arm → armpie   emmer → emmertjie",
      "tand → tandjie   pot → potjie",
      "bek → bekkie   lap → lappie",
      "tong → tongetjie",
    ),
  ],
  "___ boom ver op die berg is honderd jaar oud.": [
    see(
      ["___ boom ver op die berg is honderd jaar oud."],
      "'n Ander manier: steek jou hand uit. Kan jy aan die boom vat?",
      [
        card("Nee", true, "Dit is te ver. Jy kan net daarheen wys."),
        card("Ja", false, "Die boom is ver op die berg. Jou arm is te kort."),
      ],
    ),
    tell("Nou jy. Staan in die sin. Kan jy aan die ding vat, of moet jy ver wys?"),
  ],
  "___ is jy laat? Omdat die bus gebreek het.": [
    see(
      ["___ trein is eerste: die bloue of die rooie?"],
      "'n Ander manier: dink self 'n antwoord uit. Watter antwoord pas by hierdie vraag?",
      [
        card("om tienuur", false, "Dit is 'n tyd. Die vraag gee jou twee treine."),
        card("die bloue", true, "Jy kies een uit twee. Daarvoor vra ons 'watter'."),
      ],
    ),
    tell("Nou jy. Gee self 'n antwoord. Is dit 'n mens, 'n ding, 'n plek of 'n stuk gereedskap?"),
  ],
  "'Sies! Die melk is suur.' Wat doen die woord 'sies' hier?": [
    tryOut("'n Ander manier: trek net 'n gesig. Watter woord kan jy so wys, sonder om te praat?", [
      card("oeps", true, "Almal verstaan dit. Die woord is net 'n gevoel."),
      card("lepel", false, "'n Lepel is 'n ding. Jou gesig kan dit nie wys nie."),
    ]),
    tell("Nou jy. Watter woord is net soos 'n gesig wat jy trek?"),
  ],
  "Jy vertel vir die eerste keer van 'n hond. Hoe sê jy dit?": [
    see(
      ["Ek het 'n hond gesien."],
      "'n Ander manier: 'n maat vra 'Watter een?' Weet jou maat dit al?",
      [
        card("Ja", false, "Jou maat het nog nooit van hierdie hond gehoor nie."),
        card("Nee", true, "Dit kan enige hond wees. Dit is onbepaald."),
      ],
    ),
    tell("Nou jy. Soek die woordjie voor 'n ding. Wanneer weet almal reeds watter een?"),
  ],
  "Almal weet reeds van watter hond jy praat. Hoe sê jy dit?": [
    see(
      ["Ek gaan die hond borsel."],
      "'n Ander manier: 'n maat vra 'Watter een?' Weet jou maat dit al?",
      [
        card("Ja", true, "Julle praat van een bekende hond. Dit is bepaald."),
        card("Nee", false, "Jy gaan nie enige hond borsel nie. Julle ken hierdie een."),
      ],
    ),
    tell("Nou jy. By watter woordjie voor 'n ding moet iemand nog vra: 'Watter een?'"),
  ],
  "'Agt busse' en 'die agtste bus'. Wat is die verskil?": [
    see(["Die agtste bus kom."], "'n Ander manier: staan by die pad. Hoeveel busse kom nou aan?", [
      card("net een", true, "'Agtste' wys een bus se plek in die ry. 'Agt' tel almal."),
      card("agt", false, "'Agtste' lyk soos agt, maar hier kom net een bus."),
    ]),
    tell("Nou jy. Sien jy baie dinge wat getel word, of een se plek in die ry? Of geen getal nie?"),
  ],
  "Watter woord pas: 'n ___ sprinkane?": [
    tryOut("'n Ander manier: kyk hoe die groep beweeg. Hoe beweeg sprinkane saam?", [
      card("Hulle swem saam.", false, "Sprinkane swem nie. Dink aan hulle bo 'n mielieland."),
      card("Hulle vlieg saam.", true, "'Swerm' pas by diere wat so saam vlieg."),
    ]),
    tell(
      "Nou jy. Hoe beweeg jou groep saam? As dit nie beweeg nie, dink hoe jy dit vashou.",
      "vlieg, loop, swem, hang, vaar of werk saam",
    ),
  ],
  "Watter woord pas: 'n ___ bobbejane?": [
    tryOut("'n Ander manier: kyk hoe die groep beweeg. Hoe beweeg bobbejane saam?", [
      card("Hulle loop saam.", true, "'Trop' pas by baie diere wat saam loop."),
      card("Hulle vaar saam.", false, "Net bote vaar. Dink aan hulle op 'n berg."),
    ]),
    tell(
      "Nou jy. Hoe beweeg jou groep saam? As dit nie beweeg nie, dink hoe jy dit vashou.",
      "vlieg, loop, swem, hang, vaar of werk saam",
    ),
  ],
  "Watter woord is 'n versamelnaam: vloot, skip, matroos of see?": [
    see(
      ["Een ... het baie sangers in."],
      "'n Ander manier: maak die sin klaar. Watter woord pas?",
      [
        card("sanger", false, "Een sanger is een mens, nie 'n groep nie."),
        card("koor", true, "Een koor, baie sangers. 'Koor' is 'n versamelnaam."),
      ],
    ),
    tell("Nou jy. Toets elke woord. Is dit een groep met baie diere, mense of dinge in?"),
  ],
  "In watter sin beteken 'blik' 'n houer vir kos?": [
    see(
      ["Ma maak 'n blik boontjies oop.", "Hy gee my 'n kwaai blik."],
      "'n Ander manier: teken by elke sin net die blik. Wat teken jy by die tweede sin?",
      [
        card("twee kwaai oë", true, "'n Ander prent, dus 'n ander betekenis."),
        card("'n ronde houer", false, "Kan 'n houer kwaai kyk? Lees weer."),
      ],
    ),
    tell("Nou jy. Teken die woord by elke sin. Watter prent pas by wat die vraag soek?"),
  ],
  "'Dapper' of 'roekeloos': watter een is 'n belediging?": [
    see(
      ["'Sy is roekeloos.'"],
      "'n Ander manier: wie praat so? Iemand wat prys, of iemand wat kla?",
      [
        card("iemand wat prys", false, "So iemand sou 'dapper' gekies het."),
        card("iemand wat kla", true, "'Roekeloos' sê sy het nie aan die gevaar gedink nie."),
      ],
    ),
    tell("Nou jy. Gee elke woord vir 'n spreker. Wie prys, en wie kla?"),
  ],
  "Watter woord is jargon: 'Die bakker laat die deeg rys'?": [
    see(
      ["'Die deeg moet nog rys.'"],
      "'n Ander manier: jy hoor dit deur 'n oop deur. Wie werk daar binne?",
      [
        card("'n bakker", true, "Die woord verklap die plek. Dit is bakkers se jargon."),
        card("'n duiker", false, "'n Duiker sou eerder van 'n duikpak praat."),
      ],
    ),
    tell("Nou jy. Jy hoor die woord deur 'n oop deur. Wat doen die mense daar binne?"),
  ],
  "'Eish, ek is pootuit, hoor!' Vir wie sal jy dit sê?": [
    see(
      ["Eish, ek is pootuit, hoor!"],
      "'n Ander manier: skryf dieselfde boodskap vir die skoolhoof. Wat skryf jy?",
      [
        card(
          "Eish, meneer, pootuit!",
          false,
          "'Meneer' is netjies, maar die res is nog omgangstaal.",
        ),
        card("Ek is baie moeg.", true, "'Eish', 'pootuit' en 'hoor' is weg. Dit was omgangstaal."),
      ],
    ),
    tell("Nou jy. Watter sin sou jy moes oorskryf voordat die skoolhoof dit lees?"),
  ],
  "'Ons vee die gevalle blare op.' Wat doen 'gevalle'?": [
    see(
      ["die geverfde muur"],
      "'n Ander manier: maak 'n sinnetjie daarvan. Wat het met die muur gebeur?",
      [
        card("Iemand het dit geverf.", true, "Uit 'verf' kom 'n woord wat die muur beskryf."),
        card("Die muur verf iets.", false, "'n Muur kan nie verf nie."),
      ],
    ),
    tell("Nou jy. Van watter woord kan jy so 'n sinnetjie maak? Gebeur dit nog, of is dit klaar?"),
  ],
  "'Sello het die bal geskop.' Watter woord is die voltooide deelwoord?": [
    see(
      ["Sello het die bal ___."],
      "'n Ander manier: bedek een woord. Wat weet jy nou nie meer nie?",
      [
        card("wie dit gedoen het", false, "Sello staan nog daar."),
        card(
          "wat Sello gedoen het",
          true,
          "Die bedekte woord dra die aksie. Dit werk saam met 'het'.",
        ),
      ],
    ),
    tell("Nou jy. Bedek een woord op 'n slag. Wanneer weet jy nie meer wat gedoen is nie?"),
  ],
};

const style: Record<string, WordStep[]> = {
  "'Oupa se stem is 'n donderslag.' Wat beteken dit?": [
    see(
      ["Oupa se stem is 'n donderslag."],
      "'n Ander manier: teken presies wat daar staan. Kan dit regtig so wees?",
      [
        card("Ja", false, "Dan slaan daar weerlig by sy mond uit!"),
        card("Nee", true, "Die skrywer leen net een ding by die donder: hoe hard dit is."),
      ],
    ),
    tell("Nou jy. Trek eers die antwoorde dood wat letterlik is. Watter een pas dan by die beeld?"),
  ],
  "'Pieter plak pers papier.' Hoekom is dit lekker om te sê?": [
    see(
      ["Pieter plak pers papier → p p p p", "Die see is blou → d s i b"],
      "'n Ander manier: skryf net die eerste klanke neer. Watter ry wys alliterasie?",
      [
        card("t h w k", false, "Vier verskillende klanke. Hier kom niks terug nie."),
        card("m m m m", true, "Een klank kom telkens terug. Jy kan die patroon sien."),
      ],
    ),
    tell("Nou jy. Skryf so 'n ry vir elke reël. Sê dit hardop. Waar is 'n patroon?"),
  ],
  "'Kees eet twee pere.' Wat kom binne-in die woorde terug?": [
    see(
      ["Kees eet twee pere → ee ee ee ee"],
      "'n Ander manier: neurie sonder medeklinkers. Hoe klink 'Soek soet koek'?",
      [
        card("oe oe oe", true, "Een klinkerklank, drie keer. Dit is assonansie."),
        card("s s k", false, "Dit is die eerste klanke. Neurie wat in die middel is."),
      ],
    ),
    tell("Nou jy. Neurie elke reël sonder medeklinkers. Kom een klank telkens terug?"),
  ],
  "'Die bye zoem.' Hoekom pas 'zoem' so goed by bye?": [
    tryOut("'n Ander manier: maak jou oë toe. Watter woord is die eend se geluid self?", [
      card("veer", false, "'n Eend het vere, maar jy hoor dit nie in die woord nie."),
      card("kwaak", true, "Sê dit hardop, en jy klink self soos 'n eend."),
    ]),
    tell("Nou jy. Sê elke woord met toe oë. Watter woord is self 'n geluid?"),
  ],
  "Watter sin wil hê jy moet iets voel?": [
    see(
      ["Die eensame ou hond wag treurig by die hek."],
      "'n Ander manier: 'n robot kan net sien en tel. Watter woorde verstaan hy nie?",
      [
        card("hond, hek", false, "Dit kan die robot sien."),
        card("eensame, treurig", true, "Dit kan hy nie meet nie. Dit is gevoelstaal."),
      ],
    ),
    tell("Nou jy. Laat die robot elke sin lees. Waar moet hy gevoelswoorde skrap?"),
  ],
  "'Die lawaaierige kinders het weer die park bederf.' Is dit regverdig?": [
    see(
      ["Die lawaaierige kinders het weer die park bederf."],
      "'n Ander manier: die kinders lees dit ook. Wat sou hulle sê?",
      [
        card(
          "Niemand het ons gevra nie.",
          true,
          "Net een kant praat hier. Die ander kant is stil.",
        ),
        card("Dit is net feite.", false, "Kyk na 'bederf'. Dit is wat die skrywer dink."),
      ],
    ),
    tell("Nou jy. Wie kry nie 'n beurt om te praat nie? Hoe word daardie mense beskryf?"),
  ],
  "Hoekom wys die sopadvertensie 'n gesin wat om die tafel lag?": [
    see(
      ["A: GLOED-SOP. R18 per pakkie.", "B: GLOED-SOP. Want jou gesin kom eerste."],
      "'n Ander manier: vergelyk twee advertensies. Watter een raak aan jou gevoel?",
      [
        card("A", false, "A gee net die naam en die prys."),
        card("B", true, "B vertel niks van die sop nie. Dit werk op jou gevoel."),
      ],
    ),
    tell("Nou jy. Haal daardie deel uit die advertensie. Wat sou lesers dan minder voel of glo?"),
  ],
  "Watter woorde in hierdie broodadvertensie por jou aan om te koop?": [
    see(
      ["Brood soos Ouma s'n! 7-uur gebak. R18 per brood."],
      "'n Ander manier: wees 'n inspekteur met 'n notaboek. Wat kan jy in die winkel nagaan?",
      [
        card("of dit soos Ouma s'n is", false, "Wie se ouma? Daar is niks om te meet nie."),
        card("wat dit kos", true, "Ja. Die prys kan hy nagaan, en ook of dit 7-uur gebak is."),
      ],
    ),
    tell("Nou jy. Wat kan die inspekteur nie meet nie? Watter woorde jaag 'n koper aan?"),
  ],
  "Waar sit hierdie teks 'n hele groep mense in een boksie?": [
    see(
      ["My ouma brei elke aand.", "Oumas hou van brei."],
      "'n Ander manier: tel oor hoeveel mense elke sin praat. Wat van die tweede sin?",
      [
        card("oor een ouma", false, "Dit is die eerste sin. Kyk na 'oumas'."),
        card("oor al die oumas", true, "Ook oor oumas wat die skrywer nooit ontmoet het nie."),
      ],
    ),
    tell(
      "Nou jy. Tel by elke antwoord: een mens, 'n paar, of 'n hele groep asof almal eenders is?",
    ),
  ],
  "Hoekom het 'n toneelstuk woorde tussen hakies?": [
    see(
      ["SIPHO (fluister): Is hier iemand?"],
      "'n Ander manier: gebruik twee penne. Groen is vir wat Sipho hardop sê. Wat is groen?",
      [
        card("Is hier iemand?", true, "Dit hoor almal. Die res wys net vir Sipho hoe."),
        card("fluister", false, "Hy sê nie dié woord nie. Hy doen dit."),
      ],
    ),
    tell("Nou jy. Merk jou reël. Wat word nie groen nie, en vir wie staan dit daar?"),
  ],
};

const plans: Record<string, WordStep[]> = {
  "Jy wil wys waarin bye en miere dieselfde en anders is. Wat teken jy?": [
    see(
      ["bye: maak heuning", "miere: grawe gange", "albei: leef in groepe"],
      "'n Ander manier: kyk hoe jou notas lyk. Wat sien jy hier?",
      [
        card("twee lyste wat iets deel", true, "Twee sirkels wat oormekaar lê, wys dit goed."),
        card("een stap ná die ander", false, "Jy kan die lyne omruil. Niks moet eerste kom nie."),
      ],
    ),
    tell(
      "Nou jy. Krap gou notas neer. Kan jy die lyne omruil, of moet iets eerste kom?",
      "iets kom eerste: blokke met pyltjies",
      "twee lyste wat iets deel: sirkels oormekaar",
    ),
  ],
};

const reading: Record<string, WordStep[]> = {
  "Jy sien net die titel 'Die leë visbak'. Waaroor sal die storie gaan?": [
    tryOut("'n Ander manier: draai dit om. 'n Seun leer swem. Watter titel pas by so 'n storie?", [
      card("Die leë visbak", false, "Daar is geen visse en geen bak in hierdie storie nie."),
      card("Kop bo water", true, "'n Titel gee 'n wenk oor wat in die storie gebeur."),
    ]),
    tell(
      "Nou jy. Gee self 'n titel vir elke antwoord. Watter een lyk die meeste soos jou teks se titel?",
    ),
  ],
  "Hoeveel meer voëls het Kabelo op Dinsdag as op Maandag gesien?": [
    see(
      ["Maandag:  ●●●●●●", "Dinsdag:  ●●●●●●●●●●●"],
      "'n Ander manier: gee elke Dinsdag-kol 'n maat van Maandag. Hoeveel bly alleen?",
      [
        card("11", false, "Dit is al Dinsdag se kolle. Ses van hulle het 'n maat."),
        card("5", true, "Ses het 'n maat. Die vyf wat alleen bly, is die verskil."),
      ],
    ),
    tell("Nou jy. Hoeveel van die groter getal kry 'n maat? Hoeveel bly alleen?"),
  ],
  "Vir wie is hierdie advertensie?": [
    see(
      ["Moeg daarvan om swaar sakke hondekos te dra?"],
      "'n Ander manier: gee dit vir twee mense. Wie sal dit bêre?",
      [
        card(
          "Oom Ben, met drie honde",
          true,
          "Hy kan dit gebruik. Vir sulke mense is dit geskryf.",
        ),
        card("Tannie Mia, met 'n kat", false, "Sy het nie hondekos nodig nie."),
      ],
    ),
    tell("Nou jy. Gee jou teks vir elke groep in die antwoorde. Wie sou dit wou bêre?"),
  ],
  "Hoekom skryf die skrywer 'Tik. Tak. Tik.' in die storie?": [
    see(
      ["A: Tik. Tak. Tik.", "B: Daar was 'n horlosie."],
      "'n Ander manier: sê dit in gewone woorde, soos in B. Watter een laat jou saam wag?",
      [
        card("B", false, "B sê net wat daar is. Jy hoor niks."),
        card("A", true, "Jy hoor elke sekonde verbygaan. Daarom het die skrywer dit gekies."),
      ],
    ),
    tell(
      "Nou jy. Maak daardie deel heeltemal gewoon. Wat voel, sien of doen die leser dan nie meer nie?",
    ),
  ],
  "Wat is die stemming van die gedig oor beurtkrag?": [
    see(
      ["Kerse knipoog op die vensterbank,", "Ouma neurie en die ketel sing,"],
      "'n Ander manier: kies musiek vir hierdie reëls. Wat pas?",
      [
        card("sagte kitaarmusiek", true, "Alles is sag en warm. Die musiek is ook knus."),
        card("vinnige tromme", false, "Niemand is hier haastig nie."),
      ],
    ),
    tell("Nou jy. Watter musiek pas by jou deel? Watter antwoord pas by dieselfde musiek?"),
  ],
  "Waar en wanneer speel Themba se storie af?": [
    see(
      ["Wit ryp lê oor die kraal.", "Themba blaas op sy vingers en roep sy bok."],
      "'n Ander manier: bou 'n verhoog vir die storie. Wat sit jy agter Themba?",
      [
        card("winkels en motors", false, "Lees weer. Watter plek het 'n kraal?"),
        card("'n kraal met wit gras", true, "Nou sien almal die plek, en hoe koud dit is."),
      ],
    ),
    tell("Nou jy. Bou 'n verhoog vir jou teks. Wat staan daar? Hoe laat of wanneer is dit?"),
  ],
  "Wie vertel die storie oor die verlore sleutel?": [
    see(
      ["Ek laat die sleutel val.", "My broer lag vir my."],
      "'n Ander manier: dink aan 'n kamera. Wie hou dit hier vas?",
      [
        card("die een met die sleutel", true, "Jy sien alles deur daardie kind se oë."),
        card("iemand van buite", false, "So iemand sou nie 'ek' en 'my' sê nie."),
      ],
    ),
    tell(
      "Nou jy. Is die kamera by iemand in die storie, of kyk dit van buite?",
      "Woorde tussen aanhalingstekens tel nie.",
    ),
  ],
  "Watter sin is die beste opsomming van die storie oor die stewels?": [
    see(
      [
        "Waaroor? Sam se stewels",
        "Wat is die hoofsaak? Hulle sit vas.",
        "Hoe eindig dit? 'n Boer help.",
      ],
      "'n Ander manier: vul drie blokkies in. Wat kan jy weglaat?",
      [
        card("die boer", false, "Sonder die boer bly Sam in die modder."),
        card("die koeldrank", true, "Die storie werk ook sonder dit."),
      ],
    ),
    tell(
      "Nou jy. Vul die drie blokkies vir jou teks in. Watter antwoord pas by al drie?",
      "Waaroor?",
      "Wat is die hoofsaak?",
      "Hoe eindig dit?",
    ),
  ],
  "Hoe lank moet die gom droog word?": [
    tryOut("'n Ander manier: watter soort antwoord soek jy by 'hoe lank'?", [
      card("'n plek", false, "'Hoe lank' vra nie waar iets is nie."),
      card("'n tyd", true, "Soek dus net na minute, ure of dae. Watter een gaan oor die gom?"),
    ]),
    tell(
      "Nou jy. Soek jy 'n getal, tyd, plek, mens of iets anders? Toets elkeen wat jy kry teen die vraag.",
    ),
  ],
  "Waar of onwaar: Die biblioteek het Maandag minder boeke uitgeleen as Vrydag.": [
    see(
      ["Maandag 34  ███████", "Vrydag 28   ██████"],
      "'n Ander manier: teken 'n staaf vir elke getal. Watter dag se staaf is korter?",
      [
        card("Maandag", false, "34 is meer as 28. Maandag se staaf is langer."),
        card("Vrydag", true, "Maar die sin sê Maandag is minder. Dit pas nie by die prent nie."),
      ],
    ),
    tell(
      "Nou jy. Teken twee stawe. Is die naam wat eerste staan, korter of langer? Sê die sin dit ook?",
    ),
  ],
  "Waar of onwaar: Die winkel het drie keer soveel pasteie as broodrolletjies verkoop.": [
    see(
      ["pasteie: 24", "████████ ████████ ████████"],
      "'n Ander manier: verdeel 24 in drie gelyke dele. Hoe groot is een deel?",
      [
        card("8", true, "Dit is net soveel as die broodrolletjies. Die sin klop."),
        card("12", false, "Dit is twee dele. Die sin praat van drie."),
      ],
    ),
    tell("Nou jy. In hoeveel gelyke dele verdeel jy? Is een deel dieselfde as die teks se getal?"),
  ],
  "Waar of onwaar: Dinsdag was die winderigste dag van die week.": [
    see(
      ["10   15   30   35"],
      "'n Ander manier: sit al die getalle in 'n ry. Waar staan die winderigste dag?",
      [
        card("heel laaste, by 35", true, "35 is Donderdag. Dinsdag se 30 kom net voor dit."),
        card("by 30", false, "Daar is nog een getal wat groter is."),
      ],
    ),
    tell("Nou jy. Sit al die getalle in 'n ry. Watter kant van die ry soek jy? Wie staan daar?"),
  ],
  "'n Rivier wat raas, 'n vloed in die nuus, 'n brief aan Ouma: wat is die verskil?": [
    tryOut("'n Ander manier: sit boeke op rakke. Waar hoort 'Die skilpad wat klavier speel'?", [
      card("by ware verhale", false, "Het jy al 'n skilpad met 'n klavier gesien?"),
      card("by uitgedinkte verhale", true, "Iemand het dit uitgedink."),
    ]),
    tell(
      "Nou jy. Op watter rak sit jy elke teks?",
      "rak 1: uitgedink",
      "rak 2: waar, oor die skrywer se eie lewe",
      "rak 3: waar, oor iemand anders se lewe",
    ),
  ],
  "Watter ding in hierdie bokstorie sou jy eendag regtig kon sien?": [
    tryOut("'n Ander manier: film 'n bok 'n hele dag lank. Wat sal nooit op die film wees nie?", [
      card("Die bok eet papier.", false, "Dit is vreemd, maar bokke kou aan baie dinge."),
      card("Die bok vertel 'n grap.", true, "Dit kan net in 'n storie gebeur."),
    ]),
    tell("Nou jy. Wat kan jou kamera regtig afneem? Kyk dan weer wat die vraag soek."),
  ],
};

/** Grades 1 to 3. */
const youngOnes: Record<string, WordStep[]> = {
  "dapper, klim, bed: watter een beskryf?": [
    see(["Dit is baie ..."], "Nog 'n manier: sit 'baie' voor die woord. Watter een pas?", [
      card("stoel", false, "Dit is baie stoel? 'n Stoel is 'n ding."),
      card("warm", true, "Dit is baie warm. Warm sê hoe iets is."),
    ]),
    tell("Nou jy. Sê 'Dit is baie' voor elke woord. Watter een pas?"),
  ],
};

export const SECOND_AFR_TERMS_AF: Record<string, WordStep[]> = {
  ...speech,
  ...marks,
  ...sentences,
  ...wordWork,
  ...style,
  ...plans,
  ...reading,
  ...youngOnes,
};

/** Two lessons share one example, so each takes this way itself (lessons-terms-af.ts). */
export const SEED_NOTES: WordStep[] = [
  see(
    ["saad", "spruit", "blare", "blom"],
    "'n Ander manier: ruil twee notas om. Klop dit dan nog?",
    [
      card("Ja", false, "Kan die blom kom voordat die saad geplant is?"),
      card("Nee", true, "Hier moet iets eerste kom. Blokke met pyltjies wys dit goed."),
    ],
  ),
  tell(
    "Nou jy. Krap gou notas neer. Kan jy hulle omruil? Lê hulle in twee lyste of om een woord?",
    "iets kom eerste: blokke met pyltjies",
    "twee lyste wat iets deel: sirkels oormekaar",
    "alles om een woord: takke",
  ),
];
