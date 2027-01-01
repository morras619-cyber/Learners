/**
 * DRAFT Afrikaans lessons for the reading skills of kinds-reading.ts, not yet read by a teacher or
 * a first-language reviewer. Each has a very small text of its own. It teaches a way to read that
 * works on any text, so it never says anything about the child's own passage or answer.
 */
import { card, inTheText, mixed, tell, tryOut, type WordLesson } from "./lesson";

const theme: WordLesson = {
  kind: "read-theme",
  band: "4-7",
  prompt: "Wat is die boodskap van die storie oor Zinhle se ketel?",
  steps: [
    tell(
      "Lees hierdie klein storie. Wat loop verkeerd, en wat verander aan die einde?",
      "Zinhle het haar stukkende ketel geheim gehou.",
      "Dae lank het sy koue tee gedrink.",
      "Toe vertel sy vir Pa. Hy maak dit in 'n minuut reg.",
    ),
    tryOut("Watter een kan ook iemand help wat nie 'n ketel het nie?", [
      card(
        "Vra gouer hulp.",
        true,
        "Dit kom uit die hele storie, en dit geld vir ander mense ook. Dit is 'n boodskap.",
      ),
      card(
        "Pa het die ketel reggemaak.",
        false,
        "Dit is waar, maar dit sê net wat gebeur het. 'n Boodskap is wat ons daaruit leer.",
      ),
      card(
        "Koue tee is sleg vir jou.",
        false,
        "Die storie sê dit nêrens nie. Dit sê net dat sy dit gedrink het.",
      ),
    ]),
    tell(
      "Boodskap, tema en les vra: wat leer ons? Toets elke antwoord met twee vrae.",
      "Wys die hele storie dit, tot aan die einde?",
      "Geld dit vir ander mense ook?",
    ),
    tell("Nou jy. Wat het aan die einde verander? Wat kan enigiemand daaruit leer?"),
  ],
};
const predict: WordLesson = {
  kind: "read-predict",
  band: "4-7",
  prompt: "Jy sien net die titel 'Die leë visbak'. Waaroor sal die storie gaan?",
  steps: [
    tell(
      "Gebruik net wat jy kan sien. Watter woorde in die titel gee 'n leidraad?",
      "Die [leë] [visbak]",
    ),
    tryOut("Watter voorspelling gebruik albei leidrade?", [
      card(
        "'n Troetelvis het verdwyn.",
        true,
        "'n Visbak, en daar is niks in nie. Albei leidrade pas.",
      ),
      card("'n Seun leer swem.", false, "Swem het ook met water te doen, maar waar is die visbak?"),
      card(
        "'n Visserman vang tien visse op see.",
        false,
        "Dit gebruik 'vis'. Maar waar is die bak, en wat is leeg?",
      ),
    ]),
    tell(
      "'n Voorspelling is 'n raaiskoot met 'n rede. As jy verder lees, kan dit nog anders uitdraai.",
      "Ek dink ..., want die titel sê ...",
    ),
    tell("Nou jy. Soek die sterk woorde in die titel. Watter antwoord gebruik hulle almal?"),
  ],
};
const person: WordLesson = {
  kind: "read-person",
  band: "4-7",
  prompt: "Watter woord beskryf Musa die beste?",
  steps: [
    inTheText("Die storie sê nooit hoe Musa is nie. Dit wys dit. Tik op wat hy doen.", [
      card(
        "Musa se vlieër sit vas in 'n boom.",
        false,
        "Dit het met hom gebeur. Hy doen nog niks nie.",
      ),
      card("Hy probeer met 'n stok, 'n tou en 'n leer.", true, "Hy doen dit. Hy hou nie op nie."),
      card("Teen donker sê hy: Môre probeer ek weer.", true, "Sy eie woorde wys dit ook."),
    ]),
    tryOut("Watter woord pas by wat hy doen en sê?", [
      card("vasberade", true, "Drie keer probeer, en môre weer. Hy gee nie op nie."),
      card(
        "hartseer",
        false,
        "Miskien was hy. Maar geen sin wys dit nie, en dit is 'n gevoel wat verbygaan.",
      ),
      card("lank", false, "Hy het 'n leer nodig! En dit sê hoe hy lyk, nie hoe hy is nie."),
    ]),
    tell(
      "Gee elke keer 'n rede. Is daar geen rede in die teks nie? Los dan daardie woord.",
      "Hy is ..., want hy ...",
    ),
    tell("Nou jy. Begin, einde of die hele storie? Kyk daar. Wat doen en sê die persoon?"),
  ],
};
const rhyme: WordLesson = {
  kind: "read-rhyme",
  band: "4-7",
  prompt: "Watter woord rym met 'reis'?",
  about: "reis",
  steps: [
    tell(
      "Rym is vir jou ore. Sê die woord hardop, van sy laaste sterk klank tot die einde.",
      "r[eis]",
    ),
    tryOut("Sê elke woord hardop. Watter een eindig met dieselfde klank?", [
      card("ys", true, "Reis, ys. Hulle lyk anders, maar aan die einde klink hulle dieselfde."),
      card("reën", false, "Die begin is dieselfde. Rym gaan oor die einde."),
      card(
        "roos",
        false,
        "Dit eindig ook op s. Maar sê dit: roos, reis. Die klank voor die s verskil.",
      ),
      card("bus", false, "Jy kan met 'n bus reis, maar die woorde klink nie eenders nie."),
    ]),
    tell(
      "Nou jy. Sê jou woord hardop, dan elke antwoord. Luister van die laaste sterk klank tot die einde.",
    ),
  ],
};
const table = ["Maandag: 6 voëls", "Dinsdag: 11 voëls", "Woensdag: 4 voëls"];
const most: WordLesson = {
  kind: "read-most",
  band: "4-7",
  prompt: "Op watter dag het Kabelo die minste voëls gesien?",
  steps: [
    tell("Soek eers die woord wat sê wat jy soek: die meeste, of die minste?", ...table),
    tryOut("Die vraag vra die MINSTE. Waarna soek jy?", [
      card("die kleinste getal", true, "Minste beteken die kleinste getal: hier is dit 4."),
      card("die grootste getal", false, "Dit is vir 'meeste'. Lees die vraag nog 'n keer."),
      card("die eerste getal", false, "Die volgorde in die tabel sê niks nie. Kyk na elke getal."),
    ]),
    tryOut("Jy het die 4 gekry. Wat is die antwoord op 'Op watter dag?'", [
      card("Woensdag", true, "Gaan van die getal terug na sy naam. Die vraag vra 'n dag."),
      card("4", false, "Dit is hoeveel voëls. Die vraag vra watter dag."),
      card("Dinsdag", false, "Dinsdag het 11, die meeste. Kyk weer na die woord 'minste'."),
    ]),
    tell("Nou jy. Soek jy die grootste of die kleinste? Kry die getal, en lees dan sy naam."),
  ],
};
const more: WordLesson = {
  kind: "read-more",
  band: "4-7",
  prompt: "Hoeveel meer voëls het Kabelo op Dinsdag as op Maandag gesien?",
  steps: [
    tell("Daar is twee dae in die vraag. Soek die getal vir elkeen.", ...table),
    tryOut("Wat vra 'hoeveel meer as'?", [
      card(
        "hoe groot die verskil is",
        true,
        "Van 6 tot by 11 is 5 treë. Dus 11 − 6 = 5 voëls meer.",
      ),
      card(
        "hoeveel op Dinsdag",
        false,
        "Dit is 11. Dit sê nog nie hoe dit van Maandag verskil nie.",
      ),
      card(
        "hoeveel altesaam",
        false,
        "Vir altesaam tel jy op: 6 + 11. 'Meer as' vergelyk die twee dae.",
      ),
    ]),
    tell("Toets dit agteruit.", "6 voëls en nog 5 = 11 voëls"),
    tell("Nou jy. Soek die twee getalle. Hoe ver is dit van die kleinste tot by die grootste?"),
  ],
};
const purpose: WordLesson = {
  kind: "read-purpose",
  band: "4-7",
  prompt: "Wat is die doel van die teks oor die weggeraakte kat?",
  steps: [
    tell(
      "Lees dit. Wat hoop die skrywer sal jy doen nadat jy dit gelees het?",
      "WEG: grys kat met een wit poot.",
      "Het jy haar gesien? Bel mev. Naidoo.",
    ),
    tryOut("Watter doel pas by alles?", [
      card(
        "om lesers te vra om die kat te help soek",
        true,
        "Die skrywer wil hê jy moet kyk en bel. Elke reël help daarmee.",
      ),
      card(
        "om 'n grys kat te beskryf",
        false,
        "Dit beskryf haar wel, maar net sodat jy haar kan herken.",
      ),
      card("om 'n kat te verkoop", false, "Ek sien geen prys nie, en sy wil haar kat terughê."),
    ]),
    tell(
      "Skrywers wil meestal een van hierdie dinge hê.",
      "jy moet iets [weet]",
      "jy moet iets [doen] of [koop]",
      "jy moet iets [geniet]",
    ),
    tell("Nou jy. Wat moet die leser ná die lees weet, doen of geniet?"),
  ],
};
const reader: WordLesson = {
  kind: "read-reader",
  band: "4-7",
  prompt: "Vir wie is hierdie advertensie?",
  steps: [
    inTheText("Met wie praat die skrywer? Tik op die leidrade.", [
      card("Moeg daarvan om swaar sakke hondekos te dra?", true, "Wie koop hondekos? 'n Leidraad."),
      card(
        "Ons bring dit tot by jou deur.",
        false,
        "Dit is wat hulle doen. Dit wys nog nie vir wie nie.",
      ),
      card("Jou hond sal jou bedank!", true, "'Jou hond': die leser het 'n hond. 'n Leidraad."),
    ]),
    tryOut("Wie pas by albei leidrade?", [
      card("mense met honde", true, "Hulle dra die sakke, en dit is hulle hond."),
      card(
        "honde",
        false,
        "Die advertensie gaan oor hulle kos, maar honde lees nie en betaal nie.",
      ),
      card(
        "almal",
        false,
        "Nie hier nie: iemand sonder 'n hond het dit nie nodig nie. Maar party tekste is regtig vir almal.",
      ),
    ]),
    tell("Nou jy. Wie is 'jy' in die teks? Wie sou dit nodig hê?"),
  ],
};
const choice: WordLesson = {
  kind: "read-choice",
  band: "4-7",
  prompt: "Hoekom skryf die skrywer 'Tik. Tak. Tik.' in die storie?",
  steps: [
    tell(
      "Skrywers kies. Haal daardie deel weg en lees weer. Wat verloor jy?",
      "Lwazi wag vir die uitslae. [Tik. Tak. Tik.]",
      "Lwazi wag vir die uitslae.",
    ),
    tryOut("Wat het daardie drie woorde vir jou, die leser, gedoen?", [
      card(
        "Ek kon die horlosie hoor en voel hoe lank Lwazi wag.",
        true,
        "Dit is hoekom hulle daar is: hulle laat die leser iets hoor en voel.",
      ),
      card(
        "Ek het geleer dat daar 'n horlosie is.",
        false,
        "Een 'tik' sou dit al sê. Hoekom drie, elke keer met 'n punt?",
      ),
      card(
        "Hulle het die bladsy langer gemaak.",
        false,
        "Dit word wel langer, maar geen skrywer kies woorde daarvoor nie.",
      ),
    ]),
    tell(
      "Dit werk ook vir 'n prent, 'n groot letter of 'n prys.",
      "Daarsonder: wat sou ek nie sien, voel of doen nie?",
    ),
    tell("Nou jy. Haal daardie deel in jou gedagtes weg. Wat verander vir die leser?"),
  ],
};
const all: WordLesson = {
  kind: "read-all",
  band: "4-7",
  prompt: "Kies AL die dinge wat Ayesha vir die staptog inpak.",
  steps: [
    tell(
      "'Kies al' is 'n paar klein vragies. Vra elkeen apart: ja of nee?",
      "Ayesha pak 'n flits en twee appels in.",
      "Haar reënjas bly tuis, want die lug is blou.",
    ),
    tryOut("Kyk na die reënjas. Is dit 'n ja?", [
      card("Nee, dit bly tuis.", true, "Die woord staan in die teks, maar die teks sê nee."),
      card(
        "Ja, ek sien die woord in die teks.",
        false,
        "Om die woord te sien, is nie genoeg nie. Lees die hele sin waarin dit staan.",
      ),
      card(
        "Ja, 'n mens het dit nodig.",
        false,
        "Dit is 'n goeie plan, maar dit is joune. Wat sê die teks?",
      ),
    ]),
    tryOut("Die flits is 'n ja. Is jy klaar?", [
      card("Nee, ek toets elke antwoord.", true, "Reg: die appels is ook 'n ja."),
      card("Ja, ek het een.", false, "Daar kan meer as een wees. Kyk na elkeen."),
    ]),
    tell("Nou jy. Waar in die teks, tabel of prent sien jy dit? Nêrens nie? Dan is dit 'n nee."),
  ],
};

export const READING_LESSONS_AF: WordLesson[] = mixed([
  theme,
  predict,
  person,
  rhyme,
  most,
  more,
  purpose,
  reader,
  choice,
  all,
]);
