/**
 * Word-for-word transcription of the 2023/24 Jaarlikse Onderrigplan: Afrikaans Eerste Addisionele Taal: Graad 6
 * (Afrikaans First Additional Language), from docs/sources/2023-24_ATP_Afrikaans_FAL_Grade_6.pdf.
 *
 * No 2026 ATP for this subject and grade was on the DBE website when this was made, so the most
 * recent official plan is used. It is clearly labelled as such.
 *
 * The plan is a week grid, one block of pages per term (pages 1-19), with a WEEK column and four
 * skill columns: LUISTER EN PRAAT (MONDELING); LEES EN KYK; SKRYF EN AANBIED; TAALSTRUKTURE EN -KONVENSIES.
 * - In each term every skill column is one topic, titled with the column heading as printed.
 *   Each two-week cell is one objective, word for word; the concept is its weeks (and, in
 *   Term 3, the creative writing project stage printed in the week column).
 * - Formal assessment tasks printed in the week grid are assessment rows (not shown to
 *   children); the note is the box as printed.
 * - Baseline notes, notes to the teacher and the term summary pages are in WEEKLY_NOTES
 *   (spreadsheet only, not imported).
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by extracting the PDF tables with a script (rows from the ruled lines, columns from the
 * cell borders), checking pages by hand against the page images, and checking by script that
 * every printed word is kept once. This file is only used to build the review spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2023/24 Jaarlikse Onderrigplan: Afrikaans Eerste Addisionele Taal: Graad 6",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Afrikaans_FAL_Grade_6.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 6,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G6-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "1-5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Luister na radio- of koerantberigte en bespreek aktuele kwessies\nInleidende aktiwiteite\n– Maak voorspellings\n– Luister na spesifieke besonderhede in radio- en televisieprogramme\n– Identifiseer hoe stereotipes geskep word\n– Stel kritieke vrae wat uitdagend is en soek na alternatiewe verduidelikings\n– Luister na inligting in ’n verskeidenheid mondelinge tekste: verslae\n– Som hoofidees op\n– Ontwikkel ’n gebalanseerde argument oor relevante en uitdagende kwessies\n– Lug jou mening en ondersteun dit met deeglike bewyse",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-4",
        text: "Bespreek novelle\n– Inleidende aktiwiteite, bv. voorspelling, vluglees, soeklees\nLuister na onderwyser se uittreksel uit novelle\n– Voorspel wat gaan gebeur\n– Verduidelik skrywer en leser se standpunte\n– Bly by onderwerp\n– Verduidelik logies\n– Bespreek hoofgedagtes en spesifieke besonderhede\n– Vra relevante vrae en reageer gepas\nNeem deel aan groepbespreking\n– Maak beurte om te gesels\n– Bly by die onderwerp\n– Vra relevante vrae\n– Handhaaf bespreking\nReageer met empatie en respek op ander se idees",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Luister na ’n oortuigende teks, bv. radioadvertensie\nInleidende aktiwiteite\n– Maak voorspellings\n– Stel vrae oor teks en gebruik gepaste taal\n– Identifiseer menings wat verskil van eie menings\n– Kontrasteer opponerende perspektiewe en gee redes\n– Interaksie tydens die groepbesprekings en reageer positief\n– Deel idees en bied menings aan oor uitdagende onderwerpe op ’n logiese, samehangende en gestruktureerde manier\n– Ontwikkel feitelike en redelike argumente om menings te regverdig\n– Kontrasteer opponerende perspektiewe en gee redes\n– Fokus op beskrywing",
        atpPage: 3,
      },
      {
        concept: "Weeks 7-8",
        text: "Luister na en bespreek ’n dialoog\nInleidende aktiwiteite\n– Maak voorspellings\n– Luister na inligting in ’n verskeidenheid mondelinge tekste waarin dialoog voorkom\n– Som hoofidees en aantekeninge van spesifieke besonderhede op\n– Bevorder positiewe interaksie tydens groepbesprekings\n– Identifiseer en bespreek sleutelkenmerke\n– Bespreek konteks, spreker se liggaamstaal, inhoud, register en woordkeuse\n– Bespreek die formaat van die teks",
        atpPage: 4,
      },
      {
        concept: "Weeks 9-10",
        text: "Luister na en bespreek ’n gedig\nInleidende aktiwiteite\n– Maak voorspellings\n– Druk emosies op ’n sensitiewe manier uit\n– Interaksie tydens die groepbesprekings met positiewe terugvoering\n– Lewer kommentaar op klank- en beeldeffekte soos ritme, herhaling, alliterasie en vergelykings\n– Interpreteer die inhoud van die gedig\n– Som die gedig op\n– Bespreek ritme en rym\n– Bespreek verskillende gedigte\n– Bespreek strukture van gedigte",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES EN KYK",
    atpPages: "1-5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Lees koerantberigte\nLees met begrip\n– Pre-lees: Maak voorspellings gebaseer op titel en/of grafika\n– Identifiseer en bespreek die beoogde en geïmpliseerde kulturele boodskappe\nLeesstrategieë\n– Vluglees vir hoofgedagtes\n– Soeklees vir ondersteunende besonderhede\nBegripstrategieё\n– Visualiseer gedeeltes van die teks\n– Maak konneksies met eie lewe\n– Bespreek hoe die boodskap gemanipuleer kan word\n– Bespreek hoe die tegnieke deur skrywers, grafiese ontwerpers en fotograwe gebruik word om ’n besonderse uitkyk oor die wêreld te konstrueer\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-4",
        text: "Lees ’n novelle – Letterkunde\nLees met begrip\nPre-lees\n– Voorspel gebaseer op die titel en bespreek verwante temas / inhoud\nLeesstrategieë\n– Afleiding van betekenis van onbekende woorde en beelde\n– Hersiening om begrip te bevorder\nGebruik ’n skryfraam om ’n opsomming puntsgewys te skryf\n– Wie? / Waar? / Wanneer? / Waarom? / Hoe?\nLetterkunde\n– Identifiseer en verduidelik hoofgedagte\n– Bespreek die karakters\n– Identifiseer en bespreek gevoelens wat uitgedruk word\n– Bespreek spanning en wending\n– Verbind gebeurtenisse en karakters met eie lewe\n– Bespreek struktuur, taalgebruik, doel en gehoor\n– Gebruik ’n woordeboek vir woordeskatontwikkeling\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Lees ’n oortuigende teks\nLees met begrip\n– Pre-leesaktiwiteite: Voorspelling gebaseer op titel en/of grafika\n– Identifiseer en bespreek albei beoogde en geïmpliseerde kulturele boodskappe\nLeesstrategieë\n– Vluglees vir hoofgedagtes\n– Soeklees vir ondersteunende besonderhede\nBegripstrategieё\n– Pre-lees: Bespreek prente\n– Lees en verstaan grafiese mediatekste, bv. advertensies en plakkate\n– Interpreteer die inligting\n– Bespreek die doel van die teks\n– Bespreek die taal wat gebruik word\n– Identifiseer en bespreek ontwerpkenmerke soos kleur en lettertipe\n– Bespreek die uitleg\n– Evalueer die teks\n– Som die teks op\n– Vergelyk verskillende tekste, bv. plakkaat en advertensie\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 3,
      },
      {
        concept: "Weeks 7-8",
        text: "Lees ’n eenvoudige toneelstuk of drama uit die handboek, leesboek of Onderwysershulpbronlêer (TRF)\n– Pre-leesaktiwiteite: Maak voorspellings gebaseer op titel en/of grafika\n– Verduidelik temas, intrige, toon en karakterisering\n– Som die teks op\n– Bespreek die kenmerke van ’n drama\n– Gebruik ’n woordeboek vir woordeskatontwikkeling\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 4,
      },
      {
        concept: "Weeks 9-10",
        text: "Lees ’n eenvoudige gedig uit die handboek of Onderwysershulpbronlêer (TRF)\n– Pre-leesaktiwiteite, bv. voorspelling gebaseer op titel en/of grafiese weergawe\n– Lees hardop met toepaslike tempo, duidelike uitspraak en behoorlike frasering\n– Pas die manier waarop ’n teks gelees word aan by die gehoor\n– Toon begrip van die teks en die verband daarvan tot eie lewe\n– Identifiseer en ontleed die eienskappe van verskillende skryfwerk, genres of tekssoorte, bv. ritme, rym, personifikasie, metafoor\n– Gebruik ’n woordeboek vir woordeskatontwikkeling\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF EN AANBIED",
    atpPages: "1-5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Skryf ’n koerantberig\n– Identifiseer hoofgedagtes / feite\n– Volgordepunte / -feite\n– Dink na oor en evalueer skryfwerk en kreatiewe werk\n– Skryf netjies en leesbaar\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nGebruik opskrif, sub-opskrif, hoofparagraaf, antwoorde op wie, wat, waar, wanneer, waarom en hoe\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur aan. Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik ’n leesjoernaal om die leesproses te bestuur.",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-4",
        text: "Skryf ’n novelle\n– Pre-skryf: Luister na uittreksels uit ’n novelle\n– Kies inhoud wat geskik is vir die doel\n– Gebruik gepaste taal- en teksstruktuur\n– Gebruik die korrekte formaat\n– Organiseer inhoud logies\n– Gebruik chronologiese orde\n– Gebruik gepaste taal, spelling en punktuasie, insluitend tydsvorme\n– Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur aan.\nGebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik ’n leesjoernaal om die leesproses te bestuur.",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Skryf ’n oortuigende teks, bv. visuele teks / advertensie\n– Wek emosionele reaksies\n– Maak beloftes\n– Roer die gehoor\n– Beplan, skryf en verfyn die skryfwerk\n– Dink oor idees vir ’n onderwerp en ontwikkel idees\n– Besin oor en evalueer skryf- en kreatiewe werk\n– Stel idees duidelik en logies\n– Toon begrip van styl en register\n– Skenk aandag aan netheid en verbeterde aanbieding\n– Dra duidelike en toepaslike kennis oor\n– Skryf ’n onderwerpsin wat relevante inligting bevat om ’n samehangende paragraaf te skryf\n– Maak gevolgtrekkings en aanbevelings\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur aan. Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik ’n leesjoernaal om die leesproses te bestuur.",
        atpPage: 3,
      },
      {
        concept: "Weeks 7-8",
        text: "Skryf ’n dialoog\n– Bepaal karakters\n– Bepaal toon\n– Skep of dra by tot bestaande konflik\n– Lewer ’n eerste konsep met bewustheid van die sentrale idee\n– Toon begrip van styl en register\n– Besin oor en evalueer skryfwerk en kreatiwiteit\n– Gebruik ’n verskeidenheid verbindings en ingewikkelde sinne\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en of ’n woordmuur aan.\nGebruik ’n woordeboek vir spelling en woordeskatontwikkeling.",
        atpPage: 4,
      },
      {
        concept: "Weeks 9-10",
        text: "Skryf ’n gedig\n– Gebruik halfrym soos alliterasie en assonansie, metafoor, vergelykings\n– Gebruik beskrywende taal\n– Beplanning, konsepte en verfyning van skryfwerk\n– Lewer ’n eerste konsep met bewustheid van die sentrale idee\n– Toon begrip van styl en register\n– Besin oor en evalueer skryfwerk en kreatiwiteit\nSkryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Skryf\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur aan. Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik ’n leesjoernaal om die leesproses te bestuur.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "TAALSTRUKTURE EN -KONVENSIES",
    atpPages: "1-5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Woordvlakwerk\nVokale, konsonante, alfabetiese rangskikking, lettergrepe, klankgrepe\nSinsvlakwerk\nMeervoude, verkleinwoorde\nSpelling en punktuasie\nWoordverdeling, woordeboekgebruik, punt, komma, dubbelpunt, kommapunt, vraagteken, uitroepteken, spelreëls",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-4",
        text: "Woordvlakwerk\nLlanke en klankgrepe\nSinsvlakwerk (binne konteks)\nSelfstandige naamwoorde, byvoeglike naamwoorde\nSpelling en punktuasie\nSpelpatrone, kappie, deelteken, koppelteken, gravis, spelreëls",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Woordvlakwerk\nAfkortings, akronieme\nSinsvlakwerk (binne konteks)\nDirekte en indirekte rede, tydsvorme, idiome, spreekwoorde\nSpelling en punktuasie\nSpelpatrone",
        atpPage: 3,
      },
      {
        concept: "Weeks 7-8",
        text: "Woordvlakwerk\nBywoorde van manier / wyse, tyd en plek\nSinsvlakwerk\nSinstipes: Stelsin, vraagsin, bevelsin\nWoordbetekenis\nSinonieme, antonieme\nSpelling en punktuasie\nAanhalingstekens",
        atpPage: 4,
      },
      {
        concept: "Weeks 9-10",
        text: "Woordvlakwerk\nVoorsetsels, bywoorde (manier / wyse, tyd, plek), telwoorde\nSinsvlakwerk\nDirekte en indirekte rede\nWoordbetekenis\nElemente van poësie, alliterasie, assonansie, metafoor, vergelykings, personifikasie",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T1-05",
    term: 1,
    weeks: "3-4",
    hours: HOURS,
    kind: "assessment",
    title: "FORMELE ASSESSERINGSTAAK 1: MONDELING",
    atpPages: "2",
    note: "FORMELE ASSESSERINGSTAAK 1: MONDELING\n• Hardoplees (20 punte)\nBegin met hierdie taak in kwartaal 1 en sluit in kwartaal 2 af wanneer die punt opgeteken sal word.",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T1-06",
    term: 1,
    weeks: "7-8",
    hours: HOURS,
    kind: "assessment",
    title: "FORMELE ASSESSERINGSTAAK 3: RESPONS OP TEKS (50 punte)",
    atpPages: "4",
    note: "FORMELE ASSESSERINGSTAAK 3: RESPONS OP TEKS (50 punte)\n• Literêre / Nie-literêre teks (20 punte)\n• Visuele teks (10 punte)\n• Taalstrukture en -konvensies in konteks (20 punte)\nAktiwiteite vir hierdie taak hoef nie in een sessie geskryf te word nie.",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T2-01",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "6-9",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Luister na en bespreek ’n instruksieteks, bv. resep, aanwysings\nInleidende aktiwiteite\n– Voorspel inhoud\n– Identifiseer die kenmerke van instruksionele teks\n– Let op sleutelopskrifte\n– Gee duidelike instruksies, bv. oor hoe om ’n koppie tee te maak\n– Maak aantekeninge en pas instruksies toe\n– Vra vrae om duidelikheid te kry\n– Lewer kommentaar oor duidelikheid van instruksies\n– Herroep prosedure",
        atpPage: 6,
      },
      {
        concept: "Weeks 3-4",
        text: "Luister na en bespreek ’n storie\n– Inleidende aktiwiteite: bv. voorspelling, vluglees, soeklees\n– Identifiseer temas, vra vrae en bring idees in verband met eie lewenservarings\n– Bespreek reaksie op teks\n– Bespreek sosiale, morele en kulturele waardes in verskillende tekste\n– Lewer kommentaar oor hoe dit in die teks oorgedra word, bv. stereotipering\n– Gebruik aanbiedingsvaardighede, bv. volume, tempo, pousering, postuur, gebaar ens.",
        atpPage: 7,
      },
      {
        concept: "Weeks 5-6",
        text: "Luister na en bespreek ’n gedig\nInleidende aktiwiteite\n– Maak voorspellings\n– Druk emosies op ’n sensitiewe manier uit\n– Reageer positief tydens groepbesprekings\n– Lewer kommentaar oor klank- en visuele effekte soos ritme, herhaling, alliterasie en vergelykings\n– Interpreteer inhoud van gedig\n– Bespreek ritme en rym\n– Bespreek verskillende vorme van gedigte\n– Bespreek strukture van gedigte",
        atpPage: 7,
      },
      {
        concept: "Weeks 7-8",
        text: "Luister na en bespreek ’n inligtingsteks, bv. ’n weerverslag\nInleidende aktiwiteite\n– Maak voorspellings\n– Luister vir spesifieke besonderhede\n– Bespreek bruikbaarheid van die inligting\n– Bring inligting in verband met eie lewe\n– Bespreek moontlike effekte op mense\n– Vergelyk toestande op verskillende plekke\n– Dui voorkeurbestemmings met redes aan\n– Neem deel aan besprekings en regverdig eie mening\n– Identifiseer kenmerke van weerberigte, bv. die register en aard van taalgebruik\n– Gebruik interaksiestrategieë om effektief in groepsituasies te kommunikeer\n– Interpreteer en bespreek meer komplekse visuele tekste",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T2-02",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "LEES EN KYK",
    atpPages: "6-9",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Lees ’n resep of ander instruksieteks\nLees vir begrip\n– Ontleed die kenmerke van die teks: Formaat en konvensies van onderrigtekste\n– Rangskik instruksies in korrekte volgorde\nLeesstrategieë\n– Vluglees vir hoofidees\n– Soeklees vir ondersteunende besonderhede\nBegripstrategieë\n– Vra vrae oor die teks\n– Sintetiseer teks\n– Toon begrip van die teks en hoe dit funksioneer: Letterlike afleidings\n– Herken en verduidelik die verskillende strukture, taalgebruik en doelstellings\n– Identifiseer en evalueer register van ’n teks\n– Verstaan en gebruik onderrigtekste soos van toepassing\n– Vergelyk twee verskillende resepte of instruksietekste\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 6,
      },
      {
        concept: "Weeks 3-4",
        text: "Lees ’n storie\nLees vir betekenis\n– Pre-leesaktiwiteite: Maak voorspellings gebaseer op titel en/of grafika\n– Lees hardop en stil\nLeesstrategieë\n– Lei die betekenis van onbekende woorde en beelde af\n– Hersien om begrip te bevorder\nBegripstrategieë\n– Maak voorspellings oor die teks\n– Maak afleidings oor die teks\nLetterkunde\n– Interpreteer en bespreek boodskap\n– Toon begrip van die teks met betrekking tot eie lewe, sy doel en hoe dit funksioneer\n– Som die teks op\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 7,
      },
      {
        concept: "Weeks 5-6",
        text: "Lees ’n eenvoudige gedig\nLees vir betekenis\n– Pre-leesaktiwiteite, bv. voorspelling gebaseer op titel en of grafika\nLeesstrategieë\n– Hersiening om begrip te bevorder\n– Om die effek van figuurlike en retoriese kenmerke te verstaan\nBegripstrategieë\n– Waardeer die teks\n– Evalueer die teks\nLetterkunde\n– Identifiseer kenmerke van die gedig\n– Ontleed die gedig om die betekenis te verstaan\n– Identifiseer ritme, rym, personifikasie, metafoor ens.\n– Toon begrip van die gedig en sy verhouding tot eie lewe\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 7,
      },
      {
        concept: "Weeks 7-8",
        text: "Lees ’n inligtingsteks bv. weerberig in koerant\nLees vir betekenis\n– Pre-lees: Voorspel vanuit titel, opskrifte en prente\nLeesstrategieë\n– Vluglees vir hoofgedagtes\n– Skandeer vir ondersteunende besonderhede\nLeesbegripstrategieë\n– Som teks op\n– Vra vrae oor die teks\n– Lees ’n inligtingsteks met beeldmateriaal, bv. kaart\n– Identifiseer die manier waarop die teks georganiseer is\n– Vergelyk verskille en ooreenkomste in die weer op verskillende plekke\n– Interpreteer beeldmateriaal\n– Gebruik ’n woordeboek vir woordeskatontwikkeling\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovellette / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T2-03",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF EN AANBIED",
    atpPages: "6-9",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Skryf ’n instruksieteks, bv. oor hoe om ’n koppie tee te maak\n– Ontwikkel ’n skryfraam\n– Maak lys van benodigdhede / bestanddele\n– Rangskik instruksies / metode in die korrekte chronologiese volgorde\n– Gebruik woordeboeke\n– Gebruik korrekte struktuur\n– Begin met werkwoorde\n– Beskryf en definieer prosedure\n– Organiseer woorde en sinne gepas\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Opstel\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur aan.\nGebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik ’n leesjoernaal om die leesproses te bestuur.",
        atpPage: 6,
      },
      {
        concept: "Weeks 3-4",
        text: "Skryf ’n storie\n– Skep geloofwaardige karakters\n– Toon kennis van karakter, intrige, omgewing, konflik, klimaks\n– Orden hoofgedagtes deur ’n vloeidiagram / kopkaart te gebruik\n– Begin (uitleg), middel (stygende aksie, klimaks) en einde (ontknoping)\n– Rangskik idees logies\n– Druk idees duidelik en logies uit\n– Gebruik ’n tema of boodskap\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Opstel\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur op.\nGebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik ’n leesjoernaal om die leesproses te bestuur.",
        atpPage: 7,
      },
      {
        concept: "Weeks 5-6",
        text: "Skryf ’n gedig\n– Gebruik alliterasie, assonansie, metafoor en vergelyking\n– Gebruik beskrywende taal\n– Beplan, ontwerp en verfyn skryfwerk\n– Produseer ’n eerste konsep met bewustheid van die sentrale idee\n– Toon begrip van styl en register\n– Dink na oor en evalueer skryfwerk en kreatiewe werk\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Opstel\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur op.\nGebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik ’n leesjoernaal om die leesproses te bestuur.",
        atpPage: 7,
      },
      {
        concept: "Weeks 7-8",
        text: "Skryf ’n inligtingsteks bv. ’n weerkaart\n– Kies toepaslike beeldmateriaal en inhoud vir die doel\n– Bied inligting aan deur ’n kaart, grafiek of diagram te gebruik\nGebruik die skryfproses\n– Beplanning\n– Opstel\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur op. Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik ’n leesjoernaal om die leesproses te bestuur.",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T2-04",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "TAALSTRUKTURE EN -KONVENSIES",
    atpPages: "6-9",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Woordvlakwerk\nBesitlike en refleksiewe voornaamwoorde, stamwoorde, voorvoegsels, agtervoegsels\nSinvlakwerk\nSinsontleding: Onderwerp, voorwerp en gesegde\nSpelling en punktuasie\nWoordvorming, woordeboekgebruik",
        atpPage: 6,
      },
      {
        concept: "Weeks 3-4",
        text: "Woordvlakwerk\nWerkwoorde (hulp- en koppelwerkwoorde), lidwoorde\nSinsvlakwerk\nTydsvorme (teenwoordig, verlede en toekomend)\nWoordbetekenis\nIdiome",
        atpPage: 7,
      },
      {
        concept: "Weeks 5-6",
        text: "Woordvlakwerk\nBesitlike en refleksiewe voornaamwoorde, stamwoorde, voorvoegsels, agtervoegsels\nSinvlakwerk\nSinsontleding: Onderwerp, voorwerp en gesegde\nSpelling en punktuasie\nWoordeskat, woordeboekgebruik",
        atpPage: 7,
      },
      {
        concept: "Weeks 7-8",
        text: "Woordvlakwerk\nByvoeglike naamwoorde (attributief en predikatief), vraende en betreklike voornaamwoorde\nSinvlakwerk\nSelfstandige naamwoorde\nSpelling en punktuasie\nWoordeboekgebruik, homofone, homonieme",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T2-05",
    term: 2,
    weeks: "5-6",
    hours: HOURS,
    kind: "assessment",
    title: "FORMELE ASSESSERINGSTAAK 4: SKRYFWERK",
    atpPages: "8",
    note: "FORMELE ASSESSERINGSTAAK 4: SKRYFWERK\n• Transaksionele skryf (10 punte) (Word voor die kontroletoets geskryf)",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T2-06",
    term: 2,
    weeks: "9-10",
    hours: HOURS,
    kind: "assessment",
    title: "FORMELE ASSESSERINGSTAAK 5: JUNIE-KONTROLETOETS",
    atpPages: "9",
    note: "FORMELE ASSESSERINGSTAAK 5: JUNIE-KONTROLETOETS\nRESPONS OP TEKS (50 punte)\n• Vraag 1: Literêre / Nie-literêre teks (20 punte)\n• Vraag 2: Visuele teks (10 punte)\n• Vraag 3: Opsomming (5 punte)\n• Vraag 4: Taalstrukture en -konvensies in konteks (15 punte)",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "11-15",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Luister na en bespreek ’n volksverhaal, bv. ’n mite, legende of fabel\nInleidende aktiwiteite\n– Maak voorspellings\n– Herroep gebeure in die korrekte volgorde en die korrekte tydsvorm\n– Reageer positief tydens groepbesprekings\nLuister\n– Identifiseer hoe stereotipes geskep word en die uitwerking daarvan op die hoorder\n– Bespreek karakters\n– Bespreek intrige, konflik en omgewing / agtergrond\n– Bespreek boodskappe in die teks\n– Weerspieël kulturele gebruike, waardes en oortuigings\n– Dink na oor die stryd tussen goed en kwaad",
        atpPage: 11,
      },
      {
        concept: "Weeks 3-4 (FASE 1 KREATIEWE SKRYFPROJEK NAVORSING)",
        text: "Luister na en neem deel aan ’n kort gesprek oor die kreatiewe skryfprojek (KSP) gebaseer op die geselekteerde genre, bv. poësie / volksverhaal / drama / kortverhaal Onderwyser\n– Bespreek die navorsingsproses en tydlyn\n– Bespreek die ontwikkeling van ’n uitdagende vrae / onderwerp\n– Praat oor die gebruik van navorsingsbronne en hulpbronne\n– Fokus op aantekeninge\n– Verduidelik verwysings en die belangrikheid van ’n bibliografie / bronnelys\n– Verduidelik die assesseringskriteria en beskrywings in die rubriek / kontrolelys\nLeerders\n– Verdeel in groepe of werk individueel\n– Versamel inligting vir navorsing\n– Deel idees, menings en neem deel aan die bespreking\n– Stel ’n bronnelys saam\nHou rekord van die navorsingsproses (Portefeulje van bewyse)",
        atpPage: 11,
      },
      {
        concept: "Weeks 5-6 (KREATIEWE SKRYFPROJEK FASE 2 SKRYF)",
        text: "Luister- en praatstrategieë\nFokus op die relevante letterkundegenre, bv. poësie / volksverhaal / drama / kortverhaal\nOnderwyser\n– Verduidelik die uitdagende vrae / onderwerp waarop gefokus is tydens navorsing\n– Bespreek literêre kenmerke en elemente wat relevant is tot die genre wat nagevors word\n– Maak seker dat alle leerders voorbereid is om met Fase 2: Skryf te begin\n– Verduidelik aan leerders hoe om hul skryfwerk te beplan deur hul navorsingsbevindinge te gebruik\n– Bespreek die skryfproses\n– Gee instruksies gebaseer op die skryfaktiwiteit\n– Bespreek die formaat van die skryfaktiwiteit wat geproduseer moet word (opstel / verslag / plakkaat, ens.)\nLeerders\n– Dra by tot die bespreking\n– Verstaan verwagtinge wat verband hou met die gestelde probleem / onderwerp",
        atpPage: 12,
      },
      {
        concept: "Weeks 7-8",
        text: "Luister na en bespreek ’n drama Onderwyser lees ’n drama vir leerders deur gedeelde leesstrategieë te gebruik\nInleidende aktiwiteite\n– Maak voorspellings\nLuister\n– Bespreek sleutelkenmerke van die teks\n– Identifiseer hoe stereotipes geskep word en hoe dit die hoorder beïnvloed\n– Identifiseer temas\n– Vra vrae\n– Identifiseer en bespreek waardes in die teks\n– Assosieer inhoud en boodskappe in die teks met eie lewe\n– Lewer kritiese kommentaar op boodskappe in die teks",
        atpPage: 13,
      },
      {
        concept: "Weeks 9-10",
        text: "Luister na ’n spotprent / strokiesprentverhale\nOnderwyser lees teks vir leerders deur gebruik te maak van gedeelde leesmetodologieë.\nInleidende aktiwiteite\n– Maak voorspellings\nLuister\n– Bekyk en bespreek inhoud en boodskappe van die teks\n– Bespreek toepaslikheid van die grafika vir die teks\n– Bespreek die effektiwiteit van die grafika en musiek\n– Deel idees oor die titel en die teks\n– Bespreek enige nuwe woorde wat noodsaaklik is vir die begrip van die teks\n– Bespreek hoofkarakters en die onderliggende boodskap\n– Identifiseer en bespreek hoe persepsies deur die inhoud, woordkeuse en die spreker se lyftaal beïnvloed word\nLET WEL\nDeurlopende assessering vir leer om voor te berei vir die mondelinge aanbieding in kwartaal 4",
        atpPage: 14,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LEES EN KYK",
    atpPages: "11-15",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Lees ’n volksverhaal, bv. ’n mite, legende of fabel\n– Pre-leesaktiwiteite, bv. voorspellings gebaseer op titel en/of grafika\nLees vir betekenis\nLeesstrategieë\n– Vluglees vir hoofgedagtes\n– Soeklees vir ondersteunende besonderhede\nBegripstrategieë\n– Visualiseer dele van die teks\n– Maak verbinding met eie lewe\nLetterkunde\n– Bespreek elemente van die volksverhaal, gekose karakters en boodskappe\n– Verduidelik interpretasie en algehele reaksie op teks\n– Bedink en beskryf voorkeur, resultate of einde\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nAssesseer vir leer – ter voorbereiding van hardoplees\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 11,
      },
      {
        concept: "Weeks 3-4 (FASE 1 KREATIEWE SKRYFPROJEK NAVORSING)",
        text: "Lees vir inligting gebaseer op die genre wat gekies is, bv. poësie / volksverhaal / drama / kortverhaal\nOnderwyser\n– Verskaf navorsingsmateriaal\n– Moedig leerders aan om by te voeg tot navorsingsmateriaal wat verskaf word\n– Hersien die teks om begrip te bevorder\n– Bespreek die uitwerking van die kenmerke / elemente van poësie / volksverhaal / drama / kortverhaal\n– Bespreek die impak van visuele tegnieke wat in letterkunde sigbaar is in poësie / volksverhale / dramas / kortverhale\nBegrips- en leesstrategieë\n– Vluglees vir hoofgedagtes\n– Soeklees vir ondersteunende besonderhede\n– Maak voorspellings\n– Lei die betekenis van onbekende woorde en beelde af\n– Ontleed geselekteerde inligting grafies, bv. breinkaart, volgordegrafiek, vloeidiagram, ens.\n– Maak aantekeninge ter voorbereiding vir Fase 2: Skryf",
        atpPage: 11,
      },
      {
        concept: "Weeks 5-6 (KREATIEWE SKRYFPROJEK FASE 2 SKRYF)",
        text: "Lees- en kykstrategieë\nOnderwyser\n– Lei leerders om die skryfproses te volg\n– Gee duidelikheid oor tydlyne\n– Lei leerders om die navorsingsnotas te lees en te gebruik\n– Lees en bespreek die rubriek\n– Verduidelik die kriteria en beskrywings in die rubriek\nLeerders\n– Lees die gekose genre\n– Lees en verstaan die rubriek\n– Lees en verstaan die skryfraamwerk\n– Identifiseer konvensies spesifiek tot die genre wat nagevors word",
        atpPage: 12,
      },
      {
        concept: "Weeks 7-8",
        text: "Lees resensies van toneelstuk / drama Lees vir betekenis\n– Pre-leesaktiwiteite, bv. voorspelling gebaseer op titel en of grafika / prente / illustrasies\nLeesstrategieë\n– Gebruik verskillende leesstrategieë, bv. vluglees en soeklees om hoof- en ondersteunende idees te identifiseer\nBegripstrategieë\n– Bring in verband met eie lewe\n– Maak afleidings\nLetterkunde\n– Bespreek kulturele en sosiale waardes in teks krities\n– Identifiseer verskillende perspektiewe\n– Gee eie perspektief gebaseer op bewyse in die teks\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 13,
      },
      {
        concept: "Weeks 9-10",
        text: "Lees ’n spotprent / strokiesprentverhale Lees vir betekenis\nLeesstrategieë\n– Om die effek van figuurlike en retoriese middele te verstaan\n– Bepaal die impak van visuele tegnieke\nBegripstrategieë\n– Maak afleidings oor die teks\n– Vra vrae oor die teks\n– Ontleed die teks\n– Volg, interpreteer en verduidelik kort geskrewe instruksies en eenvoudige strokiesprente: grafieke, diagramme, grafiese strokiesprent\n– Ondersoek die teks vir verborge boodskappe\n– Som die hoof- en ondersteunende idees op\n– Verduidelik hoe die skrywer die leser se persepsies manipuleer deur karakterisering en die tegnieke wat gebruik word\n– Bespreek kulturele en sosiale waardes in teks krities\n– Identifiseer verskillende perspektiewe\n– Gee eie perspektief gebaseer op bewyse in die teks\n– Interpreteer en ontleed besonderhede in grafiese tekste\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word",
        atpPage: 14,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF EN AANBIED",
    atpPages: "11-15",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Gebruik verskillende soorte grafiese voorstellings om navorsingsbevindinge van die kreatiewe skryfprojek te versamel Onderwyser\n– Demonstreer toepaslike skryframe / - gereedskap om die soort produk wat geproduseer moet word, te ondersteun, bv. breinkaart, volgordekaart, Venn-diagram, ens.\n– Verduidelik verwysings en die belangrikheid van ’n bibliografie / bronnelys\n– Verduidelik die assesseringskriteria en beskrywings in die rubriek / kontrolelys\n– Herinner leerders daaraan om op die onderwerp te fokus en die gestelde probleem op te los\nLeerders moet op die navorsingsproses fokus\n– Reageer op die uitdagende vrae / onderwerp van navorsing deur relevante inligting te kies uit die bronne wat gebruik is\n– Maak aantekeninge in eie woorde ter voorbereiding vir Fase 2: Skryf\n– Volg ’n skryfraam (indien voorsien) Teken woorde en hul betekenisse in ’n persoonlike woordeboek en of ’n woordmuur aan. Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling.",
        atpPage: 11,
      },
      {
        concept: "Weeks 3-4 (FASE 1 KREATIEWE SKRYFPROJEK NAVORSING)",
        text: "Gebruik verskillende soorte grafiese organiseerders om navorsingsbevindinge van die KSP te versamel\nOnderwyser\n– Demonstreer toepaslike skryframe / - gereedskap om die soort produk wat geproduseer moet word, te ondersteun, bv. breinkaart, volgordekaart, vloeidiagram, ens.\n– Beklemtoon belangrikheid van verwysings en ’n bibliografie / bronnelys\n– Herhaal die assesseringskriteria en beskrywings in die rubriek / kontrolelys\n– Herinner leerders om aandag te gee aan die antwoord op die gestelde probleem / onderwerp\nLeerders moet op die navorsingsproses fokus\n– Reageer op die gestelde navorsingsprobleem / -onderwerp deur relevante inligting te kies uit die bronne wat gebruik is\n– Maak aantekeninge in eie woorde ter voorbereiding vir Fase 2: Skryf\n– Volg ’n skryfraam (indien voorsien) Gebruik geskikte taalkonvensies wat verband hou met literêre analise",
        atpPage: 11,
      },
      {
        concept: "Weeks 5-6 (KREATIEWE SKRYFPROJEK FASE 2 SKRYF)",
        text: "Skryf / teken / skep die geskrewe aspek van die gekose onderwerp\nOnderwyser\n– Gee die leerders ’n skryfraam\n– Lei die leerders oor hoe om die skryfraamwerk te voltooi\n– Bespreek die skryfproses:\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\n– Bespreek die literêre elemente / kenmerke spesifiek tot die gekose genre\n– Redigeer die eerste konsep\nLeerders\n– Gebruik ’n skryfraam (indien nodig)\n– Redigeer die eerste konsep\n– Proeflees nadat die eerste konsep geredigeer is\n– Skryf en bied die finale konsep aan",
        atpPage: 12,
      },
      {
        concept: "Weeks 7-8",
        text: "Skryf ’n dialoog / kort toneelstuk\n– Gebruik karakterisering\n– Gebruik korrekte uitleg\n– Vestig toon of bui / atmosfeer\n– Toon begrip van styl en register\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur op. Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik leesboeke/-kaarte om leesvordering te bestuur.",
        atpPage: 13,
      },
      {
        concept: "Weeks 9-10",
        text: "Skryf ’n spotprent / strokiesprent\n– Gebruik ’n raam\n– Definieer die konsep\n– Beplan die draaiboek\n– Gebruik die korrekte formaat\n– Gebruik interessante hoof- en bykarakters\n– Gebruik effektiewe intrige en konflik\n– Skryf en ontwerp visuele tekste soos strokiesprent deur taal, prente en klankeffekte kreatief te gebruik, bv. ’n advertensie vir televisie\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur op. Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik leesboeke / -kaarte om leesvordering te bestuur.",
        atpPage: 14,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "TAALSTRUKTURE EN -KONVENSIES",
    atpPages: "11-15",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Woordvlakwerk\nByvoeglike naamwoorde, werkwoorde, letterlike en figuurlike taalgebruik\nSinsvlakwerk\nLydende en bedrywende vorm, ontkenning / negatiewe vorm\nSpelling en punktuasie\nPunktuasie",
        atpPage: 11,
      },
      {
        concept: "Weeks 3-4 (FASE 1 KREATIEWE SKRYFPROJEK NAVORSING)",
        text: "Woordvlakwerk\nWerkwoorde, tydsvorme, bywoorde\nSinsvlakwerk\nEnkelvoudige en saamgestelde sinne\nWoordbetekenis\nEen woord vir ’n frase\nVersterking van taalstrukture en -konvensies wat verband hou met navorsing van die literêre genre waarop gefokus word, bv. poësie / volksverhaal / drama / kortverhaal Organisering van navorsingsbevindinge, bv. breinkaart, volgordekaart, vloeidiagram, ens.\n– Duidelikheid van inligting\n– Gebruik van woordeskat wat met navorsing verband hou\n– Verwysing na konvensies",
        atpPage: 11,
      },
      {
        concept: "Weeks 5-6 (KREATIEWE SKRYFPROJEK FASE 2 SKRYF)",
        text: "Woordvlakwerk\nVerbindingswoorde\nSinsvlakwerk\nTydsvorme\nWoordbetekenis\nDubbelsinnigheid, veelvuldige betekenisse\nSpelling en punktuasie\nWoordverdeling (lettergrepe), homofone",
        atpPage: 12,
      },
      {
        concept: "Weeks 7-8",
        text: "Woordvlakwerk\nStamwoorde, voorvoegsels, agtervoegsels\nSinsvlakwerk\nLydende en bedrywende vorm, vraende voornaamwoorde, direkte en indirekte rede\nSpelling en punktuasie\nDubbelpunt, kommapunt",
        atpPage: 13,
      },
      {
        concept: "Weeks 9-10",
        text: "Woordvlakwerk\nWerkwoorde (deelwoord), bywoorde, byvoeglike naamwoorde\nSinsvlakwerk\nLydende en bedrywende vorm\nSpelling en punktuasie\nWoordeboekgebruik, woordverdeling",
        atpPage: 14,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T3-05",
    term: 3,
    weeks: "9-10",
    hours: HOURS,
    kind: "assessment",
    title: "ASSESSERINGSTAAK 6: KREATIEWE SKRYFPROJEK",
    atpPages: "15",
    note: "ASSESSERINGSTAAK 6: KREATIEWE SKRYFPROJEK\nStap 1: Navorsing - Leerders doen navorsing oor hul projek (10 punte)\nWeek 4-5\nStap 2: Onderwyser verduidelik die instruksies en metodologie van projek\nSkryfwerk: Leerders skryf inleiding en begin met projekuiteensetting (30 punte)\n• Beplanning van die kreatiewe skryfprojek\n• Skryf eerste weergawe\n• Hersiening\n• Redigering\n• Proeflees\n• Aanbieding\nFORMELE ASSESSERINGSTAAK 7: MONDELING: PROJEK\nStap 3: Mondelinge aanbieding - Leerders doen hul mondelinge aanbieding van hul\nprojek (20 punte)\nMondeling\n• Gebruik gepaste struktuur: Inleiding, liggaam en slot\n• Bied sentrale idee en ondersteunende besonderhede aan\n• Toon bewyse van navorsing / ondersoek\n• Gebruik toepaslike liggaamstaal- en aanbiedingsvaardighede, bv. maak oogkontak,\nvolume\n• Neem deel aan ’n bespreking\n• Lewer konstruktiewe terugvoering",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T4-01",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "17-19",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Luister na en bespreek ’n volksverhaal, bv. ’n mite of legende\nInleidende aktiwiteite\n– Maak voorspellings\n– Onderwyser gebruik gedeelde lees om teks te lees\n– Bespreek karakters\n– Bespreek intrige, konflik en omgewing\n– Bespreek boodskappe in die teks\n– Weerspieël kulturele gebruike, waardes en oortuigings\n– Dink na oor die stryd tussen goed en kwaad\n– Herroep gebeure in die korrekte volgorde en gebruik die korrekte tyd\n– Reageer positief tydens groepbesprekings\n– Identifiseer hoe stereotipes geskep word en die uitwerking daarvan op die hoorder\nRolspel-onderhoud in die klas\n– Doen ’n mondelinge aanbieding vir die gehoor\n– Toon ’n bewustheid van verskillende gehore\n– Wissel die volume, toon en tempo van stem af\n– Dink sensitief oor eie en ander se aanbiedings en vaardighede\n– Gee gebalanseerde en konstruktiewe terugvoering\nAssessering vir leer – ter voorbereiding vir mondelinge aanbieding\nLuister na en bespreek ’n instruksieteks,",
        atpPage: 17,
      },
      {
        concept: "Weeks 3-4",
        text: "bv. instruksies om ’n papierboot, geskenk of speelding met herwinningsmateriaal te maak, ens.\n– Inleidende aktiwiteite: Maak voorspellings\n– Onderwyser lees instruksies deur gebruik te maak van gedeelde leesstrategie\n– Identifiseer die kenmerke van instruksieteks\n– Let op sleutelopskrifte\n– Toon begrip van onderrig deur verduidelikende vrae te vra\n– Herroep prosedure\n– Gee ’n opsomming van instruksies\n– Maak aantekeninge en pas gelese instruksies toe\n– Lewer kommentaar oor duidelikheid van instruksies\nAssessering vir leer – Ter voorbereiding vir mondelinge aanbieding",
        atpPage: 18,
      },
      {
        concept: "Weeks 5-6",
        text: "Luister na en bespreek gedigte Onderwyser lees gedig deur gedeelde-leesstrategie te gebruik\n– Inleidende aktiwiteite: vluglees deur die teks en identifiseer strofes, rymskema, rymwoorde ens.\n– Luister na gedig vir spesifieke inligting\n– Identifiseer poëtiese kenmerke\n– Som hoofgedagtes op en let op spesifieke besonderhede\n– Bespreek sosiale, morele en kulturele waardes in die teks\n– Lewer kommentaar oor hoe waardes en boodskappe in die teks oorgedra word\n– Gee sensitiewe, gebalanseerde en konstruktiewe terugvoering\nAssessering vir leer – ter voorbereiding vir mondelinge aanbieding",
        atpPage: 19,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T4-02",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "LEES EN KYK",
    atpPages: "17-19",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Lees ’n voksverhaal, bv. ’n mite of legende Lees vir betekenis\nPre-leesaktiwiteite:\n– Soeklees en vluglees\nLeesstrategieë\n– Blaai na hoofidees\n– Skandeer vir ondersteunende besonderhede\nBegripstrategieë\n– Visualiseer dele van die teks\n– Maak verbinding met eie lewe\nLetterkunde\n– Bespreek elemente van voksverhaal, bv. karakters, karakterisering, intrige, konflik, agtergrond, omgewing, verteller, tema en boodskappe\n– Bespreek alternatiewe eindes, spesifieke gebeurtenisse ens.\n– Verstaan die teks\n– Gebruik ’n woordeboek vir woordeskatontwikkeling\n– Som die teks op\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.\nLees ’n instruksieteks bv. ’n resep,",
        atpPage: 17,
      },
      {
        concept: "Weeks 3-4",
        text: "rigtingaanwysings\nLees vir betekenis\nLeesstrategieë\n– Maak voorspellings deur visuele leidrade / woorde te gebruik\n– Lei betekenis van onbekende woorde en beelde af\nBegripstrategieë\n– Maak voorspellings oor die teks\n– Maak afleidings oor die teks\n– Ontleed die kenmerke van die teks: Organisasie en konvensies van onderrigtekste\n– Rangskik instruksies in korrekte volgorde\n– Toon begrip van die letterlike interpretasie van teks en hoe dit funksioneer\n– Herken en verduidelik die verskillende strukture, taalgebruik en doeleindes\n– Identifiseer en evalueer register van ’n teks\n– Verstaan en gebruik onderrigtekste gepas\n– Vergelyk twee verskillende stelle instruksies\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 18,
      },
      {
        concept: "Weeks 5-6",
        text: "Lees ’n gedig\n– Pre-leesaktiwiteite, bv. voorspelling gebaseer op titel en/of grafika\nLeesstrategieë\n– Om die effek van figuurlike en retoriese kenmerke te verstaan\n– Lei betekenis van onbekende woorde en beelde af\nBegripstrategieë\n– Maak afleidings oor die teks\n– Vra vrae oor die teks\nLetterkunde\n– Identifiseer en lewer kommentaar op die gebruik van poëtiese kenmerke, bv. alliterasie, herhaling, vergelyking en onomatopee\n– Bespreek die struktuur van die gedig\n– Interpreteer en bespreek figuurlike betekenis / boodskap\n– Toon begrip van die gedig en sy verhouding tot eie lewe\nLeesmetodologieё\nHardoplees / Drop all and read / Groepbegeleide lees / Deellees / Onafhanklike lees van die novelle\nLees vir genot\nNovelle / Leesboek moet daagliks ten minste 30 minute lank gelees word.",
        atpPage: 19,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T4-03",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "SKRYF EN AANBIED",
    atpPages: "17-19",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Skryf ’n voksverhaal, bv. ’n mite of legende\n– Skryf vir persoonlike, verkennende, speelse, verbeeldingryke en kreatiewe doeleindes\n– Sluit ’n morele les in\n– Gebruik bomenslike karakters\n– Gebruik gepaste woordeskat\n– Hou ’n dinkskrum oor idees vir ’n onderwerp en ontwikkel idees\n– Druk idees duidelik en logies uit\n– Dink na oor en evalueer skryfwerk en kreatiewe werk\n– Produseer ’n teks met ’n bewustheid van die sentrale idee en toepaslike taal en konvensies vir die spesifieke doel en gehoor\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur op.\nGebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik leesboeke / -kaarte om leesvordering te bestuur.\nSkryf ’n opsomming van ’n instruksieteks",
        atpPage: 17,
      },
      {
        concept: "Weeks 3-4",
        text: "– Gebruik woordeboeke\n– Som die instruksies van die teks op\n– Som teks in puntvorm / paragraafvorm op\n– Gebruik konvensies soos eers, dan\n– Gebruik ’n skryfraam\n– Gebruik skakelfrases\n– Organiseer woorde en sinne gepas\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en/of ’n woordmuur op. Gebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik leesboeke / -kaarte om leesvordering te bestuur.",
        atpPage: 18,
      },
      {
        concept: "Weeks 5-6",
        text: "Skryf ’n gedig\n– Gebruik alliterasie, metafoor, onomatopee, vergelyking, simbool, tema\n– Dink na oor en evalueer skryfwerk en kreatiwiteit\n– Ontwikkel en organiseer idees deur ’n skryfproses\nGebruik die skryfproses\n– Beplanning / pre-skryf\n– Eerste weergawe\n– Hersiening\n– Redigering\n– Proeflees\n– Aanbieding\nTeken woorde en hul betekenisse in ’n persoonlike woordeboek en of ’n woordmuur op.\nGebruik ’n woordeboek vir spelling en woordeskatontwikkeling.\nGebruik leesboeke / -kaarte om leesvordering te bestuur.",
        atpPage: 19,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T4-04",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "TAALSTRUKTURE EN -KONVENSIES",
    atpPages: "17-19",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Woordvlakwerk\nByvoeglike naamwoorde, trappe van vergelyking, verboë vorm van byvoeglike naamwoord, telwoorde\nSinsvlakwerk\nEnkelvoudige en saamgestelde sinne, sinsoorte: stelsin, vraagsin, bevelsin\nWoordbetekenis\nAntonieme en sinonieme\nWoordvlakwerk",
        atpPage: 17,
      },
      {
        concept: "Weeks 3-4",
        text: "Bywoorde van wyse, tyd en plek, voorsetsels, telwoorde\nSinsvlakwerk\nEnkelvoudige en saamgestelde sinne",
        atpPage: 18,
      },
      {
        concept: "Weeks 5-6",
        text: "Woordvlakwerk\nVergelykings, metafore, personifikasie, vergelyking, onomatopee, simboliek, direkte en indirekte rede\nSinsvlakwerk\nOnderwerp, voorwerp, gesegde\nSpelling en punktuasie Woordeboekgebruik, woordeskatuitbreiding",
        atpPage: 19,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T4-05",
    term: 4,
    weeks: "3-4",
    hours: HOURS,
    kind: "assessment",
    title: "FORMELE ASSESSERINGSTAAK 7: MONDELING",
    atpPages: "18",
    note: "FORMELE ASSESSERINGSTAAK 7: MONDELING\n• Mondelinge aanbieding (20 punte)\nHierdie taak is ’n voortsetting van kwartaal 3. Dit word in kwartaal 4 voltooi en opgeteken.",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T4-06",
    term: 4,
    weeks: "7-8",
    hours: HOURS,
    kind: "assessment",
    title: "FORMELE ASSESSERINGSTAAK 8: SKRYFWERK",
    atpPages: "19",
    note: "FORMELE ASSESSERINGSTAAK 8: SKRYFWERK\n• Transaksionele skryf (10 punte)\nGeskryf voor die kontroletoets\nHersiening\nFormele assessering van die mondelinge aanbieding",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G6-T4-07",
    term: 4,
    weeks: "9-10",
    hours: HOURS,
    kind: "assessment",
    title: "FORMELE ASSESSERINGSTAAK 9: EINDE-VAN-DIE-JAAR-KONTROLETOETS",
    atpPages: "19",
    note: "FORMELE ASSESSERINGSTAAK 9: EINDE-VAN-DIE-JAAR-KONTROLETOETS\n• Vraag 2: Visuele teks (10 punte)\nRESPONS OP TEKSTE (50 punte)\n• Vraag 1: Literêre / Nie-literêre teks (20 punte)\n• Vraag 3: Opsomming (5 punte)\n• Vraag 4: Taalstrukture en –konvensies in konteks (15 punte)",
    objectives: [],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Note in the week grid",
    weeks: "1",
    atpPage: 1,
    text: "’n Grondslagassesseringstoets moet op skoolvlak gedurende die 1ste 3 dae van die kwartaal opgestel en afelê word. Die data word gebruik om leerders se bevoegdhede asook hulle leergapings te\nidentifiseer. Hierdie inligting moet as vertrekpunt vir leer en onderrig gebruik word.",
  },
  {
    term: 3,
    kind: "Note in the week grid",
    weeks: "3-4",
    atpPage: 12,
    text: "NOTA AAN DIE ONDERWYSER\n• Die navorsingsproses gaan voort oor die twee-week-siklus\n• Bewyse van aktiwiteite en die proses wat in leerderwerkboek / lêer / portefeulje van\nbewyse gehou moet word\n• Demonstreer hoe om navorsing te doen – “Ek doen, ons doen, jy doen”\n• Bevindinge in die navorsing moet reageer op die gestelde probleem / onderwerp\n• Gee spesiale aandag aan verwysings en die formaat van die bibliografie / bronnelys\n• Assesseer Fase 1: Navorsing deur ’n rubriek / kontrolelys te gebruik en gee terugvoer\naan leerders\n• Alle aktiwiteite moet in die klas onder leiding van die onderwyser gedoen word\nAssessering vir leer moet deurlopend plaasvind.",
  },
  {
    term: 3,
    kind: "Note in the week grid",
    weeks: "5-6",
    atpPage: 13,
    text: "NOTA AAN DIE ONDERWYSER\n• Die skryfproses gaan voort oor die twee-week-siklus\n• Bewyse van skryfproses moet in leerderwerkboek / lêer / portefeulje van bewyse gehou word\n• Bestuur die skryfproses\n• Bevindinge in die navorsing moet reageer op die gestelde probleem / onderwerpGee spesiale aandag aan verwysings en die formaat van die bibliografie / bronnelys\n• Assesseer Fase 2: Skryf deur ’n rubriek te gebruik en gee terugvoer aan leerders\n• Alle aktiwiteite moet in die klas onder leiding van die onderwyser gedoen word\n• Elke leerder moet sy / haar eie werk skryf wat individueel met behulp van ’n rubriek nagesien sal word\nKREATIEWE SKRYFPROJEK: FASE 3 MONDELINGE AANBIEDING\nNOTA AAN DIE ONDERWYSER\n• Alle aktiwiteite moet in die klas onder leiding van die onderwyser gedoen word\n• Die mondelinge aanbieding kan op die volgende maniere gedoen word: Onafhanklik, in pare of groepe maar individueel nagesien met ’n aparte rubriek\n• Dit moet relevant wees tot die genre wat gekies word, bv. poësie / volksverhaal / drama / kortverhaal\n• Byvoorbeeld: Drama kan as rolspel gedoen, Poësie: Slam-poësie, ens.\n• Voorbereiding vir die mondelinge voordrag moet in kwartaal 3 begin en gedurende kwartaal 4 uitgevoer word vir rekord- en verslagdoeningsdoeleindes\nAssessering vir leer moet deurlopend plaasvind.",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 5,
    text: "FORMATIEWE ASSESSERINGSTAKE: KWARTAAL 1 (ASSESSEER VIR LEER – deurlopende assessering)",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 5,
    text: "Luister- en praataktiwiteite\n• Verskeidenheid luister- en praataktiwiteite\nLees- en kykaktiwiteite\n• Leesproses\n• Lees hardop-aktiwiteite\n• Leesbegrip-aktiwiteite\nLiteratuuraktiwiteite gebaseer op die drie\nvoorgeskrewe genres vir die semester\nSkryf- en aanbiedaktiwiteite\n• Skryfproses\n• Paragrafering\n• Transaksionele tekste\n• Opstel\n• Kreatiewe skryfwerk\nTaalstrukture en -konvensies-aktiwiteite\nVerskeidenheid taalstrukture en -konvensie-\naktiwiteite",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 5,
    text: "GRAAD 6 AFR EAT OPSOMMING VAN FORMELE ASSESSERINGSTAKE: KWARTAAL 1",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 5,
    text: "FORMELE ASSESSERINGSTAAK 1: MONDELING\n• Hardoplees (20 punte)\nBegin met hierdie taak in kwartaal 1 en sluit af in kwartaal 2 wanneer\ndie punt opgeteken sal word.\nFORMELE ASSESSERINGSTAAK 2: KREATIEWE SKRYF\n• Opstel (20 punte)\n• Beskrywend / verhalend (3 paragrawe)\nTaak word gedurende die kwartaal voltooi\nFORMELE ASSESSERINGSTAAK 3: RESPONS OP TEKSTE (50\npunte)\n• Literêre / Nie-literêre teks (20 punte)\n• Visuele teks (10 punte)\n• Taalstrukture en -konvensies (20 punte)",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 6,
    text: "KWARTAAL 2",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 10,
    text: "FORMATIEWE ASSESSERINGSTAKE: KWARTAAL 2 (Assesseer vir leer – deurlopende assessering)",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 10,
    text: "Luister- en praataktiwiteite\n• Verskeidenheid luister- en praataktiwiteite\nLees- en kykaktiwiteite\n• Leesproses\n• Lees hardop-aktiwiteite\n• Leesbegripaktiwiteite\nLiteratuuraktiwiteite gebaseer op die drie\nvoorgeskrewe genres vir die semester\nSkryf- en aanbiedaktiwiteite\n• Skryfproses\n• Paragrafering\n• Transaksionele tekste\n• Opstel\n• Kreatiewe skryfwerk\nTaalstrukture en -konvensies-aktiwiteite\nVerskeidenheid taalstrukture en -konvensie-\naktiwiteite",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 10,
    text: "GRAAD 6 AFR EAT OPSOMMING VAN FORMELE ASSESSERINGSTAKE: KWARTAAL 2",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 10,
    text: "FORMELE ASSESSERINGSTAAK 1: MONDELING (20 punte)\n• Hardoplees\nBegin met hierdie taak in kwartaal 1 en sluit af in kwartaal 2 wanneer\ndie punt aangeteken sal word.\nFORMELE ASSESSERINGSTAAK 4: SKRYFWERK\n• Transaksionele skryf (10 punte)\nWord voor die kontroletoets geskryf\nFORMELE ASSESSERINGSTAAK 5: JUNIE-KONTROLETOETS\nRESPONS OP TEKS (50 punte)\nVraag 1: Literêre / Nie-literêre teks (20 punte)\nVraag 2: Visuele teks (10 punte)\nVraag 3: Opsomming (5 punte)\nVraag 4: Taalstrukture en -konvensies in konteks (15 punte)",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "KWARTAAL 3",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "KWARTAAL 3",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "• Toon sensitiwiteit vir die regte en gevoelens van ander\nBegin met die mondelinge taak in kwartaal 3 en sluit af in kwartaal 4 wanneer die punt\naangeteken sal word.",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "FORMATIEWE ASSESSERINGSTAKE: KWARTAAL 3",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "(Assessering vir leer – deurlopende proses)",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "Luister- en praataktiwiteite\nLees- en kykaktiwiteite\nSkryf- en aanbiedaktiwiteite\nTaalstrukture en -konvensies-aktiwiteite",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "• Verskeidenheid luister- en praataktiwiteite\n• Leesproses\n• Lees hardop-aktiwiteite\n• Leesbegripaktiwiteite\nLiteratuuraktiwiteite gebaseer op die drie\nvoorgeskrewe genres vir die semester\n• Skryfproses\n• Paragrafering\n• Transaksionele tekste\n• Opstel\n• Kreatiewe skryfwerk\nVerskeidenheid taalstrukture en -konvensie-\naktiwiteite",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "GRAAD 6 AFR EAT OPSOMMING VAN FORMELE ASSESSERINGSTAKE: KWARTAAL 3",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "FORMELE ASSESSERINGSTAAK 6: SKRYF\nFORMELE ASSESSERINGSTAAK 7: MONDELING",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "Kreatiewe skryf (10+30=40 punte)\n• Leerders doen hul mondelinge aanbieding van hul projek (20 punte)",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "Projek gebaseer op enige van die bestudeerde literatuurgenres: Poësie / volksverhale /\nBegin met die mondelinge taak in kwartaal 3 en sluit af in kwartaal 4 wanneer die punt",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "kortverhale / drama\naangeteken sal word.",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 16,
    text: "Opmerking: Daar moet verskillende soorte genres oor die verskillende grade gedoen word.",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "KWARTAAL 4",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "FORMATIEWE ASSESSERINGSTAKE: KWARTAAL 4",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "(Assessering vir leer – deurlopende proses)",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "Luister- en praataktiwiteite\n• Verskeidenheid luister- en praataktiwiteite\nLees- en kykaktiwiteite\n• Leesproses\n• Lees hardop-aktiwiteite\n• Leesbegripaktiwiteite\nLiteratuuraktiwiteite gebaseer op die drie\nvoorgeskrewe genres vir die semester\nSkryf- en aanbiedaktiwiteite\n• Skryfproses\n• Paragrafering\n• Transaksionele tekste\n• Opstel\n• Kreatiewe skryfwerk\nTaalstrukture en -konvensies-aktiwiteite\nVerskeidenheid taalstrukture en -konvensie-\naktiwiteite",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "GRAAD 6 AFR EAT OPSOMMING VAN FORMELE ASSESSERINGSTAKE: KWARTAAL 4",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "FORMELE ASSESSERINGSTAAK 7: MONDELING\n• Mondelinge aanbieding (20 punte)\nHierdie taak is ’n voortsetting van kwartaal 3. Dit word in kwartaal 4\nvoltooi en opgeteken.\nFORMELE ASSESSERINGSTAAK 8: SKRYFWERK\n• Transaksionele skryf (10 punte)\nGeskryf voor die kontroletoets\nFORMELE ASSESSERINGSTAAK 9: KONTROLETOETS\nRESPONS OP TEKSTE (40 punte)\n• Vraag 1: Literêre / Nie-literêre teks (15 punte)\n• Vraag 2: Visuele teks (10 punte)\n• Vraag 3: Opsomming (5 punte)\n• Vraag 4: Taalstrukture en -konvensies (10 punte)",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "GRAAD 6 FORMELE ASSESSERINGSTAKE",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "SKOOLGEBASEERDE ASSESSERING (SGA): GEDURENDE DIE JAAR\nEINDEKSAMEN",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "SES (6) FORMELE ASSESSERINGSTAKE\nDRIE (3) FORMELE ASSESSERINGSTAKE",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "1 mondeling: Hardoplees (Semester 1)\n1 mondelinge aanbieding oord ie kreatiewe skryfprojek (Semester 2)",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "3 skryftake\n1 transaksionele skryftaak",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "1 respons op teks\n1 einde-van-die-jaar-kontroletoets",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 20,
    text: "1 Junie-kontroletoets",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 Annual Teaching Plan for Afrikaans Eerste Addisionele Taal Grade 6 was on the DBE website in December 2026, so the most recent official plan (2023/24) is used, clearly labelled as such. Is this what schools use in 2026?",
    where: "Whole plan",
  },
  {
    area: "How the plan was copied",
    issue:
      "The plan is a week grid with four skill columns (LUISTER EN PRAAT (MONDELING); LEES EN KYK; SKRYF EN AANBIED; TAALSTRUKTURE EN -KONVENSIES). In each term every column is one topic, titled with the column heading as printed, and every two-week cell is one objective, word for word, with its weeks as the concept. Bullets are written '– ' and ticks '✓ '; bold sub-headings are kept on their own lines. Is this split useful to children and parents, or should the text types (for example 'Reads folklore') become the topics?",
    where: "Whole plan",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Not imported",
    issue:
      "The baseline assessment note, notes to the teacher, the 'NOTES' boxes and the term summary pages (formative assessment activities and the CAPS summary of formal assessment tasks) are kept word for word in the 'Weekly notes (not imported)' sheet only.",
    where: "Whole plan",
  },
  {
    area: "Formal assessment",
    issue:
      "Each formal assessment task printed in the week grid is an assessment row (children do not see it); its note is the box as printed. Where a box also holds a note to the teacher, the note is kept with it. The weeks are those of the row the box is printed under.",
    where: "Assessment rows",
  },
  {
    area: "Home Language or First Additional Language",
    issue:
      "Home Language and First Additional Language are loaded as separate subjects. A learner takes one Home Language and one First Additional Language, so the parent chooses each child's Home Language and the child sees only those two language subjects.",
    where: "Whole plan",
    decision: "Decided by the founder (open question 31): parents choose.",
  },
  {
    area: "Week labels",
    issue:
      "In Term 3 the week column also names the creative writing project stage (Weeks 3-4: 'FASE 1 KREATIEWE SKRYFPROJEK NAVORSING'; Weeks 5-6: 'KREATIEWE SKRYFPROJEK FASE 2 SKRYF'). The label is kept in the objective's concept, as printed.",
    where: "Term 3",
  },
];
