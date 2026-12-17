/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Social Sciences
 * (History), Grade 5 (English), from docs/sources/2023-24_ATP_Social_Sciences_Grade_5.pdf (pages 5-8).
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
  documentName: "2023/24 Annual Teaching Plans: Social Sciences (History): Grade 5",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Social_Sciences_Grade_5.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Social Sciences (History)",
  subjectCode: "SSH",
  grade: 5,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "SSH-G5-T1-01",
    term: 1,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Hunter-gathers and herders in southern Africa",
    atpPages: "5",
    objectives: [
      {
        concept: "Week 1",
        text: "Orientation of learners to Grade 5:\nWelcome learners to the Grade 5 subject History/Social Sciences.\nExplain the programme of assessment (formal and informal)\nIntroduction to the topic:\nHunter-gathers and herders in southern Africa.\nExplain what will be learned in this topic:\nBaseline assessment",
        atpPage: 5,
      },
      {
        concept: "Week 2: How we find out about hunter-gathers and herders",
        text: "– Stories\n– Objects\n– Rock paintings",
        atpPage: 5,
      },
      {
        concept: "Week 3: How we find out about hunter-gathers and herders",
        text: "Books\nIn the present we find out about them by observing living societies (ethnography)",
        atpPage: 5,
      },
      {
        concept: "Week 4: San hunter-gatherer society in the Later Stone Age",
        text: "Lived off the environment (A deep knowledge of the environment meant the San knew when wild resources were seasonally available. They moved to coincide with that availability.)",
        atpPage: 5,
      },
      {
        concept: "Week 5: San hunter-gatherer society in the Later Stone Age",
        text: "The invention of the bow and arrow, which contributed to hunting effectiveness",
        atpPage: 5,
      },
      {
        concept: "Week 6: San hunter-gatherer society in the Later Stone Age",
        text: "Social organisation: All things were meant to be shared equally within a group.\nSan beliefs and religion",
        atpPage: 5,
      },
      {
        concept: "Week 7: San hunter-gatherer society in the Later Stone Age",
        text: "Rock art:\nWhere, when, how and why it was created.\nInterpretations of rock art\nSouth African coat of arms and the Linton rock art panel",
        atpPage: 5,
      },
      {
        concept: "Week 8: Khoikhoi herder society in the Later Stone Age",
        text: "Pastoral way of life\nHow San and Khoikhoi shared the same landscape",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G5-T1-02",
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
    code: "SSH-G5-T1-03",
    term: 1,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "5",
    note: "Test: Source based and paragraph questions",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G5-T2-01",
    term: 2,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "The first farmers in southern Africa",
    atpPages: "6",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic Hunter-gatherers and herders in southern Africa\nBaseline assessment\nBackground information on the first farmers in southern Africa",
        atpPage: 6,
      },
      {
        concept: "Week 2: When, why and where the first African farmers settled in southern Africa",
        text: "Attitudes to land",
        atpPage: 6,
      },
      {
        concept: "Week 3: When, why and where the first African farmers settled in southern Africa",
        text: "Interaction with Khoisan: Principles of generous acceptance of other people\nIn Iron Age society it was important for political power that leaders accepted strangers and integrated them into their own societies.",
        atpPage: 6,
      },
      {
        concept: "Week 4: How early African farmers lived in settled chiefdoms",
        text: "Homesteads and villages",
        atpPage: 6,
      },
      {
        concept: "Week 5: How early African farmers lived in settled chiefdoms",
        text: "Agriculture: Crops and livestock",
        atpPage: 6,
      },
      {
        concept: "Week 6: How early African farmers lived in settled chiefdoms",
        text: "Social, political and economic structures",
        atpPage: 6,
      },
      {
        concept: "Weeks 7-8: How early African farmers lived in settled chiefdoms",
        text: "Roles of men, women, boys and girls\nChildren were economically active from an early age and took pride in contributing to the well-being of the community. In their teens they were initiated and educated into the responsibilities of adulthood.",
        atpPage: 6,
      },
      {
        concept: "Week 9: How early African farmers lived in settled chiefdoms",
        text: "The role of the chief\nThe role of cattle",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G5-T2-02",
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
    code: "SSH-G5-T2-03",
    term: 2,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (CONTROLLED TEST)",
    atpPages: "6",
    note: "Controlled test: Source based and paragraph questions\nTerm 1 content: 10 marks\nTerm 2 content: 20 marks\n30 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G5-T3-01",
    term: 3,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "An ancient African society: Egypt",
    atpPages: "7",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic: An ancient African society: Egypt\nBaseline assessment",
        atpPage: 7,
      },
      { concept: "Week 2", text: "The Nile River and how it influenced settlement", atpPage: 7 },
      {
        concept: "Week 3: Way of life in ancient Egypt",
        text: "Social structure in ancient Egypt",
        atpPage: 7,
      },
      {
        concept: "Week 4: Way of life in ancient Egypt",
        text: "Sphinx, pyramids and temples",
        atpPage: 7,
      },
      {
        concept: "Week 5: Way of life in ancient Egypt",
        text: "Hieroglyphics, mathematics and astrology",
        atpPage: 7,
      },
      {
        concept: "Week 6: Way of life in ancient Egypt",
        text: "Medicine and physicians: Diseases, anatomy, physiology and clinical examinations",
        atpPage: 7,
      },
      {
        concept: "Week 7: Case study: The tomb of Tutankhamen",
        text: "Discovery of the tomb: Who, when, why",
        atpPage: 7,
      },
      {
        concept: "Week 8: Case study: The tomb of Tutankhamen",
        text: "What the discovery revealed about ancient Egyptian society.",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G5-T3-02",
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
    code: "SSH-G5-T3-03",
    term: 3,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "7",
    note: "Test\nSource-based and paragraph questions\nMarks: 30",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G5-T4-01",
    term: 4,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "A heritage trail through the provinces of South Africa",
    atpPages: "8",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic:\nA heritage trail through the provinces of South Africa\nBaseline assessment",
        atpPage: 8,
      },
      { concept: "Week 2", text: "What heritage is", atpPage: 8 },
      {
        concept: "Week 3: Different examples of heritage in the different provinces",
        text: "Heritage in sites of significance: The Cradle of Humankind in Gauteng",
        atpPage: 8,
      },
      {
        concept: "Week 4: Different examples of heritage in the different provinces",
        text: "Heritage in objects: Golden objects at Mapungubwe in Limpopo\nOR\nHeritage in people’s achievements: Frances Baard from Northern Cape\nNB: Teachers can choose between heritage in objects OR heritage in people’s achievements",
        atpPage: 8,
      },
      {
        concept: "Week 5: Different examples of heritage in the different provinces",
        text: "Heritage in names of places: Names of rivers, dams and towns in the Free State\nOR\nHeritage and changing identities: The Van Riebeeck Castle in the Western Cape\nNB: Teachers can choose between heritage in names of rivers, dams and towns OR heritage and changing identities.",
        atpPage: 8,
      },
      {
        concept: "Week 6: Different examples of heritage in the different provinces",
        text: "Heritage and indigenous medicine: The healing properties of the aloe in the Eastern Cape\nOR\nHeritage in architecture: the Stone-walled town of Kaditshwene in the North West Province\nNB: Teachers can choose between heritage in indigenous medicine OR heritage in architecture",
        atpPage: 8,
      },
      {
        concept: "Week 7: Different examples of heritage in the different provinces",
        text: "Natural heritage and indigenous knowledge systems (IKS): Makhonjwa Mountains, the oldest in the world. Mountains and ancestors in IKS in Mpumalanga\nOR\nHeritage in art: San rock art in the Drakensberg in KwaZulu-Natal\nNB: Teachers can choose between natural heritage and indigenous knowledge systems (Makhonjwa Mountains) OR heritage in art (San rock art in the Drakensberg)",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G5-T4-02",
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
    code: "SSH-G5-T4-03",
    term: 4,
    weeks: "10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (CONTROLLED TEST)",
    atpPages: "8",
    note: "Controlled test: Source-based and paragraph questions\n30 marks\nTerm 3 content: 10 marks\nTerm 4 content: 20 marks",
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
    text: "Test: Source based and paragraph writing\nSource-based: 25 marks\nParagraph writing: 5 marks\n30 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 1,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Bring together information\n– Decide about what is important information to use\n– Take part in discussions or debates and developing points of view about aspects of history based on the evidence that comes from the information available\n– Write a piece about history which has an introduction, sets out the relevant information in a logical way and in chronological order and comes to a conclusion that answers the question in a coherent way",
  },
  {
    term: 1,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Social Sciences textbook\n– Newspaper/magazine articles\n– Pictures\n– Map of southern Africa\n– YouTube videos\n– The internet",
  },
  {
    term: 1,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based and paragraph questions",
  },
  {
    term: 2,
    kind: "Formal assessment (week grid)",
    weeks: "Week 11",
    atpPage: 6,
    text: "Controlled test: Source-based and paragraph writing\nTerm 1 content: 10 marks Term 2 content: 20 marks 30 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 2,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Bring together information (from newspapers, websites, etc.) Decide about what is important information to use\n– Take part in discussions or debates and developing points of view about aspects of history based on the evidence that comes from the information available\n– Contrast what information would be like if it was seen or used from another point of view. It also requires being able to compare two or more different points of view about the same person or event\n– Write a piece about history which has an introduction, sets out the relevant information in a logical way and in chronological order and comes to a conclusion that answers the question in a coherent way\n– Investigate where the information came from.\n– See how historians, textbook writers, journalists, or producers and others come to differing conclusions from each other and being able to give a reason(s) for why this is so about a particular topic in history",
  },
  {
    term: 2,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Newspaper/magazine articles\n– Pictures\n– Map of southern Africa\n– YouTube\n– The internet",
  },
  {
    term: 2,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based and paragraph questions",
  },
  {
    term: 3,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 7,
    text: "Test: source based and paragraph writing\nSource-based: 25 marks\nParagraph writing: 5 marks\n30 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 3,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Bring together information\n– Investigate where the information came from\n– Take part in discussions or debates and developing points of view about aspects of history based on the evidence that comes from the information available\n– See how historians, textbook writers, journalists, or producers and others come to differing conclusions from each other and being able to give a reason(s) for why this is so in a particular topic of history\n– Write a piece about history which has an introduction, sets out the relevant information in a logical way and in chronological order and comes to a conclusion that answers the question in a coherent way\n– Contrast what information would be like if it was seen or used from another point of view. It also requires being able to compare two or more different points of view about the same person or event",
  },
  {
    term: 3,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Social Sciences textbook\n– Newspaper/magazine articles\n– Pictures\n– Map of southern Africa\n– YouTube\n– The internet",
  },
  {
    term: 3,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based and paragraph questions",
  },
  {
    term: 4,
    kind: "Formal assessment (week grid)",
    weeks: "Week 10",
    atpPage: 8,
    text: "Controlled test: Source based and paragraph writing\nTerm 3 content: 10 marks Term 4 content: 20 marks Total = 30 marks\nLow order: 30%\nMiddle order: 50%\nHigh order: 20%",
  },
  {
    term: 4,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Bring together information\n– Decide what is important information to use\n– Explain how and why people and events are publicly remembered in a community, town or city or province and the country. It also involves investigating how people and events in the past are commemorated in ceremonies,\n– Celebrations, museums and monuments\n– Investigate where the information came from\n– Take part in discussions or debates and developing points of view about aspects of history based on the evidence that comes from the information available\n– Write a piece about history which has an introduction, sets out the relevant information in a logical way and in chronological order and comes to a conclusion that answers the question in a coherent way",
  },
  {
    term: 4,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Newspaper/magazine articles\n– Pictures\n– Map of southern Africa\n– YouTube\n– The internet",
  },
  {
    term: 4,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to follow simple instructions, such as writing in their books, reading from their books, etc.\n– Homework, classwork, worksheet\n– Informal assessment should be source-based and paragraph questions",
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
      'The Term 1 topic is printed "Hunter-gathers and herders in southern Africa" (probably "Hunter-gatherers"). Copied as printed.',
    where: "SSH-G5-T1-01, ATP p.5",
  },
  {
    area: "Possible misprint",
    issue:
      'Term 2 ("The first farmers in southern Africa") Week 1 says "Introduction to the topic Hunter-gatherers and herders in southern Africa", the Term 1 topic. Copied as printed.',
    where: "SSH-G5-T2-01, ATP p.6",
  },
  {
    area: "Repeated cell",
    issue:
      'Term 2 Weeks 7 and 8 print the same text ("Roles of men, women, boys and girls ..."); it is stored once as Weeks 7-8.',
    where: "SSH-G5-T2-01, ATP p.6",
  },
];
