/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 3, Term 3
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_3.pdf
 * (one PDF for Terms 1-4; Term 3 is PDF pages 27-36).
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
    code: "ENGFAL-G3-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "27",
    objectives: [
      { concept: "Week 1", text: "Compassion", atpPage: 27 },
      { concept: "Week 2", text: "Compassion", atpPage: 27 },
      { concept: "Week 3", text: "Honesty", atpPage: 27 },
      { concept: "Week 4", text: "Honesty", atpPage: 27 },
      { concept: "Week 5", text: "Solving problems", atpPage: 27 },
      { concept: "Week 6", text: "Solving Problems", atpPage: 27 },
      { concept: "Week 7", text: "Learning new things", atpPage: 27 },
      { concept: "Week 8", text: "Learning new things", atpPage: 27 },
      { concept: "Week 9", text: "Identities", atpPage: 27 },
      { concept: "Week 10", text: "Identities", atpPage: 27 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "27-28",
    note: "Done on Mondays Wednesdays and Fridays\n– Start with a greeting\n– Song/Rhyme (Songs/Rhymes given are only examples – choose a song/rhyme according to the theme you have chosen\n– Open-ended question (Question with no wrong answer)\n– Vocabulary for the day, and the sight words.",
    objectives: [
      {
        concept: "Week 1 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nBe good to others | Sway from side to side for the whole song\nIn good times and in bad\nBe kind to others\nTry even when you’re mad!\nReach out to others\nShow them that you care\nReach out to others\nYou have love to share!",
        atpPage: 27,
      },
      {
        concept: "Week 2 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nWe are all different | Open your arms out wide\nNot the same you and I | Point to your friend, point to yourself\nSome people are friendly\nAnd others are shy | Hug your self\nLet’s all be caring | Wave your index finger\nLet’s all be kind | Point to all around you\nAnd if we’re lucky | Point to your friend\nNew friends we may find!",
        atpPage: 27,
      },
      {
        concept: "Week 3 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nTell the truth – do not lie | Wave no\nTell the truth – it will be alright\nTell the truth – it’s the right thing to do | Give thumbs up\nTell the truth – they’ll still love you",
        atpPage: 27,
      },
      {
        concept: "Week 4 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nIf you’re honest and you’re true | Hold your hands together like a prayer\nFriends will trust in you\nIf you never cheat or steal | Wag your finger and shake your head from side to side\nProud is how you’ll feel! | Thumbs up",
        atpPage: 27,
      },
      {
        concept: "Week 5 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nhave a problem, and so do you | Point to yourself, and then to a friend\nLet’s think together about what to do | Put your finger to your head, thinking\nLet’s find the answers in good time | Point to your wrist, like you you’re wearing a watch\nSo we can leave our problems behind! | Point behind yourself",
        atpPage: 27,
      },
      {
        concept: "Week 6 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nProblems, problems, are all around | Look worried\nProblems, problems, from the sky to the ground | Point to the sky and then to the ground\nWork together to see what can be done,\nBefore you know it, you will have won! | Throw your hands in the air",
        atpPage: 27,
      },
      {
        concept: "Week 7 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nThe Internet is where you go\nTo find out things you want to know | Point to your head\nOn a computer or a phone | Pretend to type\nWith someone or all alone\nYou can learn things everyday\nWith Google just a click away! | Pretend to click with your finger",
        atpPage: 27,
      },
      {
        concept: "Week 8 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nIf you have the Internet | Use your hands to draw a square and pretend it’s a computer\nThe Internet, the Internet\nOh, if you have the Internet\nYou can learn what you don’t know! | Point to your head\nFind it on the Internet | Use your hands to draw a square and pretend it’s a computer\nThe Internet, the Internet\nFind it on the Internet\nGet set, Google, go! | Click your finger",
        atpPage: 27,
      },
      {
        concept: "Week 9 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nI am special | Put your hand on your chest\nThere is no one just like me | Wave no\nNo one that has ever been | Wave no\nAnd not one that will ever be | Wave no\nIt’s the same for you | Ppint to your friend\nYou are as special too\nYou are special\nThere is no on just like you | Wave no",
        atpPage: 27,
      },
      {
        concept: "Week 10 (Song/ Rhyme)",
        text: "Greeting\nLyrics | Actions\nWe are all born in a different way | Spread your arms out wide\nHow we look and what we say\nOf many languages and cultures too | Spread your arms out wide\nThe things we like and things we do\nIf we were all the same you see | Point to everyone around you\nYou wouldn’t be you and I wouldn’t be me | Point to your friend then point to yourself",
        atpPage: 27,
      },
      {
        concept: "Week 1 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 2 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 3 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 4 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 5 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 6 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 7 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 8 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 9 (Question of the day)",
        text: "Adapt the question according to your theme and vocabulary taught.",
        atpPage: 28,
      },
      {
        concept: "Week 10 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 28,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "compassion, friend, shy, friendly, include, exclude, lonely, alone, fit in, strange, thoughtful, compassionate",
        atpPage: 28,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "invite, thankful, included, excluded, sibling, stranger, classmate, treat, want, need, deserve, decide",
        atpPage: 28,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "honest, honesty, truth, lie, lose, find, belong to, owner, bracelet, sparkle, keep, give back",
        atpPage: 28,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "dishonest, cheat, steal, admit, kneel, knelt, found, guilty, liar, betrayed, betray, trust",
        atpPage: 28,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "windmill, plastic, metal, electricity, suffer, drought, drop out, starve, impressive, impressed, build, determined",
        atpPage: 28,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "mocked, scrap yard, pipe, energy, famous, journalist, afford, article, invention, lightbulb, radio,",
        atpPage: 28,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "know, learn, question, internet, computer, phone, tablet, search, read, watch, video, article",
        atpPage: 28,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "library, librarian, borrow, research, bookstore, expensive, cheap, own, information, ask, usually, resources",
        atpPage: 28,
      },
      {
        concept: "Week 9 (Suggested)",
        text: "identity, gender, race, unique, chameleon, separate, fit in, belong, allowed, comedian, belief, law",
        atpPage: 28,
      },
      {
        concept: "Week 10 (Suggested)",
        text: "illegal, crime, bridge, connection, business, outsider, funny, hang out, size, medium, religion, children",
        atpPage: 28,
      },
      {
        concept: "Week 1 (Sight words)",
        text: "always, everything, say, thought, about",
        atpPage: 28,
      },
      { concept: "Week 2 (Sight words)", text: "strange, know, alone, proud, again", atpPage: 28 },
      {
        concept: "Week 3 (Sight words)",
        text: "lost, found, beautiful, missing, now",
        atpPage: 28,
      },
      { concept: "Week 4 (Sight words)", text: "knelt, home, that, looked, fell", atpPage: 28 },
      {
        concept: "Week 5 (Sight words)",
        text: "difficult, young, enough, bring, easy",
        atpPage: 28,
      },
      { concept: "Week 6 (Sight words)", text: "finally, began, pump, water, wait", atpPage: 28 },
      {
        concept: "Week 7 (Sight words)",
        text: "loved, seeds, how, properly, different",
        atpPage: 28,
      },
      { concept: "Week 8 (Sight words)", text: "waste, what, search, learnt, seen", atpPage: 28 },
      { concept: "Week 9 (Sight words)", text: "allowed, child, unfair, only, why", atpPage: 28 },
      { concept: "Week 10 (Sight words)", text: "where, who, scared, places, when", atpPage: 28 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – GROUP GUIDED READING",
    atpPages: "29",
    note: "Mondays, Tuesdays, Wednesdays, Thursdays , Fridays",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Revise your groups if needed\n– Divide your class into 5 groups\n– Give the rest of the class an activity to do while you are busy with the group for the day (worksheet, DBE workbook etc.)\n– Select text appropriate to the reading ability of the group\n– Revise sight words that will appear in the text\n– Teach learners word attacking skills.",
        atpPage: 29,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – SHARED READING",
    atpPages: "29",
    note: "Tuesdays and Thursday",
    objectives: [
      { concept: "Week 1", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 29 },
      {
        concept: "Week 2",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 29,
      },
      { concept: "Week 3", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 29 },
      {
        concept: "Week 4",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 29,
      },
      { concept: "Week 5", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 29 },
      {
        concept: "Week 6",
        text: "Tuesday 2-\nSecond read\nThursday 2 – Post reading activity",
        atpPage: 29,
      },
      { concept: "Week 7", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 29 },
      {
        concept: "Week 8",
        text: "Tuesday 2-\nSecond read\nThursday 2 – Post reading activity",
        atpPage: 29,
      },
      { concept: "Week 9", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 29 },
      {
        concept: "Week 10",
        text: "Tuesday 2-\nSecond read\nThursday 2 – Post reading activity",
        atpPage: 29,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T3-05",
    term: 3,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "30",
    note: "(Done on three days per week)\nStart each phonics lesson by revising the sound of the previous week.",
    objectives: [
      {
        concept: "Week 1",
        text: "ai mail, rail, main, tail, trail, wail, sail, wait\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 2",
        text: "ay day, clay, pay, pray, way, today, holiday, spray\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 3",
        text: "oi join, soil, oil, spoil, voice, point, noise, avoid\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 4",
        text: "ou house, mouth, bounce, cloud, count, ground, flour, drought\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 5",
        text: "oy enjoy, destroy, boy, toy, employ, ahoy, royal, loyal\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 6",
        text: "str- stripe, straw, strong, string, strip, straight, stroke, stream\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 7",
        text: "tch thatch, catch, patch, match, sketch, fetch, witch, stitch\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 8",
        text: "nch lunch, bunch, munch, punch, stench, bench, drench, pinch\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 9",
        text: "ph/ff pharmacy phrase, phone, trophy\noff, sniff, huff, toffee, staff\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
      {
        concept: "Week 10",
        text: "ss/ll kiss, glass, grass, loss cross\nfall, well, bell, shell, small\nIntroduce the sound and words\nDo segmenting and blending\nDo a word game\nWritten: Word building and sentence construction",
        atpPage: 30,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T3-06",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "31",
    note: "Assist learners to write a paragraph.\nTwice a week",
    objectives: [
      {
        concept: "Week 1",
        text: "Day 1:\nI showed compassion to…\nI saw that he / she felt …\nSo, I…\nDay 2:\nI showed compassion because…\nI felt…\nHe / she felt… Compassion is important because…",
        atpPage: 31,
      },
      {
        concept: "Week 2",
        text: "Day 1: Edit the work of the previous week\nChecklist:\nI used capital letters.\nI used punctuation\nI checked my verbs\nI wrote my pronouns with a capital letter.\nDay 2: “Publish” their work. (Write the corrected work in the classwork book.)",
        atpPage: 31,
      },
      {
        concept: "Week 3",
        text: "Day 1\nI once lied to…\nI lied about…\nI said…even though\nDay 2:\nI lied because…\nI felt…\nIn the end",
        atpPage: 31,
      },
      {
        concept: "Week 4",
        text: "Day 1: Edit the work of the previous week\nChecklist:\nI used capital letters.\nI used punctuation\nI checked my verbs\nI wrote my pronouns with a capital letter.\nDay 2: “Publish” their work. (Write the corrected work in the classwork book.)",
        atpPage: 31,
      },
      {
        concept: "Week 5",
        text: "Day 1:\nThe problem was that…\nI wanted to solve this because…\nI decided\nDay 2:\nFirst…\nThen…\nIn the end…",
        atpPage: 31,
      },
      {
        concept: "Week 6",
        text: "Day 1: Edit the work of the previous week\nChecklist:\nI used capital letters.\nI used punctuation\nI checked my verbs\nI wrote my pronouns with a capital letter.\nDay 2: “Publish” their work. (Write the corrected work in the classwork book.)",
        atpPage: 31,
      },
      {
        concept: "Week 7",
        text: "Day1:\nQuestions I want to search on the internet:\n1.\n2.\n3.\nDay 2:\nPictures I want to find on the internet:\n1.\n2.\n3.",
        atpPage: 31,
      },
      {
        concept: "Week 8",
        text: "Day 1: Edit the work of the previous week\nChecklist:\nI used capital letters.\nI used punctuation\nI checked my verbs\nI wrote my pronouns with a capital letter.\nDay 2: “Publish” their work. (Write the corrected work in the classwork book.)",
        atpPage: 31,
      },
      {
        concept: "Week 9",
        text: "Topic: Write a letter to a friend telling them about your identity, and asking about their identity.\nDay 1:\nDear ____,\nHi! We have been learning about...\nSomething important about my identity...\nDay 2: questions (Who, what, when, why, how?)\nI hope...\nLove, ____",
        atpPage: 31,
      },
      {
        concept: "Week 10",
        text: "Day 1: Edit the work of the previous week\nChecklist:\nI used capital letters.\nI used punctuation\nI checked my verbs\nI wrote my pronouns with a capital letter.\nDay 2: “Publish” their work. (Write the corrected work in the classwork book.)",
        atpPage: 31,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T3-07",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LANGUAGE USE",
    atpPages: "32",
    objectives: [
      { concept: "Week 1", text: "Present tense", atpPage: 32 },
      { concept: "Week 2", text: "Present tense", atpPage: 32 },
      { concept: "Week 3", text: "Past tense", atpPage: 32 },
      { concept: "Week 4", text: "Past tense", atpPage: 32 },
      { concept: "Week 5", text: "Articles: ‘a’ and ‘the’", atpPage: 32 },
      {
        concept: "Week 6",
        text: "Countable and uncountable nouns\n(salt, hours, milk, money, flowers, sugar etc.)\n(If we can put a number in front , it is countable.)",
        atpPage: 32,
      },
      {
        concept: "Week 7",
        text: "Uncountable nouns\nUnits of measurement\nExplain that often, we add units of measurement to make uncountable nouns into countable nouns. For example, we can say: one glass of milk, two glasses of milk",
        atpPage: 32,
      },
      {
        concept: "Week 8",
        text: "Units of measurement\nGlass cup jar box kilogram piece packet bottle, teaspoon",
        atpPage: 32,
      },
      { concept: "Week 9", text: "Is and are", atpPage: 32 },
      { concept: "Week 10", text: "Revision", atpPage: 32 },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 27,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\n2021 Annual Teaching Plan – Term 3: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n1",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 27,
    text: "Suggested Theme\nCAPS Topic\nCore Concepts, Skills and Values Song/ Rhyme",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 28,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n2",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 28,
    text: "Question of the day\nSuggested Vocabulary The vocabulary will depend on the chosen theme. (Teach 4 words a day)\nSight words\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 3,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 28,
    text: "– Listens to short stories, personal recounts or non-fiction texts (e.g. factual recounts, instructions, information reports) told or read from a Big Book or illustrated poster for enjoyment\n– Listens to stories and personal recounts and answers comprehension questions.\n– Predicts what will happen next in a story or personal recount (What do you think will happen next?)\n– Expresses feelings about the story (Did you like the story? Why/Why not?)\n– Retells the story\n– Listens to a non-fiction text such as a procedural text (instructions, e.g. recipe, experiment, etc.)\n– Begins to develop understanding and ability to use simple language structures in the context: past tense; countable and uncountable nouns, articles: ‘a’ and ‘the’; prepositions: in/on; demonstrative pronouns: ‘Please give me that’\n– With the teacher’s help, gives a simple summary of the non-fiction text\n– Reads aloud from own book in a guided reading group with the teacher. The whole group reads the same story or non-fiction text with the teacher.\n– Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words).\n– Reads with increasing fluency and expression.\n– Shows an understanding of punctuation when reading aloud.\n– Begins to build a sight vocabulary from the guided, shared and independent reading.\n– Reads a short written text (a Big Book or other enlarged text) with the teacher, using the title for prediction.\n– Answers literal questions about a story.\n– Describes how a story made him/her feel, code switching if necessary.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 29,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n3",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 29,
    text: "Curriculum Coverage Tracking Date completed\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 30,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9\n52 days\n4",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 30,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 3,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-9",
    atpPage: 30,
    text: "– Distinguishes between different vowel sounds aurally (e.g. ‘bird’ and ‘bed’; ‘ship’ and ‘sheep’)\n– Recognises some differences between sound/spelling relationships in home and additional language (e.g. ‘thatha’ and ‘thin’)\n– Recognises at least five new vowel digraphs (e.g. ‘ai’ as in pain, ‘ay’ as in pay, ‘oi’ as in coin, ‘oy’ as in toy, ‘ou’ as in round)\n– Builds and sounds out words using sounds learnt\n– Distinguishes between different vowel sounds aurally (e.g. ‘bad’ and ‘bed’; ‘ship’ and ‘chip’)\n– Recognises some differences between sound/spelling relationships in home and additional language (e.g. ‘cat’ and ‘icici’)\n– Recognises three-letter consonant blends at the beginning and end of words (e.g. str-, scr-, -tch, -nch)\n– Recognises consonant digraphs in a word (e.g. ‘ph’, ‘ll’, ‘ss’, ‘ff’)\n– Builds and sounds out words using sounds learnt.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 31,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n5",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 31,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking\nDate completed",
  },
  {
    term: 3,
    kind: "Curriculum Coverage Tracking",
    weeks: "1-10",
    atpPage: 31,
    text: "– Uses handwriting skills taught in Home Language\n– Writes increasingly complex lists with headings.\n– Writes a paragraph of 4–6 sentences on a familiar topic.\n– Organises information in a chart, table or bar graph.\n– With guidance, writes a personal recount of experiences, for example, ‘Yesterday I made a mask. First I ….. Then I …..Next I ….. Finally I …….’\n– Uses the writing process (drafting, writing and editing)\n– Uses punctuation already taught in Home Language (full stops, commas, question marks, exclamation marks and inverted commas)\n– Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge\n– Uses past tense with increasing accuracy\n– Builds own word bank and personal dictionary\n– Uses children’s dictionaries (monolingual and bilingual)",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 32,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\n6",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 32,
    text: "Curriculum Coverage Tracking Date completed\nExtension activities\nCAPS TOPIC\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)\nSBA Assessment of learning (Formal Assessment)",
  },
  {
    term: 3,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 32,
    text: "– Understands and uses the past tense\n– Understands and uses countable and uncountable nouns (revision)\n– Understands and uses the articles ‘a’ and ‘the’.\n– Revises some of the grammar covered informally in Grades R to 2",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 32,
    text: "DBE workbook 2 pages 4,5 and 6\nDraw a picture where you help your friend.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 32,
    text: "DBE workbook pages 7,8,9,10",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 32,
    text: "DBE workbook 2 pages 11,12",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 32,
    text: "DBE workbook 13- 14",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 32,
    text: "DBE workbook pages 15-17",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 32,
    text: "DBE workbook 2 pages 18-21",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 32,
    text: "DBE workbook pages 21-23",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 32,
    text: "DBE workbook pages 25-27",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 32,
    text: "DBE workbook pages 28-30\nDraw and write about an interesting identity.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 32,
    text: "DBE workbook pages 31-33",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "1-10",
    atpPage: 32,
    text: "Knowledge of the theme can be a positive attribute.\nUse questioning to determine pre-knowledge.",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1-10",
    atpPage: 32,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nWork sheets for learners to use while a group is busy with group guided reading\nRealia",
  },
  {
    term: 3,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 32,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and on going.",
  },
  {
    term: 3,
    kind: "SBA Assessment of learning (Formal Assessment)",
    weeks: "1-10",
    atpPage: 32,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– Rubrics, checklists and writing activities can be used.\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 33,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\nPROGRAMME OF ASSESSMENT:\n7",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 34,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\nASSESSMENT FOR LEARNING: CHECKLIST\n8",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 35,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\nASSESSMENT OF LEARNING: SCORESHEET\n9",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 36,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 3\n10",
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
      "The DBE publishes Terms 1-4 as one PDF. Pages here are that PDF's page numbers (this term is PDF pages 27-36). The page numbers printed on the pages start again at 1 for each term: printed page 1 of Term 3 is PDF page 27.",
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
    area: "Pictures not copied",
    issue:
      "Pages 33-36 (programme of assessment, checklist, score sheet and rubrics) are printed as pictures of tables, so their words are not in the PDF's text and are not copied; only the running headings and page numbers are in the 'Weekly notes' sheet. They are assessment notes, not imported. A teacher should read them in the PDF.",
    where: "Term 3, pages 33-36",
  },
  {
    area: "Week heading missing",
    issue:
      "On page 30 (Phonics) the heading of the last column is blank where the other pages print 'Week 10'. The last column (ss/ll) is taken as Week 10. Please check.",
    where: "Term 3, Phonics, page 30",
  },
  {
    area: "Differs from the CAPS book",
    issue:
      "Term 3 Language Use also teaches the present tense (weeks 1-2), units of measurement (weeks 7-8) and 'is' and 'are' (week 9), which are not in the CAPS book's Term 3 language list (past tense, countable and uncountable nouns, the articles 'a' and 'the', revision).",
    where: "Term 3, Language Use",
  },
  {
    area: "Printed as is",
    issue:
      "Kept exactly as printed in the songs: 'Ppint to your friend' and 'There is no on just like you' (week 9), 'like you you’re wearing a watch' (week 5), and the week 5 song beginning 'have a problem' with no 'I'.",
    where: "Term 3, page 27",
  },
];
