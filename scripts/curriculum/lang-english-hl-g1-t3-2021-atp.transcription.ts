/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 1, Term 3
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_1_Term_3.pdf.
 *
 * No newer plan for this subject and grade was on the DBE website when this was made, so the
 * 2021 revised plan is used. It is clearly labelled as such.
 *
 * The plan is a week grid. Each 'CAPS Topic' band is one topic, titled as printed; each cell under
 * it is one objective, word for word, with its week(s) (and the row's name) as the concept.
 * Guidelines, resources, assessment and other notes are in WEEKLY_NOTES (spreadsheet only, not
 * imported). Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by reading the PDF's ruled table lines with a script (rows and columns from the rules,
 * cells spanning several weeks kept together), checking pages against the page images, and
 * checking by script that every printed word is kept. This file is only used to build the review
 * spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 1, Term 3",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_1_Term_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G1-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2",
    note: "Minimum Time: 45 mins (3 x 15 mins) Maximum Time: 1 hour (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Listens without interrupting showing respect for the speaker\n– Says poems and rhymes and does the actions\n– Listens to a story with interest and enjoyment, drawing a picture and writing a caption about it.",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Listens to instructions and announcements and responds appropriately\n– Listens without interrupting showing respect for the speaker\n– Talks about personal experiences such as tells news using the correct sequence\n– Says poems and rhymes and does the actions\n– Sequences pictures of a story and matches captions with pictures\n– Participates in discussions, asking and answering questions",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Listens to instructions and announcements and responds appropriately\n– Listens without interrupting showing respect for the speaker\n– Talks about personal experiences such as tells news using the correct sequence\n– Says poems and rhymes and does the actions\n– Listens to a story with interest and enjoyment, drawing a picture and writing a caption about it.\n– Identifies similarities and differences using the correct vocabulary\n– Understands and uses appropriate language of different subjects",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Listens to instructions and announcements and responds appropriately\n– Listens without interrupting showing respect for the speaker\n– Talks about personal experiences such as tells news using the correct sequence\n– Says poems and rhymes and does the actions\n– Listens for the details in stories and answers open-ended questions\n– Uses an ever-increasing vocabulary when speaking\n– Understands and uses appropriate language of different subjects",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Listens to instructions and announcements and responds appropriately\n– Listens without interrupting showing respect for the speaker\n– Talks about personal experiences such as tells news using the correct sequence\n– Says poems and rhymes and does the actions\n– Understands and uses appropriate language of different subjects\n– Role plays different situations, using appropriate language\n– Uses an ever-increasing vocabulary when speaking",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "– Talks about personal experiences such as tells news using the correct sequence\n– Listens to a story with interest and enjoyment, drawing a picture and writing a caption about it.\n– Listens for the details in stories and answers open-ended questions",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G1-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2",
    note: "(Minimum time 5 x 15 minutes per week; Maximum time 5 x 15 minutes per week)\nRevise single letter sounds\nIntroduce common consonant blends and consonant digraphs",
    objectives: [
      {
        concept: "Week 1",
        text: "– Identifies letter-sound relationships of single letters\n– Distinguishes aurally between different beginning and end sounds of words\n– Builds words with sounds learnt into two word families\n– Builds up and breaks down simple words beginning with a single consonant into onset (the initial sound) and rime ( the last part of the syllable) e.g. h-en, p-en. t-in, p-in, identifying the rhymes",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Identifies letter-sound relationship of single letters\n– Groups common words into sound families e.g. hot, hop, hob\n– Revise word families using short vowel sounds learnt\n– Builds 3-letter words using single letters\n– Builds up and breaks down simple words beginning with a single consonant into onset (the initial sound) and rime ( the last part of the syllable) e.g. h-en, p-en. t-in, p-in, identifying the rhymes\n– Reads phonic words in sentences and other texts",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Identifies letter-sound relationship of single letters\n– Revise word families using short vowel sounds learnt\n– Builds 3-letter words using single letters\n– Groups common words into sound families\n– Uses consonant blends to build up and break down words (e.g. r and l blends: bl-ack; fl-op; sl-ip)\n– Reads phonic words in sentences and other texts",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Identifies letter-sound relationship of single letters\n– Builds 3-letter words using single letters\n– Groups common words into sound families\n– Uses consonant blends to build up and break down words (e.g. r and l blends: bl-ack; fl-op; sl-ip)\n– Recognises common consonant digraphs (sh, ch, th) at the beginning of a word\n– Reads phonic words in sentences and other texts",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Identifies letter-sound relationship of single letters\n– Builds 3-letter words using single letters\n– Groups common words into sound families\n– Uses consonant blends to build up and break down words (e.g. r and l blends: bl-ack; fl-op; sl-ip)\n– Recognises common consonant digraphs (sh, ch, th) at the beginning of a word\n– Reads phonic words in sentences and other texts",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Identifies letter-sound relationship of single letters\n– Recognises common consonant digraphs (sh, ch, th) at the beginning of a word\n– Reads phonic words in sentences and other texts",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G1-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "2-3",
    note: "It is important to read point 8 in guidelines on first page.\nShared Reading: Minimum time: 3 x 15minutes per week; Maximum time: 5x 15 minutes per week\nGroup Guided: 2 x 15 minutes per day for 5 days (2 groups daily)\nIndependent/Paired: 2x a week",
    objectives: [
      {
        concept: "Weeks 1-10 (Reading)",
        text: "– When reading, model the use of phonic decoding skills and other strategies that include context clues and structural analysis. Refer to the Five Finger Strategy in Section 2. (p16). Start teaching children this process when they meet unknown words.\n– Teach children to monitor themselves when reading, both in the area of word recognition and comprehension. (Children are taught to ask: ‘Does it sound right?’, ‘Does it look right?’ and ‘Does it make sense?’) Model the process in Shared Reading and apply it in Guided Reading with support.\n– Paired/Independent reading. Select texts that are at the independent reading level of the child (simpler than those used in Shared Reading with more than 95% word recognition accuracy when reading the text)",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Answers a wide variety of types of questions based in the texts read including higher order type questions\n– Discusses the use of capital letters and full stops",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Discusses the story, identifying the main idea in the text, the main characters, etc\n– Uses cover of book to predict ending and storyline\n– Discusses the use of capital letters and full stops",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Identifies the sequence of events and the setting of the story\n– Recognises cause and effect in the story (e.g. the boy fell off his bike because he rode too quickly down the steep hill).\n– Answers higher-order questions based on the passage read (e.g. “do you think…?\nWhy did…?”",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Identifies the sequence of events and the setting of the story\n– Recognises cause and effect in the story (e.g. the boy fell off his bike because he rode too quickly down the steep hill).\n– Answers higher-order questions based on the passage read (e.g. “do you think…? Why did…?”\n– Gives an opinion on what was read",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Identifies the sequence of events and the setting of the story\n– Answers higher-order questions based on the passage read (e.g. “do you think…? Why did…?”\n– Gives an opinion on what was read\n– Interprets information from posters, pictures and simple tables (e.g. calendar)",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Uses cover of book to predict ending and storyline\n– Interprets information from posters, pictures and simple tables (e.g. calendar)",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Begins to monitor self when reading, both in the area of word recognition and comprehension",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Uses phonics, context clues, structural analysis and sight words when reading\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Uses phonics, context clues, structural analysis and sight words when reading\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Uses phonics, context clues, structural analysis and sight words when reading\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Reads with increasing fluency and expression\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Uses phonics, context clues, structural analysis and sight words when reading\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Reads with increasing fluency and expression\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Reads with increasing fluency and expression",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Independent)",
        text: "– Reads books read in Shared Reading sessions and books from the classroom reading corner.",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Independent)",
        text: "– Reads aloud to a partner\n– Reads books read in Shared Reading sessions and books from the classroom reading corner.",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Independent)",
        text: "– Reads own and others writing\n– Reads books read in Shared Reading sessions and books from the classroom reading corner.",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Independent)",
        text: "– Reads aloud to a partner\n– Reads books read in Shared Reading sessions and books from the classroom reading corner.",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Independent)",
        text: "– Reads own and others writing\n– Reads books read in Shared Reading sessions and books from the classroom reading corner.",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Independent)",
        text: "– Reads books read in Shared Reading sessions and books from the classroom reading corner.",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G1-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "3",
    note: "3 x 15 minutes per week.",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Building on, and linking to, Shared Reading, discussions and personal experiences\n– Demonstrate the writing process (drafting, editing, writing and publishing) during Shared writing\n– Model the use of correct punctuation and writing in the past tense.\n– Provide additional support to those children who still cannot write a sentence of own news.",
        atpPage: 3,
      },
      {
        concept: "Week 1",
        text: "– Writes words to form a sentence using sounds learnt and common sight words",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3",
        text: "– Writes words to form a sentence using sounds learnt and common sight words\n– Writes and illustrates a short sentence on a topic to contribute to a book for the reading corner\n– Builds own word bank and personal dictionary using initial letter of words such as cat, dog, eat",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Writes a message on a card such as a get well card\n– Begins to use capital letters and full stops, including capital letters for names\n– Writes at least two sentences of own news or shared writing using the past tense\n– Contributes ideas and words for a class story in Shared Writing sessions\n– Builds own word bank and personal dictionary using initial letter of words such as cat, dog, eat",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Writes words to form a sentence using sounds learnt and common sight words\n– Begins to use capital letters and full stops, including capital letters for names\n– Writes at least two sentences of own news or shared writing using the past tense\n– Contributes ideas and words for a class story in Shared Writing sessions\n– Builds own word bank and personal dictionary using initial letter of words such as cat, dog, eat",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Writes at least two sentences of own news or shared writing using the past tense\n– With help, uses nouns and pronouns (I, you, he, she, it) correctly in writing\n– Contributes ideas and words for a class story in Shared Writing sessions\n– Writes and illustrates a short sentence on a topic to contribute to a book for the reading corner\n– Builds own word bank and personal dictionary using initial letter of words such as cat, dog, eat",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "– Writes a message on a card such as a get well card\n– With help, uses nouns and pronouns (I, you, he, she, it) correctly in writing\n– Contributes ideas and words for a class story in Shared Writing sessions",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G1-T3-05",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "3-4",
    note: "4 x 15 minutes per week.\nRevise the formation of lower case letters\nBegin to teach capital letters and numerals\nDemonstrate the correct spacing of letters in a word and words in a sentence",
    objectives: [
      {
        concept: "Week 1",
        text: "– Holds pencil and crayon correctly\n– Forms lower case letters correctly according to size and position, that is, starts and ends in the correct place automatically\n–",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3",
        text: "– Holds pencil and crayon correctly\n– Forms lower case letters correctly according to size and position, that is, starts and ends in the correct place automatically\n– Forms some frequently used upper case letters correctly\n– Forms numerals correctly\n– Copies and writes words with correct spacing",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Holds pencil and crayon correctly\n– Forms lower case letters correctly according to size and position, that is, starts and ends in the correct place automatically\n– Forms some frequently used upper case letters correctly\n– Forms numerals correctly\n– Copies and writes words with correct spacing\n– Copies and writes short sentences correctly",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Holds pencil and crayon correctly\n– Forms lower case letters correctly according to size and position, that is, starts and ends in the correct place automatically\n– Forms some frequently used upper case letters correctly\n– Forms numerals correctly\n– Copies and writes words with correct spacing\n– Copies and writes short sentences correctly",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Holds pencil and crayon correctly\n– Forms lower case letters correctly according to size and position, that is, starts and ends in the correct place automatically\n– Forms some frequently used upper case letters correctly\n– Forms numerals correctly\n– Copies and writes words with correct spacing\n– Copies and writes short sentences correctly",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "– Forms numerals correctly\n– Copies and writes words with correct spacing\n– Copies and writes short sentences correctly",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 1,
    text: "English Home Language Grade 1\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given.\n3. Content is scaffolded across weeks\n4. There should be a strong integration between the subjects.\n5. All Topics in Language are integrated, and Daily Activities are not time specific but used throughout the day\n6. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared Reading / Shared Writing process, word and sentence level work is done (e.g\nphonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading and Writing focus time, the foundation is laid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall\nOUTSIDE of the Reading and Writing Focus time\n The Core skills and knowledge from the different areas support this and are not stand alone\n7. It is important to read Section 2 as this contains information on methodology\n8. The ATP must be mediated at school level to accommodate the school policies e.g. the Phonics programme being used will determine which sounds are taught and in which weeks these will be taught\n9. Whenever group work is done, social distancing is to be adhered to.\n10. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 3: SUBJECT: English HL Grade 1\nTerm 2 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n49 days",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore\nReading",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Concepts, Skills and Values\nShared\nGroup Guided\nIndependent\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Pre-requisite knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning\nSBA An example of an Assessment Task",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "Term 2 core concepts, knowledge and values",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 4,
    text: "Reading series Flash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 4,
    text: "Reading series Flash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4-5",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6-7",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8-9",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 3,
    kind: "Assessment for learning",
    weeks: "1-3",
    atpPage: 4,
    text: "From Abridged CAPS Section 4 Amendments, pages 6 - 10",
  },
  {
    term: 3,
    kind: "Assessment for learning",
    weeks: "4-10",
    atpPage: 4,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally, practically and written\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.\n– The assessment of oral activities should be integrated with Life Skills and Mathematics whenever possible\n– Assessment is a continuous planned process of gathering, recording, interpreting, using and reporting information about a child’s progress and achievement in developing knowledge, skills and attitudes\n– It is also important to note that each assessment task should not be seen as a single event or test, but must comply with the principles of continuous assessment at all times\n– Assessment Task is made up of a number of parts dealing with different aspects of Language in Grades 1-3. It is important to note that the principle of alignment and integration of the language programme as demonstrated in the ‘Reading and Writing focus time” (pages 11-12, FP CAPS Home Language section 2) should inform the design of an assessment task whenever possible.\n– In order to design a Programme of Assessment\n– The assessment task should be structured in such a way that there is a balance of skills that are assessed. This will assist in not assessing the same skills and concepts while neglecting others;\n– Use the Grade overview in Section 3 of the CAPS (all languages) (this ATP) as a guide to ensure content coverage\n– Content coverage is per term as indicated in Section 3 and not per week; and selection of content/skills and knowledge must not leave a gap throughout the four terms",
  },
  {
    term: 3,
    kind: "SBA An example of an Assessment Task",
    weeks: "4-10",
    atpPage: 4,
    text: "Listening and speaking:\n– Listens for the details in stories and answers open-ended questions\nPhonics:\n– Written: Recognises common consonant digraphs (sh, ch, th) at the beginning of a word (Reading focus time: Focussed Phonic session)\nReading:\n– Oral: Group Guided Reading (GGR) Read aloud from own book during with teacher and on his/her own (word recognition, read for meaning) (Reading focus time)\n– Oral: Recognises cause and effect in the story (e.g. the boy fell off his bike because he rode too quickly down the steep hill).\nUses phonics, context clues, structural analysis and sight words when reading\nMonitors self when reading, both in the area of word recognition and comprehension\n– Comprehension skills: Answers higher-order questions based on the passage read (e.g. “do you think…? Why did…?” (Reading focus time)\nWriting:\n– Writes 2 sentences of own news, with correct sentence construction\nHandwriting:\n– Forms lower case letters correctly according to size and position, that is, starts and ends in the correct place automatically",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for English Home Language Grade 1 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. Is this what schools use in 2026?",
    where: "Whole plan",
  },
  {
    area: "How the plan was copied",
    issue:
      "The plan is a week grid. Each 'CAPS Topic' band (for example LISTENING AND SPEAKING, PHONICS, READING) is one topic, titled as printed; the rest of the band (time allocation, instructions) is the topic note. Each cell under it is one objective, word for word; its concept is its week or weeks, plus the row's name where the topic has several rows (for example 'Shared', 'Group Guided'). The general row name 'Core Concepts, Skills and Values' is left out of the concept, and long row names are shortened; every row heading is kept word for word in the 'Weekly notes' sheet. Rows printed before the first CAPS topic (the suggested themes) are a topic of their own. Bullets are written '– ', sub-bullets '◦ ', and small tables inside a cell one row per line with ' | ' between the columns. Is this split useful?",
    where: "Whole plan",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Not imported",
    issue:
      "The guideline pages, page headings, resources, pre-requisite knowledge, extension activities, curriculum coverage tracking, informal and formal assessment rows, assessment programmes, checklists, rubrics and phonics overviews are kept word for word in the 'Weekly notes (not imported)' sheet only.",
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
    area: "Term label in the grid",
    issue:
      "The top-left cell of the week grid says 'Term 2', but the file name, the DBE link and the page title say this is the plan for the term loaded here. We used the title's term. Is the grid label a slip?",
    where: "Term 3, grid heading",
  },
];
