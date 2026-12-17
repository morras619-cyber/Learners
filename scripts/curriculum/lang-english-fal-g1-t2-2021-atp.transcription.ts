/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 1, Term 2
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_1_Term_2.pdf.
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
    "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 1, Term 2",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_1_Term_2.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G1-T2-01",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "1",
    objectives: [
      { concept: "Week 1", text: "Friends", atpPage: 1 },
      { concept: "Week 2", text: "Friends", atpPage: 1 },
      { concept: "Week 3", text: "Growing things", atpPage: 1 },
      { concept: "Week 4", text: "Growing things", atpPage: 1 },
      { concept: "Week 5", text: "Animals", atpPage: 1 },
      { concept: "Week 6", text: "Animals", atpPage: 1 },
      { concept: "Week 7", text: "Sports and Games", atpPage: 1 },
      { concept: "Week 8", text: "Sports and Games", atpPage: 1 },
      { concept: "Week 9", text: "The three little pigs", atpPage: 1 },
      { concept: "Week 10", text: "The three little pigs", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T2-02",
    term: 2,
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
        text: "Lyrics | Actions\nIf you want to be a friend, clap your hands | Clap twice\nIf you want to be a friend, clap your hands | Clap twice\nA friend is someone who is always kind to you\nIf you want to be a friend, clap your hands | Clap twice",
        atpPage: 1,
      },
      {
        concept: "Week 2 (Song/ Rhyme)",
        text: "Lyrics | Actions\nMake new friends | Point to the person left of you\nBut keep the old. | Point to the person to the right of you\nOne is silver.\nAnd the other gold.",
        atpPage: 1,
      },
      {
        concept: "Week 3 (Song/ Rhyme)",
        text: "Lyrics | Actions\nThis is my garden.\nI plant it with care.\nHere are the seeds. | Hold out your hand, pretend you are holding seeds.\nI’ll plant it there. | Pretend to push seeds into the soil.\nThe sun will shine | Make your arms into a round sun above your head.\nThe rain will fall. | Pretend your fingers are falling rain.\nThe seeds will | Use your fingers to make a",
        atpPage: 1,
      },
      {
        concept: "Week 4 (Song/ Rhyme)",
        text: "Lyrics | Actions\nHere is a little seed. | Pretend to hold a tiny seed\nIn the dark, dark ground! | Bend over and touch the ground\nOut comes the warm sun | Make your arms into a round sun above your head\nYellow and round! | Pretend to push the seeds into the soil.\nDown comes the rain, | Pretend your fingers are falling rain.\nWet and slow. | Pretend your fingers are falling rain.",
        atpPage: 1,
      },
      {
        concept: "Week 5 (Song/ Rhyme)",
        text: "Lyrics | Actions\nElephants have rough , grey skin. | Rub your hand, pretend to have rough skin.\nZebras have stripes from their toes to chin. | Point to your toes and chin.\nRabbits hop and have big bushy tails. | Make your hands into a bushy tail.\nLions have long and very sharp nails | Show your fingers like claws.",
        atpPage: 1,
      },
      {
        concept: "Week 6 (Song/ Rhyme)",
        text: "Lyrics | Actions\nThis is the way we mild the cow, | Pretend to milk the cow\nMilk the cow, | Pretend to milk the cow\nMilk the cow, | Pretend to milk the cow\nThis is the way we mild the cow, early in the morning. | Point to the clock.\nThis is the way we feed the chickens | Pretend to throw seeds on the ground.\nFeed the chickens, | Pretend to throw seeds on the ground.\nFeed the chickens, | Pretend to throw seeds on the ground.",
        atpPage: 1,
      },
      {
        concept: "Week 7 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI’m out on the field, my shoes tied, tied tight! | Pretend to tie your shoes.\nI run so fast. I’m out of sight! | Run in place, fast!\nI kick the ball to the left, | Kick your left foot\nI kick the ball to the right! | Kick your right foot\nI play soccer all day. | Hold your hands over your hand like a sunshine\nAnd I play soccer all night! | Put your hands under your head like you are sleeping.",
        atpPage: 1,
      },
      {
        concept: "Week 8 (Song/ Rhyme)",
        text: "Lyrics | Actions\nFasten your laces, | Pretend to tie your shoes.\nToes behind the line! | Line your feet up.\nIt’s athletics time!\nIt’s time to race. | Look to people on your left and right\nLet’s have some fun.\nOn your marks, get set, ready! | Put one knee on the ground, like you’re ready to race\nLet’s run, run, run. | Run in place",
        atpPage: 1,
      },
      {
        concept: "Week 9 (Song/ Rhyme)",
        text: "Lyrics | Actions\nLittle pigs, little pigs, let me in! | Knock on somethi ng (like a desk)\nNot by the hairs of our chinny chin chins! | Shake your finger ‘no’\nThen I’ll huff and I’ll puff and I’ll blow your house in! | Blow",
        atpPage: 1,
      },
      {
        concept: "Week 10 (Song/ Rhyme)",
        text: "Lyrics | Actions\nLittle mouse, little mouse, let me in! | Knock on something (like a desk)\nNot by the whisker s on my chinny- chin- chin! | Shake your finger ‘no’\nThen I’ll whack, and I’ll smack, and I’ll crack your house down! | Smack your hand against the desk",
        atpPage: 1,
      },
      {
        concept: "Week 1 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Question of the day)",
        text: "Adapt the question to suit your theme; for example, “Did you ever had an argument with your friend? “",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Question of the day)",
        text: "sprout. | little sprout.\nAnd grow up tall! | Use your arms to show how the plant is growing tall.\nAdapt the question to be related to your theme and vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Question of the day)",
        text: "Up comes the little seed- | Use your fingers to make a little sprout\nGrow, grow , grow | Use your arms to show the plant is growing tall.\nAdapt the question to be related to your theme and vocabulary taught for the week",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Question of the day)",
        text: "Adapt the question to relate to your theme for example. Which animal do you like? A zebra with stripes or a leopard with spots?",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Question of the day)",
        text: "This is the way we feed the chicken, early in the morning. | Point to the clock.\nAdapt the question to relate to your theme .",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Question of the day)",
        text: "Adapt the question to relate to your theme .",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Question of the day)",
        text: "Adapt the question to relate to your theme .",
        atpPage: 2,
      },
      {
        concept: "Week 9 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "friend, friends, talk, play, alone, meet, shy, friendly, tripped, laugh, joke, joking, share, give , kind, unkind, park, playground, home , slide",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "mean, nice, argue, argument, talent, drama, maths, sports, ground, fun, tell, secret, jealous, proud, race, trophy, apologise, sorry, card, draw",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "seed, grow, wheat, plant, sunshine, soil, water, rain, help, cut, grind, bake, meal, flour, bread, pap, share, work, alone, together",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "garden, tomatoes, carrots, cabbage, spinach, bed, worm, seedling, dig, replant, raised, bed",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "stripes. spots, leopard, zebra, fur, soft, lion, rabbit, claw, sharp, teeth, scary, skin, rough, elephant, snake, bushy, tail, long, short",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "short, milk, cow, feed, chicken, horse, carrot, farmer, sheep, peep, snort, chick, pig, maize, lost, cry, goat, horn, sheep, tractor",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "ball, kick, practise, catch, field, street, day, night, high, low. fence, flew, team, teammate, cricket, netball, surprised, scared, flying, air",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "throw, hit, duck, tins, stack, tower, topple, rule, point, goal, score, win",
        atpPage: 2,
      },
      {
        concept: "Week 9 (Suggested)",
        text: "house, grass, sticks, bricks, afraid, wolf, chase, blow, character, first, second, third, down, up, huff, puff, story, door, knock, yell",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Suggested)",
        text: "nest, strong, reed, rock, snake, tail, scary, slithering, mice, mouse, whiskers, squeak, destroy, destroyed, swallow, gulp, whack, smack, warn, warning",
        atpPage: 2,
      },
      { concept: "Week 1 (Sight words)", text: "my, very, good , friend", atpPage: 2 },
      { concept: "Week 2 (Sight words)", text: "they, are, and , love", atpPage: 2 },
      { concept: "Week 3 (Sight words)", text: "there, little ,red, hen", atpPage: 2 },
      { concept: "Week 4 (Sight words)", text: "saw, didn’t , that, worm", atpPage: 2 },
      { concept: "Week 5 (Sight words)", text: "see, some, pretty, birds", atpPage: 2 },
      { concept: "Week 6 (Sight words)", text: "can small, pig, cow", atpPage: 2 },
      { concept: "Week 7 (Sight words)", text: "do, want, with, me", atpPage: 2 },
      { concept: "Week 8 (Sight words)", text: "what, game, should, today", atpPage: 2 },
      { concept: "Week 9 (Sight words)", text: "think, three, pigs, funny", atpPage: 2 },
      { concept: "Week 10 (Sight words)", text: "read, all , about mice", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T2-03",
    term: 2,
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
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity",
        atpPage: 3,
      },
      {
        concept: "Week 3",
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity\n(Learners recount a part of the story they liked most.)",
        atpPage: 3,
      },
      {
        concept: "Week 4",
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity\n(Learners recount a part of the story they liked most.)",
        atpPage: 3,
      },
      {
        concept: "Week 5",
        text: "Monday: Pre read activity\nTuesday: First read (Visualise)\nWednesday: Story illustration\nThursday: Second read (Inferences)\nFriday: Post read activity\n(Learners recount a part of the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 6",
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity\n(Recount one thing you remember from the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 7",
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity (Recount/Act out a part of the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 8",
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity (Recount/Act out the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 9",
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity: (Recount/Act out the story)",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "Monday: Pre read activity\nTuesday: First read\nWednesday: Story illustration\nThursday: Second read\nFriday: Post read activity\n(Recount the story)",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T2-04",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "4",
    objectives: [
      {
        concept: "Week 1",
        text: "Do revision of sounds taught in term 1 on the first two days i it, sit, pit, tip, sip, pip\nRemind learners that we have learned the sounds p and i…… Learners differentiate between the two sounds.\nSegments oral sentences into individual words.",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "Do revision of sounds taught n nap, nip, nit, pin, tin, sin\nDifferentiate between i and n\nSegments oral sentences into individual words.",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "Review past sounds and words. m mat, man, mam, mop, met, men\nDifferentiate between m and n\nSegments oral sentences into individual words.",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "Review past sounds and words h hut, hen, his, hat, has, hit, ham\nDifferentiate between d and h\nClaps out syllables in familiar words, e.g. sight words.",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "Review past sounds and words o on, mop, top, pot, not, dot, cot\nDifferentiate between d and o\nClaps out syllables in familiar words, e.g. sight words.",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "Review past sounds and words b bed, bat, beg, bin, bun\nDifferentiate between b and h\nIdentifies rhyming words.",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "Review past sounds and words c cat, cop, cot, cap, can\nDifferentiate between c and o\nIdentifies rhyming words.",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "Review past sounds and words k kin, kit, kid\nDifferentiate between o and k\nIdentify different initial sounds, e.g. names of peers/objects.",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "Review past sounds and words e set, net, pet, met, get ten, pen, men\nDifferentiate between k and e\nIdentify different initial sounds, e.g. names of peers/objects.",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "Review past sounds and words\nRevision (a, s, t, p, i, n, d, f, k, c, e, o)\nShow learners how to build CVC words with sounds taught f-i-n c-a-t s-i-t\nDifferentiate between d and f\nSegmenting and blending of words.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T2-05",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "4",
    note: "Remember to model the writing on the board first……….",
    objectives: [
      {
        concept: "Week 1",
        text: "My friend is…………\nLearners draw themselves with their best friend.",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "We like to………..\nLearners draw something they like to do with their friends.",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "I want to grow……..\nLearners draw something they would like to grow",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "My garden is full of………\nLearners draw their garden.",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "I want to see…………\nLearners draw a wild animal that they would like to see.",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "My favourite animal is…\nLearners draw their favourite animal.",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "I want to play……\nLearners draw a sport they like to play.",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "I play games with……..\nLearners draw with who they would like to play games.",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "I want to build……..\nLearners draw the house they want to build.",
        atpPage: 4,
      },
      { concept: "Week 10", text: "The three little……..and the big bad ……….", atpPage: 4 },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 1,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 2\n2021 Annual Teaching Plan – Term 2: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 1\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n1",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 1,
    text: "Suggested Theme\nCAPS Topic\nCore Concepts, Skills and Values\nSong/ Rhyme",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n2",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Curriculum Coverage Tracking Date completed\nQuestion of the day\nSuggested Vocabulary (Teach 4 words a day)\nSight words",
  },
  {
    term: 2,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 2,
    text: "– Begins to develop an oral (listening and speaking) vocabulary using themes.\n– Responds to simple greetings and farewells, using phrases.\n– Makes simple requests.\n– Points to objects in the classroom or in a picture in response to teacher’s instructions.\n– Names some objects in a picture or in the classroom in response to teacher’s questions.\n– Responds physically to simple oral instructions.\n– Responds to simple questions.\n– Understands and begins to use some simple language structures in context: simple present tense.\n– Sings simple songs/action rhymes and does the actions.\n– Plays language games.\nEmergent Literacy\n– Recognises some common words in our everyday environment.\n– Develops emergent literacy, for example, concepts of print through the Shared Reading activity.\nShared Reading\n– Listens to the story or non-fiction text while following the teacher and looking at the pictures.\n– Talks about the pictures using Home Language where necessary.\n– Identifies objects in the pictures.\n– Answers some simple questions with the support of the pictures.\n– Learns some oral vocabulary.\n– After repeated readings, joins in the choruses where appropriate.\n– Acts out the story using some of the dialogue.\n– Draws a picture capturing the story.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n3",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n4",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Curriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 2,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 4,
    text: "– Segments oral sentences into individual words by clapping on each word.\n– Claps out the syllables in familiar words.\n– With the teacher’s help, identifies some rhyming words in stories, songs and rhymes.\n– Begins to identify different initial sounds in words.\n– With the help of the teacher, writes a caption for his/her drawing and reads back what is written.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 2\n5",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Extension activities\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 5,
    text: "DBE Workbook 1 pages 49, 50 and 51\nDraw a picture of your best friend",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 5,
    text: "DBE Workbook 1 pages 52, 53, 54\nDraw a picture of how you feel when you spend time with friends.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 5,
    text: "DBE Workbook 1 pages 54, 55, 56\nDraw a picture of something that grows.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 5,
    text: "DBE Workbook pages 58 and 59\nDraw something you want to grow at home.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 5,
    text: "DBE Workbook pages 60 and 61\nDraw your favourite wild animal.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 5,
    text: "DBE Workbook pages 62, 63 and 64\nDraw your favourite farm animal.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 5,
    text: "DBE Workbook pages 65 and 66\nDraw a sport you like to play.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 5,
    text: "DBE Workbook pages 68, 69 and 70.\nDraw a sport you like to play.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 5,
    text: "DBE Workbook pages 70, 72 and 73.\nDraw a picture of the three little pigs.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 5,
    text: "DBE workbook pages 74,75 and 76.\nDraw a picture of three little mice.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "1",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "2",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "3",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "4",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "5",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "6",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "7",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "8",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "9",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "10",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures Posters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 5,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "5",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6",
    atpPage: 5,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "7",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "9",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 2,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 5,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 2\nASSESSMENT: TERM 2\nPROGRAMME OF ASSESSMENT:\nComponent What skills will be assessed Form of Assessment tool Score Date to be Date completed\nassessment (Suggestion) completed\nListening  Responds to simple questions and responds to oral instructions. Observation/ Rubric 10 By week 9\nand  Points to and name some objects in the classroom or in a picture in response to teacher’s instructions. practical and Oral\nSpeaking  Demonstrates understanding of the oral vocabulary taught during the term, e.g. responding to simple Checklist n/a\ngreetings and farewells.\n Sings songs and does action rhymes.\n Expresses self in simple ways by using short phrases & vocabulary taught.\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. By week 9 you should be able to complete the checklist and score\neach learner on 2 skills according to the rubric. On SASAMS we enter 1 score for listening and speaking\nPhonics  Claps out the syllables in familiar words. Observation/ Rubric 5 By week 9\npractical & Oral\nOral  Segments oral sentences into individual words Checklist n/a\n Identifies some rhyming words in stories, songs and rhymes\n Identify different initial sounds in words\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Oral Phonic skills will be observed and assessed during daily lessons\nactivities. By week 9 you should be able to score each learner accordingly using the attached checklist and rubric. On SASAMS we enter 1 score for Phonics\nReading  Listens and responds to a story that is told and read Observation & Oral Rubric 10 By week 9\nOral  Joins in choruses after repeated readings of a text\n Answers simple oral questions about a story / non -fiction text. Checklist n/a\n Demonstrates understanding of the vocabulary in the story by pointing to objects in pictures in response to the\nteacher’s instructions\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Learners will be observed and assessed on these reading skills during\nyour daily class activities and by week 9 you should be able to score each child according the rubric. On SASAMS we enter 1 score for listening and speaking\nWriting  Copies a caption for a picture that he/she has drawn and reads back what is written Written Classwork book n/a By week 9\nTeacher notes: Writing skills should be observed during shared reading lessons and by Week 9 you should be able to complete the checklist based on your observations. There is no formal writing activity and n recording on SASAMS.\nTOTAL SCORE: Scores will be captured on SASAMS. The score will be converted to indicate level 1-7\n6",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 2\nASSESSMENT FOR LEARNING: CHECKLIST TO USE\nLISTENING AND SPEAKING PHONICS READING WRITING COMMENT\nMark with x or √ , g s\no a\nm n . d t t\nritru\neenshoet -\ntsougno\nhgiuwhibntk\ntentyntooac\nfhicbanifpaha\notationt\ntessysb\nggesyosdgnae\neyrtdrbrs\nnnraannonorud\niigoliiyti o\ndrdwuuwsdrsta\nnuebsoenos ) ic e\ndldeegtnedpr\naplacsmasoua\nttnpcnlnytiqad\nshmaoaisete\nrgimeimhralrrn\nessivttrehrara\ndusniydttro\naogdnhdnsoofn\nnttnnne . irnnin\nuisstuudw\nygofaldneayll eloa\nsrnslesriloin\naisesarmsapttr\neldleerorgelempde\ntullsoeotuhis a t\nanepswfsnati ) c s it\nrbowsaslif orbsttar\ntapmertadsstanaxaw\nsceishnscisheh\nnsrssseuye , nsrttss\noeaepdffi sote ( e i\novrfsetmiti ti eovcwneh\nmgmrrvnnimyoist\nl . dpogirlesrip / a\neagnyxedeeoeajnotoh\nr . nihhnddtrbtce\nDoeaSrEsSiIIsDooAsfi C h w\nLearner’s names\nASSESSMENT OF LEARNING: SCORESHEET\nLISTENING AND SPEAKING PHONICS READING Comment\nt\no r\nooax\ntende\nt d\nsmmioat\ndenterd\no o s . s a\nnssaesren\nonltf\neornddfoa\nesogba\nlppoanng\npsmsinoas\nstill s g n\nm e . aacnype\nrsledni\ninncrues . slsid\nsdrtseoud\nodenterta\noniissdrae\ntatnhnihrdsoe\ncateiLtoihrR\nssurgtn\ndrnusruwatcr\nntoi ’ nads\nnttroiorneoc\nosscefshif\noinstikantti\nptitcphlasli saln\nsnecapieyea\nseliatetrnto\neajapamsoiph\nurobolioo\nRPneSCateP\nqooitTfLsJrT\nDATE\nSCORE 5 5 10 5 5 5 15\nNAMES OF\nLEARNERS\n1\n2\n3\n4\n5\n7",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 2\nRUBRIC EXAMPLES:\n8",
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
