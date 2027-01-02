/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 2, Term 1
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_2_Term_1.pdf.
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
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 2, Term 1",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_2_Term_1.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G2-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2",
    note: "Minimum Time: 45 mins per week (3 x 15 mins) Maximum Time: 1 hour per week (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Classifies information for example, by using loose pictures\n– Answers open and closed questions\n– Talks about personal experiences such as tells news",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "– Answers open and closed questions\n– Talks about personal experiences such as tells news\n– Listens to instructions and responds appropriately\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "– Talks about personal experiences such as tells news\n– Listens to stories and expresses feelings about the story\n– Takes turns to speak\n– Repeats a sequence of events in a story correctly\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Listens without interrupting, showing respect for the speaker\n– Talks about personal experiences, for example, tells news\n– Suggests solutions to a problem especially during Mathematics\n– Listens to a story with enjoyment and answers questions related to the story\n– Listens to instructions containing at least two parts and responds appropriately",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Listens without interrupting, showing respect for the speaker\n– Talks about personal experiences, for example, tells news\n– Suggests solutions to a problem especially during Mathematics\n– Listens to a story with enjoyment and answers questions related to the story\n– Participates in discussions, asking and answering questions and suggesting ideas.",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Listens without interrupting, showing respect for the speaker\n– Talks about personal experiences, for example, tells news\n– Suggests solutions to a problem especially during Mathematics\n– Listens to a story with enjoyment and answers questions related to the story\n– Uses correct words for the context, such as an invitation\n– Tells a story that has a beginning, middle and end",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "– Suggests solutions to a problem especially during Mathematics\n– Listens to a story with enjoyment and answers questions related to the story\n– Participates in discussions, asking and answering questions and suggesting ideas",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2",
    note: "Minimum time: 1 hour per week (4 x 15 mins); Maximum time: 1 hour 15 mins per week (5 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Groups common words into sound families\n– Identifies sound-letter relationships of all single letters\n– Recognises rhyming words such as rack, sack, back",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "– Identifies sound-letter relationships of all single letters\n– Revise word families with short vowel sounds –at, -am, -it\n– Builds words using known sounds\n– Reads phonic words in sentences and other texts\n– Revise (or teach) common consonant digraphs: sh\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "– Identifies sound-letter relationships of all single letters\n– Revise word families with short vowel sounds –at, -am, -it\n– Builds words using known sounds\n– Reads phonic words in sentences and other texts\n– Revise (or teach) common consonant digraphs: ch and th\n– Learns to spell 10 words a week taken from the phonic lessons\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Revises word families with short vowel sounds: -at ,-ag, -am, -it\n– Revises common consonant digraphs: sh, ch, th\n– Recognises „wh‟ at the beginning of a word such as wh-en, wh-y, wh-at, etc.\n– Uses initial and final consonant blends to build up and break down words such as bl-a-ck, bri-ng, sa-ng\n– Revises common consonant digraphs (sh, ch, th) at the end of words such as fi-sh, ri-ch, clo-th\n– Learns to spell 10 words a week taken from the phonic lessons",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Uses initial and final consonant blends to build up and break down words such as bl-a-ck, bri-ng, sa-ng\n– Revises common consonant digraphs (sh, ch, th) at the end of words such as fi-sh, ri-ch, clo-th\n– Recognises vowel digraphs such as „oo‟ as in moon and „ee‟ as in tree\n– Recognises rhyming words such as rack, sack, back, lack, pack\n– Learns to spell 10 words a week taken from the phonic lessons",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Identifies sound-letter relationships of all single letters\n– Revises common consonant digraphs: sh, ch, th\n– Recognises „wh‟ at the beginning of a word such as wh-en, wh-y, wh-at, etc\n– Builds 3 and 4 letter words using the single letters and digraphs taught this term\n– Learns to spell 10 words a week taken from the phonic lessons",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "– Uses initial and final consonant blends to build up and break down words\n– Builds 3 and 4 letter words using the single letters and digraphs taught this term",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "2-3",
    note: "It is important to read Point 7 in the guidelines on first page.\nShared Reading: Minimum time: 1 hour per week (3 x 20 mins); Maximum time:1 hour 15 mins per week (5x 15mins)\nGroup Guided:2 hours 30 mins per week ( 2 x 15 minutes per day (2 groups daily))\nIndependent/Paired: 3x a week",
    objectives: [
      {
        concept: "Week 1 (Reading)",
        text: "– Uses book cover to predict what the book is about\n– Uses clues and pictures in the book for understanding\n– Answers open ended questions based on the passage read",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Reading)",
        text: "– Uses clues and pictures in the book for understanding\n– Answers open ended questions based on the passage read\n– Identifies the sequence of events in what was read\n– Interprets information from posters\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Reading)",
        text: "– Uses clues and pictures in the book for understanding\n– Recognises cause and effect in a story\n– Reads simple instruction in the classroom\n– Expresses a personal response to a text read.\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-10 (Reading)",
        text: "Model the five finger strategy where each finger represents a strategy the reader can use to systematically work out how to read an unknown word and its meaning. The following information is taken from The Teacher’s Handbook: Teaching Reading in the Early Grades (January 2008), Department of Education\n1. Thumb: Leave the word out and read to the end of the sentence\n2. First Finger: Look at the pictures and the heading\n3. Second Finger: Ask yourself if there are any parts of the word that you recognize\n4. Ring Finger: Sound the word out\n5. Little Finger: Ask your teacher what the word means",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Reads as a whole class with teacher big books or other enlarged text\n– Uses book cover to predict what the book is about\n– Answers open ended questions based on the passage read",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Shared)",
        text: "– Reads as a whole class with teacher big books or other enlarged text\n– Uses clues and pictures in the book for understanding\n– Answers open ended questions based on the passage read\n– Identifies the sequence of events in what was read\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Shared)",
        text: "– Reads as a whole class with teacher big books or other enlarged text\n– Recognises cause and effect in a story\n– Describes the main ideas\n– Answers open ended questions based on the passage read\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Shared)",
        text: "– Reads as a whole class with teacher big books or other enlarged text\n– Uses visual clues to predict what the story is about: the cover of the book, illustrations in the book\n– Identifies key details in what was read such as the sequence of events\n– Expresses a personal response to a text read.\n– Focus on\n- concepts of print\n- text features\n- comprehension at a range of levels",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Shared)",
        text: "– Reads as a whole class with teacher big books or other enlarged text\n– Uses visual clues to predict what the story is about: the cover of the book, illustrations in the book\n– Identifies key details in what was read such as the sequence of events\n– Expresses a personal response to a text read.\n– Focus on\n- text features\n- phonics\n- word identification strategies\n- comprehension at a range of levels",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads as a whole class with teacher big books or other enlarged text\n– Uses visual clues to predict what the story is about: the cover of the book, illustrations in the book\n– Identifies key details in what was read such as the sequence of events\n– Expresses a personal response to a text read.\n– Focus on\n- language patterns\n- word identification strategies\n- comprehension at a range of levels",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Shared)",
        text: "– Reads as a whole class with teacher big books or other enlarged text\n– Uses visual clues to predict what the story is about: the cover of the book, illustrations in the book\n– Focus on\n- phonics\n- comprehension at a range of levels",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Group Guided)",
        text: "– Builds sight vocabulary e.g. high frequency words",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher i.e. the whole groups reads the same story\n– Uses phonics, context clues, structural analysis and sight words when reading\n– Monitors self when reading\n– Builds sight vocabulary\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher i.e. the whole groups reads the same story\n– Uses phonics, context clues, structural analysis and sight words when reading\n– Uses pictures in text for understanding\n– Builds sight vocabulary\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Group Guided)",
        text: "– Reads both silently and aloud at own level in a Guided Reading group with teacher, that is, whole group reads same story based on the instructional reading level of the group\n– Uses pictures in text for understanding\n– Uses sight words, phonics, contextual and structural analysis decoding skills when reading\n– Shows an understanding of punctuation (full stops, commas, question marks and exclamation marks) when reading aloud\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Group Guided)",
        text: "– Reads both silently and aloud at own level in a Guided Reading group with teacher, that is, whole group reads same story based on the instructional reading level of the group\n– Uses pictures in text for understanding\n– Uses sight words, phonics, contextual and structural analysis decoding skills when reading\n– Shows an understanding of punctuation (full stops, commas, question marks and exclamation marks) when reading aloud\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads both silently and aloud at own level in a Guided Reading group with teacher, that is, whole group reads same story based on the instructional reading level of the group\n– Uses pictures in text for understanding\n– Uses sight words, phonics, contextual and structural analysis decoding skills when reading\n– Shows an understanding of punctuation (full stops, commas, question marks and exclamation marks) when reading aloud\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "– Reads both silently and aloud at own level in a Guided Reading group with teacher, that is, whole group reads same story based on the instructional reading level of the group\n– Shows an understanding of punctuation (full stops, commas, question marks and exclamation marks) when reading aloud",
        atpPage: 3,
      },
      {
        concept: "Weeks 1-10 (Independent)",
        text: "Select texts that are known or are at the independent reading level of the child (simpler than those used in shared reading with more than 95% word recognition accuracy when reading the text)\n– Reads independently: picture books, poetry cards, story books from the library or classroom reading corner",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING (Shared, Group, Independent)",
    atpPages: "3",
    note: "Minimum Time: 1 hour per week (4 x 15 mins) Maximum Time: 1 hour per week (3 x 20mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Draws pictures to convey a message such as about a personal experience\n– Writes own news",
        atpPage: 3,
      },
      {
        concept: "Week 2",
        text: "– Draws pictures to convey a message such as about a personal experience\n– Writes own news\n– Contributes ideas and words for a class story (Shared Writing)\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3",
        text: "– Draws pictures to convey a message such as about a personal experience\n– Writes creative story using sounds learned and common sight words\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Contributes ideas and words for a class story (Shared Writing)\n– Writes at least 3 sentences of own news sounds learned and common sight words\n– Writes a list using a comma to separate the items such as tasks for the day\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Contributes ideas and words for a class story (Shared Writing)\n– Writes at least 3 sentences of own news or creative story using capital letters and full stops\n– Writes and illustrates 2 – 4 sentences on a topic to contribute to a book for the classroom reading corner\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Contributes ideas and words for a class story (Shared Writing)\n– Writes at least 3 sentences of own news using sounds learned and common sight words\n– Draws pictures to convey a message such as about a personal experience\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "– Contributes ideas and words for a class story (Shared Writing)\n– Writes at least 3 sentences of own news using sounds learned, common sight words, capital letters and full stops",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "3-4",
    note: "Minimum Time: 45 mins per week (3 x 15 mins) Maximum Time: 1 hour per week (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Holds pencil and positions writing materials (book/page) correctly\n– Forms lower case letters correctly: directionality, formation and spacing within lines\n– Writes words with correct spacing between letters and words",
        atpPage: 3,
      },
      {
        concept: "Week 2",
        text: "– Holds pencil and positions writing materials (book/page) correctly\n– Forms lower case letters correctly: directionality, formation and spacing within lines\n– Writes words with correct spacing between letters and words\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3",
        text: "– Holds pencil and positions writing materials (book/page) correctly\n– Forms lower case letters correctly: directionality, formation and spacing within lines\n– Writes words with correct spacing between letters and words\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Holds pencil and positions writing materials (book/page) correctly\n– Forms lower case letters correctly: directionality, formation and spacing within lines\n– Writes words with correct spacing between letters and words\n– Copies and writes two or more sentences legibly and correctly",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Holds pencil and positions writing materials (book/page) correctly\n– Forms lower and upper case letters correctly: directionality, formation and spacing within lines\n– Writes words with correct spacing between letters and words\n– Copies and writes two or more sentences legibly and correctly\n– Writes and uses punctuation marks (full stops, question marks, commas, exclamation marks)",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Holds pencil and positions writing materials (book/page) correctly\n– Forms lower and upper case letters correctly: directionality, formation and spacing within lines\n– Writes words with correct spacing between letters and words\n– Copies and writes two or more sentences legibly and correctly\n– Writes and uses punctuation marks (full stops, question marks, commas, exclamation marks)",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "– Forms lower and upper case letters correctly: directionality, formation and spacing within lines\n– Copies and writes two or more sentences legibly and correctly",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 1,
    text: "English Home Language Grade 2\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given. Skills and knowledge are repeated across the weeks so that no learner will be disadvantaged if not attending school every day.\n3. Content is scaffolded across weeks\n4. For Grades 2 & 3 the first three weeks is set aside for catchup and consolidation of previous grade’s content. If a school does not find this necessary, they should follow CAPS as from term 1 content.\n5. There should be a strong integration between all the subjects.\n6. All Topics in Language are integrated, and Daily Activities are not time specific but are used throughout the day\n7. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared Reading / Shared Writing process, word and sentence level work is done (e.g\nphonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading and Writing focus time, the foundation is laid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall\nOUTSIDE of the Reading and Writing Focus time.\n The Core skills and knowledge from the different areas support this and are not stand alone\n8. Whenever group work is done, social distancing is to be adhered to.\n9. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nGuidelines for assessment: Baseline assessment:\n Should be done during weeks 2 and 3 of returning to school. Allow the learners to settle into their new classes before beginning any assessment.\n Baseline activities should not be a stand-alone but be integrated with the teaching and learning process.\n Should be done informally and mostly through observation and oral.\n The assessment activities will focus on previous grade content.\n The aim of the activities will be to determine the level of the learners to guide the teaching and learning process for the way forward.\n The teacher can combine the assessment of skills where possible.\n All skills are included irrespective if it was taught in 2020. Teachers can use their discretion should they not want to assess all skills.\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 1: SUBJECT: English HL Grade 2\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days (3 days) (4 days) (3 days)",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nReading",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Shared\nGroup Guided\nIndependent\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Pre-requisite knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning\nSBA",
  },
  {
    term: 1,
    kind: "Pre-requisite knowledge",
    weeks: "1-10",
    atpPage: 4,
    text: "Grade 1 core concepts, knowledge and values",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4-5",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6-7",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8-9",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nFlash cards\nPictures\nPosters",
  },
  {
    term: 1,
    kind: "Assessment for learning",
    weeks: "1-3",
    atpPage: 4,
    text: "Baseline assessment",
  },
  {
    term: 1,
    kind: "Assessment for learning",
    weeks: "4-10",
    atpPage: 4,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.",
  },
  {
    term: 1,
    kind: "SBA",
    weeks: "1-3",
    atpPage: 4,
    text: "Baseline assessment",
  },
  {
    term: 1,
    kind: "SBA",
    weeks: "4-10",
    atpPage: 4,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally, practically and written\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.\n– The assessment of oral activities should be integrated with Life Skills and Mathematics whenever possible\n– Assessment is a continuous planned process of gathering, recording, interpreting, using and reporting information about a child’s progress and achievement in developing knowledge, skills and attitudes\n– It is also important to note that each assessment task should not be seen as a single event or test, but must comply with the principles of continuous assessment at all times\nListening and speaking:\n– Tells a story that has a beginning, middle and end\nPhonics:\n– Oral and Written: Make words with short vowels (ag, e.g., ig, og, ug) (Reading focus time: Focused Phonic session)\nReading:\n– Oral: Group Guided Reading (GGR) Uses sight words, decoding skills (syllabication, contextual clues, oral reading fluency) to read texts independently (Reading focus time)\n– Comprehension skills (Reading focus time)\n- Literal questions\n- Prediction\n- Reorganisation: reorder events in sequence\n- Inferences: What, Why, How\nWriting:\n– Contributes ideas and words for a class story (Shared Writing) (Reading focus time)\n– Writes at least 3 sentences of own news using sounds learned, common sight words, capital letters and full stops.\nHandwriting:\n– Copies and writes short sentences paying attention to correct letter formation.",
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
];
