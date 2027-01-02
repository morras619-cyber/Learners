/**
 * DRAFT lessons for Life Skills, Grades 4 to 6, and Drama, Grade 7, Afrikaans, 2 January 2027: one way of
 * thinking each, for several questions (the lists are in kinds-sub.ts). Knowledge and reasoning only.
 * The examples are our own. A teacher must check each one.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const MORE_LESSONS_AF: WordLesson[] = [
  {
    kind: "sub-food-jobs",
    band: "4-7",
    prompt: "Jy bou 'n kar met 'n enjin, maar sonder wiele en sonder remme. Kan jy daarmee ry?",
    steps: [
      tell(
        "'n Liggaam het ook meer as een ding nodig. Kos gee drie soorte hulp.",
        "om te hardloop en te dink → energie",
        "om te groei en heel te word → bou",
        "teen siekte → beskerm",
      ),
      tryOut(
        "Themba het sy knie gesny. Nuwe vel moet groei. Watter hulp het hy van sy kos nodig?",
        [
          card("bou", true, "Ja. Sy liggaam maak nuwe vel daaruit."),
          card("energie", false, "Dit is om te hardloop. Wat moet op sy knie gemaak word?"),
        ],
      ),
      tryOut(
        "'n Ruimtevaarder pak net heuning in vir drie maande. Hy is nooit honger nie. Wat is die moeilikheid?",
        [
          card("hy kry geen energie nie", false, "Heuning is vol energie. Waarvan is daar min?"),
          card("party take word nie gedoen nie", true, "Ja. Een kos kan nie elke taak doen nie."),
        ],
      ),
      tell("Nou jou vraag. Watter taak doen elke kos? Is daar 'n taak wat geen kos doen nie?"),
    ],
    another: [
      tell("Nog 'n manier: die kos op jou bord is 'n sokkerspan."),
      tryOut("Die span het elf doelwagters. Wat loop verkeerd?", [
        card(
          "niemand skop doele nie",
          true,
          "Ja. Hulle doen een taak goed, en die res word nie gedoen nie.",
        ),
        card("niks, hulle is almal goed", false, "Wie hardloop vorentoe met die bal?"),
      ]),
      tryOut("Drie spelers in jou kosspan bring almal energie. Wie kom nog kort?", [
        card("dié wat bou en beskerm", true, "Ja. Al drie doen hoofsaaklik een taak."),
        card(
          "dié wat jou laat hardloop",
          false,
          "Al drie doen reeds daardie taak. Wat moet nog gedoen word?",
        ),
      ]),
      tell("Nou kyk jy na die kos in jou vraag as 'n span. Wie doen watter taak?"),
    ],
  },
  {
    kind: "sub-tooth-time",
    band: "4-7",
    prompt: "Jy drink 'n slukkie sap. Jy sluk, en dit is weg. Is dit verby vir jou tande?",
    steps: [
      tell(
        "Baie klein kieme leef in jou mond.",
        "hulle gebruik suiker en maak suur",
        "die suur maak tande swak",
        "sonder suiker maak hulle baie minder suur",
      ),
      tryOut(
        "Jy eet vyf rosyntjies tegelyk, of een elke uur. Wanneer kom daar die meeste keer suur in jou mond?",
        [
          card(
            "met een elke uur",
            true,
            "Ja. Die kieme begin elke keer weer, en jou tande kry nie rus nie.",
          ),
          card("met vyf tegelyk", false, "Dit is een keer. Hoe dikwels kom die ander een?"),
        ],
      ),
      tryOut("Wat sou jy ná die sap vir jou tande doen?", [
        card("nog 'n slukkie neem", false, "Dan kry die kieme meer suiker. Wat haal dit weg?"),
        card("my mond met water spoel", true, "Ja. Minder suiker bly agter."),
      ]),
      tell("Nou jou vraag. Is daar suiker, en hoe 'n groot deel van die dag is dit daar?"),
    ],
    another: [
      tell("Nog 'n manier: teken 'n horlosie. Kleur die tyd in wat suiker op jou tande lê."),
      tryOut("Jy kou 'n stukkie komkommer. Hoeveel kleur jy in?", [
        card("amper niks", true, "Ja. Daar is baie min suiker in."),
        card("die halwe horlosie", false, "Proe dit in jou gedagtes. Hoe soet is dit?"),
      ]),
      tell("Nou kleur jy die horlosie vir jou vraag in. Watter een het die meeste kleur?"),
    ],
  },
  {
    kind: "sub-germ-clock",
    band: "4-7",
    prompt:
      "Iemand het 'n eiertoebroodjie in 'n warm motor vergeet. Wat gebeur binne-in die toebroodjie?",
    steps: [
      tell(
        "Kieme is te klein om te sien. Wat doen die plek aan hulle?",
        "warm en nat → hulle vermeerder vinnig",
        "koud → hulle vermeerder stadig",
        "droog → hulle kan skaars groei",
      ),
      tryOut("Een kiem word twee, dan vier, dan agt. Wat doen nog een warm uur?", [
        card("nie veel nie", false, "Tel verder: agt, sestien, twee-en-dertig ..."),
        card("dit maak nog baie meer", true, "Ja. Tyd tel dus ook, en nie net die plek nie."),
      ]),
      tryOut("Nou lê die toebroodjie op 'n yskoue plek. Is die kieme dood?", [
        card(
          "nee, koue maak hulle nie dood nie",
          true,
          "Ja. Koue gee jou tyd, maar nie vir altyd nie.",
        ),
        card(
          "ja, koue maak hulle almal dood",
          false,
          "Sit dit weer op 'n warm plek. Wat gebeur dan?",
        ),
      ]),
      tell("Nou jou vraag. Hoe warm, hoe nat en hoe lank? Kan kieme daarby kom?"),
    ],
    another: [
      tell("Nog 'n manier: elke kos het 'n horlosie. Dit loop vinnig as die kos warm en nat is."),
      tryOut("Melk staan langs 'n warm oond. Wat doen sy horlosie?", [
        card("dit loop vinnig", true, "Ja. Dit is warm en nat, en daarom is daar min tyd."),
        card("dit staan stil", false, "Hou in jou gedagtes jou hand daar. Is dit koud?"),
      ]),
      tryOut("Droë noedels lê in 'n toe boks. Wat doen hul horlosie?", [
        card("dit loop vinnig", false, "Voel aan die noedels. Is hulle nat?"),
        card("dit beweeg skaars", true, "Ja. Sonder water kan kieme skaars groei."),
      ]),
      tell(
        "Nou kyk jy na die horlosies in jou vraag. Wat laat een vinnig loop, en wat maak dit stadiger?",
      ),
    ],
  },
  {
    kind: "sub-shake-sound",
    band: "4-7",
    prompt: "Hou 'n liniaal oor die rand van 'n tafel en tik dit. Hoekom brom dit?",
    steps: [
      tell(
        "'n Klank kom van iets wat tril.",
        "dit tril vinnig → 'n hoë, dun klank",
        "dit tril stadig → 'n lae, diep klank",
      ),
      tryOut("Jy laat meer van die liniaal uitsteek. Nou sien jy dit stadig swaai. Wat hoor jy?", [
        card("'n diep gebrom", true, "Ja. Meer daarvan moet beweeg, en daarom tril dit stadig."),
        card("'n dun gepiep", false, "Kyk na die liniaal. Is dit nou vinnig of stadig?"),
      ]),
      tryOut("'n Muskiet klap sy vlerke vinniger as 'n by. Watter een klink dunner?", [
        card("die by", false, "Bye brom diep. Wie se vlerke is vinniger?"),
        card("die muskiet", true, "Ja. Vinnige vlerke, 'n dun klank."),
      ]),
      tell("Nou jou vraag. Watter een tril vinnig, en watter een stadig?"),
    ],
    another: [
      tell(
        "Nog 'n manier: teken die klank as heuwels op papier.",
        "heuwels naby mekaar → vinnig",
        "breë heuwels → stadig",
      ),
      tryOut("Jy teken breë, lui heuwels. Wat sou jy neurie?", [
        card("iets dieps, soos 'n koei", true, "Ja. Die koei se klank tril stadig."),
        card(
          "iets duns, soos 'n fluitjie",
          false,
          "'n Fluitjie tril baie vinnig. Hoe na aan mekaar is sy heuwels?",
        ),
      ]),
      tell("Nou teken jy heuwels vir jou vraag. Watter s'n lê nader aan mekaar?"),
    ],
  },
  {
    kind: "sub-who-sounds",
    band: "4-7",
    prompt: "'Unie', 'uniform', 'universiteit': in al drie sit 'uni'. Wat kan dit beteken?",
    steps: [
      tell(
        "Lang woorde bestaan uit dele wat jou help.",
        "uni, eenheid → een",
        "solo → alleen",
        "kumul → ophoop",
        "anti → teenoor mekaar",
      ),
      tryOut("Vyftig mense klink asof hulle een mond het. Watter deel pas?", [
        card("uni", true, "Ja. Baie mense, maar een klank."),
        card("solo", false, "Hoeveel mense is besig? Is iemand alleen?"),
      ]),
      tryOut("Een trom begin speel. 'n Tweede kom by, en dan 'n derde. Watter deel pas?", [
        card("anti", false, "Staan hulle teenoor mekaar en wag hulle? Of kom hulle bo-op mekaar?"),
        card("kumul", true, "Ja. Die klanke hoop op, een bo-op die ander."),
      ]),
      tell(
        "Nou jou vraag. Wie maak 'n klank, en wanneer? Watter deel van 'n woord sê dit vir jou?",
      ),
    ],
    another: [
      tell(
        "Nog 'n manier: gee elke groep sy eie ry op papier. Kleur dit as daardie groep 'n klank maak.",
      ),
      tryOut("Jy kleur ry 1, dan ry 2, dan ry 1, dan ry 2. Wat doen die groepe?", [
        card("hulle wag vir mekaar", true, "Ja. As een 'n klank maak, is die ander stil."),
        card(
          "hulle maak almal tegelyk klank",
          false,
          "Kyk na ry 2 terwyl ry 1 kleur het. Is daar enige kleur?",
        ),
      ]),
      tell(
        "Nou teken jy die rye vir jou vraag. Waar is daar op dieselfde tyd kleur in meer as een ry?",
      ),
    ],
  },
  {
    kind: "sub-from-middle",
    band: "4-7",
    prompt: "Kyk van die kant af na 'n fietswiel. Waar begin die speke?",
    steps: [
      tell("Party patrone begin by een punt en gaan na alle kante toe uit, soos daardie speke."),
      tryOut("Jy laat val 'n klip in 'n stil dam. Hoe beweeg die kringe?", [
        card("van een punt af na buite", true, "Ja. Hulle gaan ewe ver na alle kante toe."),
        card(
          "van links na regs",
          false,
          "Kyk in jou gedagtes van bo af. Waar het die klip ingeval?",
        ),
      ]),
      tryOut("Jy sien 'n ry bakstene in 'n muur. Is daar een punt waar alles begin?", [
        card("ja, in die middel", false, "Volg die ry met jou vinger. Draai die stene om 'n punt?"),
        card("nee, dit loop net aan", true, "Ja. Dit gaan in een rigting aan."),
      ]),
      tell("Nou jou vraag. Is daar 'n middel, en gaan alles daarvandaan uit?"),
    ],
    another: [
      tell("Nog 'n manier: vou 'n ronde stuk papier soos 'n sny pizza."),
      tryOut("Jy knip een stukkie uit die rand en maak die papier oop. Wat sien jy?", [
        card("dieselfde gaatjie reg rondom", true, "Ja. Elke sny lyk soos die volgende een."),
        card("een gaatjie aan een kant", false, "Deur hoeveel lae het jy geknip?"),
      ]),
      tell("Nou vou jy jou vraag in jou gedagtes. Is al die snye eenders?"),
    ],
  },
  {
    kind: "sub-animal-needs",
    band: "4-7",
    prompt:
      "Koeie staan in 'n trok in 'n lang verkeersknoop. Dit is bloedig warm. Wat kan hulle nie doen nie?",
    steps: [
      tell(
        "'n Vry dier gaan soek wat hy nodig het. Een wat toegemaak is, kan nie.",
        "Is hy dors, honger of warm?",
        "Is hy moeg of siek? Het hy pyn?",
        "Wie moet daarna kyk?",
      ),
      tryOut("Die bak in 'n papegaai se hok het omgeval. Wat kan die papegaai doen?", [
        card("rivier toe vlieg", false, "Kyk na die hok se deur. Kan hy uit?"),
        card("net vir iemand wag", true, "Ja. Iemand moet dus elke dag kyk."),
      ]),
      tryOut("'n Perd loop mank, en hy moet nog 'n wedren hardloop. Wat het mense vergeet?", [
        card(
          "dat sy been seer is",
          true,
          "Ja. Hy kan dit nie vir ons sê nie, en daarom moet ons kyk.",
        ),
        card("dat hy wil wen", false, "Kyk hoe hy loop. Wat sê sy been?"),
      ]),
      tell("Nou jou vraag. Wat het die dier daar nodig, en kry hy dit?"),
    ],
    another: [
      tell(
        "Nog 'n manier: kyk soos 'n veearts, van bo tot onder.",
        "sy oë en sy vel",
        "sy pote en hoe hy loop",
        "die plek waar hy staan",
      ),
      tryOut(
        "'n Skaap met vuil wol oor sy oë loop teen 'n hek vas. Wat wys dat hy hulp nodig het?",
        [
          card("dat hy 'n skaap is", false, "Baie skape is gesond. Wat sien jy aan hierdie een?"),
          card(
            "die wol oor sy oë",
            true,
            "Ja. Hy kan nie sien nie, en hy kan nie self sy wol skeer nie.",
          ),
        ],
      ),
      tell("Nou kyk jy soos 'n veearts na die dier in jou vraag. Wat sien jy?"),
    ],
  },
  {
    kind: "sub-right-duty",
    band: "4-7",
    prompt: "Jy mag enige boek by die biblioteek leen. Wat moet jy vir die volgende kind doen?",
    steps: [
      tell(
        "'n Reg en 'n plig (verantwoordelikheid) hoort bymekaar. Maar jy verloor nooit die reg nie.",
        "my reg → wat ek moet kry",
        "my plig → wat ek doen sodat dit werk, vir my en vir ander",
      ),
      tryOut("Kinders het die reg om te speel. Iemand breek die swaai. Wie verloor iets?", [
        card("elke kind wat wil swaai", true, "Ja. Om die swaai op te pas, is dus 'n plig."),
        card("niemand nie", false, "Wie kom môre park toe? Wat kry hulle daar?"),
      ]),
      tryOut("Jy het die reg om te sê wat jy dink. Watter plig hoort daarby?", [
        card("om die hardste te praat", false, "Dan hoor niemand die ander nie. Wat is hulle reg?"),
        card("om ander te laat klaarpraat", true, "Ja. Hulle het dieselfde reg as jy."),
      ]),
      tell("Nou jou vraag. Wat kry die kind daar? Of wat doen die kind sodat dit werk?"),
    ],
    another: [
      tell("Nog 'n manier: hou jou twee hande uit. Een kry, en die ander help."),
      tryOut("In een hand lê die reg om te rus. Wat hoort in die ander een?", [
        card(
          "om stil te wees as ander slaap",
          true,
          "Ja. Jy kry rus, en jy help ander om ook te rus.",
        ),
        card("om snags harde musiek te speel", false, "Hoe rus die bure dan?"),
      ]),
      tell("Nou jou vraag. Wat lê in die hand wat kry, en wat in die hand wat help?"),
    ],
  },
  {
    kind: "sub-who-knows",
    band: "4-7",
    prompt: "Twee mense sê vir jou dit gaan Vrydag hael. Watter een glo jy?",
    steps: [
      tell(
        "Vra drie dinge voordat jy iets glo.",
        "Wie sê dit?",
        "Hoe kan hierdie persoon dit weet?",
        "Wil hierdie persoon iets aan my verkoop?",
      ),
      tryOut(
        "Een werk by die weerkantoor. Die ander een het 'n muntstuk opgeskiet. Wie kan dit weet?",
        [
          card("die een by die weerkantoor", true, "Ja. Daardie een meet dit, en kan jou wys hoe."),
          card(
            "die een met die muntstuk",
            false,
            "Wat weet 'n muntstuk van wolke? Wat het die ander een gedoen?",
          ),
        ],
      ),
      tryOut("'Ons sambrele hou jou gesond!' sê die sambreelwinkel. Waaraan dink jy eerste?", [
        card(
          "dit is gedruk, dus is dit waar",
          false,
          "Enigiemand kan iets druk. Wat wil die winkel hê?",
        ),
        card(
          "die winkel wil sambrele verkoop",
          true,
          "Ja. Vra dus iemand wat nie sambrele verkoop nie.",
        ),
      ]),
      tell("Nou jou vraag. Wie sê dit, en hoe kan daardie persoon dit weet?"),
    ],
    another: [
      tell("Nog 'n manier: wees 'n speurder. Skryf 'n naam langs elke leidraad."),
      tryOut("'n Papier sonder 'n naam sê: 'Môre geen skool nie.' Wat doen 'n speurder?", [
        card(
          "bly by die huis",
          false,
          "En as iemand 'n grap gemaak het? Wie kan dit regtig vir jou sê?",
        ),
        card("bel die skool", true, "Ja. Jy gaan na iemand wat regtig weet."),
      ]),
      tell("Nou is jy 'n speurder in jou vraag. Waar kan jy dit nagaan?"),
    ],
  },
  {
    kind: "sub-finger-text",
    band: "4-7",
    prompt:
      "'Jabu het in 'n plas getrap. Hy het met een nat skoen huis toe geloop.' Hoekom was die skoen nat?",
    steps: [
      tell("Lees eers die vraag. Soek dan die antwoord in die teks, en nie net in jou kop nie."),
      tryOut("Watter woorde in die teks sê vir jou hoekom?", [
        card("'in 'n plas getrap'", true, "Ja. Sit jou vinger daar: dit is jou bewys."),
        card("'huis toe geloop'", false, "Dit het later gebeur. Wat het die skoen nat gemaak?"),
      ]),
      tryOut("'Jabu se ma was kwaad.' Sê die teks dit?", [
        card("ja", false, "Sit jou vinger op die woorde. Is hulle daar?"),
        card("nee", true, "Reg. Jy kan dit dink, maar dit staan nie daar nie."),
      ]),
      tell("Nou jou vraag. Sit jou vinger op die woorde wat die antwoord gee."),
    ],
    another: [
      tell("Nog 'n manier: teken die teks as 'n klein strokiesprent, een prent vir elke sin."),
      tryOut("Jy teken Jabu op pad huis toe. Wat moet in jou prent wees?", [
        card(
          "een droë skoen en een nat een",
          true,
          "Ja. Net een skoen was nat, en die ander een was dus droog.",
        ),
        card("'n rooi fiets", false, "Wie het jou van 'n fiets vertel? Kyk na die teks."),
      ]),
      tell("Nou teken jy die teks van jou vraag. Watter antwoord kan jy in jou prente sien?"),
    ],
  },
  {
    kind: "sub-skill-seen",
    band: "4-7",
    prompt: "Pieter pak sy spykers in flesse, van klein tot groot. Wat sê dit vir jou oor sy werk?",
    steps: [
      tell(
        "Kyk na wat iemand doen.",
        "Wat presies doen hierdie persoon?",
        "Waarin moet jy goed wees om dit te doen?",
      ),
      tryOut("Waarin moet Pieter goed wees om so te sorteer?", [
        card("om orde te hou", true, "Ja. Jy kan dit sien in wat hy doen."),
        card("om vinnig te hardloop", false, "Hardloop hy êrens heen? Kyk na die flesse."),
      ]),
      tryOut("Rina verduidelik die pad vir besoekers totdat hulle knik. Waarin is sy goed?", [
        card("om dinge duidelik te maak", true, "Ja. Hulle knik omdat hulle haar verstaan."),
        card("om swaar goed op te tel", false, "Wat gebruik sy: haar arms, of haar woorde?"),
      ]),
      tell("Nou jou vraag. Wat doen elke persoon? Waarin moet jy daarvoor goed wees?"),
    ],
    another: [
      tell("Nog 'n manier: haal weg wat die persoon doen, en kyk wat verkeerd loop."),
      tryOut("By 'n stalletjie sluit niemand meer saans die deur nie. Wat loop verkeerd?", [
        card(
          "die stalletjie word te netjies",
          false,
          "Dink aan die goed daarbinne. Wie kan daarby kom?",
        ),
        card("goed raak weg", true, "Ja. Om goed op te pas, was dus 'n belangrike vaardigheid."),
      ]),
      tell("Nou haal jy dit in jou vraag weg. Wat loop verkeerd? Waarvoor was dit dus goed?"),
    ],
  },
  {
    kind: "sub-show-helpers",
    band: "4-7",
    prompt:
      "In die toneelstuk moet dit begin sneeu. Wie dink dit uit, en wie laat dit vanaand sneeu?",
    steps: [
      tell(
        "Baie mense help met 'n vertoning. Vra twee dinge.",
        "Word dit vooraf uitgedink, of vanaand gedoen?",
        "Waarmee werk hierdie persoon?",
      ),
      tryOut("'n Vrou het weke gelede die sneeu geteken. Wat was haar werk?", [
        card("om dit uit te dink", true, "Ja. Ander kan nou maak wat sy geteken het."),
        card(
          "om dit vanaand te laat sneeu",
          false,
          "Sy het dit weke gelede geteken. Wie is vanaand besig?",
        ),
      ]),
      tryOut("'n Man laat vanaand papiersneeu van bo af val. Wat moet hy baie goed weet?", [
        card("die regte oomblik", true, "Ja. Sneeu wat te gou val, bederf die storie."),
        card("die prys van 'n kaartjie", false, "Help dit die sneeu? Wanneer moet dit val?"),
      ]),
      tell("Nou jou vraag. Is dit uitdink of doen? Waarmee werk hierdie persoon?"),
    ],
    another: [
      tell("Nog 'n manier: een helper is vanaand siek. Kyk wat verkeerd loop."),
      tryOut("Die man by die gordyntou bly by die huis. Wat sien die gehoor?", [
        card("'n gordyn wat toe bly", true, "Ja. So weet jy wat sy werk was."),
        card("akteurs sonder woorde", false, "Leer die akteurs hul woorde by die tou?"),
      ]),
      tell("Nou laat jy iemand in jou vraag by die huis bly. Wat loop dan verkeerd?"),
    ],
  },
  {
    kind: "sub-last-row",
    band: "4-7",
    prompt: "'n Akteur kniel agter 'n hoë tafel. Wat sien 'n man in die agterste ry?",
    steps: [
      tell(
        "Gaan sit in jou gedagtes in die agterste ry.",
        "Wat sien ek van hier af?",
        "Wat hoor ek?",
        "Waarheen gaan my oë?",
      ),
      tryOut("Wat sien die man van die akteur?", [
        card("net die tafel", true, "Ja. Die akteur moet dus agter die tafel uitkom."),
        card(
          "die akteur se hele gesig",
          false,
          "Die tafel is hoog. Trek 'n lyn van sy oog na die akteur.",
        ),
      ]),
      tryOut(
        "Almal op die verhoog staan stil. Een meisie lig stadig 'n lamp op. Waarheen gaan jou oë?",
        [
          card("na die gordyn", false, "Wat beweeg? Wat is anders as die res?"),
          card("na die lamp", true, "Ja. Wat anders as die res is, trek jou oog."),
        ],
      ),
      tell("Nou jou vraag. Sit in die agterste ry. Wat sien jy, en wat sien jy nie?"),
    ],
    another: [
      tell("Nog 'n manier: maak met jou vingers 'n kamera en loop om die verhoog."),
      tryOut("Van 'n hoë sitplek af kry jou kamera net hoede. Wat moet die akteurs verander?", [
        card("waarheen hulle kyk", true, "Ja. Dan kry die kamera daar bo ook gesigte."),
        card(
          "die naam van die toneelstuk",
          false,
          "Sou dit vir jou 'n gesig wys? Wat is fout in jou video?",
        ),
      ]),
      tell(
        "Nou kyk jy deur die kamera na jou vraag. Van watter sitplek af is dit nog nie duidelik nie?",
      ),
    ],
  },
  {
    kind: "sub-stage-clue",
    band: "4-7",
    prompt: "Die gordyn gaan oop. Daar is sand op die verhoog, en 'n kameel brul. Waar is jy?",
    steps: [
      tell("Die gehoor weet net wat hulle sien en hoor. Die akteurs moet dus leidrade gee."),
      tryOut("Die sand bly, maar nou hoor jy golwe en seevoëls. Wat het verander?", [
        card("die plek", true, "Ja. Een klank, en ons is by die see."),
        card("die akteurs se name", false, "Jy hoor golwe. Waar hoor 'n mens dit?"),
      ]),
      tryOut(
        "Op die tafel staan 'n telefoon met 'n draaiskyf en 'n koord. Wat sê daardie leidraad?",
        [
          card(
            "dit reën",
            false,
            "Sou 'n foon dit vir jou sê? Wanneer het die meeste mense so 'n foon gehad?",
          ),
          card("dit is lank gelede", true, "Ja. Een ou ding neem ons terug in die tyd."),
        ],
      ),
      tell("Nou jou vraag. Watter leidrade sien of hoor jy? Wat sê hulle vir jou?"),
    ],
    another: [
      tell("Nog 'n manier: haal een leidraad weg en vra die gehoor weer."),
      tryOut("Geen kameel en geen klank nie: daar is net sand. Wat weet die gehoor nou?", [
        card("minder as tevore", true, "Ja. Dit kan 'n strand, 'n woestyn of 'n bouperseel wees."),
        card("net soveel", false, "Waar kry 'n mens sand? Tel die plekke."),
      ]),
      tell("Nou haal jy die leidrade in jou vraag een vir een weg. Watter een kort jy die meeste?"),
    ],
  },
];
