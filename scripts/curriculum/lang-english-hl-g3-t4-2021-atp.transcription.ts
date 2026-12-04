/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 3, Term 4
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_3_Term_4.pdf.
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
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 3, Term 4",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_3_Term_4.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 3,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G3-T4-01",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2",
    note: "Minimum Time: 45 mins (3 x 15 mins) Maximum Time: 1 hour (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Makes an oral presentation : tells news or talks about an experience logically and in sequence\n– Make use an ever-increasing vocabulary when speaking\n– Suggests solutions to a problem, specifically word problems in Mathematics\n– Tells a story with a beginning, middle and end.",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Uses terms such as subject, verb, object, question, statement, command, synonym exclamation mark when discussing text\n– Understands and uses appropriate language of difference subjects\n– Engages in conversation as a social skill, accepting and respecting the way others speak\n– Uses language imaginatively: tells jokes and riddles using appropriate volume and intonation",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Uses terms such as subject, verb, object, question, statement, command, synonym exclamation mark when discussing text\n– Understands and uses appropriate language of difference subjects\n– Engages in conversation as a social skill, accepting and respecting the way others speak\n– Listens for the detail in stories and answers open-ended questions, e.g. “’Do you think it is right that you have to wear school uniforms?\n– Tells a story using descriptive language, different gestures and facial expressions",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Uses terms such as subject, verb, object, question, statement, command, synonym exclamation mark when discussing text\n– Understands and uses appropriate language of difference subjects\n– Engages in conversation as a social skill, accepting and respecting the way others speak\n– Listens to a story and works out cause and effect in response to questions such as “’What would have happened if the dog had not been found?’’\n– Plans and makes an oral presentation: tells personal news, describes something experienced, recounts an event etc. using a visual aid\n– Discusses solutions to a problem using high order thinking skills, e.g. ‘’if your father can’t collect you this afternoon you could…..’’",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Uses terms such as subject, verb, object, question, statement, command, synonym exclamation mark when discussing text\n– Understands and uses appropriate language of difference subjects\n– Engages in conversation as a social skill, accepting and respecting the way others speak\n– Tells a story using descriptive language, different gestures and facial expressions\n– Plans and makes an oral presentation: tells personal news, describes something experienced, recounts an event etc. using visual aid\n– Expresses feelings and opinions about a text and gives reasons, e.g. ‘’ This book is boring because it has no pictures and many long words\n– Discusses solutions to a problem using high order thinking skills, e.g. ‘’if your father can’t collect you this afternoon you could…..’’",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Expresses feelings and opinions about a text and gives reasons, e.g. ‘’ This book is boring because it has no pictures and many long words\n– Discusses solutions to a problem using high order thinking skills, e.g. ‘’if your father can’t collect you this afternoon you could…..’’",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T4-02",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2",
    note: "Minimum time: 1 hour per week (4 x 15 mins); Maximum time: 1 hour 15 mins per week ( 5 x 15 mins)\nRevise the phonics taught so far and introduce more complex combinations\nLink to the spelling programme for each week",
    objectives: [
      {
        concept: "Week 1",
        text: "– Recognises silent letters in words, that is,’k’ as in know, ‘’l’ as in half, ‘b’ as in comb, ‘’w’ as in write, ‘h’ as in hour\n– Uses words that sounds the same but are spelt differently such as ‘pair’, ‘hair’, and ‘hare’\n– Uses words that are pronounced and spelt the same but have different meanings such as fly: the fly in an aeroplane or a fly that is an insect.",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Recognises and uses all phonics learnt so far\n– Recognises hard and soft sounds of ‘c’ and ‘g’ such as ‘c’ as in city: ‘g’ as in giant\n– Recognises vowels such as –ere in ‘here’, -air as in ‘hair’, -are as in ‘square’\n– Breaks down multi-syllabic words into separate syllables: re-mem-ber\n– Builds words using the phonic skills taught this year\n– Spells words correctly using their phonic knowledge in informal tests, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Recognises and uses spelling patterns such as –igh [high], -ough [tough], -eigh [neigh], -augh [ caught]\n– Recognises and uses synonyms: happy is the same as glad and antonyms: good is the opposite of bad\n– Breaks down multi-syllabic words into separate syllables: re-mem-ber\n– Builds words using the phonic skills taught this year\n– Spells words correctly using their phonic knowledge in informal tests, in dictation and in all written work\n–",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Recognises and uses all phonics learnt so far\n– Recognises and uses prefixes such as un-, re- and suffixes such as –ful, -ness\n– Builds words using the phonic skills taught this year\n– Spells words correctly using their phonic knowledge in informal tests, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Recognises and uses all phonics learnt so far\n– Recognises and uses prefixes such as un-, re- and suffixes such as –ful, -ness\n– Breaks down multi-syllabic words into separate syllables: re-mem-ber\n– Builds words using the phonic skills taught this year\n– Spells words correctly using their phonic knowledge in informal tests, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Recognises and uses all phonics learnt so far\n– Recognises and uses synonyms: happy is the same as glad and antonyms: good is the opposite of bad",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T4-03",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "2-3",
    note: "It is important to read Point 7 in guidelines on first page.\nShared Reading: Minimum time: 1 hour per week (3 x 20 mins); Maximum time: 1 hour 15 mins per week (5x 15 mins)\nGroup Guided: 2 hours 30 mins per week ( 2 x 15 minutes per day (2 groups daily))\nIndependent/Paired: 3x a week",
    objectives: [
      {
        concept: "Weeks 1-10 (Reading)",
        text: "– Include fiction, non-fiction, newspaper articles, dialogues and graphical texts\n– Independent reading: Use texts that are known or are at the independent reading level of the child",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Interprets information from graphical texts such as advertisement pictures, graphs, charts\n– Reads book as a whole class with the teacher (shared reading) and discuss the main idea, main characters and the plot\n– Expresses whether a story was liked and is able to justify answer, e.g., “’ I loved this story because it reminded me of….?’’",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Shared)",
        text: "– Reads enlarged text such as fiction and non-fiction big books, newspapers articles, dialogues and electronic texts as a whole class with the teacher\n– Reads written texts as a whole class with the teacher and discusses characters, the problem in the story, the plot and the values in the text\n– Answers a range of higher order questions based on the passage read, e.g. ‘’ Suppose the shop owner left the door open when he went home that night, what might have happened?’’\n– Uses a dictionary to find new vocabulary and their meaning",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Shared)",
        text: "– Reads enlarged text such as fiction and non-fiction big books, newspapers articles, dialogs and electronic texts as a whole class with the teacher\n– Uses visual cues to read graphical texts and starts to analyse text for attitudes and assumptions, e.g. ‘’ Who is this advertisement meant to appeal to?’ Why do you think this?\n– Reads written texts as a whole class with the teacher and discusses characters, the problem in the story, the plot and the values in the text\n– Answers higher order questions before, during and after reading a shared text, e.g., “What do you think will happen next? Why do you say this?”\n– Uses a dictionary to find new vocabulary and their meaning",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Shared)",
        text: "– Reads enlarged text such as fiction and non-fiction big books, newspapers articles, dialogs and electronic texts as a whole class with the teacher\n– Uses visual cues to read graphical texts and starts to analyse text for attitudes and assumptions, e.g. ‘’ Who is this advertisement meant to appeal to?’ Why do you think this?\n– Reads written texts as a whole class with the teacher and discusses characters, the problem in the story, the plot and the values in the text\n– Answers a range of higher order questions based on the passage read, e.g. ‘’ Suppose the shop owner left the door open when he went home that night, what might have happened?’’\n– Uses a dictionary to find new vocabulary and their meaning",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads enlarged text such as fiction and non-fiction big books, newspapers articles, dialogs and electronic texts as a whole class with the teacher\n– Answers a range of higher order questions based on the passage read, e.g. ‘’ Suppose the shop owner left the door open when he went home that night. what might have happened?’’\n– Uses a dictionary to find new vocabulary and their meaning",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Shared)",
        text: "REVISION\n– Reads enlarged text such as fiction and non-fiction big books, newspapers articles, dialogs and electronic texts as a whole class with the teacher",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, whole group reads the same story at the instructional level of the group",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Reads with increasing fluency, speed and expression\n– Uses phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Uses self-correcting strategies when reading, pausing, practising a word before saying it aloud",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Reads with increasing fluency, speed and expression\n– Uses phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Uses self-correcting strategies when reading, pausing, practising a word before saying it aloud\n– Plays word games that draw on reading and vocabulary knowledge and skills",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Reads with increasing fluency, speed and expression\n– Uses phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Uses self-correcting strategies when reading, pausing, practising a word before saying it aloud\n– Plays word games that draw on reading and vocabulary knowledge and skills",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Reads with increasing fluency, speed and expression\n– Uses phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning\n– Monitors self when reading, both in the area of word recognition and comprehension\n– Uses self-correcting strategies when reading, pausing, practising a word before saying it aloud\nPlays word games that draw on reading and vocabulary knowledge and skills",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "REVISION\n– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Uses phonics, contextual and structural analysis decoding skills and comprehension skills to make meaning",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Independent/ Paired Reading)",
        text: "– Reads independently books read in Shared Reading sessions. story books and books from the reading corner and any other texts, such as readers read earlier in the year, at the independent reading level of the children",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Independent/ Paired Reading)",
        text: "– Reads independently at a more complex level for enjoyment or information from a variety of texts: magazines and comics, simple fiction and non-fiction books and books from different cultures, books read in Shared Reading sessions\n– Reads own and others writing\n– Reads aloud to a partner",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Independent/ Paired Reading)",
        text: "– Reads independently at a more complex level for enjoyment or information from a variety of texts: magazines and comics, simple fiction and non-fiction books and books from different cultures, books read in Shared Reading sessions\n– Reads own and others writing\n– Reads aloud to a partner",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Independent/ Paired Reading)",
        text: "– Reads independently at a more complex level for enjoyment or information from a variety of texts: magazines and comics, simple fiction and non-fiction books and books from different cultures, books read in Shared Reading sessions\n– Reads own and others writing\n– Reads aloud to a partner",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Independent/ Paired Reading)",
        text: "– Reads independently at a more complex level for enjoyment or information from a variety of texts: magazines and comics, simple fiction and non-fiction books and books from different cultures, books read in Shared Reading sessions\n– Reads own and others writing\n– Reads aloud to a partner",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Independent/ Paired Reading)",
        text: "– Reads independently at a more complex level for enjoyment or information from a variety of texts: magazines and comics, simple fiction and non-fiction books and books from different cultures, books read in Shared Reading sessions\n– Reads own and others writing\n– Reads aloud to a partner",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T4-04",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING: Shared, Group and Independent",
    atpPages: "3-4",
    note: "1 hour per week (3 x 20 mins).",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Use the Shared Writing activities to model the use of correct punctuation, spelling and grammar (e.g. the use of conjunctions, apostrophes)\n– Provide writing frames to assist children to write a dialogue and a newspaper article\n– Guide them through the steps of the writing process",
        atpPage: 3,
      },
      {
        concept: "Week 1",
        text: "– Uses pre-writing strategies to gather information and plan writing: talks to a partner, creates a mind map, a planning frame.\n– Writes a selection of short texts for different forms such as recounts and dialogues.\n– Builds own word bank and personal dictionary\n– Uses a dictionary to find new vocabulary and check spelling",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3",
        text: "– Uses pre-writing strategies to gather information and plan writing: talks to a partner, creates a mind map, a planning frame.\n– Writes about personal experiences in different forms such as short newspaper article\n– Uses punctuation correctly ; capital letters, full stops, commas, question marks , exclamation marks , inverted commas.\n– Uses conjunctions to form compound sentences\n– Builds own word bank and personal dictionary\n– Uses a dictionary to find new vocabulary and check spelling\n– Discusses own and others’ writing to get and give feedback",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Uses pre-writing strategies to gather information and plan writing: talks to a partner, creates a mind map, a planning frame.\n– Drafts, writes, edits and publishes own story of at least two paragraphs (twelve sentences)\n– Uses punctuation correctly ; capital letters, full stops , commas, question marks , exclamation marks , inverted commas.\n– Uses conjunctions to form compound sentences.\n– Uses phonics knowledge and spelling rules to write more difficult words\n– Builds own word bank and personal dictionary.\n– Uses a dictionary to find new vocabulary and check spelling\n– Discusses own and others’ writing to get and give feedback",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Uses informational structures when writing such as experiments, recipes\n– Uses apostrophes in contractions such as can’t , Mary’s\n– Sequences information and puts it under headings\n– Uses phonics knowledge and spelling rules to write more difficult words\n– Uses a dictionary to find new vocabulary and check spelling.\n– Builds own word bank and personal dictionary.\n– Makes own books and contributes to class book collection.",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Writes about personal experiences in different forms such as short newspaper article\n– Uses punctuation correctly ; capital letters, full stops, commas, question marks , exclamation marks , inverted commas.\n– Uses conjunctions to form compound sentences\n– Uses apostrophes in contractions such as can’t , Mary’s\n– Builds own word bank and personal dictionary\n– Uses a dictionary to find new vocabulary and check spelling",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Uses pre-writing strategies to gather information and plan writing: talks to a partner, creates a mind map, a planning frame.\n– Makes own books and contributes to class book collection",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T4-05",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "4",
    note: "1 hour per week (4 x 15 mins)\nFocus on activities that increase the writing speed whilst maintaining neatness and legibility.\nInclude activities that require children to transpose from print to the joined script or cursive writing",
    objectives: [
      {
        concept: "Week 1",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Weeks 2-3",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Writes neatly and legibly with confidence and speed in a joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Weeks 4-5",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Uses a joined script or cursive writing for ll written recording\n– Writes neatly and legibly with confidence and speed in a joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Weeks 6-7",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Uses a joined script or cursive writing for ll written recording\n– Experiments with using a pen for writing\n– Writes neatly and legibly with confidence and speed in a joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-9",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Uses a joined script or cursive writing for ll written recording\n– Experiments with using a pen for writing\n– Writes neatly and legibly with confidence and speed in a joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing",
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
    text: "1. English Home Language Grade 3\nRevised National Teaching Plan\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given. Skills and knowledge are repeated across the weeks so that no learner will be disadvantaged if not attending school every day.\n3. Content is scaffolded across weeks\n4. There should be a strong integration between all the subjects.\n5. All Topics in Language are integrated, and Daily Activities are not time specific but are used throughout the day\n6. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared Reading / Shared Writing process, word and sentence level work is done (e.g\nphonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading and Writing focus time, the foundation is laid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall\nOUTSIDE of the Reading and Writing Focus time.\n The Core skills and knowledge from the different areas support this and are not stand alone\n7. It is important to read Section 2 as this contains information on methodology\n8. The ATP must be mediated at school level to accommodate the school policies e.g. the Phonics programme being used will determine which sounds are taught and in which weeks these will be taught\n9. Whenever group work is done, social distancing is to be adhered to.\n10. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 4: SUBJECT: English HL Grade 3\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n48 days",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore\nReading",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Concepts, Skills and Values\nShared\nGroup Guided\nIndependent/ Paired Reading\nCAPS Topic\nCore Concepts, Skills and Values",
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
    text: "Term 3 core concepts. knowledge, skills and values",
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
    text: "Reading series\nFlash cards\nDBE Workbooks Pictures\nPosters",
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
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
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
    text: "Listening and speaking:\n– Tells a story using descriptive language, different gestures and facial expressions\n– Plans and makes an oral presentation: tells personal news, describes something experienced, recounts an event etc. using a visual aid\nPhonics:\n– Oral: Recognises and uses all phonics learnt so far\nRecognises and uses synonyms: happy is the same as glad and antonyms: good is the opposite of bad (Reading focus time: Focused Phonic session)\n– Written: Spells words correctly using phonic knowledge in informal test, in dictation and in all written work\nReading:\n– Oral: Group Guided Reading (GGR)\n– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional level of the group\n– Uses phonics, context clues and structural analysis decoding skills when reading unfamiliar words (Reading focus time)\n– Monitors self when reading, both word recognition and comprehension (Reading focus time)\n– Written: Plays word games that draw on reading and vocabulary knowledge and skills\nWriting:\n– Uses pre-writing strategies to gather information and plan writing: talks to a partner, creates a mind map, a planning frame. (Reading focus time)\n– Writes about personal experiences in different forms such as short newspaper article\n– Language usage: sentence construction, punctuation, tenses, conjunctions, contractions\nHandwriting:\n– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for English Home Language Grade 3 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. Is this what schools use in 2026?",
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
      "The top-left cell of the week grid says 'Term 1', but the file name, the DBE link and the page title say this is the plan for the term loaded here. We used the title's term. Is the grid label a slip?",
    where: "Term 4, grid heading",
  },
];
