/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 1, Term 1
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_1_Term_1.pdf.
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
    "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 1, Term 1",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_1_Term_1.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G1-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "2",
    objectives: [
      { concept: "Week 1", text: "ORIENTATION This is me", atpPage: 2 },
      { concept: "Week 2", text: "ORIENTATION/ My birthday", atpPage: 2 },
      { concept: "Week 3", text: "ORIENTATION We go to school", atpPage: 2 },
      { concept: "Week 4", text: "We go to school", atpPage: 2 },
      {
        concept: "Week 5",
        text: "My Family DBE workbook page 12-13 ( Family at home inside their house)",
        atpPage: 2,
      },
      { concept: "Week 6", text: "My Family", atpPage: 2 },
      { concept: "Week 7", text: "Weplayoutside", atpPage: 2 },
      { concept: "Week 8", text: "We play outside", atpPage: 2 },
      { concept: "Week 9", text: "We have feelings", atpPage: 2 },
      { concept: "Week 10", text: "We have feelings", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "2-4",
    note: "– Start with a greeting\n– Song/rhyme\n– Then you do an open-ended question (question with no wrong answer)\n– Vocabulary of the day and sight words",
    objectives: [
      {
        concept: "Week 1",
        text: "Greet the learners and let them greet the friend next to them.",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "Greeting\nTeach learners a routine and procedure to move to the carpet and back to their tables. Rhyme:\nCome to the carpet, come to the carpet Quiet as a mouse, quiet as a mouse",
        atpPage: 2,
      },
      { concept: "Week 3", text: "Greeting", atpPage: 2 },
      { concept: "Week 4", text: "Greeting", atpPage: 2 },
      { concept: "Week 5", text: "Greeting", atpPage: 2 },
      { concept: "Week 6", text: "Greeting", atpPage: 2 },
      { concept: "Week 7", text: "Greeting", atpPage: 2 },
      { concept: "Week 8", text: "Greeting.", atpPage: 2 },
      { concept: "Week 9", text: "Greeting", atpPage: 2 },
      { concept: "Week 10", text: "Greeting", atpPage: 2 },
      {
        concept: "Week 1 (Song/ Rhyme Question of the day)",
        text: "Grade 1 learners must get use to the class routine.\nTeach learners a routine and procedure to hand out their DBE Workbooks and open to the correct page.\nThen teach them a routine and procedure to collect and hand in DBE Workbooks/ other books.\nSong:\nHead and shoulders DBE WB 1 pg 4 Divide learners into 5 groups.\nAsk group 1:\nHow do you feel?\nI feel happy.\nI feel sad.",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Song/ Rhyme Question of the day)",
        text: "Happy birthday to you\nWhich colour do you like most?",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Song/ Rhyme Question of the day)",
        text: "If you are happy and you know it…..\nAdapt the question of the day according to the new vocabulary taught for that specific day",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nLook who came to school today, | Clap your hands\nSchool today, school today! | Clap your hands\nLook who came to school today! | Clap your hands\n(child’s name) did! | Point to a child\nAdapt the question of the day according to the new vocabulary taught for that specific day",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nSome families are big, | Spread your arms out wide\nSome families are small, | Bring arms close together\nBut I love my family best of all! | Cross your arms over your chest\nAdapt the question of the day according to the new vocabulary taught for that specific day.",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nThis is a family | Hold up your hand\nLet’s count them and see! | Wiggle your fingers\nHow many there are and who they could be! | Count fingers: 1-2-3-4-5\nThis is the father, who loves everyone. | Hold up pointer finger\nThis is the mother, who is so much fun! | Hold up middle finger\nThis is the sister, she helps and she plays! | Hold up ring finger\nThis is the baby he’s growing each day. | Hold up pinky finger\nAdapt the question of the day according to the new vocabulary taught for that specific day",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nI’m bouncing, bouncing every- where, | jump up and down\nI bounce and bounce into the air. | jump up and down, arms in the air\nI’m bouncing and bouncing, like a ball, | jump up and down\nI bounce and bounce and then I fall. | jump up and down, then squat down\nAdapt the question of the day according to the new vocabulary taught for that specific day",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nI see sunshine, | Hold your arms above your head in a circle, like sunshine\nI see birds’ nests, | Flap your wings, like a bird\nFlowers too, | Pretend to smell flowers\nButterflie s too! | Flap your wings, like a butterfly\nEverythin g is growing, | Grow your arms up towards the ceiling\nThe wind is gently blowing | Blow gently\nSpring is here! | Give thumbs up\nSpring is here! | Give thumbs up\nAdapt the question of the day according to the new vocabulary taught for that specific day.",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nSometim es on my face, you’ll see, | Point to your face\nHow I feel inside of me. | Point to your heart\nA smile means happy, | Smile\nA frown shows sad. | Frown\nAnd gritting teeth means I’m mad. | Grit your teeth\nWhen I’m proud, I beam and glow, | Smile\nBut when I’m embarras sed, my head hangs low. | Hang your head and look towards the floor\nAdapt the question of the day according to the new vocabulary taught for that specific day.",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nIf you’re angry and you know it, cross your arms! | Cross your arms\nIf you’re angry and you know it, cross your arms! | Cross your arms\nIf you’re angry and you know it, and you really want to show it, | Make an angry face\nIf you’re angry and you know it, cross your arms! | Cross your arms\nCan also use:\nIf you’re frustrated and you know it, stomp your feet!\nIf you’re excited and you know it, jump up and down!\nAdapt the question of the day according to the new vocabulary taught for that specific day.",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "Teach learners the theme words:\nI, feel, happy, sad\nTeach the word “same” in different ways, e.g. teacher holds up 1 finger and asks the learners to do the same; teacher draws a simple shape on the board and asks learners to draw the same shape in their books.\nTeach the word “different” in many ways, e.g. teacher holds up 2 fingers and asks the learners to hold up a different number of fingers.",
        atpPage: 4,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "Teach learners: six, seven, eight years old\nTeach them the word “more” in different ways, e.g. using different number of learners\nTeach the word “fewer” in different ways.",
        atpPage: 4,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "happy, sad, feel, today, backpack, bag, carry, school, favourite, draw, listen, story, excited, friend, teacher, dog, classroom ,read, write, sing",
        atpPage: 4,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "scared, first, uniform, shoes, stationery, pencil, pen, book, learn, teach, maths, letters, taxi, bus, drive, walk, desk, sit, front, back",
        atpPage: 4,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "big, small, family, home, brother, sister, baby, friend, grandmother, grandfather, grandparents, wait, help, clean, dirty, backyard, climb, game, skip, rope",
        atpPage: 4,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "little, big, born, new, younger, older, sibling, doll, hold, held, wrap, blanket, nappy, neck, strong, weak",
        atpPage: 4,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "ball, kick, throw, bounce, hot, cold, outside, inside, playground, slide, swings, down, run, pond, swim, jump, tree, sun, shade, sit",
        atpPage: 4,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "season, temperature, Summer, Winter, Spring, flowers, leaves, grow, bucket, splash, dry, wet",
        atpPage: 4,
      },
      {
        concept: "Week 9 (Suggested)",
        text: "sad, mad, embarrassed, feeling, late, miss, bus, grumpy, mood, silly, bad, good, wear, uniform, wrong, swimming costume, mistake, forget, bag, calm",
        atpPage: 4,
      },
      {
        concept: "Week 10 (Suggested)",
        text: "excited, scared, love, hate, confused, corrected (verb), shorten, annoyed, long, short, polite, rude, worried, quickly, slowly, wait, syllable, name, clap, count",
        atpPage: 4,
      },
      { concept: "Week 3 (Sight words)", text: "I, like, to, play", atpPage: 4 },
      { concept: "Week 4 (Sight words)", text: "all, day, at, school", atpPage: 4 },
      { concept: "Week 5 (Sight words)", text: "Mom, Dad, and, my", atpPage: 4 },
      { concept: "Week 6 (Sight words)", text: "Have, a big, family", atpPage: 4 },
      { concept: "Week 7 (Sight words)", text: "we, in, the, sun", atpPage: 4 },
      { concept: "Week 8 (Sight words)", text: "do, you, hot, run", atpPage: 4 },
      { concept: "Week 9 (Sight words)", text: "am, sad, he, said", atpPage: 4 },
      { concept: "Week 10 (Sight words)", text: "is, so, happy, she", atpPage: 4 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "5",
    note: "In grade 1 we do Shared Reading only.",
    objectives: [
      {
        concept: "Week 1",
        text: "Tell learners to look at the picture:\nDBE WB 1 pg 2 Second-Read: read the story to learners: The girls and boys are at the playground. Mary says ‘hello’. Peter says ‘hello’. The girls feel happy. The boys feel happy. They like the playground.\nAsk: Who says ‘hello’?\nMary says hello. / Peter says hello.\nAsk: Who feels happy?\nThe girls feel happy. / the boys feel happy.",
        atpPage: 5,
      },
      {
        concept: "Week 2",
        text: "DBE WB 1 pg 8 First-Read: read this story to learners, explaining each sentence with code-switching:\nIt is Tuli’s birthday. She is six years old. The children sing ‘happy birthday to you’. The girls eat the pink cake. The boys eat the pink cake. They feel happy.",
        atpPage: 5,
      },
      {
        concept: "Week 3",
        text: "Shared reading\nPre read activity\nFirst read\nLearners illustrate the story on Wednesday. Second read",
        atpPage: 5,
      },
      {
        concept: "Week 4",
        text: "Shared reading\nPre read activity\nFirst read\nLearners illustrate the story on Wednesday.\nSecond read (Learners recount a part of the story they liked most.)",
        atpPage: 5,
      },
      {
        concept: "Week 5",
        text: "Shared reading\nPre read activity\nFirst read (Visualise)\nLearners illustrate the story on Wednesday\nSecond read (Inferences) At the end, learners recount a part of the story.",
        atpPage: 5,
      },
      {
        concept: "Week 6",
        text: "Shared reading\nPre read activity\nFirst read\nLearners illustrate the story on Wednesday.\nSecond read (Recount one thing you remember from the story.)",
        atpPage: 5,
      },
      {
        concept: "Week 7",
        text: "Shared reading\nPre read activity\nFirst read\nLearners illustrate the story on Wednesday.\nSecond read",
        atpPage: 5,
      },
      {
        concept: "Week 8",
        text: "Shared reading\nPre read activity\nFirst read (Visualise)\nLearners illustrate the story on Wednesday.\nSecond read (Recount the story.)",
        atpPage: 5,
      },
      {
        concept: "Week 9",
        text: "Shared reading\nPre Read – Prediction\nFirst Read- Make connection\nIllustrate the story\nSecond read – making connections\nRecount the story",
        atpPage: 5,
      },
      {
        concept: "Week 10",
        text: "Shared reading\nPre Read – Prediction\nFirst Read- Make inferences\nIllustrate the story\nSecond read",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "6",
    objectives: [
      {
        concept: "Week 1",
        text: "1. Teach an ATTENTION GETTER, e.g.:\n1-2-3 EYES ON ME,1-2 EYES ON YOU!\n2. Instruct learners to talk to their neighbours.\n3. When they hear ‘1-\n2-3 EYES ON ME’ they must stop talking.\n4. They must say ‘1-2\nEYES ON YOU.’\n5. They must sit quietly in their seats with their eyes on the teacher.",
        atpPage: 6,
      },
      {
        concept: "Week 2",
        text: "Another attention getter: When they hear ‘IF YOU CAN\nHEAR ME CLAP\nONCE’ they must stop talking.\nThey must clap once.",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "Environmental sounds. Make two sounds, learners decide whether it’s the same or different. (e.g. clap, whistle, click, tap)",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "Environmental sounds. Make two sounds, learners decide whether it’s the same or different. (e.g. clap, whistle, click, tap)",
        atpPage: 6,
      },
      {
        concept: "Week 5",
        text: "Environmental sounds. Make two sounds, learners decide whether it’s the same or different. (e.g. clap, whistle, click, tap)",
        atpPage: 6,
      },
      {
        concept: "Week 6",
        text: "a ant, apple, axe, animal\nINTRODUCE /a/ SONG\n/a/, /a/ ants on my arm\n/a/, /a/ ants on my arm\n/a/, /a/ ants on my arm\nCausing me alarm!\nEnvironmental sounds",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "s snake, snail, sand, sun\nINTRODUCE /s/ SONG\n/s/, /s/ Sammy snake\n/s/, /s/ Sammy snake\n/s/, /s/ Sammy snake\nSlithering softly and slowly\nRevision of a and s sound",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "t tap, tiger, tortoise not, spot, got, dot\nLearners differentiate between t and s.\nSegmenting and blending:\nFirst the teacher illustrates how to segment the word tap, then the learners do it.\nDo this with several words like tap, sat, mat,",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "p path, power, pap, pencil map, clap, cap\nRhyming words: pat, sat, tap\nDifferentiate between s and p. Segmenting and blending words, e.g. pat, sap, tap,\nEnvironmental sounds",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "Environmental sounds (clap, whistle, stamp, click)\nMake sound patterns and learners must copy the teacher\nRhyming words. .",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "6",
    note: "Remember to model the writing on the board first……….",
    objectives: [
      {
        concept: "Week 1",
        text: "Tell learners to turn to DBE WB 1 pg 5\nTell them to draw themselves and write their names",
        atpPage: 6,
      },
      { concept: "Week 2", text: "Draw your family", atpPage: 6 },
      {
        concept: "Week 3",
        text: "I feel………\n(Learners draw about how do they feel at school.)",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "I like……….\n(Learners draw something they like at school.)",
        atpPage: 6,
      },
      { concept: "Week 5", text: "My family is ……\n(Learners draw their family.)", atpPage: 6 },
      {
        concept: "Week 6",
        text: "My family is………….\nLearners draw something they like to do with their family.",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "I like to………\nLearners draw something they like doing outside.",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "I like to play….\nLearners draw a place they like to be outside.",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "I felt grumpy when…………..\nLearners draw of a time when they felt grumpy.",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "I felt scared when………\nLearners draw of a time when they felt scared.",
        atpPage: 6,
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nENGLISH FIRST ADDITIONAL LANGUAGE GRADE 1\nRevised National Teaching Plan\nGUIDELINES ON HOW TO USE THE ADJUSTED CURRICULUM FOR LANGUAGES IN FOUNDATION PHASE:\nPlease note the following:\n1. The CAPS document for terms 1-4 (2020) has been combined into one document.\n2. The curriculum was adjusted to address the core concepts and skills.\n3. The first few weeks must be used to teach sounds / concepts that were not addressed in the previous year.\n6. Learners will be at different levels. All schools will not be the same, If a school does not find this necessary, they should follow CAPS as from term 1 content.\n7. The topics/themes and vocabulary for FAL are only suggestions and not compulsory. Teachers should use themes applicable to the school context. Choose your vocabulary according to your theme.\n9. Whenever group work is done, social distancing is to be adhered to.\nGuidelines for assessment: Baseline assessment:\nShould be done during the first 10 days of returning to school.\nBaseline activities should not be a stand-alone but be integrated with the teaching and learning process.\nShould be done informally and mostly through observation.\nThe assessment activities will focus on previous grade content.\nThe aim of the activities will be to determine the level of the learners to guide the teaching and learning process for the way forward.\nSchool Based Assessment:\nAssessment takes place on a continuous basis in the Foundation Phase.\nA bigger focus should be on formative assessment.\nBe guided by the SBA guidelines. (Rubrics and checklists are found in this guide.)\nRubrics are only suggestions.\nAssessment can only take place on content taught. Assessment items to be adjusted accordingly.\nThese are exceptional times. We would like to thank you for trying your utmost to prepare our learners.\n1",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\n2021 Annual Teaching Plan – Term 1: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 1\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n2",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Suggested Theme\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n3",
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n4",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Curriculum Coverage Tracking Date completed\nSuggested Vocabulary (Teach 4 words a day from week 3 onwards)\nSight words",
  },
  {
    term: 1,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 4,
    text: "– Begins to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Responds to simple greetings and farewells using phrases.\n– Points to objects in the classroom or in a picture in response to teacher’s instructions.\n– Names some objects in a picture or in the classroom in response to teacher’s questions.\n– Responds physically to simple oral instructions.\n– Responds to simple questions.\n– Understands and begins to use some simple language structures in context, e.g. plural forms of countable nouns.\n– Sings simple songs and does actions with guidance.\n– Joins in action rhymes and songs, doing the actions.\n– Plays language games.\nEmergent Literacy\n– Recognises some common words in our everyday environment.\n– Develops emergent literacy, for example, concepts of print through the Shared Reading activity.\nShared Reading\n– Listens to the story or non-fiction text while following the teacher and looking at the pictures.\n– Talks about the pictures using Home Language where necessary.\n– Identifies objects in the pictures.\n– Answers some simple questions with the support of the pictures.\n– Learns some oral vocabulary.\n– After repeated readings, joins in the choruses where appropriate.\n– Draws a picture capturing the story.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nTerm 1\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n5",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nTerm 1 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n45 days\n6",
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
    text: "– Segments oral sentences into individual words by clapping on each word.\n– With the teacher’s help, identifies some rhyming words in stories, songs and rhymes.\n– Begins to identify different initial sounds in words.\n– With the help of the teacher, writes a caption for his/her drawing and reads back what is written.",
  },
  {
    term: 1,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\n7",
  },
  {
    term: 1,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Requisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nExtension activities\nAssessment for learning (Informal Assessment)",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 7,
    text: "DBE workbook pages 3, 5, 6.\nDraw a picture of your school.",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 7,
    text: "DBE workbook pages 4, 6, 7.\nDraw a picture of what is inside your bag.",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "5-6",
    atpPage: 7,
    text: "DBE workbook pages 13, 14\nDraw a picture of how you feel when you are with your family.",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 7,
    text: "DBE workbook page 16, 17 and 20.\nDraw something you like doing outside.",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 7,
    text: "DBE workbook 22, 23, 24.\nDraw something you wear when you play outside.",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 7,
    text: "DBE workbook pages 25, 26 and 27\nDraw a picture of a time when you felt real mad.",
  },
  {
    term: 1,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 7,
    text: "DBE workbook pages 28, 29, 31\nDraw a picture of a time when you felt excited.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "2",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "3",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "4",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "5",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "6",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "7",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "8",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "9",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Requisite Pre- Knowledge",
    weeks: "10",
    atpPage: 7,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 7,
    text: "Big books\nFlash cards\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 7,
    text: "Big books\nFlash cards Pictures Posters\nReaders\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4",
    atpPage: 7,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "5",
    atpPage: 7,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6",
    atpPage: 7,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "7",
    atpPage: 7,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8",
    atpPage: 7,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "9",
    atpPage: 7,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 7,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 1,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 7,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.\n– Use a checklist for assessment for learning (Informal Assessment)",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nASSESSMENT: TERM 1\nPROGRAMME OF ASSESSMENT:\nComponent What skills will be assessed Form of Assessment tool Score Date to be Date completed\nassessment (Suggestion) completed\nListening  Points to and name some objects in the classroom or in a picture in response to teacher’s instructions Observation/ Rubric 7 By week 9\nand  Responds to a simple question practical and Oral\n7\nSpeaking\n Responds to simple greetings Checklist n/a\n Sings simple songs and does action rhymes\n Make simple requests\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. By week 9 you should be able to complete the checklist and score\neach learner on 2 skills according to the rubric. On SASAMS we enter 1 score for listening and speaking\nPhonics Reproduces sound patterns using environmental sounds Observation/ Rubric 7 By week 9\npractical & Oral\nOral  Begins to identify different initial sounds in words. Checklist n/a\n Identifies some rhyming words in stories , songs, poems and rhymes.\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Oral Phonic skills will be observed and assessed during daily lessons\nactivities. By week 9 you should be able to score each learner accordingly using the attached checklist and rubric. On SASAMS we enter 1 score for Phonics\nReading  Answers simple oral questions about a story Observation & Oral Rubric / Checklist 7 By week 9\nOral\n Joins in choruses after repeated readings of a text\n Identifies people, animals and objects in the illustrations ( Big Book/ Poster)\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Learners will be observed and assessed on these reading skills during\nyour daily class activities and by week 9 you should be able to score each child according the rubric. On SASAMS we enter 1 score for listening and speaking\nWriting  Draws a picture for a story that is told Written Classwork book n/a By week 9\n Copies a caption for a picture\nTeacher notes: Writing skills should be observed during shared reading lessons and by Week 9 you should be able to complete the checklist based on your observations. There is no formal writing activity and n recording on SASAMS.\nTOTAL SCORE: Scores will be captured on SASAMS. The score will be converted to indicate level 1-7\n8",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nASSESSMENT FOR LEARNING: CHECKLIST TO USE\nLISTENING AND SPEAKING PHONICS READING WRITING COMMENT\nt\ng n a\ni n s\nniedh\nti ssset\nendmtdg\ndaiye\neonrynBrr\nr ti uoheaou\ngcrp ( t t\nowesssc\neasrli\nlgoranap\npelro\nshansmita\nm t ti ieitu\nstimmtar\ninfno\nseoyeaatr b o\nMark with x or d i f\n√ auyhost , s a\nqdfrpexeun\no e ti eselll e o\nt n , tpiri\nranmsu _ u d t\ndegraoertp\negooeheaa\nnldnftce\nopnishoptsic\no p r\npmoosscsnoa\nsistsiar\ns e , ngesPo\neasfi s i fi s s\nrnsinit / d e\neidtesitckwli\nnkggnri ndneoop\nanreiaejat\naieoooboro\nCMSBwdtedBDsC\nIsJrIoi\nLearner’s names\nASSESSMENT OF LEARNING: SCORESHEET\nLISTENING AND SPEAKING PHONICS READING Comment\nIdentifies and names Responds to simple Total Reproduces sound Listens to and Total\nitems in a familiar picture questions patterns using answers questions\nenvironmental sound related to a story\npatterns\nDATE\nSCORE 7 7 14 7 7 14\nNAMES OF\nLEARNERS\n1\n2\n3\n4\n5\n9",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nRUBRIC EXAMPLES:\nLISTENING & SPEAKING RUBRIC\nOBJECTIVE 1. Learner identifies and names items in a familiar picture.\n2. Learners respond to a simple question.\nIMPLEMENTATION 1. Week 7 or 8 when the learners are settled and writing.\n2. Week 7 or 8 Oral: Daily question.\nACTIVITY 1 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nSettle the class to complete a written activity. The learner can correctly point to one of The learner can correctly point to both of The learner can correctly point to both of The learner can correctly point to both of\nThen, call individual learners to your desk. Use a picture from the items named by the teacher. The the items named by the teacher. The the items named by the teacher. The the items named by the teacher. The\nthe big book story for the week, or from the DBE Workbook. learner cannot name either of the items learner cannot name either of the items learner correctly names one of the items learner correctly names both of the items\nFirst, ask the learner to point to 2 items that you name. Next, that the teacher points to. that the teacher points to. that the teacher points to. that the teacher points to.\nask the learner to name 2 items that you point to.\nACTIVITY 2 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nComplete this during the oral daily question activity. Follow the The learner cannot answer the question The learner answers the question with The learner answers the question The learner answers the question\nroutine of calling one group per day to answer a theme-related without total support from the teacher. some support from the teacher. independently, but is hesitant or very independently, clearly and confidently.\nquestion. Listen carefully as each learner answers the quiet.\nquestion.\nCALCULATION\n Add each learner’s totals out of 7 for the two activities, to get a total out of 14.\n Divide by 2 to get a rating from 1-7 to record on the report.\nREADING & PHONICS RUBRIC\nOBJECTIVE 1. Learner reproduces sound patterns using environmental sounds.\n2. Learner listens to and answers questions related to a story.\nIMPLEMENTATION 1. Week 7 or 8 phonics\n2. Week 7 or 8 Shared Reading\nACTIVITY 1 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nGo around the room during phonics and complete this activity The learner cannot correctly reproduce The learner can correctly reproduce only The learner can correctly reproduce both The learner can correctly reproduce both\nwith small groups of learners. Tell learners to listen as you the sound patterns, both in terms of one sound pattern, or the struggles with sound patterns, but struggles with the sound patterns, with the correct rhythm.\nmake a ‘sound pattern’, for example: clap clap click click stamp sounds and rhythm. the rhythm on both sound patterns. rhythm on occasion.\nclick. Then, ask the learners to repeat the sound pattern.\nListen and watch carefully. Do 2 sound patterns with each\ngroup.\nACTIVITY 1 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nOnce you have read the big book story to learners, ask The learner cannot answer the question The learner answers the question with The learner answers the question The learner answers the question\nindividual learners a basic recall question about the story. without total support from the teacher. some support from the teacher. independently, but is hesitant or very independently, clearly and confidently.\nListen carefully to the answers. quiet.\nCALCULATION\n Add each learner’s totals out of 7 for the two activities, to get a total out of 14.\n Divide by 2 to get a rating from 1-7 to record on the report.\n10",
  },
  {
    term: 1,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 1\nOVERVIEW OF FOUNDATION PHASE PHONICS\nGRADE 1 GRADE 2 GRADE 3\nTHEME PHONICS THEME PHONICS THEME PHONICS\nT1 WK 1\nORIENTATION\nT1 WK 2\nCONSOLIDATION PROGRAMME & BASELINE\nT1 WK 3 Environmental sounds CONSOLIDATION PROGRAMME & BASELINE\nWe go to school ASSESSMENT\nT1 WK 4 Environmental sounds ASSESSMENT Revision of oo oa ee br dr fl sl cl pl gr tr\nj,w, r, at words/ an words\nT1 WK 5 Environmental sounds\nMy family\nT1 WK 6 a\nT1 WK 7 s e -sh\nWe play outside Celebrating birthdays What is friendship?\nT1 WK 8 t i -ch\nT1 WK 9 p o -th\nWe have feelings Getting around Determination\nT1 WK 10 revision u wh\nT2 WK 1 i Revise: e i an u-e\nFriends Helping our friends Me and my siblings\nT2 WK 2 n Revise o/u / at oo\nT2 WK 3 m y ea\nGrowing things Setting goals Practice makes perfect!\nT2 WK 4 h s oa\nT2 WK 5 o long /short Families caring for each ng/nk\nAnimals We have feelings!\nT2 WK 6 b long /short other ch/cl\nT2 WK 7 c ed a-e\nSports and games Making mistakes Bullying\nT2 WK 8 k ing i-e\nT2 WK 9 e Being safe and Revision o-e\nThe three little pigs We are writers\nT2 WK 10 revision responsible Revision u-e\nT2 WK 11 Revision\nT3 WK 1 ck sp ai\nAll around town Traditions Compassion\nT3 WK 2 g sh- ay\nT3 WK 3 d -sh oi\nWorking together Community Honesty\nT3 WK 4 u th ou\nT3 WK 5 r Word families oy\nAll about clothes Creative thinking Solving problems\nT3 WK 6 f ch, ed str\nT3 WK 7 l th tch\nReading is fun Healthy eating Learning new things\nT3 WK 8 plurals s sl-ing nch\nT3 WK 9 Keeping our bodies plurals es oo ph/ff\nWorried and afraid Identities\nT3 WK 10 healthy and safe Revision ch-ed ss/ll\nT3 WK 11 Revision\nT4 WK 1 j fl- ar /er\nProblem solving Solving problems The power of education\nT4 WK 2 v sl- ir/or\nT4 WK 3 w cl ur\nWe grow and change Historical figures Calm and relaxed\nT4 WK 4 x br spr\nT4 WK 5 y oo str\nOur living history Bullying & appearance Grief\nT4 WK 6 Revision ee dr\nT4 WK 7 Plurals -s and -es Using technology for Revision Revision\nScience is fun! History\nT4 WK 8 Plurals -s and -es good Assessment -tch\nT4 WK 9 PREPARATION FOR 2022 Revision Revision Suffixes\nT4 WK 10 Revision Revision Revision\n11",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 or 2023/24 Annual Teaching Plan for English First Additional Language Grade 1 was on the DBE website in December 2026. The most recent official plan is the 2021 revised plan (written for the years of catching up after COVID-19), so it is used here and clearly labelled. Is this what schools use in 2026?",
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
