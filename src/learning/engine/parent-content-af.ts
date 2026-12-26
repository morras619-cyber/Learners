/**
 * OQ346: Afrikaans parent wording for content the database holds in English only (the schema has
 * no Afrikaans parent fields): skill names, and what a mix-up is with its "try together" idea.
 * Keyed by the content's own fixed code. The English stays in the content files
 * (data/diagnostics, data/journeys); parent-box-af.test.ts fails when a code there has no
 * Afrikaans here, so new content cannot show a gap unnoticed.
 *
 * DRAFT: first Afrikaans version for a language review and a teacher's check. These are our own
 * parent words, not official curriculum wording (official KABV topic names come from the
 * database). "Boonste getal" and "onderste getal" as on the child's screens (src/i18n/dx-af.ts).
 */

/** Skill names as noun phrases, so they fit in a sentence ("Ana leer optelling van breuke"). */
export const SKILL_NAMES_AF: Readonly<Record<string, string>> = {
  "FR6-COMPARE": "Vergelyking en ordening van breuke",
  "FR6-EQUIV": "Ekwivalente breuke",
  "FR6-ADDSUB": "Optelling en aftrekking van breuke",
  "FR6-MIXED": "Optelling en aftrekking van gemengde getalle",
  "FR6-OF": "Breuke van heelgetalle",
  "FR6-PERCENT": "Breuke en persentasies",
  "FR5-COMPARE": "Benoeming en vergelyking van breuke (Graad 4-5)",
  "FR5-EQUIV": "Eenvoudige ekwivalente breuke (Graad 4-5)",
  "FR5-ADDSUB": "Optelling en aftrekking met dieselfde onderste getal (Graad 4-5)",
  "FR5-OF": "Eenvoudige breuke van heelgetalle (Graad 5)",
  "ADD1-TO5": "Optelling en aftrekking tot 5",
  "CNT1-TO10": "Tel van voorwerpe tot 10",
  "ADD2-TO20": "Optelling en aftrekking tot 20",
  "BOND2-TO10": "Getalkombinasies van 10",
  "PV2-TENS": "Tiene en ene in getalle tot 50",
  "CNT2-COUNT": "Tel van voorwerpe en groepe van tien",
  "MUL3-TABLES": "Vermenigvuldiging met 2, 3, 4 en 5",
  "REP3-ADD": "Herhaalde optelling van dieselfde getal",
  "ADD4-4DIGIT": "Optelling en aftrekking van 4-syfergetalle",
  "PV4-PLACE": "Plekwaarde in 4-syfergetalle",
  "MUL5-3BY2": "Vermenigvuldiging van 'n 3-syfergetal met 'n 2-syfergetal",
  "MUL4-2BY1": "Vermenigvuldiging van 2-syfergetalle",
  "ADD6-6DIGIT": "Optelling en aftrekking van 5- en 6-syfergetalle",
  "PV6-PLACE": "Plekwaarde in 6-syfergetalle",
  "DEC6-COMPARE": "Vergelyking van desimale breuke en hul plekwaarde",
  "DEC6-TENTHS": "Tiendes en honderdstes van een heel",
  "OPS7-ORDER": "Berekeninge met al vier bewerkings in die regte volgorde",
  "PCT7-CHANGE": "Persentasies van bedrae en persentasietoename of -afname",
  "FRA7-OF": "Breuke van heelgetalle",
  "ADD3-TO400": "Optelling en aftrekking tot 400",
  "ADD3-TO99": "Optelling en aftrekking tot 99",
  "DIV4-2BY1": "Deling van 'n 2-syfergetal deur 'n 1-syfergetal",
  "DIV4-FACTS": "Deelfeite uit die maaltafels",
  "FRA5-OFNUM": "Breuke van heelgetalle",
  "DIV5-SHARE": "Deling om een gelyke deel te kry",
  "FUN7-RULE": "Reëls vir inset- en uitsetwaardes",
  "PAT7-STEP": "Getalpatrone met 'n konstante verskil en eenstapreëls",
  "ADD1-TO15": "Optelling en aftrekking tot 15",
  "ADD1-TO10": "Optelling en aftrekking tot 10",
  "MUL2-TABLES": "Vermenigvuldiging met 2, 5 en 4",
  "REP2-ADD": "Herhaalde optelling tot 30",
  "MUL4-2BY2": "Vermenigvuldiging van twee 2-syfergetalle",
  "MUL4-BY1DIGIT": "Vermenigvuldiging met 'n 1-syfergetal",
  "SEN6-SOLVE": "Getallesinne met + en ×",
  "SEN5-UNDO": "Omgekeerde bewerkings tot 100",
};

/** A parent's Afrikaans name for a skill; else the child's Afrikaans name from the database. */
export const skillNameAf = (code: string, childNameAf?: string | null): string =>
  SKILL_NAMES_AF[code] ?? (childNameAf || "hierdie vaardigheid");

/**
 * Worded as "die verwarring is om ... te": in Afrikaans "Tel die onderste getalle bymekaar" (as
 * the English "Adds the bottom numbers" would translate) reads as an INSTRUCTION to do it wrong.
 */
type MixUpAf = { parentText: string; doTogether: string };

export const MIX_UPS_AF: Readonly<Record<string, MixUpAf>> = {
  WHOLE_NUMBER_THINKING: {
    parentText:
      "Die verwarring is om te dink dat groter getalle in 'n breuk 'n groter breuk beteken, byvoorbeeld dat 1/8 meer as 1/4 is omdat 8 meer as 4 is, of dat 2/4 meer as 1/2 is.",
    doTogether:
      "Sny twee ewe groot snye brood: een in 4 stukke en een in 8. Vra watter enkele stuk groter is, en hoekom. Sit dan 2 van die kwarte langs 1 halwe.",
  },
  EQUIV_ADDS_SAME_NUMBER: {
    parentText:
      "Die verwarring is om 'dieselfde' breuk te maak deur dieselfde getal by die boonste en die onderste getal te tel (1/2 word 2/3), in plaas daarvan om albei met dieselfde getal te maal (1/2 word 2/4).",
    doTogether:
      "Vou 'n stuk papier in die helfte en kleur een helfte in. Vou dit weer: tel die dele en die ingekleurde dele (2/4). Vou weer (4/8). Gesels oor hoe albei getalle elke keer verdubbel het.",
  },
  EQUIV_CHANGES_ONE_PART: {
    parentText:
      "Die verwarring is om net die boonste of net die onderste getal te maal wanneer 'n ekwivalente breuk gemaak word, en dit verander die hoeveelheid.",
    doTogether:
      "Gebruik weer die gevoude papier: wanneer die aantal dele verdubbel, verdubbel die ingekleurde dele ook. Vra wat met die hoeveelheid gebeur as net een getal verander.",
  },
  ADDS_TOPS_AND_BOTTOMS: {
    parentText:
      "Die verwarring is om breuke op te tel deur die boonste getalle bymekaar te tel en die onderste getalle bymekaar te tel (1/2 + 1/4 = 2/6). Dit is een van die algemeenste foute met breuke.",
    doTogether:
      "Vra: is 1/2 + 1/4 meer of minder as 1/2? (Meer.) Kyk dan of 2/6 meer of minder as 1/2 is (minder). Om te sien dat die antwoord nie reg kan wees nie, is 'n kragtige eerste stap.",
  },
  NO_COMMON_DENOMINATOR: {
    parentText:
      "Die verwarring is om die boonste getalle op te tel of af te trek terwyl die onderste getalle nog verskil (1/2 + 1/4 = 2/4), in plaas daarvan om eers 1/2 na 2/4 te verander.",
    doTogether:
      "Met muntstukke of maatkoppies: 'n halwe koppie plus 'n kwart koppie. Gooi dit in en sien dis drie kwarte. Gesels daaroor om eers die halwe vir twee kwarte om te ruil.",
  },
  MIXED_DROPS_WHOLE: {
    parentText:
      "Die verwarring is om net met die breukdele van gemengde getalle te werk en die heelgetalle uit te laat (byvoorbeeld 2 1/4 + 1 2/4 = 3/4).",
    doTogether:
      "Gebruik heel en gesnyde appels of toebroodjies: '2 en 'n kwart appels plus 1 en twee kwarte'. Tel eers die heles, dan die stukke.",
  },
  MIXED_SUBTRACTS_BACKWARDS: {
    parentText:
      "Wanneer gemengde getalle soos 3 1/4 - 1 3/4 afgetrek word, is die verwarring om 1/4 van 3/4 af te trek, in plaas daarvan om 'n heel in kwarte op te breek.",
    doTogether:
      "Trek af met regte goed: 3 heel toebroodjies en 'n kwart, eet 1 en drie kwarte. Julle moet eers 'n heel toebroodjie in kwarte sny. Laat u kind die snywerk doen.",
  },
  MIXED_CONVERSION: {
    parentText:
      "Die verwarring is oor hoeveel dele in 'n gemengde getal is (byvoorbeeld hoeveel kwarte in 2 3/4 is).",
    doTogether:
      "Tel kwarte hardop met 'n horlosie of opgesnyde papier: 'een kwart, twee kwarte, ... vier kwarte is een heel'. Tel dan tot 2 3/4.",
  },
  OF_DIVIDES_ONLY: {
    parentText:
      "Om 3/4 van 20 te kry, is die verwarring om 20 ÷ 4 = 5 uit te werk en daar te stop, in plaas daarvan om 3 van daardie dele te neem (15).",
    doTogether:
      "Deel 20 lekkers of botteldoppies in 4 gelyke hopies. Vra hoeveel in 1 hopie is, en dan in 3 hopies.",
  },
  OF_MULTIPLIES_BY_BOTTOM: {
    parentText:
      "Om 'n breuk van 'n getal te kry, is die verwarring om met die onderste getal te maal (1/4 van 20 = 80), so die antwoord word groter in plaas van kleiner.",
    doTogether:
      "Vra eers: 'Sal 'n kwart van 20 meer of minder as 20 wees?' Deel dan regte voorwerpe in gelyke groepe.",
  },
  OF_SWAPS_NUMBERS: {
    parentText:
      "Om 3/4 van 'n hoeveelheid te kry, is die verwarring om deur 3 te deel en met 4 te maal, in plaas daarvan om deur 4 te deel en met 3 te maal.",
    doTogether:
      "Sê dit saam in woorde: 'drie kwarte' beteken sny in kwarte (4 gelyke dele), en neem dan drie daarvan.",
  },
  PERCENT_FROM_DIGITS: {
    parentText:
      "Die verwarring is om te dink 'n breuk se persentasie kom uit sy syfers, byvoorbeeld dat 1/4 dieselfde as 4% of 14% is, in plaas van 25%.",
    doTogether:
      "Gebruik R1 = 100 sent: 'n kwart van R1 is 25c, so 1/4 = 25%. Probeer 'n halwe (50c) en 'n tiende (10c).",
  },
  PERCENT_AS_PLAIN_NUMBER: {
    parentText:
      "Die verwarring is om 25% van R80 te hanteer as R25 af (of R80 - 25 = R55), in plaas van 'n kwart van die bedrag (R20).",
    doTogether:
      "Kyk na regte uitverkopingstekens in 'n winkel of pamflet: werk saam uit hoeveel rand 10% of 25% af regtig is.",
  },
  PART_TO_PART: {
    parentText:
      "Die verwarring is om 'n breuk te lees as 'ingekleurde dele oor oningekleurde dele' (3 van 4 ingekleur, geskryf as 3/1), in plaas van 'ingekleurde dele oor al die dele' (3/4).",
    doTogether:
      "Sny 'n toebroodjie in gelyke stukke en eet 'n paar. Vra: hoeveel stukke was daar altesaam, en hoeveel is geëet?",
  },
  FRACTION_UPSIDE_DOWN: {
    parentText:
      "Die verwarring is om die getal van al die dele bo te skryf en die gekose dele onder.",
    doTogether:
      "Sê 'n breuk hardop terwyl julle wys: 'die onderste getal is hoeveel gelyke stukke daar altesaam is; die boonste getal is hoeveel ons het.'",
  },
  STOPS_AFTER_FIRST_STEP: {
    parentText:
      "Die eerste stap van 'n woordsom met twee stappe is reg, maar word dan as die antwoord gegee (byvoorbeeld hoeveel spandeer is wanneer die vraag vra hoeveel oor is).",
    doTogether:
      "Vra u kind om voor die antwoord in eie woorde te sê wat die vraag wil hê, en hoe 'n mens sal weet die werk is klaar.",
  },
  ANSWERS_A_DIFFERENT_QUESTION: {
    parentText:
      "Die verwarring is om 'n verwante hoeveelheid uit te werk, maar nie die een waarvoor die vraag vra nie (byvoorbeeld hoeveel oor is wanneer die vraag vra hoeveel spandeer is).",
    doTogether:
      "Lees saam 'n woordsom en onderstreep die vraagdeel. Vra: 'Wat presies moet die antwoord vir ons sê?'",
  },
  WRONG_OPERATION: {
    parentText:
      "Die verwarring is om op te tel wanneer die storie aftrek nodig het, of andersom. Die breukwerk self is dalk reg: dalk is dit die lees van die storie wat moeilik is.",
    doTogether:
      "Speel 'n kort storie met regte voorwerpe uit ('daar was koek, die gesin het van dit geëet'). Vra: sal daar aan die einde meer of minder wees?",
  },
};

/** For a mix-up with no Afrikaans words yet: honest, and never the English text. */
export const MIX_UP_UNKNOWN_AF =
  "'n Verwarring in hierdie werk (ons het nog nie 'n Afrikaanse beskrywing daarvan nie).";
/** The page's general idea when a mix-up has none of its own (parent-boxes.ts has the English). */
export const DO_TOGETHER_AF = "Werk saam deur 'n paar voorbeelde, weg van die skerm af.";
