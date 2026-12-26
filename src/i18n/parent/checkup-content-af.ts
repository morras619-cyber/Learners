/**
 * Afrikaans parent wording for what the check-up report shows from the content files, which hold
 * it in English only (data/diagnostics, data/journeys): "What to work on next" and "Try this
 * together" of each skill, and a mix-up's short name. Keyed by the content's own fixed code, next
 * to the words of parent-content-af.ts (skill names, what a mix-up is). checkup-content.test.ts
 * fails when a skill or mix-up has no Afrikaans here.
 *
 * DRAFT for a first-language reader and a teacher (open question 432). Our own parent words, not
 * official curriculum wording.
 */
import {
  DO_TOGETHER_AF,
  MIX_UPS_AF,
  MIX_UP_UNKNOWN_AF,
  skillNameAf,
} from "@/learning/engine/parent-content-af";
import type { TopicDiagnosis } from "@/diagnosis/report";

type SkillHelp = { workOnNext: string; tryTogether: string };
export const SKILL_HELP_AF: Readonly<Record<string, SkillHelp>> = {
  "FR6-COMPARE": {
    workOnNext:
      "Vergelyking van breuke: watter een is groter, en hoekom. 'n Groter onderste getal beteken kleiner stukke, so 1/8 is kleiner as 1/4.",
    tryTogether:
      "Vou twee ewe groot velle papier: een in 4 stroke, een in 8. Kleur 1 strook op elkeen in. Watter ingekleurde deel is groter? Probeer dan 3/4 en 5/8, en vra hoe hulle weet.",
  },
  "FR6-EQUIV": {
    workOnNext:
      "Ekwivalente breuke: dieselfde hoeveelheid op verskillende maniere geskryf, soos 1/2 = 2/4 = 4/8. Waarmee die onderste getal ook al gemaal word, word die boonste getal ook gemaal.",
    tryTogether:
      "Sny 'n sny brood in die helfte, sny dan elke helfte in twee, en dan weer. Tel elke keer die stukke: 1 van 2, 2 van 4, 4 van 8. Gesels oor hoekom dit steeds dieselfde hoeveelheid brood is.",
  },
  "FR6-ADDSUB": {
    workOnNext:
      "Optelling en aftrekking van breuke: maak eers die onderste getalle dieselfde, en tel dan net die boonste getalle op of trek hulle af.",
    tryTogether:
      "Gebruik 'n maatbeker of koppies: gooi 1/2 koppie in en dan 1/4 koppie. Hoeveel is daar nou? Skryf dit saam as 2/4 + 1/4 = 3/4.",
  },
  "FR6-MIXED": {
    workOnNext:
      "Gemengde getalle: om die heelgetalle en die breuke op te tel, en om 'n heel in dele op te breek wanneer daar nie genoeg dele is om af te trek nie.",
    tryTogether:
      "Gebruik heel en opgesnyde vrugte (of papiersirkels): wys 2 1/4 en neem 3/4 weg. Laat hulle self uitvind dat een heel eers in kwarte gesny moet word.",
  },
  "FR6-OF": {
    workOnNext:
      "Om 'n breuk van 'n hoeveelheid te kry, soos 3/4 van 20: deel deur die onderste getal om een deel te kry, en maal dan met die boonste getal.",
    tryTogether:
      "Deel 20 lekkers, bone of knope in 4 gelyke groepe. Hoeveel is in 1 groep? In 3 groepe? Dit is 3/4 van 20. Probeer dit met ander hoeveelhede.",
  },
  "FR6-PERCENT": {
    workOnNext: "Persentasies: 'n persentasie is 'n breuk uit 100, so 1/4 is 25% en 1/2 is 50%.",
    tryTogether:
      "Soek persentasies op winkeltekens of kosetikette. Vra: is 50% af dieselfde as halfprys? Wat is 25% af op 'n item van R40?",
  },
  "FR5-COMPARE": {
    workOnNext:
      "Om breuke volgens 'n prent te benoem en eenvoudige breuke te vergelyk: die onderste getal is hoeveel gelyke dele daar is, die boonste getal hoeveel geneem is.",
    tryTogether:
      "Sny 'n pizza, roti of papiersirkel in gelyke dele. Vra hulle om die breuk vir 1 stuk, 2 stukke, ensovoorts te benoem, en te sê watter een meer is.",
  },
  "FR5-EQUIV": {
    workOnNext:
      "Om te sien dat breuke soos 1/2 en 2/4 dieselfde hoeveelheid is, met halwes, derdes en kwarte.",
    tryTogether:
      "Vou 'n stuk papier in die helfte en kleur een helfte in. Vou dit weer: hoeveel dele is daar nou, en hoeveel is ingekleur? 1/2 en 2/4 wys dieselfde hoeveelheid.",
  },
  "FR5-ADDSUB": {
    workOnNext:
      "Optelling en aftrekking van breuke met dieselfde onderste getal: net die boonste getalle verander, die onderste getal bly dieselfde.",
    tryTogether:
      "Sny 'n lemoen of papierstrook in 5 gelyke dele. Eet (of neem) 2 dele, en dan nog 1. Hoeveel vyfdes is weg? Let op dat die dele steeds vyfdes is.",
  },
  "FR5-OF": {
    workOnNext:
      "Om 'n eenvoudige breuk van 'n getal te kry, soos 1/4 van 12, deur in gelyke groepe te deel.",
    tryTogether:
      "Deel 12 lepels, wasgoedpennetjies of muntstukke in 4 gelyke groepe. Hoeveel is in elke groep? Dit is 1/4 van 12.",
  },
  "ADD1-TO5": {
    workOnNext:
      "Optelling en aftrekking tot 5: sit twee klein groepies bymekaar en tel almal, of neem 'n paar weg en tel wat oorbly.",
    tryTogether:
      "Gebruik 5 lepels of botteldoppies. Sit 3 neer, dan nog 2: hoeveel nou? Neem 1 weg: hoeveel bly oor? Laat u kind die voorwerpe skuif en die getallesin sê.",
  },
  "CNT1-TO10": {
    workOnNext:
      "Tel van voorwerpe: raak elke voorwerp een keer aan terwyl julle tel; die laaste getal wat julle sê, is hoeveel daar is.",
    tryTogether:
      "Sit tot 10 wasgoedpennetjies of klippies neer. U kind raak aan elkeen, tel hardop en sê hoeveel daar is. Tel dan aan van 5 af: 6, 7, 8.",
  },
  "ADD2-TO20": {
    workOnNext:
      "Optelling en aftrekking tot 20: gebruik 10 as 'n trapklip. 8 + 5: 8 en 2 maak 10, en nog 3 maak 13.",
    tryTogether:
      "Gebruik 20 droë bone en 'n eierhouer met 10 holtes. Vul eers die 10 holtes, en tel dan aan: 8 + 5 is 10 en 3. Trek op dieselfde manier af: 14 − 6 is 14 − 4 − 2.",
  },
  "BOND2-TO10": {
    workOnNext:
      "Getalkombinasies van 10: om te weet watter twee getalle 10 maak (7 en 3, 6 en 4) sonder om elke keer te tel.",
    tryTogether:
      "Sit 10 botteldoppies in 'n ry. Steek 'n paar onder 'n koppie weg: hoeveel is weggesteek? Sê die kombinasie: 7 en 3 maak 10.",
  },
  "PV2-TENS": {
    workOnNext:
      "Tiene en ene: in 46 staan die 4 vir 4 tiene (40) en die 6 vir 6 ene. 40 en 6 maak 46.",
    tryTogether:
      "Tel 46 droë bone of vuurhoutjies uit. Maak groepe van 10 (sit elke groep in 'n koppie of bind dit met 'n rekkie vas). Hoeveel groepe van tien? Hoeveel los? Skryf die getal en sê waarvoor elke syfer staan.",
  },
  "CNT2-COUNT": {
    workOnNext:
      "Tel: raak elke voorwerp een keer aan terwyl julle tel; die laaste getal wat julle sê, is hoeveel daar is. Tien los voorwerpe kan een tien vorm.",
    tryTogether:
      "Sit tot 20 lepels, wasgoedpennetjies of klippies neer. U kind raak aan elkeen en tel hardop, en sê dan hoeveel daar is. Maak dan 'n groep van 10 en tel aan van 10 af.",
  },
  "MUL3-TABLES": {
    workOnNext:
      "Vermenigvuldiging: 4 × 3 beteken 4 groepe van 3. Tel die groepe bymekaar (3 + 3 + 3 + 3) of tel in drieë (3, 6, 9, 12).",
    tryTogether:
      "Maak 4 klein hopies van 3 bone. Hoeveel hopies? Hoeveel in elkeen? Tel hulle saam in drieë, en sê dan die getallesin: 4 × 3 = 12.",
  },
  "REP3-ADD": {
    workOnNext: "Herhaalde optelling: 5 + 5 + 5 is drie vywe. Tel in vywe: 5, 10, 15.",
    tryTogether:
      "Sit 3 koppies neer met 5 botteldoppies in elkeen. Tel saam in vywe: 5, 10, 15. Probeer dan 4 koppies van 2.",
  },
  "ADD4-4DIGIT": {
    workOnNext:
      "Optelling en aftrekking van 4-syfergetalle: skryf ene onder ene, tiene onder tiene, en werk van die ene af; of breek albei getalle op in duisende, honderde, tiene en ene.",
    tryTogether:
      "Gebruik 'n inkopiestrokie of twee pryse bo R1 000. Tel hulle in kolomme op papier bymekaar, en toets dit dan deur die getalle in duisende, honderde, tiene en ene op te breek.",
  },
  "PV4-PLACE": {
    workOnNext:
      "Plekwaarde: in 2 456 is die 2 gelyk aan 2 000, die 4 aan 400, die 5 aan 50 en die 6 aan 6.",
    tryTogether:
      "Skryf 'n 4-syfergetal van 'n kasregisterstrokie of nommerplaat af. Vra wat elke syfer werd is, en skryf die getal dan as duisende + honderde + tiene + ene.",
  },
  "MUL5-3BY2": {
    workOnNext:
      "Vermenigvuldiging van 3-syfer- met 2-syfergetalle: breek een getal in dele op. 234 × 12 = 234 × 10 + 234 × 2 = 2 340 + 468 = 2 808.",
    tryTogether:
      "Neem 'n prys van 'n winkelstrokie (byvoorbeeld R234) en 'n aantal items (12). Werk die koste uit as 10 items plus 2 items, en toets dit dan op 'n ander manier.",
  },
  "MUL4-2BY1": {
    workOnNext:
      "Vermenigvuldiging van 'n 2-syfergetal met 'n 1-syfergetal: 34 × 6 = 30 × 6 + 4 × 6 = 180 + 24 = 204.",
    tryTogether:
      "Tel eierhouers of pakke by die huis: 6 pakke van 34. Werk dit uit as 6 pakke van 30 en 6 pakke van 4.",
  },
  "ADD6-6DIGIT": {
    workOnNext:
      "Optelling en aftrekking van 6-syfergetalle: skryf ene onder ene en werk van die ene af, met oordra of uitruil; of rond een getal na 'n maklike getal af en pas dit aan.",
    tryTogether:
      "Gebruik twee groot getalle uit 'n nuusberig of pryslys (byvoorbeeld 'n motor se prys). Tel hulle in kolomme bymekaar, en toets dit dan deur een getal af te rond en aan te pas.",
  },
  "PV6-PLACE": {
    workOnNext:
      "Plekwaarde: in 507 386 is die 5 gelyk aan 500 000, die 0 beteken geen tienduisende nie, die 7 is 7 000, die 3 is 300, die 8 is 80 en die 6 is 6.",
    tryTogether:
      "Soek 'n 6-syfergetal ('n bevolking, 'n motor se prys). Sê wat elke syfer werd is, en skryf dit dan as honderdduisende + tienduisende + ... + ene.",
  },
  "DEC6-COMPARE": {
    workOnNext:
      "Vergelyking van desimale breuke: 0,5 is 5 tiendes, en dit is 50 honderdstes, so dit is groter as 0,25 (25 honderdstes). Meer syfers ná die komma beteken nie groter nie.",
    tryTogether:
      "Teken twee vierkante van 10 by 10 blokkies. Kleur 0,5 (5 kolomme) op die een in en 0,25 (2 kolomme en 5 blokkies) op die ander. Watter een bedek meer? Probeer dan 0,4 en 0,36.",
  },
  "DEC6-TENTHS": {
    workOnNext:
      "Tiendes en honderdstes: een tiende van 'n heel is dieselfde as tien honderdstes, so 3/10 is dieselfde as 30/100.",
    tryTogether:
      "Neem 'n strook papier en vou dit in 10 gelyke dele. Kleur 3 dele in: dit is 3/10. As elke deel in 10 kleiner stukkies gesny word, hoeveel klein stukkies sal ingekleur wees?",
  },
  "OPS7-ORDER": {
    workOnNext:
      "Berekeninge met + en × saam: in 18 + 6 × 4 is die 6 × 4 een hoeveelheid (24), so dit word eerste uitgewerk: 18 + 24 = 42, nie 24 × 4 = 96 nie.",
    tryTogether:
      "Maak 'n inkopiestorie op: 'Ek het R18 en koop 6 pakkies teen R4 elk.' Skryf dit as een berekening (18 + 6 × 4) en werk eers die pakkies uit. Maak dan julle eie storie vir 20 + 3 × 5 op.",
  },
  "PCT7-CHANGE": {
    workOnNext:
      "Persentasies van bedrae: 10% is die bedrag gedeel deur 10; bou ander persentasies daarvan (20% = 2 × 10%), of skryf die persentasie as 'n breuk (25% = 1/4). Vir 'n toename tel u die deel by; vir 'n afname trek u dit af.",
    tryTogether:
      "Kyk na 'n uitverkopingsteken (byvoorbeeld 20% af op R450). Werk 10% uit, dan 20%, dan die uitverkoopprys. Toets dit deur 20% as 1/5 te skryf.",
  },
  "FRA7-OF": {
    workOnNext:
      "Breuke van hoeveelhede: deel deur die noemer om een deel te kry, en maal dan met die teller. 3/4 van 24: 24 ÷ 4 = 6, dan 3 × 6 = 18.",
    tryTogether:
      "Deel 24 lekkers (of bone) in 4 gelyke groepe. Hoeveel is in 3 van die groepe? Dit is 3/4 van 24.",
  },
  "ADD3-TO400": {
    workOnNext:
      "Optelling en aftrekking tot 400: breek die getalle op. 156 + 78: 100, dan 50 + 70 = 120, dan 6 + 8 = 14, saam 234.",
    tryTogether:
      "Gebruik speelgeld: maak R156 en R78 met R100-note, R10-note en R1-munte. Sit dit bymekaar. Ruil tien R1-munte vir 'n R10-noot om. Hoeveel is dit?",
  },
  "ADD3-TO99": {
    workOnNext:
      "Optelling en aftrekking tot 99: vir 27 + 15, tel die tiene en die ene op. Tien van die 12 ene maak 'n nuwe tien: 4 tiene en 2 ene, 42.",
    tryTogether:
      "Maak bondels van tien met strooitjies of vuurhoutjies. Bou 27 en sit 15 by. Kan daar 'n nuwe bondel gemaak word? Neem dan weer 15 weg.",
  },
  "DIV4-2BY1": {
    workOnNext:
      "Deling van 'n 2-syfergetal: vir 56 ÷ 4, deel eers die 5 tiene uit (1 elk, 1 tien bly oor), maak die tien wat oorbly oop, en deel dan 16 ene uit (4 elk): 14. Kontroleer: 4 × 14 = 56.",
    tryTogether:
      "Neem 5 bondels van tien strooitjies en 6 los strooitjies. Deel dit tussen 4 mense uit: eers die bondels, maak dan die laaste bondel oop. Hoeveel kry elke mens?",
  },
  "DIV4-FACTS": {
    workOnNext: "Deelfeite: vir 28 ÷ 4, dink '4 maal wat gee 28?'. 4 × 7 = 28, so 28 ÷ 4 = 7.",
    tryTogether:
      "Pak 18 bone in 3 gelyke rye. Sê al die feite wat julle kan sien: 3 × 6 = 18, 18 ÷ 3 = 6, 18 ÷ 6 = 3. Probeer dan 20 bone in 4 rye.",
  },
  "FRA5-OFNUM": {
    workOnNext:
      "Breuke van 'n getal: die noemer sê hoeveel gelyke dele daar is, die teller sê hoeveel daarvan geneem word. 3/4 van 20: een kwart is 20 ÷ 4 = 5, so drie kwarte is 15.",
    tryTogether:
      "Pak 12 botteldoppies in 3 gelyke rye. Een ry is 1/3 van 12. Hoeveel is 2/3 van 12? Probeer 1/4 en 3/4 van dieselfde 12.",
  },
  "DIV5-SHARE": {
    workOnNext:
      "Deling in gelyke dele: 48 ÷ 3. Deel eers die 4 tiene uit (1 elk, 1 tien bly oor), maak daardie tien oop, en deel dan 18 ene uit (6 elk): 16 elk. Of dink 10 × 3 = 30 en 6 × 3 = 18, so 16 drieë maak 48.",
    tryTogether:
      "Deel 48 droë bone in 3 gelyke hopies. Raai eers hoeveel in een hopie is. Tel dan een hopie en maal dit met 3 om te kontroleer.",
  },
  "FUN7-RULE": {
    workOnNext:
      "Reëls: wanneer die inset met 1 groter word, kyk met hoeveel die uitset groter word. Met daardie getal word die inset gemaal. Kyk dan wat nog bygetel moet word. Toets die reël op elke kolom van die tabel.",
    tryTogether:
      "Maak saam 'n taxi-reël: R10 om in te klim, dan R3 vir elke kilometer. Skryf die koste vir 1, 2, 3 en 4 km neer. Wat sal 20 km kos?",
  },
  "PAT7-STEP": {
    workOnNext:
      "Patrone: kyk na die verskil tussen getalle langs mekaar. In 7, 11, 15, 19 is dit altyd 4, so die volgende getal is 23.",
    tryTogether:
      "Bou 'n patroon met bone: 4, 8, 12, 16. Vra: wat verander elke keer? Hoeveel bone sal in die volgende een wees, en in die tiende een?",
  },
  "ADD1-TO15": {
    workOnNext:
      "Optelling en aftrekking tot 15: gebruik die tien. Vir 9 + 4 gaan een van die 4 na die 9 toe om 10 te maak. 3 meer maak 13.",
    tryTogether:
      "Pak 9 lepels uit. Sit nog 4 by. Skuif tien daarvan in een groep. Sê: tien en drie is dertien. Neem dan weer 4 weg.",
  },
  "ADD1-TO10": {
    workOnNext:
      "Optelling en aftrekking tot 10: 7 en 3 maak 10. Dus is 10 minus 3 gelyk aan 7. Die een feit help met die ander.",
    tryTogether:
      "Steek 7 vingers op. Hoeveel meer maak 10? Wys dan 9 botteldoppies en steek 6 onder 'n koppie weg. Hoeveel kan u kind sien?",
  },
  "MUL2-TABLES": {
    workOnNext:
      "Vermenigvuldiging met 2, 5 en 4: 3 × 5 beteken 3 groepe van 5. Tel in vywe: 5, 10, 15. 'n Feit wat u kind ken, help met die volgende een: 5 × 4 is 20, dus is 6 × 4 nog een 4 meer.",
    tryTogether:
      "Kyk na die pote van stoele: 1 stoel het 4. Hoeveel pote het 5 stoele? Bring dan nog een stoel. U kind sê die nuwe antwoord sonder om alles weer te tel.",
  },
  "REP2-ADD": {
    workOnNext:
      "Tel dieselfde getal oor en oor op: 4 + 4 + 4. Tel een groep op 'n slag by en onthou die totaal: 4, 8, 12.",
    tryTogether:
      "Sit 4 bone in 'n koppie. Sê 4. Sit nog 4 by: sê 8. Sit nog 4 by: sê 12. Probeer dit dan met 3 bone elke keer.",
  },
  "MUL4-2BY2": {
    workOnNext:
      "Vermenigvuldiging van twee 2-syfergetalle: vir 14 × 12, doen 10 groepe van 12 (120) en 4 groepe van 12 (48). Saam is dit 168. Elke groep moet een keer getel word.",
    tryTogether:
      "Kyk na 'n kasregisterstrokie of 'n pak by die huis: 14 pakkies van 12. Werk eers 10 pakkies uit, dan die ander 4, en tel op. Probeer dan 19 pakkies as 20 pakkies minus een.",
  },
  "MUL4-BY1DIGIT": {
    workOnNext:
      "Vermenigvuldiging van 'n 2-syfergetal met 'n 1-syfergetal: 37 × 6 is 30 × 6 = 180 en 7 × 6 = 42. Saam is dit 222.",
    tryTogether:
      "Neem drie keer 14 vuurhoutjies of strooitjies. Maak bondels van tien. Hoeveel tiene, en hoeveel ene? Sê die antwoord op 14 × 3.",
  },
  "SEN6-SOLVE": {
    workOnNext:
      "Getallesinne met 'n getal wat kort: vir 350 + □ = 600 is die totaal 600 en een deel 350, dus is □ gelyk aan 600 − 350 = 250. Sit altyd die antwoord in die blokkie en kontroleer.",
    tryTogether:
      "Speel 'wat is my getal?': 12 maal my getal is 96. U kind raai, kontroleer, en maak die raaiskoot beter. Ruil dan om, en probeer een met plus.",
  },
  "SEN5-UNDO": {
    workOnNext:
      "Bewerkings wat mekaar ongedaan maak: 5 × 7 = 35, dus 35 ÷ 7 = 5. En 35 + 8 = 43, dus 43 − 8 = 35.",
    tryTogether:
      "Pak 35 bone in 5 gelyke rye. Sê elke ×- en ÷-feit wat julle kan sien. Bedek een ry met u hand: watter getal kort?",
  },
};

/** Named as a thing, not "Tel ... bymekaar": that would read as an instruction to do it wrong. */
export const MIX_UP_NAMES_AF: Readonly<Record<string, string>> = {
  WHOLE_NUMBER_THINKING: "Breuke word soos heelgetalle hanteer",
  EQUIV_ADDS_SAME_NUMBER: "Optelling in plaas van vermenigvuldiging by ekwivalente breuke",
  EQUIV_CHANGES_ONE_PART: "Net die boonste of net die onderste getal word verander",
  ADDS_TOPS_AND_BOTTOMS: "Boonste getalle én onderste getalle word bymekaargetel",
  NO_COMMON_DENOMINATOR: "Optelling sonder om eers die onderste getalle dieselfde te maak",
  MIXED_DROPS_WHOLE: "Die heelgetalle in gemengde getalle raak weg",
  MIXED_SUBTRACTS_BACKWARDS:
    "Die kleiner breuk word van die groter een afgetrek, ongeag watter een eerste staan",
  MIXED_CONVERSION: "Verwarring oor hoe om 'n gemengde getal in dele te verander",
  OF_DIVIDES_ONLY: "Deling deur die onderste getal, maar die boonste getal word vergeet",
  OF_MULTIPLIES_BY_BOTTOM: "Vermenigvuldiging met die onderste getal",
  OF_SWAPS_NUMBERS: "Die boonste en onderste getal word omgeruil",
  PERCENT_FROM_DIGITS: "'n Persentasie word uit die breuk se syfers gemaak",
  PERCENT_AS_PLAIN_NUMBER: "'n Persentasie word soos 'n gewone getal hanteer",
  PART_TO_PART: "Ingekleurde dele word met oningekleurde dele vergelyk",
  FRACTION_UPSIDE_DOWN: "Breuke word onderstebo geskryf",
  STOPS_AFTER_FIRST_STEP: "'n Woordsom word ná die eerste stap gestop",
  ANSWERS_A_DIFFERENT_QUESTION: "'n Ander vraag word beantwoord as die een wat gevra is",
  WRONG_OPERATION: "Die verkeerde bewerking word in 'n woordsom gekies",
};

/** One topic's report with its content words in Afrikaans; every finding and number unchanged. */
export function topicInAfrikaans(d: TopicDiagnosis, subject: string, title: string) {
  const byName = new Map(d.skills.map((s) => [s.name, skillNameAf(s.code, s.childNameAf)]));
  const name = (english: string) => byName.get(english) ?? "hierdie vaardigheid";
  const next = d.skills.find((s) => s.name === d.workOnNext?.skillName);
  const help = next && SKILL_HELP_AF[next.code];
  const mixUp = (code: string) => MIX_UPS_AF[code];
  const nextMixUp = d.findings.find((f) => f.name === d.workOnNext?.mixUp?.name);
  return {
    ...d,
    topic: { ...d.topic, title, subject: { ...d.topic.subject, name: subject } },
    skills: d.skills.map((s) => ({
      ...s,
      name: skillNameAf(s.code, s.childNameAf),
      earlier: s.earlier && { ...s.earlier, names: s.earlier.names.map(name) },
    })),
    resting: d.resting.map(name),
    plans: d.plans.map((p) => ({ ...p, name: skillNameAf(p.code, p.childNameAf) })),
    findings: d.findings.map((f) => ({
      ...f,
      name: MIX_UP_NAMES_AF[f.code] ?? "'n Verwarring",
      parentText: mixUp(f.code)?.parentText ?? MIX_UP_UNKNOWN_AF,
      doTogether: mixUp(f.code)?.doTogether ?? DO_TOGETHER_AF,
      skillNames: f.skillNames.map(name),
    })),
    workOnNext: d.workOnNext && {
      ...d.workOnNext,
      skillName: name(d.workOnNext.skillName),
      text: help?.workOnNext ?? name(d.workOnNext.skillName),
      mixUp: nextMixUp
        ? {
            name: MIX_UP_NAMES_AF[nextMixUp.code] ?? "'n Verwarring",
            text: mixUp(nextMixUp.code)?.parentText ?? MIX_UP_UNKNOWN_AF,
          }
        : null,
      tryTogether:
        (nextMixUp ? mixUp(nextMixUp.code)?.doTogether : help?.tryTogether) ?? DO_TOGETHER_AF,
    },
  } satisfies TopicDiagnosis;
}
