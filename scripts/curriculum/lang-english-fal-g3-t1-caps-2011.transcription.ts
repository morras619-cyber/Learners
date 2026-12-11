/**
 * Word-for-word transcription of English First Additional Language, Grade 3, Term 1, from the CAPS book:
 * Curriculum and Assessment Policy Statement (CAPS): English First Additional Language: Foundation Phase: Grades 1-3 (2011), docs/sources/CAPS_FP_English_FAL_Gr1-3_2011.pdf,
 * PDF pages 69-73 (printed 64-68).
 *
 * No Grade 3 English First Additional Language teaching plan was found on the DBE Foundation Phase ATP pages (checked again by the founder on 11 December 2026).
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
    "Curriculum and Assessment Policy Statement (CAPS): English First Additional Language: Foundation Phase: Grades 1-3",
  documentVersion: "CAPS 2011",
  documentYear: 2011,
  documentFile: "docs/sources/CAPS_FP_English_FAL_Gr1-3_2011.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/CurriculumAssessmentPolicyStatements(CAPS)/CAPSFoundation.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 3,
};

const WEEKS = "Not given in CAPS";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G3-T1-01",
    term: 1,
    weeks: WEEKS,
    hours: "LISTENING AND SPEAKING (ORAL): 1 hour per week",
    kind: "topic",
    title: "LISTENING AND SPEAKING (ORAL)",
    atpPages: "69-70",
    note: "LISTENING AND SPEAKING (ORAL)",
    objectives: [
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Continues to develop an oral (listening and speaking) vocabulary using themes or topics such as ‘Wild Animals’",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Follows instructions, for example, ‘Take out your exercise books and pencils. Write the date in the top right hand corner.’",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Gives simple instructions, for example, ‘Hold my hand.’",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Understands and responds to simple questions such as ‘When …?’ ‘Why …?’ ‘Where’? (Where did you see a zebra? When did you see it? In the bush. Last year.)",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Asks for clarification, for example, ‘I don’t understand. Please say that again.’",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Responds to and makes requests, for example, ‘Can I use the dictionary, please?’",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Participates in a short conversation on a familiar topic, for example, the weather, my family",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Identifies an object from a simple oral description, for example, ‘I am a very big animal. I am grey. My skin is rough. I have sharp tusks and a long trunk. Who am I?’",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Talks about objects in a picture or photograph in response to teacher’s instructions, for example, ‘What can you see in the photo? Tell me what you can see in the photo.’",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Listens to a simple recount, for example, the teacher telling about a trip to the zoo",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "With help from the teacher, gives a simple recount, for example, learner tells the teacher about something he/she did",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Understands and uses language structures in context, for example, past tense “I saw a giraffe.’",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Memorises and performs simple poems, action rhymes and songs, for example, The animals went in two by two",
        atpPage: 69,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Plays language games, for example, Guess who I am …...",
        atpPage: 69,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Listens to short stories, personal recounts or non-fiction texts (for example, factual recounts, instructions, information reports) told or read from a Big Book or illustrated poster for enjoyment",
        atpPage: 70,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Listens to stories, for example How the Giraffe got its Long Neck, and personal recounts and answers comprehension questions such as ‘How did the giraffe get its long neck?’",
        atpPage: 70,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Predicts what will happen next in a story or personal recount (What do you think will happen to the Giraffe now?)",
        atpPage: 70,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Expresses feelings about the story (Did you like the story? Why/Why not?)",
        atpPage: 70,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Retells the story",
        atpPage: 70,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Listens to a non-fiction text such as a factual recount or information report on elephants and answers comprehension questions, for example, What does an elephant eat? What does it use its trunk for?",
        atpPage: 70,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "With the teacher’s help, gives a simple summary of the non-fiction text",
        atpPage: 70,
      },
      {
        concept: "Development of concepts, vocabulary and language structures",
        text: "continues to build oral vocabulary, including conceptual vocabulary, for example, animals – physical appearance, habitat, etc.",
        atpPage: 70,
        note: "Printed lead-in: Through taking part in the above activities:",
      },
      {
        concept: "Development of concepts, vocabulary and language structures",
        text: "begins to develop understanding and ability to use simple language structures in the context of meaningful spoken language, for example, countable and uncountable nouns such as ‘elephants’/’water’; articles ‘a’ and ‘the’; the simple present tense ‘My skin is rough’; past tense “I saw a giraffe’.)",
        atpPage: 70,
        note: "Printed lead-in: Through taking part in the above activities:",
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-02",
    term: 1,
    weeks: WEEKS,
    hours: "READING AND PHONICS: Minimum time: 1 hour; Maximum time: 1 hour 30 minutes per week",
    kind: "topic",
    title: "PHONICS",
    atpPages: "71",
    note: "READING AND PHONICS",
    objectives: [
      {
        concept: "Phonics (15 minutes per week) – Weeks 1 – 5",
        text: "Identifies letter-sound relationships of all single letters, recognising differences in pronunciation between Home and First Additional Language.",
        atpPage: 71,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 1 – 5",
        text: "Recognises consonant digraphs (‘sh’, ‘ch’, ‘th’, ‘wh’) at the beginning of a word (e.g. sh-ip, ch-ip, th-in, wh-en)",
        atpPage: 71,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 1 – 5",
        text: "Distinguishes between different vowel sounds aurally (e.g. the ‘u’ in put and ‘u’ in bus make different sounds.)",
        atpPage: 71,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 1 – 5",
        text: "Builds and sounds out short (3 and 4-letter) words using sounds learnt.",
        atpPage: 71,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 6 – 10",
        text: "Recognises consonant digraphs (‘sh’, ‘ch’, ‘th’) at the end of a word (e.g. fi-sh, ri-ch, wi-th)",
        atpPage: 71,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 6 – 10",
        text: "Recognises vowel diagraphs (e.g. ‘oo’ as in boot, ‘oa’ as in boat)",
        atpPage: 71,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 6 – 10",
        text: "Builds and sounds out short (3 and 4-letter) words using sounds learnt",
        atpPage: 71,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-03",
    term: 1,
    weeks: WEEKS,
    hours: "READING AND PHONICS: Minimum time: 1 hour; Maximum time: 1 hour 30 minutes per week",
    kind: "topic",
    title: "READING",
    atpPages: "71-72",
    note: "READING AND PHONICS",
    objectives: [
      {
        concept: "Shared Reading (time has been allocated under Listening and Speaking)",
        text: "Reads a short written text (a Big Book or other enlarged text) with the teacher, using the title for prediction",
        atpPage: 71,
      },
      {
        concept: "Shared Reading (time has been allocated under Listening and Speaking)",
        text: "Answers literal questions about a story, for example, ‘What did the boy do at school?’",
        atpPage: 71,
      },
      {
        concept: "Shared Reading (time has been allocated under Listening and Speaking)",
        text: "Describes how a story made him/her feel, code switching if necessary",
        atpPage: 71,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Reads aloud from own book in a guided reading group with the teacher. This means the whole group reads the same story or non-fiction text with the teacher",
        atpPage: 71,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words)",
        atpPage: 71,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Reads with increasing fluency and expression",
        atpPage: 71,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Shows an understanding of punctuation when reading aloud",
        atpPage: 71,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Continues to build a sight vocabulary from the guided, shared and independent reading",
        atpPage: 71,
      },
      {
        concept: "Independent reading (in learners’ free time at school and at home)",
        text: "Reads own and others’ writing",
        atpPage: 72,
      },
      {
        concept: "Independent reading (in learners’ free time at school and at home)",
        text: "Reads independently books read in Guided Reading sessions and simple caption books and picture story books in the First Additional Language from the classroom reading corner",
        atpPage: 72,
      },
      {
        concept: "Independent reading (in learners’ free time at school and at home)",
        text: "Reads familiar poems and rhymes",
        atpPage: 72,
      },
      {
        concept: "Independent reading (in learners’ free time at school and at home)",
        text: "Uses children’s picture dictionaries (monolingual and bilingual) to find out the meaning of unknown words",
        atpPage: 72,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-04",
    term: 1,
    weeks: WEEKS,
    hours:
      "WRITING / LANGUAGE USE: Writing: Minimum time: 30 minutes per week; Maximum time: 1 hour per week; Language use: 30 minutes per week",
    kind: "topic",
    title: "WRITING",
    atpPages: "73",
    note: "WRITING / LANGUAGE USE",
    objectives: [
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Uses handwriting skills taught in Home Language",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Writes increasingly complex lists with headings, for example, Wild Animals: elephants, giraffes, lions, zebras",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Writes a simple text, for example, a birthday card",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "With guidance, writes a simple set of instructions, for example, a recipe",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Writes a paragraph of 4–6 sentences on a familiar topic",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Uses the writing process (drafting, writing, editing and publishing)",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Uses punctuation already taught in Home Language (full stops, commas, question marks, exclamation marks and inverted commas)",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Builds own word bank and personal dictionary",
        atpPage: 73,
      },
      {
        concept: "Writing Activities (minimum 30 minutes, maximum 1 hour per week)",
        text: "Uses children’s dictionaries (monolingual and bilingual)",
        atpPage: 73,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-05",
    term: 1,
    weeks: WEEKS,
    hours:
      "WRITING / LANGUAGE USE: Writing: Minimum time: 30 minutes per week; Maximum time: 1 hour per week; Language use: 30 minutes per week",
    kind: "topic",
    title: "LANGUAGE USE",
    atpPages: "73",
    note: "WRITING / LANGUAGE USE",
    objectives: [
      {
        concept: "Language Use Activities (30 minutes per week)",
        text: "Understands and uses the simple present tense",
        atpPage: 73,
      },
      {
        concept: "Language Use Activities (30 minutes per week)",
        text: "Understands and uses ‘There is/are’ For example, There is a book on the table.",
        atpPage: 73,
      },
      {
        concept: "Language Use Activities (30 minutes per week)",
        text: "Understands and uses the possessive form of nouns, for example, the book’s cover",
        atpPage: 73,
      },
      {
        concept: "Language Use Activities (30 minutes per week)",
        text: "Revises some of the grammar covered informally in Grades R to 2",
        atpPage: 73,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "LISTENING AND SPEAKING (ORAL): guidance",
    weeks: "Weeks 1–5",
    atpPage: 69,
    text: "Teachers select two themes that will allow them to introduce and recycle vocabulary, and cover the activities listed below. Note that the suggested themes/topics are simply suggestions. Teachers should choose their own appropriate themes depending on their context and the resources available. They should make sure that they have the necessary Big Books/ posters, rhymes, songs, games and real objects for the theme they have chosen. They should try to cover as many activities as possible in the time available.",
  },
  {
    term: 1,
    kind: "LISTENING AND SPEAKING (ORAL): guidance",
    weeks: "Weeks 1–5",
    atpPage: 69,
    text: "The teacher should assess the learners using the Informal Assessment Activities recommended for Weeks 1–5.",
  },
  {
    term: 1,
    kind: "LISTENING AND SPEAKING (ORAL): guidance",
    weeks: "Weeks 6–10",
    atpPage: 69,
    text: "Teachers select two new themes that will allow them to build on what they did in the first five weeks. The themes should allow the teacher to recycle simple, basic language structures and vocabulary as she communicates with the learners in the First Additional Language.",
  },
  {
    term: 1,
    kind: "LISTENING AND SPEAKING (ORAL): guidance",
    weeks: "Weeks 6–10",
    atpPage: 69,
    text: "Teachers should make sure that they cover all the activities, more than once if possible. They should assess the learners using the Informal Assessment Activities recommended for Weeks 6–10. The teachers should carry out the Formal Assessment Activity at the end of term.",
  },
  {
    term: 1,
    kind: "LISTENING AND SPEAKING (ORAL): Daily activities (30 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 69,
    text: "The activities vary in length. The teacher could do one longer activity or two or three short ones per week.",
  },
  {
    term: 1,
    kind: "LISTENING AND SPEAKING (ORAL): heading with no bullets of its own",
    weeks: "Whole term",
    atpPage: 70,
    text: "Focussed listening and speaking activities (30 minutes per week)",
  },
  {
    term: 1,
    kind: "LISTENING AND SPEAKING (ORAL): Listens to stories told and read (Shared Reading): guidance",
    weeks: "Whole term",
    atpPage: 70,
    text: "Twice a week, the teacher tells or reads a story (or a recount of events). Stories that are told can be dramatised using gestures and props to support meaning. Stories that are read should be from a Big Book or illustrated poster where all the children can see the pictures.",
  },
  {
    term: 1,
    kind: "LISTENING AND SPEAKING (ORAL): Development of concepts, vocabulary and language structures: guidance",
    weeks: "Whole term",
    atpPage: 70,
    text: "Through taking part in the above activities:",
  },
  {
    term: 1,
    kind: "Assessment: LISTENING AND SPEAKING (ORAL)",
    weeks: "Whole term",
    atpPage: 70,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities:\nListening and Speaking: (oral and/or practical)\nWeeks 1–5\n• Understands and responds to simple questions such as ‘When ….?’ ‘Why ….?\n• Identifies an object from a simple oral description, for example, ‘I am a very big animal. I have a very long neck. I can eat the leaves at the tops of trees. Who am I?’\nWeeks 6–10\n• Retells a story orally\n• Participates in a conversation on a familiar topic\nSuggested Formal Assessment Activity 1:\nListening and Speaking (oral and/ or practical)\n• Listens to a non-fiction text such as a factual recount or information report and answers comprehension questions orally\n• Gives a simple oral summary of 3 or 4 sentences of a non-fiction text\n• Demonstrates understanding of oral vocabulary by pointing to objects in the classroom or in a picture in response to questions/instructions from the teacher, for example, ‘What’s that?’ ‘Point to the elephant’s tusks’.",
  },
  {
    term: 1,
    kind: "READING AND PHONICS: Phonics (15 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 71,
    text: "The teacher revises single letters and some common consonant digraphs, using words that learners already know or high frequency words. When introducing a new word, she makes sure learners understand the meaning and use it in a sentence. She provides aural activities that require learners to identify the sounds of First Additional Language words they know. These activities should be short (5–10 minutes) and spaced out over the week. They can also be integrated with Listening and Speaking, and Reading activities.",
  },
  {
    term: 1,
    kind: "READING AND PHONICS: Shared Reading (time has been allocated under Listening and Speaking): guidance",
    weeks: "Whole term",
    atpPage: 71,
    text: "Shared reading is both a reading and a listening activity; it also involves speaking because learners talk about the text with their teacher. In Grade 3, Shared Reading will continue, but as part of Listening and Speaking",
  },
  {
    term: 1,
    kind: "READING AND PHONICS: Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 71,
    text: "Where teachers are using maximum time for the First Additional Language, they should divide their class into 5 same-ability reading groups. They should use graded reading schemes and make sure each group is working with texts at the instructional level (word recognition between 90%–95% accuracy). The teacher should work with one group each day for 15 minutes. While she is working with this group, the other learners will do paired reading or independent reading or activities related to the reading text.",
  },
  {
    term: 1,
    kind: "READING AND PHONICS: Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 71,
    text: "Where teachers are using minimum time for the First Additional Language, they should do whole class guided reading three times a week.",
  },
  {
    term: 1,
    kind: "READING AND PHONICS: Independent reading (in learners’ free time at school and at home): guidance",
    weeks: "Whole term",
    atpPage: 72,
    text: "Learners should be encouraged do independent reading in their First Additional Language when they have spare time in class, for example, if the teacher is working with the Guided Reading group, or when they have finished an activity ahead of time. It is important that every opportunity in class is used to develop their reading. Learners should also be encouraged to read at home for homework.",
  },
  {
    term: 1,
    kind: "Assessment: READING AND PHONICS",
    weeks: "Whole term",
    atpPage: 72,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities:\nPhonics: (oral and/or practical and/or written)\n• Builds and sounds out short (3 and 4-letter) words using sounds learnt.\nSuggested Formal Assessment Activity 1:\nPhonics: (oral and/or practical and/or written)\n• Identifies letter-sound relationships of all single letters, recognising differences in pronunciation between Home and First Additional Language\n• Recognises consonant digraphs (‘sh’, ‘ch’, ‘th’, ‘wh’) at the beginning of a word (e.g. sh-ip, ch-ip, th-in, wh-en)\n• Recognises consonant digraphs (‘sh’, ‘ch’, ‘th’) at the end of a word (e.g. fi-sh, ri-ch, wi-th)\nSuggestions for Informal Assessment Activities:\nReading: (oral and/or practical)\nShared Reading\n• Reads a short story (a Big Book or other enlarged text) with the teacher, using the title for prediction\n• Answers literal questions about a story, for example, ‘What happened when the giraffe began to drink?’\nGroup Guided Reading\n• Demonstrates comprehension and fluency when reading at own level with the teacher\nIndependent Reading\n• Demonstrates comprehension and fluency when reading independently\nSuggested Formal Assessment Activity 1:\nReading (oral and/ or practical)\nShared Reading\n• Retells a story or summarises a non-fiction text\nGroup Guided Reading\n• Reads stories in a guided reading group at own level with teacher. The whole group reads same story\n• Uses sight words, phonics and comprehension skills to make meaning",
  },
  {
    term: 1,
    kind: "WRITING / LANGUAGE USE: Writing Activities (minimum 30 minutes, maximum 1 hour per week): guidance",
    weeks: "Whole term",
    atpPage: 73,
    text: "One or two main writing activities where maximum time is being used and one activity where minimum time is being used",
  },
  {
    term: 1,
    kind: "WRITING / LANGUAGE USE: Language Use Activities (30 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 73,
    text: "In these activities learners will begin to focus on grammar in use. Grammar should be taught in a meaningful context.",
  },
  {
    term: 1,
    kind: "Assessment: WRITING / LANGUAGE USE",
    weeks: "Whole term",
    atpPage: 73,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities:\nWriting: (written)\n• With support, writes a simple set of instructions\nSuggested Formal Assessment Activity 1\nWriting: (written)\n• Writes a paragraph of 4–6 sentences on a familiar topic\nSuggestions for Informal Assessment Activities:\nLanguage Use: (written)\n• Writes meaningful captions for pictures using the frame: There is ________. There are ________.\n• Writes meaningful sentences using the possessive form of nouns with some accuracy\nSuggested Formal Assessment Activity 1\nWriting: (written)\n• Writes meaningful sentences in the simple present tense with some accuracy",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Source: CAPS book, not an ATP",
    issue:
      "No Grade 3 English First Additional Language teaching plan was found on the DBE Foundation Phase ATP pages (checked again by the founder on 11 December 2026). The founder decided on 11 December 2026 to fill this gap from the official CAPS book (Curriculum and Assessment Policy Statement (CAPS): English First Additional Language: Foundation Phase: Grades 1-3, 2011), which gives the content per grade and term but not per week. The curriculum version label stays '2026 ATP' only so that the importer files it with the other plans; every topic cites the CAPS book as its source.",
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
      "Each printed bullet under CONTENT/CONCEPTS/SKILLS is one objective, word for word. The book prints three components per term (LISTENING AND SPEAKING (ORAL), READING AND PHONICS, WRITING); to match the other Grade 1-3 plans, READING AND PHONICS is split into PHONICS and READING, and WRITING into WRITING and LANGUAGE USE, by the printed sub-headings. Each topic's note gives the component it is printed under; its hours are the whole component's suggested contact time. An objective's concept is the printed sub-heading above it, plus the printed weeks where the book gives them (for example 'Weeks 1 – 5'). Teacher guidance paragraphs, sub-headings with no bullets of their own, the assessment suggestions and the recommended resources are in the 'Weekly notes (not imported)' sheet, word for word. Is this split useful?",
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
    area: "A 2021 plan may exist after all",
    issue:
      "Open question 26 records that on 7 December 2026 a 46-page 2021 'Revised National Teaching Plan' for Grade 3 English First Additional Language (Terms 1-4) was found on the DBE 'Recovery plan' page (2021 ATPs / Foundation Phase / Grade 3 FAL). The founder checked again on 11 December 2026 and chose the CAPS book. Which should Grade 3 English FAL follow?",
    where: "Whole plan",
  },
  {
    area: "Printed as is",
    issue:
      "Kept exactly as printed, including 'vowel diagraphs' (Term 1, page 71) and the lead-in 'Through taking part in the above activities:', whose bullets begin with a small letter (it is in each such objective's transcriber note).",
    where: "Objectives sheet",
  },
];
