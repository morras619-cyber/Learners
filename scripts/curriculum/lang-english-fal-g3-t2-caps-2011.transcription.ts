/**
 * Word-for-word transcription of English First Additional Language, Grade 3, Term 2, from the CAPS book:
 * Curriculum and Assessment Policy Statement (CAPS): English First Additional Language: Foundation Phase: Grades 1-3 (2011), docs/sources/CAPS_FP_English_FAL_Gr1-3_2011.pdf,
 * PDF pages 74-79 (printed 69-74).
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
    code: "ENGFAL-G3-T2-01",
    term: 2,
    weeks: WEEKS,
    hours: "LISTENING AND SPEAKING (ORAL): 1 hour per week",
    kind: "topic",
    title: "LISTENING AND SPEAKING (ORAL)",
    atpPages: "74-75",
    note: "LISTENING AND SPEAKING (ORAL)",
    objectives: [
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Continues to develop an oral (listening and speaking) vocabulary using themes or topics such as ‘Growing Things’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Follows instructions, for example, ‘Put some soil in the pot almost to the top. Then put the seed in. Then cover the seed with a bit of soil. Lastly, water the seed.’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Gives simple instructions, for example, ‘Now water the seed.’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Understands and responds to simple questions such as ‘When …?’ ‘Why …?’ ‘What …?’ , for example, ‘What do you think the seed will grow into?’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Asks for clarification, for example, I don’t understand. Please explain it again.",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Responds to and makes requests, for example, ‘Can I use the dictionary, please?’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Participates in a short conversation on a familiar topic, for example, their friends and what they are doing",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Identifies an object from a simple oral description, for example, ‘I am small and hard. If you give me soil and water, I grow into a plant. What am I?’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Talks about objects in a picture or photograph in response to teacher’s instructions, for example, ‘What can you see in the photo? Tell me what you can see in the photo.’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Listens to a simple recount, for example, the teacher tells about growing a plant. ‘First I put some soil in a pot almost to the top. Then I put the seed in the pot and covered it with soil. After that I watered the seed. Then I watched the plant grow.’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Gives a simple oral recount, for example, tells about planting a seed and growing a plant",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Understands and uses language structures in context, for example, past tense: I watered the seed; prepositions: I put the seed in a pot",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Memorises and performs simple poems, action rhymes and songs, for example, ‘We are going to plant a bean in our little garden green.’",
        atpPage: 74,
      },
      {
        concept: "Daily activities (30 minutes per week)",
        text: "Plays language games, for example, I spy with my little eye …...",
        atpPage: 74,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Listens to short stories, personal recounts or non-fiction texts, for example, factual recounts, instructions, information reports, told or read from a Big Book or illustrated poster for enjoyment",
        atpPage: 75,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Listens to stories (e.g. The Enormous Turnip) and personal recounts and answers comprehension questions, for example, ‘How did they pull the turnip out of the ground?’",
        atpPage: 75,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Predicts what will happen next in a story or personal recount (What do you think will happen next?)",
        atpPage: 75,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Expresses feelings about the story (Did you like the story? Why/Why not?)",
        atpPage: 75,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Retells the story",
        atpPage: 75,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "Listens to a non-fiction text such as a factual recount or information report, for example Growing Plants, and answers comprehension questions, for example, ‘What do you need to grow a plant?’",
        atpPage: 75,
      },
      {
        concept: "Listens to stories told and read (Shared Reading)",
        text: "With the teacher’s help, gives a simple summary of the non-fiction text",
        atpPage: 75,
      },
      {
        concept: "Development of concepts, vocabulary and language structures",
        text: "continues to build oral vocabulary, including conceptual vocabulary, for example, describing processes – life cycle",
        atpPage: 75,
        note: "Printed lead-in: Through taking part in the above activities:",
      },
      {
        concept: "Development of concepts, vocabulary and language structures",
        text: "begins to develop understanding and ability to use simple language structures in the context of meaningful spoken language, for example, countable and uncountable nouns such as ‘seed’/’water’; articles ‘a’ and ‘the’; prepositions such as in a pot",
        atpPage: 75,
        note: "Printed lead-in: Through taking part in the above activities:",
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-02",
    term: 2,
    weeks: WEEKS,
    hours:
      "READING AND PHONICS: Minimum time: 1 hour per week; Maximum time: 1 hour 30 minutes per week",
    kind: "topic",
    title: "PHONICS",
    atpPages: "76",
    note: "READING AND PHONICS",
    objectives: [
      {
        concept: "Phonics (15 minutes per week) – Weeks 1 – 5",
        text: "Recognises at least three new vowel digraphs (e.g. ‘ea’ as in eat, ‘oa’ as in boat, short ‘oo’ as in book etc.)",
        atpPage: 76,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 1 – 5",
        text: "Recognises silent ‘e’ in words (e.g. cake, time, hope, note)",
        atpPage: 76,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 1 – 5",
        text: "Builds and sounds out words using sounds learnt",
        atpPage: 76,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 6 – 10",
        text: "Uses consonant blends to build up and break down words (e.g. ri-ng, i-nk, bla-ck, ch-op, cl-ap)",
        atpPage: 76,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 6 – 10",
        text: "Recognises known rhyming words (e.g. fly, sky, dry, cry, try)",
        atpPage: 76,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 6 – 10",
        text: "Distinguishes between long and short vowel sounds orally as in ‘boot’ and ‘book’, ‘fool’ and ‘full’, ‘kite’ and ‘kit’",
        atpPage: 76,
      },
      {
        concept: "Phonics (15 minutes per week) – Weeks 6 – 10",
        text: "Builds and sounds out words using sounds learnt",
        atpPage: 76,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-03",
    term: 2,
    weeks: WEEKS,
    hours:
      "READING AND PHONICS: Minimum time: 1 hour per week; Maximum time: 1 hour 30 minutes per week",
    kind: "topic",
    title: "READING",
    atpPages: "76-77",
    note: "READING AND PHONICS",
    objectives: [
      {
        concept: "Shared Reading (Time has been allocated under Listening and Speaking)",
        text: "Reads a short written text (a Big Book or other enlarged text) with the teacher, using the title for prediction",
        atpPage: 76,
      },
      {
        concept: "Shared Reading (Time has been allocated under Listening and Speaking)",
        text: "Answers literal questions about a story, for example, ‘Who grew the enormous turnip?’",
        atpPage: 76,
      },
      {
        concept: "Shared Reading (Time has been allocated under Listening and Speaking)",
        text: "Describes how a story made him/her feel, code switching if necessary",
        atpPage: 76,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Reads aloud from own book in a guided reading group with the teacher. This means the whole group reads the same story or non-fiction text with the teacher",
        atpPage: 76,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words)",
        atpPage: 76,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Reads with increasing fluency and expression",
        atpPage: 76,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Shows an understanding of punctuation when reading aloud",
        atpPage: 76,
      },
      {
        concept: "Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week)",
        text: "Continues to build a sight vocabulary from the guided, shared and independent reading",
        atpPage: 76,
      },
      {
        concept: "Independent reading (in learners’ free time at school and at home)",
        text: "Reads own and others’ writing",
        atpPage: 77,
      },
      {
        concept: "Independent reading (in learners’ free time at school and at home)",
        text: "Reads independently books read in Guided Reading sessions and simple caption books and picture story books in the First Additional Language from the classroom reading corner",
        atpPage: 77,
      },
      {
        concept: "Independent reading (in learners’ free time at school and at home)",
        text: "Reads familiar poems and rhymes",
        atpPage: 77,
      },
      {
        concept: "Independent reading (in learners’ free time at school and at home)",
        text: "Uses children’s picture dictionaries (monolingual and bilingual) to find out the meaning of unknown words",
        atpPage: 77,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-04",
    term: 2,
    weeks: WEEKS,
    hours:
      "WRITING / LANGUAGE USE: Writing: Minimum time: 30 minutes per week; Maximum time: 1 hour per week; Language use: 30 minutes per week",
    kind: "topic",
    title: "WRITING",
    atpPages: "78",
    note: "WRITING / LANGUAGE USE",
    objectives: [
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Uses handwriting skills taught in Home Language",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Writes increasingly complex lists with headings, for example, Things plants need: water, soil, air, sunlight",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "With guidance, writes a simple set of instructions, for example, how to grow a plant",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Writes a paragraph of 4–6 sentences on a familiar topic",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Organises information in a chart, table or bar graph, for example, the life cycle of a plant",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Uses the writing process (drafting, writing, editing and publishing)",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Uses punctuation already taught in Home Language (full stops, commas, question marks, exclamation marks and inverted commas)",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Builds own word bank and personal dictionary",
        atpPage: 78,
      },
      {
        concept: "Writing Activities (Minimum 30 minutes, maximum 1 hour per week)",
        text: "Uses children’s dictionaries (monolingual and bilingual)",
        atpPage: 78,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-05",
    term: 2,
    weeks: WEEKS,
    hours:
      "WRITING / LANGUAGE USE: Writing: Minimum time: 30 minutes per week; Maximum time: 1 hour per week; Language use: 30 minutes per week",
    kind: "topic",
    title: "LANGUAGE USE",
    atpPages: "78",
    note: "WRITING / LANGUAGE USE",
    objectives: [
      {
        concept: "Language Use Activities (30 minutes per week)",
        text: "Understands and uses the present progressive, for example, ‘We are planting a seed’",
        atpPage: 78,
      },
      {
        concept: "Language Use Activities (30 minutes per week)",
        text: "Countable and uncountable nouns, for example, bottles/water",
        atpPage: 78,
      },
      {
        concept: "Language Use Activities (30 minutes per week)",
        text: "Revises some of the grammar covered informally in Grades R to 2",
        atpPage: 78,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 2,
    kind: "LISTENING AND SPEAKING (ORAL): guidance",
    weeks: "Weeks 1–5",
    atpPage: 74,
    text: "Teachers select two themes that allow them to introduce and recycle vocabulary, and cover the activities listed below. Note that the suggested themes/topics are simply suggestions. Teachers should choose their own appropriate themes depending on their context and the resources available. They should make sure that they have the necessary Big Books/posters, rhymes, songs, games and real objects for the theme they have chosen.",
  },
  {
    term: 2,
    kind: "LISTENING AND SPEAKING (ORAL): guidance",
    weeks: "Weeks 1–5",
    atpPage: 74,
    text: "Teachers should try to cover as many activities as possible in the time available. They should assess the learners using the Informal Assessment Activities recommended for Weeks 1–5.",
  },
  {
    term: 2,
    kind: "LISTENING AND SPEAKING (ORAL): guidance",
    weeks: "Weeks 6–10",
    atpPage: 74,
    text: "Teachers select two new themes that will allow them to build on what they did in the first five weeks. The themes should allow them to introduce new vocabulary and consolidate vocabulary already taught. The themes should also allow the teacher to constantly recycle simple, basic language structures as she communicates with the learners in the First Additional Language.",
  },
  {
    term: 2,
    kind: "LISTENING AND SPEAKING (ORAL): guidance",
    weeks: "Weeks 6–10",
    atpPage: 74,
    text: "Teachers should try to cover as many activities as possible in the time available. They should assess the learners using the Informal Assessment Activities recommended for Weeks 6–10. They should carry out the Formal Assessment Activities.",
  },
  {
    term: 2,
    kind: "LISTENING AND SPEAKING (ORAL): Daily activities (30 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 74,
    text: "The activities vary in length. The teacher could do one longer activity or two or three short ones per week.",
  },
  {
    term: 2,
    kind: "LISTENING AND SPEAKING (ORAL): heading with no bullets of its own",
    weeks: "Whole term",
    atpPage: 75,
    text: "Focussed listening and speaking (30 minutes per week)",
  },
  {
    term: 2,
    kind: "LISTENING AND SPEAKING (ORAL): Listens to stories told and read (Shared Reading): guidance",
    weeks: "Whole term",
    atpPage: 75,
    text: "Twice a week, depending on the time available, the teacher tells or reads a story (or a recount of events). Stories that are told can be dramatised using gestures and props to support meaning. Stories that are read should be from a Big Book or illustrated poster where all the children can see the pictures.",
  },
  {
    term: 2,
    kind: "LISTENING AND SPEAKING (ORAL): Development of concepts, vocabulary and language structures: guidance",
    weeks: "Whole term",
    atpPage: 75,
    text: "Through taking part in the above activities:",
  },
  {
    term: 2,
    kind: "Assessment: LISTENING AND SPEAKING (ORAL)",
    weeks: "Whole term",
    atpPage: 75,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities:\nListening and Speaking: (oral and/or practical)\nWeeks 1–5\n• Talks about a picture or photograph\n• Participates in a short conversation on a familiar topic\nWeeks 6–10\n• Listens to a simple oral recount\n• Gives a simple oral recount\nSuggested Formal Assessment Activity 2:\nListening and Speaking (oral and/ or practical)\n• Listens to a non-fiction text and answers comprehension questions orally\n• Demonstrates understanding of oral vocabulary by pointing to objects in the classroom or in a picture in response to questions/instructions from the teacher, for example, ‘What’s that?’ ‘Point to the roots.’\nSuggested Formal Assessment Activity 3:\nListening and Speaking (oral and/or practical)\n• Listens to a story and retells it\n• Demonstrates understanding of oral vocabulary by pointing to objects in the classroom or in a picture in response to questions/instructions from the teacher, for example, ‘What’s that?’ ‘Point to the roots.’",
  },
  {
    term: 2,
    kind: "READING AND PHONICS: Phonics (15 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 76,
    text: "The teacher Introduces common vowel digraphs, consonant blends and the silent ‘e’, using words that learners already know or high frequency words. When introducing a new word, the teacher makes sure learners understand the meaning and can use it in a sentence. She provides aural activities that require learners to recognise words that rhyme. These activities should be short (5–10 minutes) and spaced out over the week. They can also be integrated with Listening and Speaking, and Reading activities.",
  },
  {
    term: 2,
    kind: "READING AND PHONICS: Shared Reading (Time has been allocated under Listening and Speaking): guidance",
    weeks: "Whole term",
    atpPage: 76,
    text: "Shared reading is both a reading and a listening activity; it also involves speaking because learners talk about the text with their teacher. In Grade 3, Shared Reading will continue, but as part of Listening and Speaking",
  },
  {
    term: 2,
    kind: "READING AND PHONICS: Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 76,
    text: "Where teachers are using maximum time for the First Additional Language, they should divide their class into 5 same-ability reading groups. They should use graded reading schemes and make sure each group is working with texts at the instructional level (word recognition between 90%–95% accuracy). The teacher should work with one group each day for 15 minutes. While she is working with this group, the other learners will do paired reading or independent reading or do activities related to the reading text.",
  },
  {
    term: 2,
    kind: "READING AND PHONICS: Group Guided Reading (Minimum 45 minutes, maximum 1 hour 15 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 76,
    text: "Where teachers are using minimum time for the First Additional Language, they should do whole class guided reading three times a week.",
  },
  {
    term: 2,
    kind: "READING AND PHONICS: Independent reading (in learners’ free time at school and at home): guidance",
    weeks: "Whole term",
    atpPage: 77,
    text: "Learners should be encouraged do independent reading in their First Additional Language when they have spare time in class, for example, if the teacher is working with the Guided Reading group, or when they have finished an activity ahead of time. It is important that every opportunity in class is used to develop their reading. Learners should also be encouraged to read at home for homework.",
  },
  {
    term: 2,
    kind: "Assessment: READING AND PHONICS",
    weeks: "Whole term",
    atpPage: 77,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities:\nPhonics: (oral and/or practical and/or written)\n• Distinguishes between long and short vowel sounds orally as in ‘boot’ and ‘book’, ‘fool’ and ‘full’, ‘kite’ and ‘kit’\nSuggested Formal Assessment Activity 2:\nPhonics: (oral and/or practical and/or written)\n• Recognises at least three new vowel digraphs (e.g. ‘ea’ as in eat, ‘oa’ as in boat, short ‘oo’ as in book etc.)\n• Recognises silent ‘e’ in words (e.g. cake, time, hope, note)\nSuggested Formal Assessment Activity 3:\nPhonics: (oral and/or practical and/or written)\n• Uses consonant blends to build up and break down words (e.g. ri-ng, i-nk, bla-ck, ch-op, cl-ap)\n• Builds and sounds out words using sounds learnt\nSuggestions for Informal Assessment Activities:\nReading: (oral and/or practical)\nShared reading\n• Answers short oral questions about the text\n• Retells part of the story with the help of the teacher\nGroup Guided Reading\n• Demonstrates comprehension and fluency when reading at own level with the teacher\nSuggested Formal Assessment Activity\nReading (oral and/ or practical)\nShared Reading\n• Answers literal questions about a story or non-fiction text, for example, ‘What is the first thing that happens to the bean seed when it grows?’\nGroup Guided Reading\n• Demonstrates comprehension and fluency when reading at own level with the teacher\nPaired/Independent reading\n• Demonstrates comprehension and fluency when reading independently",
  },
  {
    term: 2,
    kind: "WRITING / LANGUAGE USE: Writing Activities (Minimum 30 minutes, maximum 1 hour per week): guidance",
    weeks: "Whole term",
    atpPage: 78,
    text: "One or two main writing activities where maximum time is being used and one activity where minimum time is being used",
  },
  {
    term: 2,
    kind: "WRITING / LANGUAGE USE: Language Use Activities (30 minutes per week): guidance",
    weeks: "Whole term",
    atpPage: 78,
    text: "In these activities learners will begin to focus on grammar in use. Grammar should be taught in a meaningful context.",
  },
  {
    term: 2,
    kind: "Assessment: WRITING / LANGUAGE USE",
    weeks: "Whole term",
    atpPage: 78,
    text: "ASSESSMENT\nSuggestions for Informal Assessment Activities:\nWriting: (written)\n• Organises information in a chart, table or bar graph\nSuggested Formal Assessment Activity 2\nWriting: (written)\n• Writes a paragraph of 6–8 sentences on a familiar topic\nSuggested Formal Assessment Activity 3\n• With support, writes a simple set of instructions, for example, a recipe\nSuggestions for Informal Assessment Activities:",
  },
  {
    term: 2,
    kind: "Assessment: WRITING / LANGUAGE USE",
    weeks: "Whole term",
    atpPage: 79,
    text: "Language Use: (written)\n• Writes meaningful sentences using countable and uncountable nouns with some accuracy\nSuggested Formal Assessment Activity 2\nLanguage Use: (written)\n• Completes sentences using the present progressive tense\nSuggested Formal Assessment Activity 3\nLanguage Use: (written)\n• Writes meaningful sentences in the present progressive tense with some accuracy",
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
