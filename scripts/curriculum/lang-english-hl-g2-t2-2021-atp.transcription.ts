/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 2, Term 2
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_2_Term_2.pdf.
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
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 2, Term 2",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_2_Term_2.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G2-T2-01",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2",
    note: "Minimum Time: 45 mins per week (3 x 15 mins) Maximum Time: 1 hour per week (4 x 15 mins)",
    objectives: [
      {
        concept: "Week 1",
        text: "– Suggests solutions to a problem especially during Mathematics\n– Listens to a story with enjoyment and answers questions related to the story\n– Participates in discussions, asking and answering questions and suggesting ideas",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Listens without interrupting, showing respect for the speaker\n– Talks about personal experiences, for example, tells news without repetition\n– Suggests solutions to a problem especially during Mathematics\n– Listens to stories for a longer period with enjoyment\n– Expresses feelings about a story or poem\n– Participates in discussions and asks questions for clarity",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Takes turns to talk, showing sensitivity to others and giving positive feedback\n– Talks about personal experiences, for example, tells news without repetition\n– Suggests solutions to a problem especially during Mathematics\n– Listens to stories for a longer period with enjoyment\n– Identifies similarities and differences\n– Compares and classifies things explaining classification such as animals with 4 legs and those with 2 legs",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Listens without interrupting, showing respect for the speaker\n– Talks about personal experiences, for example, tells news without repetition\n– Understands and uses appropriate language of different subjects such as language specific to Mathematics\n– Suggests solutions to a problem especially during Mathematics\n– Listens to more complex instructions and responds appropriately\n– Answers closed and open-ended questions and gives reasons for answers\n– Participates in discussions and asks questions for clarity.\n– Makes up own rhymes using imaginative language",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Takes turns to talk, showing sensitivity to others and giving positive feedback\n– Talks about personal experiences, for example, tells news without repetition\n– Understands and uses appropriate language of different subjects such as language specific to Mathematics\n– Suggests solutions to a problem especially during Mathematics\n– Listens to stories and poems and identifies the main idea, details and sequence of events\n– Participates in discussions and asks questions for clarity\n– Answers closed and open-ended questions and gives reasons for answers",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "– Talks about personal experiences, for example, tells news without repetition\n– Makes up own rhymes using imaginative language\n– Responds to riddles and jokes\n– Participates in discussions and asks questions",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T2-02",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2",
    note: "Minimum time: 1 hour per week (4 x 15 mins); Maximum time: 1 hour 15 mins per week (5 x 15 mins)\nIntroduce 3 new vowel digraphs, silent ‘e’ and 3-letter consonant blends\nContinue word building and aural recognition activities\nEnsure the children understand the words they are sounding and can use them to form meaningful sentences",
    objectives: [
      {
        concept: "Week 1",
        text: "– Revision of first term phonics\n– Uses initial and final consonant blends to build up and break down words\n– Builds 3 and 4 letter words using the single letters and digraphs taught in term 1",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3",
        text: "– Recognises 3-letter consonant blends at the beginning of words. For example, str-ip, str-ap\n– Read words from phonics lessons in sentence and other texts\n– Builds 3,4 and 5 letter words using the consonant blends, vowel digraphs taught this term\n– Learn to spell 10 words a week taken from phonics lessons",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Recognises 3-letter consonant blends at the end of words. For example, ca-tch, fe-tch, i-tch\n– Read words from phonics lessons in sentence and other texts\n– Builds 3,4 and 5 letter words using the consonant blends, vowel digraphs taught this term\n– Learn to spell 10 words a week taken from phonics lessons",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Recognises at least three new vowel digraphs. For example ‘oa’ as in boat, ‘ea’ as in eat, short ‘oo’ as in book, ‘ai’ as in train\n– Read words from phonics lessons in sentence and other texts\n– Builds 3,4 and 5 letter words using the consonant blends, vowel digraphs taught this term\n– Learn to spell 10 words a week taken from phonics lessons",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Recognises at least three new vowel digraphs. For example ‘oa’ as in boat, ‘ea’ as in eat, short ‘oo’ as in book, ‘ai’ as in train\n– Recognises ‘silent e’/split digraph in words. For example, tape, time, note\n– Read words from phonics lessons in sentence and other texts\n– Builds 3,4 and 5 letter words using the consonant blends, vowel digraphs taught this term\n– Learn to spell 10 words a week taken from phonics lessons",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "– Recognises at least three new vowel digraphs. For example ‘oa’ as in boat, ‘ea’ as in eat, short ‘oo’ as in book, ‘ai’ as in train\n– Recognises ‘silent e’/split digraph in words. For example, tape, time, note\n– Read words from phonics lessons in sentence and other texts",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T2-03",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "2-3",
    note: "It is important to read Point 7 in the guidelines on first page.\nShared Reading: Minimum time: 1 hour per week (3 x 20 mins); Maximum time:1 hour 15 mins per week (5x 15mins)\nGroup Guided:2 hours 30 mins per week ( 2 x 15 minutes per day (2 groups daily))\nIndependent/Paired: 3x a week",
    objectives: [
      {
        concept: "Weeks 1-10 (Reading)",
        text: "– Shared reading: A teacher- modelled process with the whole class\n– Shared reading: Model the use of phonic decoding skills and other strategies that include context clues and structural analysis\n– Teach children to monitor themselves when reading, both in the area of word recognition and comprehension\n– Children can be taught to ask ‘Does it sound right?’ ‘Does it look right?’ and ‘Does it make sense?’. Model the process in Shared reading and apply it in Group Guided Reading with support.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Reads as a whole class with teacher big books or other enlarged text\n– Uses visual clues to predict what the story is about: the cover of the book, illustrations in the book\n– Focus on\n- phonics\n- comprehension at a range of levels",
        atpPage: 2,
      },
      {
        concept: "Weeks 2-3 (Shared)",
        text: "– Reads book as a whole class with teacher (shared reading) and discusses cause-effect relations\n– Reads well-known nursery rhymes, poems and songs as a whole class with teacher (shared reading) and discusses the different formats\n– Answers higher order questions based on the text read. “How is the lion’s behaviour different from that of the mouse?”",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5 (Shared)",
        text: "– Reads book as a whole class with teacher (shared reading) and discusses cause-effect relations\n– Identify key details in what was read such as main characters and setting\n– Answers higher order questions based on the text read. “How is the lion’s behaviour different from that of the mouse?”\n– Gives and opinion on what was read.",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7 (Shared)",
        text: "– Reads book as a whole class with teacher (shared reading) and discusses cause-effect relations\n– Identifies key details in what was read such as main characters and setting\n– Uses visual cues to identify the purpose of advertisements and the intended audience\n– Answers higher order questions based on the text read. “How is the lion’s behaviour different from that of the mouse?”",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads well-known nursery rhymes, poems and songs as a whole class with teacher (shared reading) and discusses the different formats\n– Identifies key details in what was read such as main characters and setting\n– Uses visual cues to identify the purpose of advertisements and the intended audience\n– Answers higher order questions based on the text read. “How is the lion’s behaviour different from that of the mouse?”\n– Gives and opinion on what was read.",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Shared)",
        text: "– Reads book as a whole class with teacher (shared reading) and discusses cause-effect relations\n– Answers higher order questions based on the text read. “How is the lion’s behaviour different from that of the mouse?”\n– Gives and opinion on what was read",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Group Guided)",
        text: "– Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n– Shows an understanding of punctuation (full stops, commas, question marks and exclamation marks) when reading aloud",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3 (Group Guided)",
        text: "– Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n– Uses sight words, phonics, contextual and structural analysis decoding skills when reading\n– Begins to monitor self when reading, both recognition and comprehension Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Group Guided)",
        text: "– Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n– Uses sight words, phonics, contextual and structural analysis decoding skills when reading\n– Begins to monitor self when reading, both recognition and comprehension\n– Reads with increasing fluency and expression\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Group Guided)",
        text: "– Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n– Uses sight words, phonics, contextual and structural analysis decoding skills when reading\n– Begins to monitor self when reading, both recognition and comprehension\n– Reads with increasing fluency and expression\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n– Uses sight words, phonics, contextual and structural analysis decoding skills when reading\n– Begins to monitor self when reading, both recognition and comprehension\n– Reads with increasing fluency and expression\n– Continues to build a sight vocabulary from the incidental reading programme, the graded reading series and high-frequency word lists",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "– Reads aloud from book at own level in a guided reading group with teacher, that is, whole group reads same story\n– Begins to monitor self when reading, both recognition and comprehension\n– Reads with increasing fluency and expression",
        atpPage: 3,
      },
      { concept: "Week 1 (Independent)", text: "– Reads aloud to a partner", atpPage: 3 },
      {
        concept: "Weeks 2-3 (Independent)",
        text: "– Reads aloud to a partner\n– Reads own and others writing",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Independent)",
        text: "– Reads independently texts such as comics and simple fiction books",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Independent)",
        text: "– Reads aloud to a partner\n– Reads independently texts such as comics and simple fiction books",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Independent)",
        text: "– Reads own and others writing\n– Reads independently texts such as comics and simple fiction books",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Independent)",
        text: "Reads independently texts such as comics and simple fiction books",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T2-04",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING (Shared, Group, Independent)",
    atpPages: "3",
    note: "Minimum Time: 1 hour per week (4 x 15 mins) Maximum Time: 1 hour per week (3 x 20mins)",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Uses the Shared Writing activities to model the use of correct punctuation and spelling\n– Provide a writing frame to assist children to write their stories",
        atpPage: 3,
      },
      {
        concept: "Week 1",
        text: "– Contributes ideas and words for a class story (Shared Writing)\n– Writes at least 3 sentences of own news using sounds learned, common sight words, capital letters and full stops",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3",
        text: "– Writes one paragraph (at least five sentences) on personal experiences or events such as daily news\n– Participates in a discussion to choose a topic to write about\n– Uses capital letters (at the beginning of a sentence and for proper names) and correct punctuation (full stops, question marks)\n– Begins to spell common words correctly\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills such as far, granny, home",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Writes one paragraph (at least five sentences) on personal experiences or events such as daily news\n– Participates in a discussion to choose a topic to write about\n– Writes an expressive text such as a thank you card or letter using a given format\n– Uses capital letters (at the beginning of a sentence and for proper names) and correct punctuation (full stops, question marks)\n– Begins to spell common words correctly\n– Uses present and past tenses correctly\n– Reads own writing to a partner\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills such as far, granny, home",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Writes one paragraph (at least five sentences) on personal experiences or events such as daily news\n– Participates in a discussion to choose a topic to write about\n– Uses the writing process (drafting, writing and editing)\n– Writes own story of at least one paragraph (at least five sentences) using a writing frame\n– Uses capital letters (at the beginning of a sentence and for proper names) and correct punctuation ( full stops question marks, )\n– Uses present and past tenses correctly\n– Begins to spell common words correctly\n– Reads own writing to a partner\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills such as far, granny, home",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Writes one paragraph (at least five sentences) on personal experiences or events such as daily news\n– Participates in a discussion to choose a topic to write about\n– Writes and illustrates sentences (4 - 6 sentences) on a topic to contribute to a book for the reading corner\n– Uses capital letters (at the beginning of a sentence and for proper names) and correct punctuation (full stops, question marks, )\n– Uses prepositions correctly\n– Begins to spell common words correctly\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills such as far, granny, home",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "– Writes one paragraph (at least five sentences) on personal experiences or events such as daily news\n– Participates in a discussion to choose a topic to write about\n– Reads own writing to a partner\n– Builds own word bank and personal dictionary using initial letter of word to develop dictionary skills such as far, granny, home",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G2-T2-05",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "3-4",
    note: "Minimum Time: 45 mins per week (3 x 15 mins) Maximum Time: 1 hour per week (4 x 15 mins)\nChildren use print script to copy and write longer and more varied pieces of writing neatly and correctly from a printed text",
    objectives: [
      {
        concept: "Week 1",
        text: "– Forms lower and upper case letters correctly: directionality, formation and spacing within lines\n– Copies and writes two or more sentences legibly and correctly",
        atpPage: 3,
      },
      {
        concept: "Weeks 2-3",
        text: "– Writes in print scripts all capitals and lower case letters confidently and accurately\n– Use appropriate spacing between words in a sentence\n– Aligns writing properly on 17mm ruled lines\n– Use handwriting tools effectively: pencil, eraser, ruler",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Writes in print scripts all capitals and lower case letters confidently and accurately\n– Use appropriate spacing between words in a sentence\n– Aligns writing properly on 17mm ruled lines\n– Copies and writes different formats of writing (short invitations such as birthday, messages, lists)\n– Use handwriting tools effectively: pencil, eraser, ruler",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Writes in print scripts all capitals and lower case letters confidently and accurately\n– Use appropriate spacing between words in a sentence\n– Aligns writing properly on 17mm ruled lines\n– Copies and writes one paragraph of between 3-4 lines from a printed text (a story, a poem, etc)\n– Use handwriting tools effectively: pencil, eraser, ruler",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Writes in print scripts all capitals and lower case letters confidently and accurately\n– Use appropriate spacing between words in a sentence\n– Aligns writing properly on 17mm ruled lines\n– Copies and writes one paragraph of between 3-4 lines from a printed text (a story, a poem, etc)\n– Use handwriting tools effectively: pencil, eraser, ruler",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "– Writes in print scripts all capitals and lower case letters confidently and accurately\n– Use appropriate spacing between words in a sentence\n– Use handwriting tools effectively: pencil, eraser, ruler",
        atpPage: 3,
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
    text: "English Home Language Grade 2 TERM 2\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given. Skills and knowledge are repeated across the weeks considering the timetabling options.\n3. Content is scaffolded across weeks\n4. The first week is set aside for catchup and consolidation of previous term’s content. If a school does not find this necessary, they should follow CAPS of the term.\n5. There should be a strong integration between all the subjects.\n6. All Topics in Language are integrated, and Daily Activities are not time specific but are used throughout the day\n7. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared\nReading / Shared Writing process, word and sentence level work is done (e.g phonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading\nand Writing focus time, the foundation is laid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall OUTSIDE of the Reading and Writing Focus time.\n The Core skills and knowledge from the different areas support this and are not stand alone\n8. It is important to read Section 2 as this contains information on methodology.\n9. The ATP must be mediated at school level to accommodate the school policies and programmes e.g The Phonics Programme being used will determine which sounds are taught and in which weeks these will be taught\n10. Whenever group work is done, social distancing is to be adhered to.\n11. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nGuidelines for assessment:\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 2: SUBJECT: English HL Grade 2\nTerm Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n49 days",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nReading\nShared",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Group Guided\nIndependent\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Pre-requisite knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning\nSBA An example of an Assessment Task",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "Term 1 core concepts, knowledge and values",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nFlash cards\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2-3",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nFlash cards\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4-5",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nFlash cards\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6-7",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nFlash cards\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8-9",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nFlash cards\nPictures\nPosters",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 4,
    text: "Reading series\nFlash cards\nDBE Workbooks\nFlash cards\nPictures\nPosters",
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
    kind: "SBA An example of an Assessment Task",
    weeks: "4-10",
    atpPage: 4,
    text: "Listening and speaking:\n– Listens to stories and poems and identifies main idea, details and sequence of story\nPhonics:\n– Oral and Practical: Recognises at least three new vowel digraphs. For example ‘oa’ as in boat, ‘ea’ as in eat, short ‘oo’ as in book, ‘ai’ as in train (Reading focus time: Focused Phonic session)\n– Written: Builds 3, 4 and 5 letter words using the consonant blends, vowel digraphs taught this term.\nReading:\n– Oral: Group Guided Reading (GGR)\n– Reads aloud from own book in a guided reading group with the teacher, that is, whole group reads the same story\n– Uses sight words, phonics, context clues and structural analysis decoding skills when reading unfamiliar words (Reading focus time)\n– Reads with increasing fluency and expression (Reading focus time)\n– Comprehension skills (Reading focus time)\n– Literal questions\n– Prediction\n– Reorganisation: reorder events in sequence\n– Inferences: What, Why, How\nWriting:\n– Participate in a discussion to choose a topic to write about (Shared Writing) (Reading focus time)\n– Writes an expressive text such as a thank you card or letter\n– Writes own story of at least one paragraph (at least five sentences) using a writing frame\nHandwriting:\n– Writes in print scripts all capitals and lower case letters confidently and accurately\n– Use appropriate spacing between words in a sentence",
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
