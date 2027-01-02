/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Social Sciences
 * (History), Grade 6 (English), from docs/sources/2023-24_ATP_Social_Sciences_Grade_6.pdf (pages 5-8).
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
  documentName: "2023/24 Annual Teaching Plans: Social Sciences (History): Grade 6",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Social_Sciences_Grade_6.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Social Sciences (History)",
  subjectCode: "SSH",
  grade: 6,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "SSH-G6-T1-01",
    term: 1,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "An African kingdom long ago in southern Africa: Mapungubwe",
    atpPages: "5",
    objectives: [
      {
        concept: "Week 1",
        text: "Orientation of learners to Grade 6:\nWelcome learners to Grade 6 History (Social Sciences) as a subject\nExplain the programme of assessment (formal and informal)\nRevise concepts from the content of Grade 5, Term 4, e.g. golden objects at Mapungubwe in Limpopo\nIntroduction to the topic:\nAn African Kingdom long ago in southern Africa\nBaseline assessment",
        atpPage: 5,
      },
      {
        concept: "Week 2",
        text: "Changes in societies in the Limpopo Valley between 900 AD and 1 300 AD: bigger, more organised and more complex",
        atpPage: 5,
      },
      {
        concept: "Week 3",
        text: "Settlements in the Limpopo Valley before Mapungubwe: K2 and Schroda",
        atpPage: 5,
      },
      {
        concept: "Week 4: Mapungubwe: First state in southern Africa, 1220–1300",
        text: "King and sacred leadership\nFirst stone-walled palace Significance of Mapungubwe Hill",
        atpPage: 5,
      },
      {
        concept: "Week 5: Mapungubwe: First state in southern Africa, 1220–1300",
        text: "First town\nDistinct social classes\nGolden rhinoceroses and other golden objects as symbols of royal power and political leadership",
        atpPage: 5,
      },
      {
        concept: "Week 6: Mapungubwe: First state in southern Africa, 1220–1300",
        text: "Trade across Africa and across Indian Ocean and beyond (globalisation)\nGoods traded\nPeople’s journeys on foot: Routes, dangers, finding the way",
        atpPage: 5,
      },
      {
        concept: "Weeks 7-8",
        text: "Change and continuity in East Coast trade with settlements inland",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T1-02",
    term: 1,
    weeks: "9-10",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "5",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T1-03",
    term: 1,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "5",
    note: "Test\nSource-based and paragraph writing\n40 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T2-01",
    term: 2,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "Explorers from Europe find southern Africa",
    atpPages: "6",
    objectives: [
      {
        concept: "Week 1",
        text: "Revision of content and concepts taught in Term 1\nBaseline assessment\nIntroduction to the topic:\nExplores from Europe find Southern Africa",
        atpPage: 6,
      },
      {
        concept: "Week 2",
        text: "Reasons for European exploration\nThe European Renaissance during the 15th and 16th centuries: A turning point in European history",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "Case studies:\nThe contribution of: Leonardo da Vinci\nOR\nGalileo",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "New ideas and knowledge\nInventions:\n– gunpowder\n– magnetic compass\n– caravel (including influence on Europe from elsewhere)",
        atpPage: 6,
      },
      {
        concept: "Week 5: Reasons for exploring",
        text: "Curiosity about the world\nLooking for trade and profit",
        atpPage: 6,
      },
      {
        concept: "Week 6: Reasons for exploring",
        text: "Spreading the Christian religion\nCrossing the sea and finding the East",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "European trade route to the East via southern Africa",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "Dias and his crew encounter the Khoikhoi in Mossel Bay 1488",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "The journey of Da Gama: Dutch East India Company (DIEC) journeys",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T2-02",
    term: 2,
    weeks: "10",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "6",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T2-03",
    term: 2,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "6",
    note: "Controlled test: Source-based questions and paragraph writing\nTerm 1: 15 marks\nTerm 2: 25 marks\n40 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T3-01",
    term: 3,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "Democracy and citizenship",
    atpPages: "7",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nDemocracy and citizenship\nBaseline assessment",
        atpPage: 7,
      },
      {
        concept: "Week 2",
        text: "How people govern themselves in a democracy\nOur national government\nThe first democratic government in South Africa\nStart with project",
        atpPage: 7,
      },
      {
        concept: "Week 3: Our national government",
        text: "South Africa in 1994: Political parties and voting in national elections",
        atpPage: 7,
      },
      {
        concept: "Week 4: Our national government",
        text: "The role of parliament\nThe purpose of the Constitution",
        atpPage: 7,
      },
      {
        concept: "Week 5: Our national government",
        text: "The importance of rules and laws",
        atpPage: 7,
      },
      {
        concept: "Week 6: Our national government",
        text: "The justice system and equality under the law\nThe Constitutional Court",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Rights and responsibilities of citizens in a democracy\nCase study:\nFatima Meer: A leader in building democracy\nOR\nPius Langa",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Children’s rights and responsibilities\nThe Children’s Charter of South Africa",
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "National symbols since 1994:\n– Coat of arms\n– National flag\n– National anthem",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T3-02",
    term: 3,
    weeks: "10",
    hours: HOURS,
    kind: "assessment",
    title: "Submission of the project",
    atpPages: "7",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T3-03",
    term: 3,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "Feedback on the project",
    atpPages: "7",
    note: "40 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T3-04",
    term: 3,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "7",
    note: "Project: To be introduced at the beginning of the topic Democracy and citizenship\nMarks: 40",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T4-01",
    term: 4,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "Medicine through time",
    atpPages: "8",
    objectives: [
      {
        concept: "Week 1",
        text: "Revise content and concepts taught in Term 3\nIntroduction to the topic: Medicine through time\nBaseline assessment",
        atpPage: 8,
      },
      {
        concept: "Week 2",
        text: "Indigenous healing in South Africa:\n– Physical causes of illness\n– Spiritual healing\n– Use of indigenous plants to cure diseases",
        atpPage: 8,
      },
      {
        concept: "Week 3: Some modern Western scientific medical discoveries",
        text: "The fight against infectious disease\nVaccination against smallpox and the role of Edward Jenner",
        atpPage: 8,
      },
      {
        concept: "Week 4: Some modern Western scientific medical discoveries",
        text: "The connection between germs and disease and the role of Louis Pasteur",
        atpPage: 8,
      },
      {
        concept: "Week 5: Some modern Western scientific medical discoveries",
        text: "The germs that cause TB and the role of Robert Koch",
        atpPage: 8,
      },
      {
        concept: "Week 6: Some modern Western scientific medical discoveries",
        text: "Brief overview of the discoveries that made surgery possible:\n– Anaesthetics\n– Avoiding infection\n– Blood transfusions\n– X-rays",
        atpPage: 8,
      },
      {
        concept: "Week 7: Some modern Western scientific medical discoveries",
        text: "Heart surgery: Christiaan Barnard and the world’s first heart transplant",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T4-02",
    term: 4,
    weeks: "8-9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "8",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G6-T4-03",
    term: 4,
    weeks: "10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "8",
    note: "Controlled test: Source-based questions and paragraph writing.\nTerm 3 content: 15 marks\nTerm 4 content: 25 marks\nTotal: 40 marks",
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
    atpPage: 5,
    text: "Test: source-based and paragraph writing Source-based = 35 marks Paragraph writing = 5 marks Total = 40 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 1,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Read and use information from different sources like books, magazines, pictures, websites, etc. to explain, describe and answer questions related to changes in societies in the Limpopo Valley during the period under study\n– Identify, extract, interpret, compare and contrast information from visual sources such as pictures, maps, etc.\n– Provide reasoned and organised explanations with a logical line of argument",
  },
  {
    term: 1,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Atlas, worksheets\n– South African map showing different provinces\n– Newspapers, magazines, websites, etc.",
  },
  {
    term: 1,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Learners should read and write for a part of every lesson\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
  {
    term: 2,
    kind: "Formal assessment (week grid)",
    weeks: "Week 11",
    atpPage: 6,
    text: "Controlled test: source-based and paragraph writing\nTerm 1 content: 15 marks Term 2 content: 25 marks Total = 40 marks\nLow Order: 30%\nMiddle Order: 50%\nHigh Order: 20%",
  },
  {
    term: 2,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Identify, extract, interpret, compare and contrast information from visual sources such as pictures, maps, etc.\n– Provide reasoned and organised explanations with a logical line of argument.",
  },
  {
    term: 2,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Atlas, political map of the world\n– Globe\n– Worksheets\n– Newspapers, magazines, websites, etc.",
  },
  {
    term: 2,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet.\n– Informal assessment should be source-based",
  },
  {
    term: 3,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Identify, extract, interpret, compare and contrast information from visual sources such as pictures, maps, etc.\n– Provide reasoned and organised explanations with a logical line of argument",
  },
  {
    term: 3,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Atlas\n– Worksheets\n– Constitution of South Africa\n– National flag\n– Newspapers, magazines, websites, etc.",
  },
  {
    term: 3,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Learners should read and write for a part of every lesson\n– Homework, classwork, worksheet Informal assessment should be source based",
  },
  {
    term: 4,
    kind: "Formal assessment (week grid)",
    weeks: "Week 10",
    atpPage: 8,
    text: "Controlled test: source-based questions and paragraph writing Term 3 content: 15 marks\nTerm 4 content: 25 marks\nTotal: 40 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 4,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Identify, extract, interpret, compare and contrast information from visual sources such as pictures, maps, etc.\n– Provide reasoned and organised explanations with a logical line of argument",
  },
  {
    term: 4,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Social Sciences textbook\n– Atlas\n– Worksheets\n– Newspapers, magazines, websites, etc.",
  },
  {
    term: 4,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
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
      'The plan has Geography pages and History pages for every term. We load them as two subjects, "Social Sciences (Geography)" and "Social Sciences (History)" (as the page titles print them), so children see each part on its own. The Geography part is in its own spreadsheet. Should it be one subject instead?',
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
      'Term 2 Week 1 says "Explores from Europe find Southern Africa" (Explorers) and Week 9 says "Dutch East India Company (DIEC)" (usually DEIC or VOC). Copied as printed.',
    where: "SSH-G6-T2-01, ATP p.6",
  },
  {
    area: "Fixed by hand",
    issue:
      'Term 2 Week 3 prints "The contribution of:" with letters spaced out, which the PDF text reads as "Thecontribution". We typed "The contribution of:".',
    where: "SSH-G6-T2-01, ATP p.6",
  },
  {
    area: "Assessment rows",
    issue:
      'Term 3 has no revision week; Week 10 is "Submission of the project" and Week 11 "Feedback on the project". Both are assessment rows, plus the SBA row (project, 40 marks), whose weeks are not given.',
    where: "SSH-G6-T3, ATP p.7",
  },
];
