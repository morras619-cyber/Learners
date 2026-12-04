/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Social Sciences
 * (History), Grade 4 (English), from docs/sources/2023-24_ATP_Social_Sciences_Grade_4.pdf (pages 5-8).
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
  documentName: "2023/24 Annual Teaching Plans: Social Sciences (History): Grade 4",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Social_Sciences_Grade_4.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Social Sciences (History)",
  subjectCode: "SSH",
  grade: 4,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "SSH-G4-T1-01",
    term: 1,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Local history",
    atpPages: "5",
    note: "Focus: finding out about the past and applying this knowledge to local history",
    objectives: [
      {
        concept: "Week 1",
        text: "Revision of Grade 3 study area: BKPSW\nContent: how people lived long ago\nIntroduction to the topic:\nLocal history\nExplain what will be learned in this topic",
        atpPage: 5,
      },
      {
        concept:
          "Week 2: How we find out about the history of a local area > Finding a variety of kinds of information about the history of a local area",
        text: "Information from pictures",
        atpPage: 5,
      },
      {
        concept:
          "Week 3: How we find out about the history of a local area > Finding a variety of kinds of information about the history of a local area",
        text: "Information from writing",
        atpPage: 5,
      },
      {
        concept:
          "Week 4: How we find out about the history of a local area > Finding a variety of kinds of information about the history of a local area",
        text: "Information from stories and from interviews with people",
        atpPage: 5,
      },
      {
        concept:
          "Week 5: How we find out about the history of a local area > Finding a variety of kinds of information about the history of a local area",
        text: "Information from objects",
        atpPage: 5,
      },
      {
        concept: "Weeks 6-8: How we find out about the history of a local area",
        text: "– How to do a project is explained to the learners\n– Explanation of the different steps to be followed in collating a project\n– Learners start with the project\n– Learners find information and bring to the class, organise, classify, and make notes\n– Learners continue with the project",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T1-02",
    term: 1,
    weeks: "9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "5",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T1-03",
    term: 1,
    weeks: "10",
    hours: HOURS,
    kind: "assessment",
    title: "Submission of the project",
    atpPages: "5",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T1-04",
    term: 1,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "5",
    note: "Project\nThe project should assess the topic Local history\n25 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T2-01",
    term: 2,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "Learning from leaders",
    atpPages: "6",
    note: "Focus: qualities of a good leader",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nLearning from leaders\nBaseline assessment",
        atpPage: 6,
      },
      {
        concept: "Weeks 2-4",
        text: "The qualities of a good leader:\n– Listens to people\n– Is a servant of the people and works for the good of others\n– Works with a team\n– Has courage\n– Is brave\n– Is dedicated and is wholeheartedly committed to others\n– Is prepared to sacrifice or give up something for the sake of others",
        atpPage: 6,
      },
      {
        concept: "Weeks 5-7",
        text: "The life story of Nelson Mandela OR Mahatma Gandhi\n– Why is he an example of a good leader?\n– Is it always easy to be a good leader?\n– Are leaders always popular?\n– Are leaders always perfect?\n– How can ordinary people follow the example of good leaders?",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T2-02",
    term: 2,
    weeks: "8-9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "6",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T2-03",
    term: 2,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "6",
    note: "Test: source-based and paragraph writing\nThe test should assess the topics:\nLocal history\nLearning from leaders\n25 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T3-01",
    term: 3,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Transport through time",
    atpPages: "7",
    note: "Focus: how transport has changed people’s lives over time on land, water and in the air",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic: Transport through time\nBaseline assessment",
        atpPage: 7,
      },
      {
        concept: "Week 2: Transport on land",
        text: "Animal carts, wagons and coaches.",
        atpPage: 7,
      },
      {
        concept: "Week 3: Transport on land",
        text: "The bicycle and the motor car\nThe steam engine and the train",
        atpPage: 7,
      },
      {
        concept: "Week 4: Transport on land",
        text: "Common forms of transport and goods on land today\nCase study: environmental damage: exhaust fumes in big cities.",
        atpPage: 7,
      },
      {
        concept: "Week 5: Transport on water",
        text: "Rafts and canoes and reed boats\nSome of the first sailing ships.",
        atpPage: 7,
      },
      {
        concept: "Week 6: Transport on water",
        text: "The first steam ships and modern forms of water transport",
        atpPage: 7,
      },
      {
        concept: "Week 7: Transport in the air",
        text: "Wright brothers and the invention of the first aeroplane",
        atpPage: 7,
      },
      {
        concept: "Week 8: Transport in the air",
        text: "Balloons, airships and modern forms of air transport",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T3-02",
    term: 3,
    weeks: "9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "7",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T3-03",
    term: 3,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "7",
    note: "Test: source-based and paragraph writing\nThe test should assess the topic Transport through time\n25 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T4-01",
    term: 4,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "Communication through time",
    atpPages: "8",
    note: "Focus: how communication has changed over time and how many forms of communication have stayed the same",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nCommunication through time\nBaseline assessment",
        atpPage: 8,
      },
      { concept: "Week 2: Communication through time", text: "Postal system", atpPage: 8 },
      { concept: "Week 3: Communication through time", text: "Radio and television", atpPage: 8 },
      {
        concept: "Week 4: Communication through time",
        text: "Early typewriters before electricity",
        atpPage: 8,
      },
      {
        concept: "Week 5: Communication through time",
        text: "The telegraph and telephone",
        atpPage: 8,
      },
      {
        concept: "Week 6: Communication through time",
        text: "Cell phones and cameras",
        atpPage: 8,
      },
      {
        concept: "Week 7: Communication through time",
        text: "Computers and the internet",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G4-T4-02",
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
    code: "SSH-G4-T4-03",
    term: 4,
    weeks: "10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "8",
    note: "Controlled test: source-based and paragraph writing\nTerm 3: Transport through time\nTerm 4: Communication through time\n25 marks",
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
    text: "Project\n25 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 1,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Identify and extract information from visual sources such as photographs\n– Extract and interpret information people as sources\n– Change and continuity",
  },
  {
    term: 1,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Local library\n– Internet (if possible)\n– Excursions\n– People\n– Audio-visual materials",
  },
  {
    term: 1,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Homework/classwork/worksheet.\n– Informal assessment should be source-based\n– Oral assessment: simple question and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.",
  },
  {
    term: 2,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 6,
    text: "Controlled test: source-based and paragraph writing\nTerm 1 content: 10 marks\nTerm 2 content: 15 marks\n25 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 2,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Identify and extract information from visual sources such as photographs\n– Extract and interpret information from people as sources\n– Change and continuity",
  },
  {
    term: 2,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Local library\n– Internet (if possible)\n– Excursions\n– People\n– Audio-visual materials",
  },
  {
    term: 2,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Oral assessment: simple question and answers.\n– Homework/classwork/worksheet.\n– Informal assessment to serve as a baseline assessment",
  },
  {
    term: 3,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 7,
    text: "Controlled test:\nSource-based: 21 marks Paragraph writing: 4 marks\n25 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 3,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Identify and extract information from visual sources such as photographs\n– Extract and interpret information from people as sources\n– Change and continuity",
  },
  {
    term: 3,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Local library\n– Internet sources\n– Audio-visual material\n– Transport museums",
  },
  {
    term: 3,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Oral assessment: simple question and answers\n– Homework/classwork/worksheet\n– Informal assessment to serve as a baseline assessment",
  },
  {
    term: 4,
    kind: "Formal assessment (week grid)",
    weeks: "Week 10",
    atpPage: 8,
    text: "Controlled test:\nTerm 3: 10 marks (Source-based: 10 marks) Term 4: 15 marks (Source-based: 11 marks, paragraph writing: 4 marks) Total: 25 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 4,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Identify and extract information from visual sources such as photographs\n– Extract and interpret information from people as sources\n– Provide reasoned explanations\n– Change and continuity\n– Time and chronology",
  },
  {
    term: 4,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Local library\n– Internet sources\n– Audio-visual material\n– Encyclopaedia",
  },
  {
    term: 4,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Homework/classwork/worksheet.\n– Informal assessment should be source-based",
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
    area: "Assessment rows",
    issue:
      'Term 1 has a "Submission of the project" week (Week 10) as well as the formal assessment; both are assessment rows. In Term 2 the week cells have no headings, so their concept is the week only.',
    where: "SSH-G4-T1-03, Term 2",
  },
];
