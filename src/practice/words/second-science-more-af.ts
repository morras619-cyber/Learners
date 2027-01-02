/**
 * DRAFT second ways of explaining Natural Sciences ideas that had only one, Afrikaans, 2 January 2027
 * (see second-science-more-en.ts). Written as Afrikaans, not word for word from the English. A
 * teacher must confirm each one (open question 607).
 */
import { card, inOrder, tell, tryOut, type Card, type WordStep } from "./lesson";

const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});

export const SECOND_SCIENCE_MORE_AF: Record<string, WordStep[]> = {
  "Sou jy 'n braaipan van sjokolade maak? Hoekom nie?": [
    tell(
      "Nog 'n manier: ruil in jou gedagtes die materiale van twee dinge om. Kyk wat skeefloop.",
      "'n trui van staal",
      "'n ketel van wol",
    ),
    tryOut("Jy trek die staaltrui aan. Wat loop skeef?", [
      card(
        "Dit is 'n ou trui.",
        false,
        "Oud of nuut, dit is staal. Wat moet 'n trui doen as jy beweeg?",
      ),
      card(
        "Dit buig nie saam met my nie.",
        true,
        "Ja. Staal is 'n goeie materiaal, maar nie hiervoor nie.",
      ),
    ]),
    tryOut("Jy maak die ketel van wol vol water. Wat loop skeef?", [
      card(
        "Dit lek.",
        true,
        "Ja. Wol laat water deur, en dus kan dit nie 'n ketel se werk doen nie.",
      ),
      card(
        "Dit voel lekker.",
        false,
        "Dit is waar van wol. Maar wat moet 'n ketel met water doen?",
      ),
    ]),
    tell(
      "Geen materiaal is dus net goed of net sleg nie. Dit moet pas by die werk wat die ding doen.",
    ),
    tell(
      "Nou jy. Kies 'n simpel materiaal daarvoor. Wat loop skeef? Hoe moet die regte een dus wees?",
    ),
  ],
  "Jy roer fyngemaakte bordkryt in water, en dit word wit. Het die kryt opgelos?": [
    tell(
      "Nog 'n manier: gooi dit deur 'n skoon lap, soos jy tee deur 'n siffie gooi.",
      "Opgelos: niks bly agter nie, en die res is helder",
      "Nie opgelos nie: iets bly agter of dryf, of dit is troebel",
    ),
    tryOut("Nat teeblare gaan deur die lap. Wat kry jy?", [
      card(
        "blare op die lap",
        true,
        "Die blare het dus nie opgelos nie. Net hul kleur is in die water.",
      ),
      card("'n leë lap", false, "Kyk in 'n teepot. Die blare is nog daar as die tee op is."),
    ]),
    tryOut("Heuning wat lank in warm water geroer is, gaan deur. Wat bly op die lap?", [
      card(
        "klonte heuning",
        false,
        "Die heuning het so fyn versprei dat daar geen klont meer is nie.",
      ),
      card("niks", true, "Die heuning is in die helder water onder die lap. Dit het opgelos."),
    ]),
    tell("Jy kan teeblare heeldag roer, en die lap vang hulle steeds."),
    tell("Nou jy. Gooi dit in jou gedagtes deur die lap. Wat bly agter? Is die res helder?"),
  ],
  "Kaas word van melk gemaak. Waar het dit begin?": [
    tell(
      "Nog 'n manier: vat iets uit die wêreld weg. Kyk wat niemand dan meer kan maak nie.",
      "'n wêreld sonder plante",
      "'n wêreld sonder diere",
      "'n wêreld waar niemand in die grond grawe nie",
    ),
    tryOut("Daar is geen plante meer nie. Wat kan niemand meer maak nie?", [
      card("springmielies", true, "Ja. 'n Springmieliepit is 'n saad. Dit het dus gegroei."),
      card("'n diamant", false, "Geen plant het dit gemaak nie. Diamante lê diep in rots."),
    ]),
    tryOut("Nou is die plante terug, maar niemand mag grawe nie. Wat is nou weg?", [
      card("'n verekussing", false, "Vere kom van voëls. Niemand hoef daarvoor te grawe nie."),
      card("'n diamantring", true, "Ja. Iemand moet in die rots grawe om die diamant te kry."),
    ]),
    tell(
      "Nou jy. Vat plante weg, dan diere, dan die grawery. Wanneer kan niemand dit meer maak nie?",
    ),
  ],
  "Jy maak jou hande by 'n vuur warm. Waar staan jy?": [
    tell(
      "Nog 'n manier: maak of die Son 'n knop het, soos 'n radio.",
      "na die een kant: meer",
      "na die ander kant: minder",
    ),
    tryOut("Jy draai dit ver oop. 'n Voël wil uit 'n plas water drink. Wat gebeur?", [
      card("Die voël kry meer om te drink.", false, "'n Baie sterker Son droog die plas op."),
      card(
        "Die plas droog op, en die voël bly dors.",
        true,
        "Ja. Meer is nie beter nie. Lewende dinge het ook hul water nodig.",
      ),
    ]),
    tryOut("Jy draai dit amper toe. Wat word van spinasie, en van die slak wat dit eet?", [
      card(
        "Die spinasie hou op groei, en die slak ly honger.",
        true,
        "Ja. Eers kry die blare swaar, en dan dié wat hulle eet.",
      ),
      card("Net die spinasie voel dit.", false, "Die slak kry ook koud. En wat gaan hy eet?"),
    ]),
    tell("Nou jy. Draai die knop in jou vraag, of los dit net so. Wie voel dit?"),
  ],
  "In 'n donker kamer sien jy 'n kers en 'n spieël. Albei lyk helder. Wat is anders?": [
    tell(
      "Nog 'n manier: vra wat jy sou kry as jy daarheen kon reis.",
      "'n bol gas wat gloei, nêrens om te staan nie → 'n ster",
      "grond om op te staan, en snags donker → nie 'n ster nie",
    ),
    tryOut("Jy staan op Mars. Daar is rooi klippe, en saans word dit donker. Wat sê dit vir jou?", [
      card(
        "Mars is 'n ster.",
        false,
        "'n Ster gloei oral. Daar word dit nooit donker nie, en daar is geen grond nie.",
      ),
      card("Iets anders verlig Mars.", true, "Ja. As dit van daardie lig af wegdraai, is dit nag."),
    ]),
    tryOut("Maak een oog toe en hou jou duim op. Dit steek 'n hele boom weg. Hoekom?", [
      card("My duim is naby my.", true, "Ja. Wat naby is, lyk groot, en wat ver is, lyk klein."),
      card("My duim is groter.", false, "Stap na die boom toe en hou jou duim daarteen."),
    ]),
    tell("Nou jy. Gloei dit, of is daar grond en nag? En hoe ver weg is dit?"),
  ],
  "'n Slak het 'n harde dop. Beteken dit dat hy bene het?": [
    tell(
      "Nog 'n manier: dink aan 'n X-straalfoto, soos hulle by 'n hospitaal neem.",
      "Dit kyk dwarsdeur die buitekant en wys die bene.",
    ),
    tryOut("Hulle neem een van 'n muis. Wat kan jy sien?", [
      card(
        "glad niks nie",
        false,
        "'n Muis is klein, maar daar is bene in hom, van sy kop tot sy stert.",
      ),
      card(
        "'n lang ry klein beentjies",
        true,
        "Ja. Dié ry loop in die rug af. 'n Muis is dus 'n werweldier.",
      ),
    ]),
    tryOut("Nou neem hulle een van 'n garnaal. Sy buitekant is hard. Is daar bene op die foto?", [
      card(
        "nee, geen",
        true,
        "Dop 'n garnaal af: daar is net sagte vleis in. Hy is 'n ongewerwelde dier.",
      ),
      card(
        "ja, want hy voel hard",
        false,
        "Die harde deel is buite. Wat is binne as jy hom afdop?",
      ),
    ]),
    tell("Nou jy. Dink aan die X-straalfoto van hierdie dier. Is daar 'n ry beentjies op?"),
  ],
  "'n Padteken blink helder wanneer 'n motor in die donker aankom. Is daar 'n lamp in?": [
    tell("Nog 'n manier: volg die lig terug, van jou oog tot waar dit begin het.", "oog ← ? ← ?"),
    inOrder("Jy lees 'n boek by 'n lamp. Sit die lig se reis in volgorde.", [
      card("Die lamp maak lig.", true, "Ja. Hier begin dit."),
      card(
        "Die lig val op die bladsy.",
        true,
        "Die bladsy lê daar en word verlig.",
        "Waar kom hierdie lig vandaan? Begin daar.",
      ),
      card(
        "Die bladsy stuur dit na my oog.",
        true,
        "So sien jy die bladsy, met die lamp se lig.",
        "Het daar al lig by die bladsy gekom?",
      ),
    ]),
    tryOut("Iemand skakel die lamp af. Wat doen die bladsy?", [
      card(
        "Dit gloei nog 'n rukkie.",
        false,
        "Probeer dit in 'n donker kamer. 'n Bladsy hou geen lig nie.",
      ),
      card("Dit is dadelik donker.", true, "Ja. Dit het niks van sy eie gehad om te stuur nie."),
    ]),
    tell("Nou jy. Gaan terug van jou oog af. Is hierdie ding die lamp, of die bladsy?"),
  ],
  "Phobos is 'n klein maan van Mars. Watter een beweeg om die ander een?": [
    tell(
      "Nog 'n manier: swaai 'n sagte sokkie stadig aan 'n toutjie om jou. Swaartekrag werk soos die tou.",
      "jy, in die middel → die swaar een",
      "die sokkie → die ligte een",
    ),
    tryOut("Wie gaan om wie?", [
      card("Ek gaan om die sokkie.", false, "Kyk na jou voete. Jy het in die middel gebly."),
      card(
        "Die sokkie gaan om my.",
        true,
        "Ja. Jy is swaar, en jy hou vas. Die ligte sokkie moet in die rondte gaan.",
      ),
    ]),
    tryOut("Nou die tyd. Tel die volmane van een verjaardag tot die volgende. Hoeveel is daar?", [
      card(
        "twaalf of dertien",
        true,
        "So dikwels maak die Maan sy reis terwyl jy een jaar ouer word.",
      ),
      card("net een", false, "Kyk 'n paar weke later weer op. Dit is al weer vol."),
    ]),
    tell("Nou jy. Wie is in die middel, en wie gaan daarom? En hoe dikwels in 'n jaar?"),
  ],
  "'n Deur klap een keer toe. Langsaan boor iemand van die oggend tot die aand. Watter een is erger?":
    [
      tell(
        "Nog 'n manier: dink aan die binnekant van jou oor as gras, en aan klank as voete.",
        "'n sagte klank → ligte voete",
        "'n harde klank → swaar voete",
      ),
      tryOut("Een mens stap een keer oor die gras. Wat gebeur daarmee?", [
        card("Dit gaan dood.", false, "Kyk môre weer. Een paar voete is te min daarvoor."),
        card(
          "Dit buig, en staan weer op.",
          true,
          "Ja. Een klank, en dan is dit stil: so is die meeste dae.",
        ),
      ]),
      tryOut("'n Skare met swaar stewels stap elke dag heeldag daar. Wat gebeur?", [
        card(
          "Dit word 'n kaal paadjie.",
          true,
          "Ja. En stukkende deeltjies in 'n oor groei nie terug soos gras nie.",
        ),
        card(
          "Die gras word gewoond daaraan.",
          false,
          "Kyk na 'n paadjie na 'n kraan toe. Niks groei daar nie.",
        ),
      ]),
      tell("Nou jy. Is dit een paar voete, of heeldag 'n skare? Wat bly van die gras oor?"),
    ],
  "Hou jou knie reguit en probeer 'n trappie klim. Hoekom is dit so moeilik?": [
    tell(
      "Nog 'n manier: maak 'n arm van twee plat stokkies, 'n spykertjie en 'n toutjie.",
      "stokkies → bene van die geraamte",
      "die spykertjie waarom hulle draai → gewrig",
      "toutjie → spier",
    ),
    tryOut("Jy haal die toutjie af. Wat doen die arm?", [
      card(
        "Dit lig homself op.",
        false,
        "'n Stokkie kan nie besluit om te beweeg nie. Wat het dit laat beweeg?",
      ),
      card("Dit hang stil.", true, "Ja. Die stokkies makeer niks, maar niks trek hulle nie."),
    ]),
    tryOut("Die toutjie is terug, maar daar is gom aan die spykertjie. Jy trek. Wat gebeur?", [
      card("Die arm bly reguit.", true, "Ja. Iets trek, maar daar is geen plek wat kan draai nie."),
      card(
        "Die stokkie buig soos rubber.",
        false,
        "'n Stokkie is hard. Dit breek voordat dit buig.",
      ),
    ]),
    tell("Nou jy. Waaroor gaan jou vraag: die stokkies, die spykertjie of die toutjie?"),
  ],
  "'n Fossieltand is breed en plat. Wat het die dier geëet?": [
    tell(
      "Nog 'n manier: speel speurder. Jy kry een handskoen in die straat.",
      "Dit is baie klein.",
      "Dit het vyf vingers.",
      "Daar is blou verf aan.",
    ),
    tryOut("Wat mag jy sê?", [
      card(
        "Dit behoort aan 'n meisie met die naam Zinzi.",
        false,
        "Niks aan die handskoen sê vir jou 'n naam nie.",
      ),
      card("Dit pas waarskynlik 'n kind.", true, "Ja. Jy het dit vergelyk met hande wat jy ken."),
      card(
        "Ek mag niks sê nie.",
        false,
        "Jy was nie daar nie, maar die handskoen self sê vir jou iets.",
      ),
    ]),
    tryOut("Geen winkel verkoop meer sulke handskoene nie. Wat sê dit vir jou?", [
      card("Daar was nooit so een nie.", false, "Maar jy hou dit in jou hand."),
      card(
        "Mense het dit eens gemaak, en toe opgehou.",
        true,
        "Ja. Wat jy gekry het, wys dat dit eens daar was.",
      ),
    ]),
    tell("Nou jy. Jou fossiel is die handskoen. Wat ken jy wat so lyk? Wat weet jy nog nie?"),
  ],
  "Jy roer sout in die water vir die pap. Jy kan dit nie meer sien nie. Is dit weg?": [
    tell(
      "Nog 'n manier: maak 'n glas vol albasters, en strooi piepklein glaskraletjies daaroor.",
      "die albasters → water, van baie, baie naby gesien",
      "die kraletjies → wat jy daarin roer",
    ),
    tryOut("Jy skud die glas 'n bietjie. Waar gaan die kraletjies heen?", [
      card(
        "Hulle raak op.",
        false,
        "Gooi alles op 'n skinkbord uit. Al die kraletjies is nog daar.",
      ),
      card(
        "in die gaatjies, bo en onder",
        true,
        "Ja. Daar is plek tussen die albasters, tot heel onder.",
      ),
      card(
        "Hulle word albasters.",
        false,
        "Elke kraletjie bly 'n kraletjie, en elke albaster bly 'n albaster.",
      ),
    ]),
    tell(
      "Regte stukkies is veels te klein om te sien. Hulle beweeg aanhoudend, en dus bly niks op 'n hoop nie.",
    ),
    tell("Nou jy. Dink aan die albasters. Waar is dit wat opgelos het, en is dit nog dieselfde?"),
  ],
  "'n Pikkewyn swem in yskoue water. Hoekom verkluim dit nie?": [
    tell(
      "Nog 'n manier: vat 'n deel weg, en kyk wat die dier nie meer kan doen nie.",
      "'n mol sonder sy breë voorkloue",
    ),
    tryOut("Wat loop vir hierdie mol skeef?", [
      card("Hy kan nie grawe nie.", true, "Ja. Daardie kloue pas dus by 'n lewe onder die grond."),
      card(
        "Hy kan nie goed sien nie.",
        false,
        "Molle sien in elk geval sleg. Wat het die kloue vir hom gedoen?",
      ),
    ]),
    tryOut("Het een mol daardie kloue gekry omdat hy wou grawe?", [
      card(
        "Ja, want hy het hard probeer.",
        false,
        "Jy kan heeljaar grawe. Dit gee jou nie ander hande nie.",
      ),
      card(
        "Nee, hy is daarmee gebore.",
        true,
        "Sy ouers het dit ook gehad. Om iets te wil hê, verander nie 'n lyf nie.",
      ),
    ]),
    tell("Nou jy. Vat die deel weg. Wat loop skeef, en waar sou dit die ergste wees?"),
  ],
  "Twee tuine: 500 rose, of 40 dinge wat almal verskil. Watter een is ryker aan lewe?": [
    tell(
      "Nog 'n manier: stap deur 'n plek en skryf elke soort se naam neer, maar net een keer.",
      "skaap, skaap, skaap, skaap → een naam op jou lys",
    ),
    see(
      ["Veld: 300 skape, kort gras", "Dam: riete, 6 paddas, 2 reiers, naaldekokers, groen slym"],
      "Wie se lys is die langste?",
      [
        card("die veld s'n", false, "Daar is baie skape, maar jy skryf hul naam net een keer."),
        card("die dam s'n", true, "Ja. Vyf name teen twee."),
      ],
    ),
    tryOut("Die riete word afgesny, en die reiers het daarin nes gemaak. Wat word van die lys?", [
      card("Daar val name af.", true, "Ja. Eers is die riete van die lys af, en dan die reiers."),
      card("Dit bly net so lank.", false, "Kom kyk volgende jaar. Waar sou die reiers nes maak?"),
    ]),
    tell("Nou jy. Skryf die lys. Wat is te klein om te sien? Wie het daardie plek nodig?"),
  ],
  "'n Ma het krulhare en praat vier tale. Wat kan haar baba by geboorte van haar kry?": [
    see(
      ["Albei: lang ore", "Een: gaan sit as jy so sê", "Een: 'n geskeurde oor"],
      "Nog 'n manier: twee hondjies word in twee huise groot. Wat het van hul ma gekom?",
      [
        card(
          "die geskeurde oor",
          false,
          "Dit het in een huis gebeur. Haar volgende kleintjies word nie so gebore nie.",
        ),
        card(
          "die lang ore",
          true,
          "Ja. Albei het dit, in albei huise. Dit het saam met die lyf gekom.",
        ),
        card(
          "dat hy gaan sit as jy so sê",
          false,
          "Net een kan dit doen, want iemand het dit vir hom geleer.",
        ),
      ],
    ),
    tell(
      "Vra dus: sou dit in enige huis daar wees? Of kom dit van iets wat gebeur het of geleer is?",
    ),
    tell("Nou jy. Vra dit oor elke ding in jou vraag."),
  ],
  "'n Madeliefie en 'n sonneblom het albei blomme. Is hulle dus dieselfde?": [
    tell(
      "Nog 'n manier: teken twee sirkels wat gedeeltelik oormekaar lê.",
      "links: net die vlermuis",
      "in die middel, waar hulle oormekaar lê: albei",
      "regs: net die hen",
    ),
    tryOut("Waar skryf jy: het vlerke?", [
      card("links", false, "Dan sou 'n hen nie vlerke hê nie. Kyk na haar."),
      card("in die middel", true, "Ja. Albei het vlerke, en dus hoort dit by albei."),
    ]),
    tryOut("Waar skryf jy: is met hare bedek?", [
      card("links", true, "Ja. Net die vlermuis het hare. Wat die hen bedek, kom regs."),
      card("in die middel", false, "Streel in jou gedagtes oor 'n hen. Is dit hare?"),
    ]),
    tell("Nou jy. Vul die sirkels vir jou twee in. Wat kom in die middel, en wat nie?"),
  ],
  "Sit 'n lepel, sap en jou asem elkeen in 'n ballon. Wat doen elkeen?": [
    tell(
      "Nog 'n manier: haal dit uit sy houer, sit dit op 'n bord en wag een minuut.",
      "Dit staan daar soos dit was: vaste stof",
      "Dit lê plat oor die hele bord: vloeistof",
      "Dit is van die bord af en oral in die kamer: gas",
    ),
    tryOut("Jy sit 'n sny kaas op die bord. Wat sien jy ná 'n minuut?", [
      card("Dit lê daar soos dit was.", true, "Dit is dus 'n vaste stof, al is dit sag."),
      card("Dit loop oor die rand.", false, "Kaas kan sag wees, maar 'n sny bly 'n sny."),
    ]),
    tryOut("En 'n lepel rys? Die hopie gly uitmekaar.", [
      card(
        "Rys is dus 'n vloeistof.",
        false,
        "Kyk na een korrel. Het daardie korrel van vorm verander?",
      ),
      card(
        "Elke korrel bly soos dit was.",
        true,
        "Ja. Rys bestaan dus uit baie klein stukkies vaste stof.",
      ),
    ]),
    tell("Nou jy. Sit dit in jou gedagtes op die bord. Wat is ná een minuut daar?"),
  ],
  "Jy drink 'n glas melk. Waar het die energie in die melk begin?": [
    tell(
      "Nog 'n manier: gooi 'n maand lank 'n dik swart seil oor 'n hele groentetuin.",
      "slaai → slak → krimpvarkie",
    ),
    inOrder("Wie kry eerste swaar? Tik hulle in volgorde.", [
      card("die slaai", true, "Ja. Geen lig val daarop nie, en dus kan dit nie voedsel maak nie."),
      card(
        "die slak",
        true,
        "Die slaai is op, en die slak het niks om te eet nie.",
        "Is daar aan die begin nog slaai vir hom?",
      ),
      card(
        "die krimpvarkie",
        true,
        "Nou is die slakke ook weg.",
        "Is daar nog slakke vir hom om te eet?",
      ),
    ]),
    tell("Al hul energie het op een plek ingekom. Die seil het daardie plek toegemaak."),
    tell(
      "Nou jy. Trek die seil oor jou ketting. Wie het die lig self nodig, en wie die een voor hom?",
    ),
  ],
  "'n Hamer val op 'n metaalbak en op 'n glasbak. Wat gebeur met elkeen?": [
    tryOut(
      "Nog 'n manier: vat 'n skuifspeld en 'n stuk bordkryt. Probeer albei buig. Wat doen die skuifspeld?",
      [
        card(
          "Dit breek middeldeur.",
          false,
          "Dit is wat die bordkryt doen. Probeer weer die skuifspeld.",
        ),
        card("Dit buig en bly so.", true, "Ja. Metaal gee mee. Daarom kan mense dit druk en trek."),
      ],
    ),
    tryOut("Vryf albei met 'n ou lap. Watter een glim?", [
      card("die skuifspeld", true, "Ja. Skoon metaal gooi die lig terug."),
      card("die bordkryt", false, "Die kryt los net wit stof op die lap."),
    ]),
    tell("Sit albei in die warm son. Nie een word loperig soos sjokolade nie."),
    tell("Nou jy. Sou dit maak soos die skuifspeld, of soos die bordkryt?"),
  ],
  "'n Klip in 'n rivier is glad en rond. Waar is sy skerp hoeke heen?": [
    tell(
      "Nog 'n manier: dink aan 'n emmer. Elke dag val daar een enkele sandkorrel in.",
      "Elke korrel het iewers van 'n rots afgebreek.",
    ),
    tryOut("Jy kyk ná 'n week in die emmer. Wat sien jy?", [
      card("'n Halwe emmer sand.", false, "Tel hulle: sewe dae, sewe korrels."),
      card("Jy kan die sand skaars sien.", true, "Ja. Sewe korrels. Jy het baie geduld nodig."),
    ]),
    tryOut("Eindelik is die emmer vol. Iemand skop dit om. Wanneer is dit weer vol?", [
      card(
        "nie in my hele lewe nie",
        true,
        "Ja. Een skop, en al daardie jare se wag begin van voor af.",
      ),
      card("volgende week", false, "Dit word net so stadig vol soos tevore: een korrel per dag."),
    ]),
    tell("Nou jy. Waar kom elke korrel vandaan? Wat gaan stadig, en wat gaan vinnig?"),
  ],
  "Jy skud sand, grond en water in 'n fles en los dit oornag. Wat sien jy?": [
    tell("Nog 'n manier: sit twintig nat velle koerantpapier op mekaar, met 'n swaar pot bo-op."),
    tryOut("Jy kom terug as alles droog is. Wat kry jy?", [
      card(
        "los velle, soos tevore",
        false,
        "Die pot het hulle dae lank vasgedruk. Hulle kleef aan mekaar.",
      ),
      card("een stywe plaat", true, "Ja. Gewig en tyd het van baie velle een stuk gemaak."),
    ]),
    tryOut("Kyk van die kant af na die stywe plaat. Wat sien jy?", [
      card(
        "dun strepies bo mekaar",
        true,
        "Ja. Elke strepie was eens 'n vel. Die onderste het eerste daar gelê.",
      ),
      card("een egalige kleur", false, "Kyk mooier. Jy kan nog sien waar elke vel was."),
    ]),
    tell(
      "In die natuur is daar nie koerantpapier nie, maar modder en sand. En dit duur baie, baie langer.",
    ),
    tell("Nou jy. Wie bring die velle, waar gaan lê hulle, en wat druk hulle vas?"),
  ],
  "Moddersteen en beton is albei hard en grys. Watter een is 'n sedimentêre gesteente?": [
    tell(
      "Nog 'n manier: vat 'n vergrootglas en kyk van naby na drie dinge.",
      "1. korrels of dun plaatjies, in lae aan mekaar vas",
      "2. glad en deursigtig, geen korrels nie",
      "3. los krummels wat deur jou vingers val",
    ),
    tryOut("Watter een het die natuur saamgepers, laag vir laag?", [
      card("nommer 2", false, "Geen korrels, geen lae nie: dit is gesmelt en gegiet."),
      card("nommer 1", true, "Ja. Die lae sê vir jou dat dit bietjie vir bietjie neergelê is."),
      card("nommer 3", false, "Dit is net krummels. Niks het dit nog saamgepers nie."),
    ]),
    tell(
      "Mense laat ook korrels aan mekaar kleef, in 'n oond of 'n menger. Vra dus: wie het dit gemaak?",
    ),
    tell("Nou jy. Sou jy korrels, plaatjies of stukkies skulp sien wat die natuur saamgepers het?"),
  ],
  "Jy hardloop heeltyd om jou ma terwyl sy winkel toe stap. Waar kom jy uit?": [
    tell(
      "Nog 'n manier: 'n vlieg zoem om die bestuurder se kop in 'n bus. Die bus ry om 'n dorp.",
      "die vlieg → om die bestuurder",
      "die bus → om die dorp",
    ),
    tryOut("Die bus is ná een rondte terug. Was die vlieg om die dorp?", [
      card(
        "Nee, net om die bestuurder.",
        false,
        "Dit was wel om hom. Maar waar was die bestuurder heeltyd?",
      ),
      card(
        "Ja, dit was in die bus.",
        true,
        "Ja. Dit was baie keer om hom, en een keer om die dorp.",
      ),
    ]),
    tryOut("Gaan die dorp om die bus?", [
      card("Nee, dit bly waar dit is.", true, "Ja. Dit is die groot ding in die middel."),
      card("Ja, ek sien huise verbygaan.", false, "So lyk dit deur die venster. Wie beweeg?"),
    ]),
    tell("Nou jy. Wie is die vlieg, wie is die bus, en wat is die dorp?"),
  ],
  "Rooi lakmoes word blou in seepwater. Wat sê dit vir jou?": [
    tell(
      "Nog 'n manier: skryf drie name neer, en trek 'n streep deur dié wat dit nie kan wees nie.",
      "suur · neutraal · basis",
    ),
    tryOut("Blou papier word rooi. Deur watter name trek jy 'n streep?", [
      card("net deur basis", false, "Wat doen blou papier in iets neutraals? Niks."),
      card(
        "deur neutraal en basis",
        true,
        "Ja. Hulle los blou papier blou. Een naam bly oor, en jy weet.",
      ),
    ]),
    tell(
      "Papier wat verander, skakel twee name uit. Papier wat dieselfde bly, skakel net een uit.",
    ),
    tell("Nou jy. Wat kan jy uitskakel? Hoeveel name bly oor, en wat sou jou help kies?"),
  ],
  "'n Wasmasjien beweeg, zoem en word warm. Watter een wil jy hê?": [
    tryOut("Nog 'n manier: jou haardroër breek, en jy vat dit terug winkel toe. Wat sê jy?", [
      card(
        "Dit zoem nie meer nie.",
        false,
        "Niemand koop dit om dit te hoor zoem nie. Waarvoor het jy dit gekoop?",
      ),
      card("Dit blaas nie meer warm lug nie.", true, "Ja. Dit is waarvoor jy betaal het."),
    ]),
    tell(
      "Dieselfde soort energie kan dus by een ding nuttig wees, en by 'n ander een vermors word.",
      "haardroër: jy wil hê dit moet warm wees",
      "yskas: sy warm motor is vermorste energie",
    ),
    tell("Nou jy. Hierdie ding breek. Waaroor kla jy in die winkel?"),
  ],
  "Drie tamatieplante lyk siek, elkeen om 'n ander rede. Hoe vind jy uit hoekom?": [
    tell(
      "Nog 'n manier: sit twee plante langs mekaar wat in net een ding verskil.",
      "pot 1: by die venster, nie toe nie, kry water",
      "pot 2: by die venster, nie toe nie, kry geen water nie",
    ),
    tryOut("Ná twee weke hang plant 2 se blare, en plant 1 s'n nie. Wat weet jy nou?", [
      card(
        "Dit wou 'n groter pot hê.",
        false,
        "Albei potte is ewe groot, en dus kan dit nie die rede wees nie.",
      ),
      card(
        "Dit het te min water gehad.",
        true,
        "Ja. Dit was die enigste ding wat nie dieselfde was nie.",
      ),
    ]),
    tryOut("Nou wil jy lig toets. Wat verander jy by plant 2?", [
      card("net die lig", true, "Ja. Al die ander dinge moet dieselfde bly."),
      card(
        "die lig en die water",
        false,
        "As dit siek word, weet jy nie watter van die twee dit was nie.",
      ),
    ]),
    tell(
      "Nou jy. Sit 'n plant wat alles het langs joune. Wat is die een ding wat nie dieselfde is nie?",
    ),
  ],
  "Jy blaas asem op 'n koue venster en dit word dof. Later is dit weer skoon. Wat het gebeur?": [
    tell(
      "Nog 'n manier: teken drie trappies.",
      "bo: gas",
      "in die middel: vloeistof",
      "onder: vaste stof",
    ),
    tryOut("Botter lê in 'n warm pan. Na watter trappie toe gaan dit?", [
      card("een trappie af", false, "Dit was hard, en nou loop dit. Watter trappie is dit?"),
      card("een trappie op", true, "Ja. Van vaste stof na vloeistof. Dit het warmer geword."),
    ]),
    tryOut("Stoom raak aan 'n koue potdeksel, en druppels hang daar. Waarheen het dit gegaan?", [
      card("een trappie af", true, "Ja. Van gas na vloeistof. Dit het kouer geword."),
      card("een trappie op", false, "Stoom is reeds heel bo. Waar is die druppels?"),
    ]),
    tell("Niks val van die trappies af nie. Wat op is, kan weer afkom."),
    tell("Nou jy. Op watter trappie begin dit, en op watter een eindig dit?"),
  ],
  "'n Ruimtevaarder stap op die Maan. Hoekom dra sy 'n pak met 'n tenk op haar rug?": [
    tryOut("Nog 'n manier: stuur dinge Maan toe en kyk wat jy daarmee kan doen. Eers 'n vlieër.", [
      card(
        "Dit vlieg hoër as hier.",
        false,
        "'n Vlieër hang aan die wind. Is daar wind op die Maan?",
      ),
      card("Dit lê net daar.", true, "Ja. Sonder wind kan geen vlieër opstyg nie."),
    ]),
    tryOut("Nou 'n wit bord. Dit lê waar die Son nie bykom nie. Skyn dit?", [
      card(
        "Nee, niks skyn daarop nie.",
        true,
        "Ja. Die Son moet dit eers verlig voordat jy dit kan sien.",
      ),
      card(
        "Ja, dit is wit, en dus skyn dit.",
        false,
        "Kyk na 'n wit bord in 'n donker kas. Skyn dit?",
      ),
    ]),
    tell("Nou jy. Wat sou nie daar werk nie? En skyn die Son op daardie deel?"),
  ],
  "'n Eekhoring begrawe akkers en vergeet 'n paar. Wie word gehelp: die eekhoring of die akkerboom?":
    [
      tell("Nog 'n manier: bou 'n glashuis oor 'n tuin. Geen insek of ander dier kan inkom nie."),
      tryOut("Die pampoene daarbinne het groot blomme. Wat word van die stuifmeel?", [
        card(
          "Dit kom soos altyd by die volgende blom uit.",
          false,
          "Wie vat dit soontoe? Nie een by kan inkom nie.",
        ),
        card("Dit bly waar dit is.", true, "Ja. Niemand vat dit oor na die volgende blom toe nie."),
      ]),
      tryOut("Nou 'n glashuis met bokke, en glad geen plante nie. Wat gebeur?", [
        card(
          "Hulle ly honger en kry geen skaduwee nie.",
          true,
          "Ja. En selfs die lug wat hulle inasem, het plante nodig.",
        ),
        card(
          "Die bokke kom goed klaar.",
          false,
          "Wat sou hulle eet? Waar sou hulle rus as dit warm is?",
        ),
      ]),
      tell("Nou jy. Sluit een van die twee uit. Wat verloor die ander een?"),
    ],
  "'n Hondjie word groter. 'n Pampoenblom word 'n pampoen. Is dit dieselfde ding?": [
    tell(
      "Nog 'n manier: neem 'n foto van iets jonks. Vergroot dit tot dit so groot soos die grote is.",
      "nou dieselfde → dit het net gegroei",
      "nog nie dieselfde nie → dit het ook ontwikkel",
    ),
    tryOut(
      "Jy vergroot 'n foto van 'n pasgebore katjie tot dit so groot soos 'n kat is. Is hulle nou dieselfde?",
      [
        card(
          "Ja, net die grootte was anders.",
          false,
          "Kyk na die oë: nog toe. En kan dit teen 'n muur opspring?",
        ),
        card(
          "Nee, daar het meer verander.",
          true,
          "Ja. Die kat kan sien, spring en jag. Hy het dus ook ontwikkel.",
        ),
      ],
    ),
    tell(
      "By 'n boontjieplant is dit net so. 'n Groot foto van die spruitjie het steeds nie peule nie.",
    ),
    tell("Neem volgende jaar weer 'n foto van die grote. Iets sal weer nuut wees."),
    tell("Nou jy. Maak die jong een in jou gedagtes groter. Wat kort nog?"),
  ],
  "Tien eendjies broei uit. Sal al tien oud word?": [
    tell(
      "Nog 'n manier: dink aan 'n lewe as 'n stappie op 'n paadjie met vier klippe.",
      "eier → jonk → grootgeword → oud",
    ),
    tryOut("'n Dammetjie droog op terwyl die paddavisse nog klein is. Waar eindig hul stappie?", [
      card(
        "by die laaste klip",
        false,
        "Hulle het nooit so ver gekom nie. Waar was hulle toe die water opgeraak het?",
      ),
      card("by die tweede klip", true, "Ja. Daar het hul stappie al opgehou."),
    ]),
    tell("Die paadjie wys wat volgende kan kom. Dit belowe nie dat almal daar uitkom nie."),
    tell(
      "Nou jy. By watter klip het hierdie stappie geëindig? Moes dit tot by die laaste een gaan?",
    ),
  ],
  "'n Grootmens maak 'n braai se deksel en luggate toe. Die vuur gaan dood. Hoekom?": [
    tell(
      "Nog 'n manier: dink aan 'n stoeltjie met drie pote. Vat een poot weg, en dit val om.",
      "poot 1: brandstof",
      "poot 2: hitte",
      "poot 3: suurstof",
    ),
    tryOut("Brandweermense spuit water op brandende planke. Watter poot vat hulle veral weg?", [
      card("die brandstof", false, "Die planke lê nog daar. Wat het die water aan hulle gedoen?"),
      card("die hitte", true, "Ja. Die water koel die planke so af dat hulle ophou brand."),
    ]),
    tryOut(
      "Veldwagters maak 'n breë strook gras om 'n kamp skoon. Watter poot ontbreek daar vir 'n vuur?",
      [
        card("die brandstof", true, "Ja. Daar is niks op daardie strook wat kan brand nie."),
        card(
          "die hitte",
          false,
          "Die vuur is net so warm soos tevore. Wat het dit op daardie strook nodig?",
        ),
      ],
    ),
    tell("Nou jy. Watter pote staan hier? Watter een kort, of moet weggehou word?"),
  ],
  "Jou hande is nat, en jy wil 'n prop insteek. Wat doen jy eerste?": [
    tell(
      "Nog 'n manier: teken die pad. Elektrisiteit kan deur party dinge tot in die grond loop.",
      "draad → iets nats of metaal → jy → die grond",
    ),
    tryOut(
      "Ná 'n storm hang 'n kragdraad in 'n nat heining. Jy sien geen vonke nie. Is daar 'n pad?",
      [
        card(
          "Nee, want ek sien niks.",
          false,
          "Jy kan dit nooit sien nie. Bly ver van 'n kragdraad af, nat of droog.",
        ),
        card(
          "Ja, die heining is nat.",
          true,
          "Ja. Daarom bly jy ver weg, en 'n grootmens bel om hulp.",
        ),
      ],
    ),
    tell("Bly altyd weg van die pad af. Hou ook water weg. 'n Grootmens doen die res."),
    tell("Nou jy. Teken die pad in jou vraag. Loop dit deur jou? Hoe bly jy daarvan af?"),
  ],
  "Is mielies net koolhidraatkos?": [
    see(
      ["Etiket op 'n bottel melk:", "koolhidrate · proteïene · vette · minerale"],
      "Nog 'n manier: lees die etiket agterop. Hoeveel groepe is in die melk?",
      [
        card("net die boonste een", false, "Lees verder. Wat staan daarna?"),
        card(
          "verskeie",
          true,
          "Ja. En niemand het dit ingemeng nie. Dit was van die begin af in die melk.",
        ),
      ],
    ),
    tell(
      "'n Naam soos 'proteïenvoedsel' gee net die boonste reël van 'n etiket. Dit laat die res uit.",
    ),
    tell("Nou jy. Dink aan die etiket op hierdie kos. Is daar een reël, of verskeie?"),
  ],
  "'n Maat sê 'Ek is op dieet.' 'n Dokter vra 'Hoe lyk jou dieet?' Is dit dieselfde?": [
    tell(
      "Nog 'n manier: hou 'n lys. Skryf alles neer wat in een week by 'n mond ingaan.",
      "'n perd: gras, hooi, 'n appel, gras, hooi",
    ),
    tryOut("Is daardie lys die perd se dieet?", [
      card(
        "Nee, hy wil nie maerder word nie.",
        false,
        "Die lys sê nie hoekom nie. Dit sê wat hy eet.",
      ),
      card(
        "Ja, dit is wat hy eet.",
        true,
        "Ja. Of dit baie of min is, en om watter rede, maak nie saak nie.",
      ),
    ]),
    tryOut("Wie het so 'n lys?", [
      card("elkeen wat eet", true, "Ja. Oud of jonk, baie of min: elkeen het 'n lys."),
      card("net iemand wat baie eet", false, "'n Kort lys is ook 'n lys."),
    ]),
    tell("Nou jy. Kom dit op die lys: gaan dit dag na dag by die mond in?"),
  ],
  "'n Gesin stort korter. Wat verander ver weg, by die kragstasie?": [
    tell(
      "Nog 'n manier: kom ons sê een lamp gebruik een skep brandstof in 'n uur.",
      "1 lamp, 1 uur → 1 skep",
      "3 lampe, 2 uur → ? skeppe",
    ),
    tryOut("Hoeveel skeppe gebruik drie lampe in twee uur?", [
      card("een", false, "Dit is een lamp vir een uur. Tel elke lamp en elke uur."),
      card("ses", true, "Ja. Drie in die eerste uur en drie in die tweede. Elke skep kos geld."),
    ]),
    tryOut("Jy sit twee lampe af. Wat word van die hoop brandstof?", [
      card("Dit word stadiger kleiner.", true, "Ja. Dit word steeds minder, maar dit hou langer."),
      card(
        "Dit word weer groter.",
        false,
        "Geen lamp sit brandstof terug nie. Wat gebruik is, is weg.",
      ),
    ]),
    tell("Nou jy. Het jou vraag meer skeppe nodig, of minder? En wat van die rekening?"),
  ],
  "'n Perd loop een keer om 'n ronde baan. Draai sy lyf ook?": [
    tell(
      "Nog 'n manier: wees self die Maan. Sit 'n stoel in die middel en stap een keer daarom.",
      "Hou jou gesig heelpad na die stoel toe.",
    ),
    tryOut("Aan die begin sien jy die venster agter die stoel. Wat sien jy halfpad?", [
      card(
        "nog steeds die venster",
        false,
        "Halfpad staan jy by die venster. Dit is nou agter jou.",
      ),
      card(
        "die muur oorkant die venster",
        true,
        "Ja. Jou lyf het dus gedraai sonder dat jy dit agterkom.",
      ),
    ]),
    tryOut("Jy is terug by die begin. Hoeveel keer het jou lyf gedraai?", [
      card("een keer", true, "Ja. Jy het na al vier mure gekyk. Een stap, een draai."),
      card("nooit nie", false, "Dan sou jy heeltyd na dieselfde muur gekyk het."),
    ]),
    tell("Nou jy. Een stap, een draai. Hoe lank neem die Maan vir sy stappie?"),
  ],
  "'n Droë been lê in die veld. Tel dit as deel van die biosfeer?": [
    tell(
      "Nog 'n manier: jy het groen plakkers. Plak een oral waar iets leef.",
      "Een op alles wat eens deel van 'n lewende ding was.",
      "Een op alles wat uit 'n lyf gekom het.",
    ),
    tryOut("Waar plak jy niks nie?", [
      card(
        "onder 'n klip in die veld",
        false,
        "Miere en houtluise woon daar. Daardie plek kry dus 'n plakker.",
      ),
      card(
        "in die warm middel van die Aarde",
        true,
        "Ja. Niks kan daar leef nie, en dus kry dit nie 'n plakker nie.",
      ),
    ]),
    tryOut("'n Ou voëlnes van droë takkies lê in die gras. Kry dit 'n plakker?", [
      card("ja", true, "Ja. Die takkies het eens gegroei, en nou eet klein diertjies daaraan."),
      card("nee, dit is leeg", false, "Die voël is weg. Maar waar kom die takkies vandaan?"),
    ]),
    tell("Nou jy. Sou jy 'n plakker hier plak? Wat leef daar, of waar kom dit vandaan?"),
  ],
  "Jy meng gis, louwarm water en suiker. Gou borrel dit. Hoekom?": [
    see(
      ["sand en skoon water: lyk dieselfde", "damwater: het groen geword"],
      "Nog 'n manier: twee glase staan twee weke lank in die son. Wat het in die damwater gebeur?",
      [
        card(
          "Die water het oud geword.",
          false,
          "Die ander glas is net so oud, en dit is nog helder.",
        ),
        card(
          "Iets piepkleins het gegroei en vermeerder.",
          true,
          "Ja. Een alleen is te klein om te sien. Miljoene saam lyk groen.",
        ),
      ],
    ),
    tell("Wat jy eers nie kan sien nie, kan dus tog lewe. Die tyd wys dit."),
    tell("Nou jy. Sou dit vermeerder as jy wag? Sou jy een alleen kon sien?"),
  ],
  "'n Stoomtrein is 'n stelsel. Wat maak dit een?": [
    tryOut("Nog 'n manier: vra hoe jy dit kan stop. Hoe stop jy 'n speeldosie wat jy opwen?", [
      card("Trek die prop uit.", false, "Dit het nie een nie. Wat beweeg daarbinne?"),
      card(
        "Hou die rolletjie vas wat draai.",
        true,
        "Ja. Die dele werk saam. Hou een vas, en almal staan stil.",
      ),
    ]),
    tryOut("Die speeldosie het afgeloop. Jy wen dit op. Waar is die energie voordat dit speel?", [
      card(
        "in die opgewende veer gestoor",
        true,
        "Ja. Jou hand het dit daar gesit. Dan word dit beweging.",
      ),
      card(
        "Dit is nog nie daar nie.",
        false,
        "Jy het die sleutel gedraai. Waarheen het dit gegaan?",
      ),
    ]),
    tell(
      "Nou jy. Leef dit? Beweeg dit veral, of maak dit veral warm? Of doen 'n stroom iets anders?",
    ),
  ],
  "Teen 'n hawemuur leef klipmossels net in een strook. Hoekom daar?": [
    see(
      ["oggend en aand: droog, en krappe kruip weg", "middag en middernag: onder die see"],
      "Nog 'n manier: hou dagboek van een plek halfpad teen die rotse af. Wat kom in die middag?",
      [
        card("niks nie", false, "Kyk na die tweede reël. Wat is dan oor die rotse?"),
        card("die see, met stukkies kos in", true, "Ja. Seeanemone gaan oop en vang dit."),
      ],
    ),
    tryOut("Watter dier kan op hierdie plek leef?", [
      card(
        "een wat beurtelings nat en droog kan wees",
        true,
        "Ja. Die dagboek sê nat, droog, nat, droog, dag na dag.",
      ),
      card(
        "een wat nooit droog mag word nie",
        false,
        "Lees die oggend se reël. Wat sou hy dan doen?",
      ),
    ]),
    tell("Nou jy. Skryf die dagboek vir jou plek. Wanneer is die see daar, en wat bring dit?"),
  ],
  "Jy meng meel, melk en eiers en bak 'n pannekoek. Kan jy die meel terugkry?": [
    tell(
      "Nog 'n manier: gee dit 'n werk wat dit nie tevore kon doen nie.",
      "'n rou eier en 'n hardgekookte eier",
    ),
    tryOut("Jy wil skywe eier op jou brood sit. Watter een kan dit doen?", [
      card("die rou een", false, "Dit loop van die brood af. Jy kan dit nie sny nie."),
      card(
        "die gekookte een",
        true,
        "Ja. Dit kan iets nuuts doen, en is dus nie meer dieselfde materiaal nie.",
      ),
    ]),
    tryOut(
      "Jy roer rooi krale by blou krale in. Wat kan die mengsel doen wat dit nie tevore kon nie?",
      [
        card(
          "niks nuuts nie",
          true,
          "Ja. Dit is steeds krale, net gemeng. Jy kan hulle weer uitsoek.",
        ),
        card(
          "Dit is nou 'n nuwe materiaal.",
          false,
          "Haal een kraal uit. Het iets daaraan verander?",
        ),
      ],
    ),
    tell("Nou jy. Wat kan dit ná die tyd doen wat dit nie tevore kon doen nie?"),
  ],
  "Jy sny 'n stuk laagkoek. Hoe verduidelik jy vir iemand waar elke laag lê?": [
    tell("Nog 'n manier: bou self die land in 'n hoë fles. Begin heel onder."),
    inOrder("Wat gaan in die fles in? Tik dit in volgorde.", [
      card("groot klippe, styf teen mekaar", true, "Ja. Die hardste deel dra al die res."),
      card(
        "bleek, harde grond met min wortels",
        true,
        "Dit lê op die klippe.",
        "Wat moet hieronder lê?",
      ),
      card(
        "donker, sagte grond vol wortels",
        true,
        "Dit kom laaste, en is dus bo.",
        "Wortels het lug en reën nodig. Is hul plek daar onder?",
      ),
    ]),
    tryOut("'n Sterk wind waai oor jou fles. Wat waai dit eerste weg?", [
      card("die klippe", false, "Hulle lê heel onder, met alles bo-op hulle."),
      card("die donker grond", true, "Ja. Niks lê daarop om dit vas te hou nie."),
    ]),
    tell("Nou jy. Kyk van bo na onder in jou fles. Watter naam hoort waar?"),
  ],
  "Is 'n leë glas regtig leeg?": [
    tryOut(
      "Nog 'n manier: skeur papier oor en oor, tot jy die stukkies nie meer sien nie. Wat is daar?",
      [
        card(
          "Geen papier meer nie.",
          false,
          "Jy het niks weggegooi nie. Dit is net te klein vir jou oë.",
        ),
        card(
          "Papier, in stukkies wat ek nie sien nie.",
          true,
          "Ja. Jy kan aanhou tot by die heel kleinste stukkies.",
        ),
      ],
    ),
    tryOut(
      "Druk jou duim voor 'n fietspomp se gaatjie, en stoot. Dit stoot terug. Wat is daarin?",
      [
        card(
          "lug",
          true,
          "Ja. Jy sien dit nie, maar dit neem plek in. Dit bestaan dus ook uit klein stukkies.",
        ),
        card(
          "niks",
          false,
          "As daar niks was nie, sou dit nie terugstoot nie. Iets is in die pad.",
        ),
      ],
    ),
    tell("Nou jy. Kan jy dit oor en oor middeldeur deel? Neem dit plek in?"),
  ],
};
