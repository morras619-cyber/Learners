/**
 * DRAFT Afrikaans lessons for the Grade 5 Term 1 Natural Sciences ideas of ideas.ts, not yet read by a
 * teacher or a first-language reader. The example is never the one in the child's question, and the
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

export const G5_IDEAS_AF: WordLesson[] = [
  idea(
    "idea-need-each-other",
    "'n Eekhoring begrawe akkers en vergeet 'n paar. Wie word gehelp: die eekhoring of die akkerboom?",
    tryOut("Wat word van 'n akker wat vergeet is?", [
      card(
        "Dit kan 'n nuwe akkerboom word.",
        true,
        "Die eekhoring het dit geplant sonder om dit te weet. Die boom gee kos, en word self gehelp.",
      ),
      card("Dit word 'n eekhoring.", false, "'n Akker is 'n saad. Wat groei uit 'n saad?"),
      card(
        "Dit kan nooit groei nie.",
        false,
        "Dit lê in die grond met water by. Dit is wat 'n saad nodig het.",
      ),
    ]),
    tell(
      "Kyk van albei kante af daarna.",
      "Wat die boom gee: akkers om te eet, 'n slaapplek",
      "Wat die eekhoring gee: sade op nuwe plekke",
    ),
    tell("Vat een kant weg, en die ander kant kry ook swaar."),
    tell("Nou jy. Wat gee elkeen, en wat kry elkeen?"),
  ),
  idea(
    "idea-bones-inside",
    "'n Slak het 'n harde dop. Beteken dit dat hy bene het?",
    tell(
      "Moenie kyk hoe hard dit van buite is nie. Vra wat binne is.",
      "'n Ry beentjies in die rug af: [werweldier]",
      "Geen bene nie: [ongewerwelde dier]",
    ),
    tryOut("Voel met jou vingers in die middel van jou eie rug af. Wat is jy?", [
      card(
        "'n werweldier",
        true,
        "Daardie knoppies is jou ruggraat. Elke werweldier het een, groot of klein.",
      ),
      card(
        "'n ongewerwelde dier",
        false,
        "Jy het knoppies gevoel. Waarvan is daardie knoppies gemaak?",
      ),
    ]),
    tell(
      "'n Slak is onder sy dop heeltemal sag. Daar is geen ruggraat nie.",
      "Slak: hard aan die buitekant, maar geen bene binne nie",
      "Naakslak: sag aan die buitekant, en ook geen bene binne nie",
    ),
    tell("Nou jy. Is daar 'n ruggraat binne-in hierdie dier? Die buitekant tel nie."),
  ),
  idea(
    "idea-bones-move",
    "Hou jou knie reguit en probeer 'n trappie klim. Hoekom is dit so moeilik?",
    tell(
      "'n Been in jou geraamte is styf. Dit kan nie buig of vanself beweeg nie.",
      "Gewrig: die plek waar twee bene bymekaarkom en kan draai",
      "Spier: sit aan die bene vas en trek aan hulle",
    ),
    tryOut("Wat gebeur as jy 'n trappie klim?", [
      card(
        "Spiere trek, en jy buig by die knie.",
        true,
        "Elke been in jou geraamte bly reguit. Net die plek tussen twee bene buig.",
      ),
      card("Die dybeen self buig.", false, "Die dybeen is styf. As dit so buig, sal dit breek."),
      card(
        "Die bene in jou geraamte druk hulself op.",
        false,
        "'n Been kan nie self trek of druk nie. Wat sit daaraan vas?",
      ),
    ]),
    tell("Nou jy. Wat trek hier, en by watter plek buig dit?"),
  ),
  idea(
    "idea-frame-shell",
    "'n Sambreel en 'n blik boontjies hou albei hul vorm. Doen hulle dit op dieselfde manier?",
    tell(
      "Soek die deel wat die vorm regop hou.",
      "Sambreel: dun, sterk ribbes onder die lap",
      "Blik: geen ribbes nie; die harde buitekant doen die werk",
    ),
    tryOut("Watter een is 'n raam?", [
      card("die sambreel", true, "Sterk dele is aan mekaar vas, en die sagte lap gaan bo-oor."),
      card(
        "die blik",
        false,
        "Binne-in is niks wat dit regop hou nie. Die harde buitekant is 'n dop.",
      ),
    ]),
    tell(
      "Baie diere se geraamtes is op een van hierdie twee maniere gebou.",
      "Sterk dele binne, met sagte dele om: 'n raam",
      "Harde buitekant, met sagte dele binne: 'n dop",
    ),
    tell("Nou jy. Waar is die harde deel: binne, of reg rondom aan die buitekant?"),
  ),
  idea(
    "idea-who-eats-what",
    "'n Uil eet nooit 'n blaar nie. Het hy steeds plante nodig?",
    tell(
      "Drie name sê vir jou wat 'n dier eet.",
      "Net plante: [herbivoor]",
      "Net ander diere: dan is dit die derde naam",
      "Albei soorte kos: [omnivoor]",
    ),
    tryOut("Uile eet rotte, en rotte eet mielies. Wat as die mielies opraak?", [
      card(
        "Die rot en die uil ly honger.",
        true,
        "Die uil het dus ook die plant nodig, al proe hy dit nooit.",
      ),
      card("Vir die uil verander niks.", false, "Wat eet die uil? En wat eet daardie dier?"),
      card("Die uil sal gras eet.", false, "'n Uil kan nie van plante leef nie. Wat eet hy?"),
    ]),
    tell("Nou jy. Wat eet hierdie dier, en wat het sy kos voor dit geëet?"),
  ),
  idea(
    "idea-food-chain",
    "Hoe lees jy dit? akker → eekhoring → arend",
    tell(
      "Lees elke pyltjie as: word geëet deur.",
      "akker → eekhoring: die akker word geëet deur die eekhoring",
    ),
    tryOut("Wat sê eekhoring → arend vir jou?", [
      card(
        "Die arend eet die eekhoring.",
        true,
        "Die pyltjie wys na die een wat eet. Die energie in die kos gaan ook daarheen.",
      ),
      card(
        "Die eekhoring eet die arend.",
        false,
        "Dit is verkeerd om. Sê by die pyltjie: word geëet deur.",
      ),
      card(
        "Hulle is ewe groot.",
        false,
        "'n Voedselketting sê niks oor grootte nie. Dit gaan net oor kos.",
      ),
    ]),
    tell(
      "Gaan terug na die begin en vra: wie het die eerste kos gemaak?",
      "'n Akkerboom maak sy eie kos met lig van die Son.",
      "'n Dier kan dit nie doen nie, en kom dus nooit eerste nie.",
    ),
    tell("Nou jy. Sê by elke pyltjie: word geëet deur. Watter kant toe gaan die kos?"),
  ),
  idea(
    "idea-grow-change",
    "'n Hondjie word groter. 'n Pampoenblom word 'n pampoen. Is dit dieselfde ding?",
    tell(
      "Twee woorde hoort hier bymekaar.",
      "Groei: word groter of langer",
      "Ontwikkel: verander, kry nuwe dele of leer nuwe dinge",
    ),
    tryOut("Die hondjie kry sy groot tande en leer hardloop. Wat is dit?", [
      card(
        "Hy ontwikkel.",
        true,
        "Hy het iets nuuts, en hy kan iets doen wat hy vroeër nie kon doen nie.",
      ),
      card("Hy word net groter.", false, "Nuwe tande en hardloop is meer as net groter wees."),
      card("Hy bly dieselfde.", false, "Kyk weer. Wat kan hy nou doen wat hy nie kon nie?"),
    ]),
    tell("'n Kremetartboom wat honderde jare oud is, maak steeds nuwe blare en blomme."),
    tell("Nou jy. Wat word hier groter? Wat is nuut of anders?"),
  ),
];
