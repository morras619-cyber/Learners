/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 1, Term 4
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_1_Term_4.pdf.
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
    "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 1, Term 4",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_1_Term_4.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 1,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G1-T4-01",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "1",
    objectives: [
      { concept: "Week 1", text: "Solving problems", atpPage: 1 },
      { concept: "Week 2", text: "Solving problems", atpPage: 1 },
      { concept: "Week 3", text: "We grow and change", atpPage: 1 },
      { concept: "Week 4", text: "We grow and change", atpPage: 1 },
      { concept: "Week 5", text: "Our living history", atpPage: 1 },
      { concept: "Week 6", text: "Our living history", atpPage: 1 },
      { concept: "Week 7", text: "Science is fun", atpPage: 1 },
      { concept: "Week 8", text: "Science is fun", atpPage: 1 },
      { concept: "Week 9", text: "CONSOLIDATION AND REVISION", atpPage: 1 },
      { concept: "Week 10", text: "CONSOLIDATION AND REVISION", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T4-02",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "1-2",
    note: "– Start with a greeting\n– Song/rhyme\n– Then you do an open-ended question (question with no wrong answer)\n– Vocabulary of the day and sight words",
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
        text: "Lyrics | Actions\nEvery problem has a solution | Put your index finger in the air\nBig or small there’s a resolution! | Stretch your hands out wide, bring your hands together again\nWe solve problems every day, | --\nWhat problem have you solved today? | Turn and ask your partner",
        atpPage: 1,
      },
      {
        concept: "Week 2 (Song/ Rhyme)",
        text: "Lyrics | Actions\nIf there is a problem you need to go away | Wave your index finger\nAsk someone for help, and let them have a say. | Put your hands around your mouth\nYour teacher, grandmot her and grand- father too, | Point to your teacher\nThey’re all wise, and will surely help you! | Put your hands on the sides of your",
        atpPage: 1,
      },
      {
        concept: "Week 3 (Song/ Rhyme)",
        text: "Lyrics | Actions\nWe all grow and change every day | Clap twice\nWe all grow and change every day | Clap twice\nWhether you are short and small | Bend down low\nOr the tallest of them all | Stand on your tip toes\nWe will all grow and change every day! | Clap twice\n(Tune: If you’re happy and you know it)",
        atpPage: 1,
      },
      {
        concept: "Week 4 (Song/ Rhyme)",
        text: "Lyrics | Actions\nWe all grow | Stand on your tiptoes and stretch your arms out in the air\nThat’s life you know! | --\nClothes I wore when I was small | Pretend to put clothes on\nJust don’t fit me anymore | Wave your index finger\nWe grow and change every day | --\nSo we can be better in every way! | Thumbs up, flex your arms",
        atpPage: 1,
      },
      {
        concept: "Week 5 (Song/ Rhyme)",
        text: "Lyrics | Actions\nWhat do you know about history? | Shrug your shoulders\nThings that happened long ago! | Use your thumbs to point backward s\nWhat do you know about history? | Shrug your shoulders\nThe world has changed, don’t you know! | Nod your head up and down",
        atpPage: 1,
      },
      {
        concept: "Week 6 (Song/ Rhyme)",
        text: "Lyrics | Actions\nIf you know your family history clap your hands | Clap twice\nIf you know your family history clap your hands | Clap twice\nIf you know your family history | -\nThen things won’t be such a mystery | -\nIf you know your family history clap your hands | Clap twice",
        atpPage: 1,
      },
      {
        concept: "Week 7 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI love science | Hug yourself\nLearning somethin g new | Pretend to do some- thing with your hands\nI love science | Hug yourself\nOh don’t you! | Point at your friend",
        atpPage: 1,
      },
      {
        concept: "Week 8 (Song/ Rhyme)",
        text: "Lyrics | Actions\nRed, orange, yellow, green and blue | -\nIndigo, and you know, there is vio-let too! | -\nIt’s a rainbow, it’s a rainbow | Draw a rainbow in the air\nA beautiful rainbow in the sky | Look up to the sky\nIt’s a rainbow, it’s a rainbow | Draw a rainbow in the air\nA beautiful rainbow in the sky! | Look up to the sky",
        atpPage: 1,
      },
      {
        concept: "Weeks 9-10 (Song/ Rhyme)",
        text: "Revise all the songs and rhymes learnt this term.",
        atpPage: 1,
      },
      {
        concept: "Week 1 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week, e.g. Have you solved a problem today?\nQuestions from the Shared Reading story can be included.",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week, e.g. Who do you think is wise?\nQuestions from the Shared Reading story can be included.",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Question of the day)",
        text: "Adapt the question of the day according to the new vocabulary taught for that specific week, e.g. What can you do now that you could not do when you were a baby?\n(The answers should start with ‘I can …)",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Question of the day)",
        text: "Adapt the question of the day according to the new vocabulary taught for the week, e.g. Which season do you like best?\nQuestions from the Shared Reading story can be included.",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Question of the day)",
        text: "Adapt the question of the day according to the new vocabulary taught for the week.\nQuestions from the Shared Reading story can be included.",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Question of the day)",
        text: "Adapt the question of the day according to the new vocabulary taught for that specific day.\nQuestions from the Shared Reading story can be included.",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Question of the day)",
        text: "Adapt the question of the day according to the new vocabulary taught for that specific day.\nFormal Assessment: Questions from the Shared Reading story can be included.",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Question of the day)",
        text: "Adapt the question of the day according to the new vocabulary taught for that specific day.\nQuestions from the Shared Reading story can be included.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "problem, solve, creative, idea, paint, paintbrush, lose, find, stare, art, artist, children, fingers, leaf, leaves, bottle cap, different, buy, think, try",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "wise, argue, shout, mine, tree, mango, mangoes, shade, cut, wood, root, branch, half, fair, unfair, save, own, owner, belong, tricky",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "change, taller, smarter, kinder, boys, men, girls, women, supposed to, ignore, cry, feelings, important, free, sofa, comfortable, uncomfortable, happy, unhappy",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "season, winter, summer, spring, autumn, jacket, cold, fluffy, freezing, fit, tight, short, grow, confused, fight, stolen, thief, drawer, put on, take off, year",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "history, past, present, future, neighbour, neighbourhood, busy, quiet, tailor, barbershop, tram, mosque, synagogue, leave, destroy, bulldozer, force, memory, remember, forget, home",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "Ramadan, koekies, biscuit, tradition, fast (like when you don’t eat for a whole day), hungry, share, struggle, measure, ingredients, knead, dough, ring, sparkle, sparkly, terrible, gasp, pass down, grandmother, great-grandmother",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "science, experiment, vaccine, disease, scientist, solve, problems, fun, body, try, inject, needle, virus, small, large, amount, test, dangerous, risk, protect",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "rainbow, sky, colours, rain, sunlight, rain, raindrop, magic, curious, sun, shine, storm, scientist, laptop, computer, research, information, try, appear, disappear",
        atpPage: 2,
      },
      {
        concept: "Weeks 9-10 (Suggested)",
        text: "Revision and assessment\nOral description:\nPlay a language game – Riddles:\nI have 2 legs, wings and a beak. What am I?\nI am round and red. Sometimes, mom puts me in your lunchbox. What am I?\nUse pictures and learners describe the object in the picture to their friend/class. The friend/class guess what it is being described.",
        atpPage: 2,
      },
      { concept: "Week 1 (Sight words)", text: "can’t, find, but, it", atpPage: 2 },
      { concept: "Week 2 (Sight words)", text: "tree, mine, no, that", atpPage: 2 },
      { concept: "Week 3 (Sight words)", text: "grow, every, day, very", atpPage: 2 },
      { concept: "Week 4 (Sight words)", text: "does, not, too, small", atpPage: 2 },
      { concept: "Week 5 (Sight words)", text: "family, special, your, about", atpPage: 2 },
      { concept: "Week 6 (Sight words)", text: "mother, her, bakes, Friday", atpPage: 2 },
      { concept: "Week 7 (Sight words)", text: "milk, cows, get, sick", atpPage: 2 },
      { concept: "Week 8 (Sight words)", text: "love, loves, learn, just", atpPage: 2 },
      { concept: "Weeks 9-10 (Sight words)", text: "Revision", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T4-03",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING",
    atpPages: "3",
    note: "In grade 1 we do Shared Reading only.",
    objectives: [
      {
        concept: "Week 1",
        text: "Pre read activity - Predict\nFirst read – Make inferences\nWednesday: Story illustration\nSecond read – Make inferences\nPost read activity (Learners recount a part of the story they liked most.)",
        atpPage: 3,
      },
      {
        concept: "Week 2",
        text: "Pre read activity - Predict\nFirst read – Make evaluations (evaluate what is read and be able to justify the evaluation).\nWednesday: Story illustration\nSecond read – Make inferences\nPost read activity (Learners act out the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 3",
        text: "Pre read activity – Predict\nFirst read – Make connections (to own frame of reference)\nWednesday: Story illustration\nSecond read – Make connections\nPost read activity (Learners recount/act out the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 4",
        text: "Pre read activity - Predict\nFirst read – Visualise\nWednesday: Story illustration\nSecond read – Visualise\nPost read activity (Learners recount the story)",
        atpPage: 3,
      },
      {
        concept: "Week 5",
        text: "Pre read activity - Predict\nFirst read – Search the text (finding simple details)\nWednesday: Story illustration\nSecond read – Make inferences\nPost read activity (Learners recount/act out the story)",
        atpPage: 3,
      },
      {
        concept: "Week 6",
        text: "Pre read activity - Predict\nFirst read – Make connections\nWednesday: Story illustration\nSecond read – Make Connections\nPost read activity (Learners recount/act out the story.)",
        atpPage: 3,
      },
      {
        concept: "Week 7",
        text: "Pre read activity - Predict\nFirst read – Make evaluations\nWednesday: Story illustration\nSecond read – Make evaluations\nPost read activity\nFormal Assessment: Learners answer questions about the story.",
        atpPage: 3,
      },
      {
        concept: "Week 8",
        text: "Pre read activity - Predict\nFirst read – Make inferences\nWednesday: Story illustration\nSecond read – Make inferences\nPost read activity (Learners recount the story.)",
        atpPage: 3,
      },
      {
        concept: "Weeks 9-10",
        text: "Pre read activity - Predict\nFirst read – Make inferences\nWednesday: Story illustration\nSecond read – Make inferences\nPost read activity\n(Learners recount the story.)",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T4-04",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "4",
    objectives: [
      {
        concept: "Week 1",
        text: "Do revision of sounds taught in term 3 on the first two days. j- jog, jam, job, jug, jet\nSound differentiation\nRhyming words\nClap out syllables in words: Own name and the names of peers.",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "Do revision of previously taught sounds and words. v- vet, van, vat\nSound differentiation\nClap out syllables in words: Words from the story",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "Do revision of previously taught sounds and words. w- wag, wig, wet, wit, wall, will, well\nSound differentiation",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "Revise taught sounds and words.\n-x fox, box, fix, six, wax, fax\nSound differentiation\n.",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "Revise taught sounds and words. y- yes, yet, yes, yum, yip\nSound differentiation\nClap out syllables in words: Sight words",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "Revise taught sounds and words.\n-y my, cry, why, dry, fry, fly, sky\nSound differentiation\nRhyming words\nClap out syllables in words: Sight words",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "Revise taught sounds and words from Week 1-6.\nSound differentiation – initial sounds\nPlurals - -s; -es: Show a picture of an object and ask learners to say the plural of the word. Repeat with other pictures.",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "Revise taught sounds and words.\nSound differentiation – initial sounds\nRevise plurals\nFormal Assessment:\nClap out syllables in words: Sight words",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "Revise taught sounds and words.\nSound differentiation – initial sounds\nRhyming words\nRevise plurals",
        atpPage: 4,
      },
      { concept: "Week 10", text: "Revision of all phonics taught this year.", atpPage: 4 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G1-T4-05",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "4",
    note: "Remember to model the writing on the board first……….",
    objectives: [
      { concept: "Week 1", text: "Writing frame:\nI could not find …\nSo I …", atpPage: 4 },
      {
        concept: "Week 2",
        text: "Writing frame:\nI needed help when …\n… helped me solve the problem.",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "Writing frame:\nI feel happy and free when I…\nMy… helps me feel happy and free!",
        atpPage: 4,
      },
      { concept: "Week 4", text: "Writing frame:\nI used to wear my …\nNow it ……", atpPage: 4 },
      { concept: "Week 5", text: "Writing frame:\n1. I know that… 2. I know that…", atpPage: 4 },
      {
        concept: "Week 6",
        text: "Writing frame:\nA tradition in my family is…\nThis tradition makes me feel…",
        atpPage: 4,
      },
      { concept: "Week 7", text: "Writing frame:\nI want to invent …\nI want it to …", atpPage: 4 },
      {
        concept: "Week 8",
        text: "Writing frame:\nI feel curious about: 1. ………\n2. ………",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "Make a list of what you would like to buy for the holiday.",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "Writing frame:\nThis holiday, I am going to ……\nDraw a picture",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 1,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 4\n2021 Annual Teaching Plan – Term 4: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 1\nTerm 4 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n1",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 1,
    text: "Suggested Theme\nCAPS Topic\nCore Concepts, Skills and Values\nSong/ Rhyme",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 4\nTerm 4 Week 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n2",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Question of the day\nSuggested Vocabulary The vocabulary taught will depend on the theme that is chosen. (Teach 4 words a day)\nSight words\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 4,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 2,
    text: "– Begins to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Responds to simple greetings and farewells using phrases.\n– Makes simple requests.\n– Points to objects in the classroom or in a picture in response to teacher’s instructions.\n– Names some objects in a picture or in the classroom in response to teacher’s questions.\n– Responds physically to simple oral instructions.\n– Responds to simple questions asked by the teacher.\n– Understands and begins to use some simple language structures in context, e.g. the modal ‘can’: I can …..’\n– Identifies a person, animal or object from a simple oral description.\n– Sings simple songs and does actions with guidance.\n– Joins in action rhymes and songs, doing the actions.\n– Plays language games.\n– Recognises some common words in our everyday environment.\n– Develops emergent literacy, for example, concepts of print through the Shared Reading activity.\n– Listens to the story or non-fiction text while following the teacher and looking at the pictures.\n– Talks about the pictures using Home Language where necessary.\n– Identifies objects in the pictures.\n– Answers some simple questions with the support of the pictures.\n– Learns some oral vocabulary.\n– After repeated readings, joins in the choruses where appropriate.\n– Acts out the story using some of the dialogue.\n– Draws a picture capturing the main idea of the story or non-fiction text.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n3",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n4",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 4,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 4,
    text: "– Claps out syllables in familiar words.\n– With the teacher’s help, identifies some rhyming words in stories, songs and rhymes.\n– Begins to identify different initial sounds in words.\n– Recognises plurals (‘s’ and ‘-es) aurally.\n– With the help of the teacher, writes a caption for his/her drawing and reads back what is written.\n– With the help of the teacher writes simple lists with headings.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 4\n5",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Extension activities\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 5,
    text: "DBE workbook 2 pages 28, 29\nDraw a picture of a problem you want to solve.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 5,
    text: "DBE workbook 2 pages 30, 31, 32\nAsk your friend a question about a problem they have solved.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 5,
    text: "DBE workbook 2 pages 35, 36, 37\nDraw a picture of you have changed since you were younger,",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 5,
    text: "DBE workbook 2 pages 3 7, 38, 39, 40.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 5,
    text: "DBE workbook 2 pages 41, 42, 43 – 44\nDraw a picture of your family.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 5,
    text: "DBE workbook 2 pages 46, 47, 48\nDraw a picture of your family doing something special.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 5,
    text: "DBE workbook 2 pages: 50, 51-53, 54-55.\nDraw a picture of a science experiment.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 5,
    text: "DBE workbook 2 pages: 60-62, 63- 64, 65, 67-68",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "9-10",
    atpPage: 5,
    text: "Complete the activities in the DBE Workbook",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "1",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "2",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "3",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "4",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "5",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "6",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "7",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "8",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "9",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "10",
    atpPage: 5,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 5,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 5,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "5",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6",
    atpPage: 5,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "7",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "9",
    atpPage: 5,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 5,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 2",
  },
  {
    term: 4,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 5,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.\n– Use a checklist for assessment for learning (Informal Assessment)",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 4\nASSESSMENT: TERM 4\nPROGRAMME OF ASSESSMENT:\nComponent What skills will be assessed Form of Assessment tool Score Date to be Date completed\nassessment (Suggestion) completed\nListening  Expresses self in simple ways by using short phrases and vocabulary taught. Observation/ Rubric 7 By week 9\nand practical and Oral\n Sings simple songs and does action rhymes Checklist n/a\nSpeaking\n Points to objects in the classroom or in a picture in response to teacher’s instruction.\n Identifies a person, animal or object from a simple oral description.\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. By week 9 you should be able to complete the checklist and score\neach learner on 2 skills according to the rubric. On SASAMS we enter 1 score for listening and speaking\nPhonics  Claps out syllables in words. Observation/ Rubric 7 By week 9\npractical & Oral\nOral  Identifies different initial sounds in words. Checklist n/a\n Identifies some rhyming words in songs and rhymes.\n Recognise plurals in words (-s and -es) aurally\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Oral Phonic skills will be observed and assessed during daily lessons\nactivities. By week 9 you should be able to score each learner accordingly using the attached checklist and rubric. On SASAMS we enter 1 score for Phonics\nReading  Answers simple literal questions about a story. Observation & Rubric 7 By week 9\nOral/Practical Oral/Practical\n Listens to a story that is told or read. Checklist n/a\n Joins in choruses after repeated readings of a text\n Acts out the story using some of the dialogue\n Identifies objects in the picture\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Learners will be observed and assessed on these reading skills during\nyour daily class activities and by week 9 you should be able to score each child according the rubric. On SASAMS we enter 1 score for listening and speaking\nWriting  Draws a picture for a story that is told Written Classwork book n/a By week 9\n Copies a caption for a picture\nTeacher notes: Writing skills should be observed during shared reading lessons and by Week 9 you should be able to complete the checklist based on your observations. There is no formal writing activity and n recording on SASAMS.\nTOTAL SCORE: Scores will be captured on SASAMS. The score will be converted to indicate level 1-7\n6",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 4\nASSESSMENT FOR LEARNING: CHECKLIST TO USE\nLISTENING AND SPEAKING PHONICS READING WRITING COMMENT\n.\nd\nn r t - a e\no ’s c\nordeh\nti ennrttk\nmejinsac\ncohbiarnf . i h\nasoiosta\nocodssetb\nsrand - dseae\nr n ( l . r h\neseoournemutrs\nstiosoittud\noaltotoocyt\ndoapswdjairca\nltireispie\ncmrlr , r o r\ndeicagoaspgtp\nnensinwgonesd\nMark with x or hstitha\n√ anaeianritan\ntdnmnipsr\ns o , i y . ihdpunroa\ngnpnlstif\niathsaayon\nnssonrelsesfn\noesreaerertw\ntrroemroceo\nscryuri drtrian\neneeemleseutr\nejiplfhpoehjtpde\nlbpif orttebcat\np e . adssawoisit\nornmdeyhpcr\nm s ll oest . a\nouosissnitptesahw\nittti eseeanaeea\nsscii . irsesuuiss\nesicfafsfsgurofsei\nstputi ti ti onugti e h\ngmnrdgaerrow . i t\ntnmnrncteslnpsa\nnyiaseeen ) stotaead /\niooooesifhcirloeh\nShPnndrdwdRAAdDoCw\nriiIfIIseLcdIth\nLearner’s names\nASSESSMENT OF LEARNING: SCORESHEET\nLISTENING AND PHONICS READING Comment\nSPEAKING\nExpresses self in simple Claps out syllables in Answers simple literal\nways. words. questions about a\nstory.\nDATE\nSCORE 7 7 7\nNAMES OF\nLEARNERS\n1\n2\n3\n4\n5\n7",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 1 TERM 4\nRUBRIC EXAMPLES:\nLISTENING & SPEAKING RUBRIC\nOBJECTIVE Expresses self in simple ways.\nIMPLEMENTATION Week 7 to 8 Oral: Daily question.\nACTIVITY 1 Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nAsk the learner to recount part of his or her best big book The learner struggles to share 1-2 points The learner shares 2-3 points about the The learner shares at least 3 points about The learner shares at least 4 points about\nstory. about the story, using single words or story, using phrases. Some story specific the story, using short sentences. The the story, using complete sentences.\nphrases. Little or no story specific vocabulary is used. learner has clearly retained much of the The learner has clearly retained much of\nvocabulary is used. story specific vocabulary. the story specific vocabulary.\nREADING & PHONICS RUBRIC\nOBJECTIVE 1. Claps out syllables in words.\n2. Answers simple literal questions about a story.\nIMPLEMENTATION 1. Week 7 to 8 Shared Reading\n2. Week 7 to 8 phonics\nACTIVITY 1: PHONICS Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nAsk the learner to clap out the syllables of 2-3 words from the The learner does not understand the The learner claps out two or three The learner claps out one, two and three The learner clearly understands the\nstory concept of syllables and claps incorrectly. syllable words correctly, but struggles syllable words correctly. concept of syllables, and correctly claps\nwith one syllable words. out all words.\nACTIVITY 1: READING Level 1 Level 2 Level 3 Level 4\nMARKS 1-2 3-4 5-6 7\nAsk 5 questions about a story during Shared Reading. Learner is able to respond to 1 simple Learner is able to respond to 2 Learner is able to respond to 3 – 4 of the Learner is able to respond to all 5\nNot all learners can be assessed in one day if the assessment question with support. of the 5 questions. 5 questions. questions confidently and without\nis done orally– spread the assessment across 2 weeks. hesitation.\nLearners can also be given a worksheet with pictures relevant\nto the story. Teacher asks the question and learners circle the\ncorrect pictures in answer to the questions.\n8",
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
