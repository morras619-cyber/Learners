/**
 * Word-for-word transcription of Afrikaans Eerste Addisionele Taal, Grade 1, Term 4, from the KABV book:
 * Kurrikulum- en assesseringsbeleidsverklaring (KABV): Afrikaans Eerste Addisionele Taal: Graad 1-3 (2011), docs/sources/KABV_GF_Afrikaans_EAT_Gr1-3_2011.pdf,
 * PDF pages 45-49 (printed 40-44).
 *
 * On the DBE website the Grade 1 'Afrikaans FAL (Term 4)' link gives the Term 2 plan, so there is no Grade 1 Afrikaans Eerste Addisionele Taal Term 4 plan (checked again by the founder on 11 December 2026).
 * The founder decided on 11 December 2026 to fill the gap from the official KABV book. The
 * curriculum version label stays "2026 ATP" so the importer files it with the other plans; every
 * topic cites the KABV book.
 *
 * The book prints, per term, three components with a suggested contact time. To match the other
 * Grade 1-3 plans, the reading component is split into its phonics and reading parts and the
 * writing component into its parts, by the printed sub-headings (see FLAGS). Each printed bullet
 * is one objective, word for word; its concept is the printed sub-heading above it, plus the
 * printed weeks where given. The book gives no weeks per topic, so Weeks says "Not given in CAPS".
 * Guidance paragraphs, sub-headings with no bullets, assessment suggestions and resources are in
 * WEEKLY_NOTES (spreadsheet only, not imported). Pages are PDF page numbers (printed + 5).
 * Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by reading the PDF's lines with their fonts (bold headings, italic guidance, bullets) and
 * positions, restoring capitals from each letter's printed width, checking that every printed
 * bullet is kept, and checking pages against the page images. This file is only used to build the
 * review spreadsheet.
 */

import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName:
    "Kurrikulum- en assesseringsbeleidsverklaring (KABV): Afrikaans Eerste Addisionele Taal: Graad 1-3",
  documentVersion: "KABV 2011",
  documentYear: 2011,
  documentFile: "docs/sources/KABV_GF_Afrikaans_EAT_Gr1-3_2011.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/CurriculumAssessmentPolicyStatements(CAPS)/CAPSFoundation.aspx",
  subject: "Afrikaans Eerste Addisionele Taal",
  subjectCode: "AFRFAL",
  grade: 1,
};

const WEEKS = "Not given in CAPS";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRFAL-G1-T4-01",
    term: 4,
    weeks: WEEKS,
    hours: "LUISTER EN PRAAT (MONDELING): 1 uur 30 minute per week",
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "45-46",
    note: "LUISTER EN PRAAT (MONDELING)",
    objectives: [
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Begin ‘n mondelinge woordeskat (luister en praat) ontwikkel deur gebruik te maak van temas, byvoorbeeld: Dinge wat gedoen kan word.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Reageer op eenvoudige groetvorme deur frases te gebruik, byvoorbeeld: Totsiens. Sien jou later.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Rig eenvoudige versoeke, byvoorbeeld: Mag ek asseblief ‘n glas water kry?",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Wys in opdrag van die onderwyser na voorwerpe in die klaskamer of op prente, byvoorbeeld: Wys vir my die voëltjie.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Benoem na aanleiding van die onderwyser se vrae enkele voorwerpe in die klaskamer, byvoorbeeld: Wat is dit? ‘n Voëltjie.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Reageer op eenvoudige mondelinge instruksies, byvoorbeeld: Teken ‘n prentjie van ‘n voëltjie. Teken die liggaam. Teken die vlerke. Teken twee bene. Teken die kop. Teken die oë. Teken die bek.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Reageer op eenvoudige vrae van die onderwyser, byvoorbeeld: Kan jy spring? Wys vir my. Kan jy huppel? Wys vir my.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Begin eenvoudige taalstrukture in konteks verstaan, soos die gebruik van die woord kan, byvoorbeeld: Ek kan spring / huppel / hardloop. Ek kan my tone raak.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Identifiseer ‘n persoon, dier of voorwerp deur middel van ‘n eenvoudige, mondelinge beskrywing, byvoorbeeld: Ek het twee vlerke en ‘n bek. Ek kan vlieg. Wat is ek?",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Sing eenvoudige liedjies en voer die aksies uit, byvoorbeeld: Ek kan vlieg.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Neem aan aksieliedjies en rympies deel en voer bewegings uit, byvoorbeeld: Ek kan my tande borsel.",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Daaglikse aktiwiteite (1 uur per week)",
        text: "Speel taalspeletjies, byvoorbeeld ’n kettingspeletjie. Een leerling begin deur te sê: Ek kan vlieg. Wat kan jy doen? Die volgende leerling moet antwoord, en dan vir die volgende leerling vra: Wat kan jy doen?",
        atpPage: 45,
        note: "Printed lead-in: Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
      },
      {
        concept: "Luister na stories wat vertel of gelees word.",
        text: "Luister na kort fiksie- en niefiksie-tekste wat uit ‘n Grootboek of ‘n geïllustreerde plakkaat vertel of gelees word en neem op gepaste tye aan refreine deel.",
        atpPage: 46,
      },
      {
        concept: "Luister na stories wat vertel of gelees word.",
        text: "Verstaan en reageer op instruksies, byvoorbeeld: Wys vir my die skoenlapper.",
        atpPage: 46,
      },
      {
        concept: "Luister na stories wat vertel of gelees word.",
        text: "Beantwoord eenvoudige vrae oor ‘n storie deur kort antwoorde te verskaf, byvoorbeeld: Kan ‘n vlermuis vlieg? Wanneer vlieg ‘n vlermuis?",
        atpPage: 46,
      },
      {
        concept: "Luister na stories wat vertel of gelees word.",
        text: "Noem van die dinge in ‘n prent as reaksie op die onderwyser se vrae, byvoorbeeld: Wat is dit? Dis ‘n vlermuis.",
        atpPage: 46,
      },
      {
        concept: "Die ontwikkeling van begrippe, woordeskat en taalstrukture",
        text: "mondelinge woordeskat, insluitend begripswoordeskat soos vermoë (vlermuise kan vlieg), voortdurend uitgebrei; en",
        atpPage: 46,
        note: "Printed lead-in: Deur aan die bostaande aktiwiteite deel te neem, word …",
      },
      {
        concept: "Die ontwikkeling van begrippe, woordeskat en taalstrukture",
        text: "die begrip en vermoë ontwikkel om eenvoudige taalstrukture in konteks van die gesproke taal te gebruik, byvoorbeeld die gebruik van die woord kan, bywoorde soos: Ek hardloop vinnig, en negatiewe vorme soos: Ek kan nie vlieg nie.",
        atpPage: 46,
        note: "Printed lead-in: Deur aan die bostaande aktiwiteite deel te neem, word …",
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T4-02",
    term: 4,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 30 minute; Maksimum tyd: 1 uur 15 minute per week",
    kind: "topic",
    title: "KLANKE",
    atpPages: "47",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Klanke en fonemiese bewustheid (1 - 5 minute per aktiwiteit)",
        text: "Klap op die lettergrepe van bekende woorde, byvoorbeeld: o-li-fant, don-kie.",
        atpPage: 47,
      },
      {
        concept: "Klanke en fonemiese bewustheid (1 - 5 minute per aktiwiteit)",
        text: "Identifiseer, met hulp van die onderwyser, woorde in stories, liedjies en rympies wat rym, byvoorbeeld: spring, kring, hop, skop.",
        atpPage: 47,
      },
      {
        concept: "Klanke en fonemiese bewustheid (1 - 5 minute per aktiwiteit)",
        text: "Identifiseer verskillende beginklanke in woorde, byvoorbeeld l in loop, g in gaap.",
        atpPage: 47,
      },
      {
        concept: "Klanke en fonemiese bewustheid (1 - 5 minute per aktiwiteit)",
        text: "Herken meervoude (s en e) op gehoor, byvoorbeeld: tou - toue, voël - voëls.",
        atpPage: 47,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T4-03",
    term: 4,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 30 minute; Maksimum tyd: 1 uur 15 minute per week",
    kind: "topic",
    title: "LEES",
    atpPages: "47",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Ontluikende / Vormende lees (5 - 10 minute een of twee keer per kwartaal)",
        text: "Herken algemene woorde uit die alledaagse omgewing, byvoorbeeld padtekens, winkelname en handelsname soos Toyota, Jeep, BMW, Joko, Omo, Tastic, Nando’s.",
        atpPage: 47,
      },
      {
        concept: "Ontluikende / Vormende lees (5 - 10 minute een of twee keer per kwartaal)",
        text: "Ontwikkel ontluikende geletterdheid, byvoorbeeld die konsep van teks, deur gedeelde leesaktiwiteite.",
        atpPage: 47,
      },
      {
        concept: "Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week)",
        text: "Luister na die storie of niefiksie-teks, volg die onderwyser en kyk na die prente.",
        atpPage: 47,
      },
      {
        concept: "Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week)",
        text: "Praat oor die prente en gebruik die huistaal waar nodig.",
        atpPage: 47,
      },
      {
        concept: "Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week)",
        text: "Identifiseer voorwerpe in die storie, byvoorbeeld: Wys vir my die voël. Wys na die voël.",
        atpPage: 47,
      },
      {
        concept: "Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week)",
        text: "Beantwoord eenvoudige vrae met behulp van die prente, byvoorbeeld: Kan ‘n voël vlieg? Hoeveel vlerke het ‘n voël?",
        atpPage: 47,
      },
      {
        concept: "Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week)",
        text: "Leer mondelinge woordeskat aan, byvoorbeeld: kan, vlieg, lug, voël, skoenlapper.",
        atpPage: 47,
      },
      {
        concept: "Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week)",
        text: "Ná herhaalde lees, neem op gepaste tye aan refreine deel.",
        atpPage: 47,
      },
      {
        concept: "Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week)",
        text: "Dramatiseer die storie deur van die teks te gebruik.",
        atpPage: 47,
      },
      {
        concept: "Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week)",
        text: "Teken ‘n prent wat die hoofgedagte van die storie of niefiksie-teks weergee.",
        atpPage: 47,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRFAL-G1-T4-04",
    term: 4,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: Geen; Maksimum tyd: 15 minute per week",
    kind: "topic",
    title: "SKRYF",
    atpPages: "49",
    note: "SKRYF",
    objectives: [
      {
        concept: "Gedeelde skryf (maksimum tyd - een maal per week)",
        text: "Skryf, met hulp van die onderwyser, ‘n onderskrif vir sy of haar tekening en lees wat geskryf is.",
        atpPage: 49,
      },
      {
        concept: "Gedeelde skryf (maksimum tyd - een maal per week)",
        text: "Skryf, met hulp van die onderwyser, ‘n eenvoudige lysie woorde met ’n opskrif, byvoorbeeld: Dinge wat kan vlieg: voëls, vlermuise, skoenlappers, bye, ensovoorts.",
        atpPage: 49,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 4,
    kind: "LUISTER EN PRAAT (MONDELING): guidance",
    weeks: "Week 1 - 5",
    atpPage: 45,
    text: "Onderwysers moet twee temas kies wat hulle in staat sal stel om woordeskat bekend te stel, te gebruik en al die onderstaande aktiwiteite te dek. Neem kennis dat die voorgestelde temas / onderwerpe slegs voorstelle is. Onderwysers kan hul eie geskikte temas kies. Dit sal van die konteks en die beskikbare hulpmiddels afhang. Hulle moet seker maak dat hulle die nodige Grootboeke, plakkate, rympies, liedjies, speletjies en voorwerpe beskikbaar het vir die tema wat hulle gekies het.",
  },
  {
    term: 4,
    kind: "LUISTER EN PRAAT (MONDELING): guidance",
    weeks: "Week 1 - 5",
    atpPage: 45,
    text: "Indien moontlik, probeer al die aktiwiteite meer as een keer dek. Onderwysers moet die leerders ook assesseer deur van die aanbevole informele assesseringsaktiwiteite vir Week 1 - 5 gebruik te maak.",
  },
  {
    term: 4,
    kind: "LUISTER EN PRAAT (MONDELING): guidance",
    weeks: "Week 6 - 10",
    atpPage: 45,
    text: "Onderwysers moet twee nuwe temas kies wat voortbou op die werk wat in die eerste vyf weke gedoen is. Die temas moet die onderwyser die geleentheid gee om nuwe woordeskat bekend te stel, en dit wat reeds onderrig is, te konsolideer. Dit behoort die onderwyser toe te laat om eenvoudige, basiese taalstrukture voortdurend weer te herhaal as hy of sy met die leerders in die Eerste Addisionele Taal kommunikeer.",
  },
  {
    term: 4,
    kind: "LUISTER EN PRAAT (MONDELING): guidance",
    weeks: "Week 6 - 10",
    atpPage: 45,
    text: "Onderwysers moet al die aktiwiteite meer as een keer probeer dek. Hulle moet die leerders ook assesseer deur van die aanbevole informele assesseringsaktiwiteite vir week 6 - 10 gebruik te maak. Die formele assesseringsaktiwiteit moet aan die einde van die kwartaal gedoen word.",
  },
  {
    term: 4,
    kind: "LUISTER EN PRAAT (MONDELING): Daaglikse aktiwiteite (1 uur per week): guidance",
    weeks: "Whole term",
    atpPage: 45,
    text: "Verskeie van die volgende aktiwiteite moet elke dag gedoen word, afhangend van die tyd wat beskikbaar is:",
  },
  {
    term: 4,
    kind: "LUISTER EN PRAAT (MONDELING): heading with no bullets of its own",
    weeks: "Whole term",
    atpPage: 46,
    text: "Aktiwiteite wat op luister en praat gefokus is (15 minute twee maal per week)",
  },
  {
    term: 4,
    kind: "LUISTER EN PRAAT (MONDELING): Luister na stories wat vertel of gelees word.: guidance",
    weeks: "Whole term",
    atpPage: 46,
    text: "Die onderwyser moet twee maal per week ‘n storie lees of vertel. Stories wat vertel word, kan gedramatiseer word met gebare en ander toneelrekwisiete, byvoorbeeld maskers. ‘n Grootboek of geïllustreerde plakkaat (waar al die leerders die prent kan sien) word gebruik vir stories wat gelees word.",
  },
  {
    term: 4,
    kind: "LUISTER EN PRAAT (MONDELING): Die ontwikkeling van begrippe, woordeskat en taalstrukture: guidance",
    weeks: "Whole term",
    atpPage: 46,
    text: "Deur aan die bostaande aktiwiteite deel te neem, word …",
  },
  {
    term: 4,
    kind: "Assessment: LUISTER EN PRAAT (MONDELING)",
    weeks: "Whole term",
    atpPage: 46,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite\nLuister en praat (mondeling en / of prakties )\nWeek 1 - 5\n• Reageer op eenvoudige vrae, byvoorbeeld: Kan jy jou naam skryf? Wys vir my.\n• Druk hom- of haarself op eenvoudige wyse uit, byvoorbeeld: Ek kan spring.\nWeek 6 - 10\n• Druk hom- of haarself op ‘n eenvoudige wyse deur middel van kort sinne uit, byvoorbeeld: Ek kan huppel.\n• Identifiseer ‘n persoon, dier of voorwerp deur middel van ‘n eenvoudige, mondelinge beskrywing, byvoorbeeld: Ek is ‘n klein diertjie. Ek is swart. Ek drink bloed. Ek kan vlieg. Ek vlieg in die nag. Wat is ek?\nVoorgestelde formele assesseringsaktiwiteit 4\nLuister en praat (mondeling en / of prakties)\n• Reageer op eenvoudige vrae, byvoorbeeld: Kan jy tot 10 tel? Wys vir my.\n• Druk hom- of haarself op ‘n eenvoudige wyse uit, byvoorbeeld: Ek kan my naam skryf.\n• Demonstreer begrip van basiese mondelinge woordeskat deur in opdrag van die onderwyser na sommige voorwerpe in die klaskamer of op ‘n prent te wys, of om ‘n prent te teken, byvoorbeeld: spring / hop / huppel / raak jou tone / loop stadig / loop vinnig.\n• Verstaan ten minste 700 woorde (in konteks gebruik ) waar die minimum tyd vir Eerste Addisionele Taal toegeken word, en ten minste 1 000 woorde waar die maksimum tyd vir Eerste Addisionele Taal toegeken word. Gebruik die woordelys in Afdeling 3.",
  },
  {
    term: 4,
    kind: "LEES EN KLANKE: Klanke en fonemiese bewustheid (1 - 5 minute per aktiwiteit): guidance",
    weeks: "Whole term",
    atpPage: 47,
    text: "Hierdie aktiwiteit moet baie vlugtig gedoen word en met luister en praat, en gedeelde leesaktiwiteite geïntegreer word.",
  },
  {
    term: 4,
    kind: "LEES EN KLANKE: Ontluikende / Vormende lees (5 - 10 minute een of twee keer per kwartaal): guidance",
    weeks: "Whole term",
    atpPage: 47,
    text: "Daar moet ‘n permanente uitstalling in die klaskamer van plakkate en ander verpakkingsmedia wees wat in die mark en die omgewing beskikbaar is. Indien daar op uitstappies gegaan word, moet die onderwyser die leerders van gedrukte teks uit die omgewing bewus maak.",
  },
  {
    term: 4,
    kind: "LEES EN KLANKE: Gedeelde lees (minimum 25 - 30 minute, en maksimum 1 uur 15 minute per week): guidance",
    weeks: "Whole term",
    atpPage: 47,
    text: "As die onderwyser die maksimum tyd vir Eerste Addisionele Taal gebruik, moet hy of sy elke week ‘n Grootboek of plakkaat (of enige ander vorm van vergrote teks) bekend stel en die aktiwiteit elke dag doen. As die onderwyser die minimum tyd vir Eerste Addisionele Taal gebruik, moet hy of sy dieselfde teks oor twee of drie weke versprei en die aktiwiteit een of twee maal per week doen. Die onderwyser lees die teks vir die hele klas, wys na die woorde en bespreek die prente en storielyn. Hy of sy lees dit weer gedurende die week en moedig die leerders aan om mee te doen. Die teks word gebruik om nuwe woordeskat bekend te stel.",
  },
  {
    term: 4,
    kind: "Assessment: LEES EN KLANKE",
    weeks: "Whole term",
    atpPage: 48,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite\nFonologiese en fonemiese bewustheid (mondeling en / of prakties)\n• Klap op die lettergrepe van bekende woorde, byvoorbeeld: skoen-lap-per.\n• Herken meervoude (e en s) op gehoor, byvoorbeeld: hond - honde, donkie - donkies.\nLees (mondeling en / of prakties )\n• Identifiseer mense, diere en voorwerpe in die illustrasies in die Grootboek (of in enige vorm van vergrote teks).\n• Beantwoord sommige eenvoudige vrae oor die storie of niefiksie-teks deur kort antwoorde te verskaf.\n• Teken ‘n prent wat die hoofgedagte van die storie of niefiksie-teks weergee.\nVoorgestelde formele assesseringsaktiwiteit 4\nLees (mondeling en / of prakties)\n• Herken meervoude (e en s) op gehoor, byvoorbeeld: hond - honde, donkie - donkies.\n• Beantwoord eenvoudige vrae oor die storie deur kort antwoorde te verskaf.\n• Demonstreer - in opdrag van die onderwyser - dat woordeskat in die storie verstaan word, deur na die voorwerpe in prente te wys, byvoorbeeld: Wys vir my die skoenlapper, ensovoorts.",
  },
  {
    term: 4,
    kind: "SKRYF: Gedeelde skryf (maksimum tyd - een maal per week): guidance",
    weeks: "Whole term",
    atpPage: 49,
    text: "Die onderwyser moet in die Eerste Addisionele Taal bystand verleen met vroeë skryfaktiwiteite.",
  },
  {
    term: 4,
    kind: "Assessment: SKRYF",
    weeks: "Whole term",
    atpPage: 49,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite\nSkryf (geskrewe)\n• Skryf ‘n onderskrif vir sy of haar tekening en lees terug wat geskryf is.\n• Skryf ‘n eenvoudige lys woorde met ’n opskrif.",
  },
  {
    term: 4,
    kind: "Recommended texts/resources for the year",
    weeks: "Whole year",
    atpPage: 49,
    text: "VOORGESTELDE TEKSTE / LEERMATERIAAL VIR DIE JAAR\nLUISTER EN PRAAT\n• Storieboeke (Grootboeke) en mondelinge stories\n• Niefiksie (Grootboeke)\n• Prente en plakkate ter ondersteuning van die onderrig van stories en woordeskat\n• Kleur- en getallekaarte\n• Liedjies, aksierympies en gediggies\n• Werklike voorwerpe wat op die temas en onderwerpe van toepassing is\n• Rekwisiete vir toneel- en rolspel van die stories, soos byvoorbeeld maskers, fantasieklere, voorwerpe\n• CD’s , DVD’s en televisieprogramme\n• ‘n Handpop om die Eerste Addisionele Taal bekend te stel\nLEES EN KLANKE\n• Prente en plakkate\n• Handelsmerke en relevante voorbeelde van teks uit die omgewing, byvoorbeeld inkopiesakke, handelsname op verpakkings\n• Grootboeke (ten minste 2 verskillende stories of niefiksie-tekste per kwartaal)\n• Vergrote teks, byvoorbeeld rympies en liedjies\n• Flitskaarte vir klaskameritems en uitstallings\n• Wysers vir gebruik tydens die lees van vergrote tekste, muurstories en uitstallings\nSKRYF EN HANDSKRIF\n• Skryfmateriaal, byvoorbeeld potlode, inkleurkryt, vetkryte, blanko papier in verskillende groottes (A3, A4, A5), blanko boeke\n• Blaaiborde en dik koki-penne",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Source: CAPS book, not an ATP",
    issue:
      "On the DBE website the Grade 1 'Afrikaans FAL (Term 4)' link gives the Term 2 plan, so there is no Grade 1 Afrikaans Eerste Addisionele Taal Term 4 plan (checked again by the founder on 11 December 2026). The founder decided on 11 December 2026 to fill this gap from the official KABV book (Kurrikulum- en assesseringsbeleidsverklaring (KABV): Afrikaans Eerste Addisionele Taal: Graad 1-3, 2011), which gives the content per grade and term but not per week. The curriculum version label stays '2026 ATP' only so that the importer files it with the other plans; every topic cites the KABV book as its source.",
    where: "Source sheet",
    decision: "Founder, 11 December 2026: use the CAPS / KABV book.",
  },
  {
    area: "Page numbers",
    issue:
      "Pages are the PDF's page numbers. The page numbers printed on the KABV pages are 5 lower (PDF page 100 is printed page 95).",
    where: "All pages columns",
  },
  {
    area: "How the book was copied",
    issue:
      "Each printed bullet under INHOUD / BEGRIPPE / VAARDIGHEDE is one objective, word for word. The book prints three components per term (LUISTER EN PRAAT (MONDELING), LEES EN KLANKE, SKRYF); to match the other Grade 1-3 plans, LEES EN KLANKE is split into KLANKE and LEES, by the printed sub-headings. Each topic's note gives the component it is printed under; its hours are the whole component's suggested contact time. An objective's concept is the printed sub-heading above it, plus the printed weeks where the book gives them (for example 'Week 1 - 5'). Teacher guidance paragraphs, sub-headings with no bullets of their own, the assessment suggestions and the recommended resources are in the 'Weekly notes (not imported)' sheet, word for word. Is this split useful?",
    where: "Topics and Objectives sheets",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Weeks not given",
    issue:
      "The KABV book gives content per term, with only some bullets placed in week bands. Topics say 'Not given in CAPS' for weeks; printed week bands are kept in the objective's concept. Teachers who follow a school or provincial plan may teach these in a different order.",
    where: "Topics sheet, Weeks",
  },
  {
    area: "Capitals and ligatures checked",
    issue:
      "The PDF's text layer loses some capitals and doubles 'fi'/'fl'. Capitals were taken from each letter's printed width (the two text extractions disagree in places, for example 'gedeelde lees' where the page prints 'Gedeelde lees'); letters whose capital and small forms are the same width were taken from the text layer and checked against the page images. Please check capitals against the PDF.",
    where: "All sheets",
  },
  {
    area: "CAPS and ATP not compared",
    issue:
      "These terms come from the 2011 book while the neighbouring terms of the same subject (where they exist) come from the 2021 revised ATPs, which were adjusted for catch-up after COVID-19. The two may place or pace content differently; they have not been compared. A teacher should check that this term follows on sensibly from the terms around it.",
    where: "Whole plan",
  },
  {
    area: "Home Language or First Additional Language",
    issue:
      "Home Language and First Additional Language are loaded as separate subjects. A learner takes one Home Language and one First Additional Language, so the parent chooses each child's Home Language and the child sees only those two language subjects.",
    where: "Whole plan",
    decision: "Decided by the founder (open question 31): parents choose.",
  },
  {
    area: "Printed lead-in",
    issue:
      "Under 'Die ontwikkeling van begrippe, woordeskat en taalstrukture' the book prints the lead-in 'Deur aan die bostaande aktiwiteite deel te neem, word …'; its two bullets complete that sentence and begin with a small letter. The lead-in is in each objective's transcriber note.",
    where: "Term 4, page 46",
  },
  {
    area: "Afrikaans not yet reviewed",
    issue:
      "The Afrikaans is copied as printed and has not been checked by a first-language Afrikaans Foundation Phase teacher.",
    where: "Whole plan",
  },
];
