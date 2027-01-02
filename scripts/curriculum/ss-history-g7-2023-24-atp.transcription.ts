/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Social Sciences
 * (History), Grade 7 (English), from docs/sources/2023-24_ATP_Social_Sciences_Grade_7.pdf (pages 5-8).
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
  documentName: "2023/24 Annual Teaching Plans: Social Sciences (History): Grade 7",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Social_Sciences_Grade_7.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx",
  subject: "Social Sciences (History)",
  subjectCode: "SSH",
  grade: 7,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "SSH-G7-T1-01",
    term: 1,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "The kingdom of Mali and the city of Timbuktu (14thCentury)",
    atpPages: "5",
    note: "Focus: The development of a rich economy and a learning centre of the kingdom of Mali long ago",
    objectives: [
      {
        concept: "Week 1",
        text: "Orientation of learners for Grade 7:\nExplain the programme of assessment (formal and informal)\nDiscuss the language of assessment\nIntroduce the topic Trade across the Sahara Desert: Camel caravans as the means of transport\nReview the Grade 4 topic\nTransport through time (transport on land: Animals, carts, wagons and coaches)",
        atpPage: 5,
      },
      {
        concept: "Week 2: Trade across the Sahara Desert",
        text: "Goods, including salt, brought from Europe and North Africa into Mali where they were exchanged for gold, slaves, ivory and ostrich feathers\nSpread of Islam across North Africa and into West Africa via traders during the ninth century",
        atpPage: 5,
      },
      {
        concept: "Week 3: The kingdom of Mali",
        text: "Mali at the height of its power under Mansa Musa during the early 14th century\nMansa Musa’s pilgrimage to Mecca",
        atpPage: 5,
      },
      {
        concept: "Week 4: The kingdom of Mali",
        text: "Construction of the Great Mosque",
        atpPage: 5,
      },
      {
        concept: "Week 5: The city of Timbuktu",
        text: "Leo Africanus’ eyewitness stories of his travels\nTravel along caravan routes, into the Saharan desert and two visits to Timbuktu\nDescriptions of Timbuktu in his book Description of Africa (1550)",
        atpPage: 5,
      },
      {
        concept: "Week 6: The city of Timbuktu",
        text: "Timbuktu as a trade centre on the trans-Saharan caravan route\nGoods coming from the Mediterranean shores and salt being traded in Timbuktu for gold",
        atpPage: 5,
      },
      {
        concept: "Week 7: The city of Timbuktu",
        text: "Timbuktu as a centre of learning: Mathematics, chemistry, physics, optics, astronomy, medicine, history, geography, the traditions of Islam, government, laws and many more",
        atpPage: 5,
      },
      {
        concept: "Week 8: The city of Timbuktu",
        text: "Timbuktu manuscripts project and South African collaboration\nWhy Timbuktu is a World Heritage Site",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T1-02",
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
    code: "SSH-G7-T1-03",
    term: 1,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "5",
    note: "Test: Source-based questions and paragraph writing\n50 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T2-01",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "The Transatlantic slave trade",
    atpPages: "6",
    note: "Focus: The nature and impact of the slave trade between West Africa and the American South",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic The Transatlantic slave trade\nWest Africa before the European slave trade\nThe nature of slavery in West Africa before Europeans",
        atpPage: 6,
      },
      {
        concept: "Week 2: Slavery in the American South",
        text: "Plantations: Tobacco, rice, sugar cane and cotton\nReasons for using slave labour\nHow slaves were captured, sold and transported from West Africa",
        atpPage: 6,
      },
      {
        concept: "Week 3: Slavery in the American South",
        text: "Slave markets\nNumbers of slaves that were taken to America\nWhat happened to the raw materials that slaves produced",
        atpPage: 6,
      },
      {
        concept: "Week 4: The impact of the transatlantic slave trade on slaves",
        text: "What it was like to be a plantation slave in the American South\nSlave culture in songs and stories\nResistance to slavery: Individual responses, e.g. sluggishness, passivity, indifference, shirking, alcoholism, flight, suicide, arson and murdering owners",
        atpPage: 6,
      },
      {
        concept: "Week 5: The impact of the transatlantic slave trade on slaves",
        text: "Rebellion against slavery\nNat Turner’s revolt 1831\nJoseph Cinque and the Amistad Mutiny of 1839",
        atpPage: 6,
      },
      {
        concept: "Week 6: The impact of the transatlantic slave trade on slaves",
        text: "The Underground Railroad (an informal network of secret routes and safe-houses used by escaping slaves)",
        atpPage: 6,
      },
      {
        concept: "Week 7: The impact of the transatlantic slave trade on slaves",
        text: "Harriet Tubman: Slave who escaped to freedom and helped other slaves to escape",
        atpPage: 6,
      },
      {
        concept: "Week 8: The impact of the transatlantic slave trade on slaves",
        text: "The story of John Brown and his mission to abolish slavery",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T2-02",
    term: 2,
    weeks: "9-10",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "6",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T2-03",
    term: 2,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "6",
    note: "Controlled test\nTerm 1:15 marks (source-based)\nTerm 2: 35 marks (source-based and paragraph writing)\nNB: No essay writing in the June controlled test\n50 marks",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T3-01",
    term: 3,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Colonisation of the Cape 17th–18th centuries",
    atpPages: "7",
    note: "Focus: Colonisation, the expanding frontiers of Dutch settlement and immediate consequences at the Cape",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic: Colonisation of the Cape 17th–18th centuries\nAssist learners with essay writing at the beginning of the term (teachers are to explain to learners what the structure of the essay is and how to compose an essay)\nRevise from Grade 5: Indigenous inhabitants of the Cape during the 17th century\nWhere African farmers were settled: To the east of the Cape because of the climatic constraints of sorghum and millet. They settled in summer rainfall areas that received around 500 mm of rain over the summer growing season",
        atpPage: 7,
      },
      {
        concept: "Week 2: Dutch settlement",
        text: "Reasons for the permanent settlement of the VOC (DEIC) at the Cape in 1652",
        atpPage: 7,
      },
      {
        concept: "Week 3: Dutch settlement",
        text: "Results of the Dutch slave trade at the Cape:\nWhy slaves were brought to the Cape\nWhere the slaves came from\nHow slaves were brought to the Cape",
        atpPage: 7,
      },
      {
        concept: "Week 4: Dutch settlement",
        text: "What it was like to be a slave at the Cape\nSlave legacy at the Cape, including the religion of Islam and the development of the Afrikaans language",
        atpPage: 7,
      },
      {
        concept: "Week 5: Dutch settlement",
        text: "Causes and effects of slave resistance in the Cape",
        atpPage: 7,
      },
      {
        concept: "Week 6: Dutch settlement",
        text: "Free burghers\nDutch and French Huguenot immigration to the Cape\nExpanding European frontiers",
        atpPage: 7,
      },
      {
        concept: "Week 7: Dutch settlement",
        text: "The movement of trekboers with their slaves and servants inland\nLifestyles and stories of trekboers",
        atpPage: 7,
      },
      {
        concept: "Week 8: Dutch settlement",
        text: "Land dispossession and consequences for the indigenous population\nGenadendal: The first mission station in southern Africa 1738\nThe work of William Bleek and Lucy Lloyd",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T3-02",
    term: 3,
    weeks: "9-10",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "7",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T3-03",
    term: 3,
    weeks: "11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "7",
    note: "Test\nSource-based questions, paragraph writing and essay writing\nMarks: 50",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T4-01",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title:
      "Co-operation and conflict on the frontiers of the Cape colony in the early 19th century",
    atpPages: "8",
    note: "Focus: Colonisation, the expanding frontiers of British settlement and immediate consequences at the Cape in the early 19thcentury",
    objectives: [
      {
        concept: "Week 1",
        text: "Introduction to the topic Co-operation and conflict on the frontiers of the Cape colony in the early 19th century\nArrival of the British and the expanding frontiers of European settlement",
        atpPage: 8,
      },
      {
        concept: "Week 2: The Eastern frontier of European settlement",
        text: "Frontier wars on the eastern frontier of European settlement\nCase study: Chief Maqoma (1798–1873) and Xhosa resistance to the British rule\nSoldiers and officials",
        atpPage: 8,
      },
      {
        concept: "Week 3: The Eastern frontier of European settlement",
        text: "British immigration\nAbolition of slavery in 1836",
        atpPage: 8,
      },
      {
        concept: "Week 4: The northern frontier of European settlement",
        text: "Expanding trade relationships on the northern frontier of European settlement\nThe Kora and Griqua, groupings of mixed descent and runaway slaves who had escaped from the colony, traded manufactured goods, tobacco and pack oxen from the Cape",
        atpPage: 8,
      },
      {
        concept: "Week 5: The northern frontier of European settlement",
        text: "The southern borders of the Tswana world: They traded ivory, hides, skins and furs, iron and copper with the Kora and Griqua\nMissionaries and traders",
        atpPage: 8,
      },
      {
        concept: "Week 6: The northern frontier of European settlement",
        text: "Case study: Robert Moffat (1795–1883) at Kuruman",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T4-02",
    term: 4,
    weeks: "7-9",
    hours: HOURS,
    kind: "revision",
    title: "Revision and consolidation",
    atpPages: "8",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "SSH-G7-T4-03",
    term: 4,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "8",
    note: "End-of-year examination\nTerm 3 content: 15 marks: Source-based questions and paragraph writing\nTerm 4 content: 35 marks: Source based questions and essay writing\nTotal: 50 marks",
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
    text: "Test: Source-based and paragraph writing questions\n50 marks",
  },
  {
    term: 1,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Being able to bring together information from text, visual material (including pictures, cartoons, television and movies), songs, poems and interviews with people\n– Using more than one kind of written information (books, magazines, newspapers and websites)",
  },
  {
    term: 1,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Atlas\n– Globe\n– World map\n– Oral history, interviews\n– Newspapers, magazines\n– YouTube videos\n– Internet (Google)",
  },
  {
    term: 1,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 5,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to answer simple questions using words such as “who”, “what”, “where”, “when”, “why” and “how”\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
  {
    term: 2,
    kind: "Formal assessment (week grid)",
    weeks: "Week 11",
    atpPage: 6,
    text: "Controlled test: Source-based and paragraph writing\nTerm 1: 15 marks\nTerm 2: 35 marks\nNB: No essay writing in the June controlled test\n50 marks",
  },
  {
    term: 2,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Being able to bring together information from text, visual material (including pictures, cartoons, television and movies), songs, poems and interviews with people\n– Using more than one kind of written information (books, magazines, newspapers and websites)",
  },
  {
    term: 2,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Atlas\n– Globe\n– World map\n– Oral history, interviews\n– Newspapers, magazines\n– YouTube videos\n– Internet (Google)",
  },
  {
    term: 2,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 6,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to answer simple questions using words such as “who”, “what”, “where”, “when”, “why” and “how”\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
  },
  {
    term: 3,
    kind: "Formal assessment (week grid)",
    weeks: "Week 11",
    atpPage: 7,
    text: "Test: Source-based questions and paragraph and essay writing\nMarks: 50",
  },
  {
    term: 3,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Being able to bring together information from text, visual material (including pictures, cartoons, television and movies), songs, poems and interviews with people\n– Using more than one kind of written information (books, magazines, newspapers and websites)",
  },
  {
    term: 3,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Atlas\n– Globe\n– World map\n– Newspapers, magazines\n– YouTube videos\n– Internet (Google)",
  },
  {
    term: 3,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 7,
    text: "– Homework, classwork, worksheet\n– Informal assessment should be source-based and include paragraph writing\n– Give learners an informal assessment task on essay writing structured as follows:\n– Topic sentence and introduction\n– Main points and body\n– Conclusion",
  },
  {
    term: 4,
    kind: "Formal assessment (week grid)",
    weeks: "Weeks 10-11",
    atpPage: 8,
    text: "End-of-year examination\nTerm 3 content: 15 marks: Source-based questions and paragraph writing\nTerm 4 content: 35 marks: Source based questions and essay writing\nTotal: 50 marks",
  },
  {
    term: 4,
    kind: "Skills and values",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Being able to bring together information from text, visual material (including pictures, cartoons, television and movies), songs, poems and interviews with people\n– Using more than one kind of written information (books, magazines, newspapers and websites)",
  },
  {
    term: 4,
    kind: "Resources to enhance learning",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Atlas\n– Globe\n– World map\n– Oral history, interviews\n– Newspapers, magazines\n– YouTube videos\n– Internet (Google)",
  },
  {
    term: 4,
    kind: "Informal assessment",
    weeks: "Whole term",
    atpPage: 8,
    text: "– Oral assessment: Simple questions and answers\n– Learners should be able to answer simple questions using words such as “who”, “what”, “where”, “when”, “why” and “how”\n– Homework, classwork, worksheet\n– Informal assessment should be source-based",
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
    issue: 'The Term 1 topic is printed "(14thCentury)" without a space. Copied as printed.',
    where: "SSH-G7-T1-01, ATP p.5",
  },
];
