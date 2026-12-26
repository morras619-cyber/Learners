/**
 * Word-for-word transcription of Afrikaans Huistaal, Grade 3, Terms 1-4, from the KABV book:
 * Kurrikulum- en assesseringsbeleidsverklaring (KABV): Afrikaans Huistaal: Grondslagfase: Graad R-3 (2011), docs/sources/KABV_GF_Afrikaans_Huistaal_GrR-3_2011.pdf,
 * PDF pages 107-131 (printed 102-126).
 *
 * No Grade 3 Afrikaans Huistaal teaching plan is on the DBE website: the file named for it contains the Grade 2 plan (checked again by the founder on 11 December 2026).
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
    "Kurrikulum- en assesseringsbeleidsverklaring (KABV): Afrikaans Huistaal: Grondslagfase: Graad R-3",
  documentVersion: "KABV 2011",
  documentYear: 2011,
  documentFile: "docs/sources/KABV_GF_Afrikaans_Huistaal_GrR-3_2011.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/CurriculumAssessmentPolicyStatements(CAPS)/CAPSFoundation.aspx",
  subject: "Afrikaans Huistaal",
  subjectCode: "AFRHL",
  grade: 3,
};

const WEEKS = "Not given in CAPS";

export const TOPICS: TopicRow[] = [
  {
    code: "AFRHL-G3-T1-01",
    term: 1,
    weeks: WEEKS,
    hours:
      "LUISTER EN PRAAT (MONDELING): Minimum tyd: 45 minute per week; Maksimum tyd: 1 uur per week",
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "107",
    note: "LUISTER EN PRAAT (MONDELING)",
    objectives: [
      {
        concept: "Daagliks / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Praat oor persoonlike ervaringe. Byvoorbeeld, vertel nuus en gee uitdrukking aan gevoelens en lug eie mening.",
        atpPage: 107,
      },
      {
        concept: "Daagliks / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Luister sonder om die spreker te onderbreek, toon respek vir die spreker en neem beurte om te praat.",
        atpPage: 107,
      },
      {
        concept: "Daagliks / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Gebruik gepaste taal tydens gesprekke met vriende en volwassenes, en herken die manier waarop klasmaats sleng / informele taal gebruik. Byvoorbeeld, vertel ouers hoe die bal die venster gebreek het.",
        atpPage: 107,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 5",
        text: "Luister na 'n ingewikkelde reeks instruksies (ten minste 4) en reageer gepas.",
        atpPage: 107,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 5",
        text: "Luister na stories, identifiseer die hoofgedagte en besonderhede en beantwoord hoër-orde-denkvrae. Byvoorbeeld: “Dink jy hierdie is die beste titel vir die storie? Hoekom?”",
        atpPage: 107,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 5",
        text: "Stel vrae om duidelikheid te verkry en lewer kommentaar op dit wat gehoor is. Byvoorbeeld: “Het dit regtig gebeur? Wat het jy toe gedoen?”",
        atpPage: 107,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 5",
        text: "Druk gevoelens uit oor ‘n teks en verskaf redes. Byvoorbeeld: “Ek dink die skrywer kon die storie ‘n gelukkiger einde gegee het. Die dolfyn het so hard probeer om te ontsnap.”",
        atpPage: 107,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 6 - 10",
        text: "Neem deel aan besprekings, stel vrae en toon sensitiwiteit vir ander se gevoelens.",
        atpPage: 107,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 6 - 10",
        text: "Beantwoord vrae en verskaf redes vir die antwoord. Byvoorbeeld: “Ja. Ek dink die titel vertel die leser waaroor die storie gaan.”",
        atpPage: 107,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T1-02",
    term: 1,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 4 uur 30 minute per week; Maksimum tyd: 5 uur per week",
    kind: "topic",
    title: "KLANKE",
    atpPages: "108",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Identifiseer die letter-klank-verhouding van alle enkelklanke.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Hersien dubbelklanke: aa, ee, oo, uu.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Hersien klanke wat uit twee vokale bestaan: ie, oe ou, ui, eu, ei.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Hersien tweeklanke wat uit drie letters bestaan: ooi, aai, oei, eeu.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik beginklanke van woorde: spr- in sproet, skr- in skroef, str- in straat.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Gebruik die -t en -d slotklank korrek soos brood, geld, ruit, maat.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Verdeel woorde in lettergrepe, soos blaar - bla-re; katte - kat-te; hande - han-de.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Skryf die dae van die week en maande van die jaar korrek.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik rymwoorde soos blaas, raas en haas.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Vorm woorde met aangeleerde klankkennis.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Spel woorde korrek deur klankkennis te gebruik.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Sorteer letters en woorde in alfabetiese volgorde.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Leer tien woorde 'n week uit die klanklesse en sigwoorde.",
        atpPage: 108,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Skryf drie kort sinne wat deur die onderwyser gedikteer word.",
        atpPage: 108,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T1-03",
    term: 1,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 4 uur 30 minute per week; Maksimum tyd: 5 uur per week",
    kind: "topic",
    title: "LEES",
    atpPages: "109",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Gedeelde lees",
        text: "Gebruik visuele leidrade om oor ‘n grafiese teks te praat. Byvoorbeeld, kyk na ‘n foto en bespreek waaroor dit gaan, waar dit afgeneem is, ens.",
        atpPage: 109,
      },
      {
        concept: "Gedeelde lees",
        text: "Lees vergrote teks soos gedigte, Grootboeke, plakkate en elektroniese teks in klasverband saam met die onderwyser (gedeelde lees).",
        atpPage: 109,
      },
      {
        concept: "Gedeelde lees",
        text: "Lees 'n boek in klasverband saam met die onderwyser (gedeelde lees) en beskryf die hoofgedagte en hoofkarakters.",
        atpPage: 109,
      },
      { concept: "Gedeelde lees", text: "Lees instruksies in die klaskamer.", atpPage: 109 },
      {
        concept: "Gedeelde lees",
        text: "Lees verskillende gedigte oor ‘n onderwerp en bespreek dit (beide formaat en betekenis).",
        atpPage: 109,
      },
      {
        concept: "Gedeelde lees",
        text: "Beantwoord hoër-orde-denkvrae, wat op die teks gegrond is, voor, gedurende en nadat die teks gelees is. Byvoorbeeld: “Wat dink jy gaan volgende gebeur? Hoekom sê jy so?”",
        atpPage: 109,
      },
      {
        concept: "Gedeelde lees",
        text: "Herken die gebruik van aanhalingstekens in skriftelike stories.",
        atpPage: 109,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Lees stil en hardop in leesgroepe saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde teks / storie wat op die groep se leesvlak is.",
        atpPage: 109,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede tydens beide stillees en hardoplees.",
        atpPage: 109,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Pas selfkorrigeringstrategieë toe tydens lees: herlees, pouseer, en oefen 'n woord voordat dit hardop gesê word.",
        atpPage: 109,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Monitor tydens lees eie woordherkennings- en begripsvaardighede.",
        atpPage: 109,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Toon begrip vir leestekens soos punte, vraagtekens, uitroeptekens en aanhalingstekens tydens hardoplees.",
        atpPage: 109,
      },
      {
        concept: "Lees in pare / Selfstandige lees (drie maal per week)",
        text: "Lees tekste op hul eie: prenteboeke en eenvoudige storieboeke.",
        atpPage: 109,
      },
      {
        concept: "Lees in pare / Selfstandige lees (drie maal per week)",
        text: "Speel leesspeletjies en voltooi blokkiesraaisels om lees- en woordeskatvaardighede in te skerp (bv. “Snap”, geheuespeletjies).",
        atpPage: 109,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T1-04",
    term: 1,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: 1 uur 45 minute per week; Maksimum tyd: 2 uur per week",
    kind: "topic",
    title: "SKRYF",
    atpPages: "111",
    note: "SKRYF",
    objectives: [
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Teken prente en skryf sinne om begrip van 'n storie te toon.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Skryf instruksies, byvoorbeeld, aan 'n vriend.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gee idees, woorde en sinne vir ‘n klasstorie (gedeelde skryf).",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gebruik prente om ‘n onderwerp vir skriftelike werk te kies.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Beplan die skryfproses saam met ‘n maat.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Stel vrae om die skryftaak te definieer.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Skryf ten minste een paragraaf van agt sinne soos eie nuus, kreatiewe storie, beskrywing van ‘n gebeurlikheid / eksperiment.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Skryf en illustreer ses tot agt sinne oor ‘n onderwerp om ‘n bydrae te maak tot die klasbiblioteek.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Skryf woorde om ‘n sin te vorm en gebruik hoofletters, punte, vraagtekens, kommas, uitroeptekens en aanhalingstekens.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gebruik woordboutegnieke, klankkennis en spelreëls om onbekende woorde te skryf.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gebruik die teenwoordige, verlede en toekomende tyd korrek.",
        atpPage: 111,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Skep eie woordbank en persoonlike woordeboek deur die eerste letter van die woord te gebruik soos appel, boek, dam, ens.",
        atpPage: 111,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T1-05",
    term: 1,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: 1 uur 45 minute per week; Maksimum tyd: 2 uur per week",
    kind: "topic",
    title: "HANDSKRIF",
    atpPages: "111",
    note: "SKRYF",
    objectives: [
      {
        concept: "Handskrif",
        text: "Vorm alle kleinletters en hoofletters en skryf woorde in die geselekteerde lopende skrif / skrif met verbindings.",
        atpPage: 111,
      },
      {
        concept: "Handskrif",
        text: "Hanteer skryfgereedskap doeltreffend: potlood, uitveër, liniaal.",
        atpPage: 111,
      },
      {
        concept: "Handskrif",
        text: "Skryf eenvoudige woorde in lopende skrif / skrif met verbindings.",
        atpPage: 111,
      },
      { concept: "Handskrif", text: "Spasieer woorde korrek in lyne.", atpPage: 111 },
      {
        concept: "Handskrif",
        text: "Skryf 'n sin leesbaar en korrek in beide drukskrif en lopende skrif / skrif met verbindings.",
        atpPage: 111,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T2-01",
    term: 2,
    weeks: WEEKS,
    hours:
      "LUISTER EN PRAAT (MONDELING): Minimum tyd: 45 minute per week; Maksimum tyd: 1 uur per week",
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "113",
    note: "LUISTER EN PRAAT (MONDELING)",
    objectives: [
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Luister na en reageer op aankondigings oor die interkom of radio.",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Praat oor persoonlike ervaringe soos om nuus te vertel, uitdrukking aan gevoelens te gee en eie mening te lug.",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Luister na stories, gedigte en liedjies en lug 'n mening daaroor met redes.",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Voorspel die verloop van die storie met ondersteuning. Byvoorbeeld: “Kyk na die titel en die boekomslag. Wat dink jy gaan gebeur?”",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Herken en identifiseer die verwantskap tussen oorsaak en gevolg in stories, liedjies en gedigte en gebruik voegwoorde soos “want”. Byvoorbeeld: “Die muis hardloop weg want ...”",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Gebruik taal om ondersoek in te stel en alternatiewe voor te stel. Byvoorbeeld: “Ek dink dit kan …” , “As … dan …”",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Stel vrae om duidelikheid oor 'n aktiwiteit te kry, beplanning te doen en inligting te verkry.",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Analiseer, vergelyk en kontrasteer inligting soos die eetgewoontes van 'n kind en 'n apie.",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Verstaan en gebruik toepaslike taal van verskillende vakke, soos Lewensvaardighede.",
        atpPage: 113,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Stel oplossings voor vir 'n probleem, veral woordprobleme tydens Wiskunde.",
        atpPage: 113,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 – 3",
        text: "Luister na 'n ingewikkelde reeks instruksies (ten minste 5) en reageer gepas.",
        atpPage: 113,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 – 3",
        text: "Doen 'n mondelinge aanbieding, byvoorbeeld, “wys en vertel” – beskryf en vergelyk 'n voorwerp.",
        atpPage: 113,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 4 – 6",
        text: "Luister aandagtig na stories oor die radio, of wat deur die onderwyser voorgelees word.",
        atpPage: 113,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 4 – 6",
        text: "Vertel 'n kort storie met 'n eenvoudige storielyn en verskillende karakters.",
        atpPage: 113,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 7 – 10",
        text: "Neem deel aan groeps- en klasbesprekings, stel onderwerpe en idees voor vir besprekings.",
        atpPage: 113,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 7 – 10",
        text: "Praat oor bekende nuus / nuusgebeure, lug 'n mening en druk gevoelens uit.",
        atpPage: 113,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 7 – 10",
        text: "Verstaan, reageer op en stel eie raaisels en grappe op.",
        atpPage: 113,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T2-02",
    term: 2,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 4 uur 30 minute per week; Maksimum tyd: 5 uur per week",
    kind: "topic",
    title: "KLANKE",
    atpPages: "115",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Hersien klanke wat reeds onderrig is.",
        atpPage: 115,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken woorde wat op -er eindig soos agter; -el soos ketel aan die einde van 'n woord.",
        atpPage: 115,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken woorde wat op -lm eindig soos warm, skelm.",
        atpPage: 115,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken woorde wat op -ng, en -nk eindig soos sing, drink.",
        atpPage: 115,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken woorde wat op -like en -ige eindig soos heerlike, besige.",
        atpPage: 115,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Verdeel woorde in lettergrepe, soos blaar - bla-re; katte - kat-te; hande - han-de.",
        atpPage: 115,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Doen woordbou-aktiwiteite deur die klanke te gebruik wat onderrig is.",
        atpPage: 115,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Spel woorde korrek deur klankkennis te gebruik in informele toetse, diktee en in alle skriftelike werk.",
        atpPage: 115,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T2-03",
    term: 2,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 4 uur 30 minute per week; Maksimum tyd: 5 uur per week",
    kind: "topic",
    title: "LEES",
    atpPages: "115-116",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Gedeelde lees",
        text: "Lees vergrote teks soos gedigte, Grootboeke, plakkate en elektroniese teks in klasverband saam met die onderwyser (gedeelde lees).",
        atpPage: 115,
      },
      {
        concept: "Gedeelde lees",
        text: "Gebruik visuele leidrade om oor die doel van advertensies te praat en om die gehoor / teikengroep vir wie dit bedoel is, te bepaal.",
        atpPage: 115,
      },
      {
        concept: "Gedeelde lees",
        text: "Lees 'n boek in klasverband saam met die onderwyser (gedeelde lees) en beskryf die volgorde van gebeure, agtergrond en die verwantskap tussen oorsaak en gevolg.",
        atpPage: 115,
      },
      {
        concept: "Gedeelde lees",
        text: "Gebruik inligting van grafiese tekste. Byvoorbeeld, loop om die skool deur die aanwysings op 'n kaart te volg.",
        atpPage: 115,
      },
      {
        concept: "Gedeelde lees",
        text: "Vind en gebruik inligtingsbronne soos gemeenskapslede, biblioteekboeke.",
        atpPage: 115,
      },
      {
        concept: "Gedeelde lees",
        text: "Gebruik die inhoudsopgawe, indeks en bladsynommers om inligting te vind.",
        atpPage: 115,
      },
      {
        concept: "Gedeelde lees",
        text: "Gebruik sleutelwoorde en opskrifte om inligting uit niefiksie tekste te kry.",
        atpPage: 115,
      },
      {
        concept: "Gedeelde lees",
        text: "Beantwoord ‘n verskeidenheid hoër-orde-denkvrae wat op die teks gegrond is. Byvoorbeeld: “Hoe sou jy die leeu se gedrag beskryf?”",
        atpPage: 115,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Lees stil en hardop uit ‘n eie boek tydens groepbegeleide lees saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde storie volgens die groep se leesvlak.",
        atpPage: 115,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede tydens die lees van onbekende woorde.",
        atpPage: 115,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Pas selfkorrigeringstrategieë toe wanneer hy of sy lees: herlees, pouseer, en oefen 'n woord voordat dit hardop gesê word.",
        atpPage: 115,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Leerders monitor hulself tydens lees in terme van woordherkenning en begripsvaardighede.",
        atpPage: 115,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Gebruik diagramme en prente uit die teks om begrip te bevorder.",
        atpPage: 115,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Lees met toenemende vlotheid en uitdrukking.",
        atpPage: 115,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees hardop voor vir 'n maat.",
        atpPage: 116,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees eie en ander se skriftelike werk.",
        atpPage: 116,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees self boeke wat tydens gedeelde lees gelees is, eenvoudige prenteboeke en ander boeke in die leeshoekie. Lees enige ander teks soos leesboeke wat die vorige jaar of aan die begin van die jaar gelees is en wat volgens leerders se leesvlak is.",
        atpPage: 116,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T2-04",
    term: 2,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: 1 uur 45 minute per week; Maksimum tyd: 2 uur per week",
    kind: "topic",
    title: "SKRYF",
    atpPages: "118",
    note: "SKRYF",
    objectives: [
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Neem deel aan 'n bespreking om ’n onderwerp te kies om oor te skryf.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Skryf ten minste twee paragrawe (tien of meer sinne) oor persoonlike ervarings, soos daaglikse nuus of skoolgebeure.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Hou ‘n dagboek van een week waarin die weer en ander inligting vervat is.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Skryf ‘n eenvoudige boekresensie.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Skryf en illustreer sinne oor ‘n onderwerp om ‘n bydrae te maak tot die leeshoekie.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Gebruik korrekte taal sodat ander die skriftelike werk kan lees en verstaan.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Gebruik leestekens korrek: hoofletters, punte, vraagtekens, kommas, uitroeptekens en aanhalingstekens.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Identifiseer en gebruik selfstandige naamwoorde, byvoeglike naamwoorde, werkwoorde en bywoorde korrek.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Gebruik klankkennis en spelreëls om onbekende woorde te skryf.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Gebruik teenwoordige en verlede tyd korrek, byvoorbeeld: Hy lees sy boek. Hulle het gister gesing.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Lees en redigeer eie skryfstukke deur spelling, leestekens, ens., te korrigeer.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Lees eie en ander se skryfstukke voor aan ‘n maat of groep.",
        atpPage: 118,
      },
      {
        concept: "Gedeelde , Groep en Selfstandige skryf",
        text: "Skep eie woordbank en persoonlike woordeboek deur die eerste letter van die woord te gebruik soos eend, fles, groot, ens.",
        atpPage: 118,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T2-05",
    term: 2,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: 1 uur 45 minute per week; Maksimum tyd: 2 uur per week",
    kind: "topic",
    title: "HANDSKRIF",
    atpPages: "118",
    note: "SKRYF",
    objectives: [
      {
        concept: "Handskrif",
        text: "Hanteer skryfgereedskap doeltreffend: potlood, uitveër, liniaal.",
        atpPage: 118,
      },
      {
        concept: "Handskrif",
        text: "Transkribeer woorde en sinne korrek in die lopende skrif / skrif met verbindings.",
        atpPage: 118,
      },
      {
        concept: "Handskrif",
        text: "Vorm kleinletters en hoofletters korrek en sonder huiwering in lopende skrif / skrif met verbindings.",
        atpPage: 118,
      },
      { concept: "Handskrif", text: "Vorm letters in alle skriftelike werk korrek.", atpPage: 118 },
      {
        concept: "Handskrif",
        text: "Skryf woorde korrek na vanaf 'n verskeidenheid bronne, dit wil sê, skryfbord, werkkaarte, handskrifkaarte, ens., met toenemende spoed in lopende skrif / skrif met verbindings.",
        atpPage: 118,
      },
      {
        concept: "Handskrif",
        text: "Gebruik lopende skrif / skrif met verbindings in alle skriftelike werk, dit wil sê, datum, eie naam en eie skriftelike werk.",
        atpPage: 118,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T3-01",
    term: 3,
    weeks: WEEKS,
    hours:
      "LUISTER EN PRAAT (MONDELING): Minimum tyd: 45 minute per week; Maksimum tyd: 1 uur per week",
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "120",
    note: "LUISTER EN PRAAT (MONDELING)",
    objectives: [
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Doen 'n mondelinge aanbieding: vertel nuus of praat oor 'n ervaring in logiese volgorde.",
        atpPage: 120,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Gebruik toenemend interessante woorde en beskrywings in mondelinge taal.",
        atpPage: 120,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Stel oplossings vir probleme voor, veral woordprobleme in Wiskunde.",
        atpPage: 120,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 3",
        text: "Voer onderhoude met mense volgens 'n bepaalde doel, soos om meer uit te vind oor die persoon se werk.",
        atpPage: 120,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 3",
        text: "Luister na ‘n storie en identifiseer die verwantskap tussen oorsaak en gevolg in die storie.",
        atpPage: 120,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 4 - 6",
        text: "Neem deel aan besprekings en gee sinvolle terugvoering.",
        atpPage: 120,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 4 - 6",
        text: "Gee die logiese volgorde van gebeure.",
        atpPage: 120,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 7 - 10",
        text: "Luister vir besonderhede in stories en ander mondelinge tekste en beantwoord oopeindevrae. Byvoorbeeld: “Wat gaan jy doen as jy groot is?”",
        atpPage: 120,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 7 - 10",
        text: "Vertel ‘n storie met ‘n begin, middel en einde.",
        atpPage: 120,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T3-02",
    term: 3,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 4 uur 30 minute per week; Maksimum tyd: 5 uur per week",
    kind: "topic",
    title: "KLANKE",
    atpPages: "121",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken alle klankkombinasies wat alreeds aangeleer is.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik meervoude by woorde wat uit lang vokale bestaan soos boom - bome.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik meervoude van eenlettergrepige woorde wat verdubbeling van die slotmedeklinker neem soos potte, koppe, visse.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik verkleinwoorde van eenlettergrepige woorde wat op -ng eindig en -etjie as verkleiningsvorm kry soos dingetjie.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik verkleinwoorde van meerlettergrepige woorde wat op -ng eindig soos garinkie.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik verkleiningsvorme met -ie, -tjie, -pie, -jie soos muisie, deurtjie, soompie, matjie.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken verkleinwoorde waarin die slotkonsonant verdubbel soos bussie, kassie, takkie.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Verdeel woorde in lettergrepe soos blaar - bla-re; katte - kat-te; hande - han-de.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Doen woordbou-aktiwiteite deur die klanke te gebruik wat onderrig is.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Gebruik klanke en lettername om woorde korrek te spel en gebruik klankkennis en spelreëls by die skryf van informele toetse, diktee en alle skriftelike werk.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Gebruik klankkennis om woorde korrek te spel.",
        atpPage: 121,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Spel woorde korrek deur klankkennis te gebruik in informele toetse, diktee en in alle skriftelike woorde.",
        atpPage: 121,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T3-03",
    term: 3,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 4 uur 30 minute per week; Maksimum tyd: 5 uur per week",
    kind: "topic",
    title: "LEES",
    atpPages: "121-122",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Gedeelde lees",
        text: "Lees vergrote teks soos gedigte, Grootboeke, plakkate en elektroniese teks in klasverband saam met die onderwyser (gedeelde lees).",
        atpPage: 121,
      },
      {
        concept: "Gedeelde lees",
        text: "Lees 'n verskeidenheid gedigte oor 'n onderwerp en bespreek die gedig (vorm, betekenis en woordkeuse).",
        atpPage: 121,
      },
      {
        concept: "Gedeelde lees",
        text: "Interpreteer inligting van grafiese tekste soos advertensies, illustrasies, plakkate, grafieke, kaarte.",
        atpPage: 121,
      },
      {
        concept: "Gedeelde lees",
        text: "Lees 'n boek in klasverband saam met die onderwyser (gedeelde lees) en bespreek die hoofgedagte, karakters en storielyn.",
        atpPage: 121,
      },
      {
        concept: "Gedeelde lees",
        text: "Sê of hy of sy van die storie hou en kan die antwoord regverdig. Byvoorbeeld: “Ek het van die storie gehou omdat ...”",
        atpPage: 121,
      },
      {
        concept: "Gedeelde lees",
        text: "Beantwoord 'n verskeidenheid hoër-orde-denkvrae wat gegrond is op die leesstuk. Byvoorbeeld: “Moes die kind se ouma haar vertel het dat ...?”",
        atpPage: 121,
      },
      {
        concept: "Gedeelde lees",
        text: "Gebruik ‘n woordeboek vir nuwe woordeskat en woordbetekenisse.",
        atpPage: 121,
      },
      {
        concept: "Groepbegeleide Lees",
        text: "Lees stil en hardop uit 'n eie boek tydens groepbegeleide lees saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde storie volgens die groep se leesvlak.",
        atpPage: 122,
      },
      {
        concept: "Groepbegeleide Lees",
        text: "Lees verskillende genres, soos toneelstukkies.",
        atpPage: 122,
      },
      {
        concept: "Groepbegeleide Lees",
        text: "Pas selfkorrigeringstrategieë toe wanneer hy of sy lees: herlees, aanlees, pouseer.",
        atpPage: 122,
      },
      {
        concept: "Groepbegeleide Lees",
        text: "Lees met toenemende vlotheid, uitdrukking en korrekte uitspraak.",
        atpPage: 122,
      },
      {
        concept: "Groepbegeleide Lees",
        text: "Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede om onbekende woorde te lees.",
        atpPage: 122,
      },
      {
        concept: "Groepbegeleide Lees",
        text: "Leerders monitor hulself in terme van woordherkenning en begripsvaardighede tydens lees.",
        atpPage: 122,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees hardop vir 'n maat.",
        atpPage: 122,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees eie en ander se skriftelike werk.",
        atpPage: 122,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees self boeke wat tydens gedeelde lees gelees is, storieboeke en ander tekste wat volgens die leerder se leesvlak in die leeshoekie gekies word. Lees enige ander teks, soos leesboeke, wat die vorige jaar of aan die begin van die jaar gelees is, volgens die leerder se leesvlak.",
        atpPage: 122,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Vind inligting onafhanklik of in pare uit gepaste niefiksie tekste.",
        atpPage: 122,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T3-04",
    term: 3,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: 1 uur 45 minute per week; Maksimum tyd: 2 uur per week",
    kind: "topic",
    title: "SKRYF",
    atpPages: "124",
    note: "SKRYF",
    objectives: [
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Skryf persoonlike tekste in verskillende vorme: 'n dagboekinskrywing, 'n brief aan 'n familielid, 'n beskrywing.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Beplan, skryf, redigeer en bied eie storie van ten minste twee paragrawe aan (tien of meer sinne) en voorsien die skryfstuk van ‘n opskrif.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Skryf en illustreer sinne oor ‘n onderwerp om ‘n bydrae te maak tot ‘n boek in die klaskamerbiblioteek.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Som op en hou verslag van inligting deur middel van kopkaarte, tabelle, kennisgewings, diagramme of kaarte.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gebruik verskillende sinstrukture soos stelsinne, vraagsinne, bevelsinne.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gebruik leestekens korrek: hoofletters, punte, vraagtekens, kommas, uitroeptekens en aanhalingstekens.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Identifiseer en gebruik selfstandige naamwoorde, voornaamwoorde, byvoeglike naamwoorde, werkwoorde, bywoorde en voorsetsels korrek.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Voeg sinne saam deur voegwoorde te gebruik, soos en, maar, want.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gebruik ‘n verskeidenheid woordeskat om skriftelike werk interessanter te maak.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gebruik klankkennis en spelreëls om onbekende woorde te skryf.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Lees eie skryfstukke aan die klas voor.",
        atpPage: 124,
      },
      {
        concept: "Gedeelde, Groep en Selfstandige skryf",
        text: "Gebruik ‘n woordeboek vir nuwe woordeskat en woordbetekenisse.",
        atpPage: 124,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T3-05",
    term: 3,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: 1 uur 45 minute per week; Maksimum tyd: 2 uur per week",
    kind: "topic",
    title: "HANDSKRIF",
    atpPages: "124",
    note: "SKRYF",
    objectives: [
      {
        concept: "Handskrif",
        text: "Skryf skriftelike teks korrek van die skryfbord, handboeke, werkkaarte, ens., af en skenk aandag aan die korrekte lettervorming en spasiëring in lopende skrif / skrif met verbindings.",
        atpPage: 124,
      },
      { concept: "Handskrif", text: "Skryf met toenemende spoed.", atpPage: 124 },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T4-01",
    term: 4,
    weeks: WEEKS,
    hours:
      "LUISTER EN PRAAT (MONDELING): Minimum tyd: 45 minute per week; Maksimum tyd: 1 uur per week",
    kind: "topic",
    title: "LUISTER EN PRAAT (MONDELING)",
    atpPages: "126",
    note: "LUISTER EN PRAAT (MONDELING)",
    objectives: [
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Gebruik terminologie soos onderwerp, werkwoord, voorwerp, vraag, stelling, bevel, sinoniem, antoniem (teenoorgesteldes), uitroepteken, tydens teksbesprekings.",
        atpPage: 126,
      },
      {
        concept: "Daaglikse / Weeklikse aktiwiteite in alle komponente van Taal en ander vakke",
        text: "Verstaan en gebruik gepaste taal van verskillende vakke.",
        atpPage: 126,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 5",
        text: "Neem aan 'n gesprek deel as 'n sosiale vaardigheid en respekteer die manier waarop ander praat.",
        atpPage: 126,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 5",
        text: "Gebruik verbeeldingryke taal: vertel grappe en raaisels en gebruik toepaslike stemvolume en intonasie.",
        atpPage: 126,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 5",
        text: "Luister vir besonderhede in stories en beantwoord oopeindevrae. Byvoorbeeld: “Dink jy dit is nodig om skool toe te kom?”",
        atpPage: 126,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 1 - 5",
        text: "Vertel ‘n storie deur gebruik te maak van beskrywende taal, handgebare en gesigsuitdrukkings.",
        atpPage: 126,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 6 - 10",
        text: "Luister na 'n storie en identifiseer die verwantskap tussen oorsaak en gevolg in die storie in reaksie op vrae soos: “Wat sou gebeur het as die sleutel nie gevind was nie?”",
        atpPage: 126,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 6 - 10",
        text: "Beplan en doen ‘n mondelinge aanbieding: vertel persoonlike nuus, beskryf ‘n ervaring, vertel ‘n gebeurtenis oor, ens., en gebruik ‘n visuele hulpmiddel.",
        atpPage: 126,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 6 - 10",
        text: "Druk gevoelens uit en lug ‘n mening oor ‘n teks en verskaf redes. Byvoorbeeld: “Hierdie boek is vervelig want dit het geen prente nie en die woorde is moeilik!”",
        atpPage: 126,
      },
      {
        concept:
          "Tweeweeklikse aktiwiteite wat gefokus is op luister- en praataktiwiteite – Week 6 - 10",
        text: "Bespreek oplossings vir ‘n probleem en gebruik hoër-orde-denkvaardighede. Byvoorbeeld: “As Pappa jou nie vanmiddag kan kom haal nie, kan jy ...”",
        atpPage: 126,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T4-02",
    term: 4,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 4 uur 30 minute per week; Maksimum tyd: 5 uur per week",
    kind: "topic",
    title: "KLANKE",
    atpPages: "127",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik klanke en spelreëls om woorde korrek te spel.",
        atpPage: 127,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Verdeel woorde in oop en geslote lettergrepe.",
        atpPage: 127,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik eenvoudige deeltekenwoorde, byvoorbeeld, seël, hoë (ook die woorde wat nie 'n deelteken kry nie soos: dae, vlae).",
        atpPage: 127,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken en gebruik eenvoudige kappiewoorde, byvoorbeeld, sê, pêrel (ook die woorde wat nie 'n kappie of deelteken kry nie soos ster, werf).",
        atpPage: 127,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Herken dat dieselfde klank op verskillende maniere gespel kan word, soos hart / hard; lei / ly.",
        atpPage: 127,
      },
      {
        concept: "Klankaktiwiteite van 15 minute elk, drie maal per week",
        text: "Spel woorde korrek deur klankkennis te gebruik in informele toetse, diktee en in alle skriftelike woorde.",
        atpPage: 127,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T4-03",
    term: 4,
    weeks: WEEKS,
    hours: "LEES EN KLANKE: Minimum tyd: 4 uur 30 minute per week; Maksimum tyd: 5 uur per week",
    kind: "topic",
    title: "LEES",
    atpPages: "127",
    note: "LEES EN KLANKE",
    objectives: [
      {
        concept: "Gedeelde lees",
        text: "Lees vergrote teks soos fiksie- en niefiksie Grootboeke, koerantartikels, dialoë en elektroniese teks in klasverband saam met die onderwyser (gedeelde lees).",
        atpPage: 127,
      },
      {
        concept: "Gedeelde lees",
        text: "Lees 'n skriftelike teks in klasverband saam met die onderwyser en beskryf die karakters, storielyn en waardes in die teks.",
        atpPage: 127,
      },
      {
        concept: "Gedeelde lees",
        text: "Sê of hy of sy van die storie hou en kan die antwoord regverdig.",
        atpPage: 127,
      },
      {
        concept: "Gedeelde lees",
        text: "Gebruik visuele leidrade om 'n grafiese teks te lees en te analiseer vir houdings en aannames. Byvoorbeeld: “Op wie is die advertensie gerig? Hoekom sê jy so?”",
        atpPage: 127,
      },
      {
        concept: "Gedeelde lees",
        text: "Beantwoord 'n verskeidenheid hoër-orde-denkvrae wat gegrond is op die leesstuk. Byvoorbeeld: “Wat sou gebeur het as die winkeleienaar die winkel se deur oopgelaat het toe hy huis toe gegaan het?”",
        atpPage: 127,
      },
      {
        concept: "Gedeelde lees",
        text: "Gebruik ‘n woordeboek vir nuwe woordeskat en woordbetekenisse.",
        atpPage: 127,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Lees stil en hardop uit 'n eie boek tydens groepbegeleide lees saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde storie wat op die groep se leesvlak is.",
        atpPage: 127,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Lees met toenemende vlotheid, spoed en uitdrukking (lees met gevoel).",
        atpPage: 127,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede en begripsvaardighede om betekenis te skep.",
        atpPage: 127,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Leerders monitor hulself in terme van woordherkenning en begripsvaardighede tydens lees.",
        atpPage: 127,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Pas selfkorrigeringstrategieë toe wanneer hy of sy lees: herlees, pouseer, en oefen 'n woord voordat dit hardop gesê word.",
        atpPage: 127,
      },
      {
        concept: "Groepbegeleide lees",
        text: "Speel woordspeletjies om lees- en woordeskatvaardighede in te oefen.",
        atpPage: 127,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees eie en ander se skriftelike werk.",
        atpPage: 127,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees hardop vir 'n maat.",
        atpPage: 127,
      },
      {
        concept: "Lees in pare / Selfstandige lees",
        text: "Lees selfstandig op ‘n meer komplekse vlak vir genot en inligting uit ‘n verskeidenheid beskikbare tekste, soos tydskrifte, strokiesprente, fiksie en niefiksie, boeke uit verskillende kulture, asook boeke wat tydens gedeelde lees gebruik is.",
        atpPage: 127,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T4-04",
    term: 4,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: 1 uur 45 minute per week; Maksimum tyd: 2 uur per week",
    kind: "topic",
    title: "SKRYF",
    atpPages: "129",
    note: "SKRYF",
    objectives: [
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Gebruik pre-skryfstrategieë om inligting in te samel en skryfstukke te beplan: praat met 'n maat, teken 'n kopkaart, beplan 'n raamwerk vir skryf.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Skryf 'n verskeidenheid kort tekste vir verskillende doeleindes, soos vertellings, dialoë,",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Skryf oor 'n persoonlike ervaring in verskillende vorme, soos 'n kort nuusberig.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Beplan, skryf, redigeer en bied eie storie van ten minste twee paragrawe aan (ten minste 12 sinne).",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Skryf informatiewe tekste soos resepte, eksperimente.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Gee inligting in die korrekte volgorde weer en gee dit ‘n opskrif (titel).",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Gebruik leestekens korrek: hoofletters, punte, vraagtekens, kommas, uitroeptekens, aanhalingstekens.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Gebruik voegwoorde om saamgestelde sinne te vorm.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Gebruik woordboutegnieke, klankkennis en spelreëls om moeilike woorde te skryf.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Skep ‘n woordbank en persoonlike woordeboek.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Gebruik ‘n woordeboek om nuwe woordeskat te vind en spelling na te gaan.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Bespreek eie en ander se skryfstukke om terugvoering te gee en te ontvang.",
        atpPage: 129,
      },
      {
        concept: "Gedeelde, Groep- en Selfstandige skryf",
        text: "Skep eie boeke om ‘n bydrae tot die klaskamerbiblioteek te maak.",
        atpPage: 129,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "AFRHL-G3-T4-05",
    term: 4,
    weeks: WEEKS,
    hours: "SKRYF: Minimum tyd: 1 uur 45 minute per week; Maksimum tyd: 2 uur per week",
    kind: "topic",
    title: "HANDSKRIF",
    atpPages: "129",
    note: "SKRYF",
    objectives: [
      {
        concept: "Handskrif",
        text: "Skryf skriftelike teks korrek van die skryfbord, handboeke, werkkaarte, ens., af en skenk aandag aan die korrekte lettervorming en spasiëring in lopende skrif / skrif met verbindings.",
        atpPage: 129,
      },
      {
        concept: "Handskrif",
        text: "Gebruik lopende skrif / skrif met verbindings in alle skriftelike werk.",
        atpPage: 129,
      },
      { concept: "Handskrif", text: "Eksperimenteer met pen vir skrifdoeleindes.", atpPage: 129 },
      {
        concept: "Handskrif",
        text: "Skryf netjies, leesbaar en met selfvertroue in lopende skrif / skrif met verbindings.",
        atpPage: 129,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Assessment: LUISTER EN PRAAT (MONDELING)",
    weeks: "Whole term",
    atpPage: 107,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite:\nLuister en praat (mondeling en / of prakties)\n• Luister sonder om die spreker te onderbreek, toon respek vir die spreker en neem beurte om te praat.\n• Druk gevoelens uit oor 'n teks en verskaf rede. Byvoorbeeld: “Ek dink die skrywer kon die storie 'n gelukkiger einde gegee het. Die dolfyn het so hard probeer om te ontsnap.”\n• Neem deel aan besprekings, stel vrae en toon sensitiwiteit vir ander se gevoelens.\nFormele assesseringsaktiwiteit 1\nLuister en praat (mondeling en / of prakties)\n• Praat oor persoonlike ervaringe. Byvoorbeeld, vertel nuus en gee uitdrukking aan gevoelens en lug eie mening.\n• Luister na ‘n ingewikkelde reeks instruksies (ten minste 4) en reageer gepas.\n• Luister na stories, identifiseer die hoofgedagte en besonderhede en beantwoord hoër-orde-denkvrae. Byvoorbeeld: “Dink jy dit is die beste titel vir die storie? Hoekom?”",
  },
  {
    term: 1,
    kind: "LEES EN KLANKE: Klankaktiwiteite van 15 minute elk, drie maal per week: guidance",
    weeks: "Whole term",
    atpPage: 108,
    text: "Hersien die enkelklanke, dubbelklanke en tweeletterkombinasies en die klanke wat in Graad 2 onderrig is. Stel nuwe klanke bekend en doen woordbou- en ouditiewe klankherkenningsaktiwiteite. Gebruik geleenthede om die aangeleerde klankkennis in te skerp tydens ander taalaktiwiteite, byvoorbeeld, in gedeelde lees en skryf. Die klankkennis word gebruik om die spelprogram van die jaar te versterk.",
  },
  {
    term: 1,
    kind: "LEES EN KLANKE: heading with no bullets of its own",
    weeks: "Whole term",
    atpPage: 108,
    text: "Daaglikse leesaktiwiteite",
  },
  {
    term: 1,
    kind: "LEES EN KLANKE: heading with no bullets of its own",
    weeks: "Whole term",
    atpPage: 108,
    text: "Groepbegeleide lees (twee groepe) per dag en 2 - 3 gedeelde leessessies per week",
  },
  {
    term: 1,
    kind: "LEES EN KLANKE: Gedeelde lees: guidance",
    weeks: "Whole term",
    atpPage: 108,
    text: "Twee tot drie klassikale lesse per week van 15 minute elk. Behandel ten minste een nuwe teks per week. Die onderwyser demonstreer die proses met die hele klas.",
  },
  {
    term: 1,
    kind: "LEES EN KLANKE: Gedeelde lees: guidance",
    weeks: "Whole term",
    atpPage: 108,
    text: "Elke sessie het 'n leerfokuspunt uit die volgende: gedrukte tekskonsep, tekskenmerke, klanke, taalpatrone, woordidentifiseringstrategieë en begrip op ‘n verskeidenheid vlakke soos letterlike, herorganiserings-, afleidings-, evaluerings- en waarderingsvrae.",
  },
  {
    term: 1,
    kind: "LEES EN KLANKE: Gedeelde lees: guidance",
    weeks: "Whole term",
    atpPage: 108,
    text: "Demonstreer ook die vyf-vinger-strategie waar elke vinger ‘n strategie voorstel wat die leser kan gebruik om sistematies onbekende woorde en die woordbetekenis te ontsyfer. Leerders kontroleer hulself en vra of die woord wat hulle “gevind” het, reg klink, reg lyk en sin maak. Moedig leerders aan om met hierdie proses te eksperimenteer wanneer hulle onbekende woorde teëkom.",
  },
  {
    term: 1,
    kind: "LEES EN KLANKE: Groepbegeleide lees: guidance",
    weeks: "Whole term",
    atpPage: 109,
    text: "Groeplees saam met die onderwyser - twee maal per week vir elke groep - 15 minute per groep. Die onderwyser werk met groepe leerders wat op dieselfde leesvlak is deur die teks by die leerder se leesvlak aan te pas (woordherkenning is tussen 90% en 95% akkuraat). Klasleesboeke / Gegradeerde leesreekse sal gewoonlik gebruik word.",
  },
  {
    term: 1,
    kind: "LEES EN KLANKE: Lees in pare / Selfstandige lees (drie maal per week): guidance",
    weeks: "Whole term",
    atpPage: 109,
    text: "Toepassing van Selfstandige lees / Lees in pare. Selekteer bekende tekste of tekste wat op die leerder se selfstandige leesvlak is (eenvoudiger as die teks wat tydens gedeelde lees gebruik word en met meer as 95% woordherkenningsakkuraatheid wanneer die teks gelees word).",
  },
  {
    term: 1,
    kind: "Assessment: LEES EN KLANKE",
    weeks: "Whole term",
    atpPage: 109,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite\nKlanke (mondeling en / of prakties)\n• Vorm woorde met die aangeleerde klankkennis.\n• Spel woorde korrek deur fonemiese kennis te gebruik.\nFormele assesseringsaktiwiteit 1\nKlanke (mondeling en / of prakties en / of skriftelike)\n• Gebruik die -t en -d slotklank korrek soos brood, geld, ruit, maat.\n• Verdeel woorde in lettergrepe soos blaar - bla-re; katte - kat-te; hande - han-de.\n• Skryf die dae van die week en maande van die jaar korrek.\n• Sorteer letters en woorde in alfabetiese volgorde.\n• Skryf die dae van die week en maande van die jaar korrek.\nVoorstelle vir informele assesseringsaktiwiteite\nLees (mondeling en / of prakties en / of skriftelike)\nGedeelde lees\n• Lees vergrote teks soos gedigte, Grootboeke, plakkate en elektroniese teks in klasverband saam met die onderwyser (gedeelde lees).\n• Lees instruksies in die klaskamer.",
  },
  {
    term: 1,
    kind: "Assessment: LEES EN KLANKE",
    weeks: "Whole term",
    atpPage: 110,
    text: "Groepbegeleide lees\n• Lees stil en hardop in leesgroepe saam met die onderwyser, dit wil sê die hele groep werk met dieselfde teks / storie wat op die groep leerders se leesvlak is.\n• Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede tydens hadoplees.\n• Toon begrip vir leestekens soos punte, vraagtekens, uitroeptekens, aanhalingstekens tydens hardoplees.\n• Korrigeer hulself tydens lees wat betref beide woordherkennings- en begripsvaardighede.\nFormele assesseringsaktiwiteit 1\nLees (mondeling en / of prakties en / of skriftelike)\nGedeelde lees\n• Gebruik visuele leidrade om oor 'n grafiese teks te praat. Byvoorbeeld, kyk na 'n foto en bespreek waaroor dit gaan, waar dit afgeneem is, ens.\n• Lees 'n boek in klasverband saam met die onderwyser (gedeelde lees) en beskryf die hoofgedagte en hoofkarakters.\n• Beantwoord hoër-orde-denkvrae, wat op die teks gegrond is, voor, gedurende en nadat die teks gelees is. Byvoorbeeld: “Wat dink jy gaan volgende gebeur? Hoekom sê jy so?”\nGroepbegeleide lees\n• Lees hardop in leesgroepe saam met die onderwyser, dit wil sê die hele groep werk met dieselfde teks / storie wat op die groep se leesvlak is.\n• Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede tydens lees.",
  },
  {
    term: 1,
    kind: "SKRYF: Handskrif: guidance",
    weeks: "Whole term",
    atpPage: 111,
    text: "Formele lesse van 15 minute elk, drie maal per week",
  },
  {
    term: 1,
    kind: "SKRYF: Handskrif: guidance",
    weeks: "Whole term",
    atpPage: 111,
    text: "Leerders mag steeds drukskrif in skriftelike werk gebruik tot aan die einde van die tweede kwartaal. Handskriflesse fokus egter op die vorming en inoefening van letters en woorde in lopende skrif. Die lopende skrif / skrif met verbindings word deur die skool / provinsie se handskrifbeleid bepaal.",
  },
  {
    term: 1,
    kind: "SKRYF: Gedeelde, Groep en Selfstandige skryf: guidance",
    weeks: "Whole term",
    atpPage: 111,
    text: "Klassikale / kleingroeplesse twee tot drie maal per week van 20 minute elk. Demonstreer die korrekte gebruik van leestekens, spelling en taalstrukture (skryf in verskillende tydsvorme, meervoude). Voorsien skryframe aan leerders om 'n storie of beskrywing te skryf en verskaf leiding t.o.v. die skryfproses. Leerders maak gebruik van hulle persoonlike woordeboeke.",
  },
  {
    term: 1,
    kind: "Assessment: SKRYF",
    weeks: "Whole term",
    atpPage: 112,
    text: "ASSESSERING\nVoorstelle vir informele assesseringaktiwiteite\nHandskrif\n• Hanteer skryfgereedskap doeltreffend: potlood, uitveër, liniaal.\n• Spasieer woorde korrek in lyne.\nFormele assesseringsaktiwiteit 1\nHandskrif\n• Vorm alle kleinletters en hoofletters en skryf woorde in lopende skrif / skrif met verbindings.\n• Skryf eenvoudige woorde in lopende skrif / skrif met verbindings.\n• Skryf 'n sin leesbaar en korrek in drukskrif enlopende skrif / skrif met verbindings.\nVoorstelle vir informele assesseringsaktiwiteite:\nSkryf\n• Teken prente en skryf sinne om begrip van 'n storie te toon.\n• Skryf instruksies, byvoorbeeld, aan 'n vriend.\n• Gee idees, woorde en sinne vir ‘n klasstorie (gedeelde skryf).\n• Skep eie woordbank en persoonlike woordeboek deur die eerste letter van die woord te gebruik soos appel, boek, dam, ens.\nFormele Assesseringsaktiwiteit 1\nSkryf\n• Skryf ten minste een paragraaf van agt sinne soos eie nuus, kreatiewe storie, beskrywing van 'n gebeurlikheid / eksperiment.\n• Skryf woorde om ‘n sin te vorm en gebruik hoofletters, punte, vraagtekens, kommas, uitroeptekens en aanhalingstekens.\n• Gebruik woordboutegnieke, klankkennis en spelreëls om onbekende woorde te skryf.\n• Gebruik teenwoordige, verlede en toekomende tyd korrek.",
  },
  {
    term: 2,
    kind: "Assessment: LUISTER EN PRAAT (MONDELING)",
    weeks: "Whole term",
    atpPage: 114,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite\nLuister en Praat (mondeling en / of prakties)\n• Luister na en reageer op aankondigings oor die interkom of radio.\n• Praat oor bekende nuus / nuusgebeure, lug 'n mening en druk gevoelens uit.\n• Verstaan, reageer op en stel eie raaisels en grappe op.\n• Gebruik taal om ondersoek in te stel en alternatiewe voor te stel. Byvoorbeeld: “Ek dink dit kan …”, “As … dan …”\n• Stel vrae om duidelikheid oor 'n aktiwiteit te kry, beplanning te doen en inligting te kry.\n• Analiseer, vergelyk en kontrasteer inligting soos die eetgewoontes van 'n kind en 'n apie.\n• Verstaan en gebruik toepaslike taal van verskillende vakke, soos Lewensvaardighede.\n• Stel oplossings voor vir 'n probleem, veral woordprobleme tydens Wiskunde.\nFormele assesseringsaktiwiteit 1\nLuister en Praat (mondeling en / of prakties)\n• Luister na 'n ingewikkelde reeks instruksies (ten minste 5) en reageer gepas.\n• Doen 'n mondelinge aanbieding. Byvoorbeeld, “wys en vertel” – beskryf en vergelyk 'n voorwerp.\nFormele assesseringsaktiwiteit 2\nLuister en Praat (mondeling en / of prakties)\n• Luister aandagtig na stories oor die radio, of wat deur die onderwyser voorgelees word.\n• Vertel 'n kort storie met 'n eenvoudige storielyn en verskillende karakters.\nFormele assesseringsaktiwiteit 3\nLuister en Praat (mondeling en / of prakties)\n• Neem deel aan groeps- en klasbesprekings, stel onderwerpe en idees voor vir besprekings.\n• Praat oor bekende nuus / nuusgebeure, lug 'n mening en druk gevoelens uit.\n• Voorspel die verloop van die storie met ondersteuning. Byvoorbeeld: “Kyk na die titel en die boekomslag. Wat dink jy gaan gebeur?”\n• Herken en identifiseer die verwantskap tussen oorsaak en gevolg in stories, liedjies en gedigte en gebruik voegwoorde soos “want”. Byvoorbeeld: “Die muis hardloop weg want ...”",
  },
  {
    term: 2,
    kind: "LEES EN KLANKE: Klankaktiwiteite van 15 minute elk, drie maal per week: guidance",
    weeks: "Whole term",
    atpPage: 115,
    text: "Stel nuwe klanke en spelreëls aan die leerders bekend. Lei leerders om die aangeleerde klankkennis te gebruik om onbekende woorde te spel. Maak seker dat leerders die woorde verstaan en in sinvolle sinne kan gebruik. Die klankkennis word gebruik om die spelprogram van die jaar te versterk.",
  },
  {
    term: 2,
    kind: "LEES EN KLANKE: Daaglikse leesaktiwiteite: guidance",
    weeks: "Whole term",
    atpPage: 115,
    text: "Groepbegeleide lees (twee groepe) per dag en 2 - 3 gedeelde leessessies per week.",
  },
  {
    term: 2,
    kind: "LEES EN KLANKE: heading with no bullets of its own",
    weeks: "Whole term",
    atpPage: 115,
    text: "Daaglikse leesaktiwiteite",
  },
  {
    term: 2,
    kind: "LEES EN KLANKE: Gedeelde lees: guidance",
    weeks: "Whole term",
    atpPage: 115,
    text: "Twee tot drie klassikale lesse per week van 15 minute elk. Behandel ten minste een nuwe teks per week wat die onderwyser met die hele klas demonstreer. Sluit grafiese en niefiksie tekste hierdie kwartaal in.",
  },
  {
    term: 2,
    kind: "LEES EN KLANKE: Groepbegeleide lees: guidance",
    weeks: "Whole term",
    atpPage: 115,
    text: "Die onderwyser werk daagliks met twee groepe, spandeer 15 minute met elke groep. Onderrig leerders om hulleself te korrigeer tydens lees in beide woordherkennings- en begripsvaardighede. (Leerders word geleer om te vra: “Klink dit reg?”, “Lyk dit reg?” en “Maak dit sin?”) Demonstreer die proses tydens gedeelde lees en pas dit toe tydens begeleide lees met ondersteuning.",
  },
  {
    term: 2,
    kind: "LEES EN KLANKE: Lees in pare / Selfstandige lees: guidance",
    weeks: "Whole term",
    atpPage: 116,
    text: "Daaglikse leesaktiwiteite vir 20 minute terwyl sommige groepe begeleide lees saam met die onderwyser doen.",
  },
  {
    term: 2,
    kind: "Assessment: LEES EN KLANKE",
    weeks: "Whole term",
    atpPage: 116,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite:\nKlanke (mondeling en / of prakties)\n• Doen woordbou-aktiwiteite deur die klanke te gebruik wat onderrig is.\nFormele assesseringsaktiwiteit 1\nKlanke (mondeling en / of prakties en / of skriftelik)\n• Gebruik aangeleerde spelreëls om woorde korrek te spel.\n• Gebruik klankkennis om woorde te bou.\n• Herken en gebruik woorde wat op -er eindig soos agter; -el soos ketel aan die einde van 'n woord.\n• Herken en gebruik woorde wat op -lm eindig soos warm, skelm.\n• Spel woorde korrek deur klankkennis te gebruik in informele toetse, diktee en in alle skriftelike werk.\nFormele assesseringsaktiwiteit 2\nKlanke (mondeling en / of prakties en / of skriftelik)\n• Gebruik aangeleerde spelreëls om woorde korrek te spel.\n• Gebruik klankkennis om woorde te bou.\n• Herken en gebruik woorde wat op -ng en -nk eindig soos sing, drink.\n• Herken en gebruik woorde wat op -like en -ige eindig soos heerlike, besige.\n• Spel woorde korrek deur klankkennis te gebruik in informele toetse, diktee en in alle skriftelike werk.\nFormele assesseringsaktiwiteit 3\nKlanke (mondeling en / of prakties en / of skriftelik)\n• Gebruik aangeleerde spelreëls om woorde korrek te spel.\n• Gebruik klankkennis om woorde te bou.\n• Verdeel woorde in lettergrepe soos blaar - bla-re; katte - kat-te; hande - han-de.\n• Spel woorde korrek deur klankkennis te gebruik in informele toetse, diktee en in alle skriftelike werk.\nVoorstelle vir informele assesseringsaktiwiteite\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Beantwoord 'n verskeidenheid hoër-orde-denkvrae wat op die teks gegrond is. Byvoorbeeld: “Hoe sou jy die leeu se gedrag beskryf?”\nGroepbegeleide lees\n• Pas selfkorrigeringstrategieë toe wanneer hy of sy lees: herlees, pouseer, en oefen 'n woord voordat dit hardop gesê word.\n• Leerders monitor hulself tydens lees in terme van woordherkenning en begripsvaardighede.\nLees in pare / Selfstandige Lees\n• Lees hardop vir 'n maat.\n• Lees eie en ander se skriftelike werk.\n• Lees self boeke wat tydens gedeelde lees gelees is, of eenvoudige prenteboeke en ander boeke in die leeshoekie. Lees enige ander teks soos leesboeke wat die vorige jaar of aan die begin van die jaar gelees is en wat volgens leerders se leesvlak is.",
  },
  {
    term: 2,
    kind: "Assessment: LEES EN KLANKE",
    weeks: "Whole term",
    atpPage: 117,
    text: "Formele assesseringsaktiwiteit 1\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Lees vergrote teks soos gedigte, Grootboeke, plakkate en elektroniese teks in klasverband saam met die onderwyser (gedeelde lees).\n• Gebruik visuele leidrade om oor die doel van advertensies te praat en om die gehoor / teikengroep vir wie dit bedoel is, te bepaal.\nGroepbegeleide lees\n• Lees stil en hardop uit 'n eie boek tydens groepbegeleide lees saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde storie volgens die groep se leesvlak.\n• Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede tydens die lees van onbekende woorde.\n• Lees met toenemende vlotheid en uitdrukking.\nFormele assesseringsaktiwiteit 2\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Lees 'n boek in klasverband saam met die onderwyser en beskryf die volgorde van gebeure, agtergrond en die verwantskap tussen oorsaak en gevolg.\n• Beantwoord 'n verskeidenheid hoër-orde-denkvrae wat op die teks gegrond is. Byvoorbeeld: “Hoe sou jy die leeu se gedrag beskryf?”\nLees in pare / Selfstandige lees\n• Lees boeke self wat tydens gedeelde lees gelees is, of eenvoudige prenteboeke en ander boeke in die leeshoekie. Lees enige ander teks, soos leesboeke wat die vorige jaar of aan die begin van die jaar gelees is en volgens leerders se leesvlak.\nFormele assesseringsaktiwiteit 3\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Gebruik inligting uit grafiese tekste. Byvoorbeeld, loop om die skool deur die aanwysings op 'n kaart te volg.\n• Vind en gebruik inligtingsbronne, soos gemeenskapslede, biblioteekboeke.\n• Gebruik die inhoudsopgawe, indeks en bladsynommers om inligting te vind.\n• Gebruik sleutelwoorde en opskrifte om inligting uit niefiksie tekste te kry.\nGroepbegeleide lees\n• Lees stil en hardop uit 'n eie boek tydens groepbegeleide lees saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde storie volgens die groep se leesvlak.\n• Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede tydens die lees van onbekende woorde.\n• Gebruik diagramme en prente uit die teks om begrip te bevorder.",
  },
  {
    term: 2,
    kind: "SKRYF: Handskrif: guidance",
    weeks: "Whole term",
    atpPage: 118,
    text: "Formele lesse van 15 minute elk, drie maal per week",
  },
  {
    term: 2,
    kind: "SKRYF: Handskrif: guidance",
    weeks: "Whole term",
    atpPage: 118,
    text: "Leerders maak nou die oorgang vanaf drukskrif na lopende skrif / skrif met verbindings teen die einde van die kwartaal. Handskriflesse fokus op die inoefening van kleinletters en hoofletters en die verbindings wat vir die nuwe skrif benodig word. Leerders moet daartoe in staat wees om 'n transkripsie vanaf drukskrif (bv. in 'n boek) na die lopende skrif / skrif met verbindings te doen.",
  },
  {
    term: 2,
    kind: "SKRYF: Gedeelde , Groep en Selfstandige skryf: guidance",
    weeks: "Whole term",
    atpPage: 118,
    text: "Klassikale / kleingroeplesse 20 minute elk, twee tot drie maal per week. Gebruik die gedeelde skryfaktiwiteite om korrekte leestekens, taal en spelling te demonstreer. Voorsien skryframe aan leerders om hul eie stories te skryf.",
  },
  {
    term: 2,
    kind: "Assessment: SKRYF",
    weeks: "Whole term",
    atpPage: 119,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite:\nHandskrif\n• Hanteer skryfgereedskap doeltreffend: potlood, uitveër, liniaal.\nFormele assesseringsaktiwiteit 1\nHandskrif\n• Vorm kleinletters en hoofletters korrek en sonder huiwering in lopende skrif / skrif met verbindings.\n• Transkribeer woorde en sinne korrek in die lopende skrif / skrif met verbindings.\nFormele assesseringsaktiwiteit 2\nHandskrif\n• Vorm kleinletters en hoofletters korrek en sonder huiwering in lopende skrif / skrif met verbindings.\n• Gebruik lopende skrif / skrif met verbindings in alle skriftelike werk, dit wil sê, datum, eie naam en eie skriftelike werk.\nFormele assesseringsaktiwiteit 3\nHandskrif\n• Skryf woorde korrek na van 'n verskeidenheid bronne, dit wil sê, skryfbord, werkkaarte, handskrifkaarte, ens., met toenemende spoed in lopende skrif / skrif met verbindings.\n• Korrekte vorming van letters in alle skriftelike werk.\nVoorstelle vir informele assesseringsaktiwiteite\nSkryf\n• Gebruik teenwoordige en verlede tyd korrek, byvoorbeeld: Hy lees sy boek. Hulle het gister gesing.\n• Lees eie en ander se skryfstukke voor aan ‘n maat of groep.\n• Bou eie woordbank en persoonlike woordeboek op deur die eerste letter van die woord te gebruik soos eend, fles, groot, ens.\nFormele assesseringsaktiwiteit 1\nSkryf\n• Skryf 'n eenvoudige boekresensie.\n• Skryf ten minste twee paragrawe (tien of meer sinne) oor persoonlike ervarings soos daaglikse nuus of skoolgebeure.\n• Gebruik korrekte taal sodat ander die skriftelike werk kan lees en verstaan.\n• Gebruik klankkennis en spelreëls om onbekende woorde te skryf.\n• Gebruik leestekens korrek: hoofletters, punte, vraagtekens, kommas, uitroeptekens en aanhalingstekens.\nFormele assesseringsaktiwiteit 2\nSkryf\n• Hou 'n dagboek van een week waarin die weer en ander inligting vervat is.\n• Identifiseer en gebruik selfstandige naamwoorde, byvoeglike naamwoorde, werkwoorde en bywoorde.\nFormele assesseringsaktiwiteit 3\nSkryf\n• Neem deel aan 'n bespreking om 'n onderwerp te kies om oor te skryf.\n• Skryf eie of bekende storie of ander kreatiewe teks van ten minste tien sinne.\n• \n• Lees en redigeer eie skryfstukke deur spelling, leestekens, ens., te korrigeer.",
  },
  {
    term: 3,
    kind: "Assessment: LUISTER EN PRAAT (MONDELING)",
    weeks: "Whole term",
    atpPage: 120,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite\nLuister en Praat (mondeling en / of prakties)\n• Gebruik interessante woorde en beskrywings in mondelinge taal.\n• Stel oplossings vir probleme voor, veral woordprobleme in Wiskunde.\nFormele assesseringsaktiwiteit 1\nLuister en Praat (mondeling en / of prakties)\n• Voer onderhoude met mense volgens 'n bepaalde doel soos om meer uit te vind oor die persoon se werk.\n• Luister na ‘n storie en identifiseer die verwantskap tussen oorsaak en gevolg in die storie.\nFormele assesseringsaktiwiteit 2\nLuister en Praat (mondeling en / of prakties)\n• Neem deel aan besprekings en gee sinvolle terugvoering.\n• Kan die logiese volgorde van gebeure weergee.\nFormele assesseringsaktiwiteit 3\nLuister en Praat (mondeling en / of prakties)\n• Luister vir besonderhede in stories en ander mondelinge tekste, en beantwoord oopeindevrae. Byvoorbeeld: “Wat gaan jy doen as jy groot is?”\n• Vertel ‘n storie met ‘n begin, middel en einde.\n• Doen ‘n mondelinge aanbieding: vertel nuus of praat oor ‘n ervaring in logiese volgorde.",
  },
  {
    term: 3,
    kind: "LEES EN KLANKE: Klankaktiwiteite van 15 minute elk, drie maal per week: guidance",
    weeks: "Whole term",
    atpPage: 121,
    text: "Stel nuwe klanke en spelreëls aan die leerders bekend. Gaan voort met woordbou-aktiwiteite.",
  },
  {
    term: 3,
    kind: "LEES EN KLANKE: Klankaktiwiteite van 15 minute elk, drie maal per week: guidance",
    weeks: "Whole term",
    atpPage: 121,
    text: "Daaglikse leesaktiwiteite: Groepbegeleide lees (twee groepe) per dag en 2 - 3 gedeelde leessessies per week.",
  },
  {
    term: 3,
    kind: "LEES EN KLANKE: Gedeelde lees: guidance",
    weeks: "Whole term",
    atpPage: 121,
    text: "Twee tot drie klassikale lesse per week van 15 minute elk. Behandel ten minste een nuwe teks per week. Stel verskillende genres bekend soos toneelstukke en verskillende tipes gedigte.",
  },
  {
    term: 3,
    kind: "LEES EN KLANKE: Groepbegeleide Lees: guidance",
    weeks: "Whole term",
    atpPage: 122,
    text: "Die onderwyser werk daagliks met twee groepe en spandeer 15 minute met elke groep. Elke groep werk twee maal per week saam met die onderwyser.",
  },
  {
    term: 3,
    kind: "LEES EN KLANKE: Lees in pare / Selfstandige lees: guidance",
    weeks: "Whole term",
    atpPage: 122,
    text: "Daaglikse leesaktiwiteite 20 minute lank, terwyl sommige groepe groepbegeleide lees saam met die onderwyser doen.",
  },
  {
    term: 3,
    kind: "Assessment: LEES EN KLANKE",
    weeks: "Whole term",
    atpPage: 122,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite:\nKlanke (mondeling en / of prakties)\n• Gebruik beide klanke en lettername om woorde te spel.\n• Doen woordbou-aktiwiteite deur die klanke te gebruik, wat onderrig is.\nFormele assesseringsaktiwiteit 1\nKlanke (mondeling en / of prakties en / of skriftelik)\n• Herken en gebruik meervoude van klanke wat uit twee vokale bestaan (bv. mier - miere; boek - boeke) en tweeklanke (bv. deur - deure, vlooi - vlooie).\n• Herken en gebruik meervoude by woorde wat uit lang vokale bestaan, soos boom - bome.\n• Herken en gebruik meervoude van eenlettergrepige woorde wat 'n verdubbeling van die slotmedeklinker neem soos potte, koppe, visse.\nFormele Assesseringsaktiwiteit 2\nKlanke (mondeling en / of prakties en of skriftelik)\n• Herken en gebruik verkleinwoorde van eenlettergrepige woorde wat op -ng eindig en -etjie as verkleiningsvorm kry soos\ndingetjie.\n• Herken en gebruik verkleinwoorde van meerlettergrepige woorde wat op -ng eindig soos garinkie.\n• Herken en gebruik verkleiningsvorme met -ie, -tjie, -pie, -jie soos muisie, deurtjie, soompie, matjie.\nFormele assesseringsaktiwiteit 3\nKlanke (mondeling en / of prakties en / of skriftelik)\n• Herken verkleinwoorde waarin die slotkonsonant verdubbel soos bussie, kassie, takkie.\n• Verdeel woorde in lettergrepe soos blaar - bla-re; katte - kat-te; hande - han-de.\nVoorstelle vir informele assesseringsaktiwiteite:\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Beantwoord 'n verskeidenheid hoër-orde-denkvrae wat gegrond is op die leesstuk. Byvoorbeeld: “Moes die kind se ouma haar vertel het dat ...?”",
  },
  {
    term: 3,
    kind: "Assessment: LEES EN KLANKE",
    weeks: "Whole term",
    atpPage: 123,
    text: "Groepbegeleide lees\n• Lees verskillende genres, soos toneelstukke.\n• Leerders monitor hulself in terme van woordherkenning en begripsvaardighede tydens lees.\nLees in pare / Selfstandige lees\n• Lees hardop vir 'n maat.\n• Lees eie en ander se skriftelike werk.\nFormele assesseringsaktiwiteit 1\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Lees 'n boek in klasverband saam met die onderwyser (gedeelde lees) en bespreek die hoofgedagte, karakters en storielyn.\n• Sê of hy of sy van die storie hou en kan die antwoord regverdig. Byvoorbeeld: “Ek het van die storie gehou omdat ...”\nGroepbegeleide lees\n• Lees stil en hardop uit 'n eie boek tydens groepbegeleide lees saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde storie volgens die groep se leesvlak.\n• Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede om onbekende woorde te lees.\nFormele assesseringsaktiwiteit 2\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Interpreteer inligting van grafiese tekste soos advertensies, illustrasies, plakkate, grafieke, kaarte.\nLees in pare / Selfstandige lees\n• Lees self boeke wat tydens gedeelde lees gelees is, storieboeke en ander tekste uit die leeshoekie, volgens die leerder se leesvlak. Lees enige ander teks, soos leesboeke, wat die vorige jaar of aan die begin van die jaar gelees is, volgens die leerder se leesvlak.\nFormele Assesseringsaktiwiteit 3\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Lees vergrote teks soos gedigte, Grootboeke, plakkate en elektroniese teks as 'n klas saam met die onderwyser (gedeelde lees).\n• Lees 'n verskeidenheid gedigte oor 'n onderwerp en bespreek die gedig soos vorm, betekenis en woordkeuse.\nGroepbegeleide lees\n• Oefen stillees en hardoplees uit 'n eie boek tydens groepbegeleide lees saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde storie volgens die groep se leesvlak.\n• Pas selfkorrigeringstrategieë toe wanneer hy of sy lees: herlees, aanlees, pouseer.\n• Lees met toenemende vlotheid, uitdrukking en korrekte uitspraak.",
  },
  {
    term: 3,
    kind: "SKRYF: Handskrif: guidance",
    weeks: "Whole term",
    atpPage: 124,
    text: "Formele lesse van 15 minute elk, drie maal per week:",
  },
  {
    term: 3,
    kind: "SKRYF: Handskrif: guidance",
    weeks: "Whole term",
    atpPage: 124,
    text: "Leerders maak nou die oorgang vanaf drukskrif na lopende skrif / skrif met verbindings teen die einde van die tweede kwartaal. Handskriflesse fokus op die inoefening van kleinletters en hoofletters in lopende skrif / skrif met verbinding. Leerders moet daartoe in staat wees om 'n transkripsie vanaf drukskrif (soos in 'n boek) na die lopende skrif / skrif met verbindings te doen.",
  },
  {
    term: 3,
    kind: "SKRYF: Gedeelde, Groep en Selfstandige skryf: guidance",
    weeks: "Whole term",
    atpPage: 124,
    text: "Klassikale / kleingroeplesse twee tot drie maal per week vir 20 minute. Voorsien 'n skryfraam om leerders te help om persoonlike tekste te skryf soos 'n brief. Demonstreer die korrekte gebruik van leestekens, spelling en taalstrukture tydens gedeelde skryfaktiwiteite. Gebruik gedeelde leesaktiwiteite om taalstrukture, sinstrukture en leestekens aan te leer.",
  },
  {
    term: 3,
    kind: "Assessment: SKRYF",
    weeks: "Whole term",
    atpPage: 125,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite\nHandskrif\n• Skryf skriftelike teks korrek van die skryfbord, handboeke, werkkaarte, ens., af en skenk aandag aan korrekte lettervorming en spasiëring in lopende skrif / skrif met verbindings.\nFormele assesseringsaktiwiteit 1\nHandskrif\n• Skryf skriftelike teks korrek van die skryfbord, handboeke, werkkaarte, ens., af en skenk aandag aan korrekte lettervorming en spasiëring in lopende skrif / skrif met verbindings.\nFormele assesseringsaktiwiteit 2\nHandskrif\n• Skryf skriftelike teks korrek van die skryfbord, handboeke, werkkaarte, ens., af en skenk aandag aan korrekte lettervorming en spasiëring in lopende skrif / skrif met verbindings.\nFormele assesseringsaktiwiteit 3\nHandskrif\n• Skryf met toenemende spoed.\nVoorstelle vir informele assesseringsaktiwiteite\nSkryf\n• Lees eie skryfstukke aan die klas voor.\n• Skep ‘n eie woordbank en persoonlike woordeboek.\nFormele assesseringsaktiwiteit 1\nSkryf\n• Skryf persoonlike tekste in verskillende vorme: 'n dagboekinskrywing, 'n brief aan 'n familielid, 'n beskrywing.\n• Gebruik ‘n verskeidenheid woordeskat om die skriftelike werk interessanter te maak.\n• Gebruik verskillende sinstrukture soos stelsinne, vraagsinne, bevelsinne.\nFormele assesseringsaktiwiteit 2\nSkryf\n• Beplan, skryf, redigeer en bied eie storie aan van ten minste twee paragrawe, of tien of meer sinne en voorsien die skryfstuk van 'n opskrif.\n• Gebruik leestekens korrek: hoofletters, punte, vraagtekens, kommas, uitroeptekens en aanhalingstekens.\n• Gebruik klankkennis en spelreëls om onbekende woorde te skryf.\nFormele assesseringsaktiwiteit 3\nSkryf\n• Som op en hou verslag van inligting deur middel van kopkaarte, tabelle, kennisgewings, diagramme of kaarte.\n• Identifiseer en gebruik selfstandige naamwoorde, voornaamwoorde, byvoeglike naamwoorde, werkwoorde, bywoorde en voorsetsels korrek.\n• Voeg sinne saam deur voegwoorde te gebruik, soos en, maar, want.",
  },
  {
    term: 4,
    kind: "Assessment: LUISTER EN PRAAT (MONDELING)",
    weeks: "Whole term",
    atpPage: 126,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite:\nLuister en Praat (mondeling en / of prakties)\n• Gebruik terminologie soos onderwerp, werkwoord, voorwerp, vraag, stelling, bevel, sinoniem, antoniem (teenoorgesteldes), en uitroepteken tydens teksbesprekings.\n• Druk gevoelens uit en lug ‘n mening oor ‘n teks en verskaf redes. Byvoorbeeld: “Hierdie boek is vervelig want dit het geen prente nie en die woorde is moeilik!”\n• Bespreek oplossings vir ‘n probleem en gebruik hoër-orde-denkvaardighede. Byvoorbeeld: “As Pappa jou nie vanmiddag kan kom haal nie, kan jy ...”\nFormele assesseringsaktiwiteit 1\nLuister en Praat (mondeling en / of prakties)\n• Vertel 'n storie deur gebruik te maak van beskrywende taal, handgebare en gesigsuitdrukkings.\n• Gebruik verbeeldingryke taal: vertel grappe en raaisels en gebruik toepaslike stemvolume en intonasie.\n• Gebruik verbeeldingryke taal tydens mondelinge werk (soos vertel grappe / raaisels) en gebruik toepaslike stemvolume en intonasie.\n• Beplan en doen ‘n mondelinge aanbieding: vertel persoonlike nuus, beskryf ‘n ervaring, vertel ‘n gebeurtenis oor, ens., en gebruik ‘n visuele hulpmiddel.",
  },
  {
    term: 4,
    kind: "LEES EN KLANKE: Klankaktiwiteite van 15 minute elk, drie maal per week: guidance",
    weeks: "Whole term",
    atpPage: 127,
    text: "Hersien die klanke en spelreëls wat alreeds onderrig is en stel die nuwe klankbegrippe bekend. Gaan voort met woordbou-aktiwiteite en spelprogram.",
  },
  {
    term: 4,
    kind: "LEES EN KLANKE: Klankaktiwiteite van 15 minute elk, drie maal per week: guidance",
    weeks: "Whole term",
    atpPage: 127,
    text: "Daaglikse leesaktiwiteite: Groepbegeleide lees (twee groepe per dag) en 2 - 3 gedeelde leessessies per week.",
  },
  {
    term: 4,
    kind: "LEES EN KLANKE: Gedeelde lees: guidance",
    weeks: "Whole term",
    atpPage: 127,
    text: "Twee tot drie klassikale lesse per week van 15 minute elk waar ten minste een nuwe teks per week behandel word. Tekste sluit in fiksie, niefiksie, koerantartikels, dialoë en grafiese tekste.",
  },
  {
    term: 4,
    kind: "LEES EN KLANKE: Groepbegeleide lees: guidance",
    weeks: "Whole term",
    atpPage: 127,
    text: "Die onderwyser werk daagliks met twee groepe en spandeer 15 minute met elke groep. Elke groep werk twee maal per week saam met die onderwyser.",
  },
  {
    term: 4,
    kind: "LEES EN KLANKE: Lees in pare / Selfstandige lees: guidance",
    weeks: "Whole term",
    atpPage: 127,
    text: "Daaglikse leesaktiwiteite van 20 minute elk terwyl sommige groepe groepbegeleide lees saam met die onderwyser doen.Gebruik bekende tekste of tekste wat op die leerder se individuele leesvlak is.",
  },
  {
    term: 4,
    kind: "Assessment: LEES EN KLANKE",
    weeks: "Whole term",
    atpPage: 128,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite:\nKlanke (mondeling en / of prakties)\n• Spel woorde korrek in informele toetse, diktee en in alle skriftelike woorde deur klankkennis te gebruik.\nFormele assesseringsaktiwiteit 1\nKlanke (mondeling en / of prakties en / of skriftelik)\n• Herken en gebruik eenvoudige deeltekenwoorde, byvoorbeeld, seël, hoë (ook die woorde wat nie 'n deelteken kry nie soos dae, vlae).\n• Herken en gebruik eenvoudige kappiewoorde, byvoorbeeld, sê, pêrel (ook die woorde wat nie 'n kappie of deelteken kry nie soos ster, werf).\n• Herken dat dieselfde klank op verskillende maniere gespel kan word soos hart / hard; lei / ly.\n• Spel woorde korrek deur klankkennis te gebruik in informele toetse, diktee en in alle skriftelike woorde.\nVoorstelle vir informele assesseringsaktiwiteite:\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Lees vergrote teks soos fiksie- en niefiksie, Grootboeke, koerantartikels, dialoë en elektroniese teks in klasverband saam met die onderwyser (gedeelde lees).\nGroepbegeleide lees\n• Speel woordspeletjies om lees- en woordeskatvaardighede in te oefen.\nLees in pare / Selfstandige lees\n• Lees eie en ander se skriftelike werk.\n• Lees hardop vir 'n maat.\nFormele assesseringsaktiwiteit 1\nLees (mondeling en / of prakties en / of skriftelik)\nGedeelde lees\n• Lees 'n skriftelike teks in klasverband saam met die onderwyser en beskryf die karakters, storielyn en waardes in die teks.\n• Gebruik visuele leidrade om 'n grafiese teks te lees en analiseer vir houdings en aannames. Byvoorbeeld: “Op wie is die advertensie gerig? Hoekom sê jy so?”\n• Beantwoord 'n verskeidenheid hoër-orde-denkvrae wat gegrond is op die leesstuk. Byvoorbeeld: “Wat sou gebeur het as die winkeleienaar die winkel se deur oopgelaat het toe hy huis toe gegaan het?”\nGroepbegeleide lees\n• Lees stil en hardop uit 'n eie boek tydens groepbegeleide lees saam met die onderwyser, dit wil sê, die hele groep werk met dieselfde storie wat op die groep se leesvlak is.\n• Lees met toenemende vlotheid, spoed en uitdrukking (lees met gevoel).\n• Gebruik klankkennis, kontekstuele en struktureel-analitiese dekoderingsvaardighede en begripsvaardighede om betekenis te skep.\n• Leerders monitor hulself in terme van woordherkenning en begripsvaardighede tydens lees.\n• Pas selfkorrigeringstrategieë toe wanneer hy of sy lees: herlees, pouseer, en oefen 'n woord voordat dit hardop gesê word.\nLees in pare / Selfstandige lees\n• Lees selfstandig op 'n meer komplekse vlak vir genot en inligting uit 'n verskeidenheid beskikbare tekste soos tydskrifte, strokiesprente, fiksie en niefiksie, boeke uit verskillende kulture asook boeke wat tydens gedeelde lees gebruik is.",
  },
  {
    term: 4,
    kind: "SKRYF: Handskrif: guidance",
    weeks: "Whole term",
    atpPage: 129,
    text: "Formele lesse van 15 minute elk, drie maal per week",
  },
  {
    term: 4,
    kind: "SKRYF: Handskrif: guidance",
    weeks: "Whole term",
    atpPage: 129,
    text: "Fokus op aktiwiteite om toenemende skryfspoed en netheid / leesbaarheid te bevorder. Sluit aktiwiteite in waar skriftelike werk vanaf drukskrif nalopende skrif / skrif met verbindings gedoen word.",
  },
  {
    term: 4,
    kind: "SKRYF: Gedeelde, Groep- en Selfstandige skryf: guidance",
    weeks: "Whole term",
    atpPage: 129,
    text: "Klassikale / kleingroeplesse van 20 minute elk twee tot drie maal per week. Gebruik die gedeelde skryfaktiwiteite om die korrekte gebruik van leestekens, spelling en taalstrukture (soos voorsetsels, voegwoorde) te demonstreer. Voorsien skryframe aan leerders om dialoë en 'n nuusberig te skryf. Lei die leerders deur die stappe van die skryfproses.",
  },
  {
    term: 4,
    kind: "Assessment: SKRYF",
    weeks: "Whole term",
    atpPage: 130,
    text: "ASSESSERING\nVoorstelle vir informele assesseringsaktiwiteite\nSkryf / handskrif\n• Skryf skriftelike teks korrek van die skryfbord, handboeke, werkkaarte, ens., af en skenk aandag aan die korrekte lettervorming en spasiëring in lopende skrif / skrif met verbindings.\n• Eksperimenteer met pen vir skrifdoeleindes.\nFormele assesseringsaktiwiteit 1\nHandskrif\n• Gebruik lopende skrif / skrif met verbindings in alle skriftelike werk.\n• Skryf netjies, leesbaar en met selfvertroue in lopende skrif / skrif met verbindings.\nVoorstelle vir informele assesseringsaktiwiteite:\nSkryf\n• Gebruik pre-skryfstrategieë om inligting in te samel en skryfstukke te beplan: praat met 'n maat, teken 'n kopkaart, beplan 'n raamwerk vir skryf.\n• Gebruik voegwoorde om saamgestelde sinne te vorm.\n• Bespreek eie en ander se skryfstukke om terugvoering te gee en te ontvang.\n• Gebruik leestekens korrek: hoofletters, punte, vraagtekens, kommas, uitroeptekens en aanhalingstekens.\nFormele assesseringsaktiwiteit 1\nSkryf\n• Skryf 'n verskeidenheid kort tekste vir verskillende doeleindes, soos vertellinge, dialoë.\n• Skryf oor 'n persoonlike ervaring in verskillende vorme soos 'n kort nuusberig.\n• Beplan, skryf, redigeer en bied eie storie van ten minste twee paragrawe aan (ten minste 12 sinne).\n• Skryf informatiewe tekste soos resepte, eksperimente.\n• Gee die inligting in die korrekte volgorde weer en gee dit ‘n opskrif (titel).\n• Gebruik leestekens korrek: hoofletters, punte, vraagtekens, kommas, uitroeptekens en aanhalingstekens.\n• Gebruik woordboutegnieke, klankkennis en spelreëls om moeilike woorde te skryf.",
  },
  {
    term: 4,
    kind: "Recommended texts/resources for the year",
    weeks: "Whole year",
    atpPage: 131,
    text: "VOORGESTELDE TEKSTE / HULPMIDDELS VIR DIE JAAR\nLUISTER EN PRAAT\n• Prente en plakkate\n• Werklike voorwerpe wat van toepassing is op die temas ,soos handpoppe, maskers, ens.\n• Storiebordstukke\n• Prente vir volgorde\n• Fantasieklere vir rolspel en ander mondelinge aktiwiteite\n• CD’s of bande met stories (wat gelees of vertel word), gedigte, rympies en liedjies, CD-speler / bandspeler, televisie en video’s / DVD’s\n• Storieboeke\nLEES EN KLANKE\n• Prente en plakkate\n• Muurklankkaarte\n• Gegradeerde leesreekse wat ‘n verskeidenheid genres insluit (toneelstukke, niefiksie, gedigte, ens.)\n• Grootboeke - mag tydens gedeelde skryfsessies gemaak word\n• Vergrote tekste soos gediggies, rympies, liedjies, stories\n• Storieboeke en prenteboeke vir die klaskamerbiblioteek\n• Kort pretboeke met 1 - 2 sinne op 'n bladsy vir die leeshoekie\n• Niefiksie-tekste wat op die graad van toepassing is\n• Flitskaarte vir klaskameritems, uitstallings en sigwoorde\n• Wysers vir gebruik tydens die lees van vergrote tekste, muurstories, uitstallings\n• Prent- en woordraaisels en -speletjies\n• Koerante en tydskrifte\n• Muurkaarte met eenvoudige kaarte, vloeidiagramme\nSKRYF EN HANDSKRIF\n• Skryfgereedskap soos potlode, kleurkryte, vetkryte, blanko papier in verskeie groottes (A3, A4, A5), liniaal, uitveër, 8.5 mm liniëring boeke.\n• Skryf- en sinstroke in lopende skrif / skrif met verbindings en dui die beginpunte en rigting van skryf aan.\n• Blaaibord en dik merkpenne\n• Persoonlike woordeboeke\n• Eenvoudige woordeboeke wat op die graad van toepassing is",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Source: CAPS book, not an ATP",
    issue:
      "No Grade 3 Afrikaans Huistaal teaching plan is on the DBE website: the file named for it contains the Grade 2 plan (checked again by the founder on 11 December 2026). The founder decided on 11 December 2026 to fill this gap from the official KABV book (Kurrikulum- en assesseringsbeleidsverklaring (KABV): Afrikaans Huistaal: Grondslagfase: Graad R-3, 2011), which gives the content per grade and term but not per week. The curriculum version label stays '2026 ATP' only so that the importer files it with the other plans; every topic cites the KABV book as its source.",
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
      "Each printed bullet under INHOUD / BEGRIPPE / VAARDIGHEDE is one objective, word for word. The book prints three components per term (LUISTER EN PRAAT (MONDELING), LEES EN KLANKE, SKRYF); to match the other Grade 1-3 plans, LEES EN KLANKE is split into KLANKE and LEES, and SKRYF into SKRYF and HANDSKRIF, by the printed sub-headings. Each topic's note gives the component it is printed under; its hours are the whole component's suggested contact time. An objective's concept is the printed sub-heading above it, plus the printed weeks where the book gives them (for example 'Week 1 - 5'). Teacher guidance paragraphs, sub-headings with no bullets of their own, the assessment suggestions and the recommended resources are in the 'Weekly notes (not imported)' sheet, word for word. Is this split useful?",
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
    area: "Week bands differ by term",
    issue:
      "LUISTER EN PRAAT is printed in two week bands in Terms 1 and 4 (Week 1 - 5, Week 6 - 10) but three in Terms 2 and 3 (Week 1 - 3, Week 4 - 6, Week 7 - 10). Kept as printed.",
    where: "Terms 2 and 3, LUISTER EN PRAAT",
  },
  {
    area: "Resources page",
    issue:
      "The recommended texts and resources for the year are printed on PDF page 131 (printed 126), after Term 4. They are in the weekly notes with Term 4.",
    where: "Weekly notes (not imported) sheet",
  },
  {
    area: "Afrikaans not yet reviewed",
    issue:
      "The Afrikaans is copied as printed and has not been checked by a first-language Afrikaans Foundation Phase teacher.",
    where: "Whole plan",
  },
];
