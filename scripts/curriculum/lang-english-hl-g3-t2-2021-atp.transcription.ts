/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 3, Term 2
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_3_Term_2.pdf.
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
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 3, Term 2",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_3_Term_2.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 3,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G3-T2-01",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2",
    note: "Minimum Time: 45 mins (3 x 15 mins) Maximum Time: 1 hour (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Talks about personal experiences such as tells news expressing feelings and opinions\n– Listens to stories, poems and songs and expresses feelings about the story, poems or song, giving reasons",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Listen to more complex instructions and responds appropriately\n– With support, predicts what will happen in a story, e.g., ‘’look at the tittle and the cover of the book. What do you think is going to happen?\n– Listens and responds to radio or intercom announcements and instructions\n– Talks about personal experiences such as tells news expressing feeling and opinions\n– Makes an oral presentation, e.g. ‘’Show and Tell’’ describes and compares an object.\n– Works out cause and effect in a story using connecting words such as ‘’because’’ e.g.,’’ The children fell off the bridge because….’’\n– Suggests solutions to a problem, specifically a word problem in Mathematics",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Listens and responds to radio or intercom announcements and instructions\n– Uses language to investigate and explore such as suggesting alternative, e.g. ‘’I think it could…’’, If … then…’’\n– Talks about personal experiences such as tells news expressing feelings and opinions\n– Asks questions to clarify, plan and get information on an activity\n– Listens to stories, poems and songs and expresses feelings about the story, poems or song, giving reasons\n– With support, predicts what will happen in a story, e.g., ‘’look at the tittle and the cover of the book. What do you think is going to happen?\n– Listens to stories, read by the teacher or over the radio, for a longer period with interest\n– Tells a short story with a simple plot and different characters\n– Suggests solutions to a problem, specifically a word problem in Mathematics",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Listens to stories, read by the teacher or over the radio, for a longer period with interest\n– Makes an oral presentation, e.g. ‘’Show and Tell’’ describes and compares an object\n– Analyses, compares and contracts information such as the eating habits of a child and a monkey\n– Tells a story with a simple plot and different characters\n– Talks about a general news event, expressing feelings and opinions\n– Uses language to investigate and explore such as suggesting alternative, e.g. ‘’I think it could…’’, If … then…’’\n– Suggests solutions to a problem, specifically a word problem in Mathematics",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Talks about personal experiences such as tells news expressing feelings and opinions\n– Asks questions to clarify, plan and get information on an activity\n– Understands and uses appropriate language of different subjects such as life skills\n– Listens to, and composes riddles and jokes\n– With support, predicts what will happen in a story, e.g., ‘’look at the tittle and the cover of the book. What do you think is going to happen?\n– Talks about a general news event, expressing feelings and opinions\n– Participates in group and class discussions, suggests topics and contributes ideas\n– Suggests solutions to a problem, specifically a word problem in Mathematics",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Listens to stories, poems and songs and expresses feelings about the story, poems or song, giving reasons\n– Analyses, compares and contracts information such as the eating habits of a child and a monkey\n– Responds to radio or intercom announcements and instructions.\n– Talks about personal experiences such as tells news expressing feelings and opinions",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T2-02",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2",
    note: "Minimum time: 1 hour per week (4 x 15 mins); Maximum time: 1 hour 15 mins per week ( 5 x 15 mins)\nIntroduce new vowel blends and guide children to recognise that a particular sound can be represented by different combinations of letters\nThis has important implications for spelling\nEnsure children understand the words they are sounding and can use them to form meaningful sentences\nUse Phonics to inform spelling programme",
    objectives: [
      {
        concept: "Week 1",
        text: "– Recognises and uses rhyming words such as blow, flow, and glow\n– Builds 3, 4 and 5- letter words using the consonant and vowel digraphs taught in term 1\n– Spells words correctly using phonic knowledge",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Recognises that some sounds can be represented by a number of different spelling choices such as : ow (cow), ou ( found)\n– Recognises that some sounds can be represented by a number of different spelling choices such as : aw (draw), au ( autumn)\n– Builds words using phonic skills taught this year\n– Spells words correctly using phonic knowledge in informal tests, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Recognises that some sounds can be represented by a number of different spelling choices such as : tie, high, sky\n– Recognises that some sounds can be represented by a number of different spelling choices such as: few, blue\n– Builds words using the phonic skills taught this year\n– Spells words correctly using phonic knowledge in informal tests, in dictation and in all written work\n–",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Recognises digraphs making ff (e.g. ‘ph’ as in elephant and ‘gh’ as in laugh)\n– Recognises that the same spelling can represent different sounds e.g. bread, read\n– Builds words using the phonic skills taught this year\n– Spells words correctly using phonic knowledge in informal test, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Uses words in written sentences that are pronounced the same way, but have different meanings. For example ‘read’ and ‘read’- I like to read books. I saw a bird on a read\n– Builds words using the phonic skills taught this year\n– Spells words correctly using phonic knowledge in informal test, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Recognises that some sounds can be represented by a number of different spelling choices\n– Recognises digraphs making ff (e.g. ‘ph’ as in elephant and ‘gh’ as in laugh)\n– Builds words using the phonic skills taught this year",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T2-03",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "2-3",
    note: "It is important to read Point 5 in guidelines on first page.\nShared Reading: Minimum time: 1 hour per week (3 x 20 mins); Maximum time: 1 hour 15 mins per week (5x 15 mins)\nGroup Guided: 2 hours 30 mins per week ( 2 x 15 minutes per day (2 groups daily))\nIndependent/Paired: 3x a week",
    objectives: [
      {
        concept: "Weeks 1-10 (Reading)",
        text: "– Shared Reading: a teacher-modelled process with the whole class\n– Shared Reading: Include graphical and non-fiction texts during this term\n– Teach children to monitor themselves when reading, both in the area of word recognition and comprehension. (Children are taught to ask: ‘Does it sound right?’, ‘Does it look right?’ and ‘Does it make sense?’) Model the process in Shared Reading and apply it in Guided Reading with support.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Reads book as a whole class with the teacher (shared reading) and describes the main idea and the main characters",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Shared)",
        text: "– Reads enlarged texts such as poems, big books, posters and electronic texts as a whole class with the teacher (shared reading)\n– Reads books as a whole class with the teacher and discusses sequence of events, setting and cause-effect relations\n– Use table of contents, index and page numbers to find information\n– Answers a range of higher order questions based on the passage read e.g.. ‘’How would you describe the behaviour of the troll?’’",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Shared)",
        text: "– Reads enlarged texts such as poems, big books, posters and electronic texts as a whole class with the teacher (shared reading)\n– Uses the information from the graphical text, e.g., takes part in a walk around the school by following the directions on a map\n– Finds and uses sources of information such as community members, library books\n– Use table of contents, index and page numbers to find information\n– Answers a range of higher order questions based on the passage read e.g.. ‘’How would you describe the behaviour of the troll?’’",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Shared)",
        text: "– Reads enlarged texts such as poems, big books, posters and electronic texts as a whole class with the teacher (shared reading)\n– Uses visual cues to identify the purpose of advertisements and the intended audience\n– Reads books as a whole class with the teacher and discusses sequence of events, setting and cause-effect relations\n– Use key words and headings to find information in non-fiction texts\n– Use table of contents, index and page numbers to find information\n– Answers a range of higher order questions based on the passage read e.g.. ‘’How would you describe the behaviour of the troll?’’",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads enlarged texts such as poems, big books, posters and electronic texts as a whole class with the teacher (shared reading)\n– Finds and uses sources of information such as community members, library books\n– Uses the information from the graphical text, e.g., takes part in a walk around the school by following the directions on a map\n– Use key words and headings to find information in non-fiction texts\n– Answer a range of high order questions based on the passage read, e..g. “’How would you describe the behaviour of the troll?’’",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Shared)",
        text: "REVISION\n– Reads enlarged texts such as poems, big books, posters and electronic texts as a whole class with the teacher (shared reading)\n– Uses visual cues to identify the purpose of advertisements and the intended audience\n– Answer a range of high order questions based on the passage read, e..g. “’How would you describe the behaviour of the troll?’’",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Shows an understanding of punctuation (full stops, question marks, exclamation marks, inverted commas) when reading aloud",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional level of the group\n– Uses phonics, context clues and structural analysis decoding skills when reading unfamiliar words\n– Monitors self when reading, both word recognition and comprehension\n– Uses diagrams and illustrations in text to increase understanding",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story at the instructional level of the group\n– Uses self-correcting strategies when reading: re-reading, pausing, practising a word before saying it aloud\n– Monitors self when reading, both word recognition and comprehension\n– Uses diagrams and illustrations in text to increase understanding\n– Reads with increasing fluency and expression",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional level of the group\n– Uses phonics, context clues and structural analysis decoding skills when reading unfamiliar words\n– Monitors self when reading, both word recognition and comprehension\n– Reads with increasing fluency and expression",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional level of the group\n– Uses phonics, context clues and structural analysis decoding skills when reading unfamiliar words\n– Uses self-correcting strategies when reading: re-reading, pausing, practising a word before saying it aloud\n– Monitors self when reading, both word recognition and comprehension\n– Reads with increasing fluency and expression",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "REVISION\n– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Uses self-correcting strategies when reading: re-reading, pausing, practising a word before saying it aloud",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Independent/ Paired Reading)",
        text: "– Reads independently books read in Shared Reading sessions, simple story books and books from the reading corner as well as any other texts, such as readers read in the previous year or at the beginning of this year, at the independent reading level of the children",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Independent/ Paired Reading)",
        text: "– Reads aloud to a partner\n– Reads independently books read in Shared Reading sessions, simple story books and books from the reading corner as well as any other texts, such as readers read in the previous year or at the beginning of this year, at the independent reading level of the children",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Independent/ Paired Reading)",
        text: "– Reads own and others writing\n– Reads independently books read in Shared Reading sessions, simple story books and books from the reading corner as well as any other texts, such as readers read in the previous year or at the beginning of this year, at the independent reading level of the children",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Independent/ Paired Reading)",
        text: "– Reads aloud to a partner\n– Reads independently books read in Shared Reading sessions, simple story books and books from the reading corner as well as any other texts, such as readers read in the previous year or at the beginning of this year, at the independent reading level of the children",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Independent/ Paired Reading)",
        text: "– Reads own and others writing\n– Reads independently books read in Shared Reading sessions, simple story books and books from the reading corner as well as any other texts, such as readers read in the previous year or at the beginning of this year, at the independent reading level of the children",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Independent/ Paired Reading)",
        text: "– Reads independently books read in Shared Reading sessions, simple story books and books from the reading corner as well as any other texts, such as readers read in the previous year or at the beginning of this year, at the independent reading level of the children",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T2-04",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING: Shared, Group and Independent",
    atpPages: "3-4",
    note: "1 hour per week (3 x 20 mins).",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Use the Shared Writing activities to model the use of correct punctuation, grammar and spelling.\n– Provide a writing frame to assist children to write their own stories.",
        atpPage: 3,
      },
      {
        concept: "Week 1",
        text: "– Participate in a discussion to choose a topic to write about\n– Writes own story or a familiar story or another creative text of at least ten sentences\n– Uses more complex tenses such as present and past progressive. For example, He is reading a book. They were watching TV last night.",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3",
        text: "– Writes at least two paragraphs (ten or more sentences) on personal experiences such as daily news or a school event\n– Participates in a discussion to choose a topic to write about\n– Writes own story or a familiar story or other creative text of at least ten sentences\n– Writes and illustrates a story to contribute to a book for the class library\n– Uses correct grammar so that others can read and understand what has been written\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Reads and edits own writing by correcting spelling, punctuation etc.\n– Reads own writing to a friend or group\n– Builds own word bank and personal dictionary using initial letter of words such as gate, happy, ink",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Writes at least two paragraphs (ten or more sentences) on personal experiences such as daily news or a school event\n– Participates in a discussion to choose a topic to write about\n– Writes a simple book review\n– Uses punctuation correctly; capital letters, full stops, commas, question marks, exclamation marks and inverted commas\n– Uses correct grammar so that others can read and understand what has been written\n– Identifies and uses nouns, adjectives, verbs and adverbs correctly\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Reads and edits own writing by correcting spelling, punctuation etc.\n– Reads own writing to a friend or group\n– Builds own word bank and personal dictionary using initial letter of words such as gate, happy, ink",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Writes at least two paragraphs (ten or more sentences) on personal experiences such as daily news or a school event\n– Participates in a discussion to choose a topic to write about\n– Keeps a diary for one week, noting the weather and one other piece of information\n– Identifies and uses nouns, adjectives, verbs and adverbs correctly\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Uses more complex tenses such as present and past progressive. For example, He is reading a book. They were watching TV last night\n– Reads and edits own writing by correcting spelling, punctuation etc.\n– Reads own writing to a friend or group\n– Builds own word bank and personal dictionary using initial letter of words such as gate, happy, ink",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Writes at least two paragraphs (ten or more sentences) on personal experiences such as daily news or a school event\n– Participates in a discussion to choose a topic to write about\n– Writes own story or a familiar story or other creative text of at least ten sentences\n– Writes and illustrates a story to contribute to a book for the class library\n– Uses correct grammar so that others can read and understand what has been written\n– Uses punctuation correctly; capital letters, full stops, commas, question marks, exclamation marks and inverted commas\n– Identifies and uses nouns, adjectives, verbs and adverbs correctly\n– Uses more complex tenses such as present and past progressive. For example, He is reading a book. They were watching TV last night\n– Reads and edits own writing by correcting spelling, punctuation etc.\n– Reads own writing to a friend or group\n– Builds own word bank and personal dictionary using initial letter of words such as gate, happy, ink",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "– Writes at least two paragraphs (ten or more sentences) on personal experiences such as daily news or a school event\n– Writes own story or a familiar story or other creative text of at least ten sentences\n– Reads and edits own writing by correcting spelling, punctuation etc.\n– Reads own writing to a friend or group",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T2-05",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "4",
    note: "1 hour per week (4 x 15 mins)\nChildren continue making the transition from using print script in written recording to a joined script or cursive writing\nHandwriting lessons will focus on practicing the individual lower case and capital letters and the joins needed for the new script\nChildren must be able to transcribe from print script (e.g. in a book) into the joined script or cursive writing",
    objectives: [
      {
        concept: "Week 1",
        text: "– Writes a sentence legibly and correctly in both the print script and the joined script or cursive writing.",
        atpPage: 4,
      },
      {
        concept: "Weeks 2-3",
        text: "– Uses handwriting tools effectively: pencil, eraser, ruler.\n– Forms upper and lower case letters correctly in the joined script or cursive writing\n– Transcribes words and sentences correctly in the joined or cursive writing.",
        atpPage: 4,
      },
      {
        concept: "Weeks 4-5",
        text: "– Uses handwriting tools effectively: pencil, eraser, ruler\n– Forms upper and lower case letters correctly in the joined script or cursive writing\n– Transcribes words and sentences correctly in the joined script or cursive writing\n– Copies words correctly from a variety of sources, that is : board, strips , work cards etc. and writes with increased speed in the joined script or cursive writing.",
        atpPage: 4,
      },
      {
        concept: "Weeks 6-7",
        text: "– Uses handwriting tools effectively: pencil, eraser, ruler\n– Forms upper and lower case letters correctly in the joined script or cursive writing\n– Transcribes words and sentences correctly in the joined script or cursive writing\n– Copies words correctly from a variety of sources that is ; board ,strip, work cards etc and writes with increased speed in the joined script or cursive writing.\n– Uses correct letter formation in all written work.",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-9",
        text: "– Forms all lower and upper-case letters correctly and automatically in the joined script or cursive writing.\n– Copies words correctly from a variety of sources that is ; board ,strip, work cards etc and writes with increased speed in the joined script or cursive writing.\n– Uses correct letter formation in all written work.\n– Makes transition to the joined script or cursive writing in all written recordings i.e. the date, own name , and own written texts.",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Makes transition to the joined script or cursive writing in all written recordings i.e. the date , own name ,and own written texts.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 1,
    text: "1. English Home Language Grade 3\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given. Skills and knowledge are repeated across the weeks so that no learner will be disadvantaged if not attending school every day.\n3. Content is scaffolded across weeks\n4. All Topics in Language are integrated, and Daily Activities are not time specific but are used throughout the day\n5. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared Reading / Shared Writing process, word and sentence level work is done (e.g\nphonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading and Writing focus time, the foundation is laid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall\nOUTSIDE of the Reading and Writing Focus time.\n The Core skills and knowledge from the different areas support this and are not stand alone\n6. It is important to read Section 2 as this contains information on methodology\n7. The ATP must be mediated at school level to accommodate the school policies e.g. the Phonics programme being used will determine which sounds are taught and in which weeks these will be taught\n8. Whenever group work is done, social distancing is to be adhered to.\n9. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 2: SUBJECT: English HL Grade 3\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n49 days",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts,\nReading",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Skills and Values\nShared\nGroup Guided\nIndependent/ Paired Reading\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nPre-requisite knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "Term 1 core concepts. knowledge, skills and values",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 4,
    text: "Reading series Flash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4-5",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6-7",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8-9",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Assessment for learning",
    weeks: "1-3",
    atpPage: 4,
    text: "From Abridged CAPS Section 4 Amendments, pages 6 - 10",
  },
  {
    term: 2,
    kind: "Assessment for learning",
    weeks: "4-10",
    atpPage: 4,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally, practically and written\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.\n– The assessment of oral activities should be integrated with Life Skills and Mathematics whenever possible\n– Assessment is a continuous planned process of gathering, recording, interpreting, using and reporting information about a child’s progress and achievement in developing knowledge, skills and attitudes\n– It is also important to note that each assessment task should not be seen as a single event or test, but must comply with the principles of continuous assessment at all times\n– Assessment Task is made up of a number of parts dealing with different aspects of Language in Grades 1-3. It is important to note that the principle of alignment and integration of the language programme as demonstrated in the ‘Reading and Writing focus time” (pages 11-12, FP CAPS Home Language section 2) should inform the design of an assessment task whenever possible.\n– In order to design a Programme of Assessment\n– The assessment task should be structured in such a way that there is a balance of skills that are assessed. This will assist in not assessing the same skills and concepts while neglecting others;\n– Use the Grade overview in Section 3 of the CAPS (all languages) (this ATP) as a guide to ensure content coverage\n– Content coverage is per term as indicated in Section 3 and not per week; and selection of content/skills and knowledge must not leave a gap throughout the four terms",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "SBA An example of an assessment task",
  },
  {
    term: 2,
    kind: "SBA An example of an assessment task",
    weeks: "4-10",
    atpPage: 5,
    text: "Listening and speaking:\n– Makes an oral presentation, e.g. ‘’Show and Tell’’ describes and compares an object\nPhonics:\n– Oral and Practical: Recognises that some sounds can be represented by a number of different spelling choices (Reading focus time: Focused Phonic session)\n– Written: Spells words correctly using phonic knowledge in informal test, in dictation and in all written work\nReading:\n– Oral: Group Guided Reading (GGR)\n– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional level of the group\n– Uses phonics, context clues and structural analysis decoding skills when reading unfamiliar words (Reading focus time)\n– Use key words and headings to find information in non-fiction texts (Reading focus time)\n– Comprehension skills (Reading focus time)\n– Literal questions\n– Prediction\n– Reorganisation:\n– Inferences: What, Why, How\n– Evaluation\nWriting:\n– Participate in a discussion to choose a topic to write about (Shared Writing) (Reading focus time)\n– Writes own story or a familiar story or another creative text of at least ten sentences\n– Reads and edits own writing by correcting spelling, punctuation, etc.\nHandwriting:\n– Forms all lower and upper-case letters correctly and automatically in the joined script or cursive writing.",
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
    where: "Term 2, grid heading",
  },
];
