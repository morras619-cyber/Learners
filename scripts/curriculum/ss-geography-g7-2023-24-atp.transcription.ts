/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Social Sciences
 * (Geography), Grade 7 (English), from docs/sources/2023-24_ATP_Social_Sciences_Grade_7.pdf (pages 1-4).
 *
 * No 2026 ATP for Grade 7 Social Sciences was on the DBE website when this was made, so the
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
  documentName: "2023/24 Annual Teaching Plans: Social Sciences (Geography): Grade 7",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Social_Sciences_Grade_7.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx",
  subject: "Social Sciences (Geography)",
  subjectCode: "SSG",
  grade: 7,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "SSG-G7-T1-01",
    term: 1,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "Map skills",
    atpPages: "1",
    note: "(Focus: the world)",
    objectives: [
      {
        concept: "Week 1",
        text: "Orientation of learners for Grade 7: Welcome learners to Grade 6 Geography/Social Sciences as a subject\nExplain the programme of assessment (formal and informal)\nRevise concepts from the Intermediate Phase – Grade 5: Eight points of the compass\nGrade 6: Latitude and longitude (degrees)",
        atpPage: 1,
      },
      {
        concept: "Week 2",
        text: "Current events\nPlaces in the news on a world map (ongoing throughout the year)\nLatitude and longitude of places in the news (review location in degrees)\nSketching maps and explaining routes\nDetermining and showing compass directions on a local sketch map",
        atpPage: 1,
      },
      {
        concept: "Week 3",
        text: "Local maps and street maps\nUsing an index and grid to locate places in a street guide (use a local map showing places of interest in the local area, where possible)\nStreet maps or Google Maps",
        atpPage: 1,
      },
      {
        concept: "Week 4: Sketching maps and explaining routes",
        text: "Sketching maps to show the route from one place to another\nExplaining a route verbally (include estimating distances)",
        atpPage: 1,
      },
      {
        concept: "Week 5: Sketch a map of a local area (project)",
        text: "Drawing a sketch of a map or maps of own area:***.\n– Include symbols, key and scale\n– Record own observations of land use and kinds of vegetation\n– Show eight cardinal compass directions",
        atpPage: 1,
      },
      {
        concept: "Week 6: Distance and scale",
        text: "Line scales and word scales (review from Grade 6)\nDifferent scales for different maps: Small and large-scale maps (review from Grade 6)",
        atpPage: 1,
      },
      {
        concept: "Week 7: Distance and scale",
        text: "Calculating distances on maps (direct routes):\n– Use the scale to estimate distances on a given map\n– Check estimates with accurate measurement",
        atpPage: 1,
      },
      {
        concept: "Week 8: Distance and scale",
        text: "Calculating distances on maps (indirect routes):\n– Use the scale to estimate distances on a given map\n– Check estimates with accurate measurement",
        atpPage: 1,
      },
      {
        concept: "Week 9: Distance and scale",
        text: "Measuring indirect distances on a street map (string and a line scale)\nCalculating distances on maps (direct and indirect routes):\n– Use the scale to estimate distances on a given map\n– Check estimates with accurate measurement",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T1-02",
    term: 1,
    weeks: "10",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "1",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T1-03",
    term: 1,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "1",
    note: "Project: Local maps\nMarks: 50",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T2-01",
    term: 2,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "Volcanoes, earthquakes and floods",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 1-2: Structure of the earth",
        text: "Core, mantle, crust\nHow the crust moves: Introduction to tectonic plates and plate movements",
        atpPage: 2,
      },
      {
        concept: "Week 3: Volcanoes",
        text: "Location of volcanoes around the world (map)\nWhy volcanoes occur",
        atpPage: 2,
      },
      {
        concept: "Week 4: Earthquakes",
        text: "Location of earthquakes around the world (map)\nCauses of earthquakes: Link back to plate movements",
        atpPage: 2,
      },
      {
        concept: "Week 5: Earthquakes",
        text: "Effects of earthquakes, including injury and loss of life, disease, displacement of people, damage to infrastructure, fires and tsunamis",
        atpPage: 2,
      },
      {
        concept: "Week 6: Earthquakes",
        text: "Reducing the impact: Preparing for and responding to earthquakes",
        atpPage: 2,
      },
      {
        concept: "Week 7: Floods",
        text: "Causes of floods: Unusually heavy rain, environmental factors (such as farming, settlement, fires and loss of vegetation) and earthquakes (tsunamis)",
        atpPage: 2,
      },
      {
        concept: "Week 8: Floods",
        text: "Effects of floods, including injury and loss of life; disease; displacement of people; soil erosion; damage to fields, buildings and infrastructure",
        atpPage: 2,
      },
      {
        concept: "Week 9: Floods",
        text: "Reducing the impact: Preparing for and responding to floods\nCase study of a selected flood",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T2-02",
    term: 2,
    weeks: "10",
    hours: HOURS,
    kind: "revision",
    title: "Revision and assessment",
    atpPages: "2",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T2-03",
    term: 2,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "2",
    note: "Controlled test:\nTerm 1: 15 marks\nTerm 2: 35 marks\nMap skills, source-based and paragraph writing\nTotal: 50 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T3-01",
    term: 3,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Population growth and change",
    atpPages: "3",
    objectives: [
      {
        concept: "Week 1: Population concepts",
        text: "Birth rates, death rates and population growth rates",
        atpPage: 3,
      },
      {
        concept: "Week 2: Population concepts",
        text: "Infant mortality rates Life expectancy",
        atpPage: 3,
      },
      {
        concept: "Week 3: World population growth",
        text: "Pattern of world population growth from 1 AD to present day (interpreting a line graph)",
        atpPage: 3,
      },
      {
        concept: "Week 4: Developments that have affected population growth",
        text: "Widespread illnesses such as HIV and AIDS, tuberculosis, malaria and diarrhoea",
        atpPage: 3,
      },
      {
        concept: "Week 5: Developments that have affected population growth",
        text: "Pandemics of the past: Spanish flu\nCompare the Spanish flu pandemic to the COVID-19 pandemic\nNOTE: COVID-19 is not examinable)",
        atpPage: 3,
      },
      {
        concept: "Week 6: Developments that have affected population growth",
        text: "Economic status Conflict and wars",
        atpPage: 3,
      },
      {
        concept: "Week 7: Developments that have affected population growth",
        text: "Scientific developments, such as increased understanding and control of disease and infection; improved sanitation; canned food and refrigeration",
        atpPage: 3,
      },
      {
        concept: "Week 8: Developments that have affected population growth",
        text: "Improved healthcare",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T3-02",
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
    code: "SSG-G7-T3-03",
    term: 3,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "3",
    note: "Test: Data-handling, case study and paragraph writing\n50 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T4-01",
    term: 4,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "Natural resources and conservation in South Africa",
    atpPages: "4",
    objectives: [
      {
        concept: "Week 1: Natural resources",
        text: "Natural resources on earth, including water, air and soil\nUse and abuse of selected examples",
        atpPage: 4,
      },
      {
        concept: "Week 2: Management of resources",
        text: "Concept of conservation, including reasons for conservation",
        atpPage: 4,
      },
      {
        concept: "Week 3: Management of resources",
        text: "Conservation areas (including marine reserves):\n– Purpose and location\n– Case study of a selected area",
        atpPage: 4,
      },
      {
        concept: "Week 4: Management of resources",
        text: "Community conservation projects – examples\nEco-tourism – examples",
        atpPage: 4,
      },
      {
        concept: "Week 5: Water in South Africa",
        text: "Who uses South Africa’s water (pie chart of water users)",
        atpPage: 4,
      },
      {
        concept: "Week 6: Water in South Africa",
        text: "Availability of water and requirement in South Africa",
        atpPage: 4,
      },
      {
        concept: "Week 7: Water in South Africa",
        text: "River health and the care of catchment areas",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T4-02",
    term: 4,
    weeks: "8-9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "4",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G7-T4-03",
    term: 4,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "4",
    note: "End-of-year examination\nTerm 3 content: 15 marks\nTerm 4 content: 35 marks\nTotal: 50 marks",
    objectives: [],
    priorKnowledge: [],
  },
];

/** Skills, resources, informal assessment and mark breakdowns: for reviewers, not imported. */
export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Formal assessment (week grid)",
    weeks: "Week 11",
    atpPage: 1,
    text: "Project: local maps\n50 marks",
  },
  {
    term: 1,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Read and use sources in order to assimilate information\n– Use information to describe, explain and answer questions about places\n– Identify and extract information from visual sources such as maps\n– Provide reasoned explanations\n– Cross-reference information using different sources\n– Use and draw maps (street maps)",
  },
  {
    term: 1,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Globe, world map\n– Newspapers, magazines\n– Ruler, 360º protractor\n– YouTube videos\n– Internet (Google Earth)",
  },
  {
    term: 1,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Oral assessment: Simple questions and answers.\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet.\n– Informal assessment should be source-based",
  },
  {
    term: 2,
    kind: "Formal assessment (week grid)",
    weeks: "Week 11",
    atpPage: 2,
    text: "Controlled test:\nTerm 1: 15 marks\nTerm 2: 35 marks\nMap skills, source-based and paragraph writing Total: 50 marks",
  },
  {
    term: 2,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Identify and extract information from visual sources such as photographs\n– Draw maps, sketches and simple illustrations\n– Write in a structured way: writing coherent sentences\n– Provide reasoned explanations",
  },
  {
    term: 2,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Atlas, globe, world map\n– Relevant newspaper/magazine articles\n– YouTube videos\n– Internet (Google Earth)",
  },
  {
    term: 2,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Oral assessment: Simple questions and answers.\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
  {
    term: 3,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 3,
    text: "Test: Data-handling, case study and paragraph writing\n50 marks",
  },
  {
    term: 3,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Read and use sources to assimilate information\n– Use information to describe, explain and answer questions about places\n– Identify and extract information from visual sources such as photographs\n– Draw maps, sketches and simple illustrations\n– Write in a structured way: writing coherent sentences\n– Provide reasoned explanations",
  },
  {
    term: 3,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Atlas, globe, world map\n– Relevant newspaper/magazine articles\n– YouTube videos\n– Internet (Google Earth)",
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
    weeks: "Weeks 10-11",
    atpPage: 4,
    text: "Examination\nTerm 3 content: 15 marks\nTerm 4 content: 35 marks\nSource-based and paragraph writing\nTotal marks: 50",
  },
  {
    term: 4,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Read and use sources to assimilate information\n– Use information to describe, explain and answer questions about places\n– Identify and extract information from visual sources such as photographs\n– Draw maps, sketches and simple illustrations.\n– Write in a structured way: Writing coherent sentences\n– Provide reasoned explanations",
  },
  {
    term: 4,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Atlas, globe\n– World map\n– Newspapers/magazines\n– Ruler360º protractor\n– YouTube videos\n– Internet (Google Earth)",
  },
  {
    term: 4,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Oral assessment: Simple questions and answers.\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 ATP for Grade 7 Social Sciences was on the DBE website when this was made, so the 2023/24 ATP is used. Every topic cites it.",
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
      'Term 1 Week 1 of this Grade 7 plan says "Welcome learners to Grade 6 Geography/Social Sciences as a subject". Week 5 says "own area:***." with no footnote. Copied as printed.',
    where: "SSG-G7-T1-01, ATP p.1",
  },
  {
    area: "Possible misprint",
    issue:
      'Term 3 Week 5 ends "NOTE: COVID-19 is not examinable)" with no opening bracket. Copied as printed.',
    where: "SSG-G7-T3-01, ATP p.3",
  },
  {
    area: "Repeated cell",
    issue:
      'Term 2 Weeks 1 and 2 print the same text ("Structure of the earth"); it is stored once as Weeks 1-2. Term 2 Week 10 is "Revision and assessment" (other terms: "Revision and consolidation").',
    where: "SSG-G7-T2, ATP p.2",
  },
];
