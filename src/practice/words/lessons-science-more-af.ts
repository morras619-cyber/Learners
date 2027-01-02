/**
 * DRAFT Afrikaans lessons for the questions of kinds-science-more.ts, each with a second way that does
 * something else. Written as Afrikaans. Not yet read by a teacher or a first-language reader.
 */
import { card, inOrder, mixed, tell, tryOut, type WordLesson, type WordStep } from "./lesson";
import type { ScienceKind } from "./kinds-science-more";

const lesson = (
  kind: ScienceKind,
  prompt: string,
  steps: WordStep[],
  another: WordStep[],
): WordLesson => ({ kind, band: "4-7", prompt, steps, another });

export const SCIENCE_LESSONS_AF: WordLesson[] = mixed([
  lesson(
    "sci-goes-in",
    "Jy los badsout in 'n warm bad op. Watter een gaan in, en watter een neem dit op?",
    [
      tell(
        "Die wetenskapwoorde lyk baie eenders. Kyk na die stukkies waaruit hulle bestaan.",
        "-middel: dit doen die werk, soos 'n wasmiddel",
        "opgelos-: met hierdie een het dit gebeur, dit het ingegaan",
        "-baar: dit kan ingaan",
      ),
      tryOut("Watter een neem die ander op?", [
        card("die badwater", true, "Ja. Daar is baie meer daarvan, en die sout versprei daarin."),
        card("die badsout", false, "Dit was droë korrels. Waarin het hulle versprei?"),
      ]),
      tell("Ná die tyd kry die hele bad ook 'n naam. Dié woord eindig op -ing."),
      tell("Nou jy. Wie gaan in, en wie neem dit op? Kyk dan na die stukkies van die woord."),
    ],
    [
      tell(
        "Nog 'n manier: dink aan 'n hotel en sy gaste.",
        "die hotel → die woord met -middel",
        "die gaste → die woord met opgelos-",
        "on- voor aan 'n woord → nie",
      ),
      tryOut("Jy maak jellie met jelliekristalle en 'n beker warm water. Wie is die gaste?", [
        card("die kristalle", true, "Ja. Hulle gaan in, en dan kan jy hulle nie meer sien nie."),
        card(
          "wat in die beker is",
          false,
          "Dit was daar om die ander op te neem. Dit is dus die hotel.",
        ),
      ]),
      tryOut("'n Klippie val ook in die beker. Kry dit 'n kamer?", [
        card(
          "Nee, dit bly 'n klippie.",
          true,
          "Ja. Party gaste kan nooit inkom nie, al roer jy hoe lank.",
        ),
        card("Ja, dit is in die beker.", false, "Dit lê onder. Niks daarvan het versprei nie."),
      ]),
      tell("Nou jy. Wie is die hotel in jou vraag? En wie is die gaste, as hulle kan ingaan?"),
    ],
  ),
  lesson(
    "sci-circle-inside",
    "Elke roos is 'n blom. Is elke blom 'n roos?",
    [
      tell(
        "Teken 'n groot sirkel, en 'n klein sirkel daarbinne.",
        "die groot sirkel: alle blomme",
        "die klein sirkel binne-in: net die rose",
      ),
      tryOut("Waar kom 'n madeliefie?", [
        card(
          "in die groot sirkel, maar nie in die klein een nie",
          true,
          "Ja. Dit is 'n blom, maar dit is nie 'n roos nie.",
        ),
        card("in die klein sirkel", false, "Net rose woon daar. Is 'n madeliefie 'n roos?"),
        card("buite albei", false, "Dan sou dit glad nie 'n blom wees nie."),
      ]),
      tell(
        "Doen dit nou met dinge wat iemand bymekaargegooi het.",
        "die groot sirkel: twee of meer dinge in een pot",
        "die klein sirkel binne-in: een het in die ander opgelos",
      ),
      tell("Nou jy. Is dit in die groot sirkel? Is dit ook in die klein een?"),
    ],
    [
      tell(
        "Nog 'n manier: vra twee vrae, altyd in hierdie volgorde.",
        "1. Is daar twee of meer dinge in?",
        "2. Het een daarvan in die ander opgelos?",
      ),
      tryOut("Neute en rosyne lê in een bak. Wat antwoord jy?", [
        card("ja, en dan nee", true, "Ja. Twee dinge, maar jy kan nog elke rosyntjie uitsoek."),
        card(
          "ja, en dan ja",
          false,
          "Kyk in die bak. Het 'n neut in 'n rosyntjie versprei tot jy dit nie meer kon sien nie?",
        ),
        card("nee", false, "Tel hulle: neute en rosyne. Dit is twee."),
      ]),
      tell("Jy vra vraag 2 net ná 'n ja by vraag 1. Twee keer ja is dus iets besonders."),
      tell("Nou jy. Wat antwoord jy by vraag 1, en dan by vraag 2?"),
    ],
  ),
  lesson(
    "sci-word-part",
    "'n Stapper is gedehidreer. Waarvan het haar lyf te min?",
    [
      tell(
        "Wetenskaplikes bou lang woorde uit kort ou woorde. Party ken jy al.",
        "[hidr]o-: gede[hidr]eer",
        "[lito]-: 'n mono[liet] is een reuseblok daarvan",
        "[atmo]-: van 'n ou woord vir damp",
      ),
      tryOut("Waarvan het 'n stapper te min as sy gedehidreer is?", [
        card("water", true, "Ja. 'n Woord met hidro- in het dus daarmee te doen."),
        card("klippe", false, "Niemand word flou daarvan nie. Waarvoor vra sy as sy so dors is?"),
        card("wind", false, "Daarvan is daar baie op 'n berg. Wat wil sy drink?"),
      ]),
      tell("Nou jy. Soek die kort ou woord binne-in die lang een. Wat sê dit vir jou?"),
    ],
    [
      tell(
        "Nog 'n manier: staan op 'n strand en soek drie dinge.",
        "onder jou voete: waarop jy kan staan",
        "voor jou: waarin jy kan swem",
        "om jou gesig: wat jy kan inasem",
      ),
      tryOut("'n Vlieër hang bo die strand. Waarin is dit?", [
        card("in wat jy kan inasem", true, "Ja. Dit hang aan die wind, saam met die meeue."),
        card("in dit waarin jy kan swem", false, "Dan sou dit nat wees. Kyk op."),
      ]),
      tryOut("'n Krap het 'n gat gegrawe en sit diep daarin. Waarin is hy?", [
        card("in dit waarop jy kan staan", true, "Ja. Sy gat is in die strand self."),
        card(
          "in wat jy kan inasem",
          false,
          "Daar is 'n bietjie daarvan in die gat. Maar waarvan is die wande?",
        ),
      ]),
      tell("Nou jy. Sou jy daarop staan, daarin swem of dit inasem? Watter lang woord pas daarby?"),
    ],
  ),
  lesson(
    "sci-in-the-middle",
    "Vier kinders stap in kringe om 'n lamp. Wat staan stil?",
    [
      tell(
        "Elke kind bly op sy eie kring.",
        "die naaste kring: 'n kort stappie",
        "die verste kring: 'n lang stappie",
      ),
      tryOut("Al die kringe gaan om een ding. Wat is dit?", [
        card("die lamp", true, "Ja. Dit verlig elke kind, en dit bly waar dit is."),
        card("die langste kind", false, "Daardie kind stap ook, op 'n kring soos die ander."),
        card(
          "die kind op die naaste kring",
          false,
          "Sy stap ook. Wat is in die middel van haar kring?",
        ),
      ]),
      tell(
        "Ons woon op een van die stappers, en dié draai ook self. Dit lyk dus of die lamp verbygaan.",
      ),
      tell("Nou jy. Wat is in die plek van die lamp, en wie stap? Wat noem jy die kring?"),
    ],
    [
      tell("Nog 'n manier: jou ma staan stil in 'n veld. Jou maat stap om haar en neem 'n video."),
      tryOut("In die video skuif die bome agter jou ma verby. Wat gebeur regtig?", [
        card(
          "My maat gaan in die rondte, en sy staan stil.",
          true,
          "Ja. Wat jy sien verbygaan, hoef nie self te beweeg nie.",
        ),
        card(
          "Sy en die bome hardloop in die rondte.",
          false,
          "Bome kan nie hardloop nie. Wie se voete het gestap terwyl die video gemaak is?",
        ),
      ]),
      tryOut("Jy wil weet wie regtig in die rondte gaan. Waar sien jy dit die beste?", [
        card(
          "van hoog af",
          true,
          "Ja. Van daar sien jy wat in die middel bly, en wie daarom gaan.",
        ),
        card(
          "in die video",
          false,
          "In die video lyk dit of al die ander dinge beweeg. Dit is juis die moeilikheid.",
        ),
      ]),
      tell("Nou jy. Kyk van baie hoog af. Wat bly in die middel? Wie gaan daarom?"),
    ],
  ),
  lesson(
    "sci-line-through",
    "Draai 'n lemoen op 'n bord in die rondte. Watter deel daarvan maak nie 'n kring nie?",
    [
      tryOut("'n Stukkie skil aan die kant maak 'n kring. En die kolletjie heel bo?", [
        card(
          "Dit bly waar dit is, en draai net.",
          true,
          "Ja. En die kolletjie heel onder maak net so.",
        ),
        card(
          "Dit maak die grootste kring.",
          false,
          "Sit 'n kolletjie bo en een aan die kant, en vergelyk hulle.",
        ),
      ]),
      tell(
        "Dink nou aan 'n reguit lyn tussen daardie twee kolletjies. Die lemoen draai daarom.",
        "kolletjie bo → deur die middel → kolletjie onder",
      ),
      tryOut("'n Grootmens sny die lemoen oop. Kry jy die lyn?", [
        card(
          "Nee. Ek kan net daaraan dink.",
          true,
          "Ja. Dit wys hoe iets draai. Dit is nie 'n ding nie.",
        ),
        card(
          "Ja, 'n dun stokkie.",
          false,
          "Daar is net lemoen in. Niemand het 'n stokkie daarin gesteek nie.",
        ),
      ]),
      tell(
        "Nou jy. Die Aarde is nou die lemoen. Waar begin sy lyn, waardeur gaan dit en waar eindig dit?",
      ),
    ],
    [
      tell(
        "Nog 'n manier: staan op, strek jou arms uit en draai stadig op een plek in die rondte.",
      ),
      tryOut("Jou hande maak 'n groot kring in die kamer. Wat bly heeltyd bo dieselfde plek?", [
        card("die lyn van my kop tot my hakke", true, "Ja. Jy draai om daardie lyn."),
        card("my elmboë", false, "Hulle maak ook 'n kring, net kleiner as jou hande s'n."),
      ]),
      tryOut("Nou stap jy om 'n tafel. Is dit dieselfde beweging?", [
        card(
          "Nee. Nou volg ek 'n paadjie.",
          true,
          "Ja. Op een plek draai en 'n paadjie volg is twee dinge, elk met sy eie naam.",
        ),
        card(
          "Ja, ek gaan albei kere in die rondte.",
          false,
          "Kyk na jou voete. Die eerste keer het hulle op een plek gebly.",
        ),
      ]),
      tell("Nou jy. Is dit die lyn waarom jy draai, of 'n pad wat jy volg? Kan jy daaraan raak?"),
    ],
  ),
  lesson(
    "sci-lean",
    "'n Heiningpaal leun 'n bietjie. Van waar af meet jy hoeveel?",
    [
      tell(
        "Dink aan 'n streep wat van die paal se voet af reguit boontoe gaan. Begin daar.",
        "paal op daardie streep: 0°",
        "paal plat in die gras: 90°",
      ),
      tryOut("Hierdie paal leun 10°. Hoe lyk dit?", [
        card("amper reguit op", true, "Ja. 10 is naby 0, en dus is daar net 'n klein gaping."),
        card("amper plat", false, "Plat is 90. Hoe ver is 10 daarvan af?"),
      ]),
      tell(
        "Soms het jy ook 'n getal nodig: hoe ver die Aarde se lyn leun. Slaan dit in jou boek na.",
      ),
      tell("Nou jy. Hoe ver het dit van daardie streep af oorgeleun? Is dit min of baie?"),
    ],
    [
      tell(
        "Nog 'n manier: kyk na 'n horlosie. Die lang wyser is die paal.",
        "op die 12: dit leun glad nie",
        "op die 1: 30°",
        "op die 3: dit is plat, 90°",
      ),
      tryOut("Die wyser is halfpad tussen die 12 en die 1. Hoeveel leun dit?", [
        card("15°", true, "Ja. Dit is die helfte van 30."),
        card("60°", false, "Dit is by die 2. Jy is nog voor die 1."),
      ]),
      tell("Nou jy. Waarheen op die horlosie sou elkeen wys? Watter een is die naaste aan die 12?"),
    ],
  ),
  lesson(
    "sci-still-done",
    "Jy wil een koppie tee hê. Hoeveel water gooi jy in die ketel?",
    [
      tell(
        "Spaar beteken nie dat jy sonder iets moet klaarkom nie. Vra twee dinge.",
        "Kry ek nog wat ek wil hê?",
        "Gebruik dit minder elektrisiteit?",
      ),
      tryOut("Hoeveel water gooi jy in?", [
        card("een koppie", true, "Ja. Jy kry dieselfde tee, en die ketel is korter aan."),
        card(
          "soveel as wat ingaan",
          false,
          "Jy kry dieselfde een koppie tee. Die res is verniet warm gemaak.",
        ),
      ]),
      tell("Daar is nog 'n manier: stop wat loop terwyl niemand iets daaraan het nie."),
      tell("Nou jy. Word die werk nog gedoen? Gebruik dit minder, of meer? Of is dit verniet aan?"),
    ],
    [
      tell("Nog 'n manier: staan voor die kragmeter en kyk hoe die syfers loop."),
      tryOut("Almal gaan vir die dag uit. Die syfers loop nog vinnig. Hoekom?", [
        card("Iets het aangebly.", true, "Ja. Dit kos geld, en niemand kry iets daarvoor nie."),
        card("Die meter weet nie ons is uit nie.", false, "'n Meter tel net. Wat tel dit?"),
      ]),
      tryOut("Jy droog die wasgoed aan 'n draad, nie in 'n masjien nie. Wat doen die meter?", [
        card(
          "Dit loop stadiger, en die wasgoed word steeds droog.",
          true,
          "Ja. Dit is spaar: minder gebruik, en niks verloor nie.",
        ),
        card("Dit loop vinniger.", false, "Hoeveel elektrisiteit gebruik 'n wasgoeddraad?"),
      ]),
      tell(
        "Nou jy. Hou die meter dop. Loop dit vinniger of stadiger? Moet iemand sonder iets klaarkom?",
      ),
    ],
  ),
  lesson(
    "sci-what-decides",
    "Twee kosblikke hou albei brood vars, en albei is stewig. Hoe kies jy?",
    [
      tell(
        "Vra eers of albei die werk kan doen. Eers daarna tel ander dinge.",
        "die werk: brood vars hou, en nie breek nie",
        "ander dinge: die prys, hoe dit lyk, hoe dit voel",
      ),
      tryOut("Jy vat die groene, want jou span dra groen. Waarvolgens het jy gekies?", [
        card("hoe dit lyk", true, "Ja. Groen hou brood nie varser as rooi nie."),
        card(
          "hoe dit werk",
          false,
          "Die rooie doen dit net so goed. Dit kon dus nie jou keuse bepaal nie.",
        ),
      ]),
      tell("Nou jy. Wat is by albei dieselfde? Wat bly oor, en het dus die keuse bepaal?"),
    ],
    [
      tell(
        "Nog 'n manier: steek een ding weg, en kyk of jy nog kan kies.",
        "draai die pryskaartjie om",
        "maak jou oë toe",
        "trek dik handskoene aan",
      ),
      tryOut(
        "Twee komberse is ewe warm. Met dik handskoene aan kan jy nie meer kies nie. Waaroor het dit gegaan?",
        [
          card(
            "hoe dit voel",
            true,
            "Ja. Die handskoene het dit weggevat, en al die ander dinge was dieselfde.",
          ),
          card(
            "die prys",
            false,
            "Jy kan 'n prys met handskoene aan lees. Wat kan jy nie daarmee doen nie?",
          ),
        ],
      ),
      tell(
        "Maar wat as een kombers die koue deurlaat? Dan doen dit nie sy werk nie. Dit kom altyd eerste.",
      ),
      tell("Nou jy. Wat moet jy wegsteek sodat niemand meer kan kies nie?"),
    ],
  ),
  lesson(
    "sci-seeds-inside",
    "Is 'n eiervrug 'n groente of 'n vrug?",
    [
      tell(
        "Dit hang daarvan af vir wie jy vra.",
        "'n kok: is dit soet?",
        "'n wetenskaplike: dra dit die sade?",
      ),
      tryOut(
        "'n Grootmens sny 'n eiervrug oop. Dit is vol klein saadjies. Wat sê 'n wetenskaplike?",
        [
          card("Dit is 'n vrug.", true, "Ja. Dit is nie soet nie, maar dit is die kok se vraag."),
          card(
            "Dit is nie 'n vrug nie, want niemand eet dit rou nie.",
            false,
            "Dit gaan oor eet. Wat het jy daarin gesien?",
          ),
        ],
      ),
      tell("Nou jy. Vra die wetenskaplike se vraag. Wat sou jy sien as dit oopgesny word?"),
    ],
    [
      tell("Nog 'n manier: moenie iets sny nie. Gaan terug na die dag toe die plant geblom het."),
      inOrder("Sit 'n eiervrug se storie in volgorde.", [
        card("'n Pers blom gaan oop.", true, "Ja. Alles begin by 'n blom."),
        card(
          "Die kroonblare val af.",
          true,
          "'n Klein groen knoppie bly agter.",
          "Wat moet eers daar wees voordat iets daarvan kan afval?",
        ),
        card(
          "Die knoppie word groot en blink.",
          true,
          "Die eiervrug en sy sade hang dus waar die blom was.",
          "Waar kom hierdie knoppie vandaan? Soek dit eers.",
        ),
      ]),
      tryOut("'n Raap word ook groot en rond. Hang dit waar 'n blom was?", [
        card("Nee, dit sit onder die grond.", true, "Ja. Dit is dus 'n ander deel van die plant."),
        card("Ja, dit is ook rond.", false, "Rond is nie genoeg nie. Waar trek jy 'n raap uit?"),
      ]),
      tell("Nou jy. Was daar eers 'n blom op daardie plek, of het dit iewers anders groot geword?"),
    ],
  ),
  lesson(
    "sci-built-to-travel",
    "'n Veer, 'n kurkprop, 'n broodkorsie en 'n stukkie Velcro lê in die gras. Waarheen gaan elkeen?",
    [
      tell(
        "Moenie na die naam kyk nie. Kyk hoe elkeen gebou is.",
        "veer: breed, en dit weeg amper niks",
        "kurkprop: lig, en geen water kom in nie",
        "Velcro: vol piepklein kloutjies",
        "broodkorsie: iemand wil dit eet",
      ),
      tryOut("'n Hond hardloop deur die gras. Watter een gaan saam?", [
        card(
          "die Velcro",
          true,
          "Ja. Die kloutjies gryp sy hare vas. Later laat hulle op 'n ander plek los.",
        ),
        card("die kurkprop", false, "Dit is te glad om vas te hou. Waarin is dit beter?"),
      ]),
      tryOut("Dit reën so hard dat 'n stroompie verbyloop. Watter een vaar weg?", [
        card("die kurkprop", true, "Ja. Dit bly bo, en die stroompie doen die werk."),
        card("die Velcro", false, "Dit klou aan die gras. Soek die een wat bo bly."),
      ]),
      tell("Nou jy. Hoe is dit gebou? Wat het dit nodig om van die ou plant af weg te kom?"),
    ],
    [
      tell(
        "Nog 'n manier: wees self die plant. Jy kan nie loop nie, en jou kleintjies het hul eie plek nodig.",
      ),
      tryOut("Jy woon op 'n rivieroewer. Watter van jou sade kom ver weg?", [
        card(
          "ligtes met 'n jas wat hulle droog hou",
          true,
          "Ja. Hulle bly bo-op die water, en die rivier dra hulle weg.",
        ),
        card("dié wat so swaar soos lood is", false, "Hulle sink langs jou. Wie sou hulle dra?"),
      ]),
      tryOut("'n Dier kom verby. Watter van jou sade gaan saam?", [
        card(
          "dié met 'n happie om hulle",
          true,
          "Ja. Die dier stop vir die happie, en die sade reis saam.",
        ),
        card("dié onder my bas", false, "Die dier kry dit nie. Wat sou hom laat stop?"),
      ]),
      tell("Nou jy. Kyk hoe hierdie saad gebou is. Wat kan dit van die ou plant af wegdra?"),
    ],
  ),
  lesson(
    "sci-life-pieces",
    "'n Geitjie hoor 'n mot, hardloop teen die muur op en sluk dit in. Wat wys dat hy lewe?",
    [
      tell(
        "Sny die storie in klein stukkies. Elke stukkie is iets wat lewende dinge doen.",
        "Hy hoor die mot: hy merk wat naby hom gebeur.",
        "Hy hardloop: hy gaan van een plek na 'n ander.",
        "Hy sluk: hy kry sy kos.",
      ),
      tryOut(
        "Later het sy misbolletjies 'n wit punt. Dit is afval wat sy lyf gemaak het. Watter stukkie is dit?",
        [
          card("Hy raak van afval ontslae.", true, "Ja. Elke lewende ding moet dit ook doen."),
          card("Hy kry sy kos.", false, "Dit was vroeër. Gaan hierdie in, of kom dit uit?"),
        ],
      ),
      tell(
        "Nie alles is so 'n stukkie nie. Vra: doen elke lewende ding dit, 'n boom ook?",
        "'n Boom draai sy blare na die lig: ja, al is dit stadig",
        "'n Boom vertel 'n grap: nee",
      ),
      tell("Een stukkie is nie genoeg nie. 'n Lewende ding doen hulle almal, en 'n masjien nie."),
      tell(
        "Nou jy. Wat doen hierdie een? Soek die woord daarvoor, en vra: sou 'n boom dit ook doen?",
      ),
    ],
    [
      tell(
        "Nog 'n manier: sit 'n opwenmuis langs 'n regte muis.",
        "Albei hardloop oor die vloer. Albei maak geraas.",
      ),
      tryOut("Wat doen net die regte muis?", [
        card("Hy kry kleintjies.", true, "Ja. Geen speelding het dit al ooit gedoen nie."),
        card("Hy hardloop oor die vloer.", false, "Die speelding doen dit ook as jy dit opwen."),
      ]),
      tell(
        "Een ding alleen bewys dus niks nie. Iets wat lewe, doen al hierdie dinge, elk op sy eie manier.",
      ),
      tryOut("Jy kom ná 'n maand terug. Wat sien jy nou aan die regte muis?", [
        card("Hy is groter as tevore.", true, "Ja. Die speelding is nog net so klein."),
        card(
          "Hy is 'n ander kleur geverf.",
          false,
          "Iemand kan dit aan die speelding doen. Wat doen 'n lyf vanself?",
        ),
      ]),
      tell("Nou jy. Doen elke lewende ding dit, selfs 'n boom op sy eie manier? Wat noem ons dit?"),
    ],
  ),
  lesson(
    "sci-hard-around-soft",
    "Hoekom het 'n horlosie 'n glasie oor sy wysers?",
    [
      tell(
        "Iets fyns sit agter iets hards.",
        "fyn en maklik om te breek: die horlosie se wysers",
        "hard, en daarvoor: die glasie",
      ),
      tryOut("Tik saggies op jou kop, en dan op jou maag. Waar kry jy 'n harde muur?", [
        card("op my kop", true, "Ja. Daar moet dus iets sags agter wees."),
        card("op my maag", false, "Jy kan dit 'n bietjie indruk. Voel weer aan jou kop."),
      ]),
      tryOut("Sit jou hande op jou sye en haal diep asem. Wat voel jy?", [
        card("harde stawe wat op en af gaan", true, "Ja. Wat beweeg dus daaragter as jy asemhaal?"),
        card("een toe boks", false, "Voel met jou vingerpunte. Daar is gapings in."),
      ]),
      tell(
        "Nou jy. Soek die plek aan jou eie lyf. Watter sagte deel sit net agter die harde deel?",
      ),
    ],
    [
      tell(
        "Nog 'n manier: pak drie sagte dinge in harde bokse om hulle te pos.",
        "1. 'n ronde poeding",
        "2. 'n lang sagte koord wat moet kan buig",
        "3. twee ballonne wat aanhou swel",
      ),
      tryOut("Wat gebruik jy vir die twee ballonne?", [
        card(
          "'n hok wat 'n bietjie kan oopgaan",
          true,
          "Ja. Die stawe keer, en daar is nog plek om te swel.",
        ),
        card("'n stywe blik", false, "Dan kan hulle nooit swel nie. En hulle moet, heeldag lank."),
      ]),
      tryOut("En vir die lang koord?", [
        card(
          "'n buis van baie kort stukkies",
          true,
          "Ja. Dit is hard, en tog buig dit saam met die koord.",
        ),
        card("een lang stywe pyp", false, "Dit sou veilig wees, maar hoe sou dit buig?"),
      ]),
      tell("Nou jy. Is jou sagte deel rond, of lank, of swel dit? Watter bene is sy boks?"),
    ],
  ),
  lesson(
    "sci-hold-and-let-go",
    "Dit stortreën op 'n teerpad en op 'n grasperk. Waar is die reën 'n uur later?",
    [
      tryOut("Wat gebeur op die teerpad?", [
        card(
          "Alles loop op een slag weg.",
          true,
          "Ja. Die stormwaterpype is vol, en dan is die pad weer droog.",
        ),
        card(
          "Dit sak in die teer in.",
          false,
          "Teer laat niks deur nie. Waarheen moet dit dus gaan?",
        ),
      ]),
      tryOut("En wat gebeur op die grasperk?", [
        card(
          "Dit sak in, en kom later bietjie vir bietjie uit.",
          true,
          "Ja. Die pype kry dus minder op 'n slag, maar dit hou langer aan.",
        ),
        card("Net soos op die pad.", false, "Stap môre daaroor. Jou skoene word nog nat."),
      ]),
      tell(
        "Nou jy. Is hierdie plek soos die pad of soos die grasperk? Wat kry die rivier, en wanneer?",
      ),
    ],
    [
      tell(
        "Nog 'n manier: driehonderd motors ry uit 'n parkeerterrein.",
        "al die uitgange op een slag oop",
        "of een slagboom wat een motor op 'n slag deurlaat",
      ),
      tryOut("Wanneer word die straat daar buite te vol?", [
        card(
          "as almal op een slag uitry",
          true,
          "Ja. Die straat kan nie so baie op een slag vat nie.",
        ),
        card(
          "as een op 'n slag uitry",
          false,
          "Dan kom hulle een vir een, en die straat bly aan die gang.",
        ),
      ]),
      tryOut("Dit is laat, en net die een slagboom is gebruik. Wat sien jy in die straat?", [
        card("Daar ry nog motors.", true, "Ja. Dié wat binne gewag het, kom nog uit."),
        card(
          "Dit is al ure lank leeg.",
          false,
          "So is dit as almal op een slag uitgery het. Wat is nou nog binne?",
        ),
      ]),
      tell("Nou jy. Wat is die parkeerterrein, wat is die motors, en wat is die straat?"),
    ],
  ),
  lesson(
    "sci-feel-or-see",
    "Jy sit met jou oë toe, en die skaduwee skuif van jou af weg. Hoe weet jy dit?",
    [
      tryOut("Jou oë is toe. Wat sê vir jou dat jy in die son is?", [
        card("My vel word warm.", true, "Ja. Dit is een ding wat van die Son na ons toe kom."),
        card("Ek hoor dit brom.", false, "Luister mooi. Die Son is stil. Wat sê jou vel?"),
      ]),
      tryOut("Maak nou jou oë oop, met jou rug na die Son. Wat het nog na jou toe gekom?", [
        card(
          "Ek kan sien waar ek is.",
          true,
          "Ja. Dit is die ander ding, en jy het nie 'n lamp nodig nie.",
        ),
        card("Ek kan die gras ruik.", false, "Die reuk kom van die gras. Wat laat jou dit sien?"),
      ]),
      tell("Nou jy. Is dit iets wat jy op jou vel voel, of iets waarby jy kan sien?"),
    ],
    [
      tell(
        "Nog 'n manier: gooi 'n dik kombers oor die een punt van 'n houttafel buite. Los die res oop.",
      ),
      tryOut("Ná 'n uur voel jy die tafelblad aan albei punte. Wat is anders?", [
        card("Dit is koeler onder die kombers.", true, "Ja. Iets kon dus nie daar inkom nie."),
        card(
          "Daar is geen verskil nie.",
          false,
          "Probeer dit op 'n sonnige dag. Sit jou hand plat op albei.",
        ),
      ]),
      tryOut("Loer by een hoek in. Wat kon ook nie daar inkom nie?", [
        card("Dit is donker daar.", true, "Ja. Die kombers keer dus twee verskillende dinge."),
        card(
          "Dit raas daar.",
          false,
          "Die kombers maak nie geraas nie. Wat kan jy nie daar doen nie?",
        ),
      ]),
      tell(
        "Nou jy. Wat sou nie onder die kombers gebeur nie: word dit nie warm nie, of nie helder nie?",
      ),
    ],
  ),
  lesson(
    "sci-row-of-names",
    "Hoe onthou jy 'n lang ry name in die regte volgorde?",
    [
      tell(
        "Maak 'n sin. Elke woord begin met dieselfde letter as 'n naam, en die volgorde bly dieselfde.",
        "Ma Vra Altyd Melk Jan Skink Uit Nuuskierigheid",
        "die eerste woord: die naaste aan die Son",
      ),
      tryOut("Twee woorde begin met 'n M. Hoe weet jy watter naam by watter een pas?", [
        card(
          "Ek tel waar die woord staan.",
          true,
          "Ja. Een is die eerste woord, en die ander een is die vierde.",
        ),
        card("Ek raai.", false, "Jy hoef nie te raai nie. Tel die woorde op jou vingers."),
      ]),
      tell("Nou jy. Sê die sin, en gee elke woord 'n naam. Watter woord het jy nodig?"),
    ],
    [
      tell(
        "Nog 'n manier: hou agt vingers op, duime ingevou en palms van jou af weg.",
        "linkerpinkie: die naaste aan die Son",
        "dan verder, vinger vir vinger, na regs",
      ),
      tryOut("Jy tik hulle een vir een. Aan watter hand is nommer vyf?", [
        card(
          "aan die regterhand",
          true,
          "Ja. Vier aan die linkerhand, en dan begin die verste vier.",
        ),
        card("aan die linkerhand", false, "Tel weer. Hoeveel vingers is aan daardie hand op?"),
      ]),
      tell("Slaan die ry name in jou boek na. Gee elke vinger een, en sê hulle sonder om te kyk."),
      tell(
        "Nou jy. Tik vinger vir vinger tot by die een wat jy nodig het. Wie staan weerskante daarvan?",
      ),
    ],
  ),
  lesson(
    "sci-rot-or-melt",
    "'n Ou koerant en 'n appelstronk lê op die tafel. Waarheen moet elkeen gaan?",
    [
      tell(
        "Vra wat nog daarmee gedoen kan word.",
        "Kan 'n fabriek iets nuuts daarvan maak?",
        "Kom dit van iets wat geleef het, en sal dit vrot?",
        "Nie een van die twee nie? Dan gaan dit na die ashoop.",
      ),
      tryOut("Waarheen gaan die appelstronk?", [
        card(
          "terug tuin toe, om te vrot",
          true,
          "Ja. Wurms en piepklein lewende dinge maak daarvan kos vir die grond.",
        ),
        card(
          "na 'n fabriek",
          false,
          "Geen fabriek kan 'n stronk in 'n nuwe appel druk nie. Wat doen dit vanself?",
        ),
      ]),
      tryOut("En die koerant, as dit skoon en droog is?", [
        card(
          "na 'n fabriek wat nuwe papier maak",
          true,
          "Ja. Dit word geweek en gepers, en weer gebruik.",
        ),
        card("na die ashoop", false, "Daar lê dit onder die grond. Maar dit kan nog gebruik word."),
      ]),
      tell("Nou jy. Vra albei vrae. Kan dit nuut gemaak word, kan dit vrot, of nie een nie?"),
    ],
    [
      tell(
        "Nog 'n manier: begrawe dit in jou gedagtes, en grawe dit ná 'n jaar weer uit.",
        "'n koolblaar: jy kry net donker grond",
        "'n vurk: dit is nog 'n vurk",
      ),
      tryOut("Wat sê die vurk vir jou?", [
        card(
          "Die tuin kan dit nie gebruik nie.",
          true,
          "Ja. Smelt dit dus, en maak iets nuuts daarvan.",
        ),
        card(
          "Dit moet langer daar lê.",
          false,
          "Dit sal nog daar lê as jy oud is. Wat anders kan daarmee gedoen word?",
        ),
      ]),
      tryOut(
        "Jy kry 'n vetterige papierbord met 'n blink lagie. 'n Fabriek wil dit nie hê nie. Wat nou?",
        [
          card(
            "Dit moet na die ashoop gaan.",
            true,
            "Ja. Dit vrot nie, en geen fabriek kan iets daarmee doen nie.",
          ),
          card(
            "Dit gaan saam met die skoon bottels.",
            false,
            "Een vuil ding kan 'n hele sak bederf. Hou dit eenkant.",
          ),
        ],
      ),
      tell("Nou jy. Wat sou jy ná 'n jaar kry? En as dit nog daar is, wie kan dit gebruik?"),
    ],
  ),
  lesson(
    "sci-far-from-shop",
    "Jy gaan stap vyf dae lank, ver van enige winkel. Wat gaan in jou rugsak?",
    [
      tell(
        "Vra drie dinge oor elke kos.",
        "Hou dit dae lank sonder 'n yskas?",
        "Kan ek dit op een klein vuurtjie kook?",
        "Voed dit die lyf, of gee dit die kos smaak?",
      ),
      tryOut("Watter een kry drie keer ja?", [
        card("lensies", true, "Ja. Dit hou maande lank, en dit kook in een pot."),
        card(
          "vars maalvleis",
          false,
          "Dit is goeie kos, maar op die tweede warm dag is dit nie meer veilig nie.",
        ),
        card("toffies", false, "Dit hou goed. Maar kan 'n lyf heeldag op toffies stap?"),
      ]),
      tell("Nou jy. Vra die drie dinge. En wie gaan dit eet: ook iemand wat baie klein is?"),
    ],
    [
      tell(
        "Nog 'n manier: volg die kos op sy reis, en kyk waar dit vashaak.",
        "vragmotor → voorraadtent → pot → bord",
      ),
      tryOut("'n Krat jogurt gaan in die somer op hierdie reis. Waar haak dit vas?", [
        card(
          "in die voorraadtent",
          true,
          "Ja. Dit is dae lank warm daarin, en daar is nie 'n yskas nie.",
        ),
        card("op die bord", false, "So ver kom dit nooit nie. Waar moet dit wag?"),
      ]),
      tryOut("En 'n bevrore pizza wat vandag met 'n koue vragmotor kom?", [
        card("by die pot", true, "Ja. Daar is 'n vuur, maar daar is nie 'n oond nie."),
        card(
          "op die vragmotor",
          false,
          "Die vragmotor was koud, en dus het dit so ver gekom. Wat kort jy dan?",
        ),
      ]),
      tell(
        "Nou jy. Stuur elke kos op hierdie reis. Wie wag by die bord, en kan hulle daarop sterk word?",
      ),
    ],
  ),
]);
