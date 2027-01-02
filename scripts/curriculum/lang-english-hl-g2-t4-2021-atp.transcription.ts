/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 2, Term 4
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_2_Term_4.pdf.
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
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 2, Term 4",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_2_Term_4.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G2-T4-01",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2",
    note: "Minimum Time: 45 mins per week (3 x 15 mins) Maximum Time: 1 hour per week (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Talks about personal experiences and more general news e.g. tells news\n– Participates in discussions, asking and answering questions\n– Tells jokes and riddles using language imaginatively\n–",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Listens without interrupting, asking questions for clarification and commenting on what was heard\n– Talks about personal experiences and more general news. For example, tells news using descriptive language\n– Suggests solutions to a problem, especially during Mathematics\n– Participates in playing word games such as I spy…\n– Listens to a complex sequence of instructions and responds appropriately\n– Tells jokes and riddles using appropriate volume and intonation",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Listens without interrupting, asking questions for clarification and commenting on what was heard\n– Talks about personal experiences and more general news. For example, tells news using descriptive language\n– Uses terms such as noun, adjective, verb, pronoun, comma, question mark, paragraph when talking about own writing\n– Understands and uses appropriate language of different subjects\n– Suggests solutions to a problem, especially during Mathematics\n– Participates in discussions, suggesting topics for discussion and asking questions for information and reporting back on the group’s work\n– Participates in playing word games such as I spy…\n– Listens to a complex sequence of instructions and responds appropriately",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Listens without interrupting, asking questions for clarification and commenting on what was heard\n– Talks about personal experiences and more general news. For example, tells news using descriptive language\n– Uses terms such as noun, adjective, verb, pronoun, comma, question mark, paragraph when talking about own writing\n– Understands and uses appropriate language of different subjects\n– Suggests solutions to a problem, especially during Mathematics\n– Listens and responds to a speaker the child cannot see\n– Answers open-ended questions and justifies answer, e.g., “Why do you say that?”",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Talks about personal experiences and more general news. For example, tells news using descriptive language\n– Uses terms such as noun, adjective, verb, pronoun, comma, question mark, paragraph when talking about own writing\n– Understands and uses appropriate language of different subjects\n– Suggests solutions to a problem, especially during Mathematics\n– Listens to the details in stories and answers high-order questions e.g. ‘Do you think he was right to …?’\n– Expresses feelings about a text and gives reasons e.g. ‘It made me angry because …’",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "– Participates in playing word games such as I spy…\n– Listens to a complex sequence of instructions and responds appropriately\n– Expresses feelings about a text and gives reasons e.g. ‘It made me angry because …’",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T4-02",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2",
    note: "Minimum time: 1 hour per week (4 x 15 mins); Maximum time: 1 hour 15 mins per week (5 x 15 mins)\nIntroduce new vowel digraphs, diphthongs and blends.\nEnsure the children understand the words they are sounding and can use them to form meaningful sentences.\nGuide children to use their phonic knowledge to spell unfamiliar words",
    objectives: [
      {
        concept: "Week 1",
        text: "– Aurally revises plurals (‘s’ and ‘es’), ‘ing’ and ‘ed’ at the end of words\n– Recognises common double consonants such as ll, ss, zz at the end of the word such as doll, fuss, buzz\n– Groups common words into sound families such as ‘oy’, ‘oi’, ‘ay’, ‘ai’",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Recognises at least 5 new vowel digraphs (e.g. ‘ar’ as in car, ‘er’ as in fern, ‘ir’ as in shirt, ‘or’ as in short, ‘ur’ as in church\n– Revises silent ‘e’/split digraph in words (e.g. cake, time, hope)\n– Build words using phonics sounds taught during the year\n– Reads words from phonics lessons in sentences and other texts\n– Learns to spell ten words taken from phonics lessons and sight words\n– Write 2 sentences dictated by teacher",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Recognises vowel digraphs and diphthongs (e.g. ‘oa’, ‘oe’, ‘ow’ as in cow and ‘ow’ as in show)\n– Recognises at least 5 new vowel digraphs (e.g. ‘ar’ as in car, ‘er’ as in fern, ‘ir’ as in shirt, ‘or’ as in short, ‘ur’ as in church\n– Reads words from phonics lessons in sentences and other texts\n– Learns to spell ten words taken from phonics lessons and sight words\n– Write 2 sentences dictated by teacher",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Recognises vowel digraphs and diphthongs (e.g. ‘oa’, ‘oe’, ‘ow’ as in cow and ‘ow’ as in show)\n– Recognises and uses suffixes (e.g. –ly, ‘ies’)\n– Reads words from phonics lessons in sentences and other texts\n– Learn to spell ten words taken from phonics lessons and sight words\n– Write 2 sentences dictated by teacher\n– Build words using phonics sounds taught during the year",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Recognises and uses suffixes (e.g. – ly, ‘ies’)\n– Build words using phonics sounds taught during the year\n– Reads words from phonics lessons in sentences and other texts\n– Learn to spell ten words taken from phonics lessons and sight words\n– Write 2 sentences dictated by the teacher",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "– Reads words from phonics lessons in sentences and other texts\n– Build words using phonics sounds taught during the year",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T4-03",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "2-3",
    note: "It is important to read Point 7 in the guidelines on first page.\nShared Reading: Minimum time: 1 hour per week (3 x 20 mins); Maximum time:1 hour 15 mins per week (5x 15mins)\nGroup Guided:2 hours 30 mins per week ( 2 x 15 minutes per day (2 groups daily))\nIndependent/Paired: 3x a week",
    objectives: [
      {
        concept: "Weeks 1-10 (Reading)",
        text: "– Shared reading: Model the use of phonic decoding skills and other strategies that include context clues and structural analysis\n– Teach children to monitor themselves when reading, both in the area of word recognition and comprehension\n– Children can be taught to ask ‘Does it sound right?’ ‘Does it look right?’ and ‘Does it make sense?’. Model the process in Shared reading and apply it in Group Guided Reading with support.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Reads book as a whole class with teacher, identifying the sequence of events and the setting\n– Answers higher order questions based on the text read (“What would have happened if…?”)",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3 (Shared)",
        text: "– Reads fiction and non-fiction books as a whole class with teacher\n– Answers higher order questions based on the text read, e.g., “In your opinion…”\n– Expresses whether a story was liked and is able to justify the response, e.g., “I didn’t enjoy the story because…”\n– Recognises apostrophes in contractions showing both possession and contractions such as John’s car, don’t",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5 (Shared)",
        text: "– Reads poems and songs as a whole class with teacher (Shared Reading) and discusses the different formats and the poet’s choice of words\n– Answers higher order questions based on the text read, e.g., “In your opinion…”\n– Expresses whether a story was liked and is able to justify the response, e.g., “I didn’t enjoy the story because…”\n– Expresses a personal response to print media images such as newspaper and magazine pictures, posters, advertisements, e.g., “I preferred that magazine picture because this advert made me…”",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7 (Shared)",
        text: "– Reads fiction and non-fiction books as a whole class with teacher\n– Answers higher order questions based on the text read, e.g., “In your opinion…”\n– Expresses whether a story was liked and is able to justify the response, e.g., “I didn’t enjoy the story because…”\n– Recognises apostrophes in contractions showing both possession and contractions such as John’s car, don’t",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads poems and songs as a whole class with teacher (Shared Reading) and discusses the different formats and the poet’s choice of words\n– Answers higher order questions based on the text read, e.g., “In your opinion…”\n– Expresses whether a story was liked and is able to justify the response, e.g., “I didn’t enjoy the story because…”\n– Expresses a personal response to print media images such as newspaper and magazine pictures, posters, advertisements, e.g., “I preferred that magazine picture because this advert made me…”",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Shared)",
        text: "– Reads fiction and non-fiction books as a whole class with teacher\n– Expresses whether a story was liked and is able to justify the response, e.g., “I didn’t enjoy the story because…”\n– Expresses a personal response to print media images such as newspaper and magazine pictures, posters, advertisements, e.g., “I preferred that magazine picture because this advert made me…”",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Group Guided)",
        text: "– Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n– Monitors self when reading, both word recognition and comprehension\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Group Guided)",
        text: "– Reads silently and aloud from fiction and non-fiction books at own level in a guided reading group with teacher, that is, whole group reads same text\n– Uses sight words, phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning\n– Reads with increasing fluency and speed using correct pronunciation\n– Uses self-correcting strategies when reading: re-reading, pausing, and practising a word before saying it aloud.\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Group Guided)",
        text: "– Reads silently and aloud from fiction and non-fiction books at own level in a guided reading group with teacher, that is, whole group reads same text\n– Uses sight words, phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning\n– Reads with increasing fluency and speed using correct pronunciation\n– Uses self-correcting strategies when reading: re-reading, pausing, and practising a word before saying it aloud.\n– Monitors self when reading, both word recognition and comprehension\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Group Guided)",
        text: "– Reads silently and aloud from fiction and non-fiction books at own level in a guided reading group with teacher, that is, whole group reads same text\n– Uses sight words, phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning\n– Reads with increasing fluency and speed using correct pronunciation\n– Uses self-correcting strategies when reading: re-reading, pausing, and practising a word before saying it aloud.\n– Monitors self when reading, both word recognition and comprehension\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads silently and aloud from fiction and non-fiction books at own level in a guided reading group with teacher, that is, whole group reads same text\n– Uses sight words, phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning\n– Reads with increasing fluency and speed using correct pronunciation\n– Uses self-correcting strategies when reading: re-reading, pausing, and practising a word before saying it aloud.\n– Monitors self when reading, both word recognition and comprehension\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "– Reads silently and aloud from fiction and non-fiction books at own level in a guided reading group with teacher, that is, whole group reads same text\n– Reads with increasing fluency and speed using correct pronunciation\n– Uses self-correcting strategies when reading: re-reading, pausing, and practising a word before saying it aloud",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Independent)",
        text: "– Reads aloud to a partner\n– Plays reading games such as reading dominoes, and completes crosswords to reinforce reading and vocabulary skills",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Independent)",
        text: "– Reads own and others writing\n– Reads independently at a more complex level for enjoyment or information from a variety of available texts: comics, simple fiction and non-fiction books",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Independent)",
        text: "– Reads own and others writing\n– Plays reading games such as reading dominoes, and completes crosswords to reinforce reading and vocabulary skills\n– Reads independently at a more complex level for enjoyment or information from a variety of available texts: comics, simple fiction and non-fiction books",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Independent)",
        text: "– Reads aloud to a partner\n– Reads independently at a more complex level for enjoyment or information from a variety of available texts: comics, simple fiction and non-fiction books",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Independent)",
        text: "– Plays reading games such as reading dominoes, and completes crosswords to reinforce reading and vocabulary skills\n– Reads independently at a more complex level for enjoyment or information from a variety of available texts: comics, simple fiction and non-fiction books",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Independent)",
        text: "– Plays reading games such as reading dominoes, and completes crosswords to reinforce reading and vocabulary skills",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T4-04",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING (Shared, Group, Independent)",
    atpPages: "3-4",
    note: "Minimum Time: 1 hour per week (4 x 15 mins) Maximum Time: 1 hour per week (3 x 20mins)",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Whole class/small group lessons two to three times a week building on and linking to Shared Reading.\n– Use the Shared Writing activities to also model the use of correct punctuation, spelling and grammar (tenses, plurals, prepositions).\n– Provide a frame to assist children to write a recipe and a framework to organise information into a chart or table.\n– Model how to use a simple dictionary, explaining alphabetical order.",
        atpPage: 3,
      },
      {
        concept: "Week 1",
        text: "– Writes 1-2 paragraphs (at least eight sentences) on personal experiences or events such as daily news\n– Uses present, past and future tenses correctly\n– Reads own writing to a partner",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3",
        text: "– Participates in a discussion and contributes ideas\n– Writes at least two paragraphs (ten sentences) on personal experiences or events such as a family celebration\n– Organises information in a chart or table\n– Experiments with words: writes a simple poem or song\n– Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge\n– Uses correct punctuation (full stops, commas, question marks, exclamation mark) so that others can read what has been written\n– Builds own word bank and personal dictionary\n– Uses a dictionary to check on meanings and spellings of words",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Participates in a discussion and contributes ideas\n– Organises information in a chart or table\n– Drafts, writes and publishes own story of at least two paragraphs, using language such as ‘once upon a time’ and ‘in the end’\n– Sequences text by using words like ‘first’, ‘next’ and ‘finally’.\n– Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge\n– Uses correct punctuation (full stops, commas, question marks, exclamation mark) so that others can read what has been written\n– Uses present, past and future tenses correctly\n– Builds own word bank and personal dictionary\n– Uses a dictionary to check on meanings and spellings of words",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Participates in a discussion and contributes ideas\n– Writes at least two paragraphs (ten sentences) on personal experiences or events such as a family celebration\n– Uses informational structures when writing such as writes recipes.\n– Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge\n– Uses correct punctuation (full stops, commas, question marks, exclamation mark) so that others can read what has been written\n– Builds own word bank and personal dictionary\n– Uses a dictionary to check on meanings and spellings of words",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Participates in a discussion and contributes ideas\n– Organises information in a chart or table\n– Drafts, writes and publishes own story of at least two paragraphs, using language such as ‘once upon a time’ and ‘in the end’\n– Sequences text by using words like ‘first’, ‘next’ and ‘finally’.\n– Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge\n– Uses correct punctuation (full stops, commas, question marks, exclamation mark) so that others can read what has been written\n– Uses present, past and future tenses correctly\n– Builds own word bank and personal dictionary\n– Uses a dictionary to check on meanings and spellings of words",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "– Participates in a discussion and contributes ideas\n– Writes at least two paragraphs (ten sentences) on personal experiences or events such as a family celebration\n– Experiments with words: writes a simple poem or song",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T4-05",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "4",
    note: "Minimum Time: 45 mins per week (3 x 15 mins) Maximum Time: 1 hour per week (4 x 15 mins)\nChildren continue to use print script in written recording but begin to learn a type of joined print script\nThe type of script will be informed by the school’s handwriting policy/Provincial policy",
    objectives: [
      {
        concept: "Week 1",
        text: "– Forms upper and lower case letters correctly with greater speed and accuracy\n– Uses print script in all forms of written recording\n– Copies and writes writing patterns in a joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Weeks 2-3",
        text: "– Uses handwriting tools effectively: pencil, eraser, ruler\n– Maintains the use of print script for written recording\n– Copies and writes writing patterns in a joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Weeks 4-5",
        text: "– Uses handwriting tools effectively: pencil, eraser, ruler\n– Maintains the use of print script for written recording\n– Copies and writes writing patterns in a joined script or cursive writing\n– Copies and writes at least two letters of joined script writing per week, completing all letters by the end of the term (if possible)",
        atpPage: 4,
      },
      {
        concept: "Weeks 6-7",
        text: "– Uses handwriting tools effectively: pencil, eraser, ruler\n– Maintains the use of print script for written recording\n– Copies and writes writing patterns in a joined script or cursive writing\n– Copies and writes at least two letters of joined script writing per week, completing all letters by the end of the term",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-9",
        text: "– Uses handwriting tools effectively: pencil, eraser, ruler\n– Maintains the use of print script for written recording\n– Copies and writes at least two letters of joined script writing per week, completing all letters by the end of the term\n– Copies and writes short words in joined script or cursive writing\n– Copies and writes short sentences in joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "– Copies and writes writing patterns in a joined script or cursive writing\n– Copies and writes short words in joined script or cursive writing\n– Copies and writes short sentences in joined script or cursive writing",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 1,
    text: "English Home Language Grade 2\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given. Skills and knowledge are repeated across the weeks considering the timetabling options.\n3. Content is scaffolded across weeks\n4. The first weeks is set aside for catchup and consolidation of previous term’s content. If a school does not find this necessary, they should follow CAPS of the term.\n5. There should be a strong integration between all the subjects.\n6. All Topics in Language are integrated, and Daily Activities are not time specific but are used throughout the day\n7. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared Reading / Shared\nWriting process, word and sentence level work is done (e.g. phonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading and Writing focus time, the foundation is\nlaid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall OUTSIDE of the Reading and Writing Focus time.\n The Core skills and knowledge from the different areas support this and are not stand alone\n8. It is important to read Section 2 as this contains information on methodology.\n9. The ATP must be mediated at school level to accommodate the school policies and programmes e.g. The Phonics Programme being used will determine which sounds are taught and in which weeks these will be taught\n10. Whenever group work is done, social distancing is to be adhered to.\n11. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nGuidelines for assessment:\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 4: SUBJECT: English HL Grade 2\nTerm Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nReading\nShared",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Group Guided\nIndependent\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nPre-requisite knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning\nSBA An example of an Assessment Task",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "Term 3 core concepts, knowledge and values",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 4,
    text: "Reading series Flash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 4,
    text: "Reading series Flash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4-5",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6-7",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8-9",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nFlash cards\nPictures\nPosters",
  },
  {
    term: 4,
    kind: "Assessment for learning",
    weeks: "1-3",
    atpPage: 4,
    text: "From Abridged CAPS Section 4 Amendments, pages 6 - 10",
  },
  {
    term: 4,
    kind: "Assessment for learning",
    weeks: "4-10",
    atpPage: 4,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally, practically and written\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.\n– The assessment of oral activities should be integrated with Life Skills and Mathematics whenever possible\n– Assessment is a continuous planned process of gathering, recording, interpreting, using and reporting information about a child’s progress and achievement in developing knowledge, skills and attitudes\n– It is also important to note that each assessment task should not be seen as a single event or test, but must comply with the principles of continuous assessment at all times\n– Assessment Task is made up of a number of parts dealing with different aspects of Language in Grades 1-3. It is important to note that the principle of alignment and integration of the language programme as demonstrated in the ‘Reading and Writing focus time” (pages 11-12, FP CAPS Home Language section 2) should inform the design of an assessment task whenever possible.\n– In order to design a Programme of Assessment\n– The assessment task should be structured in such a way that there is a balance of skills that are assessed. This will assist in not assessing the same skills and concepts while neglecting others;\n– Use the Grade overview in Section 3 of the CAPS (all languages) (this ATP) as a guide to ensure content coverage\n– Content coverage is per term as indicated in Section 3 and not per week; and selection of content/skills and knowledge must not leave a gap throughout the four terms",
  },
  {
    term: 4,
    kind: "SBA An example of an Assessment Task",
    weeks: "4-10",
    atpPage: 4,
    text: "Listening and Speaking\n– Listens to a complex sequence of instructions and responds appropriately\n– Listens for the detail in stories and answers open-ended questions e.g. ‘Do you think he was right to…?”\nPhonics:\n– Oral:\n– Recognises vowel digraphs and diphthongs (e.g. ‘oa’, ‘oe’, ‘ow’ as in cow and ‘ow’ as in show)\n– Recognises at least 5 new vowel digraphs (e.g. ‘ar’ as in car, ‘er’ as in fern, ‘ir’ as in shirt, ‘or’ as in short, ‘ur’ as in church (Reading focus time: Focused Phonic session)\n– Written: Build words using phonics sounds taught during the year\nReading:\n– Oral: Group Guided Reading (GGR)\n– Reads aloud from own book in a guided reading group with the teacher, that is, whole group reads the same story\n– Uses sight words, phonics, context clues and structural analysis decoding skills when reading unfamiliar words (Reading focus time)\n– Reads with increasing fluency and expression (Reading focus time)\n– Comprehension skills (Reading focus time)\n– Literal questions\n– Prediction\n– Reorganisation: reorder events in sequence\n– Inferences: What, Why, How\nWriting:\n– Writes at least two paragraphs (ten sentences) on personal experiences or events such as a family celebration\n– Uses present, past and future tenses correctly\n– Uses correct punctuation (full stops, commas, question marks, exclamation mark) so that others can read what has been written\nHandwriting:\n– Copies and writes short words in joined script or cursive writing",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for English Home Language Grade 2 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. Is this what schools use in 2026?",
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
    area: "Missing plan",
    issue:
      "On the DBE page the Grade 2 'English HL (Term 3)' link gives the English First Additional Language Term 3 plan, so there is no Grade 2 English Home Language Term 3 plan to load. A teacher or the DBE may have it.",
    where: "Term 3",
    decision:
      "Founder, 11 December 2026: Term 3 is filled from the CAPS book (English Home Language, Foundation Phase, 2011) until the DBE publishes the plan.",
  },
];
