/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Social Sciences
 * (Geography), Grade 6 (English), from docs/sources/2023-24_ATP_Social_Sciences_Grade_6.pdf (pages 1-4).
 *
 * No 2026 ATP for Grade 6 Social Sciences was on the DBE website when this was made, so the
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
  documentName: "2023/24 Annual Teaching Plans: Social Sciences (Geography): Grade 6",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Social_Sciences_Grade_6.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Social Sciences (Geography)",
  subjectCode: "SSG",
  grade: 6,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "SSG-G6-T1-01",
    term: 1,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Map skills",
    atpPages: "1",
    note: "(Focus: World)",
    objectives: [
      {
        concept: "Week 1",
        text: "Orientation of learners for Grade 6: Welcome learners to Grade 6 Geography/Social Sciences as a subject\nRevise concepts from the content of Grade 5, Term 1, e.g. the globe, the position of the equator, north and south poles, points of a compass and eight directions from a fixed point\nIntroduction to the topic: Map skills",
        atpPage: 1,
      },
      {
        concept: "Week 2",
        text: "Atlases, global statistics and current events\nThe different kinds of information provided in an atlas\nHow the content page of an atlas is organised",
        atpPage: 1,
      },
      {
        concept: "Week 3: Latitude and longitude",
        text: "Latitude and longitude on a globe (degrees)\nThe concept of a hemisphere:\nThe northern and southern hemispheres are divided by the equator\nThe eastern and western hemispheres are divided by the Greenwich Meridian and 180º longitude",
        atpPage: 1,
      },
      {
        concept: "Week 4: Latitude and longitude",
        text: "Any place on the globe is in two hemispheres: North or south and east or west\nLocation of South Africa in southern and eastern hemispheres",
        atpPage: 1,
      },
      {
        concept: "Week 5: Latitude and longitude",
        text: "Latitude and longitude on a map (degrees): From a globe to a flat map\nLocate selected countries and cities in degrees of latitude and longitude\nLocate major current events or places in the news on a map NB: this should be ongoing throughout the year",
        atpPage: 1,
      },
      {
        concept: "Week 6: Scale",
        text: "Concept of scale\nSmall and large-scale maps: Different scale for different maps: From world maps to street maps",
        atpPage: 1,
      },
      {
        concept: "Week 7: Scale",
        text: "Line scales\nWord scales\nMeasuring straight-line distances between cities on a map",
        atpPage: 1,
      },
      {
        concept: "Week 8: Scale",
        text: "Measuring straight-line distances between cities on a map",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G6-T1-02",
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
    code: "SSG-G6-T1-03",
    term: 1,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "1",
    note: "Test: map skills\n40 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G6-T2-01",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Trade",
    atpPages: "2",
    note: "(Focus: South Africa and the world)",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nTrade (Focus: South Africa and the world)",
        atpPage: 2,
      },
      {
        concept: "Week 2: Why people trade",
        text: "Trade as the exchange of goods: Buying and selling of goods for money\nExports and imports between South Africa and the world",
        atpPage: 2,
      },
      {
        concept: "Week 3: What people trade",
        text: "Goods: Raw materials (primary products)\nManufactured goods (secondary products)\nSkills and services",
        atpPage: 2,
      },
      {
        concept: "Week 4: Resources and their value",
        text: "Values of selected raw materials and manufactured goods",
        atpPage: 2,
      },
      {
        concept: "Week 5: Resources and their value",
        text: "Case study: From cocoa to chocolate",
        atpPage: 2,
      },
      {
        concept: "Week 6: Resources and their value",
        text: "Case study: From gold to jewellery",
        atpPage: 2,
      },
      {
        concept: "Week 7: Fair trading",
        text: "Concepts of unfair and fair trade\nThe human cost of unfair trade: Work and exploitation",
        atpPage: 2,
      },
      {
        concept: "Week 8: Fair trading",
        text: "Fair trade: Case of a positive project",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G6-T2-02",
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
    code: "SSG-G6-T2-03",
    term: 2,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "2",
    note: "Controlled test: Source based questions and paragraph writing\nTerm1 content: 15 marks\nTerm 2 content: 25 marks\nTotal marks: 40",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G6-T3-01",
    term: 3,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Climate and vegetation around the world",
    atpPages: "3",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nClimate and vegetation around the world\nLink the revision to Grade 5, Term 3’s topic:\nThe difference between climate and weather",
        atpPage: 3,
      },
      {
        concept: "Week 2: Climate around the world",
        text: "The difference between climate and weather\nHot, mild and cold climates of the world, including temperature maps of January and July",
        atpPage: 3,
      },
      {
        concept: "Week 3: Climate around the world",
        text: "Wet and dry areas of the world, including annual rainfall map",
        atpPage: 3,
      },
      {
        concept: "Week 4: Tropical rainforests",
        text: "Location on earth\nClimate: Temperature and rainfall patterns (monthly averages)",
        atpPage: 3,
      },
      {
        concept: "Week 5: Tropical rainforests",
        text: "Natural vegetation and wildlife in a rainforest\nDeforestation: Reasons and consequences with a case study",
        atpPage: 3,
      },
      {
        concept: "Week 6: Hot deserts",
        text: "Location on earth\nClimate: Temperature and rainfall patterns (monthly averages)",
        atpPage: 3,
      },
      {
        concept: "Week 7: Hot deserts",
        text: "Natural vegetation and wildlife in a desert\nHow people live in a desert: Examples of lifestyles",
        atpPage: 3,
      },
      {
        concept: "Week 8: Coniferous forests",
        text: "Location on earth\nClimate: Temperature and rainfall patterns (monthly averages)",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G6-T3-02",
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
    code: "SSG-G6-T3-03",
    term: 3,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "3",
    note: "Test : Source-based questions and paragraph writing\nTest: 40 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G6-T4-01",
    term: 4,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "Population: Why people live where they do",
    atpPages: "4",
    note: "(Focus: South Africa and the world)",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic Population: Why people live where they do",
        atpPage: 4,
      },
      {
        concept: "Week 2: Why people live where they do (South Africa)",
        text: "Reasons for location of settlements, such as climate, vegetation and natural features",
        atpPage: 4,
      },
      {
        concept: "Week 3: Why people live where they do (South Africa)",
        text: "Reasons for location of settlements: Laws (past and present), resources and human activities (such as mining, fishing and trade)",
        atpPage: 4,
      },
      {
        concept: "Week 4: Why people live where they do (South Africa)",
        text: "Concept of “rural” and “urban”\nWhy people move from rural areas to towns and cities",
        atpPage: 4,
      },
      {
        concept: "Week 5: People and provinces in South Africa",
        text: "Population distribution and population density (concepts)\nPopulation distribution in South Africa on a distribution map",
        atpPage: 4,
      },
      {
        concept: "Week 6: People and provinces in South Africa",
        text: "Total population figures for each province (reading graphs)\nAverage population density for each province (reading graphs)",
        atpPage: 4,
      },
      {
        concept: "Week 7: Population around the world",
        text: "Population distribution around the world\nMajor cities and their population sizes (map).\nCase study of a major city to highlight the reasons for its location",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G6-T4-02",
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
    code: "SSG-G6-T4-03",
    term: 4,
    weeks: "9-10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "4",
    note: "Controlled test: Source-based questions and paragraph writing\nTerm 3 content: 15 marks\nTerm 4 content: 25 marks\nTotal: 40 marks",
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
    text: "Test: map skills\n40 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 1,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Read and use sources in order to assimilate information\n– Use information to describe, explain and answer questions about places\n– Identify and extract information from visual sources such as maps\n– Cross-reference information using different sources\n– Use and draw maps (street maps)\n– Provide reasoned explanations\n– Use and draw maps.",
  },
  {
    term: 1,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Atlas globe, world map, newspapers, magazines, ruler, 360º protractor\n– YouTube /internet (Google Earth)",
  },
  {
    term: 1,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
  {
    term: 2,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 2,
    text: "Controlled test:\nTerm 1: 15 marks\nTerm 2: 25 marks\n40 marks\nSource-based questions and paragraph writing Low order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 2,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Read and use sources in order to assimilate information\n– Identify and extract information from visual sources such as maps\n– Use information to describe, explain and answer questions about places\n– Provide reasoned explanations\n– Cross-reference information using different sources",
  },
  {
    term: 2,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Atlas, newspaper/magazine articles on trade\n– YouTube\n– Daily goods for practical exchange activities\n– Tables and graphs for data handling",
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
    text: "Test: source-based questions and paragraph writing\n40 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 3,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Identify and extract information from visual sources such as maps, tables and graphs\n– Use information to describe, explain and answer questions about places\n– Read and use sources in order to assimilate information\n– Cross-reference information using different sources\n– Provide reasoned explanations",
  },
  {
    term: 3,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Atlas, world maps to show annual rainfall and summer and winter temperatures, graphs with monthly temperature and rainfall data\n– Photographs of vegetation types, photographs of people in their environments\n– You Tube, internet",
  },
  {
    term: 3,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet.\n– Informal assessment should be source-based",
  },
  {
    term: 4,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 9-10",
    atpPage: 4,
    text: "Controlled test\nTerm 3 content: 15 marks\nTerm 4 content: 25 mars\n40 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 4,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Identify and extract information from visual sources such as maps, tables and graphs\n– Cross-reference information using different sources\n– Read and use sources to assimilate information\n– Use information to describe, explain and answer questions about places\n– Identify and extract information from visual sources such as photographs\n– Write in a structured way: Writing coherent sentences\n– Provide reasoned explanations",
  },
  {
    term: 4,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Atlas, world maps to show annual rainfall and summer and winter temperatures, graphs with monthly temperature and rainfall data\n– Photographs of vegetation types, photographs of people in their environments\n– You Tube, internet",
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
      "No 2026 ATP for Grade 6 Social Sciences was on the DBE website when this was made, so the 2023/24 ATP is used. Every topic cites it.",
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
      'The Term 4 week grid says "Term 4 content: 25 mars" (marks). This is in the not-imported notes only.',
    where: "Weekly notes, Term 4",
  },
];
