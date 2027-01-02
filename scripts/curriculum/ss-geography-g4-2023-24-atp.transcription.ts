/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Social Sciences
 * (Geography), Grade 4 (English), from docs/sources/2023-24_ATP_Social_Sciences_Grade_4.pdf (pages 1-4).
 *
 * No 2026 ATP for Grade 4 Social Sciences was on the DBE website when this was made, so the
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
  documentName: "2023/24 Annual Teaching Plans: Social Sciences (Geography): Grade 4",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Social_Sciences_Grade_4.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Social Sciences (Geography)",
  subjectCode: "SSG",
  grade: 4,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "SSG-G4-T1-01",
    term: 1,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Places where people live (settlements)",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 1",
        text: "Orientation of learners to Grade 4:\nWelcome learners to Grade 4 Social Sciences (Geography) as a subject.\nExplain the programme of assessment (formal and informal).\nManage the transition from Foundation Phase to Intermediate Phase.\nIntroduction to the topic: Places where people live",
        atpPage: 1,
      },
      {
        concept: "Week 2: People and places",
        text: "Places to live in:\n– Farm\n– Village\n– Town\n– City",
        atpPage: 1,
      },
      {
        concept: "Week 3: People and places",
        text: "Work:\nJobs people do in different places\nBuildings in different places and their uses",
        atpPage: 1,
      },
      {
        concept: "Week 4: People and places",
        text: "Buildings such as houses, animal shelters, shops, schools, clinics, banks, offices, places of worship, factories, garages and train stations\nRoads and footpaths: how they are used within settlements",
        atpPage: 1,
      },
      {
        concept: "Week 5: Landmarks and explaining the way",
        text: "Identifying landmarks (natural and human made) and describing and drawing a short journey, such as the way to school",
        atpPage: 1,
      },
      {
        concept: "Week 6: Landmarks and explaining the way",
        text: "Explaining how to get from one place to another:\n– Left\n– Right\n– Straight\n– Landmarks and names of roads",
        atpPage: 1,
      },
      {
        concept: "Week 7: People and their needs",
        text: "What all people need:\n– Water\n– Food\n– Shelter",
        atpPage: 1,
      },
      {
        concept: "Week 8: People and their needs",
        text: "What all people need:\n– Health\n– Care\n– Energy",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G4-T1-02",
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
    code: "SSG-G4-T1-03",
    term: 1,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "1",
    note: "Test: source-based and paragraph writing\nMarks: 25",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G4-T2-01",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Map skills",
    atpPages: "2",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic: Map skills: side views and plan views\nSide views and views from above, such as a cup, hat, shoe, etc.\nPlan views, such as table, classroom, simple buildings, etc.\nPictures showing side views and plan views",
        atpPage: 2,
      },
      {
        concept: "Week 2: Symbols and keys",
        text: "– Symbols as simple pictures or letters\n– Symbols on a large-scale map\n– Keys as lists of symbols with their meanings on South African maps",
        atpPage: 2,
      },
      {
        concept: "Week 3: Symbols and keys",
        text: "Reading a map of a farm, village or part town using symbols and keys\nDrawing own map using symbols and a key",
        atpPage: 2,
      },
      {
        concept: "Week 4: Grid references",
        text: "Concept of alpha-numeric grid references\nReading and giving grid references on a simple large-scale map: north (N), south (S), east (E) and west (W) in a local area",
        atpPage: 2,
      },
      {
        concept: "Week 5: Compass directions",
        text: "Compass directions (N, S, E and W) on a map",
        atpPage: 2,
      },
      {
        concept: "Week 6: A map of South Africa",
        text: "Sea and land on a map: how this is shown\nNames of oceans along South Africa’s coastline",
        atpPage: 2,
      },
      {
        concept: "Week 7: A map of South Africa",
        text: "Provinces: names and locations on a map of South Africa",
        atpPage: 2,
      },
      {
        concept: "Week 8: A map of South Africa",
        text: "Main cities or towns of own province and location of own settlement",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G4-T2-02",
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
    code: "SSG-G4-T2-03",
    term: 2,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "2",
    note: "Controlled test: source-based and paragraph writing\nTopics to be assessed: Places where people live and Map skills\nMarks: 25",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G4-T3-01",
    term: 3,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Food and farming in South Africa",
    atpPages: "3",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nFood and farming in South Africa:\nPeople and food\nFood people eat: From plants and animals (classifying)",
        atpPage: 3,
      },
      {
        concept: "Week 2: People and food",
        text: "Ways people get their food:\n– Buying\n– Growing\n– Collecting\n– Fishing\n– Hunting",
        atpPage: 3,
      },
      {
        concept: "Week 3: Ways of farming",
        text: "Farming for self and family (subsistence farming)",
        atpPage: 3,
      },
      {
        concept: "Week 4: Ways of farming",
        text: "Farming crops and animals to sell (commercial farming)\nGrowing food in towns and cities",
        atpPage: 3,
      },
      {
        concept: "Week 5: Crop and stock farming",
        text: "Crop farming: important crops of South Africa\nCase study of fruit farming in South Africa",
        atpPage: 3,
      },
      {
        concept: "Week 6: Crop and stock farming",
        text: "Stock farming: large stock, small stock and poultry",
        atpPage: 3,
      },
      {
        concept: "Week 7: Crop and stock farming",
        text: "Case study of stock farming in South Africa",
        atpPage: 3,
      },
      {
        concept: "Week 8: Crop and stock farming",
        text: "Location of main crop and stock farming areas in South Africa (symbols on a map)",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G4-T3-02",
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
    code: "SSG-G4-T3-03",
    term: 3,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "3",
    note: "Test: source-based and paragraph writing\n25 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G4-T4-01",
    term: 4,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Water in South Africa",
    atpPages: "4",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nWater in South Africa: Uses of water\nDaily uses in personal lives",
        atpPage: 4,
      },
      {
        concept: "Week 2: Uses of water",
        text: "Other uses:\n– Farming\n– Factories\n– Mines\n– Electricity generation\n– Gardens\n– Recreation",
        atpPage: 4,
      },
      {
        concept: "Week 3: Water as a resource",
        text: "Salt water and fresh water on earth\nThe natural water cycle: from sea to land and back to sea Fresh water in nature:\n– Rain\n– Rivers\n– Streams\n– Wetlands\n– Lakes\n– Underground",
        atpPage: 4,
      },
      {
        concept: "Week 4: Water as a resource",
        text: "Storing water: why people need to store water\nWays of storing water:\n– Dams\n– Water tanks\n– Buckets\n– Pots",
        atpPage: 4,
      },
      {
        concept: "Week 5: How people get their water",
        text: "Rivers, streams and springs: people collecting and carrying water directly from natural sources",
        atpPage: 4,
      },
      {
        concept: "Week 6: How people get their water",
        text: "Boreholes and wells: getting water from underground",
        atpPage: 4,
      },
      {
        concept: "Week 7: How people get their water",
        text: "Trucks with water containers for places that do not have other sources",
        atpPage: 4,
      },
      {
        concept: "Week 8: How people get their water",
        text: "Taps: water travels along pipes from big dams to purification plants, reservoirs and finally to taps in communities, homes and other buildings",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSG-G4-T4-02",
    term: 4,
    weeks: "9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "4",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSG-G4-T4-03",
    term: 4,
    weeks: "10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "4",
    note: "Controlled test:\nSource-based and paragraph writing on the following topics:\nFood and farming in South Africa\nWater in South Africa\nMarks: 25",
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
    text: "Test:\nSource-based (21 marks)\nParagraph writing (4 marks)\n25 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 1,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Ask questions and identify issues\n– Discuss and listen with interest\n– Collect and refer to information (including newspapers, books and, where possible, websites)\n– Consider, synthesise and organise information\n– Make links between cause and effect, change and continuity\n– Acknowledge and appreciate diverse lifestyles and world views",
  },
  {
    term: 1,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Collections of pictures and photographs to show different kinds of settlements and settlement features\n– Drawings or field sketches that show directions\n– Stories about the lives of people in different settlements\n– Community members who have stories to tell.",
  },
  {
    term: 1,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 1,
    text: "– Oral assessment: simple question and answers\n– Homework/classwork/worksheets\n– Learners should be able to follow simple instructions, such as identifying different types of buildings, direction, using the concepts “left”, “right”, etc.",
  },
  {
    term: 2,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 2,
    text: "Controlled test: source-based and paragraph writing\nTerm 1: 10 marks\nTerm 2: 15 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 2,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Ask questions and identify issues\n– Discuss and listen with interest\n– Collect and refer to information (including newspapers, books and, where possible, websites)\n– Make links between cause and effect, change and continuity\n– Acknowledge and appreciate diverse lifestyles and world views\n– Use information to describe, explain and answer questions about people and places and the relationship between the two",
  },
  {
    term: 2,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Objects and pictures to show side and plan views\n– Compass\n– Blank maps: South Africa (with provinces)\n– Map of South Africa (political)\n– Globe (model of the world)\n– Map puzzles (where possible)",
  },
  {
    term: 2,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 2,
    text: "– Oral assessment: simple question and answers\n– Homework/classwork/worksheets.\n– Learners should be able to follow simple instructions, such as identifying different types of buildings, direction, using concepts left, right, etc.",
  },
  {
    term: 3,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 3,
    text: "Test:\nSource-based (21 marks)\nParagraph writing (4 marks)\n25 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 3,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Ask questions and identify issues\n– Discuss and listen with interest\n– Collect and refer to information (including newspapers, books and, where possible, websites)\n– Use information to describe, explain and answer questions about people and places and the relationship between the two\n– Acknowledge and appreciate diverse lifestyles and world views\n– Suggest solutions to problems",
  },
  {
    term: 3,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Pictures of different crops, animals and types of food that people eat\n– Photographs of people working on farms\n– Map of South Africa with provinces",
  },
  {
    term: 3,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 3,
    text: "– Oral assessment – simple question and answers\n– Homework/Classwork/ worksheets.\n– Learners should be able to follow simple instructions, such as identifying different types of buildings, direction, using concepts left, right, etc.",
  },
  {
    term: 4,
    kind: "Formal assessment (week grid)",
    weeks: "Week 10",
    atpPage: 4,
    text: "Controlled test:\nTerm 3: 10 marks\nTerm 4: 15 marks\n25 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 4,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Ask questions and identify issues\n– Discuss and listen with interest\n– Collect and refer to information (including newspapers, books and, where possible, websites)\n– Read and use sources in order to assimilate information\n– Use information to describe, explain and answer questions about people and places and the relationship between the two",
  },
  {
    term: 4,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Pictures to illustrate sources of fresh water\n– Illustrated flow charts of the natural water cycle and cycles of water use\n– Stories of people collecting water/keeping water clean/polluting water/using water wisely",
  },
  {
    term: 4,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 4,
    text: "– Oral assessment: simple question and answers\n– Learners should be able to follow simple instructions\n– Homework/classwork/worksheet\n– Informal assessment should be source-based",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 ATP for Grade 4 Social Sciences was on the DBE website when this was made, so the 2023/24 ATP is used. Every topic cites it.",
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
];
