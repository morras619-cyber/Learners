/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English Home Language: Grade 1, Term 1
 * (English Home Language), from docs/sources/2021_ATP_English_HL_Grade_1_Term_1.pdf.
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
  documentName: "2021 Revised Annual Teaching Plan: English Home Language: Grade 1, Term 1",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_HL_Grade_1_Term_1.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English Home Language",
  subjectCode: "ENGHL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGHL-G1-T1-01",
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
        text: "– Identifies and describes similarities and differences\n– Matches things that go together, and compares things that are different\n– Sings songs and rhymes and performs actions on own with confidence\n– Recites poems and rhymes and adds actions to them with confidence\n– Talks about pictures in posters, theme charts, books\n– Listens to simple instructions (classroom routines) and responds appropriately\nReadiness assessment",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "– Listens to simple instructions (classroom routines) and responds\n– Listens without interrupting, showing respect for the speaker\n– Listens to stories and shows understanding by answering questions related to the story\n– Sequences pictures relating to a story\n– Classifies things according to own criteria\n– Listens to problems and offers solutions\nReadiness assessment",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "– Talks about personal experiences\n– Answers questions such as questions related to personal details\n– Sings songs and does actions\n– Listens to simple instructions (classroom routines) and responds\n– Picks out selected detail from an oral description\nReadiness assessment",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Listens without interrupting,\n– Talks about personal experiences\n– Sings songs and does actions\n– Listens to simple instructions (classroom routines) and responds\n– Listens to stories, rhymes, poems and songs with interest, and acts out part of the story, song or rhyme.\n– Describes objects in terms of colour size, shape, quantity using correct vocabulary",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Listens without interrupting,\n– Talks about personal experiences\n– Sings songs and does actions,\n– Describes objects in terms of colour size, shape, quantity using correct vocabulary\n– Talks about pictures in posters, theme charts, books\n– Sequences pictures of a story communicating through re-telling the sequence of ideas",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Listens without interrupting,\n– Talks about personal experiences\n– Sings songs and does actions\n– Describes objects in terms of colour size, shape, quantity using correct vocabulary\n– Participates in discussions, taking turns to speak and respecting others in the group",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Listens without interrupting,\n– Talks about personal experiences\n– Sings songs and does actions\n– Sequences pictures of a story communicating through re-telling the sequence of ideas",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G1-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "2-3",
    note: "(Minimum time 5 x 15 minutes per week; Maximum time 5 x 15 minutes per week)\nTeach 1 -2 new letters each week",
    objectives: [
      {
        concept: "Week 1",
        text: "– Segments oral sentences into individual words e.g. claps on each word in a sentence\n– Divides multisyllabic words into syllables e.g. crocodile: croc-o-dile\n– Recognises sounds at the beginning of some words\nReadiness assessment",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "– Identifies rhyming words in well know rhymes and songs\n– Recognises and names some letters of the alphabet such as letters in own name\n– Begins to recognise that words are made up of sounds such as the beginning letter/s of own name.\nReadiness assessment",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "– Distinguishes aurally between different initial sounds of words\n– Participates in whole class phonemic awareness oral activities\n– Identifies letter-sound relationships of some single letters\nReadiness assessment",
        atpPage: 2,
      },
      {
        concept: "Weeks 4-5",
        text: "– Participates in whole class phonemic awareness oral activities\n– Identifies letter-sound relationships of some single letters\n– Recognises and names some letters of the alphabet\n– Begins to build up short words using sounds learnt",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Participates in whole class phonemic awareness oral activities\n– Identifies letter-sound relationships of some single letters\n– Recognises and names some letters of the alphabet:\n– Begins to build up short words using sounds learnt",
        atpPage: 2,
      },
      {
        concept: "Weeks 8-9",
        text: "– Participates in whole class phonemic awareness oral activities\n– Identifies letter-sound relationships of some single letters\n– Recognises and names some letters of the alphabet: 2 vowels and at least 6 consonants\n– Begins to build up short words using sounds learnt\n– Begins to use blending to make words e.g. at, c-at, m-at",
        atpPage: 2,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Recognises and names some letters of the alphabet: 2 vowels and at least 6 consonants\n– Begins to build up short words using sounds learnt\n– Begins to use blending to make words e.g. at, c-at, m-at",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G1-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "3",
    note: "It is important to read point 8 in guidelines on first page.\nShared Reading: Minimum time: 3 x 15minutes per week; Maximum time: 5x 15 minutes per week\nGroup Guided: 2 x 15 minutes per day for 5 days (2 groups daily)\nIndependent/Paired: 2x a week",
    objectives: [
      {
        concept: "Week 1 (Reading)",
        text: "– Interprets pictures to construct ideas\n– Acts out a story, song, rhyme\n– Reads picture books\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Reading)",
        text: "– Begins to read high frequency words in the classroom (labels)\n– ‘Reads’ personal texts such as sentences written by the teacher\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Reading)",
        text: "– Distinguishes pictures from print\n– Identifies letter-sound relationships of some single letters\n– Recalls details and states main idea\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-10 (Reading)",
        text: "– Emergent reading skills are taught during Shared Reading and Group Guided reading\n◦ Holds the book the right way up and turns pages correctly\n◦ Uses pictures to predict what the story is about: reads picture books\n◦ Interprets pictures to make up own story, that is, „reads‟ the pictures\n◦ Collects and reads logos and other words from environmental print\n◦ Recognises own name and names of at least ten peers\n◦ Reads labels and captions in the classroom\n◦ Discusses book handling and care\n◦ Listens to and discusses stories and other texts read aloud\n◦ Develops basic concepts of print including:\n◦ Concept of book - cover, front, back, title\n◦ Concept of text - word, same words, letter, names of letters, one-to-one correspondence\n◦ Directionality: starts reading at front, ends at back; reads from left to right and top to bottom of a page, first, last, middle words or letters or position on a page\n◦ Punctuation: capital letter, lowercase letter, full stop, comma, question mark",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Focus is on concepts of print\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Uses cover of book and illustrations throughout the text to predict storyline\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Focus on text features\n– Focus on comprehension",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Focus on Language patterns\n– Focus on comprehension",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Focus on phonics and word identification strategies\n– Focus on comprehension",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Shared)",
        text: "– Reads big books or other enlarged text as a whole class with the teacher\n– Focus on comprehension",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Group Guided)",
        text: "– Holds book the right way up and turns pages correctly\n– Recognises own name\n– Discusses book handling and care\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Group Guided)",
        text: "– Begins to build a sight vocabulary\n– Begins to recognise that words are made up of sounds such as the beginning letter/s of own name.\n– Develops basic concepts of print\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Group Guided)",
        text: "– Directionality e.g. starts reading at front, reads from left to right and so on\n– Begins to build a sight vocabulary\n– Uses pictures to make up own story i.e. ‘reads’ the picture\n– Relates sounds to letters and words\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Begins to build a sight vocabulary",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Begins to build a sight vocabulary",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\n– Begins to build a sight vocabulary",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Group Guided)",
        text: "– Reads aloud from own book in a guided reading group with teacher, that is, the whole group reads the same story\nBegins to build a sight vocabulary",
        atpPage: 3,
      },
      { concept: "Week 1 (Independent)", text: "– Reads picture books", atpPage: 3 },
      {
        concept: "Week 2 (Independent)",
        text: "– Reads books independently for pleasure, turning pages correctly and showing respect for books",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Independent)",
        text: "– Reads books independently for pleasure, turning pages correctly and showing respect for books",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5 (Independent)",
        text: "– Reads books independently for pleasure, turning pages correctly and showing respect for books",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7 (Independent)",
        text: "– Reads books independently for pleasure, turning pages correctly and showing respect for books",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9 (Independent)",
        text: "– Reads books independently for pleasure, turning pages correctly and showing respect for books",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Independent)",
        text: "– Reads books independently for pleasure, turning pages correctly and showing respect for books",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G1-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "3-4",
    note: "3 x 15 minutes per week. Building on, and linking to, Shared Reading, discussions and personal experiences",
    objectives: [
      {
        concept: "Week 1",
        text: "– Draws pictures to convey a message about a personal experience\n– Groups pictures of rhyming words\n– Copies letters and numerals from the classroom environment when ‘writing’\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Week 2",
        text: "– Draws pictures to convey a message about a personal experience\n– Copies and writes own name\n– Copies short sentences written by the teacher\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Week 3",
        text: "– Draws pictures to convey a message about a personal experience\n– Copies and writes own name\n– Copies short sentences written by the teacher\nReadiness assessment",
        atpPage: 3,
      },
      {
        concept: "Weeks 4-5",
        text: "– Copies and writes own name, short words and sentences from labels, posters, chalkboard\n– Copies one sentence of news from the board correctly\n– Contributes ideas in Shared Writing for a class story recorded by the teacher to create new texts for reading",
        atpPage: 3,
      },
      {
        concept: "Weeks 6-7",
        text: "– Copies one sentence of news from the board correctly\n– Contributes ideas in Shared Writing for a class story recorded by the teacher to create new texts for reading\n– Draws a picture to convey a message\n– Writes a caption for the picture",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "– Copies one sentence of news from the board correctly\n– Contributes ideas in Shared Writing for a class story recorded by the teacher to create new texts for reading\n– Begins to express written recording with drawings, letters, numbers, words and simple sentences",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "REVISION\n– Copies one sentence of news from the board correctly\n– Contributes ideas in Shared Writing for a class story recorded by the teacher to create new texts for reading",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGHL-G1-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "HANDWRITING",
    atpPages: "4",
    note: "4 x 15 minutes per week",
    objectives: [
      {
        concept: "Week 1",
        text: "– Play finger rhymes with finger actions\n– Plays catch with beanbags and large balls\n– Traces simple outlines of pictures patterns and own name where the correct starting point and writing direction are indicated\nReadiness assessment",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "– Forms letters with own bodies in pairs or on their own\n– Forms letters using finger paint, paint brushes, wax crayons\n– Holds crayons correctly and indicating dominance\nReadiness assessment",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "– Draws with wax crayons\n– Develops directionality\n– Makes plasticine or playdough models of letters and objects\n– Traces over and copies own name\nReadiness assessment",
        atpPage: 4,
      },
      {
        concept: "Weeks 4-5",
        text: "– Practices holding and manipulating crayons and pencil\n– Develops hand-eye co-ordination through painting, paper-tearing, cutting and tracing activities\n– Draws patterns: zig-zags\n– Forms lower case letters correctly\nAlign the teaching of lower case letters to the phonics programme",
        atpPage: 4,
      },
      {
        concept: "Weeks 6-7",
        text: "– Develops hand-eye co-ordination through painting, paper-tearing, cutting and tracing activities\n– Draws patterns: vertical patterns\n– Traces over and copies own name\n– Forms lower case letters correctly",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-9",
        text: "– Develops hand-eye co-ordination through painting, paper-tearing, cutting and tracing activities\n– Draws patterns: horizontal patterns\n– Forms lower case letters correctly\n– Copies and writes own name, short words and sentences from labels, posters, chalkboard",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "– Develops hand-eye co-ordination through painting, paper-tearing, cutting and tracing activities\n– Draws patterns\n– Forms lower case letters correctly",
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
    text: "English Home Language Grade 1\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The curriculum was adjusted to address the core concepts and skills.\n2. All the skills are spread over the time given.\n3. Content is scaffolded across weeks\n4. The first 3 weeks in Grade 1 should be dedicated to a readiness programme to ensure that all learners are ready for the formal schooling.\n5. Some Grade R content has been included in the first 3 weeks in order to ensure that the necessary concepts have been developed\n6. There should be a strong integration between the subjects, specifically Language and Life Skills in the first 3 weeks in order to ensure that the perceptual skills are developed.\n7. Alll Topics in Language are integrated, and Daily Activites are not time specific but used throughout the day\n8. Reading needs to adhere to the following: Reading and Writing Focus time (CAPS). These reminders are included as there seem to be slightly different understandings of what is meant by the Reading and Writing Focus Time in CAPS.\n The Reading and Writing Focus time is a tightly integrated time (approximately one hour) in which Shared Reading and then Shared Writing take place in the first 15 minutes. Thereafter, but also linked to the skills learnt in the Shared Reading / Shared Writing process, word and sentence level work is done (e.g\nphonics). This takes about ten minutes. Thereafter, Group Guided Reading is done, with learners being grouped in reading ability groups. During the Reading and Writing focus time, the foundation is laid for the mastery of the skills needed for the paired reading, independent reading and independent writing that fall\nOUTSIDE of the Reading and Writing Focus time\n The Core skills and knowledge from the different areas support this and are not stand alone\n9. Whenever group work is done, social distancing is to be adhered to.\n10. Teachers to stay in communication with teachers of previous grades (if possible) so that no gaps are created in the transition between grades.\nGuidelines for assessment: Baseline assessment:\n Should be done during weeks 2 and 3 of returning to school. Allow the learners to settle into their new classes before beginning any assessment.\n Baseline activities should not be a stand-alone but be integrated with the teaching and learning process.\n Should be done informally and mostly through observation and oral.\n The assessment activities will focus on previous grade content.\n The aim of the activities will be to determine the level of the learners to guide the teaching and learning process for the way forward.\n The teacher can combine the assessment of skills where possible.\n All skills are included irrespective if it was taught in 2020. Teachers can use their discretion should they not want to assess all skills.\nSchool Based Assessment:\n Assessment takes place on a continuous basis in the Foundation Phase.\n Assessment can only take place on content taught.\n The Abridged Section 4 is to be used for all assessment.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "2021 Annual Teaching Plan – Term 1: SUBJECT: English HL Grade 1\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days (3 days) (4 days) (3 days)",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nReading\nShared\nGroup Guided\nIndependent\nCAPS Topic\nCore",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Concepts, Skills and Values\nCAPS Topic\nCore Concepts, Skills and Values\nPre-requisite knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning\nSBA",
  },
  {
    term: 1,
    kind: "Pre-requisite knowledge",
    weeks: "1-10",
    atpPage: 4,
    text: "Grade R core concepts, knowledge and values",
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
    text: "Reading series Flash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 4,
    text: "Reading series Flash cards\nDBE Workbooks Pictures\nPosters",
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
    text: "Reading series\nFlash cards\nDBE Workbooks Pictures\nPosters",
  },
  {
    term: 1,
    kind: "Assessment for learning",
    weeks: "1-3",
    atpPage: 4,
    text: "– Readiness assessment",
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
    text: "– Readiness assessment",
  },
  {
    term: 1,
    kind: "SBA",
    weeks: "4-10",
    atpPage: 4,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally, practically and written\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.\n– The assessment of oral activities should be integrated with Life Skills and Mathematics whenever possible\n– Assessment is a continuous planned process of gathering, recording, interpreting, using and reporting information about a child’s progress and achievement in developing knowledge, skills and attitudes\n– It is also important to note that each assessment task should not be seen as a single event or test, but must comply with the principles of continuous assessment at all times\nListening and speaking:\n– Retells the main parts of a familiar story that is told or read\nPhonics:\n– Oral and Written: Identifies the single letter sound relationships of some letters (vowels and consonants) (Reading focus time: Focussed Phonic session) Reading:\n– Oral: Group Guided Reading (GGR) Read aloud from own book during with teacher and on his/her own (word recognition, read for meaning) (Reading focus time)\n– Oral: Predicts the story by making use of the pictures; read picture books\n– Comprehension skills: Sequence 3 events in the right order (Reading focus time)\nWriting:\n– Draw pictures to convey a message e.g. a personal experience\n– Copy captions and sentences\n– Contributes ideas to a class story\nHandwriting:\n– Writes lower case letters correctly",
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
];
