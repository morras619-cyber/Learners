/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 3, Term 1
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_3.pdf
 * (one PDF for Terms 1-4; Term 1 is PDF pages 1-16).
 *
 * No newer plan for this subject and grade was on the DBE website when this was made, so the
 * 2021 revised plan is used. It is clearly labelled as such. It replaces the CAPS book (2011)
 * transcription used before the plan was found (open question 26, 11 December 2026).
 *
 * The plan is a week grid. Each 'CAPS Topic' band is one topic, titled as printed; each cell under
 * it is one objective, word for word, with its week(s) (and the row's name) as the concept.
 * Guidelines, resources, assessment and other notes are in WEEKLY_NOTES (spreadsheet only, not
 * imported). Pages are the PDF's page numbers. Everything here is DRAFT until a qualified teacher
 * has checked it against the PDF.
 *
 * Made by reading the PDF's ruled table lines with a script (rows and columns from the rules,
 * cells spanning several weeks kept together), checking pages against the page images, and
 * checking by script that every printed word is kept. This file is only used to build the review
 * spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 3",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Portals/0/Documents/Recovery%20plan%20page/2021%20ATPs/Foundation%20Phase/Grade%203%20FAL/English%20FAL.pdf?ver=2021-01-29-165645-573",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 3,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G3-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Theme",
    atpPages: "2",
    objectives: [
      { concept: "Weeks 1-6", text: "Consolidation programme and baseline assessment", atpPage: 2 },
      {
        concept: "Weeks 7-8",
        text: "What is friendship\nDBE workbook page 38\n( Suggested)",
        atpPage: 2,
      },
      { concept: "Week 9", text: "Determination ( Suggested)", atpPage: 2 },
      { concept: "Week 10", text: "Determination ( Suggested)", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2-5",
    note: "Done on Mondays Wednesdays and Fridays\n– Start with a greeting\n– Song\n– Open-ended question (Question with no wrong answer)\n– Vocabulary for the day, and the sight words",
    objectives: [
      {
        concept: "Week 1",
        text: "Greeting\nTeacher asks 3 – 4 learners individually. a. Teacher: Good Morning! How are you? b. Learner: I am fine thanks, how are you?",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "Greeting\nTeacher asks 3 – 4 learners individually. a. Teacher: Good morning, how do you feel today? b. Learner: Good morning, I feel happy / I feel sad.",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "Greeting\nTeacher asks 3 – 4 learners individually. a. Teacher: Hi, where do you live? b. Learner: Hi, I live in __.",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "Greeting\nTeacher asks 3 – 4 learners individually. a. Teacher: Hello, what is your name? b. Learner: Hello, my name is __. c. Teacher: Nice to meet you! d. Learner: Nice to meet you, too!",
        atpPage: 2,
      },
      { concept: "Week 5", text: "Greeting\nLet two children greet one another.", atpPage: 2 },
      {
        concept: "Week 6",
        text: "Greeting\n1. Ask 3 – 4 learners individually. a. Teacher: Good day, what is the weather like today? b. Learner: Good day, the weather today is__.\n2. Instruct learners to TURN AND TALK and practise their Greetings.",
        atpPage: 2,
      },
      { concept: "Week 7", text: "Greeting", atpPage: 2 },
      { concept: "Week 8", text: "Greeting", atpPage: 2 },
      {
        concept: "Week 9",
        text: "Greeting\nAsk different learners: “How old are you?” Let the learner respond: “I am …. years old.”.",
        atpPage: 2,
      },
      { concept: "Week 10", text: "Greeting", atpPage: 2 },
      {
        concept: "Weeks 1-2 (Song/ Rhyme)",
        text: "Names, names are not the same\nClap your hands and say your name! (learners clap the SYLLABLES in their names, like: Si-phi-we)",
        atpPage: 3,
      },
      {
        concept: "Weeks 3-4 (Song/ Rhyme)",
        text: "Teach an ATTENTION GETTER, e.g.:\n1-2-3 EYES ON ME.\n1-2 EYES ON YOU!\n2. Instruct learners to talk to their neighbours.\n3. When they hear “1-2-3 EYES ON ME” they must STOP TALKING.\n4. They must say “1-2 EYES ON YOU.”\n5. They must sit quietly in their seat with their eyes on the teacher.",
        atpPage: 3,
      },
      {
        concept: "Weeks 5-6 (Song/ Rhyme)",
        text: "Teach a NEW ATTENTION GETTER, e.g.:\nIf you can hear me clap once.\n(clap)\n2. Instruct learners to talk to their neighbours.\n3. When they hear “IF YOU CAN HEAR ME CLAP ONCE” they must stop talking.\n4. They must clap once.\n5. Do this with different numbers until you have the attention of all the learners.\n6. They must sit quietly in their seat with their eyes on the teacher.",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Song/ Rhyme)",
        text: "Lyrics | Actions\nFive good friends went out to play, | Hold up five fingers\nOn a bright and sunny day, | Hold your hands up like a sunshine\nOne good friend said, ‘I can't stay!’ | Wave goodbye\nSo there were four friends left to play. | Put one finger down, wiggle the four remaining fingers\nRepeat with four, three, two\nLyrics | Actions\nOne lonely friend went out to play, | Hold up one finger\nOn a bright and sunny day, | Hold your hands up like a sunshine\nOne lonely friend said, ‘I can't stay!’ | Wave good-bye\nThen there were no friends left to play. | Put one finger down",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Song/ Rhyme)",
        text: "Lyrics | Actions\nIf you’re friendly and you know it clap your hands, (clap twice) | Clap your hands twice\nIf you’re friendly and you know it clap your hands, (clap twice) | Clap your hands twice\nIf you’re friendly and you know it and you really want to show it, | Shake hands with a friend\nIf you’re friendly and you know it clap your hands! (clap twice) | Clap your hands twice\nRepeat with outgoing, shy",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Song/ Rhyme)",
        text: "Lyrics | Actions\nZodwa ran, she didn’t play | Pretend to run in place\nShe practised both night and day | Pretend to sleep and then make your arms into a sunshine\nShe ran at a lighting pace | Run your fingers as fast as you can\nShe was determined to win her race! | Cheer like you have just won",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Song/ Rhyme)",
        text: "Lyrics | Actions\nDetermination wins the race, | Hold your arms up in victory\nBut if I’m last there’s no disgrace! | shake your hands to indicate ‘no’\n‘Cause if I’m last then I can say, | Hold your hand to your mouth\n‘At least I’ve tried my best today!’ | Jump up into the air",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Question of the day)",
        text: "Divide your class into 6 groups (mixed ability). They must know in which group they are (e.g. colours, animals, flowers etc.) for the QUESTION OF THE DAY. On Mondays, Wednesdays and Fridays you will write a question (related to your theme) and with no wrong answers on the board. The learners must know in which group they are. Call a group to stand, sit, etc.",
        atpPage: 4,
      },
      {
        concept: "Week 2 (Question of the day)",
        text: "Remind learners of their QUESTION of the DAY groups. a. Play a game with the learners by calling different groups to do different tasks, e.g.:\n– Red group: stand up\n– Orange group: clap three times.\n– Green group: spin around.",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Question of the day)",
        text: "1. Have the following question and graph drawn on the chalkboard: What is your favourite colour?\norange | red | purple\n2. Use MODELLING to show learners how to answer the question.\nAdhere to social distancing, if necessary, and ask a group to stand and learners answer from their desk. Should social distancing no longer be required, the learners can be called to the board. The aim is for learners to talk. After a learner answered for example “My favourite colour is green” ask the class: “What is her/his favourite colour?”",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Question of the day)",
        text: "1. Have the following question and graph drawn on the chalkboard: What is your favourite fruit?\napple | orange | peach\n2. Use MODELLING to show learners how to answer the question.\nAdhere to social distancing, if necessary, and ask a group to stand and learners answer from their desk. Should social distancing no longer be required, the learners can be called to the board. The aim is for learners to talk. After a learner answered for example “My favourite fruit is apples” ask the class: “What is her/his favourite fruit?”",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Question of the day)",
        text: "1. Have the following question and graph drawn on the chalkboard: What is your favourite animal?\ncat | dog | bird\n1. Use MODELLING to show learners how to answer the question. Adhere to social distancing, if necessary, and ask a group to stand and learners answer from their desk. Should social distancing no longer be required, the learners can be called to the board. The aim is for learners to talk. After a learner answered for example “My favourite animal is a dog” ask the class: “What is her/his favourite animal?”",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Question of the day)",
        text: "Practice the question of the day by having a question like “What do you like most, Meat, vegetables or fruit?”",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Question of the day)",
        text: "Put a question on the board related to your theme with no wrong answer. The aim is for learners to speak the language. Ask them the question, they respond and thereafter you ask the class to repeat",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Question of the day)",
        text: "Put a question on the board related to your theme with no wrong answer. The aim is for learners to speak the language.",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Question of the day)",
        text: "Put a question on the board related to the theme and let a group answer. There are no wrong or right answers. For example, what do you like most to eat on your birthday; cake or ice-cream.",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Question of the day)",
        text: "Put a question on the board related to the theme and let a group answer. There are no wrong or right answers.",
        atpPage: 4,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "Teach learners the word: same. a. Hand out learner books. b. Draw a SIMPLE shape on the board. c. Explain that learners must draw the SAME thing in their own book. d. Repeat 4-5 times",
        atpPage: 5,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "Teach learners the word: different. a. Hold up 1-5 fingers. b. Explain that learners must hold up a DIFFERENT number of fingers. c. Repeat 4-5 times",
        atpPage: 5,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "Same or different. a. Collect some objects, like: 2 DBE workbooks, a pencil, 2 pieces of chalk, an eraser. b. Show learners any two of the objects. c. Explain that if the objects are the SAME, learners should give THUMBS UP. d. If the objects are not the same, they should give THUMBS DOWN",
        atpPage: 5,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "Teach learners the word: more. a. Draw a line down the middle of the chalkboard. b. Draw FOUR CIRCLES on one side. c. Draw TWO CIRCLE on the other side. d. Ask learners which side has MORE. e. REPEAT with different numbers of circles.",
        atpPage: 5,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "Teach learners the word: fewer. a. Instruct THREE learners to come stand on one side of you. b. Instruct ONE learner to come stand on the other side of you. c. Ask learners: Which group of learners has FEWER learners in it? d. REPEAT with different numbers of learners.",
        atpPage: 5,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "friendship, trustworthy, honest, kind, best friend, secret, promise, whisper, tease, defend, unkind, threaten",
        atpPage: 5,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "friendly, shy, outgoing, meet, thoughtful, generous, patient, trait, positive, negative, forgive, adventurous",
        atpPage: 5,
      },
      {
        concept: "Week 9 (Suggested)",
        text: "determination, determined, important, talent, prize, race, ribbon, trophy, barrier, free, owner, bare",
        atpPage: 5,
      },
      {
        concept: "Week 10 (Suggested)",
        text: "ahead, behind, thankful, donate, attitude, decision, decide, goal, ignore, complain, fix, energy",
        atpPage: 5,
      },
      { concept: "Week 7 (Sight words)", text: "let’s, went, whale, what, bully", atpPage: 5 },
      { concept: "Week 8 (Sight words)", text: "every, made, from, then, night", atpPage: 5 },
      { concept: "Week 9 (Sight words)", text: "happy, will, small, because, going", atpPage: 5 },
      { concept: "Week 10 (Sight words)", text: "children, look, who, lots, came", atpPage: 5 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – GROUP GUIDED READING",
    atpPages: "6",
    note: "Mondays, Tuesdays, Wednesdays, Thursdays , Fridays",
    objectives: [
      {
        concept: "Week 1",
        text: "Baseline assessment:\n– Oral reading fluency to determine reading groups.\n– Read the story in the baseline assessment and answer the questions.",
        atpPage: 6,
      },
      {
        concept: "Weeks 2-4",
        text: "Call learners individually to you to determine their reading group. Try to divide your class into 5 groups. Have 3 texts ready (One average, one easier, one more difficult. – DBE workbooks can be used or the EGRA tool).\nGroup 1: This learner knows no or very few words. The learner does not seem to recognise letter-sound relationships\nGroup 2: This learner knows just a few common words. He/she does not seem to recognise letter-sound relationships. This learner need a lot of help to read previously unseen words.\nGroup 3: This learner knows some common words. This learner needs help to decode previously unseen words.\nGroup 4: This learner knows many common words and can decode most words. This learner occasionally needs help to decode words.\nGroup 5: This learner knows many common words and can decode previously unseen words. He/she reads with fluency and expression. This is one of the best readers in the class.",
        atpPage: 6,
      },
      {
        concept: "Weeks 5-6",
        text: "1. Teach routines for Group Guided Reading. a. Appoint monitors to keep learners quiet. b. Appoint reading book monitors. c. Explain the toilet pass.\n2. Teach learners how to use worksheets when you are busy with a group of learners/learner.",
        atpPage: 6,
      },
      {
        concept: "Weeks 7-10",
        text: "Listen to one group on a day while the rest of the class can do other activities like worksheets or work in the DBE workbook.\nSelect text appropriate for the group.\nFirst revise the sight words of the week.\nAsk individual learners to read to you. Adhere to social distancing if necessary and call learners one by one to come and read to you. Only let them read sitting in a small group if no social distancing is required anymore.",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – SHARED READING",
    atpPages: "6",
    note: "Tuesdays and Thursday",
    objectives: [
      {
        concept: "Weeks 1-6",
        text: "Baseline assessment: Answer simple questions about the story.\nComprehension activities",
        atpPage: 6,
      },
      { concept: "Week 7", text: "Tuesday 1 Pre Read Thursday – First Read", atpPage: 6 },
      { concept: "Week 8", text: "Tuesday –\nSecond Read\nThursday- Post Read", atpPage: 6 },
      { concept: "Week 9", text: "Tuesday: Pre Read Thursday: First Read", atpPage: 6 },
      { concept: "Week 10", text: "Tuesday – Second Read\nThursday- Post Read", atpPage: 6 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "7",
    note: "Mondays, Wednesdays , Fridays",
    objectives: [
      {
        concept: "Week 1",
        text: "Baseline Assessment done on phonics done in Grade 2: vowel digraphs; consonant blends; short vowels. Identify letter-sound relationships of all single sounds.",
        atpPage: 7,
      },
      {
        concept: "Week 2",
        text: "Revision:\nVowel digraphs: oo/ee\nMonday: Introduce the sound and words Wednesday: Segmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
      {
        concept: "Week 3",
        text: "Revision: Consonant digraphs br/dr\nMonday: Introduce the sound and words Wednesday: Segmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
      {
        concept: "Week 4",
        text: "Consonant digraph: fl / sl\nMonday: Introduce the sound and words Wednesday: Segmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
      {
        concept: "Week 5",
        text: "Consonant digraphs: cl/pl\nMonday: Introduce the sound and words Wednesday: Segmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
      {
        concept: "Week 6",
        text: "Consonant digraph: gr/tr\nMonday: Introduce the sound and words Wednesday: Segmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Consonant digraphs at the end of words: sh\nMonday: Introduce the sound and words Wednesday: Segmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Consonant digraphs at the end of words: ch\nMonday: Introduce the sound Wednesday: Segmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "Consonant digraphs at the end of words: th\nMonday: Introduce the sound\nWednesday:\nSegmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
      {
        concept: "Week 10",
        text: "Consonant digraphs: wh\nMonday: Introduce the sound\nWednesday:\nSegmenting and blending\nFriday: Word building",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-06",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "7-8",
    note: "Tuesdays and Thursdays",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Baseline assessment:\n– Language structures informally taught:\n– Creative Writing:\n◦ Puts jumbled sentences into the correct order.\n◦ Writes a paragraph of at least 3 sentences.\n◦ Organises information in a simple graphic form.\n◦ Uses some nouns and pronouns when writing.\n◦ Uses simple present, present progressive and past tenses when writing.\n◦ Punctuation.",
        atpPage: 7,
      },
      {
        concept: "Week 3",
        text: "1. Explain that learners will draw themselves and write two sentences about themselves.\n2. Use MODELLING to draw yourself on the chalkboard.",
        atpPage: 7,
      },
      {
        concept: "Week 4",
        text: "1. Explain that learners will draw their feelings on the first day of school.\n2. Learners will write two sentences about their feelings on the first day of school.\n3. Use MODELLING to draw yourself on the chalkboard. 4. Use MODELLING to add two sentences to your drawing.",
        atpPage: 7,
      },
      {
        concept: "Week 5",
        text: "1. Explain that learners will draw their favourite animal.\n2. Then, learners will write two sentences about their favourite animal.\n3. Use MODELLING to draw your favourite animal on the chalkboard.\n4. Use MODELLING to add two sentences sentence to your drawing.",
        atpPage: 7,
      },
      {
        concept: "Week 6",
        text: "1. Explain that learners will draw their home. 2. Then, learners will write two sentences about their home.\n3. Use MODELLING to draw your home on the chalkboard.\n4. Use MODELLING to add two sentences to your drawing.",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Topic: Write a paragraph about being a good friend\nTuesday\nBeing a good friend means…\nI am a good friend because…\nI am also a good friend because…\nThursday\nI like when my friends…\nI also like when my friends…\nBeing a good friend is important because…",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Tuesday:\nLearners edit their paragraph of the previous week. Write a checklist on the board, e.g.:\nI used capital letters.\nI used punctuation (.!?)\nI read my sentences out loud.\nI checked my possessive nouns\nThursday\nLearners rewrite their paragraph, add pictures and get it ready to be “published”",
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "TUESDAY: Write a list about what you are determined to do. Things I am determined to do:\n1. I am determined to…\n2. I am determined to…\n3. I am determined to…\nThursday: Write a short paragraph about one of the things on your list of Tuesday",
        atpPage: 7,
      },
      {
        concept: "Week 10",
        text: "Topic: Write a paragraph about a goal you feel determined to achieve.\nTues | Thurs\nMy goal is to… I will… I will also… | I feel determined to achieve this goal because … It is important to me because … I think I will feel… when my goal is achieved.",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T1-07",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LANGUAGE USAGE",
    atpPages: "8-9",
    note: "FRIDAYS",
    objectives: [
      {
        concept: "Week 7",
        text: "1. Explain that learners will learn about possessive nouns.\n2. Explain that we use possessive nouns to show that an item belongs to someone.\n3. Explain that we add apostrophe and s to the end of a noun to make a possessive noun.",
        atpPage: 8,
      },
      {
        concept: "Week 8",
        text: "Pronouns\nSubject-verb agreement\nI;• you;• he;• she;• we;• they\nI talk, you talk, he talks, she talks, we talk, they talk\nDo the same with more verbs",
        atpPage: 8,
      },
      {
        concept: "Week 9",
        text: "Plurals\nWords by adding –s ( cats, dogs, girls, brothers,\nWords changing the y into –ies ( cities, puppies, kitties, nappies)",
        atpPage: 8,
      },
      {
        concept: "Week 10",
        text: "Present and Future Tense\nFirst explain the verb (action word) Write a few verbs on the board (talk, walk, sing, play, write, jump)\nThen explain if we put will in front of these words it means something that still need to take place (will talk, will walk, will sing, will play, will write, will jump) etc.",
        atpPage: 8,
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nFIRST ADDITIONAL LANGUAGE GRADE 3\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The CAPS document for terms 1-4 (2020) has been combined into one document.\n2. The curriculum was adjusted to address the core concepts and skills.\n3. The first few weeks must be used to teach sounds / concepts that were not addressed in the previous year. This may be applicable for term 4 sounds that were not taught like fl-, sl-; cl-; pl- ;br-; dr-; gr-; tr; oo; ee\n6. Learners will be at different levels. All schools will not be the same. If a school does not find this necessary, they should follow CAPS as from term 1 content.\n7. The topics/themes and vocabulary for FAL are only suggestions and not compulsory. Teachers should use themes, applicable to the school context. Choose your vocabulary according to your theme.\n9. Whenever group work is done, social distancing is to be adhered to.\nGuidelines for assessment: Baseline assessment:\nShould be done during the first 10 days of returning to school.\nBaseline activities should not be a stand-alone but be integrating with the teaching and learning process.\nShould be done informally and mostly through observation.\nThe assessment activities will focus on previous grade content.\nThe aim of the activities will be to determine the level of the learners to guide the teaching and learning process for the way forward.\nSchool Based Assessment:\nAssessment takes place on a continuous basis in the Foundation Phase.\nA bigger focus should be on formative assessment.\nBe guided by the SBA guidelines. (Rubrics and checklists are found in this guide.)\nRubrics are only suggestions.\nAssessment can only take place on content taught. Assessment items to be adjusted accordingly.\n1",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\n2021 Annual Teaching Plan – Term 1: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 3\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n2",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Theme\nCAPS Topic\nCore Concepts, Skills and Values:",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n3",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Song/ Rhyme",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\n4",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Question of the day",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\n5",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Suggested Vocabulary The vocabulary will depend on the chosen theme. (Teach 4 words a day from week 3 onwards)\nSight words\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 1,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 5,
    text: "– Continues to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Follows and gives instructions.\n– Understands and responds to simple questions.\n– Participates in a short conversation on a familiar topic.\n– Memorises and performs simple poems, action rhymes and songs.\n– Plays language games.\n– Reads aloud from own book in a guided reading group with the teacher. The whole group reads the same story or non-fiction text with the teacher.\n– Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words).\n– Reads with increasing fluency and expression.\n– Shows an understanding of punctuation when reading aloud.\n– Continues to build a sight vocabulary from the guided, shared and independent reading.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n6",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\n7",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Curriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 1,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 7,
    text: "– Listens to short stories, personal recounts, non-fiction texts told or read from a Big Book or illustrated poster for enjoyment.\n– Answers literal comprehension questions.\n– Predicts what will happen next in a story or personal recount.\n– Expresses feelings about the story. Describes how the story made him/her feel.\n– Retells the story.\n– Reads own and other’s writing.\n– Reads familiar poems and rhymes.\n– Identifies letter-sound relationships of all single letters.\n– Builds and sounds out short (3-4-letter) words using sounds learnt.\n– Recognises vowel diagraphs.\n– Recognises consonant digraphs and blends.\n– Uses handwriting skills taught in Home Language.\n– Writes increasingly complex lists with headings.\n– Writes a paragraph of 4-6 sentences on a familiar topic.\n– Uses the writing process (drafting, writing, editing and publishing).\n– Uses punctuation already taught in Home Language.\n– Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge.\n– Builds own word bank and personal dictionary.\n– Uses children’s dictionaries.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\n8",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "Curriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts , Skills and Values",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 9,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\n9",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 9,
    text: "Curriculum Coverage Tracking Date completed\nExtension activities\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)\nAssessment of learning SBA (Formal Assessment)",
  },
  {
    term: 1,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 9,
    text: "– Understands and uses the simple present tense.\n– Understands and uses the future tense.\n– Understands and uses ‘There is/are’ (Subject-verb agreement).\n– Understands and uses the possessive form of nouns.\n– Revises some of the grammar covered informally in Grades R to 2: plurals",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 9,
    text: "DBE workbook pages 2.3.4\nDraw and write about you and your friends",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 9,
    text: "DBE workbook pages 6,7,8\nDraw and write about the gift you give to your friend on his/her birthday.",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 9,
    text: "DBE workbook pages 10,11 and 12\nDraw something you really want to win",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 9,
    text: "DBE workbook page 16 and 17 Draw and write about a time you won something",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "7-10",
    atpPage: 9,
    text: "Knowledge of the theme can be a positive attribute. Use questioning to determine pre-knowledge.",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 9,
    text: "Baseline assessment activities",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2-6",
    atpPage: 9,
    text: "Consolidation activities",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "7-10",
    atpPage: 9,
    text: "Big books,\nFlash cards\nPictures\nPosters\nReaders\nWork sheets for learners to use while a group is busy with group guided reading\nRealia",
  },
  {
    term: 1,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 9,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and on going",
  },
  {
    term: 1,
    kind: "Assessment of learning SBA (Formal Assessment)",
    weeks: "1-10",
    atpPage: 9,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– Rubrics, checklists and writing activities can be used.\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "IMPLEMENT IN WEEKS:\nKEY: FROM OBSERVATIONS\nLearner performance\n exceed\n▲ satisfied\n● partially satisfied\nX has not satisfied\n1-3\nAct 1.2\n1-3\nAct\n2.1\n1-4\nAct 2.2\n1-6\nAct 3.1\n1-6\nAct 4.1\n1-6\nAct\n4.2\n1-6\nAct 4.3\n1-6\nAct\n4.4\n1-6\nAct\n4.5\nWrites a paragraph of at least 3 sentences\nand copies it.\nOrganises information in a simple graphic\nform.\nUses punctuation already taught in Home\nLanguage.\nUses some nouns and pronouns when\nwriting.\nREADING\nUses simple present, present progressive\nand past tenses when writing.\n1-6\nAct 3.2\nPuts jumbled sentences in the right order\nand copies it.\n1-6\nAct\n3.1\nAnswers questions about the story\nPHONICS\nShows understanding of punctuation when\nreading aloud.\n1-6\nAct 3.1\nReads with increasing fluency and\nexpression.\n1-4\nAct 2.3\nUses the reading strategies taught in Home\nLanguage to make sense and monitor self\nwhen reading.\nContinues to build a sight vocabulary.\nDistinguishes between long and short vowel\nsounds.\nLISTENING & SPEAKING\nBuilds up and breaks down words beginning\nwith common consonant blends.\nRecognises vowel digraphs.\n1-3\nAct\n1.1\nIdentifies and object from a simple oral\ndescription. Learners must match the\ndescription with the correct picture.\n1-3\nAct 1.1\nListens to and gives a simple recount.\nSKILL\nContinues to develop an oral (listening and\nspeaking) vocabulary using themes selected.\nFIRST ADDITIONAL LANGUAGE\nGRADE 3 TERM 1\nASSESSMENT\nBASELINE ASSESSMENT 2021\nBaseline is meant for you to see where your learners are and what you have to concentrate on in the rest of the term\nFIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nWRITING\nCOMMENTS (When and where appropriate)\n1-6\nAct 4.6\nLearners Names\n10",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nPROGRAMME OF ASSESSMENT\nComponent What skills will be assessed Form of Assessment Score Date to be Date completed\nassessment tool (Suggestion) completed\nListening  Demonstrates understanding of vocabulary by pointing to objects in the classroom or in a picture in response to questions Observation/ Rubric 7 By week 9\nand from the teacher. practical and Oral\n7\nSpeaking  Responds to simple questions after listening to a nonfiction text.\nBaseline assessment Checklist n/a\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. By week 9 you should be able to complete the checklist and score each\nlearner on 2 skills according to the rubric. On SASAMS we enter 1 score for listening and speaking\nPhonics Consonant digraphs Observation/ Rubric 8 By week 9\npractical & Oral\nOral Baseline Assessment Checklist n/a\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Oral Phonic skills will be observed and assessed during daily lessons\nactivities. By week 9 you should be able to score each learner accordingly using the attached checklist and rubric. On SASAMS we enter 1 score for Phonics\nReading  Answers simple oral questions about a story Observation & Rubric / 5 By week 9\nOral  Baseline assessment Oral Checklist\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Learners will be observed and assessed on these reading skills during\nyour daily class activities and by week 9 you should be able to score each child according the rubric. On SASAMS we enter 1 score for listening and speaking\nWriting  Writes a paragraph of 4-6 sentences. Written Classwork book 12 By week 9\n Baseline Assessment (depending\non rubric\nused)\nTeacher notes: Writing skills should be observed during shared reading lessons and by Week 9 you should be able to complete the checklist based on your observations. There is no formal writing activity and n recording on SASAMS.\nTOTAL SCORE: Scores will be captured on SASAMS. The score will be converted to indicate level 1-7\n11",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 12,
    text: "DATE\nSCORE\n7\n7\n14\n8\nWrites a paragraph of 4-6\nsentences.\nAnswers simple oral questions\nabout a story\nWEEK\nConsonant diagraphs\nSKILL\nTOTAL\nResponds to simple questions\nafter listening to a nonfiction\ntext.\nRATING /\nUSE RUBRICS THAT FOLLOW\nDemonstrates understanding of\nvocabulary by pointing to\nobjects in the classroom or\npicture in response to\nquestions from the teacher.\nFIRST ADDITIONAL LANGUAGE\nGRADE 3 TERM 1\nASSESSMENT OF LEARNING: SBA ASSESSMENT\nFIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nLISTENING & SPEAKING\nPHONICS\nREADING\nWRITING\n7-8\n7-8\n7-8\n7-8\n5\nCOMMENTS (When and where appropriate)\n12\n12",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 13,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nSOME EXAMPLES OF RUBRICS TO USE:\nLISTENING & SPEAKING RUBRIC\nOBJECTIVE 1. Demonstrates understanding of vocabulary by pointing to objects in the classroom or picture in response to questions from the teacher\n2. Learners respond to a simple question after listening to a non-fiction text\nIMPLEMENTATION 1. Week 7 or 8 when the learners are settled and writing\n2. Week 7 or 8 Oral: Daily question\nACTIVITY 1 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nSettle the class to complete a written activity. The learner can correctly point to one of The learner can correctly point to both of The learner can correctly point to both of The learner can correctly point to both of\nThen, call individual learners to your desk. Use a picture from the the items named by the teacher. The the items named by the teacher. The the items named by the teacher. The the items named by the teacher. The\nbig book story for the week, or from the DBE Workbook. First, ask learner cannot name either of the items learner cannot name either of the items learner correctly names one of the items learner correctly names both of the\nthe learner to point to 2 items that you name. Next, ask the learner that the teacher points to. that the teacher points to. that the teacher points to. items that the teacher points to.\nto name 2 items that you point to.\nACTIVITY 2 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nRead a nonfiction text and ask learners questions about it. Life The learner cannot answer the question The learner answers the question with The learner answers the question The learner answers the question\nSkills topics will assist . without total support from the teacher. some support from the teacher. independently, but is hesitant or very independently, clearly and confidently.\nquiet.\nCALCULATION\n Add each learner’s totals out of 7 for the two activities, to get a total out of 14.\n Divide by 2 to get a rating from 1-7 to record on the report.\n13",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 14,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nPHONICS\nOBJECTIVE Recognises and makes words with consonant digraphs\nIMPLEMENTATION Complete this task in week 8-9\nDo this during a phonics lesson\nACTIVITY  The learners do this in their exercise books\n Let them number from 1-10\n They must listen carefully and write each answer next to the correct number.\n1. Write the first sound in shirt\n2. Write the first sound in chip\n3. Write the first sound in when\n4. Write the last sound in with\n5. Write the last sound in rich\n6. Putt the sounds together and write the word sh-o-p\n7. Put the sounds together and write the word th-i-n\n8. Put the sounds together and write the word w-a-sh\n9.. Put the sounds together and write the work ch-o-p\n10. Put the sounds together and write the word f-i-sh.\nRUBRIC 1. 2 3 4\nSegments words that include consonant The learner shows limited understanding of The learner shows an understanding of The learner shows some understanding of The learner shows good understanding of\ndiagraphs beginning and ending sounds. beginning sounds but struggles with the beginning and ending sounds. beginning and ending sounds\nending sounds\nBlends words that include consonant The learner shows limited understanding of The learner attempts to blend sounds to The learner shows some understanding of The learner is able to blend sounds including\ndiagraphs blending consonant diagraphs make words. Makes some guesses using blending sounds including consonant consonant diagraphs together to make words.\none or two of the consonant diagraphs diagraphs to make words.\n14",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 15,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nREADING\nOBJECTIVE Reading text with teacher and engages in a discussion\nIMPLEMENTATION Do this from week 7 onwards\nACTIVITY Do this during GGR, settle the class with a worksheet to do\nCall a group to the carpet and tell the learners that you are going to talk about a Big Book Story from the previous week.\nRemind them of the story and show them the pictures once again.\nAsk questions like:\n1. What is the title of the story?\n2. Why do you think it has this title? What is it about?\n3. Who are the characters in the story?\n4. Which character do you like? Why?\n5. Which character don’t you like? Why?\n6. What is the problem in the story?\n7. What did you learn from this story?\nAs learners answer, listen carefully to them and ensure they all get a chance to answer.\nRUBRIC 1. 2 3 4 5\nThe learner does not show The learner attempts to talk The learner can engage with some The learner can engage with The learner can engage with all of the questions\nunderstanding of the story. The about the story. The learner of the questions about the story. The most of the questions about about the story. The learner uses relevant\nlearner needs support from the struggles to use relevant learner uses some of the relevant the story. The learner uses vocabulary and sentence structures fluently and\nteacher to say anything about the vocabulary and sentence vocabulary and sentence structures. relevant vocabulary and confidently.\nstory. structures. sentence structures.\nWRITING RUBRIC\nOBJECTIVE The learner uses a story frame to complete a paragraph of 4-6 related sentences\nImplementation This can be done from week 7 -9\nActivity Conduct the writing lesson as usual\nCollect the learners books at the end of the week\nRUBRIC 1 2 3 4\nCONTENT The learner’s response is totally not relevant to the topic. The learner’s response is relevant to the topic. The The learner’s response is interesting and The learner’s response is interesting and\nThe learner repeats the same sentence structures over learner includes a few details. The learner mostly uses relevant to the topic. The learner includes exceeds expectations. The learner includes\nand over the same sentence structures some details. The learner uses mostly some details. The learners uses correct\ncorrect sentence structures. sentence structures.\nORGANISATION The paragraph includes some parts of a beginning, The paragraph includes a beginning, middle and end The paragraph is organised, including a The paragraph is well organised, including a\nmiddle and end. Many ideas seem to be missing. The but the ideas are not totally connected. beginning, middle and end. The ideas are beginning, middle and end. The ideas are well\nideas are not connected. connected. connected. The paragraph flows well.\nEDITING AND The learner has a basic and limited vocabulary. The The learner uses a few new vocabulary words and The learner uses some new vocabulary The learner uses a lot of new vocabulary words\nLANGUAGE learner does not use the new grammar taught. The attempts to use the new grammar taught. The learner words and uses the new grammar taught. and correctly uses the new grammar taught. The\nlearner attempts to edits their own work to corrects their edits their own work to corrects their grammar, spelling The learner edits their own work and mostly learner successfully edits their own work to\ngrammar, spelling and punctuation but there are many and punctuation but there are still some errors corrects their grammar, spelling and correct grammar, spelling and punctuation\nerrors remaining punctuation\n15",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 16,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 1\nOVERVIEW OF FOUNDATION PHASE PHONICS\nGRADE 1 GRADE 2 GRADE 3\nTHEME PHONICS THEME PHONICS THEME PHONICS\nT1 WK 1\nORIENTATION\nT1 WK 2\nT1 WK 3 Environmental sounds CONSOLIDATION PROGRAMME & BASELINE ASSESSMENT CONSOLIDATIONPROGRAMME & BASELINEASSESSMENT\nWe go to school\nT1 WK 4 Environmental sounds j,w, r, at words/ an words Revision of oo oa ee br dr fl sl cl pl gr tr\nT1 WK 5 Environmental sounds\nMy family\nT1 WK 6 a\nT1 WK 7 s e -sh\nWe play outside Celebrating birthdays What is friendship?\nT1 WK 8 t i -ch\nT1 WK 9 p o -th\nWe have feelings Getting around Determination\nT1 WK 10 revision u wh\nT2 WK 1 i Revise: e i an u-e\nFriends Helping our friends Me and my siblings\nT2 WK 2 n Revise o/u / at oo\nT2 WK 3 m y ea\nGrowing things Setting goals Practice makes perfect!\nT2 WK 4 h s oa\nT2 WK 5 o long /short Families caring for each ng/nk\nAnimals We have feelings!\nT2 WK 6 b long /short other ch/cl\nT2 WK 7 c ed a-e\nSports and games Making mistakes Bullying\nT2 WK 8 k ing i-e\nT2 WK 9 e Revision o-e\nThe three little pigs Being safe and responsible We are writers\nT2 WK 10 revision Revision u-e\nT2 WK 11 Revision\nT3 WK 1 ck sp ai\nAll around town Traditions Compassion\nT3 WK 2 g sh- ay\nT3 WK 3 d -sh oi\nWorking together Community Honesty\nT3 WK 4 u th ou\nT3 WK 5 r Word families oy\nAll about clothes Creative thinking Solving problems\nT3 WK 6 f ch, ed str\nT3 WK 7 l th tch\nReading is fun Healthy eating Learning new things\nT3 WK 8 plurals s sl-ing nch\nT3 WK 9 Keeping our bodies healthy plurals es oo ph/ff\nWorried and afraid Identities\nT3 WK 10 and safe Revision ch-ed ss/ll\nT3 WK 11 Revision\nT4 WK 1 j fl- ar /er\nProblem solving Solving problems The power of education\nT4 WK 2 v sl- ir/or\nT4 WK 3 w cl ur\nWe grow and change Historical figures Calm and relaxed\nT4 WK 4 x br spr\nT4 WK 5 y oo str\nOur living history Bullying & appearance Grief\nT4 WK 6 Revision ee dr\nT4 WK 7 Plurals -s and -es Revision Revision\nScience is fun! Using technology for good History\nT4 WK 8 Plurals -s and -es Assessment -tch\nT4 WK 9 PREPARATION FOR 2022 Revision Revision Suffixes\nT4 WK 10 Revision Revision Revision\n16",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for English First Additional Language Grade 3 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. It is not on the Foundation Phase ATP page used for the other Grade 1-3 language plans: it is one 46-page PDF for Terms 1-4 on the DBE 'Recovery plan' page (2021 ATPs / Foundation Phase / Grade 3 FAL). Is this what schools use in 2026?",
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
    area: "Page numbers",
    issue:
      "The DBE publishes Terms 1-4 as one PDF. Pages here are that PDF's page numbers (this term is PDF pages 1-16).",
    where: "All pages columns",
  },
  {
    area: "Replaces the CAPS book",
    issue:
      "Until 11 December 2026 Grade 3 English First Additional Language was filled from the CAPS book (2011), because no plan had been found on the DBE Foundation Phase ATP page. This 2021 plan was then downloaded (open question 26) and replaces that CAPS transcription, so Grade 3 English FAL follows the 2021 revised plan like the other Grade 1-3 language plans. Please confirm.",
    where: "Whole plan",
  },
  {
    area: "Words joined",
    issue:
      "In narrow cells and the song tables the PDF's text layer splits some words (for example 'determin ed', 'compute r') and some words are broken over two lines with a hyphen (for example 'Deter- mination', 'back- wards'). These are written as whole words, as they read on the page. Everything else is word for word, including the plan's own spelling.",
    where: "Objectives sheet",
  },
  {
    area: "Differs from the CAPS book",
    issue:
      "Term 1 Language Usage teaches the future tense (week 10) and its curriculum coverage row lists 'Understands and uses the future tense'; the CAPS book (2011) places the future tense in Term 4. Week 8 (pronouns, subject-verb agreement) and week 9 (plurals) are also not in the CAPS book's Term 1 language list. Term 1 phonics revises vowel digraphs and blends (weeks 2-6) and does the digraphs sh, ch, th at the end of words in weeks 7-9 and wh in week 10; the CAPS book does sh, ch, th, wh at the beginning of words in weeks 1-5 and at the end in weeks 6-10.",
    where: "Term 1, Language Usage and Phonics",
  },
  {
    area: "Blends called digraphs",
    issue:
      "Phonics weeks 3-6 print 'Consonant digraphs br/dr', 'Consonant digraph: fl / sl', 'Consonant digraphs: cl/pl' and 'Consonant digraph: gr/tr'. These letter pairs are usually called consonant blends (two sounds), not digraphs (one sound). Kept as printed; a teacher should check before questions use the word 'digraph' for them.",
    where: "Term 1, Phonics, weeks 3-6",
  },
  {
    area: "Printed as is",
    issue:
      "Kept exactly as printed: 'at a lighting pace' (song, week 9; probably 'lightning'), 'Words by adding –s ( cats, dogs, girls, brothers,' with no closing bracket (Language Usage, week 9), and 'I;• you;• he;• she;• we;• they' (Language Usage, week 8).",
    where: "Term 1, pages 3 and 8",
  },
  {
    area: "Sideways headings",
    issue:
      "The baseline checklist (page 10) and the score sheet (page 12) print their column headings sideways. Those two pages are copied into the 'Weekly notes' sheet from a second reading of the PDF (poppler's text, in its reading order), because the grid reader scrambles sideways text. The words are complete but the order follows the reader, not the table; please read these two pages in the PDF.",
    where: "Weekly notes, pages 10 and 12",
  },
];
