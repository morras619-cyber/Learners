/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 3, Term 3
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_3_Term_3.pdf.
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
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 3, Term 3",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_3_Term_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 3,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G3-T3-01",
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
        text: "– Talks about personal experiences such as tells news expressing feelings and opinions\n– With support, predicts what will happen in a story, e.g., ‘’look at the tittle and the cover of the book. What do you think is going to happen?",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Makes an oral presentation : tells news or talks about an experience logically and in sequence\n– Uses an ever-increasing vocabulary when speaking\n– Suggests solutions to a problem, specifically word problems in Mathematics\n– Interviews people for a particular purpose such as to find out a person’s work\n– Listens to a story and works out cause and effect in the story",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Makes an oral presentation : tells news or talks about an experience logically and in sequence\n– Uses an ever increasing vocabulary when speaking\n– Suggests solutions to a problem, specifically word problems in Mathematics\n– Puts events in order of logical sequence\n– Participates in discussion, giving useful feedback to others",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Makes an oral presentation : tells news or talks about an experience logically and in sequence\n– Uses an ever increasing vocabulary when speaking\n– Suggests solutions to a problem, specifically word problems in Mathematics\n– Puts events in order of logical sequence\n– Participates in discussion, giving useful feedback to others\n– Tells a story with a beginning, middle and end.",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Makes an oral presentation : tells news or talks about an experience logically and in sequence\n– Uses an ever increasing vocabulary when speaking\n– Suggests solutions to a problem, specifically word problems in Mathematics\n– Listens for details in stories and other oral text and answers open-ended questions, e.g. “’what will you when you grow up\n– Tells a story with a beginning, middle and end.",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Makes an oral presentation : tells news or talks about an experience logically and in sequence\n– Make use an ever-increasing vocabulary when speaking\n– Suggests solutions to a problem, specifically word problems in Mathematics\n– Tells a story with a beginning, middle and end.",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2",
    note: "Minimum time: 1 hour per week (4 x 15 mins); Maximum time: 1 hour 15 mins per week ( 5 x 15 mins)\nContinue to use the phonics to inform the spelling programme for the term.",
    objectives: [
      {
        concept: "Week 1",
        text: "– Recognises that some sounds can be represented by a number of different spelling choices\n– Recognises digraphs making ff (e.g. ‘ph’ as in elephant and ‘gh’ as in laugh)\n– Builds words using the phonic skills taught this year",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Recognises all vowel and consonant blends learnt so far\n– Recognises silent letters in words, that is,’k’ as in know, ‘’l’ as in half.\n– Uses both the letter sound as well as the letter name to spell words\n– Builds words using the phonic skills taught this year\n– Spells words correctly using phonic knowledge in informal tests, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Recognises silent letters in words, that is, ‘b’ as in comb, ‘’w’ as in write, ‘h’ as in hour\n– Uses both the letter sound as well as the letter name to spell words\n– Builds words using the phonic skills taught this year\n– Spells words correctly using phonic knowledge in informal tests, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Uses words that sounds the same but are spelt differently such as ‘pair’, ‘hair’, and ‘hare’\n– Uses both the letter sound as well as the letter name to spell words\n– Builds words using the phonic skills taught this year\n– Spells words correctly using phonic knowledge in informal tests, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Uses words that are pronounced and spelt the same but have different meanings such as fly: the fly in an aeroplane or a fly that is an insect.\n– Uses both the letter sound as well as the letter name to spell words\n– Builds words using the phonic skills taught this year\n– Spells words correctly using phonic knowledge in informal tests, in dictation and in all written work",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Recognises silent letters in words, that is,’k’ as in know, ‘’l’ as in half, ‘b’ as in comb, ‘’w’ as in write, ‘h’ as in hour\n– Uses words that sounds the same but are spelt differently such as ‘pair’, ‘hair’, and ‘hare’\n– Uses words that are pronounced and spelt the same but have different meanings such as fly: the fly in an aeroplane or a fly that is an insect.",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "2-3",
    note: "It is important to read Point 6 in guidelines on first page.\nShared Reading: Minimum time: 1 hour per week (3 x 20 mins); Maximum time: 1 hour 15 mins per week (5x 15 mins)\nGroup Guided: 2 hours 30 mins per week ( 2 x 15 minutes per day (2 groups daily))\nIndependent/Paired: 3x a week",
    objectives: [
      {
        concept: "Weeks 1-10 (Reading)",
        text: "– Shared Reading: Whole class 2-3 times weekly using at least 1 text week\n– Shared Reading: Introduce different genre such as plays and different types of poems",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Reads enlarged texts such as poems, big books, posters and electronic texts as a whole class with the teacher\n– Expresses whether a story was liked and is able to justify answer e.g. I loved this story because it reminded me of…",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3 (Shared)",
        text: "– Reads enlarged text such as poems, big books of stories, plays, posters and electronic texts as a whole class with the teacher\n– Reads book as a whole class with the teacher (shared reading) and discuss the main idea, main characters and the plot\n– Answers a range of higher order questions based on the text read, e.g., ‘’Should her grandmother have told her that….?\n– Uses a dictionary to find new vocabulary and their meanings",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-7 (Shared)",
        text: " Reads enlarged text such as poems, big books of stories, plays, posters and electronic texts as a whole class with the teacher  Interprets information from graphical texts such as advertisement pictures, graphs, charts  Reads book as a whole class with the teacher and discuss main idea, characters and plot  Expresses whether a story was liked and is able to justify answer, e.g., “’ I loved this story because it reminded me of….?’  Answers a range of higher order questions based on the text read, e.g., ‘’Should her |  Reads enlarged text such as poems, big books of stories, plays, posters and electronic texts as a whole class with the teacher  Reads a range of different types of poems around a topic and discusses these (both form and meaning, word selection)  Expresses whether a story was liked and is able to justify answer, e.g., “’ I loved this story because it reminded me of….?’  Answers a range of high order questions based on the text read, e.g. ‘’Should her grandmother have told her that….?  Uses a dictionary to find new vocabulary and their meanings | grandmother have told her that….?’’  Use a dictionary to find new vocabulary and their meaning",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads enlarged text such as poems, big books of stories, plays, posters and electronic texts as a whole class with the teacher\n– Interprets information from graphical texts such as advertisement pictures, graphs, charts\n– Reads book as a whole class with the teacher (shared reading) and discuss the main idea, main characters and the plot\n– Answers a range of high order questions based on the text read, e.g. ‘Should her grandmother have told her that….?’’\n– Expresses whether a story was liked and is able to justify answer, e.g., “’ I loved this story because it reminded me of….?’’\n– Use a dictionary to find new vocabulary and their meaning",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Shared)",
        text: "REVISION\n– Reads a range of different types of poems around a topic and discusses these (both form and meaning, word selection)\n– Expresses whether a story was liked and is able to justify answer, e.g., “’ I loved this story because it reminded me of….?",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is the whole group reads the same story at the instructional level of the group",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is the whole group reads the same story at the instructional level of the group\n– Uses a range of self-correcting methods when reading: re-reading, reading on, pausing\n– Reads with increasing fluency and expression, pronouncing words correctly and accurately",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-7 (Group Guided)",
        text: " Reads both silently and out loud from own book in a guided reading group with the teacher, that is the whole group reads the same story at the instructional level of the group  Uses phonics, contextual or structural analysis decoding skills when reading unfamiliar words  Monitors self when reading, both word recognition and comprehension |  Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group  Uses a range of self-correcting methods when reading: re-reading, reading on, pausing  Reads different genres such as play scripts  Reads with increasing fluency and expression, pronouncing words correctly and accurately  Monitors self when reading, both word recognition and comprehension",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Reads with increasing fluency and expression, pronouncing words correctly and accurately\n– Uses phonics, contextual or structural analysis decoding skills when reading unfamiliar words\n– Monitors self when reading, both word recognition and comprehension",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "REVISION\n– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Uses phonics, contextual or structural analysis decoding skills when reading unfamiliar words",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Independent/ Paired Reading)",
        text: "– Reads independently books read in Shared Reading sessions. story books and books from the reading corner and any other texts, such as readers read earlier in the year, at the independent reading level of the children",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Independent/ Paired Reading)",
        text: "– Reads independently books read in Shared Reading sessions. story books and books from the reading corner and any other texts, such as readers read earlier in the year, at the independent reading level of the children\n– Reads aloud to a partner",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-7 (Independent/ Paired Reading)",
        text: " Reads independently books read in Shared Reading sessions. story books and books from the reading corner and any other texts, such as readers read earlier in the year, at the independent reading level of the children  Reads own and others writing  Finds information independently or in pairs from level-appropriate non-fiction books |  Reads independently books read in Shared Reading sessions. story books and books from the reading corner and any other texts, such as readers read earlier in the year, at the independent reading level of the children  Reads aloud to a partner  Reads own and others writing",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Independent/ Paired Reading)",
        text: "– Reads independently books read in Shared Reading sessions. story books and books from the reading corner and any other texts, such as readers read earlier in the year, at the independent reading level of the children\n– Reads own and others writing\n– Finds information independently or in pairs from level-appropriate non-fiction books",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Independent/ Paired Reading)",
        text: "– Reads independently books read in Shared Reading sessions. story books and books from the reading corner and any other texts, such as readers read earlier in the year, at the independent reading level of the children\n– Reads aloud to a partner",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING: Shared, Group and Independent",
    atpPages: "3",
    note: "1 hour per week (3 x 20 mins).",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Use the Shared Writing activities to model the use of correct punctuation, grammar and parts of speech.\n– Use the Shared Writing activities to teach punctuation, grammar and different sentence types\n– Provide a writing frame to assist children to write personal texts such as a letter",
        atpPage: 3,
      },
      {
        concept: "Week 1",
        text: "– Participate in a discussion to choose a topic to write about\n– Writes own story or a familiar story or another creative text of at least ten sentences\n– Uses more complex tenses such as present and past progressive. For example, He is reading a book. They were watching TV last night.",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3",
        text: "– Writes personal texts in different forms: a diary entry, a letter to a relative, description\n– Summarises and records information using mind maps, tables, notices, diagrams or charts\n– Uses punctuation correctly; capital letters, full stops, commas, question marks, exclamation marks and inverted commas\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Builds own word bank and personal dictionary",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Writes personal texts in different forms: a diary entry, a letter to a relative, description\n– Writes and illustrates a story to contribute to a book for the class library.\n– Uses different sentence types when writing such as statements, questions, commands\n– Uses punctuation marks correctly: capital letters, full stops, commas, question marks, exclamation marks and inverted commas.\n– Identifies and uses nouns, pronouns, adjectives, verbs, adverbs and prepositions correctly\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Reads own writing to the class\n– Builds own word bank and personal dictionary",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Writes personal texts in different forms: a diary entry, a letter to a relative, description\n– Summarises and records information using mind maps, tables, notices, diagrams or charts\n– Drafts, writes, edits and publishes own story of at least two paragraphs (ten or more sentences), with a title\n– Joins sentences using conjunctions such as ‘and’, ‘but’\n– Uses a variety of vocabulary to make the writing more interesting\n– Reads own writing to the class\n– Builds own word bank and personal dictionary",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Writes personal texts in different forms: a diary entry, a letter to a relative, description\n– Summarises and records information using mind maps, tables, notices, diagrams or charts\n– Drafts, writes, edits and publishes own story of at least two paragraphs (ten or more sentences), with a title\n– Joins sentences using conjunctions such as ‘and’, ‘but’\n– Identifies and uses nouns, pronouns, adjectives, verbs, adverbs and prepositions correctly\n– Uses a variety of vocabulary to make the writing more interesting\n– Reads own writing to the class\n– Builds own word bank and personal dictionary",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Writes personal texts in different forms: a diary entry, a letter to a relative, description\n– Uses punctuation marks correctly: capital letters, full stops, commas, question marks, exclamation marks and inverted commas.\n– Uses a variety of vocabulary to make the writing more interesting",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T3-05",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "3-4",
    note: "1 hour per week (4 x 15 mins)\nChildren make the transition from using print script in written recording to a joined script or cursive writing by the end of the term",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "Handwriting lessons will focus on practicing the individual lower case and capital letters and the joins needed for the new script\nChildren must be able to transcribe from print script (e.g. in a book) into the joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Week 1",
        text: "– Makes transition to the joined script or cursive writing in all written recordings i.e. the date , own name ,and own written texts.",
        atpPage: 4,
      },
      {
        concept: "Weeks 2-3",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Writes with increasing speed",
        atpPage: 4,
      },
      {
        concept: "Weeks 4-5",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Writes with increasing speed",
        atpPage: 4,
      },
      {
        concept: "Weeks 6-7",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Writes with increasing speed",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-9",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Writes with increasing speed",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing\n– Writes with increasing speed",
        atpPage: 4,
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
    text: "1. English Home Language Grade 3\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given. Skills and knowledge are repeated across the weeks so that no learner will be disadvantaged if not attending school every day.\n3. Content is scaffolded across weeks\n4. There should be a strong integration between all the subjects.\n5. All Topics in Language are integrated, and Daily Activities are not time specific but are used throughout the day\n6. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared Reading / Shared Writing process, word and sentence level work is done (e.g\nphonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading and Writing focus time, the foundation is laid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall\nOUTSIDE of the Reading and Writing Focus time.\n The Core skills and knowledge from the different areas support this and are not stand alone\n7. It is important to read Section 2 as this contains information on methodology\n8. The ATP must be mediated at school level to accommodate the school policies e.g. the Phonics programme being used will determine which sounds are taught and in which weeks these will be taught\n9. Whenever group work is done, social distancing is to be adhered to.\n10. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 3: SUBJECT: English HL Grade 3\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n48 days",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nReading\nShared",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Group Guided\nIndependent/ Paired Reading\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Core Concepts, Skills and Values\nPre-requisite knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning\nSBA An example of an Assessment Task",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "Term 2 core concepts. knowledge, skills and values",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2-3",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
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
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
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
    text: "Listening and speaking:\n– Suggests solutions to a problem, specifically word problems in Mathematics\n– Tells a story with a beginning, middle and end.\nPhonics:\n– Oral and Practical: Recognises silent letters in words, that is,’k’ as in know, ‘’l’ as in half, ‘b’ as in comb, ‘’w’ as in write, ‘h’ as in hour (Reading focus time: Focused Phonic session)\n– Written: Spells words correctly using phonic knowledge in informal test, in dictation and in all written work\nReading:\n– Oral: Group Guided Reading (GGR)\n– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional level of the group\n– Uses phonics, context clues and structural analysis decoding skills when reading unfamiliar words (Reading focus time)\n– Monitors self when reading, both word recognition and comprehension (Reading focus time)\n– Comprehension skills (Reading focus time)\n– Literal questions\n– Prediction\n– Reorganisation:\n– Inferences: What, Why, How\n– Evaluation\nWriting:\n– Participate in a discussion to choose a topic to write about (Shared Writing) (Reading focus time)\n– Writes personal texts in different forms: a diary entry, a letter to a relative, description\n– Language usage: sentence construction, punctuation, tenses, conjunctions\nHandwriting:\n– Copies written text from the board, textbooks, work cards, correctly, paying attention to correct letter formation and spacing in the joined script or cursive writing",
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
    where: "Term 3, grid heading",
  },
];
