/**
 * DRAFT Afrikaans lessons for the Grade 6 Natural Sciences ideas of ideas.ts. The words of the
 * subject are those of the Afrikaans questions (KABV). A first-language reader and a teacher must
 * still read them.
 */
import { card, inOrder, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const NST_IDEAS_AF: WordLesson[] = [
  idea(
    "idea-plant-food",
    "Party boere kweek slaai in water, sonder enige grond. Hoe kan dit groei?",
    tell(
      "'n Plant eet nie. Dit bou sy eie voedsel, meestal in sy groen blare.",
      "Dit het nodig: water, 'n gas uit die lug, en lig",
      "Dit bou: 'n soort suiker",
    ),
    tryOut("Die slaai het geen grond nie. Waar kom sy voedsel vandaan?", [
      card(
        "Die slaai bou dit.",
        true,
        "Dit het lig, lug en water. Dis al wat dit nodig het om suiker te bou.",
      ),
      card(
        "Dit eet die water.",
        false,
        "Water is net een van die dinge wat dit gebruik. Sonder lig bou dit niks.",
      ),
      card(
        "Dit leef sonder voedsel.",
        false,
        "Elke lewende ding het voedsel nodig. 'n Plant is spesiaal: dit bou sy eie.",
      ),
    ]),
    tell(
      "Wat doen die wortels dan? Hulle neem water en minerale op.",
      "Minerale: help die plant om gesond te bly",
      "Voedsel: gee die plant energie",
    ),
    tell("Nou jy. Bou die plant dit self, of word dit net opgeneem?"),
  ),
  idea(
    "idea-gas-swap",
    "Slakke en 'n waterplant leef in 'n toe fles in die lig. Hoe help hulle mekaar?",
    tell(
      "Twee gasse gaan heen en weer tussen hulle. Noem hulle A en B.",
      "Slakke haal asem: hulle gebruik A en gee B af",
      "Plant maak voedsel: dit gebruik B en gee A af",
    ),
    tryOut("Jy sit baie meer slakke in, maar geen plante nie. Wat gebeur?", [
      card(
        "Daar is al hoe minder van gas A.",
        true,
        "Meer diere gebruik dit op, maar daar is geen ekstra plante wat dit afgee nie.",
      ),
      card(
        "Daar is al hoe minder van gas B.",
        false,
        "Elke slak gee gas B af. Meer slakke maak meer daarvan.",
      ),
      card("Niks verander nie.", false, "Tel weer. Wie gebruik gas A? Het daardie getal verander?"),
    ]),
    tell(
      "Watter gas is watter? Twee leidrade help jou.",
      "A: elke dier moet dit inasem om te bly leef",
      "B: dit maak ook die borrels in gaskoeldrank",
    ),
    tell("Nou jy. Is dit asemhaal of voedsel maak? Dan: watter gas gaan in, en watter kom uit?"),
  ),
  idea(
    "idea-food-groups",
    "Is mielies net koolhidraatkos?",
    tell(
      "Ons noem kos dikwels na die groep waarvan dit die meeste het. Dis nie al wat daarin is nie.",
      "Mielies: meestal koolhidrate",
      "Ook daarin: 'n bietjie proteïen, vitamiene en minerale",
    ),
    tryOut("Mense sê mielies is koolhidraatkos. Wat bedoel hulle?", [
      card(
        "Dit is waarvan dit die meeste het.",
        true,
        "Ja. Die ander groepe is ook daar, net minder.",
      ),
      card(
        "Daar is niks anders in nie.",
        false,
        "Mielies het ook 'n bietjie proteïen. Die naam noem net die hoofgroep.",
      ),
      card(
        "Dit is die enigste kos met koolhidrate.",
        false,
        "Aartappels, rys, boontjies en vrugte het ook koolhidrate.",
      ),
    ]),
    tell("Nou jy. Waarvan het die kos die meeste? Wat kan nog daarin wees?"),
  ),
  idea(
    "idea-decomposer",
    "'n Mango val en bly onder die boom lê. Ná 'n paar maande is dit weg. Waarheen is dit?",
    tell(
      "Dit het nie net verdwyn nie. Lewende dinge, te klein om te sien, het daarvan gevreet.",
      "Ontbinders: breek die mango in klein deeltjies op",
      "Daardie deeltjies gaan in die grond in.",
    ),
    tryOut("Hoe kry hierdie klein lewende dinge hul kos?", [
      card(
        "Hulle vreet dooie dinge.",
        true,
        "Die dooie mango is hul maaltyd. Wat oorbly, maak die grond ryker.",
      ),
      card(
        "Hulle leef van reënwater.",
        false,
        "Water alleen is nie kos nie. Hoekom is hulle op die mango?",
      ),
      card(
        "Hulle het geen kos nodig nie.",
        false,
        "Hulle leef, en alles wat leef, het kos nodig. Wat lê voor hulle?",
      ),
    ]),
    tell(
      "Dan begin alles weer van voor af. Volg dit.",
      "dooie mango, ryker grond, boom wat groei, nuwe mango",
    ),
    tell("Nou jy. Wat het hier eers geleef? Wie vreet daaraan, en wat gaan terug?"),
  ),
  idea(
    "idea-particles",
    "Is 'n leë glas regtig leeg?",
    tell(
      "Druk 'n glas onderstebo reguit in 'n emmer water in. Die water maak dit nie vol nie.",
      "Iets in die glas is in die pad.",
    ),
    tryOut("Wat hou die water uit?", [
      card(
        "Die lug in die glas",
        true,
        "Jy kan lug nie sien nie, maar dit neem plek in. Dit is regte stof, soos die glas.",
      ),
      card("Niks. Dit is net leeg.", false, "Dan sou die water tot heel bo gaan."),
      card(
        "Die kante van die glas",
        false,
        "Die kante is net aan die buitekant. Die water kan van onder af inkom.",
      ),
    ]),
    tell(
      "Alle regte stof bestaan uit stukkies, veels te klein om te sien. Ons noem hulle deeltjies.",
      "Een druppel water: meer as wat jy ooit kan tel",
      "'n Skaduwee of 'n klank: geen stof, dus geen deeltjies",
    ),
    tell("Nou jy. Is dit regte stof wat plek inneem? Of jy dit kan sien, maak nie saak nie."),
  ),
  idea(
    "idea-particle-space",
    "Hoekom hou ys sy vorm, maar loop water oor die hele tafel?",
    tell(
      "Dink aan die deeltjies as kinders by die skool.",
      "Vaste stof: almal in rye in hul banke, hulle wriemel net",
      "Vloeistof: 'n vol klaskamer, almal skuur verby mekaar",
      "Gas: 'n paar kinders wat oor 'n hele sportveld hardloop",
    ),
    tryOut("Watter prentjie is soos 'n glas melk?", [
      card(
        "die vol klaskamer",
        true,
        "Steeds naby, maar niemand het 'n vaste plek nie. Daarom kan jy melk skink.",
      ),
      card("die rye banke", false, "Dan sou melk sy vorm hou, soos ys."),
      card(
        "die sportveld",
        false,
        "Dan sou daar wye gapings wees, en die melk sou die lug in wegsweef.",
      ),
    ]),
    tell("Nou jy. Is dit 'n vaste stof, 'n vloeistof of 'n gas? Dink dan aan daardie prentjie."),
  ),
  idea(
    "idea-dissolve",
    "Jy roer sout in die water vir die pap. Jy kan dit nie meer sien nie. Is dit weg?",
    tryOut("Die water weeg 200 g. Jy roer 10 g sout in. Wat weeg dit nou?", [
      card(
        "210 g",
        true,
        "Niks het weggeraak nie. Die sout is nog daar, in stukkies te klein om te sien.",
      ),
      card("200 g", false, "Dan sou die sout weg wees. Maar jy kan dit nog proe."),
      card("190 g", false, "Niks is uitgehaal nie, so dit kan nie ligter word nie."),
    ]),
    tell(
      "Die soutkorrels het in deeltjies opgebreek. Die water wat beweeg, het hulle oral heen gedra.",
      "Bo, in die middel en onder: dieselfde",
      "Sout bly sout, en water bly water",
    ),
    tell("Nou jy. Jy kan dit nie meer sien nie. Waar is dit, en hoe kan jy dit uitvind?"),
  ),
  idea(
    "idea-get-back",
    "Badsout is in water opgelos, en blomblare dryf daarin. Hoe kry jy elkeen uit?",
    tell(
      "Vra eers hoe klein die stukkies is.",
      "Blomblare: jy kan hulle sien, so 'n lap kan hulle vang",
      "Opgeloste badsout: veels te klein om te vang",
    ),
    tryOut("Die blomblare is uit. Hoe kry jy die badsout terug?", [
      card(
        "Laat die bak in die son uitdroog.",
        true,
        "Die water gaan die lug in. Die badsout kan nie, so dit bly in die bak.",
      ),
      card(
        "Gebruik 'n lap met fyner gaatjies.",
        false,
        "Wat opgelos is, gaan saam met die water deur die fynste lap.",
      ),
      card("Wag dat dit afsak.", false, "Dit is opgelos, so dit is deur al die water versprei."),
    ]),
    tell("Nou jy. Kan jy die stukkies sien, of is hulle opgelos? Kies dan die manier."),
  ),
  idea(
    "idea-saturated",
    "Wat het 'n vol bus met 'n koppie water te doen?",
    tell(
      "'n Bus het 60 sitplekke, en elke kind moet sit. Kind nommer 61 kom aan.",
      "Die bus is vol.",
      "Kinders kan steeds in busse ry.",
    ),
    tryOut("Kind nommer 61 kan nie inklim nie. Wat sê dit vir jou?", [
      card(
        "Hierdie bus het geen sitplek oor nie.",
        true,
        "Reg. In 'n tweede bus sou daar plek wees. Die kind is nie die probleem nie.",
      ),
      card(
        "Hierdie kind kan nooit in 'n bus ry nie.",
        false,
        "Die eerste 60 kon. Hierdie een is net soos hulle.",
      ),
      card(
        "Die bestuurder moet 'n bietjie langer wag.",
        false,
        "Al wag hy, kom daar nie ekstra sitplekke by nie. Die getal bly dieselfde.",
      ),
    ]),
    tell("Water is soos die bus: daar is net plek vir 'n sekere hoeveelheid opgeloste vaste stof."),
    tell("Nou jy. Wat is die bus hier, en wie is die kinders? Is dit al vol?"),
  ),
  idea(
    "idea-soluble",
    "Jy roer fyngemaakte bordkryt in water, en dit word wit. Het die kryt opgelos?",
    tell(
      "Moenie nou al besluit nie. Laat die glas staan en kyk dan weer.",
      "Opgelos: jy kan daardeur sien, en sien geen stukkies nie",
      "Nie opgelos nie: dit bly troebel, of stukkies lê onder",
    ),
    tryOut("Ná 'n uur lê daar 'n wit laag onder. Hoekom?", [
      card(
        "Die kryt het net rondgedryf.",
        true,
        "Die stukkies was klein, maar steeds stukkies kryt. Hulle het nie opgelos nie.",
      ),
      card(
        "Die kryt het opgelos en toe teruggekom.",
        false,
        "Die water was nooit helder nie. Die stukkies was heeltyd daar.",
      ),
      card(
        "Ek moet langer roer.",
        false,
        "Roer lig net die stukkies weer op. Wag, en hulle sak weer af.",
      ),
    ]),
    tell("Nou jy. Dink aan die glas ná 'n uur. Wat sou jy sien?"),
  ),
  idea(
    "idea-dissolve-speed",
    "Mamma wil hê 'n aftrekselblokkie moet gou in die sop oplos. Wat kan sy doen?",
    tell(
      "'n Vaste stof los net op waar water daaraan raak.",
      "'n Heel blokkie: water raak net aan die buitekant",
      "Water wat beweeg: nuwe water raak heeltyd daaraan",
      "Hitte: die waterdeeltjies beweeg en stamp meer",
    ),
    tryOut("Die pot moet net so bly. Wat kan Mamma met die blokkie doen?", [
      card(
        "Dit fynkrummel.",
        true,
        "Nou raak die water ook aan wat binne was. Dit los in 'n baie korter tyd op.",
      ),
      card(
        "Twee blokkies insit.",
        false,
        "Dan is daar meer om op te los. Dit bespaar geen tyd nie.",
      ),
      card("Dit styf vasdruk.", false, "Dan raak die water steeds net aan die buitekant."),
    ]),
    tell(
      "Vergelyk jy twee koppies? Dan mag net een ding verskil.",
      "Anders weet jy nie watter ding gehelp het nie.",
    ),
    tell("Nou jy. Waar raak die water aan meer van die vaste stof, of stamp dit meer daarteen?"),
  ),
  idea(
    "idea-power-station",
    "'n Windplaas brand niks nie. Hoe wek dit tog elektrisiteit op?",
    inOrder("Tik wat by die windplaas gebeur, in volgorde.", [
      card("Wind stoot die lemme.", true, "Ja. Iets moet eers stoot."),
      card(
        "Die draaiende lemme laat 'n generator draai.",
        true,
        "Die draai gaan van een deel na die volgende.",
        "Wat laat die lemme draai? Dit kom eerste.",
      ),
      card(
        "Elektrisiteit vloei deur die drade uit.",
        true,
        "'n Generator wek net elektrisiteit op terwyl iets dit draai.",
        "Nog nie. Wat moet draai voordat daar elektrisiteit is?",
      ),
    ]),
    tell(
      "Elke kragstasie wat 'n generator draai, werk so.",
      "Iets stoot. 'n Turbine draai. 'n Generator draai.",
      "Net die ding wat stoot, is anders.",
      "Dink: wat lig die deksel van 'n pot wat kook?",
    ),
    tell("Nou jy. Wat doen die stootwerk in jou vraag? Hoe word daardie ding gemaak?"),
  ),
  idea(
    "idea-moonlight",
    "'n Padteken blink helder wanneer 'n motor in die donker aankom. Is daar 'n lamp in?",
    tryOut("Die motor ry weg, en die teken word donker. Hoekom?", [
      card(
        "Dit was die motor se lig.",
        true,
        "Die teken het net die motor se lig na jou oë teruggekaats.",
      ),
      card(
        "Dit het homself afgeskakel.",
        false,
        "Dit het geen lamp of skakelaar nie. Wat het weggegaan toe dit donker word?",
      ),
      card(
        "Dit spaar lig vir later.",
        false,
        "Dan sou dit nog 'n ruk skyn nadat die motor weg is.",
      ),
    ]),
    tell(
      "Jy kan 'n ding op twee maniere sien.",
      "Dit maak lig en hitte: 'n lamp, 'n vuur, 'n ster",
      "Lig van iets anders val daarop: 'n teken, 'n muur",
    ),
    tell("Nou jy. Maak dit sy eie lig en hitte, of is dit soos die padteken?"),
  ),
  idea(
    "idea-spin-orbit",
    "'n Tol en 'n atleet op 'n baan gaan albei in die rondte. Is dit dieselfde?",
    tell(
      "Soek die middel. Rondom wat draai dit?",
      "Die tol draai om homself: hy [roteer]",
      "Die atleet hardloop om die veld: hy [wentel]",
    ),
    tryOut("'n Danser staan op een plek en draai in die rondte. Wat doen sy?", [
      card("Sy roteer.", true, "Sy draai om haarself, soos die tol."),
      card("Sy wentel.", false, "Dan moes sy om iets anders gegaan het, soos die atleet."),
      card("Sy doen albei.", false, "Sy bly op een plek, so sy gaan om niks anders nie."),
    ]),
    tell(
      "Die Aarde doen albei, maar die een duur baie langer as die ander.",
      "Een keer om homself: van een sonop tot die volgende",
      "Een keer om die Son: van een verjaardag tot die volgende",
    ),
    tell("Nou jy. Om homself, of om iets anders? Dink dan hoe lank dit neem."),
  ),
  idea(
    "idea-day-night",
    "Hoekom word dit elke aand donker, terwyl die Son aanhou skyn?",
    tell(
      "Hou 'n bal voor 'n flits, in 'n donker kamer. Plak een plakker op die bal.",
      "Net een helfte van die bal is verlig.",
      "Die flits bly waar dit is.",
    ),
    tryOut("Die plakker is in die lig. Hoe kry jy dit in die donker?", [
      card(
        "Draai die bal.",
        true,
        "Die plakker beweeg uit die lig uit, en die ander kant van die bal beweeg in.",
      ),
      card(
        "Dra die flits heeltemal om die bal.",
        false,
        "Met 'n flits sou dit werk. Maar ons Son reis nie om ons nie.",
      ),
      card("Skakel die flits af.", false, "Die Son skakel nooit af nie. Dit hou aan skyn."),
    ]),
    tell("Nou jy. Jy woon op die plakker. Na watter kant kyk jy?"),
  ),
];
