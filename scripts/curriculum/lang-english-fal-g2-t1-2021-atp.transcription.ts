/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 2, Term 1
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_2_Term_1.pdf.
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
  documentName:
    "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 2, Term 1",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_2_Term_1.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G2-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Theme",
    atpPages: "2",
    objectives: [
      { concept: "Weeks 1-6", text: "Consolidation program and baseline assessment", atpPage: 2 },
      { concept: "Weeks 7-8", text: "Celebrating birthdays", atpPage: 2 },
      {
        concept: "Weeks 9-10",
        text: "Getting around\nDBE workbook page 11- picture about all the different kinds of transportation",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2-4",
    note: "Done on Mondays, Wednesdays and Fridays\n– Start with a greeting\n– Song\n– Open-ended question (Question with no wrong answer)\n– Vocabulary for the day, and the sight words.",
    objectives: [
      {
        concept: "Week 1",
        text: "Greeting.\nStart with a more difficult greeting in grade 2. a. Teacher: Good Morning! How are you? b. Learner: I am fine thanks, how are you?\nBaseline assessment",
        atpPage: 2,
      },
      { concept: "Week 2", text: "Greeting, let them greet one another.", atpPage: 2 },
      {
        concept: "Week 3",
        text: "Greeting\nTeacher asks 3 – 4 learners individually. a. Teacher: Good morning, how do you feel today? b. Learner: Good morning, I feel happy / I feel sad\n.",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "Greeting Teacher: Hi, where do you live? b. Learner: Hi, I live in",
        atpPage: 2,
      },
      {
        concept: "Week 5",
        text: "Greeting\nTeacher: Hello, what is your name? b. Learner: Hello, my name is __. c. Teacher: Nice to meet you! d. Learner: Nice to meet you, too!",
        atpPage: 2,
      },
      {
        concept: "Week 6",
        text: "Greeting\nAsk 3-4 learners to respond. a. Teacher: Good morning, what is the day today? b. Learner: Good morning, the day today is___.",
        atpPage: 2,
      },
      {
        concept: "Week 7",
        text: "Greeting\nAsk different learners: “How old are you?” Let the learner respond… “I am …. years old.”.",
        atpPage: 2,
      },
      { concept: "Week 8", text: "Greeting", atpPage: 2 },
      {
        concept: "Week 9",
        text: "Greeting\nAsk different learners: “How old are you?” Let the learner respond: “I am …. years old.”",
        atpPage: 2,
      },
      { concept: "Week 10", text: "Greeting", atpPage: 2 },
      {
        concept: "Week 1 (Song/ Rhyme Question of the day)",
        text: "Names, names are not the same. Clap your hands and say your name.",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Song/ Rhyme Question of the day)",
        text: "Names, names are not the same. Clap your hands and say your name.\nDivide your class into 6 groups (mixed ability) They must know in which group they are. (animals, flowers etc.) Call a group to stand.",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Song/ Rhyme Question of the day)",
        text: "Names, names are not the same. Clap your hands and say your name.\nLet them now clap the syllables in their name, e.g. Le-ra-to Call a different group to stand- see whether they know to which group they belong",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Song/ Rhyme Question of the day)",
        text: "Teach learners a few attention getters, e.g.\n1-2-3 EYES ON ME.\n1-2 EYES ON\nYOU!\n2. Instruct learners to talk to their neighbours.\n3. When they hear “1-2-3 EYES ON ME” they must STOP TALKING. 4. They must say “1-2 EYES ON YOU.”\n5. They must sit quietly in their seat with their eyes on the teacher.\nAsk different groups to do different things, like leopards stand, elephants clap your hands three times etc.",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Song/ Rhyme Question of the day)",
        text: "Let learners get use to the attention getters you are going to use .\nAsk a group to stand, ask different learners: “What is your name?” Let the learner respond…My name is…..\nAsk the class “What is his name?” Let the whole class respond.",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Song/ Rhyme Question of the day)",
        text: "Teach a NEW ATTENTION GETTER, e.g.:\nIf you can hear me clap once.\n(clap)\n2. Instruct learners to talk to their neighbours.\n3. When they hear\n“IF YOU CAN HEAR ME CLAP ONCE” they must stop talking.\n4. They must clap once.\n5. Do this with different numbers until you have the attention of all learners.\nDraw a three column graph on the board with the names orange, green and purple at the top. Ask a group to stand and ask “What is your favourite colour?”",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\n(Choose o learner to to the fron room. Pre their birthd instruct th to sing to t possible, birthday h learner to | ne come up t of the tend it is ay and e learners hem. If make a at for the wear.)\nHappy birthday to you. | Point to the learner you have chosen\nHappy birthday to you. | Point to the learner you have chosen\nHappy birthday dear (learner | Point to the learner you\n’s name). | have chosen\nHappy birthday to you. | Point to the learner you have chosen\nPut a question on the board related to the theme and let a group answer. There are no wrong or right answers. Ask: What do you like most to eat on your birthday; cake or ice-cream?",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nOne little girl went out to play, | Hold up one finger\nAt a birthday party one day. | Pretend to put on a birthday hat\nShe had such enormous fun, | Open your arms big\nShe called for another friend to come. | Beckon for someone to come\nTwo little girls went out to play, | Hold up two fingers\nAt a birthday party one day. | Pretend to put on a birthday hat\nThey had such enormous fun, | Open your arms big\nThey called for another friend to come. | Beckon for some- one to come\n(Repeat with three, four, five little girls)\nPut a question on the board related to the theme and let a group answer. There is no wrong or right answers.",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nThe wheels on the bus go round and round, | Make your hands go around in a circle\nRound and round, round and round, | Make your hands go around in a circle\nThe wheels on the bus go round and round, | Make your hands go around in a circle\nAll aroun town. | d the\nAdd wipe hooter of | rs and the bus\nPut a question on the board related to the theme and let a group answer. There is no wrong or right answers. Ask: How do you get to town: by bus or by car?",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nI am wind- shield wipers. | Bend your arm at your elbow you’re your fingers pointing up\nThis is how I go: | Move arms left and right, like wipers\nBack and forth, back and forth, | Continu e back and forth motion\nIn the rain and snow. | Use your fingers to make rain / snow\nPut a question on the board related to the theme and let a group answer. There are no wrong or right answers.",
        atpPage: 3,
      },
      { concept: "Week 1 (Suggested)", text: "Baseline assessment", atpPage: 4 },
      {
        concept: "Week 2 (Suggested)",
        text: "Teach the word “same”, e.g. hold up 2 fingers and ask them to show you the same.",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "Teach learners the word: different. a. Hold up 1-5 fingers. b. Explain that learners must hold up a DIFFERENT number of fingers. c. Repeat 4-5 times",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "Teach the words same and different\nSame or different. a. Collect some objects, like: 2 DBE workbooks, a pencil, 2 pieces of chalk, an eraser. b. Show learners any two of the objects. c. Explain that if the objects are the SAME, learners should give THUMBS UP. d. If the objects are not the same, they should give THUMBS DOWN.",
        atpPage: 4,
      },
      { concept: "Week 5 (Suggested)", text: "Teach learners the word “more”.", atpPage: 4 },
      {
        concept: "Week 6 (Suggested)",
        text: "Teach learners the word: fewer. a. Draw a line down the middle of the chalkboard. b. Draw FOUR CIRCLES on one side. c. Draw TWO CIRCLE on the other side. d. Ask learners which side has FEWER. e. REPEAT with different numbers of circles.",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "birthday, celebrate, cake, balloon, blow, candle, present, unwrap, remember, forget, surprise, party",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "wish, secret, believe, gift, knife, spoon, fork, yummy, receive, give, card, invitation",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Suggested)",
        text: "drive, car, bus, taxi, fly, airplane, ride, motorcycle, truck, lorry, fast, slow",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Suggested)",
        text: "bright, shiny, brave, transportation, trip, boat, bike, on foot, here, there, move, travel",
        atpPage: 4,
      },
      { concept: "Week 7 (Sight words)", text: "sad, saw, sit, friends , very", atpPage: 4 },
      { concept: "Week 8 (Sight words)", text: "what, doing, play, sleep, happy", atpPage: 4 },
      { concept: "Week 9 (Sight words)", text: "wish, orange, green, help, can’t", atpPage: 4 },
      { concept: "Week 10 (Sight words)", text: "brave, yellow, behind, front, top", atpPage: 4 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – GROUP GUIDED READING",
    atpPages: "5",
    note: "Mondays, Tuesdays, Wednesdays, Thursdays , Fridays",
    objectives: [
      {
        concept: "Week 1",
        text: "Baseline assessment\n– Oral reading fluency to determine reading groups.",
        atpPage: 5,
      },
      {
        concept: "Weeks 2-4",
        text: "Call learners individually to you to determine their reading group. Try to divide your class into 5 groups. Have 3 texts ready. (One average, one easier, one more difficult. – DBE workbooks can be used or the EGRA tool.)\nGroup 1: This learner knows no or very few words. The learner does not seem to recognise letter-sound relationships.\nGroup 2: This learner knows just a few common words. He/she does not seem to recognise letter-sound relationships. This learner need a lot of help to read previously unseen words.\nGroup 3: This learner knows some common words. This learner needs help to decode previously unseen words.\nGroup 4: This learner knows many common words and can decode most words. This learner occasionally needs help to decode words.\nGroup 5: This learner knows many common words. This learner can decode previously unseen words.\nThis learner reads with fluency and expression. This is one of the best readers in the class.",
        atpPage: 5,
      },
      {
        concept: "Weeks 5-6",
        text: "Teach routines for Group Guided Reading. a. Appoint monitors to keep learners quiet. b. Appoint reading book monitors. c. Explain the toilet pass.\nTeach learners how to use worksheets when you are busy with a group of learners/learner.",
        atpPage: 5,
      },
      {
        concept: "Weeks 7-8",
        text: "Listen to one group per day while the rest of the class can do other activities, e.g. worksheets or work in the DBE workbook.\nSelect text appropriate for the group.\nFirst revise the sight words of the week.\nAsk individual learners to read to you. Adhere to social distancing if necessary and call learners one by one to come and read to you.",
        atpPage: 5,
      },
      {
        concept: "Weeks 9-10",
        text: "– Listen to one group on a day while the rest of the class can do other activities, e.g. worksheets or work in the DBE workbook.\n– Select text appropriate for the group.\n– First revise the sight words of the week.\n– Ask individual learners to read to you. Adhere to social distancing if necessary and call learners one by one to come and read to you.",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – SHARED READING",
    atpPages: "6",
    note: "Tuesdays and Thursday",
    objectives: [
      {
        concept: "Weeks 1-4",
        text: "Baseline assessment:\n– Comprehension activities",
        atpPage: 6,
      },
      {
        concept: "Weeks 5-6",
        text: "Consolidation activities:\n– Build vocabulary\n– Revise sight words.\n– Comprehension activities",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "Tuesday 1 Pre Read (Predict)\nThursday – First Read",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "Tuesday – Second Read\nThursday- Post Read (Recount/Act out the story)",
        atpPage: 6,
      },
      { concept: "Week 9", text: "Tuesday: Pre Read\nThursday: First Read", atpPage: 6 },
      { concept: "Week 10", text: "Tuesday: Second Read\nThursday: Post Read", atpPage: 6 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "6",
    note: "Mondays, Wednesdays , Fridays",
    objectives: [
      { concept: "Week 1", text: "Baseline assessment on phonics done in Grade 1.", atpPage: 6 },
      {
        concept: "Week 2",
        text: "Identifies all single letter sounds. j- jam, jab, job, jaw,",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "Distinguish aurally between different single sounds, e.g. starting sounds in names, objects, etc. r- red, rob, run, rat, rag, ram",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "Distinguish different initial, end and middle sounds in simple words. w- wet, wall, win, wax, wig",
        atpPage: 6,
      },
      {
        concept: "Week 5",
        text: "-at- words: cat, mat, fat, sat, pat\nMonday:\nIntroduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 6,
      },
      {
        concept: "Week 6",
        text: "-an- words pan, fan, can, man, ran, van\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "-e- words ten, pen, hen, men, pet, get, red\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "-i- words sit, fit, lid, tin, pin, fin\nMonday:\nIntroduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "-o- words pot, lot, rot, top, cot, dot, hot, pop, ton, won\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "-u- words fun, run, nut, bun, nun\nMonday:\nIntroduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T1-06",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "7",
    note: "Tuesdays and Thursdays",
    objectives: [
      {
        concept: "Week 1",
        text: "Baseline assessment:\n– Language structures informally taught\n– Creative Writing",
        atpPage: 7,
      },
      {
        concept: "Week 2",
        text: "1. Explain that learners will draw themselves and write two sentences about themselves.\n2. Use MODELLING to draw yourself on the chalkboard.\n3. Use MODELLING to add a sentence to your drawing.",
        atpPage: 7,
      },
      {
        concept: "Week 3",
        text: "1. Explain that learners will draw their feelings on the first day of school.\n2. Use modelling before they attempt to do it.",
        atpPage: 7,
      },
      {
        concept: "Week 4",
        text: "1. Make a list of animals.\n2. Explain that learners will draw their favourite animal.\n3. Then, learners will write two sentences about their favourite animal.\n3. Use MODELLING to draw your favourite animal on the chalkboard and to show them your two sentences",
        atpPage: 7,
      },
      {
        concept: "Week 5",
        text: "1. Explain that learners will draw their home.\n2. Then, learners will write two sentences about their home.\n3. Use MODELLING to draw your home on the chalkboard.\n4. Use MODELLING to add two sentences to your drawing.",
        atpPage: 7,
      },
      {
        concept: "Week 6",
        text: "1. Let them draw their best friend and write two sentences about their friend.\n2. Use modelling before the learners attempt to do this.",
        atpPage: 7,
      },
      {
        concept: "Week 7",
        text: "Tuesday:\nSurprise! It’s a …………….!\nThursday:\nWow! Thank you………….\nLet them think what do they want for their birthday and let them draw the picture before they use the writing frame to complete their sentence.",
        atpPage: 7,
      },
      {
        concept: "Week 8",
        text: "Tuesday:\nThings I wish for when I blow out my candles\nI wish for……………\nThursday:\nI wish for………… I wish for………...\nRemember to model the writing first.",
        atpPage: 7,
      },
      {
        concept: "Week 9",
        text: "Tuesday:\nI want to drive……………\nThursday\nI will go …………..",
        atpPage: 7,
      },
      {
        concept: "Week 10",
        text: "I am a ………………..\n1. Explain that learners will pretend that they are some kind of transportation. They will write about what kind of transport they would be!\n2. Explain that learners must think about what they would be if they could be anything.\n3. Read the writing frame to learners. 4. Use modelling to show learners that you think before you write.\n5. Give learners some ideas you have for filling in the writing frame, like: I think I would like to be a boat because I like swimming.",
        atpPage: 7,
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nFIRST ADDITIONAL LANGUAGE GRADE 2\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The CAPS document for terms 1-4 (2020) has been combined into one document.\n2. The curriculum was adjusted to address the core concepts and skills.\n3. The first few weeks must be used to teach sounds / concepts that were not addressed in the previous year. This may be applicable for term 4 sounds that were not taught like j, r, w.\n6. Learners will be at different levels. All schools will not be the same. If a school does not find this necessary, they should follow CAPS as from term 1 content.\n7. The topics/themes and vocabulary for FAL are only suggestions and not compulsory. Teachers should use themes, applicable to the school context. Choose your vocabulary according to your theme.\n9. Whenever group work is done, social distancing is to be adhered to.\nGuidelines for assessment: Baseline assessment:\nShould be done during the first 10 days of returning to school.\nBaseline activities should not be a stand-alone but be integrating with the teaching and learning process.\nShould be done informally and mostly through observation.\nThe assessment activities will focus on previous grade content.\nThe aim of the activities will be to determine the level of the learners to guide the teaching and learning process for the way forward.\nSchool Based Assessment:\nAssessment takes place on a continuous basis in the Foundation Phase.\nA bigger focus should be on formative assessment.\nBe guided by the SBA guidelines. (Rubrics and checklists are found in this guide.)\nRubrics are only suggestions.\nAssessment can only take place on content taught. Assessment items to be adjusted accordingly.\nTHANK YOU FOR TRYING YOUR UTMOST IN PREPARING OUR LEARNERS!\n1",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\n2021 Annual Teaching Plan – Term 1: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 2\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n2",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Core Concepts, Skills and Values\nTheme\nCAPS Topic",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n3",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Song/ Rhyme Question of the day",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n4",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Curriculum Coverage Tracking Date completed\nSuggested Vocabulary The vocabulary will depend on the chosen theme. (Teach 4 words a day from week 3 onwards)\nSight words",
  },
  {
    term: 1,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 4,
    text: "– Begins to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Follows and gives a short sequence of instructions.\n– Understands and responds to simple questions.\n– Make simple requests and statements.\n– Identifies an object from a simple oral description.\n– Talks about objects in a picture in response to teacher’s instruction.\n– Listens to and gives a simple recount.\n– Memorises and performs simple poems, action rhymes and songs.\n– Plays language games.\n– Reads aloud from own book in a guided reading group with the teacher. The whole group reads the same story or non-fiction text with the teacher.\n– Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words).\n– Reads with increasing fluency and expression.\n– Shows an understanding of punctuation when reading aloud.\n– Begins to build a sight vocabulary from the guided, shared and independent reading.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n5",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Curriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n6",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 1,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 6,
    text: "– Listens to short stories, recounts or non-fiction texts told or read from a Big Book or illustrated poster.\n– Understands and responds to instructions (e.g. learners point to objects in the picture/ name objects in the story).\n– Answers simple literal questions about the story with short answers.\n– Name some of the things in the picture in response to questions from the teacher.\n– Acts out the story, using some of the dialogue.\n– Distinguishes aurally between sounds that are often confused.\n– Identifies letter-sound relationships of most single letters.\n– Builds up and breaks down 3-letter words using sounds learnt.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n7",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Core Concepts, Skills and Values\nCAPS Topic",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n8",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 8,
    text: "Curriculum Coverage Tracking Date completed\nExtension activities\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)\nSBA Assessment of learning (Formal Assessment)",
  },
  {
    term: 1,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 8,
    text: "– Uses handwriting skills taught in Home Language.\n– Writes lists with headings.\n– Chooses and copies a caption to match a picture.\n– With help, writes a caption for a picture.\n– Completes sentences by filling in missing words.",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 8,
    text: "DBE workbook pages 3,4,5\nDraw a picture of a birthday cake",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 8,
    text: "DBE workbook pages 7 and 8\nDraw yourself at a birthday party",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 8,
    text: "DBE workbook page 10\nDraw a picture of yourself in a taxi",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 8,
    text: "DBE workbook page 12\nDraw a picture of your favourite transport",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "1-10",
    atpPage: 8,
    text: "Knowledge of work done in grade 1.\nKnowledge of the theme can be a positive attribute.\nUse questioning to determine pre-knowledge.",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1-6",
    atpPage: 8,
    text: "Baseline assessment activities.",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "7-10",
    atpPage: 8,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nWork sheets for learners to use while a group is busy with group guided reading Realia",
  },
  {
    term: 1,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 8,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.",
  },
  {
    term: 1,
    kind: "SBA Assessment of learning (Formal Assessment)",
    weeks: "1-10",
    atpPage: 8,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– Rubrics, checklists and writing activities can be used.\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nASSESSMENT: GRADE 2\nBASELINE ASSESSMENT 2021\nBaseline is meant for you to see where your learners are and what you have to concentrate on in the rest of the term\nFIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nCOMMENTS (When and where\nLISTENING & SPEAKING PHONICS READING WRITING\nSKILL appropriate)\nIMPLEMENT IN\n1-3 1-3 1-3 1-3 1-3 1-4 1-4 1-4 1-6 1-6 1-6 1-6 1-6 1-6\nWEEKS:\nr\nEofysg\nKEY: FROM Beord\nnlsorn\nDlpgsrtoi\nOBSERVATIONS lonldresys\nnasmianoarwu\nibritrustiweo\nLearner , eseodnil shtre\nggpeoritsna\nnaresomnali m\ni o , glsaataia\nperformance w d al opgwefunmr\ntcmncdonif\no , mgiignnnia\n exceed ll ysinniblsfg\nooinasieaaatnt\nfnintsc 0 i is\nbanbaimn . eysme 3 it l\n▲ satisfied e , egyeslrnij - r\nhlntnooehdbonb 0 w e\nt ir asottbsratoaopl\n● partially giiddrolsti 2 s\noyltyygyl snoarm\nt : frpnnffwaatse\nsatisfied 2 i e ri ooniinsenessi\ntttcppttti loutsew\nngnfonnnantqsnoitsa\noi peasssti eeuoeoi ti n e n\nX has not dteeecddedsefi agls\np 1 icdrruisimissnlti propae\nerdvpdepntmt\nsatisfied nBnjal nntnrngiartnscni\naabaasaoaedlosmeaueowr\nCWCrCCnCwCSnCwiidCll R C W\nooiiLsIio\nLearners Names\n9",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nPROGRAMME OF ASSESSMENT:\nComponent What skills will be assessed Form of Assessment Score Date to be completed Date completed\nassessment tool (Suggestion)\nListening  Points to and name some objects in the classroom or in a picture in response to teacher’s instructions Observation/ Rubric 7 By week 9\nand  Responds physically to simple oral instructions practical and\n7\nSpeaking Oral\nBaseline assessment Checklist n/a\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. By week 9 you should be able to complete the checklist and\nscore each learner on 2 skills according to the rubric. On SASAMS we enter 1 score for listening and speaking\nPhonics Reproduces sound patterns using environmental sounds Observation/ Rubric 7 By week 9\npractical &\nOral Baseline Assessment Checklist n/a\nOral\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Oral Phonic skills will be observed and assessed during daily\nlessons activities. By week 9 you should be able to score each learner accordingly using the attached checklist and rubric.. On SASAMS we enter 1 score for Phonics\nReading  Answers simple oral questions about a story Observation Rubric / 7 By week 9\nOral  Baseline assessment & Oral Checklist\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Learners will be observed and assessed on these reading skills\nduring your daily class activities and by week 9 you should be able to score each child according the rubric. On SASAMS we enter 1 score for listening and speaking\nWriting  Draws a picture for a story that is told and write two sentences Written Classwork 32 or By week 9\n Baseline Assessment book depending on\nrubric used\nTeacher notes: Writing skills should be observed during shared reading lessons and by Week 9 you should be able to complete the checklist based on your observations. There is no formal writing activity and n recording on SASAMS.\nTOTAL SCORE: Scores will be captured on SASAMS. The score will be converted to indicate level 1-7\n10",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nFIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nASSESSMENT OF LEARNING: SBA ASSESSMENT SCORESHEET\nPHONICS, READING &\nLISTENING & SPEAKING WRITING COMMENTS (When and where appropriate)\nSKILL COMPREHENSION\nWEEK 7-8 7-8 7-8\nasts\ne a e\nRATING / nlnh\nipssotc\nrmndti n\nUSE RUBRICS THAT FOLLOW oinsye\nesrrt\nmmeueon\no tt o u t\nootasqse\ns o s\nryplla\ne s ll aaro\nadtrow\nmscnno\naiueft\nalsseee\nncynomlrt\nspuri\ndehonyt\nnhpti somrcw\natceir i o i\nsucvstpd\nndrsn\noitunsa\ntsnsLderaLa\nsteonoes\ntcrpiAgwtAd\nnuTruTwl\nietslpnsoao\nojceaOeinOt\nbirsbr\nPopRoTRuAaTDs\ni\nDATE\nSCORE 7 7 14 7 7 14 32\n11",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 12,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nRUBRIC EXAMPLES:\nTHE FOLLOWING RUBRICS ARE JUST EXAMPLES…………. THE TEACHER IS ALLOWED TO USE HER OWN\nLISTENING & SPEAKING RUBRIC\nOBJECTIVE 1. Learn identifies and names items in a familiar picture\n2. Learners respond to a simple question\nIMPLEMENTATION 1. Week 7 or 8 when the learners are settled and writing\n2. Week 7 or 8 Oral: Daily question\nACTIVITY 1 Level 1 Level 2 Level 3 Level 4 Formatted Table\nMARKS 1-2 3-4 5-6 7\nSettle the class to complete a written activity. The learner can correctly point to one The learner can correctly point to both of The learner can correctly point to both of The learner can correctly point to both of\nThen, call individual learners to your desk. Use a picture from of the items named by the teacher. the items named by the teacher. The the items named by the teacher. The the items named by the teacher. The\nthe big book story for the week, or from the DBE Workbook. The learner cannot name either of the learner cannot name either of the items learner correctly names one of the items learner correctly names both of the\nFirst, ask the learner to point to 2 items that you name. Next, items that the teacher points to. that the teacher points to. that the teacher points to. items that the teacher points to.\nask the learner to name 2 items that you point to.\nACTIVITY 2 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nComplete this during the oral daily question activity. Follow The learner cannot answer the The learner answers the question with The learner answers the question The learner answers the question\nthe routine of calling one group per day to answer a theme- question without total support from the some support from the teacher. independently, but is hesitant or very independently, clearly and confidently.\nrelated question. Listen carefully as each learner answers the teacher. quiet.\nquestion.\nCALCULATION\n Add each learner’s totals out of 7 for the two activities, to get a total out of 14.\n Divide by 2 to get a rating from 1-7 to record on the report.\nPHONICS, READING & COMPREHENSION RUBRIC\nOBJECTIVE 1. Learner reproduces sound patterns using environmental sounds\n2. Learner listens to and answers questions related to a story\nIMPLEMENTATION 1. Week 7 or 8 phonics\n2. Week 7 or 8 Shared Reading\nACTIVITY 1 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nGo around the room during phonics and complete this activity with The learner cannot correctly The learner can correctly reproduce The learner can correctly reproduce The learner can correctly reproduce\nsmall groups of learners. Tell learners to listen as you make a reproduce the sound patterns, both in only one sound pattern, or the both sound patterns, but struggles both sound patterns, with the correct\n‘sound pattern’, for example: clap clap click click stamp click. Then, terms of sounds and rhythm. struggles with the rhythm on both with the rhythm on occasion. rhythm.\nask the learners to repeat the sound pattern. Listen and watch sound patterns.\ncarefully. Do 2 sound patterns with each group.\nACTIVITY 1 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nOnce you have read the big book story to learners, ask individual The learner cannot answer the The learner answers the question with The learner answers the question The learner answers the question\nlearners a basic recall question about the story. Listen carefully to question without total support from the some support from the teacher. independently, but is hesitant or very independently, clearly and confidently.\nthe answers. teacher. quiet.\nCALCULATION\n Add each learner’s totals out of 7 for the two activities, to get a total out of 14.\n Divide by 2 to get a rating from 1-7 to record on the report.\n12",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 13,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nWRITING RUBRIC\nOBJECTIVE The learner draws a picture and writes two sentence\nImplementation This can be done from week 7 -9\nActivity Conduct the writing lesson as usual\nCollect the learners books at the end of the week\nRUBRIC 1 2 3 4\nSentences Writes or draws a picture to convey a message, but may Writes or draws to convey a message. Writes 1 sentence on topic. Writes 2 sentences on topic.\nnot be on topic.\nCapitalisation Uses uppercase and lowercase letters interchangeably Capitalises the first word inconsistently. Capitalises the first word and the pronoun I Capitalises the first word, the pronoun I and\nconsistently. people’s names consistently.\nPunctuation Does not use end punctuation End punctuation is used incorrectly and inconsistently. End punctuation is often used correctly, but End punctuation is mostly used correctly and\nis mostly limited to full stops. includes the use of question marks and\nexclamation marks.\nSpacing No spacing between words. Inconsistent spacing between words. Mostly correct spacing between words. Correct spacing between words.\nWords Uses beginning sounds to represent words Uses beginning and end sounds to represent words. Uses familiar words or repeats words. Writes Uses familiar words correctly. Attempts to\nsome words phonetically. use some new words. New CVC words are\nspelled phonetically.\nVowels Vowels are omitted or used incorrectly. Uses some vowels , but they are often incorrect. Uses some vowels correctly Uses most vowels correctly.\nSight words Sight words not spelled correctly. A few sight words spelled correctly. Some sight words spelled correctly. Most sight words spelled correctly.\nIdeas Ideas are difficult to understand Ideas are generally understandable. Ideas are personal and original. Ideas are personal, original, and creative.\nSome relevant details included.\n13",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 14,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 1\nOVERVIEW OF FOUNDATION PHASE PHONICS\nGRADE 1 GRADE 2 GRADE 3\nTHEME PHONICS THEME PHONICS THEME PHONICS\nT1 WK 1\nORIENTATION\nT1 WK 2\nCONSOLIDATION PROGRAMME & BASELINE\nT1 WK 3 Environmental sounds CONSOLIDATION PROGRAMME & BASELINE\nWe go to school ASSESSMENT\nT1 WK 4 Environmental sounds ASSESSMENT Revision of oo oa ee br dr fl sl cl pl gr tr\nj,w, r, at words/ an words\nT1 WK 5 Environmental sounds\nMy family\nT1 WK 6 a\nT1 WK 7 s e -sh\nWe play outside Celebrating birthdays What is friendship?\nT1 WK 8 t i -ch\nT1 WK 9 p o -th\nWe have feelings Getting around Determination\nT1 WK 10 revision u wh\nT2 WK 1 i Revise: e i an u-e\nFriends Helping our friends Me and my siblings\nT2 WK 2 n Revise o/u / at oo\nT2 WK 3 m y ea\nGrowing things Setting goals Practice makes perfect!\nT2 WK 4 h s oa\nT2 WK 5 o long /short Families caring for each ng/nk\nAnimals We have feelings!\nT2 WK 6 b long /short other ch/cl\nT2 WK 7 c ed a-e\nSports and games Making mistakes Bullying\nT2 WK 8 k ing i-e\nT2 WK 9 e Being safe and Revision o-e\nThe three little pigs We are writers\nT2 WK 10 revision responsible Revision u-e\nT2 WK 11 Revision\nT3 WK 1 ck sp ai\nAll around town Traditions Compassion\nT3 WK 2 g sh- ay\nT3 WK 3 d -sh oi\nWorking together Community Honesty\nT3 WK 4 u th ou\nT3 WK 5 r Word families oy\nAll about clothes Creative thinking Solving problems\nT3 WK 6 f ch, ed str\nT3 WK 7 l th tch\nReading is fun Healthy eating Learning new things\nT3 WK 8 plurals s sl-ing nch\nT3 WK 9 Keeping our bodies plurals es oo ph/ff\nWorried and afraid Identities\nT3 WK 10 healthy and safe Revision ch-ed ss/ll\nT3 WK 11 Revision\nT4 WK 1 j fl- ar /er\nProblem solving Solving problems The power of education\nT4 WK 2 v sl- ir/or\nT4 WK 3 w cl ur\nWe grow and change Historical figures Calm and relaxed\nT4 WK 4 x br spr\nT4 WK 5 y oo str\nOur living history Bullying & appearance Grief\nT4 WK 6 Revision ee dr\nT4 WK 7 Plurals -s and -es Using technology for Revision Revision\nScience is fun! History\nT4 WK 8 Plurals -s and -es good Assessment -tch\nT4 WK 9 PREPARATION FOR 2022 Revision Revision Suffixes\nT4 WK 10 Revision Revision Revision\n14",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for English First Additional Language Grade 2 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. Is this what schools use in 2026?",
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
