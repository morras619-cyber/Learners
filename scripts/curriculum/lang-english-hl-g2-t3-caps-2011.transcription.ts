/**
 * Word-for-word transcription of English Home Language, Grade 2, Term 3, from the CAPS book:
 * Curriculum and Assessment Policy Statement (CAPS): English Home Language: Foundation Phase: Grades R-3 (2011), docs/sources/CAPS_FP_English_HL_GrR-3_2011.pdf,
 * PDF pages 97-102 (printed 92-97).
 *
 * On the DBE website the Grade 2 'English HL (Term 3)' link gives the English First Additional Language Term 3 plan, so there is no 2021 Grade 2 English Home Language Term 3 plan (checked again by the founder on 11 December 2026).
 * The founder decided on 11 December 2026 to fill the gap from the official CAPS book. The
 * curriculum version label stays "2026 ATP" so the importer files it with the other plans; every
 * topic cites the CAPS book.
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
    "Curriculum and Assessment Policy Statement (CAPS): English Home Language: Foundation Phase: Grades R-3",
  documentVersion: "CAPS 2011",
  documentYear: 2011,
  documentFile: "docs/sources/CAPS_FP_English_HL_GrR-3_2011.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/CurriculumAssessmentPolicyStatements(CAPS)/CAPSFoundation.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 2,
};

const WEEKS = "Not given in CAPS";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G2-T3-01",
    term: 3,
    weeks: WEEKS,
    hours:
      "LISTENING AND SPEAKING (ORAL): Minimum Time: 45 minutes per week; Maximum Time: 1 hour per week",
    kind: "topic",
    title: "LISTENING AND SPEAKING (ORAL)",
    atpPages: "97",
    note: "LISTENING AND SPEAKING (ORAL)",
    objectives: [
      {
        concept: "Daily / Weekly activities in all areas of Language and other subjects",
        text: "Listens without interrupting, showing respect for the speaker and asking questions for clarification",
        atpPage: 97,
      },
      {
        concept: "Daily / Weekly activities in all areas of Language and other subjects",
        text: "Talks about personal experiences and more general news, e.g., tells news",
        atpPage: 97,
      },
      {
        concept: "Daily / Weekly activities in all areas of Language and other subjects",
        text: "Uses an ever-increasing vocabulary when speaking",
        atpPage: 97,
      },
      {
        concept: "Daily / Weekly activities in all areas of Language and other subjects",
        text: "Participates in discussions, asking and answering questions",
        atpPage: 97,
      },
      {
        concept: "Daily / Weekly activities in all areas of Language and other subjects",
        text: "Suggests solutions to a problem especially during Mathematics",
        atpPage: 97,
      },
      {
        concept: "Twice weekly focussed listening and speaking activities – Weeks 1 - 5",
        text: "Listens to a sequence of instructions and responds appropriately",
        atpPage: 97,
      },
      {
        concept: "Twice weekly focussed listening and speaking activities – Weeks 1 - 5",
        text: "Listens to stories and predicts the ending, or makes up own ending for the story",
        atpPage: 97,
      },
      {
        concept: "Twice weekly focussed listening and speaking activities – Weeks 1 - 5",
        text: "Tells simple stories varying tone and volume of voice",
        atpPage: 97,
      },
      {
        concept: "Twice weekly focussed listening and speaking activities – Weeks 6 - 10",
        text: "Listens for the detail in stories and answers open-ended questions. For example, works out cause and effect",
        atpPage: 97,
      },
      {
        concept: "Twice weekly focussed listening and speaking activities – Weeks 6 - 10",
        text: "Role plays different situations, e.g., takes on the role of news presenter",
        atpPage: 97,
      },
      {
        concept: "Twice weekly focussed listening and speaking activities – Weeks 6 - 10",
        text: "Uses appropriate language with different people such as interviews different people",
        atpPage: 97,
      },
      {
        concept: "Twice weekly focussed listening and speaking activities – Weeks 6 - 10",
        text: "Tells jokes and riddles using language imaginatively",
        atpPage: 97,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T3-02",
    term: 3,
    weeks: WEEKS,
    hours:
      "READING AND PHONICS: Minimum Time: 4 hours 30 minutes per week; Maximum Time: 5 hours per week",
    kind: "topic",
    title: "PHONICS",
    atpPages: "98",
    note: "READING AND PHONICS",
    objectives: [
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Identifies letter-sound relationships of all single letters",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Uses consonant blends to build up and break down words",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Aurally revises plurals (‘s’ and ‘es’), ‘ing’ and ‘ed’ at the end of words",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Revises common consonant digraphs (sh, ch, th) at the end of words (e.g. ca-sh, su-ch, mo-th)",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Recognises common double consonants such as ll, ss and zz) at the end of words such as do-ll, fu-ss, buzz",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Recognises the first sound (onset) and the last syllable (rime) in more complex patterns such as. dr-eam, cr-eam, scr-eam, str-eam",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Recognises vowel digraphs and diphthongs such as ‘oy’, ‘oi’, ‘ay’, ‘ai’",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Builds words using the consonant and vowel digraphs, consonant blends and double consonants taught this year",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Groups common words into sound families such as ‘oy’, ‘oi’; ‘ay’, ‘ai’",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Reads words from phonics lessons in sentences and other texts",
        atpPage: 98,
      },
      {
        concept: "Daily Phonic Activities of 15 minutes:",
        text: "Learns to spell ten words a week taken from phonics lessons and sight words",
        atpPage: 98,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T3-03",
    term: 3,
    weeks: WEEKS,
    hours:
      "READING AND PHONICS: Minimum Time: 4 hours 30 minutes per week; Maximum Time: 5 hours per week",
    kind: "topic",
    title: "READING",
    atpPages: "98-99",
    note: "READING AND PHONICS",
    objectives: [
      {
        concept: "Shared Reading",
        text: "Reads book as a whole class with teacher, identifying the sequence of events and the setting",
        atpPage: 98,
      },
      { concept: "Shared Reading", text: "Uses the cover of a book for prediction", atpPage: 98 },
      {
        concept: "Shared Reading",
        text: "Answers higher order questions based on the text read (“What would have happened if…?”)",
        atpPage: 98,
      },
      { concept: "Shared Reading", text: "Gives an opinion on what was read", atpPage: 98 },
      { concept: "Shared Reading", text: "Identifies some synonyms and antonyms", atpPage: 98 },
      {
        concept: "Shared Reading",
        text: "Interprets information from simple tables such as calendar",
        atpPage: 98,
      },
      {
        concept: "Group Guided Reading",
        text: "Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story",
        atpPage: 98,
      },
      {
        concept: "Group Guided Reading",
        text: "Uses sight words, phonics, contextual and structural analysis decoding skills when reading",
        atpPage: 98,
      },
      {
        concept: "Group Guided Reading",
        text: "Monitors self when reading, both word recognition and comprehension.",
        atpPage: 98,
      },
      {
        concept: "Group Guided Reading",
        text: "Reads with increasing fluency and expression",
        atpPage: 98,
      },
      {
        concept: "Group Guided Reading",
        text: "Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 98,
      },
      { concept: "Paired/Independent reading", text: "Reads aloud to a partner", atpPage: 99 },
      { concept: "Paired/Independent reading", text: "Reads own and others’ writing", atpPage: 99 },
      {
        concept: "Paired/Independent reading",
        text: "Reads independently: short fiction books and poems",
        atpPage: 99,
      },
      {
        concept: "Paired/Independent reading",
        text: "Plays reading games and completes crosswords to reinforce reading and vocabulary skills such as bingo, track games",
        atpPage: 99,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T3-04",
    term: 3,
    weeks: WEEKS,
    hours: "WRITING: Minimum Time: 1 hour 45 minutes per week; Maximum Time: 2 hours per week",
    kind: "topic",
    title: "WRITING",
    atpPages: "101",
    note: "WRITING",
    objectives: [
      {
        concept: "Shared, Group and Independent Writing",
        text: "Participates in a discussion to choose a topic to write about",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Writes an expressive text such as get well card, post card etc.",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Drafts, writes and publishes own story of at least six sentences",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Writes 1-2 paragraphs (at least eight sentences) on personal experiences or events",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Uses correct punctuation (full stops, commas, question marks and exclamation marks) so that others can read what has been written",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Uses present, past and future tenses correctly",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Identifies and uses nouns and verbs correctly",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Identifies and uses pronouns correctly",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Reads and discusses own writing with a partner",
        atpPage: 101,
      },
      {
        concept: "Shared, Group and Independent Writing",
        text: "Builds own word bank and personal dictionary",
        atpPage: 101,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T3-05",
    term: 3,
    weeks: WEEKS,
    hours: "WRITING: Minimum Time: 1 hour 45 minutes per week; Maximum Time: 2 hours per week",
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "101",
    note: "WRITING",
    objectives: [
      {
        concept: "Handwriting – Maintenance of the print script",
        text: "Uses handwriting tools effectively: pencil, eraser, ruler",
        atpPage: 101,
      },
      {
        concept: "Handwriting – Maintenance of the print script",
        text: "Forms upper and lower case letters correctly and with greater speed and accuracy",
        atpPage: 101,
      },
      {
        concept: "Handwriting – Maintenance of the print script",
        text: "Maintains uniformity and alignment: size of lower case and upper case letters in a word",
        atpPage: 101,
      },
      {
        concept: "Handwriting – Maintenance of the print script",
        text: "Uses print script in all forms of written recording",
        atpPage: 101,
      },
      {
        concept: "Handwriting – Transition to a joined script or cursive writing",
        text: "Copies and writes writing patterns in joined script or cursive writing",
        atpPage: 101,
      },
      {
        concept: "Handwriting – Transition to a joined script or cursive writing",
        text: "Copies and writes at least two letters of joined script or cursive writing per week (size and uniformity)",
        atpPage: 101,
      },
      {
        concept: "Handwriting – Transition to a joined script or cursive writing",
        text: "Copies and writes short words in joined script or cursive writing: 2 and 3 letter words such as an; am; at; it; in; on; of; he; we; us; be; so; see; can; our",
        atpPage: 101,
      },
      {
        concept: "Handwriting – Transition to a joined script or cursive writing",
        text: "Recognises and reads short words written in the joined script or cursive writing",
        atpPage: 101,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 3,
    kind: "Assessment: LISTENING AND SPEAKING (ORAL)",
    weeks: "Whole term",
    atpPage: 97,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities :\nListening and Speaking: (oral and/or practical)\n• Listens without interrupting showing respect for the speaker and asking questions for clarification\n• Talks about personal experiences and more general news. For example, tells news\n• Uses appropriate language with different people such as interviews different people\n• Tells jokes and riddles using language imaginatively\nFormal Assessment Activity 1:\nListening and Speaking (oral and/ or practical)\n• Talks about personal experiences and more general news. For example, tells news\n• Uses an ever-increasing vocabulary when speaking\n• Listens to stories and predicts the ending, or makes up own ending for the story\n• Tells simple stories varying tone and volume of voice\nFormal Assessment Activity 2:\nListening and Speaking (oral and/ or practical)\n• Participates in discussions, asking and answering questions\n• Listens to a sequence of instructions and responds appropriately\n• Listens for the detail in stories and answers open-ended questions. For example, works out cause and effect\n• Role plays different situations, e.g., takes on the role of news presenter",
  },
  {
    term: 3,
    kind: "READING AND PHONICS: Daily Phonic Activities of 15 minutes: guidance",
    weeks: "Whole term",
    atpPage: 98,
    text: "Use consonant blends and digraphs to build up and break down words. Continue aural recognition activities (building up and breaking down words aurally and not visually) as this is an aid to spelling.",
  },
  {
    term: 3,
    kind: "READING AND PHONICS: Daily Phonic Activities of 15 minutes: guidance",
    weeks: "Whole term",
    atpPage: 98,
    text: "Daily Reading Activities: Group Guided Reading (two groups per day) and 2 - 3 Shared Reading sessions per week.",
  },
  {
    term: 3,
    kind: "READING AND PHONICS: Shared Reading: guidance",
    weeks: "Whole term",
    atpPage: 98,
    text: "Whole class lessons 2 - 3 times weekly for 15 minutes using at least one text per week.",
  },
  {
    term: 3,
    kind: "READING AND PHONICS: Group Guided Reading: guidance",
    weeks: "Whole term",
    atpPage: 98,
    text: "The teacher works with two groups each day, spending 15 minutes with each group. Each group works with the teacher twice a week.",
  },
  {
    term: 3,
    kind: "READING AND PHONICS: Paired/Independent reading: guidance",
    weeks: "Whole term",
    atpPage: 99,
    text: "Daily reading related activities for 20 minutes while some groups are doing guided reading with the teacher.",
  },
  {
    term: 3,
    kind: "Assessment: READING AND PHONICS",
    weeks: "Whole term",
    atpPage: 99,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities :\nPhonics: (oral and/or practical)\n• Identifies letter-sound relationships of all single letters\n• Builds words using the consonant and vowel digraphs, consonant blends and double consonants taught this year\n• Aurally revises plurals (‘s’ and ‘es’), ‘ing’ and ‘ed’ at the end of words\n• Reads words from phonics lessons in sentences and other texts\nFormal Assessment Activity 1:\nPhonics (oral and/ or practical and/or written)\n• Uses consonant blends to build up and break down words\n• Revises common consonant digraphs (sh, ch, th) at the end of words such as. ca-sh, su-ch, mo-th\n• Recognises common double consonants such as ll, ss and zz at the end of words. For example do-ll, fu-ss, buzz\n• Builds words using the consonant and vowel digraphs, consonant blends and double consonants taught this term\n• Groups common words into sound families. For example ‘oy’, ‘oi’, ‘ay’, ‘ai’\nFormal Assessment Activity 2:\nPhonics (oral and/ or practical and/or written)\n• Recognises the first sound (onset) and the last syllable (rime) in more complex patterns. For example dr-eam, cr-eam, scr-eam, str-eam\n• Recognises vowel digraphs and diphthongs For example ‘oy’, ‘oi’, ‘ay’, ‘ai’\n• Builds words using the consonant and vowel digraphs, consonant blends and double consonants taught this year\n• Groups common words into sound families such as. ‘oy’, ‘oi’, ‘ay’, ‘ai’\nSuggestions for Informal Assessment Activities :\nReading (oral and/or practical)\nShared Reading\n• Answers higher order questions based on the text read. For example “What would have happened if…?”\n• Monitors self when reading, both word recognition and comprehension\n• Identifies some synonyms and antonyms\nGroup Guided Reading\n• Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n• Uses sight words, phonics, contextual and structural analysis decoding skills when reading\n• Reads with increasing fluency and expression",
  },
  {
    term: 3,
    kind: "Assessment: READING AND PHONICS",
    weeks: "Whole term",
    atpPage: 100,
    text: "Paired/Independent reading\n• Reads aloud to a partner\n• Reads own and others’ writing\nFormal Assessment Activity 1:\nReading (oral and/ or practical)\nShared Reading\n• Reads book as a whole class with teacher, identifying the sequence of events and the setting\n• Uses the cover of a book for prediction\n• Gives an opinion on what was read\nGroup Guided Reading:\n• Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n• Uses sight words, phonics, contextual and structural analysis decoding skills when reading\nFormal Assessment Activity 2:\nReading (oral and/ or practical)\nShared Reading\n• Reads book as a whole class with teacher, identifying the sequence of events and the setting\n• Answers higher order questions based on the passage read. For example “What would have happened if…?”\n• Interprets information from simple tables such as calendar\nGroup Guided Reading\n• Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n• Reads with increasing fluency and expression\nPaired/Independent reading\n• Reads independently: short fiction books and poems",
  },
  {
    term: 3,
    kind: "WRITING: Handwriting: guidance",
    weeks: "Whole term",
    atpPage: 101,
    text: "Formal lessons three times a week of 15 minutes",
  },
  {
    term: 3,
    kind: "WRITING: Handwriting: guidance",
    weeks: "Whole term",
    atpPage: 101,
    text: "Children continue to use print script in written recording but begin to learn a type of joined print script. The type of joined script or cursive writing will be informed by the school’s handwriting policy/Provincial Policy",
  },
  {
    term: 3,
    kind: "WRITING: Shared, Group and Independent Writing: guidance",
    weeks: "Whole term",
    atpPage: 101,
    text: "Whole class / small group lessons two to three times a week for 20 minutes. Use the Shared Writing activities to model the writing process (drafting, writing and publishing). Provide a writing frame to assist children to write their own stories.",
  },
  {
    term: 3,
    kind: "Assessment: WRITING",
    weeks: "Whole term",
    atpPage: 102,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities :\nHandwriting\n• Uses handwriting tools effectively: pencil, eraser, ruler\nFormal Assessment Activity 1:\nHandwriting\nMaintenance of the print script\n• Forms upper and lower case letters correctly and with greater speed and accuracy\nTransition to a joined script or cursive writing\n• Copies and writes writing patterns in joined script or cursive writing\n• Copies and writes at least two letters of joined script or cursive writing per week (size and uniformity)\nFormal Assessment Activity 2:\nHandwriting\nTransition to a joined script or cursive writing\n• Copies and writes at least two letters of joined script or cursive writing per week (size and uniformity)\n• Copies and writes short words in joined script or cursive writing: 2 and 3 letter words such as an; am; at; it; in; on; of; he; we; us; be; so; see; can; our\n• Recognises and reads short words written in the joined script or cursive writing\nSuggestions for Informal Assessment Activities :\nWriting:\n• Builds own word bank and personal dictionary\n• Identifies and uses nouns and verbs correctly\nFormal Assessment Activity 1:\nWriting\n• Writes an expressive text such as get well card, post card etc.\n• Writes 1-2 paragraphs (at least eight sentences) on personal experiences or events\n• Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge\n• Uses present, past and future tenses correctly\nFormal Assessment Activity 2:\nWriting\n• Participates in a discussion to choose a topic to write about\n• Drafts, writes and publishes own story of at least six sentences and adds a suitable title\n• Uses correct punctuation (full stops, commas, question marks and exclamation marks) so that others can read what has been written\n• Identifies and uses pronouns correctly\n• Reads and discusses own writing with a partne",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Source: CAPS book, not an ATP",
    issue:
      "On the DBE website the Grade 2 'English HL (Term 3)' link gives the English First Additional Language Term 3 plan, so there is no 2021 Grade 2 English Home Language Term 3 plan (checked again by the founder on 11 December 2026). The founder decided on 11 December 2026 to fill this gap from the official CAPS book (Curriculum and Assessment Policy Statement (CAPS): English Home Language: Foundation Phase: Grades R-3, 2011), which gives the content per grade and term but not per week. The curriculum version label stays '2026 ATP' only so that the importer files it with the other plans; every topic cites the CAPS book as its source.",
    where: "Source sheet",
    decision: "Founder, 11 December 2026: use the CAPS / KABV book.",
  },
  {
    area: "Page numbers",
    issue:
      "Pages are the PDF's page numbers. The page numbers printed on the CAPS pages are 5 lower (PDF page 100 is printed page 95).",
    where: "All pages columns",
  },
  {
    area: "How the book was copied",
    issue:
      "Each printed bullet under CONTENT/CONCEPTS/SKILLS is one objective, word for word. The book prints three components per term (LISTENING AND SPEAKING (ORAL), READING AND PHONICS, WRITING); to match the other Grade 1-3 plans, READING AND PHONICS is split into PHONICS and READING, and WRITING into WRITING and HANDWRITING, by the printed sub-headings. Each topic's note gives the component it is printed under; its hours are the whole component's suggested contact time. An objective's concept is the printed sub-heading above it, plus the printed weeks where the book gives them (for example 'Weeks 1 – 5'). Teacher guidance paragraphs, sub-headings with no bullets of their own, the assessment suggestions and the recommended resources are in the 'Weekly notes (not imported)' sheet, word for word. Is this split useful?",
    where: "Topics and Objectives sheets",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Weeks not given",
    issue:
      "The CAPS book gives content per term, with only some bullets placed in week bands. Topics say 'Not given in CAPS' for weeks; printed week bands are kept in the objective's concept. Teachers who follow a school or provincial plan may teach these in a different order.",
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
    area: "Printed as is",
    issue:
      "Kept exactly as printed: 'Recognises common double consonants such as ll, ss and zz) at the end of words' (a closing bracket with no opening one) and 'such as. dr-eam' (page 98).",
    where: "Term 3, page 98",
  },
];
