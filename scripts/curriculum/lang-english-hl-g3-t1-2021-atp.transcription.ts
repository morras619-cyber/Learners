/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 3, Term 1
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_3_Term_1.pdf.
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
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 3, Term 1",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_3_Term_1.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 3,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G3-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2",
    note: "Minimum Time: 45 mins (3 x 15 mins) Maximum Time: 1 hour (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Talks about personal experiences. For example, tells news expressing feelings and opinions\n– Listens without interrupting, showing respect for the speaker and taking turns to speak\n– Listens to a complex sequence of instructions and responds appropriately",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "– Talks about personal experiences. For example, tells news expressing feelings and opinions\n– Listens without interrupting, showing respect for the speaker and taking turns to speak\n– Answers open ended questions and justifies answer e.g. “Why do you say that?”\n– Uses appropriate language when speaking to friends and adults\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "– Talks about personal experiences. For example, tells news expressing feelings and opinions\n– Listens to a complex sequence of instructions and responds appropriately\n– Listens for the main idea and for detail in stories\n– Answers open ended questions and justifies answer e.g. “Why do you say that?”\n– Suggests solutions to a problem especially during Mathematics\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Talks about personal experiences. For example, tells news expressing feelings and opinions\n– Listens to a complex sequence of instructions (at least 4) and responds appropriately\n– Listens for the main idea and for detail in stories and answers higher-order questions, e.g., “Do you think the title is the best one for this story? Why?”\n– Asks questions for clarification and comments on what was heard, e.g., “Did that really happen? Then what did you do?”\n– Expresses feelings about a text and gives reasons, e.g., “I really feel that the author could have given a happier ending to the story. The dolphin tried so hard to escape.”\n– Suggests solutions to a problem especially during Mathematics",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Talks about personal experiences. For example, tells news expressing feelings and opinions\n– Asks questions for clarification and comments on what was heard, e.g., “Did that really happen? Then what did you do?”\n– Expresses feelings about a text and gives reasons, e.g., “I really feel that the author could have given a happier ending to the story. The dolphin tried so hard to escape.”\n– Suggests solutions to a problem especially during Mathematics\n– Participates in discussions, asking questions and showing sensitivity to the feelings of others\n– Uses appropriate language when talking to friends and adults.",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Talks about personal experiences. For example, tells news expressing feelings and opinions\n– Listens without interrupting, showing respect for the speaker and taking turns to speak\n– Expresses feelings about a text and gives reasons, e.g., “I really feel that the author could have given a happier ending to the story. The dolphin tried so hard to escape.”\n– Suggests solutions to a problem especially during Mathematics\n– Participates in discussions, asking questions and showing sensitivity to the feelings of others\n– Answers questions and gives reasons for the answer",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Talks about personal experiences. For example, tells news expressing feelings and opinions\n– Listens without interrupting, showing respect for the speaker and taking turns to speak\n– Answers questions and gives reasons for the answer",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2",
    note: "Minimum time: 1 hour per week (4 x 15 mins); Maximum time: 1 hour 15 mins per week ( 5 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Revise the single sounds and the consonant and vowel digraphs taught in Grade 2\n– Identify letter-sound and letter-name relationships of all single letters",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "– Revise the single sounds and the consonant and vowel digraphs taught in Grade 2\n– Identify letter-sound and letter-name relationships of all single letters\n– Build words using phonic sounds\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "– Recognises consonant digraphs (sh-, -sh, ch-, -ch, th-, -th and wh-) at the beginning and end of words ( sh-irt, ch-irp, th-ink, wh-en, wi-sh, ri-ch, bo-th)\n– Recognises vowel digraphs taught in Grade 2 such as „oo‟, „ee‟, „ea‟, „ai‟, „oa‟, „ay‟\n– Build words using phonic sounds\n– Recognises and uses rhyming words such as blow, flow, and glow\n– Learns to spell ten words a week taken from phonics lessons and sight words\nBaseline assessment",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Recognises that some sounds are represented by a number of different spelling choices (play, pain, plate; feet, read, key; boat, blow, note; tiger, like, sigh, fly)\n– Recognises “silent e” or split digraphs in words such as same, bite, note\n– Recognises and uses rhyming words such as blow, flow, and glow\n– Builds 3, 4 and 5-letter words using the consonant and vowel digraphs taught this term\n– Learns to spell ten words a week taken from phonics lessons and sight words",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Sorts letters and words into alphabetical order\n– Spells words correctly using phonic knowledge\n– Learns to spell ten words a week taken from phonics lessons and sight words\n– Writes three short sentences dictated by teacher",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Builds 3, 4 and 5-letter words using the consonant and vowel digraphs taught this term\n– Spells words correctly using phonic knowledge\n– Learns to spell ten words a week taken from phonics lessons and sight words\n– Writes three short sentences dictated by teacher",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Recognises and uses rhyming words such as blow, flow, and glow\n– Builds 3, 4 and 5-letter words using the consonant and vowel digraphs taught this term\n– Spells words correctly using phonic knowledge",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "2-3",
    note: "It is important to read Point 7 in guidelines on first page.\nShared Reading: Minimum time: 1 hour per week (3 x 20 mins); Maximum time: 1 hour 15 mins per week (5x 15 mins)\nGroup Guided: 2 hours 30 mins per week ( 2 x 15 minutes per day (2 groups daily))",
    objectives: [
      { concept: "Weeks 1-10", text: "Independent/Paired: 3x a week", atpPage: 3 },
      {
        concept: "Week 1 (Reading)",
        text: "– Reads instructions in the classroom\n– Answers higher order questions based on a read text",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Reading)",
        text: "– Reads instructions in the classroom\n– Uses visual clues to talk about a graphical text\n– Answers higher order questions based on a read text\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Reading)",
        text: "– Reads instructions in the classroom\n– Uses visual clues to talk about a graphical text\n– Recognises apostrophes in contractions showing both possession and contractions such as Sipho’s book, can’t\n– Recognises inverted commas to show direct speech in written stories\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-10 (Reading)",
        text: "Model the five finger strategy where each finger represents a strategy the reader can use to systematically work out how to read an unknown word and its meaning. The following information is taken from The Teacher’s Handbook: Teaching Reading in the Early Grades (January 2008), Department of Education\n1. Thumb: Leave the word out and read to the end of the sentence\n2. First Finger: Look at the pictures and the heading\n3. Second Finger: Ask yourself if there are any parts of the word that you recognize\n4. Ring Finger: Sound the word out\n5. Little Finger: Ask your teacher what the word means\n– Reads instructions in the classroom\n– Reads different poems around a topic and discusses these (both form and meanings)\n– Recognises inverted commas to show direct speech in written stories\n– Recognises apostrophes in contractions showing both possession and contractions such as Sipho’s book, can’t\n– Uses visual cues to talk about a graphical text, e.g., looks at a photograph, and discusses what it is about, where it was taken, etc.",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Reads enlarged text such as a big book with the teacher\n– Answers higher order questions before, during and after reading a shared text, e.g., “What do you think will happen next? Why do you say this?”",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Shared)",
        text: "– Reads enlarged text such as a poem with the teacher\n– Answers higher order questions before, during and after reading a shared text, e.g., “What do you think will happen next? Why do you say this?”\n– Focus on the concept of print\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Shared)",
        text: "– Reads enlarged text such as a big book with the teacher\n– Describes the main character and the main idea\n– Focus on text features\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Shared)",
        text: "– Reads book as a whole class with the teacher (shared reading) and describes the main idea and the main characters\n– Answers higher order questions before, during and after reading a shared text, e.g., “What do you think will happen next? Why do you say this?”\n– Recognises inverted commas to show direct speech in written stories\n– Focus on\n- text features\n- language patterns\n- comprehension at a range of levels",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Shared)",
        text: "– Reads book as a whole class with the teacher (shared reading) and describes the main idea and the main characters\n– Answers higher order questions before, during and after reading a shared text, e.g., “What do you think will happen next? Why do you say this?”\n– Focus on\n- phonics\n- word identification strategies\n- comprehension at a range of levels",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads book as a whole class with the teacher (shared reading) and describes the main idea and the main characters\n– Answers higher order questions before, during and after reading a shared text, e.g., “What do you think will happen next? Why do you say this?”\n– Focus on\n- phonics\n- language patterns\n- comprehension at a range of levels\n–",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Shared)",
        text: "REVISION\n– Reads book as a whole class with the teacher (shared reading) and describes the main idea and the main characters",
        atpPage: 3,
      },
      { concept: "Week 1 (Group Guided)", text: "– Builds a sight vocabulary", atpPage: 3 },
      {
        concept: "Week 2 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Uses phonics, and contextual decoding skills when reading both silently and aloud\n– Uses self-correcting strategies when reading: re-reading, pausing, practising a word before saying it aloud\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Uses phonics, and structural analysis decoding skills when reading both silently and aloud\n– Monitors self when reading, both word recognition and comprehension\n– Shows an understanding of punctuation (full stops, question marks, exclamation marks, inverted commas) when reading aloud\nBaseline assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Uses phonics, contextual and structural analysis decoding skills when reading both silently and aloud\n– Uses self-correcting strategies when reading: re-reading, pausing, practising a word before saying it aloud\n– Monitors self when reading, both word recognition and comprehension\n– Shows an understanding of punctuation (full stops, question marks, exclamation marks, inverted commas) when reading aloud",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Uses phonics, contextual and structural analysis decoding skills when reading both silently and aloud\n– Uses self-correcting strategies when reading: re-reading, pausing, practising a word before saying it aloud\n– Monitors self when reading, both word recognition and comprehension\n– Shows an understanding of punctuation (full stops, question marks, exclamation marks, inverted commas) when reading aloud",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Uses phonics, contextual and structural analysis decoding skills when reading both silently and aloud\n– Uses self-correcting strategies when reading: re-reading, pausing, practising a word before saying it aloud\n– Monitors self when reading, both word recognition and comprehension\n– Shows an understanding of punctuation (full stops, question marks, exclamation marks, inverted commas) when reading aloud",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "REVISION\n– Reads both silently and out loud from own book in a guided reading group with the teacher, that is, whole group reads the same story on the instructional reading level of the group\n– Shows an understanding of punctuation (full stops, question marks, exclamation marks, inverted commas) when reading aloud",
        atpPage: 3,
      },
      {
        concept: "Weeks 1-10 (Independent)",
        text: "Select texts that are known or are at the independent reading level of the child (simpler than those used in shared reading with more than 95% word recognition accuracy when reading the text)\n– Reads independently: picture books and simple story books\n– Plays reading games and completes crosswords to reinforce reading and vocabulary skills such as Snap and Memory Game",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING: Shared, Group and Independent",
    atpPages: "4",
    note: "1 hour per week (3 x 20 mins).",
    objectives: [
      {
        concept: "Week 1",
        text: "– Draws pictures and writes sentences to show understanding of a story\n– Uses correct punctuation\n– Builds own word bank and personal dictionary using initial letter of words such as apple, book, cat, etc.",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "– Writes own news\n– Sequences text by using words like “first”, “next” and “finally”.\n– Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge\n– Builds own word bank and personal dictionary using initial letter of words such as apple, book, cat, etc.\nBaseline assessment",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "– Writes at least one paragraph of eight sentences such as own news or creative story\n– Writes words to form a sentence using capital letters, full stops, question marks, commas, exclamation marks and inverted commas\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Builds own word bank and personal dictionary using initial letter of words such as apple, book, cat, etc.\nBaseline assessment",
        atpPage: 4,
      },
      {
        concept: "Weeks 4-5",
        text: "– Contributes ideas, words and sentences for a class story (Shared Writing)\n– Writes at least one paragraph of eight sentences such as own news or creative story\n– Writes instructions e.g. to a friend\n– Writes words to form a sentence using capital letters, full stops, question marks, commas, exclamation marks and inverted commas\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Builds own word bank and personal dictionary using initial letter of words such as apple, book, cat, etc.",
        atpPage: 4,
      },
      {
        concept: "Weeks 6-7",
        text: "– Contributes ideas, words and sentences for a class story (Shared Writing)\n– Draws pictures and writes sentences to show understanding of story\n– Uses a picture to choose a topic to write about\n– Talks to a partner to begin planning writing\n– Asks questions to help define the writing task\n– Uses subject-verb agreement correctly e.g. I want/she wants\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Builds own word bank and personal dictionary using initial letter of words such as apple, book, cat, etc.",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-9",
        text: "– Contributes ideas, words and sentences for a class story (Shared Writing)\n– Writes at least one paragraph of eight sentences such as own news, creative story, description of an incident/experiment\n– Writes words to form a sentence using capital letters, full stops, question marks, commas, exclamation marks and inverted commas\n– Uses phonic knowledge and spelling rules to write unfamiliar words\n– Uses present, past and future tense correctly\n– Builds own word bank and personal dictionary using initial letter of words such as apple, book, cat, etc.",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Writes and illustrates sentences (six to eight sentences) on a topic to contribute to a book for the class\n– Uses phonic knowledge and spelling rules to write unfamiliar words",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G3-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "4",
    note: "1 hour per week (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Copies and writes at least two letters of a joined script or cursive writing\n– Copies and writes short words in a joined script or cursive writing\n– Copies and writes short sentences in a joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "– Forms lower and upper case letters in a joined script or cursive writing\n– Uses handwriting tools effectively: pencil, eraser, ruler\n– Writes short words in a joined script or cursive writing\nBaseline assessment",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "– Forms lower and upper case letters in a joined script or cursive writing\n– Uses handwriting tools effectively: pencil, eraser, ruler\n– Writes short words in a joined script or cursive writing\n– Spaces words correctly in lines\nBaseline assessment",
        atpPage: 4,
      },
      {
        concept: "Weeks 4-5",
        text: "– Forms all lower and upper-case letters in joined script or cursive writing and begins to join various letters and to form words in the selected joined script or cursive writing\n– Uses handwriting tools effectively: pencil, eraser, ruler\n– Writes short words in the joined script or cursive writing\n– Spaces words correctly in lines\n– Writes a sentence legibly and correctly in both the print script and the joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Weeks 6-7",
        text: "– Forms all lower and upper-case letters in joined script or cursive writing and begins to join various letters and to form words in the selected joined script or cursive writing\n– Uses handwriting tools effectively: pencil, eraser, ruler\n– Writes short words in the joined script or cursive writing\n– Spaces words correctly in lines\n– Writes a sentence legibly and correctly in both the print script and the joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-9",
        text: "– Forms all lower and upper-case letters in joined script or cursive writing and begins to join various letters and to form words in the selected joined script or cursive writing\n– Uses handwriting tools effectively: pencil, eraser, ruler\n– Writes short words in the joined script or cursive writing\n– Spaces words correctly in lines\n– Writes a sentence legibly and correctly in both the print script and the joined script or cursive writing",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Writes a sentence legibly and correctly in both the print script and the joined script or cursive writing",
        atpPage: 4,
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
    text: "1. English Home Language Grade 3\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given. Skills and knowledge are repeated across the weeks so that no learner will be disadvantaged if not attending school every day.\n3. Content is scaffolded across weeks\n4. For Grades 2 & 3 the first three weeks are set aside for catchup and consolidation of previous grade’s content. If a school does not find this necessary, they should follow CAPS as from term 1 content.\n5. There should be a strong integration between all the subjects.\n6. All Topics in Language are integrated, and Daily Activities are not time specific but are used throughout the day\n7. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared Reading / Shared Writing process, word and sentence level work is done (e.g\nphonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading and Writing focus time, the foundation is laid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall\nOUTSIDE of the Reading and Writing Focus time.\n The Core skills and knowledge from the different areas support this and are not stand alone\n8. Whenever group work is done, social distancing is to be adhered to.\n9. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nGuidelines for assessment: Baseline assessment:\n Should be done during weeks 2 and 3 of returning to school. Allow the learners to settle into their new classes before beginning any assessment.\n Baseline activities should not be a stand-alone but be integrated with the teaching and learning process.\n Should be done informally and mostly through observation and oral.\n The assessment activities will focus on previous grade content.\n The aim of the activities will be to determine the level of the learners to guide the teaching and learning process for the way forward.\n The teacher can combine the assessment of skills where possible.\n All skills are included irrespective if it was taught in 2020. Teachers can use their discretion should they not want to assess all skills.\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 1: SUBJECT: English HL Grade 3\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days (3 days) (4 days) (3 days)",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Core Concepts, Skills and Values\nReading\nShared\nGroup Guided\nIndependent",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nPre-requisite knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning\nSBA",
  },
  {
    term: 1,
    kind: "Pre-requisite knowledge",
    weeks: "1-10",
    atpPage: 4,
    text: "Grade 2 core concepts. knowledge, skills and values",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks Pictures\nPosters",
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
    text: "Reading series\nFlash cards\nDBE Workbooks\nPictures\nPosters",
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
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally, practically and written\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.\n– The assessment of oral activities should be integrated with Life Skills and Mathematics whenever possible\n– Assessment is a continuous planned process of gathering, recording, interpreting, using and reporting information about a child’s progress and achievement in developing knowledge, skills and attitudes\n– It is also important to note that each assessment task should not be seen as a single event or test, but must comply with the principles of continuous assessment at all times\nListening and speaking:\n– Participates in discussions, asking questions and showing sensitivity to the feelings of others\nPhonics:\n– Oral and Written: Make words with consonant blends (bl, br, cl, cr) (Reading focus time: Focused Phonic session)\n– Practical and Written: Sorts words into alphabetical order\nReading:\n– Oral: Group Guided Reading (GGR) Uses sight words, decoding skills (syllabication, contextual clues, oral reading fluency) to read texts independently (Reading focus time)\n– Written: Worksheet fiction or non-fiction text (Reading focus time)\n– Comprehension skills (Reading focus time)\n- Literal questions\n- Prediction\n- Reorganisation: reorder events in sequence\n- Inferences: What, Why, How\n- Evaluation\nWriting:\n– Contributes ideas and words for a class story (Shared Writing) (Reading focus time)\n– Writes two paragraphs (8 sentences) on a topic\nHandwriting:\n– Copies and writes words and short sentences in a joined script or cursive writing",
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
];
