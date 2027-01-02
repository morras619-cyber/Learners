/**
 * DRAFT Afrikaans lessons for the Natural Sciences and Technology ideas of Grade 5, Terms 2 to 4 (ideas.ts),
 * not yet read by a teacher or a first-language reader. The example is never the one in the child's question, and the
 * lesson leaves the last step, from the example to the question, to the child.
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const G5_LATER_IDEAS_AF: WordLesson[] = [
  idea(
    "idea-metal-or-not",
    "'n Hamer val op 'n metaalbak en op 'n glasbak. Wat gebeur met elkeen?",
    tryOut("Wat gebeur met die metaalbak?", [
      card("Dit kry 'n duik, maar bly heel.", true, "Metaal gee mee en kry 'n nuwe vorm."),
      card(
        "Dit breek in skerp stukkies.",
        false,
        "Dit is wat die glas doen. Metaal gee eerder mee.",
      ),
    ]),
    tell(
      "Kyk nou na hulle. Skoon metaal gooi die lig terug, soos 'n spieël.",
      "Nuwe muntstuk: gooi die lig terug",
      "Ou baksteen: gooi dit nie terug nie",
    ),
    tell("Nog 'n toets is hitte. 'n Metaalpan staan elke dag op 'n warm stoof en hou sy vorm."),
    tell(
      "Nou jy. Dink aan die ding self. Hoe lyk dit, en wat gebeur as jy dit slaan of warm maak?",
    ),
  ),
  idea(
    "idea-trace-back",
    "'n Trui is van wol gemaak. Waar het dit begin?",
    tell("Gaan stap vir stap terug. Vra elke keer: en waar kom dit vandaan?", "trui ← wol ← skaap"),
    tryOut("Gaan terug van 'n pakkie slaptjips af. Waar het dit begin?", [
      card(
        "as 'n plant",
        true,
        "Slaptjips word van aartappels gesny, en 'n aartappel groei aan 'n plant.",
      ),
      card("in 'n winkel", false, "Die winkel verkoop dit net. Wie het dit gemaak, en waarvan?"),
      card("in 'n fabriek", false, "Die fabriek het dit van iets gemaak. Wat was dit?"),
    ]),
    tell(
      "Party dinge groei. Ander dinge het nooit gelewe nie: mense moet hulle in die grond gaan soek.",
    ),
    tell("Nou jy. Gaan stap vir stap terug. Het dit gegroei, of het dit nooit gelewe nie?"),
  ),
  idea(
    "idea-new-material",
    "Jy meng meel, melk en eiers en bak 'n pannekoek. Kan jy die meel terugkry?",
    tell(
      "Beskryf dit voor en ná die tyd. Gebruik elke keer dieselfde soort woorde.",
      "Voor: los wit poeier, dun melk en eier",
      "Ná: een plat, sagte stuk wat jy kan oprol",
    ),
    tryOut("Wat sê dit vir jou?", [
      card(
        "Die pannekoek is 'n nuwe materiaal.",
        true,
        "Dit lyk en voel anders as alles wat ingegaan het.",
      ),
      card(
        "Die meel kruip net daarin weg.",
        false,
        "Probeer die meel uitskud. Jy kan nie, want dit het verander.",
      ),
      card("Niks het verander nie.", false, "Kan jy 'n koppie meel en melk oprol?"),
    ]),
    tell("Nou jy. Hoe het dit voor die tyd gevoel? Hoe voel dit daarna? Is dit dieselfde?"),
  ),
  idea(
    "idea-stored-energy",
    "'n Motor staan stil met 'n vol tenk. Is daar energie in die motor?",
    tryOut("Die motor ry heeldag. Wat gebeur met die petrol?", [
      card(
        "Dit raak al hoe minder.",
        true,
        "Die energie om te ry, het uit die petrol gekom. Dit was heeltyd daar.",
      ),
      card("Dit bly dieselfde.", false, "Dan sou niemand ooit weer hoef vol te maak nie."),
    ]),
    tell(
      "Energie kan dus stil wag. Jy sien dit nie totdat iets dit gebruik nie.",
      "Paraffien in 'n blik: dit wag",
      "Paraffien in 'n brandende lamp: word gebruik",
    ),
    tell("Twee vrae help jou. Kan dit brand? Is dit kos vir 'n mens of 'n dier?"),
    tell("Nou jy. Is daar energie wat daarin wag? Wie of wat kan dit gebruik, en waarvoor?"),
  ),
  idea(
    "idea-fire-needs",
    "'n Grootmens maak 'n braai se deksel en luggate toe. Die vuur gaan dood. Hoekom?",
    tell(
      "'n Vuur het drie dinge tegelyk nodig.",
      "1. iets wat kan brand",
      "2. genoeg hitte om dit te begin",
      "3. suurstof uit die lug",
    ),
    tryOut("Watter een het die deksel weggevat?", [
      card("die suurstof", true, "Geen vars suurstof kan inkom nie, en die vuur gaan stadig dood."),
      card(
        "die houtskool",
        false,
        "Die houtskool is nog daar, onder die deksel. Dit bly lank warm.",
      ),
    ]),
    tell(
      "Grootmense kan 'n vuur stop deur een weg te vat. Hou die drie weg van mekaar om veilig te bly.",
      "Heel eerste: kom weg daarvan en roep 'n grootmens.",
      "Moet nooit water op brandende olie gooi nie.",
    ),
    tell("Nou jy. Watter van die drie is daar? Watter een kort, of kan weggevat word?"),
  ),
  idea(
    "idea-circuit-loop",
    "'n Speelgoedtrein het sy hele spoor nodig. Wat as jy een stuk uithaal?",
    tryOut("Wat gebeur met die trein?", [
      card(
        "Dit kan nie verder nie.",
        true,
        "Dit het 'n pad nodig wat heel rondom gaan, sonder 'n gaping.",
      ),
      card(
        "Dit spring oor die gaping.",
        false,
        "Probeer dit met 'n speelgoedtrein. Dit stop of val van die spoor af.",
      ),
    ]),
    tell(
      "Elektrisiteit het ook 'n pad sonder 'n gaping nodig. Op pad bring dit energie na waar ons dit gebruik.",
      "Pad sonder 'n gaping: dit werk",
      "Een gaping in die pad: dit stop",
    ),
    tell("Nou jy. Volg die pad met jou vinger. Gaan dit heel rondom, of is daar 'n gaping?"),
  ),
  idea(
    "idea-power-source",
    "'n Fietslamp skyn net terwyl jy trap. Hoekom gaan dit dood as jy ophou?",
    tell("Die lamp maak nie lig uit niks nie. Jou bene gee die energie daarvoor."),
    tryOut("Jy hou op trap. Wat is weg?", [
      card(
        "dit wat energie gegee het",
        true,
        "As niemand trap nie, is daar geen energie nie, en dus geen lig nie.",
      ),
      card("die lamp", false, "Die lamp is nog daar, en dit is nie stukkend nie."),
    ]),
    tell(
      "Daar is meer as een manier om 'n wiel te laat draai.",
      "'n meul in die wind",
      "'n wiel in 'n stroom water",
      "stoom uit 'n warm ketel",
    ),
    tell("Nou jy. Wat gaan in, sodat daar elektrisiteit kan uitkom? Is daar net een manier?"),
  ),
  idea(
    "idea-spring-store",
    "Jy wen 'n speelgoedmuis op en sit hom neer. Hoekom hardloop hy sonder 'n battery?",
    tell("Opwen is harde werk. Die energie van jou hand gaan in die veer binne-in die muis."),
    tryOut("Jy wen hom net 'n bietjie op. Wat sal die muis doen?", [
      card(
        "Hy hardloop 'n kort entjie.",
        true,
        "Jy het min energie ingesit, dus kan daar net min uitkom.",
      ),
      card("Hy hardloop baie ver.", false, "Waar sou al daardie energie vandaan kom?"),
      card(
        "Hy hardloop vir altyd.",
        false,
        "Die veer loop af. Daarna kan daar nie meer energie uitkom nie, en die muis gaan staan.",
      ),
    ]),
    tell(
      "Twee oomblikke hoort bymekaar.",
      "Eers: jou hand sit energie in",
      "Dan: jy laat los, en die energie kom uit",
    ),
    tell("Nou jy. Wie sit die energie in, en hoeveel? Wat beweeg as dit uitkom?"),
  ),
  idea(
    "idea-crust",
    "Jy en 'n grootmens staan in die vlak water van 'n dam. Wat is onder die water?",
    tryOut("Waaraan raak julle voete?", [
      card(
        "modder, sand of klippe",
        true,
        "Die water lê bo-op die grond. Die grond hou nie daar op nie.",
      ),
      card("niks, net nog water", false, "Dan sou die water niks hê om op te lê nie."),
    ]),
    tell(
      "Dink aan 'n lemoen se skil. Dit gaan heel rondom, sonder gate.",
      "knoppe en holtes, maar een skil",
      "los stukkies en harde klip: albei is skil",
    ),
    tell(
      "Nou jy. Is dit deel van die Aarde se eie skil, of is dit iets wat daarop of daaromheen lê?",
    ),
  ),
  idea(
    "idea-soil-layers",
    "Jy sny 'n stuk laagkoek. Hoe verduidelik jy vir iemand waar elke laag lê?",
    tell("Begin heel bo en gaan af, een laag op 'n slag."),
    tell(
      "Die name van die lae help jou ook.",
      "[bo]grond: kyk na die eerste deel van die naam",
      "[onder]grond: kyk weer na die eerste deel",
    ),
    tryOut("Jy grawe 'n gat. Waar kry jy die meeste dooie blare en wurms?", [
      card(
        "naby die gras",
        true,
        "Blare val op die oppervlak, en wurms eet daar. Dieper af word dit harder.",
      ),
      card("so diep as jy kan kom", false, "Baie diep is dit hard, met min om te eet."),
      card("oral ewe veel", false, "Blare val van bo af. Waar land hulle dus?"),
    ]),
    tell("Nou jy. Teken die lae. Wat is bo, wat kom dan, en wat is heel onder?"),
  ),
  idea(
    "idea-soil-slow",
    "'n Klip in 'n rivier is glad en rond. Waar is sy skerp hoeke heen?",
    tryOut("Wat het die hoeke afgehaal?", [
      card(
        "Water en ander klippe, stukkie vir stukkie.",
        true,
        "Elke keer het 'n klein stukkie afgebreek. Dit het baie, baie jare aangehou.",
      ),
      card(
        "Een groot vloed in een nag.",
        false,
        "Een nag is te kort om 'n harde klip rond te maak.",
      ),
      card("Dit het so gegroei.", false, "'n Klip lewe nie, dus groei dit nie."),
    ]),
    tell(
      "Waar is al daardie klein stukkies heen? Hulle het nie verdwyn nie.",
      "groot en hard → stukkies → nog kleiner korrels",
    ),
    tell("Om te wag dat 'n klip rond word, duur langer as wat 'n mens lewe."),
    tell("Nou jy. Wat was dit eers? Hoe lank het dit geduur? En wat as dit wegspoel?"),
  ),
  idea(
    "idea-sediment",
    "Jy skud sand, grond en water in 'n fles en los dit oornag. Wat sien jy?",
    tryOut("Wat gebeur wanneer die water stilstaan?", [
      card(
        "Die sand en grond sink af.",
        true,
        "Water wat beweeg, kan hulle dra. Wanneer die water stiller word, sak hulle na die bodem.",
      ),
      card(
        "Hulle bly vir altyd dryf.",
        false,
        "Kyk weer in die oggend. Die water is baie helderder.",
      ),
    ]),
    tell(
      "Volgende week gooi jy rooi sand by, en later wit sand.",
      "Elke keer lê dit bo-op wat reeds daar was.",
    ),
    tell(
      "Dink nou aan 'n meer se bodem, en die gewig van al daardie sand wat miljoene jare lank afdruk.",
    ),
    tell("Nou jy. Wat het dit gedra, waar het dit gaan lê, en wat het die gewig en tyd gedoen?"),
  ),
  idea(
    "idea-fossil-type",
    "'n Kat loop oor nat sement en verloor 'n nael daarin. Wat laat hy agter?",
    tell(
      "Twee dinge bly in die sement agter.",
      "die nael: dit was eens 'n stukkie van die kat",
      "die pootmerke: die kat het dit net gemaak",
    ),
    tryOut("'n Voël se veer val in die nat sement. Wat is dit?", [
      card("'n stukkie van die voël self", true, "Dit het aan die voël se liggaam gegroei."),
      card(
        "net 'n teken dat hy daar was",
        false,
        "'n Teken is iets wat hy gemaak of gedoen het. Waar het die veer gegroei?",
      ),
    ]),
    tell("Harde dinge hou die langste. Sagte dinge vrot of word opgeëet."),
    tell(
      "Nou jy. Was dit 'n stukkie van die lewende ding self, of iets wat dit gemaak of gelê het?",
    ),
  ),
  idea(
    "idea-fossil-tells",
    "'n Fossieltand is breed en plat. Wat het die dier geëet?",
    tell(
      "Niemand was daar om dit te sien nie. Soek dus 'n dier wat vandag sulke tande het.",
      "'n Koei: breë, plat tande om gras te kou",
    ),
    tryOut("Wat kan jy oor die fossieldier sê?", [
      card(
        "Hy het waarskynlik plante geëet.",
        true,
        "Sy tande lyk soos 'n koei s'n. Ons sê waarskynlik, want niemand het hom sien eet nie.",
      ),
      card(
        "Dit was 'n koei.",
        false,
        "Een ding lyk dieselfde. Dit maak dit nie dieselfde dier nie.",
      ),
      card("Ons kan niks sê nie.", false, "Die tand se vorm is 'n leidraad. Waarvoor is dit goed?"),
    ]),
    tell("Die plek is ook 'n leidraad: 'n dier se bene in die rots beteken dat hy daar was."),
    tell("Nou jy. Wat sien jy? Lyk iets wat vandag lewe, soos dit? Wat mag jy sê, en wat nie?"),
  ),
  idea(
    "idea-electric-safe",
    "Jou hande is nat, en jy wil 'n prop insteek. Wat doen jy eerste?",
    tryOut("Wat doen jy eerste?", [
      card(
        "Ek droog my hande baie goed af.",
        true,
        "Water help elektrisiteit om by jou liggaam uit te kom, en dit kan jou doodmaak.",
      ),
      card("Ek doen dit vinnig.", false, "Elektrisiteit is baie vinniger as jy."),
      card(
        "Ek hou die prop met een vinger vas.",
        false,
        "Een nat vinger is genoeg om 'n skok te kry.",
      ),
    ]),
    tell(
      "Jou liggaam kan ook 'n pad vir elektrisiteit wees. Kyk dus uit vir drie dinge.",
      "water",
      "metaal wat jy binne-in 'n draad kan sien",
      "hoë kraglyne en die pale waaraan hulle hang",
    ),
    tell(
      "Jy kan elektrisiteit nie sien nie. Naby kraglyne kan dit na jou spring voordat jy daaraan raak.",
    ),
    tell("Nou jy. Is een van die drie hier? Wat kan met jou gebeur? Watter grootmens kan help?"),
  ),
];
