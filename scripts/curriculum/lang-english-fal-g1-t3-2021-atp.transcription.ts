/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 1, Term 3
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_1_Term_3.pdf.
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
    "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 1, Term 3",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_1_Term_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G1-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "1",
    objectives: [
      { concept: "Week 1", text: "All around town", atpPage: 1 },
      { concept: "Week 2", text: "All around town", atpPage: 1 },
      { concept: "Week 3", text: "Working together", atpPage: 1 },
      { concept: "Week 4", text: "Working together", atpPage: 1 },
      { concept: "Week 5", text: "Clothes", atpPage: 1 },
      { concept: "Week 6", text: "Clothes", atpPage: 1 },
      { concept: "Week 7", text: "Reading is fun", atpPage: 1 },
      { concept: "Week 8", text: "Reading is fun", atpPage: 1 },
      { concept: "Week 9", text: "Keeping our bodies healthy and safe", atpPage: 1 },
      { concept: "Week 10", text: "Keeping our bodies healthy and safe", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "1-2",
    note: "– Start with a greeting\n– Song/rhyme\n– An open-ended question (question with no wrong answer)\n– Vocabulary of the day and sight words",
    objectives: [
      { concept: "Week 1", text: "Greeting", atpPage: 1 },
      { concept: "Week 2", text: "Greeting", atpPage: 1 },
      { concept: "Week 3", text: "Greeting", atpPage: 1 },
      { concept: "Week 4", text: "Greeting", atpPage: 1 },
      { concept: "Week 5", text: "Greeting", atpPage: 1 },
      { concept: "Week 6", text: "Greeting", atpPage: 1 },
      { concept: "Week 7", text: "Greeting", atpPage: 1 },
      { concept: "Week 8", text: "Greeting", atpPage: 1 },
      { concept: "Week 9", text: "Greeting", atpPage: 1 },
      { concept: "Week 10", text: "Greeting", atpPage: 1 },
      {
        concept: "Week 1 (Song/ Rhyme)",
        text: "Lyrics | Actions\nWe’ll be going into town on the bus We’ll be going into town on the bus | Pretend to be riding in a bus\nWe’ll be going into town We’ll be going into town We’ll be going into town on the bus | Pretend to be riding in a bus\nThere are so many places we will see There are so many places will see | Put your hands on your eyes, Open your eyes wide\nThere are so many places. There are so many places we will see | Put your hands on your eyes, Open your eyes wide\nThe wheels of the bus….",
        atpPage: 1,
      },
      {
        concept: "Week 2 (Song/ Rhyme)",
        text: "Lyrics | Actions\nTurn left , turn right | Turn body to face left, then turn to face right\nGo up go down | Stand up then squat down\nTurn left turn right | Turn body to face left, then turn to face right\nCome see our town\nTurn left turn right | Turn body to face left, then turn to face right\nGo up go down | Stand up then squat down\nTurn left turn right | Turn body to face left, then turn to face right\nTo the library in town",
        atpPage: 1,
      },
      {
        concept: "Week 3 (Song/ Rhyme)",
        text: "Lyrics | Actions\nThe more we work together, together, together | Point to your friends\nThe more we work together, the better it’ll be! | Point to your friends\nThe more we help each other, each other, each other | Point to your friends\nThe more we help each other, the better it’ll be! | Give thumbs up and a smile",
        atpPage: 1,
      },
      {
        concept: "Week 4 (Song/ Rhyme)",
        text: "Lyrics | Actions\nIf we work together | Point to your friend\nIf we try our best\nWe will get it done | Throw your arms up and jump up in the air\nAnd we can rest | Pretend to relax",
        atpPage: 1,
      },
      {
        concept: "Week 5 (Song/ Rhyme)",
        text: "Lyrics | Actions\nChildren with a white shirt Children with a white shirt\nPlease stand up Please stand up | Stand\nClap your hands and turn around Clap your hands and turn around | Clap your hands and turn around\nThen sit down Then sit down | Sit down.",
        atpPage: 1,
      },
      {
        concept: "Week 6 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI am special and I’m one of a kind | Hug yourself\nAnother one like me you’ll never find! | Shake your index finger\nYou be you, and I’ll be me | Point to your friend, point to yourself\nThat’s the way it should be! | Thumbs up",
        atpPage: 1,
      },
      {
        concept: "Week 7 (Song/ Rhyme)",
        text: "Lyrics | Actions\nStories are such fun | Smile and nod your head\nThis I know is true | Hold up your thumbs\nTo the library I’ll run | Pretend to run\nFor a book to read with you! | Point to a friend and smile",
        atpPage: 1,
      },
      {
        concept: "Week 8 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI can learn some words by sight | Hold your hand above your eyes\nPractice ‘til I get them right | Pretend to read a book\nI can sound some words out | Pretend to point at sounds\nThink of what the story is about! | Hold your finger to your head",
        atpPage: 1,
      },
      {
        concept: "Week 9 (Song/ Rhyme)",
        text: "Lyrics | Actions\nRide ride ride your bike | Pretend to ride a bike\nAll around the town | Pretend to ride a bike\nDon’t forget to wear your helmet | Pretend to put on a helmet\nSo you’re safe if you fall down!",
        atpPage: 1,
      },
      {
        concept: "Week 10 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI may be young | Point to yoursel f\nI may be small | Pinch your fingers together\nBut this is my body | Point to yourself\nI am in charge of it all | Point to yourself\nIf someone does something I don’t like | Wave your index finger\nI must tell someone, it’s my right! | Point to yourself",
        atpPage: 1,
      },
      {
        concept: "Week 1 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Question of the day)",
        text: "Adapt the question to suit your theme.",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Question of the day)",
        text: "Adapt the question to relate to your theme for example. Which animal do you like? A zebra with stripes or a leopard with spots?",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Question of the day)",
        text: "Adapt the question to relate to your theme.",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Question of the day)",
        text: "Adapt the question to relate to your theme.",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Question of the day)",
        text: "Adapt the question to relate to your theme.",
        atpPage: 2,
      },
      {
        concept: "Week 9 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "taxi, passenger, town, street, bus stop, school, clinic, important, drive, driver, drove, hurry, petrol, full, empty, petrol station, walk, by foot, path, sidewalk",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "safe, safer, unsafe, home, together, alone, shop, shebeen, warn, warning, passage, between, dark, night, light, day, worried, fast, faster, run",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "work, help, class, classmate, giant, beetroot, stuck, pull, frustrated, ground, dirty, sweaty, call, family, strong, clever, right, wrong, team, teamwork",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "mess, messy, messier, clean, job, problem, scrub, carpet, fix, broken, paint, wall, pile, papers, box, recycle, gather, idea, group, queue",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "clothing, blue, red, purple, wear, boots, orange, green, dress, pants, skirt, uniform, jersey, shirt, cold, warm, rain, puddle, wet, dry",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "T-shirt, choose, pink, white, dinosaur, car, plain, buy, disagree, argue, shopping, frustrated, boy, girl, front, back, koki pen, draw, mirror, colourful",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "book, fun, read, parents, cover, story, title, author, page, turn (like to turn a page), title, page number, character, picture, words, interesting, gift, in love, dream, carry",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "newspaper, comics, Bible, difficult, story, phone, app, download, bored, boring, search, exciting, aloud, share, silent, noise, data, free, language, airtime",
        atpPage: 2,
      },
      {
        concept: "Week 9 (Suggested)",
        text: "body, helmet, bike, bicycle, crash, broken, bone, rock, hurt, head, fall, protect, wash, seatbelt, sick, healthy, sleep, tired, awake, brain",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Suggested)",
        text: "uncomfortable, secret, tell, trust, brave, kiss, lips, hug, food, fruit, vegetable, many, ignore, listen, feeling, shout, greet, high five, window, underneath",
        atpPage: 2,
      },
      { concept: "Week 1 (Sight words)", text: "drives, taxi, around, all", atpPage: 2 },
      { concept: "Week 2 (Sight words)", text: "together, friend, shop, sister", atpPage: 2 },
      { concept: "Week 3 (Sight words)", text: "help, here, please, dog", atpPage: 2 },
      { concept: "Week 4 (Sight words)", text: "they, work, pull, beetroot", atpPage: 2 },
      { concept: "Week 5 (Sight words)", text: "up, down, boots, in", atpPage: 2 },
      { concept: "Week 6 (Sight words)", text: "what, buy, two, shirts", atpPage: 2 },
      { concept: "Week 7 (Sight words)", text: "this, fun, book", atpPage: 2 },
      { concept: "Week 8 (Sight words)", text: "read, wants, for, books", atpPage: 2 },
      { concept: "Week 9 (Sight words)", text: "wear, ride, helmet, ride", atpPage: 2 },
      { concept: "Week 10 (Sight words)", text: "tell, mother, father, feel", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "3",
    note: "In grade 1 we do Shared Reading only.\nLet learners make predictions ( pre read) visualise, make inferences ( make a good guess) , make connections",
    objectives: [
      {
        concept: "Week 1",
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity\n(Learners recount a part of the story they liked most.)",
        atpPage: 3,
      },
      {
        concept: "Week 2",
        text: "Pre read\nFirst Read\nWednesday- Draw the story\nThursday: Second read\nFriday- Post read activity",
        atpPage: 3,
      },
      {
        concept: "Week 3",
        text: "Pre read activity\nFirst read\nWednesday: Story illustration\nSecond read\nPost read activity\n(Learners recount a part of the story they liked most.)",
        atpPage: 3,
      },
      {
        concept: "Week 4",
        text: "Pre read activity\nFirst read\nWednesday: Story illustration\nSecond read\nPost read activity\n(Learners recount a part of the story they liked most.)",
        atpPage: 3,
      },
      {
        concept: "Week 5",
        text: "Pre read activity\nFirst read (Visualise)\nLearners illustrate the story on Wednesday\nSecond read (Inferences)\nPost read activity (Learners recount/act out a part of the story.",
        atpPage: 3,
      },
      {
        concept: "Week 6",
        text: "Pre read activity\nFirst read\nLearners illustrate the story on Wednesday.\nSecond read\nPost read activity: (Recount one thing you remember from the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 7",
        text: "Pre read activity\nFirst read\nLearners illustrate the story on Wednesday.\nSecond read\nPost read activity-recount/act out a part of the story",
        atpPage: 3,
      },
      {
        concept: "Week 8",
        text: "Pre read activity\nFirst read\nLearners illustrate the story on Wednesday.\nSecond read\nPost read activity (Recount/act out the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 9",
        text: "Pre Read – Prediction\nFirst Read-\nWednesday: Story illustration\nSecond read\nPost read activity: (Recount the story)",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "Pre Read – Prediction\nFirst Read-\nWednesday: Story illustration\nSecond read\nPost read activity: (Recount the story)",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "4",
    objectives: [
      {
        concept: "Week 1",
        text: "Do revision of sounds taught in term 2 on the first two days ck sick, pack, sock, kick, sack, mock\nIntroduce the new sound and word\nRhyming words, e.g. pack/sack; sick/kick; sock/mock.",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "Review past sounds and words. g gap, gas, gel, got. gun, gum, gem\nIntroduce the sound and words\nDifferentiate between ck and g\nClap out syllables in familiar words, e.g. sight words/ words from the story.",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "Review past sounds and words. d dad, dot, dim, dog, dry, dam, dig\nIntroduce the sound and words\nClap out syllables in familiar words, e.g. sight words/ words from the story.",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "Review past sounds and words. u sun, bun, gun, hug, bug\nIntroduce the sound and words\nDo segmenting and blending\nDifferentiate between u and g\nRhyming words, e.g. sun/gun/bun; hug/bug.",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "Review past sounds and words. r red, rat, rod, rip, rag, rock, rub\nIntroduce the sound and words\nDo segmenting and blending\nDifferentiate between r and n",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "Review past sounds and words. f fat, fit, fig, fed, fin, far\nIntroduce the sound and words\nDo segmenting and blending\nDifferentiate between r and f",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "Review past sounds and words. l lip lap, lot, lad, lid, lick lock\nIntroduce the sound and words\nDo segmenting and blending\nDifferentiate between l and f",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "Review past sounds and words.\nPlurals –s e.g. books, dogs. socks, hugs, rats, figs, cats\nExplain the function of the –s\nIntroduce words and their plurals",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "Review past sounds and words.\nPlurals –es e.g. boxes, dishes, dresses, brushes, watches, glasses\nExplain the function of the –es\nIntroduce words and their plurals",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "Review past sounds and words.\nRevision ll ball, call, fall. pill, kill. Hill\nIntroduce the sound and words\nDo segmenting and blending",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T3-05",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "4",
    note: "Remember to model the writing on the board first……….",
    objectives: [
      {
        concept: "Week 1",
        text: "I like to go……\nDraw about a place you like to go in town.",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "I go to town.\nLearners draw themselves going to town.",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "I work well with,….\nLearners draw the person they like working with.",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "My friend and I……\nLearners draw about a time they worked together with their friend.",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "I love to wear….\nLearners draw something they love to wear.\nHelp learners to draw list of clothing they like to wear.",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "I want to buy……at the clothing shop!\nLearners draw something new they would like if they went to the clothing shop.\nHelp learners to draw list.",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "I want to read a story about…..\nLearners draw about a story they want to read.",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "I like to read with….\nLearners draw the person they like reading with.",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "My body is healthy when…\nLearners draw what they do to keep their bodies healthy.\nMake a list, e.g. healthy food.",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "I trust……….\nLearners draw someone they can’t trust.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 1,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 3\n2021 Annual Teaching Plan – Term 3: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 1\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n1",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 1,
    text: "Suggested Theme\nCAPS Topic\nCore Concepts, Skills and Values\nSong/ Rhyme",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n2",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Curriculum Coverage Tracking Date completed\nQuestion of the day\nSuggested Vocabulary (Teach 4 words a day)\nSight words",
  },
  {
    term: 3,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 2,
    text: "– Begins to develop an oral (listening and speaking) vocabulary using themes.\n– Responds to simple greetings and farewells, using phrases.\n– Makes simple requests.\n– Points to objects in the classroom or in a picture in response to teacher’s instructions.\n– Names some objects in a picture or in the classroom in response to teacher’s questions.\n– Responds physically to simple oral instructions.\n– Responds to simple questions asked by the teacher.\n– Understands and begins to use some simple language structures in context: few adjectives.\n– Identifies a person, animal or object from a simple oral description.\n– Sings simple songs/action rhymes and does actions.\n– Plays language games.\n– Listens to short stories or non–fiction texts told or read from a Big Book or illustrated poster\n– Answers simple literal questions about a story with short answers.\n– Names some of the things in the picture in response to questions from the teacher.\n– Begins to develop understanding and ability to use simple language structures in the context: few adjectives such as ‘big, small, little’; prepositions such as ‘in, on’; and adverbs such as ‘quickly, slowly’\n– Listens to the story or non-fiction text while following the teacher and looking at the pictures.\n– Talks about the pictures using home language where necessary\n– Identifies objects in the pictures.\n– Learns some oral vocabulary.\n– After repeated readings, joins in choruses where appropriate\n– Acts out the story using some of the dialogue\n– Draws a picture capturing the main idea of the story",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n3",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n4",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 3,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 4,
    text: "– Claps out the syllables in familiar words.\n– With the teacher’s help, identifies some rhyming words in stories, songs and rhymes.\n– Begins to identify different initial sounds in words.\n– Recognises plurals (‘s’ and ‘es’) aurally.\n– With the help of the teacher writes a caption for his/her drawing and reads back what is written\n– With the help of the teacher writes simple lists with headings.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 3\n5",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Curriculum Coverage Tracking Date completed\nExtension activities\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 5,
    text: "DBE Workbook 2 pages 2 and 3\nDraw an interesting place in your town.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 5,
    text: "DBE Workbook 2 pages 4-5\nDraw yourself going to town.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 5,
    text: "DBE Workbook 2 pages 6,7 and 8\nDraw yourself working together with your friend..",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 5,
    text: "DBE Workbook 2 pages 8,9\nDraw a picture of something you do to help your family at home.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 5,
    text: "DBE Workbook2 pages 10,11 and 12\nDraw a picture of your favourite clothes",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 5,
    text: "DBE Workbook 2 pages 13 and 14\nDraw a picture of clothes that you still want to buy.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 5,
    text: "DBE Workbook\n2 Pages 15,16,17,\nDraw a book that you still want to read.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 5,
    text: "DBE Workbook 2 Pages 19, 20 and 21.\nDraw yourself reading a book.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 5,
    text: "DBE Workbook 2 Pages 21,22 and 23\nDraw a picture of something that is safe.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 5,
    text: "DBE workbook 2 pages 24 and 25\nDraw a picture of something that is unsafe.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "1",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "2",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "3",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "4",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "5",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "6",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "7",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "8",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "9",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "10",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures Posters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 5,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "5",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6",
    atpPage: 5,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "7",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "9",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 5,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 3\nASSESSMENT: TERM 3\nPROGRAMME OF ASSESSMENT:\nComponent What skills will be assessed Form of Assessment tool Score Date to be Date completed\nassessment (Suggestion) completed\nListening  Identifies a person, animal or object from a simple oral description. Observation/ Rubric 10 By week 9\nand  Demonstrates understanding of basic oral vocabulary by pointing to and naming objects in the classroom practical and Oral\nSpeaking (posters, or in a picture in response to teacher’s instructions, etc.)\n Responds to simple greetings and farewells Checklist n/a\n Responds to simple questions and to oral instructions\n Sings songs and does action rhymes\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. By week 9 you should be able to complete the checklist and score\neach learner on 2 skills according to the rubric. On SASAMS we enter 1 score for listening and speaking\nPhonics  Recognise plurals in words (s and es) orally. Observation/ Rubric 5 By week 9\npractical & Oral\nOral  Begins to identify different initial sounds in words. Checklist n/a\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Oral Phonic skills will be observed and assessed during daily lessons\nactivities. By week 9 you should be able to score each learner accordingly using the attached checklist and rubric. On SASAMS we enter 1 score for Phonics\nReading  Answers simple questions related to a story that is read or told Observation & Oral Rubric 10\n Acts out the story using some of the dialogue\nOral  Listens and responds to a story that is told or read Checklist n/a By week 9\n Joins in choruses after repeated readings of a text.\n Identifies and names people, objects and animals in illustrations\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Learners will be observed and assessed on these reading skills during\nyour daily class activities and by week 9 you should be able to score each child according the rubric. On SASAMS we enter 1 score for listening and speaking\nWriting  Writes a simple list with a heading (3-5 words on a Topic) Written Classwork book n/a By week 9\nTeacher notes: Writing skills should be observed during shared reading lessons and by Week 9 you should be able to complete the checklist based on your observations. There is no formal writing activity and n recording on SASAMS.\nTOTAL SCORE: Scores will be captured on SASAMS. The score will be converted to indicate level 1-7\n6",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 3\nASSESSMENT FOR LEARNING: CHECKLIST TO USE\nLISTENING AND SPEAKING PHONICS READING\nWRITING COMMENT\nMark with x or\n√ y )\ns d r ) c\ns l o , r i\ngnnoteep\nnoottslto\ni i ti tdxpsT\nttsseao\necnnitoa\naeeatoePa\nerath\nrsuarpn , t n\ngqeshesiki\ne l ff dttfsowo\neoeairfodes\nllrdoyanlots\npdporsmaBsd\nywosgoir\nmdmftepaml\nnoinsnigeo\niittsisnniw\nsasniudeBl\nssesardap\nolsodran ( 5\ntltsddooeddsm -\negninthai 3\nsnsonrndnns\nwouscls (\ndeodpotddaoaoa\nnssnsti odaneteti g\nrcssnitsisn\noaeoeneansif tasi\npfsprulorsitcred\ngmriapeenett\nsdsdtgidnttjsia\nenyeseit sipsaeur\nnihnenoeihdble\nRaSRanBnaJLolWh\nriirrtIi\nLearner’s names\nASSESSMENT OF LEARNING: SCORESHEET\nLISTENING AND SPEAKING PHONICS READING Comment\ne\nh\nc t\nt i o\nc s t\na g\nebdnd\njnys\nbmilfe\nfaklotc\no . ooaaai\nrnoreln\ngtoeoe\noonrpmro\nl ti igssh\napdsSdos\nnsnP\nm ri niadr\ntloo\nicancngid\nnstiwntn\naesoeais\nrphnsea\n, degiu\nt u g\nnldyns\noanbnilyqn\nrinari\nsouyoe\nrsertld\nesrttusp\neacla\nplelespeme\nptujie\naabLehuiR\nmrbtgs\nsitaorsr\nssoitoso\nencgnulr\nfi aofgaef\nionloil\ntviodwy\nnmmlmacsa\nttsrt\neoeaoecenoo\ndraht\nrDonTRAAsT\nI f t\nDATE\nSCORE 5 5 10 5 5 5 15\nNAMES OF\nLEARNERS\n1\n2\n3\n4\n5\n7",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 3\nRUBRIC EXAMPLES:\n8",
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
