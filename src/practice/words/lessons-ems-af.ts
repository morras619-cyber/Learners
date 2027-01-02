/**
 * DRAFT lessons for Economic and Management Sciences, Grade 7, Afrikaans, 2 January 2027: one way of
 * thinking each, for several questions (the lists are in kinds-sub.ts). The examples are our own. A
 * teacher must check each one.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";

export const EMS_LESSONS_AF: WordLesson[] = [
  {
    kind: "sub-swot-box",
    band: "4-7",
    prompt:
      "Busse gaan nie meer naby 'n goeie kleremaker stop nie. Wat is sy eie, en wat kom van buite?",
    steps: [
      tell(
        "Vra twee dinge oor elke feit.",
        "Is dit binne? → hy kan dit self verander",
        "Is dit buite? → dit gebeur rondom hom",
        "Help dit hom, of skaad dit hom?",
      ),
      tryOut("Die kleremaker se naaimasjien breek kort-kort. Waar hoort dit?", [
        card("binne", true, "Ja. Dit is sy eie masjien, en hy kan dit laat regmaak."),
        card("buite", false, "Wie se masjien is dit? Wie kan iets daaraan doen?"),
      ]),
      tryOut("Die winter kom vroeg, en mense soek jasse. Wat is dit vir die kleremaker?", [
        card("iets wat hom skaad", false, "Wat doen mense as hulle jasse soek? Dink aan sy werk."),
        card(
          "iets wat hom help",
          true,
          "Ja. En dit kom van buite: hy het nie die winter gemaak nie.",
        ),
      ]),
      tell("Nou jou vraag. Binne of buite? Help dit, of skaad dit?"),
    ],
    another: [
      tell(
        "Nog 'n manier: teken vier blokke.",
        "binne, help → S (sterkpunt)",
        "binne, skaad → W (swakpunt)",
        "buite, help → O (geleentheid)",
        "buite, skaad → T (bedreiging)",
      ),
      tryOut("Die kleremaker werk vinnig en netjies. Watter blok?", [
        card("binne, help", true, "Ja. Dit is sy eie, en dit help hom. Dit gaan dus in blok S."),
        card(
          "buite, skaad",
          false,
          "Daardie blok is vir moeilikheid van buite. Wie se hande werk so goed?",
        ),
      ]),
      tell("Nou sit jy elke feit van jou vraag in 'n blok. Watter letter staan daar?"),
    ],
  },
  {
    kind: "sub-cost-moves",
    band: "4-7",
    prompt: "'n Taxi ry een rit, of vyf ritte. Watter koste groei saam met die ritte?",
    steps: [
      tell(
        "Vra een ding: as ek nog een doen, moet ek meer betaal?",
        "ja → 'n koste wat verander (veranderlik)",
        "nee → 'n koste wat bly (vas)",
      ),
      tryOut("Die petrol: wat gebeur daarmee by elke rit?", [
        card(
          "meer ritte, meer petrol om voor te betaal",
          true,
          "Ja. Petrol is dus 'n koste wat verander.",
        ),
        card(
          "dit bly dieselfde",
          false,
          "Vyf ritte is verder as een. Wat gebruik die enjin op pad?",
        ),
      ]),
      tryOut("Die naam is een keer op die deur geverf. Wat doen vyf ritte aan daardie koste?", [
        card("dit word vyf keer soveel", false, "Kom die verwer ná elke rit terug?"),
        card("niks", true, "Ja. Dit is een keer betaal, al ry hy hoe baie."),
      ]),
      tell("Nou jou vraag. Maak of verkoop in jou kop nog een. Moet jy daardie koste weer betaal?"),
    ],
    another: [
      tell(
        "Nog 'n manier: teken elke koste as 'n lyn, van min na baie.",
        "'n plat lyn → dit bly",
        "'n lyn wat klim → dit verander",
      ),
      tryOut("Jy maak vlieërs. Elke vlieër kry sy eie bol tou. Watter lyn is die tou?", [
        card("die plat lyn", false, "Tien vlieërs: hoeveel bolle tou? En twintig vlieërs?"),
        card("die lyn wat klim", true, "Ja. Meer vlieërs, meer tou, meer geld."),
      ]),
      tell("Nou teken jy die koste in jou vraag. Watter lyne klim?"),
    ],
  },
  {
    kind: "sub-sees-gap",
    band: "4-7",
    prompt: "By die stasie is almal se skoene ná die reën vol modder. Wat kan iemand daarmee doen?",
    steps: [
      tell(
        "Iemand wat 'n besigheid begin, doen drie dinge.",
        "sien raak wat mense kortkom",
        "sit geld en werk in",
        "kan iets wen, en kan ook verloor",
      ),
      tryOut(
        "Nomsa maak vir 'n baas skoene skoon, elke dag vir dieselfde loon. Vandag kom niemand nie. Wie verloor geld?",
        [
          card("Nomsa", false, "Sy kry haar loon. Wie betaal dit, sonder kliënte?"),
          card("die baas", true, "Ja. Die baas het 'n kans gewaag, nie Nomsa nie."),
        ],
      ),
      tryOut(
        "Nomsa koop haar eie borsels en maak haar eie skoenstalletjie oop. Wie waag nou 'n kans?",
        [
          card("Nomsa", true, "Ja. Nou is dit haar plan, haar geld en haar wins."),
          card("haar ou baas", false, "Wie het vir die borsels betaal? Wie se stalletjie is dit?"),
        ],
      ),
      tell("Nou jou vraag. Wie sien raak wat mense kortkom, en wie begin iets van hul eie?"),
    ],
    another: [
      tell("Nog 'n manier: stap in 'n straat af en skryf neer wat nie daar is nie."),
      tryOut("Mense wag 'n uur vir die bus, en daar is geen sitplek nie. Wat skryf jy?", [
        card("iemand kan stoele verhuur", true, "Ja. Wat mense kortkom, kan 'n besigheid word."),
        card(
          "mense moet maar staan",
          false,
          "Dan begin niemand iets nie. Waarvoor sal hulle graag betaal?",
        ),
      ]),
      tell("Nou stap jy deur jou vraag. Wat kom mense daar kort, en wie doen iets daaraan?"),
    ],
  },
  {
    kind: "sub-make-sell-do",
    band: "4-7",
    prompt: "Een vrou maak lere, een verkoop lere, en een maak dakke skoon. Hoe verdien elkeen?",
    steps: [
      tell(
        "Vra wat met die ding gebeur.",
        "gemaak → materiaal word iets nuuts",
        "gekoop en verkoop → dit bly soos dit is",
        "vir jou gedoen → jy kry hulp, nie 'n ding nie",
      ),
      tryOut("Die derde vrou maak jou dak skoon. Wat kry jy van haar?", [
        card("werk wat my help", true, "Ja. Jy betaal vir wat sy doen, en nie vir 'n ding nie."),
        card("'n leer", false, "Die leer gaan saam met haar huis toe. Waarvoor het jy betaal?"),
      ]),
      tryOut("Die tweede vrou kry tien lere van 'n fabriek. Wat doen sy met hulle?", [
        card("sy bou hulle", false, "Hulle was al lere toe hulle daar aankom. Het iets verander?"),
        card(
          "sy gee hulle aan soos hulle is",
          true,
          "Ja. Sy verdien omdat sy hulle vir meer verkoop.",
        ),
      ]),
      tell("Nou jou vraag. Word iets gemaak, net weer verkoop, of vir iemand gedoen?"),
    ],
    another: [
      tell("Nog 'n manier: laat die ding sy eie storie vertel."),
      tryOut(
        "'n Tafel sê: 'Gister was ek 'n plank in hierdie einste winkel.' Wat gebeur in die winkel?",
        [
          card(
            "dinge word daar gemaak",
            true,
            "Ja. 'n Plank het ingegaan, en 'n tafel het uitgekom.",
          ),
          card(
            "dinge word net weer verkoop",
            false,
            "Dan sou dit gister ook al 'n tafel gewees het.",
          ),
        ],
      ),
      tell(
        "Nou laat jy die ding in jou vraag praat. Wat was dit voorheen? Of is daar geen ding nie?",
      ),
    ],
  },
  {
    kind: "sub-own-owe",
    band: "4-7",
    prompt:
      "Lwazi het 'n kitaar en R50. Hy moet nog vir sy tante R30 teruggee. Wat is regtig syne?",
    steps: [
      tell(
        "Twee woorde vir twee soorte dinge.",
        "bate → ek het dit, en dit is geld werd",
        "las → ek moet dit nog betaal",
      ),
      tryOut("Wat hy nog vir sy tante moet gee: watter soort is dit?", [
        card("'n las", true, "Ja. Dit is skuld. Hy moet dit nog betaal."),
        card("'n bate", false, "Hou hy dit, of moet hy dit nog betaal?"),
      ]),
      tryOut("Hy gee vir sy tante haar R30. Wat is oor?", [
        card("die kitaar en R80", false, "Kry hy R30, of gee hy dit weg?"),
        card("die kitaar en R20", true, "Ja. Dit is regtig syne."),
      ]),
      tell("Nou jou vraag. Het die persoon dit, of moet die persoon dit nog betaal?"),
    ],
    another: [
      tell(
        "Nog 'n manier: maak twee hopies op die vloer.",
        "links → alles wat ek het",
        "regs → 'n briefie vir elke skuld",
      ),
      tryOut(
        "'n Nuwe briefie kom regs by, en links bly dieselfde. Hoe gaan dit nou met Lwazi se geld?",
        [
          card("beter", false, "Wat moet hy eendag met daardie briefie doen?"),
          card("slegter", true, "Ja. Hy het dieselfde goed, maar hy moet meer betaal."),
        ],
      ),
      tell("Nou maak jy die twee hopies vir jou vraag. Wat lê links, en wat lê regs?"),
    ],
  },
  {
    kind: "sub-money-works",
    band: "4-7",
    prompt: "Jy plant een boontjie, en jy sit een boontjie in 'n fles. Wat het jy volgende somer?",
    steps: [
      tell(
        "Geld is 'n bietjie soos die twee boontjies.",
        "in die fles → dit bly soos dit is",
        "aan die werk → dit kan meer word, of wegraak",
      ),
      tryOut("Ouma koop drie henne en verkoop die eiers. Wat doen haar geld?", [
        card("dit werk", true, "Ja. Elke week kom daar 'n bietjie na haar toe terug."),
        card("dit lê stil", false, "Wat kry sy van die henne, week ná week?"),
      ]),
      tryOut("'n Jakkals vang twee van die henne. Wat wys dit?", [
        card(
          "dat Ouma nooit weer mag probeer nie",
          false,
          "Een slegte nag is nie die einde nie. Wat kan gebeur met geld wat werk?",
        ),
        card(
          "dat geld wat werk, ook verlore kan gaan",
          true,
          "Ja. Dink dus eers, en moenie alles gebruik wat jy het nie.",
        ),
      ]),
      tell("Nou jou vraag. Lê die geld stil, of werk dit? Wat kan verkeerd loop?"),
    ],
    another: [
      tell(
        "Nog 'n manier: vra by elke ding waarvoor jy betaal: wie betaal my volgende jaar terug?",
      ),
      tryOut("Jy koop 'n groot roomys. Wie betaal jou volgende jaar daarvoor?", [
        card("niemand", true, "Ja. Jy het dit geniet, en die geld is weg."),
        card("die winkel", false, "Skuld die winkel jou daarna nog iets?"),
      ]),
      tryOut("Jy koop 'n kamera en neem foto's by troues. En nou?", [
        card("niemand", false, "Dink aan die bruidspare. Wat gee hulle jou vir die foto's?"),
        card("die mense wat trou", true, "Ja. Die kamera help om geld terug te bring."),
      ]),
      tell("Nou vra jy dit oor jou vraag. Wie betaal die persoon terug, en wanneer?"),
    ],
  },
  {
    kind: "sub-take-turns-save",
    band: "4-7",
    prompt:
      "Vyf vriende wil elkeen 'n kruiwa hê. Alleen kan niemand genoeg spaar nie. Wat kan hulle saam doen?",
    steps: [
      tell(
        "Hulle maak saam 'n plan.",
        "elke maand sit elkeen R100 in",
        "dit is R500 altesaam",
        "elke maand kry 'n ander vriend die R500",
      ),
      tryOut("Sam is eerste en kry R500. Wat moet hy volgende maand doen?", [
        card("weer R100 insit", true, "Ja. As hy ophou, kry die ander minder as hy."),
        card("ophou, want hy het sy geld", false, "Wat kry die ander vier dan?"),
      ]),
      tryOut("Wie se geld het Sam gekry?", [
        card("geld van 'n groot winkel", false, "Het 'n winkel iets ingesit? Kyk na die plan."),
        card("sy eie en sy vriende se geld", true, "Ja. Dink nou: en as een van hulle ophou?"),
      ]),
      tell("Nou jou vraag. Wie sit geld in, wie kry dit, en wat hou die plan aan die gang?"),
    ],
    another: [
      tell("Nog 'n manier: speel dit met vyf vriende, 'n bak en 'n klompie klippies."),
      tryOut(
        "Elkeen sit 'n klippie in, en een kry die bak. Hoeveel keer het elkeen ná vyf rondtes die bak gehad?",
        [
          card("een keer", true, "Ja. En elkeen het vyf klippies ingesit en vyf gekry."),
          card("vyf keer", false, "Net een kry dit elke rondte. Tel die rondtes."),
        ],
      ),
      tell("Nou speel jy jou vraag met klippies. Wat loop verkeerd as een van julle wegbly?"),
    ],
  },
  {
    kind: "sub-advert-reach",
    band: "4-7",
    prompt: "Jy het vier ryhoede om te verkoop. Waar sit jy die advertensie?",
    steps: [
      tell(
        "Dink eers aan die persoon, en dan aan die plek.",
        "Wie moet dit sien of hoor?",
        "Waar is hierdie mense?",
        "Kan ek dit betaal?",
      ),
      tryOut("Wie koop 'n ryhoed, en waar is hulle?", [
        card("mense by die stalle", true, "Ja. Daar het almal wat kyk, dalk 'n hoed nodig."),
        card("mense by die swembad", false, "Wat het hulle nodig om te swem? Wie sit op 'n perd?"),
      ]),
      tryOut("'n Advertensie oor die hele land kos meer as jou vier hoede. Wat doen jy?", [
        card("ek betaal dit, want meer is beter", false, "Tel: wat het jy daarna oor?"),
        card("ek kies iets kleiner", true, "Ja. Jy het net vier mense nodig."),
      ]),
      tell("Nou jou vraag. Wie moet daarvan weet, en wat bereik hulle?"),
    ],
    another: [
      tell("Nog 'n manier: wees een dag lank die kliënt, van die oggend tot die aand."),
      tryOut("Jy is 'n bakker. Jy werk snags met jou hande in die deeg. Wat kan jou bereik?", [
        card("'n stem in die kamer", true, "Ja. Jou ore is vry, al is jou hande besig."),
        card("'n plakkaat in die straat", false, "Jy is binne, en dit is donker. Wat is nog vry?"),
      ]),
      tell("Nou is jy die kliënt in jou vraag. Waar is jy, en wat sien of hoor jy?"),
    ],
  },
  {
    kind: "sub-true-advert",
    band: "4-7",
    prompt:
      "'n Advertensie wys 'n fiets met 'n klokkie. Jy pak dit uit, en daar is geen klokkie nie. Wat was fout?",
    steps: [
      tell(
        "Sit twee dinge langs mekaar.",
        "wat die advertensie my laat dink",
        "wat ek regtig kry",
        "Is dit dieselfde? Dan is dit eerlik.",
      ),
      tryOut(
        "'Hierdie gom maak alles heel!' Jou koppie val weer uitmekaar. Wat was fout met die advertensie?",
        [
          card(
            "dit het te veel belowe",
            true,
            "Ja. Wat dit gesê het, was nie wat jy gekry het nie.",
          ),
          card(
            "sy letters was te groot",
            false,
            "Groot letters breek nie 'n koppie nie. Wat het dit belowe?",
          ),
        ],
      ),
      tryOut("'n Briefie sê net: 'Mooi goed!' Wat kom 'n koper nog kort?", [
        card(
          "niks, want dit is kort",
          false,
          "Probeer nou iets koop. Waarheen gaan jy, en met hoeveel geld?",
        ),
        card("amper alles", true, "Ja. Wat is dit, waar is dit, en hoeveel kos dit?"),
      ]),
      tell("Nou jou vraag. Wat sou 'n koper dink, en wat sou 'n koper regtig kry?"),
    ],
    another: [
      tell("Nog 'n manier: wees die koper, met jou geld in jou hand."),
      tryOut("'Twee bokke, R900 elk, mnr. Nel, Plaas 6.' Kan jy gaan koop?", [
        card("ja, ek weet genoeg", true, "Ja. Jy weet wat, hoeveel en waar."),
        card("nee, dit is te eenvoudig", false, "Wat moet jy nog weet voordat jy gaan?"),
      ]),
      tell("Nou is jy die koper in jou vraag. Sou jy genoeg weet? Sou jy daarna bedrieg voel?"),
    ],
  },
  {
    kind: "sub-machine-helps",
    band: "4-7",
    prompt: "'n Wasmasjien dreun in die hoek. Wie se werk doen dit?",
    steps: [
      tell(
        "Vra drie dinge oor 'n masjien of gereedskap.",
        "Wie het dit vroeër met die hand gedoen?",
        "Wat gaan nou gouer of beter?",
        "Wat moet mense daarvoor leer?",
      ),
      tryOut("Met die hand vat al daardie wasgoed 'n hele oggend. Wat gee die masjien vir mense?", [
        card("tyd vir ander dinge", true, "Ja. Die masjien werk, en hulle kan iets anders doen."),
        card("meer wasgoed met die hand", false, "Wat doen die masjien intussen?"),
      ]),
      tryOut("Die masjien gaan staan en die vloer word nat. Wat wys dit?", [
        card(
          "dat niemand skoon klere nodig het nie",
          false,
          "Die klere is nog vuil. Wat het die masjien nou nodig?",
        ),
        card("dat 'n masjien sorg nodig het", true, "Ja. Iemand moet dit kan regmaak."),
      ]),
      tell("Nou jou vraag. Watter werk neem die masjien of gereedskap oor, en hoe help dit?"),
    ],
    another: [
      tell("Nog 'n manier: skakel een dag lank alles af, en kyk."),
      tryOut("By die kliniek is die rekenaar af. Hoe kry die verpleër jou kaart?", [
        card(
          "hy soek deur hope papier",
          true,
          "Ja. So sien jy wat die rekenaar vir hom gedoen het.",
        ),
        card("hy kry dit gouer as ooit", false, "Waar is al die name nou? Hoe soek hy?"),
      ]),
      tell("Nou skakel jy dit in jou vraag af. Wat word stadig of swaar?"),
    ],
  },
  {
    kind: "sub-same-start",
    band: "4-7",
    prompt:
      "Twee kinders hardloop 'n wedloop. Een moet tien treë agter die ander een begin. Is die wenner regtig vinniger?",
    steps: [
      tell(
        "Kyk na die begin voordat jy na die wenner kyk. Nie almal in 'n land begin by dieselfde streep nie.",
      ),
      tryOut("Hoe maak jy hierdie wedloop regverdig?", [
        card(
          "sê vir die laaste een om harder te probeer",
          false,
          "Sy hardloop so vinnig as sy kan. Wat is vir haar anders?",
        ),
        card("laat albei by een streep begin", true, "Ja. Dan sien jy wat elkeen kan doen."),
      ]),
      tryOut(
        "Een dorp het 'n biblioteek, en die volgende dorp het nie een nie. Wie kry die beste begin met lees?",
        [
          card(
            "kinders in die dorp met boeke",
            true,
            "Ja. Die ander kinders is net so slim, maar hulle kry dikwels minder boeke.",
          ),
          card(
            "dit maak geen verskil nie",
            false,
            "Waar kry 'n kind sonder 'n biblioteek 'n nuwe boek?",
          ),
        ],
      ),
      tell(
        "Nou jou vraag. Trek dit die beginstrepe uitmekaar, of bring dit hulle nader aan mekaar?",
      ),
    ],
    another: [
      tell("Nog 'n manier: dink aan twee lere teen 'n muur."),
      tryOut("Die onderste sporte van een leer is weg. Wat help daardie klimmer?", [
        card("sit die sporte terug", true, "Ja. Nou kan albei begin klim."),
        card("skree: klim!", false, "Waar moet die eerste voet trap?"),
      ]),
      tell("Nou jou vraag. Haal dit sporte uit 'n leer, of sit dit sporte in?"),
    ],
  },
  {
    kind: "sub-close-or-far",
    band: "4-7",
    prompt: "In een hoë gebou woon 900 mense. Op een plaas woon nege. Wat is op elke plek moeilik?",
    steps: [
      tell(
        "Vra hoe na aan mekaar mense woon.",
        "baie, naby mekaar → dinge raak vol",
        "min, ver uitmekaar → dinge is ver weg",
      ),
      tryOut("Elke huis het 'n waterpyp nodig. Waar is die pyp na elke huis die kortste?", [
        card("waar huise naby mekaar staan", true, "Ja. Een pyp gaan by baie deure verby."),
        card(
          "waar huise ver uitmekaar staan",
          false,
          "Teken die pyp van huis tot huis. Hoe lank is dit?",
        ),
      ]),
      tryOut("Almal wil op dieselfde tyd die hysbak gebruik. Waar sien jy dit?", [
        card("op die plaas met nege mense", false, "Hoeveel mense sou daar wag?"),
        card("in die gebou met 900 mense", true, "Ja. Daar is meer mense as plek in die hysbak."),
      ]),
      tell("Nou jou vraag. Kom dit van te veel mense naby mekaar, of van mense te ver uitmekaar?"),
    ],
    another: [
      tell(
        "Nog 'n manier: 'n kolletjie is 'n gesin, en 'n bladsy is die land. Teken twee bladsye.",
      ),
      tryOut(
        "Tien kolletjies lê oor die hele bladsy, en een kruisie is die biblioteek. Wat lê tussenin?",
        [
          card("'n lang pad", true, "Ja. Die biblioteek is daar, maar ver weg."),
          card(
            "net 'n paar treë",
            false,
            "Meet van 'n kolletjie aan die rand van die bladsy af. Is dit naby?",
          ),
        ],
      ),
      tell(
        "Nou teken jy die bladsy vir jou vraag. Lê die kolletjies op 'n hoop, of ver van mekaar?",
      ),
    ],
  },
  {
    kind: "sub-map-photo",
    band: "4-7",
    prompt: "Jy teken 'n kaart vir 'n reis, en jy neem 'n foto op die reis. Watter een kom eerste?",
    steps: [
      tell(
        "Papiere oor geld is ook so.",
        "soos die kaart → vooraf: wat ek verwag",
        "soos die foto → agterna: wat gebeur het",
      ),
      tryOut("'n Briefie sê: 'R60 is betaal, 4 Mei.' Wanneer is dit geskryf?", [
        card(
          "nadat die geld oorhandig is",
          true,
          "Ja. Dit is soos die foto: dit wys wat gebeur het.",
        ),
        card("voordat iemand betaal het", false, "Kyk na die woorde 'is betaal'. Is dit al verby?"),
      ]),
      tryOut("'n Lys sê: 'Volgende week: verkoop 40 matte, koop wol.' Wanneer is dit geskryf?", [
        card(
          "nadat die 40 matte verkoop is",
          false,
          "Kyk na die eerste twee woorde. Is dit al verby?",
        ),
        card(
          "voordat iets verkoop is",
          true,
          "Ja. Dit is soos die kaart: dit wys die pad vorentoe.",
        ),
      ]),
      tell("Nou jou vraag. Gaan dit oor wat nog gaan gebeur, of oor wat klaar gebeur het?"),
    ],
    another: [
      tell(
        "Nog 'n manier: luister na die klein woordjies.",
        "'gaan', 'hoop om', 'volgende maand' → kom nog",
        "'het betaal', 'gister' → verby",
      ),
      tryOut("'Ek gaan twaalf stoele koop.' Hoeveel geld is al weg?", [
        card(
          "die prys van twaalf stoele",
          false,
          "Luister na die woord 'gaan'. Het dit al gebeur?",
        ),
        card("nog niks", true, "Ja. Tot nou toe is dit net 'n plan."),
      ]),
      tell("Nou soek jy sulke woorde in jou vraag. Wat sê hulle vir jou oor die papier?"),
    ],
  },
];
