/**
 * DRAFT Afrikaans lessons for the ideas of ideas.ts. The words of the subject are those of the
 * Afrikaans questions (KABV). A first-language reader and a teacher must still read them.
 */
import { card, inOrder, mixed, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";
import { G4_IDEAS_AF } from "./lessons-ideas-g4-af";
import { G5_IDEAS_AF } from "./lessons-ideas-g5-af";
import { G5_LATER_IDEAS_AF } from "./lessons-ideas-g5b-af";
import { G7_LATER_IDEAS_AF } from "./lessons-ideas-g7b-af";
import { MORE_IDEAS_AF } from "./lessons-ideas-more-af";
import { NST_IDEAS_AF } from "./lessons-ideas-nst-af";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const IDEA_LESSONS_AF: WordLesson[] = mixed([
  idea(
    "idea-classify",
    "Is 'n vlermuis 'n voël of 'n soogdier?",
    tell(
      "'n Vlermuis vlieg, soos 'n duif. Kyk na die liggaam voordat jy besluit.",
      "'n Vlermuis: pels, en gee sy kleintjies melk",
      "'n Duif: vere en 'n snawel, en lê eiers",
    ),
    tryOut("Watter leidraad wys die vlermuis se groep?", [
      card(
        "Pels, en melk vir sy kleintjies",
        true,
        "Alle soogdiere gee hul kleintjies melk. 'n Vlermuis is dus 'n soogdier.",
      ),
      card("Hy vlieg.", false, "Bye vlieg ook. Wat 'n dier kan doen, bepaal nie sy groep nie."),
      card("Hy slaap in 'n grot.", false, "Baie verskillende diere kan dieselfde tuiste hê."),
    ]),
    tell(
      "Wetenskaplikes groepeer lewende dinge volgens die kenmerke wat hulle deel.",
      "Vra: hoe lyk sy liggaam?",
      "Moenie vra waar hy woon of hoe hy beweeg nie",
    ),
    tell("Nou jy. Soek die kenmerke in die vraag. Wie het hulle ook?"),
  ),
  idea(
    "idea-pollen",
    "Hoe kom daar ertjies in die peul van 'n ertjieplant?",
    inOrder("Tik die stappe in die volgorde waarin hulle gebeur.", [
      card("Stuifmeel val op die stempel.", true, "Ja, eers moet die stuifmeel daar aankom."),
      card(
        "'n Manlike geslagsel smelt saam met die eiersel.",
        true,
        "Die stuifmeel het die manlike sel gebring. Nou word twee selle een.",
        "Die manlike sel kom saam met die stuifmeel. Is daar al stuifmeel?",
      ),
      card(
        "'n Ertjie begin groei.",
        true,
        "'n Ertjie is 'n saad. Dit begin eers nadat die twee selle een geword het.",
        "'n Ertjie is 'n saad. Wat moet eers een word?",
      ),
    ]),
    tell(
      "Twee stappe, twee name. Moenie hulle verwar nie.",
      "Stuifmeel van dieselfde spesie kom aan: [bestuiwing]",
      "Twee selle word een: [bevrugting]",
    ),
    tryOut("'n By het stuifmeel gebring. Is dit genoeg vir 'n saad?", [
      card(
        "Nee, twee selle moet nog een word.",
        true,
        "Stuifmeel is die begin. Die selle smelt eers later saam.",
      ),
      card(
        "Ja, die by maak die saad.",
        false,
        "Die by dra net stuifmeel. Sy maak nie 'n saad nie.",
      ),
      card(
        "Nee, die by moet terugkom.",
        false,
        "Die by se werk is klaar. Die res gebeur in die blom.",
      ),
    ]),
    tell("Nou jy. Gaan dit oor stuifmeel wat aankom, of oor twee selle wat een word?"),
  ),
  idea(
    "idea-pollinator",
    "Hoe kom 'n pampoenblom se stuifmeel by 'n ander blom?",
    tell(
      "'n Blom gee leidrade oor hoe sy stuifmeel by ander blomme kom.",
      "Helder, met geur of nektar: diere kom",
      "Klein en dof, met baie ligte stuifmeel: lug wat beweeg",
    ),
    tryOut("'n Pampoenblom is geel, met soet nektar. Wat gebeur?", [
      card(
        "Bye kom eet, en stuifmeel kleef aan hulle.",
        true,
        "Hulle kom vir kos. Die stuifmeel vryf af aan die volgende blom wat hulle besoek.",
      ),
      card(
        "Bye kom omdat hulle wil help.",
        false,
        "Bye soek net kos. Dat hulle stuifmeel dra, gebeur per ongeluk.",
      ),
      card("Die nektar waai weg.", false, "Nektar is kos vir besoekers. Dit is nie stuifmeel nie."),
    ]),
    tell("Nou jy. Hoe kom die stuifmeel hier by die ander blom? Soek leidrade in die vraag."),
  ),
  idea(
    "idea-species",
    "Is 'n mopshond en 'n skaaphond dieselfde spesie?",
    tell(
      "Hulle lyk baie verskillend. Is dit genoeg vir twee spesies?",
      "'n Mopshond: klein, met 'n plat neus",
      "'n Skaaphond: groot, met 'n lang neus",
    ),
    tryOut("Wat wys dat hulle een spesie is?", [
      card(
        "Saam kry hulle kleintjies wat ook kleintjies kan kry.",
        true,
        "Alle soorte honde kan saam kleintjies kry, en daardie kleintjies kry later ook kleintjies.",
      ),
      card(
        "Albei het vier pote.",
        false,
        "Katte en leeus ook. Een gedeelde kenmerk is nie genoeg nie.",
      ),
      card(
        "Albei woon by mense.",
        false,
        "Katte en hoenders ook. Waar hulle woon, bepaal dit nie.",
      ),
    ]),
    tell(
      "Een spesie kan baie verskillend lyk. Ons noem dit variasie.",
      "Ander kleur, grootte of vorm: kan een spesie wees",
      "Kry saam kleintjies wat ook kleintjies kan kry: een spesie",
    ),
    tell("Nou jy. Een spesie, of twee? Dink aan die mopshond en die skaaphond."),
  ),
  idea(
    "idea-metal",
    "Swael is 'n geel vaste stof. Is dit 'n metaal?",
    tell(
      "Sit die leidrade bymekaar. Een leidraad, soos kleur, kan jou flous.",
      "Metale: blink, buig, gelei; links op die Periodieke Tabel",
      "Nie-metale: dikwels dof en bros, of gasse; regterkant",
      "Semi-metale, tussenin: party leidrade van elk",
    ),
    tryOut("Watter leidraad oor swael help jou die meeste?", [
      card(
        "Dit verkrummel as jy dit slaan.",
        true,
        "'n Metaal sou buig of plat word. Swael is bros, dus is dit nie 'n metaal nie.",
      ),
      card("Dit is geel.", false, "Goud is ook geel, en goud is 'n metaal."),
      card("Dit is 'n vaste stof.", false, "Die meeste metale is vas, maar koolstof en swael ook."),
    ]),
    tell("Nou jy. Watter leidrade gee die vraag? Wat sê hulle saam?"),
  ),
  idea(
    "idea-separate",
    "Hoe sou jy die teeblare uit die tee haal?",
    tell(
      "Vra eers: hoe verskil die twee dinge?",
      "Teeblare: vaste stukkies, te groot vir klein gaatjies",
      "Tee: 'n vloeistof, dus loop dit deur",
    ),
    tryOut("Watter manier gebruik daardie verskil?", [
      card("Gooi dit deur 'n siffie.", true, "Die gaatjies laat die tee deur en keer die blare."),
      card(
        "Hou 'n magneet daaroor.",
        false,
        "'n Magneet trek yster en staal aan. Daar is niks daarvan in tee nie.",
      ),
      card(
        "Kook dit tot dit droog is.",
        false,
        "Die blare bly agter, maar dan is die tee ook weg.",
      ),
    ]),
    tell(
      "Elke manier om te skei gebruik een verskil.",
      "Lyk anders: haal dit met die hand uit",
      "Droë stukkies van verskillende groottes: 'n sif",
      "Vaste stukkies in 'n vloeistof: 'n filter",
    ),
    tell(
      "Ander verskille vra ander maniere.",
      "Yster of staal daarin: 'n magneet",
      "'n Opgeloste vaste stof: verdamping of distillasie",
      "Kleure in ink: chromatografie",
    ),
    tell("Nou jy. Hoe verskil die dinge in die mengsel? Watter manier gebruik dit?"),
  ),
  idea(
    "idea-litmus",
    "Rooi lakmoes word blou in seepwater. Wat sê dit vir jou?",
    tell(
      "Kyk of die kleur verander. 'n Verandering sê vir jou wat die vloeistof is.",
      "Suur: blou word rooi",
      "Basis: rooi word blou",
      "Neutraal: albei papiere bly soos hulle is",
    ),
    tryOut("Die rooi papier het blou geword. Wat is seepwater?", [
      card(
        "'n basis",
        true,
        "Net 'n basis maak die rooi papier blou. Die blou papier kontroleer dit dan.",
      ),
      card("'n suur", false, "'n Suur verander die ander papier: van blou na rooi."),
      card(
        "ek kan nog nie sê nie",
        false,
        "Jy kan. Die papier het verander, en net een groep doen dit.",
      ),
    ]),
    tell(
      "Ons gebruik altyd albei kleure. As een papier dieselfde bly, is twee groepe nog moontlik.",
    ),
    tell("Nou jy. Watter papier is dit, en het dit verander? Wat kan dit nog wees?"),
  ),
  idea(
    "idea-renewable",
    "Kan ons al die wind opgebruik? En al die steenkool?",
    tell(
      "Vra een ding: as ons dit gebruik, maak die natuur gou weer daarvan?",
      "Wind: dit waai môre weer",
      "Steenkool: dit het miljoene jare geneem om te vorm",
    ),
    tryOut("'n Kragstasie verbrand 'n vrag steenkool. Wat dan?", [
      card(
        "Daardie steenkool is vir altyd weg.",
        true,
        "Nuwe steenkool neem miljoene jare. Dit is nie-hernubaar: dit kan opraak.",
      ),
      card(
        "Volgende jaar is daar nuwe steenkool.",
        false,
        "Dit is heeltemal te gou. Dink aan miljoene jare.",
      ),
      card(
        "Die as word weer steenkool.",
        false,
        "Die as is net wat oorbly. Dit word nie weer steenkool nie.",
      ),
    ]),
    tell("Nou jy. Maak die natuur gou weer daarvan, of nie?"),
  ),
  idea(
    "idea-fossil",
    "Hoe het sonlig in 'n stuk steenkool gekom?",
    inOrder("Tik die storie van steenkool in volgorde.", [
      card("'n Plant neem sonlig in.", true, "Ja. Die energie begin hier, lank gelede."),
      card(
        "Die plant gaan dood en word begrawe.",
        true,
        "Die energie is nog gestoor in wat van die plant oorbly.",
        "Eers moet die plant leef en energie stoor.",
      ),
      card(
        "Modder en grond druk miljoene jare lank daarop.",
        true,
        "Meer lae druk harder. Stadig verander die oorblyfsels.",
        "Waarop sou dit druk? Iets moet eers begrawe wees.",
      ),
      card(
        "Mense grawe dit uit en verbrand dit.",
        true,
        "Die gestoorde energie kom uit as hitte en lig.",
        "Dit is nog nie steenkool nie. Wat moet nog onder die grond gebeur?",
      ),
    ]),
    tryOut("Watter begrawe plante word steenkool?", [
      card("dié onder baie swaar lae", true, "Dit moet diep begrawe wees, onder baie lae."),
      card(
        "net die baie grotes",
        false,
        "Dit is nie die rede nie. Steenkool het ook uit baie klein blare gevorm.",
      ),
    ]),
    tell("Nou jy. Oor watter deel van die storie van steenkool vra die vraag?"),
  ),
  idea(
    "idea-energy-kind",
    "'n Swaai word hoog vasgehou en dan gelos. Wat gebeur met sy energie?",
    tell(
      "Vra: wag die energie, of beweeg iets?",
      "Wag, gestoor: potensiële energie",
      "Beweeg: kinetiese energie",
    ),
    tryOut("Watter een het nou kinetiese energie?", [
      card("die swaai wat afkom", true, "Dit beweeg, dus het dit kinetiese energie."),
      card(
        "die swaai wat hoog vasgehou word",
        false,
        "Dit beweeg nie. Sy energie is gestoor en wag: potensieel.",
      ),
      card("'n vol battery in 'n laai", false, "Niks beweeg nie. Sy energie is gestoor en wag."),
    ]),
    tell("Nou jy. Beweeg iets, of is energie gestoor en wag dit?"),
  ),
  idea(
    "idea-energy-change",
    "Jy klap jou hande en hou dan op. Waarheen het die energie gegaan?",
    tell(
      "Energie kom nie uit niks nie, en dit verdwyn nie. Volg dit dus.",
      "kos → hande wat beweeg → ?",
    ),
    tryOut("Jou hande beweeg nie meer nie. Waar is hul energie nou?", [
      card(
        "in die klank en in warm hande",
        true,
        "Dit is oorgedra en het van vorm verander. Niks daarvan het verlore gegaan nie.",
      ),
      card("nêrens nie: dit is op", false, "Dit is nie weg nie. Luister, en voel jou hande."),
      card(
        "nog in my hande wat beweeg",
        false,
        "Hulle beweeg nie meer nie. Die energie het dus iewers heen gegaan.",
      ),
    ]),
    tell("Nou jy. Wat gee die energie? Wat kry dit, en in watter vorm?"),
  ),
  idea(
    "idea-heat-direction",
    "Jy hou 'n ysblokkie vas. In watter rigting gaan die hitte?",
    tell(
      "Twee dinge raak aan mekaar. Soek eers die warmste een.",
      "jou hand: warm",
      "die ysblokkie: baie koud",
    ),
    tryOut("Hoekom voel jou hand koud?", [
      card(
        "Hitte gaan uit my hand uit.",
        true,
        "Jou hand is warmer, dus gee dit hitte vir die ys.",
      ),
      card(
        "Koue kom in my hand in.",
        false,
        "So voel dit. Maar koue is nie iets wat beweeg nie: net hitte beweeg.",
      ),
      card(
        "Die ys gee vir my hitte.",
        false,
        "Die ys is die koudste. Dit neem hitte in, en smelt.",
      ),
    ]),
    tell(
      "Hitte bly beweeg totdat albei ewe warm is. Dan gee nie een van die twee meer as die ander nie.",
    ),
    tell("Nou jy. Watter een is warmer? Hitte verlaat daardie een, totdat albei ewe warm is."),
  ),
  idea(
    "idea-heat-way",
    "Jou voete is op 'n warmwatersak in die bed. Hoe kom die hitte by hulle?",
    tell(
      "Hitte beweeg op drie maniere. Vra wat tussen die warm ding en die ander een is.",
      "Deur 'n vaste stof, of waar dinge raak: [geleiding]",
      "Warm vloeistof of gas beweeg saam: [konveksie]",
      "Niks is tussen hulle nodig nie: [straling]",
    ),
    tryOut("Jou voete raak aan die sak. Watter manier is dit?", [
      card(
        "geleiding",
        true,
        "Hulle raak aan mekaar, dus gaan die hitte reguit van een na die ander.",
      ),
      card("konveksie", false, "Dan sou warm lug of water die hitte na jou voete moes dra."),
      card(
        "straling",
        false,
        "Daardie manier werk sonder aanraking. Hier raak jou voete wel aan die sak.",
      ),
    ]),
    tell(
      "Nou jy. Raak dinge aan mekaar? Dra lug of water wat beweeg die hitte daarheen? Of is niks nodig nie?",
    ),
  ),
  idea(
    "idea-insulate",
    "Maak 'n trui jou warm?",
    tell("Trek 'n trui oor 'n klip. Die klip bly koud. Wat doen 'n trui dan?"),
    tryOut("Wat doen die trui vir jou?", [
      card(
        "Dit vertraag die hitte wat my verlaat.",
        true,
        "Die hitte is jou eie. Wol laat dit stadig uit: wol is 'n isolator.",
      ),
      card("Dit maak hitte vir my.", false, "Dan sou die klip ook warm word."),
      card("Dit laat hitte vinnig deur.", false, "Dan sou jy gou koud kry. Metale doen dit."),
    ]),
    tell(
      "'n Isolator werk in albei rigtings: warm bly warm, en koud bly koud.",
      "Vinnig (goeie geleiers): die meeste metale",
      "Stadig (isolators): wol, hout, skuim en stil lug",
    ),
    tell("Nou jy. Moet die hitte hier vinnig deurkom, of stadig?"),
  ),
  idea(
    "idea-dark-shiny",
    "Twee motors staan in die son. Watter sitplek word eerste warm: swart of wit?",
    tell(
      "Dieselfde sonskyn val op albei sitplekke. Wat doen hulle daarmee?",
      "Donker en dof: neem hitte in (absorbeer)",
      "Ligte kleur of blink: stuur hitte terug (weerkaats)",
    ),
    tryOut("Op watter sitplek wil jy nie in 'n kortbroek sit nie?", [
      card("die swart een", true, "Dit neem meer hitte in, dus word dit vinniger warm."),
      card("die wit een", false, "Dit stuur baie van die hitte terug, dus bly dit koeler."),
      card(
        "geen verskil nie",
        false,
        "Die kleur maak wel saak: een neem meer hitte in as die ander.",
      ),
    ]),
    tell("Nou jy. Is dit donker en dof, of blink? Wat gebeur met die hitte?"),
  ),
  idea(
    "idea-wasted",
    "'n Haardroër droog jou hare en zoem. Is al sy energie nuttig?",
    tell(
      "Vra eers: wat wil ons daarvan hê?",
      "Ons wil hê: warm lug wat beweeg",
      "Ons wil dit nie hê nie: die gezoem",
    ),
    tryOut("Waar kom die energie vir die gezoem vandaan?", [
      card(
        "Dit is deel van wat ingegaan het.",
        true,
        "Dus bly minder oor om mee te droog. Die res noem ons vermorste energie.",
      ),
      card(
        "Die haardroër maak ekstra energie.",
        false,
        "Geen masjien maak energie nie. Dit kan energie net omskakel.",
      ),
      card(
        "Gezoem het geen energie nodig nie.",
        false,
        "Alle klank is energie. Dit moet iewers vandaan kom.",
      ),
    ]),
    tell("Alles wat ingaan, kom weer uit, in dele.", "energie in = nuttige deel + vermorste deel"),
    tell("Nou jy. Waarvoor is die masjien? Al die ander energie wat uitkom, is vermors."),
  ),
  idea(
    "idea-seasons",
    "Hoekom is dit in Januarie warm in Suid-Afrika, maar koud in Frankryk?",
    tell(
      "Die Aarde se as is gekantel, dus leun een helfte van die Aarde na die Son toe.",
      "Januarie: ons helfte leun na die Son toe",
      "Julie: ons helfte leun weg van die Son af",
    ),
    tryOut("Hoekom word dit warm op die helfte wat na die Son toe leun?", [
      card(
        "Die lig val meer direk.",
        true,
        "Dan kry elke stukkie grond meer. Die dae is ook langer daar.",
      ),
      card(
        "Daardie helfte is baie nader aan die Son.",
        false,
        "Frankryk is op dieselfde Aarde, byna presies ewe ver van die Son af. Tog is dit dan winter daar.",
      ),
      card(
        "Die Son brand dan warmer.",
        false,
        "Dan sou dit in Januarie ook in Frankryk warm wees.",
      ),
    ]),
    tell(
      "Lig wat skuins val, word oor meer grond versprei.",
      "Reguit af: sterk, minder grond",
      "Skuins: swak, meer grond",
    ),
    tell("Nou jy. Watter helfte leun na die Son toe? Hoe val die lig daar?"),
  ),
  idea(
    "idea-sun-food",
    "'n Jakkals eet 'n haas. Waar het die jakkals se energie begin?",
    tell(
      "Gaan een stap op 'n slag terug.",
      "Die jakkals het 'n haas geëet.",
      "Die haas het gras geëet.",
      "Die gras ... ?",
    ),
    tryOut("Waar het die gras sy energie gekry?", [
      card(
        "van sonlig",
        true,
        "Gras gebruik lig van die Son om sy eie voedsel te maak. Die energie het dus in die Son begin.",
      ),
      card(
        "uit die grond",
        false,
        "Wortels neem water en minerale op. Die energie kom nie daarvandaan nie.",
      ),
      card("van die haas", false, "Die haas eet die gras. Dit gee vir die gras geen energie nie."),
    ]),
    tell("Nou jy. Gaan stap vir stap terug. Wie het die eerste voedsel gemaak, en waarmee?"),
  ),
  idea(
    "idea-gravity",
    "Trek 'n potlood aan jou?",
    tell(
      "Alle dinge trek mekaar aan, met of sonder lug. Ons noem dit swaartekrag.",
      "Meer massa: 'n sterker trekkrag",
      "Verder uitmekaar: 'n swakker trekkrag",
    ),
    tryOut("Hoekom voel jy dan nie die potlood se trekkrag nie?", [
      card(
        "Dit het baie min massa.",
        true,
        "Dit trek wel, maar so swak dat jy dit nooit agterkom nie.",
      ),
      card("'n Potlood trek glad nie.", false, "Dit trek wel. Alles wat massa het, trek."),
      card(
        "Die lug keer die trekkrag.",
        false,
        "Lug keer dit nie. Dit werk selfs deur leë ruimte.",
      ),
    ]),
    tell("Nou jy. Wat trek aan wat? Dink aan massa en aan afstand, nie aan lug nie."),
  ),
  idea(
    "idea-tides",
    "Om twaalfuur die middag bereik die see die hawetrappe. Wanneer sal hulle droog wees?",
    tell(
      "Die Maan trek aan die see. Die Aarde draai, dus styg en daal die water.",
      "hoog → laag → hoog → laag",
      "elke keer 'n bietjie meer as 6 uur",
    ),
    tryOut("Die water is om twaalfuur hoog. Wanneer is dit laag?", [
      card("vroeg daardie aand", true, "Omtrent ses uur later. Daarna kom die water weer op."),
      card(
        "die volgende dag om twaalfuur",
        false,
        "Te lank. In een dag styg en daal dit meer as een keer.",
      ),
      card("net as die wind draai", false, "Wind maak golwe. Die styging en daling volg die Maan."),
    ]),
    tell(
      "By Nuwemaan en Volmaan trek die Son en die Maan in een lyn: springgety.",
      "Hoogwater ekstra hoog, laagwater ekstra laag",
      "In elke seisoen van die jaar",
    ),
    tell("Nou jy. Wat trek die water? Is dit 'n gewone dag, of Nuwemaan of Volmaan?"),
  ),
  ...NST_IDEAS_AF,
  ...G5_IDEAS_AF,
  ...G5_LATER_IDEAS_AF,
  ...G4_IDEAS_AF,
  ...G7_LATER_IDEAS_AF,
  ...MORE_IDEAS_AF,
]);
