/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Social Sciences
 * (Geography), Grade 5 (English), from docs/sources/2023-24_ATP_Social_Sciences_Grade_5.pdf (pages 1-4).
 *
 * No 2026 ATP for Grade 5 Social Sciences was on the DBE website when this was made, so the
 * most recent official plan (2023/24) is used. It is clearly labelled as such.
 *
 * The plan has one page per term, laid out per week (Week 1 ... Week 11):
 * - Topic = the "CAPS TOPIC" of the term (its "Focus" line is the topic note).
 * - Objectives = the "CONTENT AND CONCEPTS" cell of each week (or group of weeks), word for
 *   word; the concept lists the week(s) and the headings printed above that cell. A cell printed
 *   the same in several weeks is stored once. Bullets stay on new lines starting with "– ".
 * - "Revision and consolidation" and formal assessment are rows of their own, not topics. The
 *   formal assessment note is the "SBA (FORMAL ASSESSMENT)" row.
 * - Skills and values, resources, informal assessment and the mark breakdown in the week grid
 *   are in WEEKLY_NOTES (spreadsheet only, not imported).
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by extracting the PDF tables with a script, checking pages by hand against the page
 * images, and checking by script that every line appears in the PDF. Where a cell's line breaks
 * are unclear in the PDF, they were judged (see FLAGS). This file is only used to build the
 * review spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2023/24 Annual Teaching Plans: Social Sciences (Geography): Grade 5",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Social_Sciences_Grade_5.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Social Sciences (Geography)",
  subjectCode: "SSG",
  grade: 5,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "SSG-G5-T1-01",
    term: 1,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Map skills",
    atpPages: "1",
    note: "(Focus: Africa)",
    objectives: [
      {
        concept: "Week 1",
        text: "Orientation of learners to Grade 5:\nWelcome learners to Grade 5 Geography/Social Sciences\nExplain the programme of assessment (formal and informal)\nRevise concepts from Grade 4: compass directions\nIntroduction to the topic:\nMap skills",
        atpPage: 1,
      },
      {
        concept: "Week 2: World map and compass directions",
        text: "Position of equator, north and south poles on a globe\nThe seven continents\nEight points on the compass: N/S/E/W/NE/NW/SE/SW\nEight directions from a fixed point on a world map",
        atpPage: 1,
      },
      {
        concept: "Week 3: Africa our continent (oceans, countries and main cities)",
        text: "Position of Africa on a world map and globe\nOceans around Africa (names and location)\nConcepts of countries, capital cities and borders between countries (including physical features like rivers and lakes)\nCountries of Africa: Locations to be incorporated in all content",
        atpPage: 1,
      },
      {
        concept: "Week 4: Africa our continent (oceans, countries and main cities)",
        text: "Features on a physical map: High and low areas, rivers, lakes\nWays of showing height above sea level on a physical map\nLocation on a map",
        atpPage: 1,
      },
      {
        concept: "Week 5: Africa our continent (oceans, countries and main cities)",
        text: "Countries of Africa: Landlocked or with a coastline, north, south or on equator\nMadagascar: A country and an island\nZanzibar: An island of Tanzania\nBig cities of Africa: Cairo, Lagos, Johannesburg, Nairobi",
        atpPage: 1,
      },
      {
        concept: "Week 6: Physical map of Africa",
        text: "South Africa’s neighbours (Botswana, Lesotho, Mozambique, Namibia, Swaziland, Zimbabwe)\nCapital cities of South Africa and neighbouring countries",
        atpPage: 1,
      },
      {
        concept: "Week 7: Physical map of Africa",
        text: "Africa’s highest mountains: Kilimanjaro and Mount Kenya\nAfrica’s largest lakes: Lake Victoria, Lake Tanganyika, Lake Malawi",
        atpPage: 1,
      },
      {
        concept: "Week 8: Physical map of Africa",
        text: "Africa’s great rivers: Nile, Niger, Congo, Zambezi, Limpopo, Gariep-Orange\nSouthern Africa’s famous waterfalls: Victoria, Maletsunyane\nAfrica’s great deserts: The Sahara and the Namib",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T1-02",
    term: 1,
    weeks: "9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "1",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T1-03",
    term: 1,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "1",
    note: "Test: Source-based and paragraph questions\n30 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T2-01",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Physical features of South Africa",
    atpPages: "2",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nPhysical features of South Africa",
        atpPage: 2,
      },
      {
        concept: "Week 2: South Africa from above (physical map)",
        text: "High places and low places (review ‘sea level’ and ‘height above sea level’)\nCoastal plain, escarpment, plateau (concepts and location of features in South Africa)",
        atpPage: 2,
      },
      {
        concept: "Week 3: South Africa from above (physical map)",
        text: "Location of the Highveld, Lowveld, Great Karoo, Little Karoo, Kalahari and Namaqualand\nPhysical features of South Africa\nMountains, mountain ranges, valleys and hills, rivers, waterfall, coastlines: capes and bays",
        atpPage: 2,
      },
      {
        concept: "Week 4: Physical features of South Africa",
        text: "Location of main physical features in own province\nLocation of selected physical features in South Africa, such as Table Mountain, the uKhahlamba-Drakensberg, Waterberg, Lake St. Lucia, Augrabies Falls, Cape Point, Algoa Bay.",
        atpPage: 2,
      },
      {
        concept: "Week 5: Rivers",
        text: "Where rivers begin and end: Directions of flow from high areas to the sea\nConcept of river systems: tributaries and catchment areas",
        atpPage: 2,
      },
      {
        concept: "Week 6: Rivers",
        text: "Main rivers of South Africa: Identifying the sources, major tributaries and directions of flow (map)",
        atpPage: 2,
      },
      {
        concept: "Week 7: Physical features and human activities",
        text: "Links between physical features, where people live and what they do (human activities)",
        atpPage: 2,
      },
      {
        concept: "Week 8: Physical features and human activities",
        text: "Ways in which human activities change the landscapes: Case study of the impact of dams on the physical environment",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T2-02",
    term: 2,
    weeks: "9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "2",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T2-03",
    term: 2,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "2",
    note: "Controlled test: source based and paragraph question\nTerm 1: 10 marks\nTerm 2: 20 marks\nTotal: 30 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T3-01",
    term: 3,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Weather, climate and vegetation of South Africa",
    atpPages: "3",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nWeather, climate and vegetation of South Africa",
        atpPage: 3,
      },
      {
        concept: "Week 2: Weather",
        text: "Elements of weather: Temperature, wind, cloud cover, rainfall\nPrecipitation: Rain, hail, snow\nHow temperature and rain can be measured: Instruments and units of measurement",
        atpPage: 3,
      },
      {
        concept: "Week 3: Weather",
        text: "Determining and describing wind direction\nWeather maps in the media (newspaper and television)\nHow weather affects the daily lives of people",
        atpPage: 3,
      },
      {
        concept: "Week 4: Observing and recording the weather (independent project)",
        text: "Observe and record the weather over a two-week period\nReport on temperatures, cloud cover, precipitation and wind using terms such as hot, warm, cold, cool, cloudy, partly cloudy, clear, dry, wet, windy",
        atpPage: 3,
      },
      {
        concept: "Week 5: Observing and recording the weather (independent project)",
        text: "Include observations of wind direction and weather patterns over the period of observation\nObserve and comment on how weather affects the daily lives of people",
        atpPage: 3,
      },
      {
        concept: "Week 6: Rainfall",
        text: "Rainfall in South Africa: Distribution maps\nRainfall patterns: Summer, winter, all year (maps and bar graphs for selected places)",
        atpPage: 3,
      },
      {
        concept: "Week 7: Climate",
        text: "Difference between climate and weather\nDifferent kinds of climate in South Africa (hot, warm, cold, cool, dry, wet, humid)",
        atpPage: 3,
      },
      {
        concept: "Week 8: Natural vegetation",
        text: "Concept of natural vegetation\nLinks between natural vegetation and climate: Examples of plants and adaptations to climate around South Africa",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T3-02",
    term: 3,
    weeks: "9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "3",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T3-03",
    term: 3,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "3",
    note: "Project: observing and recording weather\n30 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T4-01",
    term: 4,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "Minerals and mining in South Africa",
    atpPages: "4",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic: Minerals and mining in South Africa\nMinerals as non-renewable resources\nMain minerals mined in South Africa, such as gold, diamonds and coal, and their uses",
        atpPage: 4,
      },
      {
        concept: "Week 2: Mineral and coal resources of South Africa",
        text: "Coal as a non-renewable resource\nHow coal is formed\nUses of coal",
        atpPage: 4,
      },
      {
        concept: "Week 3: Mineral and coal resources of South Africa",
        text: "Location of mineral and coal mines and links to settlement patterns (map)",
        atpPage: 4,
      },
      {
        concept: "Week 4: Mining and the environment",
        text: "Concept of mining\nWays of mining: Open pit, surface mining and shaft and deep level mining",
        atpPage: 4,
      },
      {
        concept: "Week 5: Mining and the environment",
        text: "Impact of mining on the environment: Examples to include pollution (water and air)",
        atpPage: 4,
      },
      {
        concept: "Week 6: Mining and the environment",
        text: "Impact of mining on the environment: Examples to include the destruction of vegetation and wildlife\nWaste and waste disposal",
        atpPage: 4,
      },
      {
        concept: "Week 7: Mining and people",
        text: "Challenges of working in a deep gold mine, such as ventilation, heat, rock falls, dust\nHealth and safety risks for miners\nRules to protect the health and safety of miners",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T4-02",
    term: 4,
    weeks: "8",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "4",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G5-T4-03",
    term: 4,
    weeks: "9-10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "4",
    note: "Controlled test: source-based and paragraph questions\nTerm 1: 10 marks\nTerm 2: 20 marks\nTotal: 30 marks",
    objectives: [],
    priorKnowledge: [],
  },
];

/** Skills, resources, informal assessment and mark breakdowns: for reviewers, not imported. */
export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 1,
    text: "Test: Map skills\n30 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 1,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Read and use sources in order to assimilate information\n– Use information to describe, explain and answer questions about places\n– Cross-reference information using different sources\n– Identify and extract information from visual sources such as maps\n– Use and draw maps\n– Provide reasoned explanations",
  },
  {
    term: 1,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 1,
    text: "– World map, globe, political and physical maps of Africa (may be combined onto one map)\n– Photos of African landscapes\n– Compass",
  },
  {
    term: 1,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
  {
    term: 2,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 2,
    text: "Controlled test\nTerm 1: 10 marks\nTerm 2: 20 marks\nSource-based and paragraph question\nTotal marks: 30\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 2,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Read and use sources in order to assimilate information\n– Identify and extract information from visual sources such as maps\n– Use information to describe, explain and answer questions about places\n– Provide reasoned explanations\n– Cross-reference information using different sources\n– Identify and extract information from visual sources such as photographs\n– Write in a structured way: Writing coherent sentences",
  },
  {
    term: 2,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Photographs of rivers, mountains, coastlines and other landscapes in South Africa\n– Pictures to show human activity in different physical environments\n– Physical map of South Africa",
  },
  {
    term: 2,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Corrections on Term 1 assessment\n– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
  {
    term: 3,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 3,
    text: "Project: observing and recording weather\n30 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 3,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Cross-reference information using different sources\n– Read and use sources to assimilate information\n– Use information to describe, explain and answer questions about places\n– Identify and extract information from visual sources such as maps, tables and graphs\n– Identify and extract information from visual sources such as photographs\n– Write in a structured way: Writing coherent sentences\n– Provide reasoned explanations",
  },
  {
    term: 3,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Rain gauge, thermometer, windsock or wind vane\n– Atlas with temperature and rainfall maps of South Africa\n– Photographs of different kinds of natural vegetation in South Africa\n– Rainfall statistics/graphs",
  },
  {
    term: 3,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
  {
    term: 4,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 9-10",
    atpPage: 4,
    text: "Test: source-based and paragraph questions Term 3: 10 Marks\nTerm 4: 20 Marks\nTotal: 30 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 4,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Read and use sources in order to assimilate information\n– Use information to describe, explain and answer questions about places\n– Identify and extract information from visual sources such as maps, tables and graphs\n– Provide reasoned explanations\n– Cross-reference information using different sources\n– Write in a structured way: Writing coherent sentences",
  },
  {
    term: 4,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Map of South Africa to show distribution of main minerals across provinces\n– Pictures to illustrate all sections of the topic",
  },
  {
    term: 4,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet.\n– Informal assessment should be source-based",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 ATP for Grade 5 Social Sciences was on the DBE website when this was made, so the 2023/24 ATP is used. Every topic cites it.",
    where: "Source sheet",
  },
  {
    area: "CAPS cross-check not done",
    issue:
      "The Social Sciences CAPS (2011) has not been compared with this plan yet, so CAPS columns are empty and any differences in term placement between CAPS and the ATP are not yet known.",
    where: "Topics sheet, CAPS columns",
  },
  {
    area: "Our choice: two subjects",
    issue:
      'The plan has Geography pages and History pages for every term. We load them as two subjects, "Social Sciences (Geography)" and "Social Sciences (History)" (as the page titles print them), so children see each part on its own. The History part is in its own spreadsheet. Should it be one subject instead?',
    where: "Source sheet",
  },
  {
    area: "Our choice: one objective per week cell",
    issue:
      'The plan is laid out per week. Each "Content and concepts" cell is one objective, with the week(s) and the headings above it as the concept. Line breaks inside a cell were judged from the layout (the PDF does not always make clear where one point ends); words are exactly as printed. A cell printed the same in several weeks is stored once.',
    where: "Objectives sheet",
  },
  {
    area: "Hours not given",
    issue:
      'This plan gives weeks but no hours, so Hours says "Not given in this ATP". Weeks are the printed week numbers.',
    where: "Topics sheet, Hours",
  },
  {
    area: "Week 1 introductions kept",
    issue:
      'Week 1 cells usually hold orientation, revision of the previous grade, an introduction to the topic and "Baseline assessment". They are copied as objectives like the rest. Should children see them in the app?',
    where: "Objectives sheet: Week 1 rows",
  },
  {
    area: "Not imported",
    issue:
      'Skills and values, resources, informal assessment and the mark breakdown in the week grid ("Low order: 30%" etc.) are copied to the "Weekly notes (not imported)" sheet for reviewers. Should any of it be shown in the app?',
    where: "Weekly notes (not imported) sheet",
  },
  {
    area: "Possible misprint",
    issue:
      'The Term 4 SBA row says "Term 1: 10 marks / Term 2: 20 marks" although the week grid says Term 3 and Term 4. Copied as printed.',
    where: "SSG-G5-T4 SBA row, ATP p.4",
  },
];
