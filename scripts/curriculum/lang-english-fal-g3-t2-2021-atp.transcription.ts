/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 3, Term 2
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_3.pdf
 * (one PDF for Terms 1-4; Term 2 is PDF pages 17-26).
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
    code: "ENGFAL-G3-T2-01",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "17",
    objectives: [
      { concept: "Week 1", text: "Me and my siblings", atpPage: 17 },
      { concept: "Week 2", text: "Me and my siblings", atpPage: 17 },
      { concept: "Week 3", text: "Practice makes perfect", atpPage: 17 },
      { concept: "Week 4", text: "Practice makes perfect", atpPage: 17 },
      { concept: "Week 5", text: "Families caring for each other", atpPage: 17 },
      { concept: "Week 6", text: "Families caring for each other", atpPage: 17 },
      { concept: "Week 7", text: "Bullying", atpPage: 17 },
      { concept: "Week 8", text: "Bullying", atpPage: 17 },
      { concept: "Week 9", text: "We are writers", atpPage: 17 },
      { concept: "Week 10", text: "We are writers", atpPage: 17 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-02",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "17-18",
    note: "Done on Mondays Wednesdays and Fridays\n– Start with a greeting\n– Song/Rhyme (Songs/Rhymes given are only examples – choose a song/rhyme according to the theme you have chosen\n– Open-ended question (Question with no wrong answer)\n– Vocabulary for the day, and the sight words.",
    objectives: [
      {
        concept: "Week 1",
        text: "Greeting\nLyrics | Actions\nThese are all my siblings Let’s meet all five! | Hold up your five fingers, count them\nI’ve got two brothers, They dance and they jive! | Wiggle your index and middle fingers\nThis is my sister She helps and she plays. | Wiggle ring finger\nAnd this is the baby, He’s growing every day. | Wiggle your small pinkie finger\nAnd who is this one? He’s standing all alone! | Wiggle thumb\nOur silly brother Jack, Who’s always on the phone! | Make a phone with your thumb and small pinkie finger",
        atpPage: 17,
      },
      {
        concept: "Week 2",
        text: "Greeting\nLyrics | Actions\nTwo little brothers | Hold up both of your pointer fingers\nSitting on a wall.\nOne named Peter, | Hold your left pointer finger out in front of you\nOne named Paul. | Hold your right pointer finger out in front of you\nRun away, Peter | Put your left pointer finger behind your back\nRun away Paul! | Put your right pointer finger behind your back\nCome back Peter! | Bring your left pointer finger back in front of you\nCome back Paul! | Bring your right pointer finger back in front of you",
        atpPage: 17,
      },
      {
        concept: "Week 3",
        text: "Greeting\nLyrics | Actions\nRide, ride, ride your bike | Move your hands around in a circular motion\nYou will go so fast!\nWear your helmet, pedal your feet | Pretend to put a helmet over your head\nWatch the trees go past”\n(Can be sung to the tune of ‘Row, row, row your boat)",
        atpPage: 17,
      },
      {
        concept: "Week 4",
        text: "Greeting\nLyrics | Actions\ntried and tried to whistle but I couldn’t make a sound. | Pretend to try to whistle\nI blew and blew but nothing! I stomped my foot on the ground. | Stomp your foot on the ground\nBut I felt so determined, I practised night and day! | Raise your fist in the air\nFinally, a sound came out! I laughed and shouted YAY! | Shout YAY",
        atpPage: 17,
      },
      {
        concept: "Week 5",
        text: "Greeting\nLyrics | Actions\nI am kind to the people I know, | Smile at your friend\nI care for others wherever I go! | Give your friend a hug\nWhen I’m caring in little ways, | Pinch your two fingers together\nI help make the world a kinder place!",
        atpPage: 17,
      },
      {
        concept: "Week 6",
        text: "Greeting\nLyrics | Actions\nToday I thought of many things | Put your finger on your head as if you are thinking\nThat I am thankful for. | Put your hands together\nI thought of toys and sweets,\nBut then I thought some more! | Put your finger on your head as if you are thinking\nI thought about my family\nWho love and care for me. | Hug yourself tightly\nFamily is better than anything,\nIt is easy to see! | Put your fingers on your eyes",
        atpPage: 17,
      },
      {
        concept: "Week 7",
        text: "Greeting\nLyrics | Actions\nThis little bully threw a punch | Show baby finger. Pretend to punch someone\nThis little bully stole my lunch | Show ring finger. Pretend to grab something from someone\nThis little bully called me names | Show middle finger. Sneer, and pretend to be calling someone a name\nThis little bully spoilt my game | Show index finger. Look sad\nSo I went to play with other friends, and had lots of fun! | Show a thumb’s up. Then fold arms across chest; look proud",
        atpPage: 17,
      },
      {
        concept: "Week 8",
        text: "Greeting\nLyrics | Actions\nDo not bully, do not bully. Do not tease, do not tease | Wag your finger and shake your head ‘no’\nkind to others, be kind to others Be nice, please Be nice, please\nDo not bully, do not bully. Do not tease, do not tease | Wag your finger and shake your head ‘no’\nAlways care for others, always care for others. And be nice, please. Be nice, please",
        atpPage: 17,
      },
      {
        concept: "Week 9",
        text: "Greeting\nLyrics | Actions\nFor a sentence to be complete\nA sentence needs both head and feet! | Touch your head and feet\nHer head is a capital, nice and tall. | Shake your head\nHer feet are punctuation, so she won’t fall! | Stop your feet on the ground",
        atpPage: 17,
      },
      {
        concept: "Week 10",
        text: "Greeting\nLyrics | Actions\nMy dear diary, | Hold your hands over your heart\nI write in you each day. | Pretend to write\nI write my thoughts and feelings down, | Point to your head then your heart\nIt makes me feel okay! | Hold both thumbs up\nNo one else should read you, | Shake your hands and head\nYou’re there for only me! | Point to yourself\nYou’re like a real best friend, | Hug yourself\nMy secret diary! | Whisper and hold your hands to your mouth like you are telling a secret",
        atpPage: 17,
      },
      {
        concept: "Week 1 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 2 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 3 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 4 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 5 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 6 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 7 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 8 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 9 (Question of the day)",
        text: "Adapt the question according to your theme and vocabulary taught.",
        atpPage: 18,
      },
      {
        concept: "Week 10 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 18,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "sibling, brother, sister, type, oldest, youngest, younger, older, middle, only, trouble, ruin, annoyed, furious",
        atpPage: 18,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "anger, argue, argument, shout, often, jealous, attention, confused, relationship, alike, different, similar, behave",
        atpPage: 18,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "pedal, balance, determined, give up, practise, confident, succeed, fail, tipped over, embarrassed, wobbled, shook",
        atpPage: 18,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "whistle, shout, stomp, beg, taught, patient, challenging, simple, hooter, sneaked, hold, scream",
        atpPage: 18,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "caring, toast, toaster, turn, offer, supposed to, often, look after, puppet, puppet show, serve, perform",
        atpPage: 18,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "annoyed, distracted, focused, furious, freeze, froze, realise, kitchen, expected, dishes, laundry, helpful",
        atpPage: 18,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "ashamed, pick on, bully, tease, group, single, alone, spend time with, continue, cruel, knock (down), talented",
        atpPage: 18,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "mutter, awful, tear, terrible, watch, spectator, goal, score, tell, protect, trust, crowd",
        atpPage: 18,
      },
      {
        concept: "Week 9 (Suggested)",
        text: "print, cursive, punctuation, sentence, type, message, computer, phone, paragraph, letter, card, complete,",
        atpPage: 18,
      },
      {
        concept: "Week 10 (Suggested)",
        text: "diary, private, topic, clear, examine, clue, detective, suspicious, pencil, pen, marker, crayon",
        atpPage: 18,
      },
      { concept: "Week 1 (Sight words)", text: "house, goes, works, where, two", atpPage: 18 },
      { concept: "Week 2 (Sight words)", text: "each, week, nice, sister, home", atpPage: 18 },
      { concept: "Week 3 (Sight words)", text: "tried, wanted, felt, asked, please", atpPage: 18 },
      {
        concept: "Week 4 (Sight words)",
        text: "helped, friend, couldn’t, fell, again",
        atpPage: 18,
      },
      { concept: "Week 5 (Sight words)", text: "sick, mother, made, laugh, better", atpPage: 18 },
      { concept: "Week 6 (Sight words)", text: "felt, brother, wants, eat, forgot", atpPage: 18 },
      { concept: "Week 7 (Sight words)", text: "idea, soccer, boots, score, goal", atpPage: 18 },
      { concept: "Week 8 (Sight words)", text: "why, proud, nasty, upset, move", atpPage: 18 },
      { concept: "Week 9 (Sight words)", text: "calm, read, there, dirty, secrets", atpPage: 18 },
      { concept: "Week 10 (Sight words)", text: "hair, question, write, hide, who", atpPage: 18 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-03",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – GROUP GUIDED READING",
    atpPages: "19",
    note: "Mondays, Tuesdays, Wednesdays, Thursdays , Fridays",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Revise your groups if needed\n– Divide your class into 5 groups\n– Give the rest of the class an activity to do while you are busy with the group for the day (worksheet, DBE workbook etc.)\n– Select text appropriate to the reading ability of the group\n– Revise sight words that will appear in the text\n– Teach learners word attacking skills.",
        atpPage: 19,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-04",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – SHARED READING",
    atpPages: "19",
    note: "Tuesdays and Thursday",
    objectives: [
      { concept: "Week 1", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 19 },
      {
        concept: "Week 2",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 19,
      },
      { concept: "Week 3", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 19 },
      {
        concept: "Week 4",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 19,
      },
      { concept: "Week 5", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 19 },
      {
        concept: "Week 6",
        text: "Tuesday 2-\nSecond read\nThursday 2 – Post reading activity",
        atpPage: 19,
      },
      { concept: "Week 7", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 19 },
      {
        concept: "Week 8",
        text: "Tuesday 2-\nSecond read\nThursday 2 – Post reading activity",
        atpPage: 19,
      },
      { concept: "Week 9", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 19 },
      {
        concept: "Week 10",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 19,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-05",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "20",
    note: "(Done on three days per week)\nStart each phonics lesson by revising the sound of the previous week.",
    objectives: [
      {
        concept: "Week 1",
        text: "u bus, cub, pub, ugly, us, up, umbrella, turn, pull, plus, jump, push, just\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 2",
        text: "-oo- book, cook, look, food, wood, moon, fool, tools, wool, pool\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 3",
        text: "ea team, steam, cream, dream, peach, beach, teach, reach\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 4",
        text: "oa boat, coach, float, throat, soap, goal, soak, foam\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 5",
        text: "Consonant blends - ng /-nk ring, sing, king, bring bank, drank, junk, think wink, sink\nMonday:\nIntroduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 6",
        text: "Consonant digraph ch chop, chip, chat, chew, chin\nConsonant blend: cl clap, cloud, clown, clock, clear\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 7",
        text: "a-e (Silent e) tape, race, cake, game, fate, made, hate, same, name\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 8",
        text: "i-e (Sil)ent e) hide, wide, ripe, bite, slide, nice, kite, pride, ice, mice\nMonday:\nIntroduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 9",
        text: "o-e (Silent e) hope, spoke, bone, rope, rode, joke, code, broke\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
      {
        concept: "Week 10",
        text: "Revision of all sounds taught u-e (Silent e) cube, mule, tube, fuse, rule, excuse, cute, fume, use\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 20,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-06",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "21",
    note: "Twice a week",
    objectives: [
      {
        concept: "Week 1",
        text: "Topic: Make a list of things you like and dislike about your siblings\nDay 1:\nThings I like about my siblings:\n1. I like…\n2. I like…\n3. I like…\nDay 2: Things I dislike about my siblings:\n1. I dislike…\n2. I dislike…\n3. I dislike…",
        atpPage: 21,
      },
      {
        concept: "Week 2",
        text: "On Day 1 they can edit the work of the previous week\nA kind of checklist can assist:\n1.Did you use capital letters?\n2. Did you punctuate your work?\n3. Did you check your verbs?\n4. Did you write the pronoun I with a capital letter?\nDay 2: “publish” their work.",
        atpPage: 21,
      },
      {
        concept: "Week 3",
        text: "Topic: Write a paragraph about a time you practised and practised something new.\nDay 1:\nI wanted to learn… I practised and practised…\nDay 2:\nIt was…\nI kept on… Finally…\nI felt…because…",
        atpPage: 21,
      },
      {
        concept: "Week 4",
        text: "On Day 1 they can edit the work of the previous week\nA kind of checklist can assist:\n1.Did you use capital letters?\n2. Did you punctuate your work?\n3. Did you check your verbs?\n4. Did you write the pronoun I with a capital letter?\nDay 2: “publish” their work.",
        atpPage: 21,
      },
      {
        concept: "Week 5",
        text: "Write a list of the ways the people in your family take care of each other.\nWays people in my family care for me:\n1.\n2.\n3.",
        atpPage: 21,
      },
      {
        concept: "Week 6",
        text: "On Day 1 they can edit the work of the previous week\nA kind of checklist can assist:\n1.Did you use capital letters?\n2. Did you punctuate your work?\n3. Did you check your verbs?\n4. Did you write the pronoun I with a capital letter?\nDay 2: “publish” their work.",
        atpPage: 21,
      },
      {
        concept: "Week 7",
        text: "Topic: Write a story about someone who is getting picked on.\nDay 1:\nOnce there was… He/she…\nThen…\nDay 2:\nHe/she…\nFinally…\nAfter that…",
        atpPage: 21,
      },
      {
        concept: "Week 8",
        text: "Day 1:They can edit the work of the previous week\nA kind of checklist can assist:\n1.Did you use capital letters?\n2. Did you punctuate your work?\n3. Did you check your verbs?\n4. Did you write the pronoun I with a capital letter?\nDay 2: “publish” their work.",
        atpPage: 21,
      },
      {
        concept: "Week 9",
        text: "Topic: Write instructions telling someone how to write a paragraph.\nDay 1:\nA paragraph is…You will need:1. First…\nDay 2:\n2. Second…\n3. Then…\n4. Finally…",
        atpPage: 21,
      },
      {
        concept: "Week 10",
        text: "Day 1:They can edit the work of the previous week\nA kind of checklist can assist:\n1.Did you use capital letters?\n2. Did you punctuate your work?\n3. Did you check your verbs?\n4. Did you write the pronoun I with a capital letter?\nDay 2: “publish” their work.",
        atpPage: 21,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T2-07",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LANGUAGE USE",
    atpPages: "22",
    objectives: [
      {
        concept: "Week 1",
        text: "Simple present tense / Past tense\nRevise some verbs\nTalk, walk, sing, dance, read, eat, run, sit, watch\nLet learners make a list of verbs that they can think about.",
        atpPage: 22,
      },
      { concept: "Week 2", text: "is/are", atpPage: 22 },
      { concept: "Week 3", text: "Possessive nouns for example: “The book’s cover.”", atpPage: 22 },
      { concept: "Week 4", text: "Adjectives", atpPage: 22 },
      {
        concept: "Week 5",
        text: "Countable and uncountable nouns\n(You can write a number in front of countable nouns)\n6 eggs\nSome milk\n3 tomatoes\nSome tea\nSome flour",
        atpPage: 22,
      },
      {
        concept: "Week 6",
        text: "Countable and uncountable nouns\n(You can write a number in front of countable nouns)\n6 eggs\nSome milk\n3 tomatoes\nSome tea\nSome flour",
        atpPage: 22,
      },
      { concept: "Week 7", text: "Present progressive tense (We are planting)", atpPage: 22 },
      { concept: "Week 8", text: "Present progressive tense ( We are planting)", atpPage: 22 },
      { concept: "Week 9", text: "The use of a and an", atpPage: 22 },
      { concept: "Week 10", text: "Plurals- adding a –s to the noun", atpPage: 22 },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 17,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\n2021 Annual Teaching Plan – Term 2: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 3\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n1",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 17,
    text: "Core Concepts, Skills and Values\nSuggested Theme\nCAPS Topic",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 18,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n2",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 18,
    text: "Question of the day\nCurriculum Coverage Tracking Date completed\nSuggested Vocabulary The vocabulary will depend on the chosen theme. (Teach 4 words a day)\nSight words",
  },
  {
    term: 2,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 18,
    text: "– Continues to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Follows instructions and gives simple instructions.\n– Understands and responds to simple questions such as ‘When …?’ ‘Why …?’ ‘What …?’\n– Asks for clarification.\n– Responds to and makes requests.\n– Participates in a short conversation on a familiar topic.\n– Identifies an object from a simple oral description.\n– Talks about objects in a picture or photograph in response to teacher’s instructions.\n– Listens to and gives a simple oral recount.\n– Understands and uses language structures in context: past tense, prepositions.\n– Memorises and performs simple poems, action rhymes and songs.\n– Plays language games, for example, I spy with my little eye …...\n– Reads aloud from own book in a guided reading group with the teacher. The whole group reads the same story or non-fiction text with the teacher.\n– Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words).\n– Reads with increasing fluency and expression.\n– Shows an understanding of punctuation when reading aloud.\n– Begins to build a sight vocabulary from the guided, shared and independent reading.\n– Listens to short stories, personal recounts or non-fiction texts, for example, factual recounts, instructions, information reports, told or read from a Big Book or illustrated poster for enjoyment.\n– Listens to stories and personal recounts and answers comprehension questions.\n– Predicts what will happen next in a story or personal recount (What do you think will happen next?)\n– Expresses feelings about the story (Did you like the story? Why/Why not?)\n– Retells the story.\n– Listens to a non-fiction text such as a factual recount or information report, for example Growing Plants, and answers comprehension questions, for example, ‘What do you need to grow a plant?’\n– With the teacher’s help, gives a simple summary of the non-fiction text.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 19,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n3",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 19,
    text: "Curriculum Coverage Tracking Date completed\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 20,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n4",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 20,
    text: "Core Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic",
  },
  {
    term: 2,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 20,
    text: "– Recognises at least three new vowel digraphs (e.g. ‘ea’ as in eat, ‘oa’ as in boat, short ‘oo’ as in book etc.)\n– Recognises silent ‘e’ in words (e.g. cake, time, hope, note)\n– Builds and sounds out words using sounds lear\n– Uses consonant blends to build up and break down words (e.g. ri-ng, i-nk, bla-ck, ch-op, cl-ap)\n– Recognises known rhyming words (e.g. fly, sky, dry, cry, try)\n– Distinguishes between long and short vowel sounds orally as in ‘boot’ and ‘book’, ‘fool’ and ‘full’, ‘kite’ and ‘kit’\n– Builds and sounds out words using sounds learnt",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 21,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n5",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 21,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking\nDate completed",
  },
  {
    term: 2,
    kind: "Curriculum Coverage Tracking",
    weeks: "1-10",
    atpPage: 21,
    text: "– Uses handwriting skills taught in Home Language\n– Writes increasingly complex lists with headings, for example, Things plants need: water, soil, air, sunlight\n– With guidance, writes a simple set of instructions, for example, how to grow a plant\n– Writes a paragraph of 4–6 sentences on a familiar topic\n– Organises information in a chart, table or bar graph, for example, the life cycle of a plant\n– Uses the writing process (drafting, writing, editing and publishing)\n– Uses punctuation already taught in Home Language (full stops, commas, question marks, exclamation marks and inverted commas)\n– Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge\n– Builds own word bank and personal dictionary\n– Uses children’s dictionaries (monolingual and bilingual)",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 22,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n6",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 22,
    text: "Curriculum Coverage Tracking Date completed\nExtension activities\nCAPS TOPIC\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)\nSBA Assessment of learning (Formal Assessment)",
  },
  {
    term: 2,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 22,
    text: "– Understands and uses the present progressive, for example, ‘We are planting a seed’\n– Countable and uncountable nouns, for example, bottles/water\n– Revises some of the grammar covered informally in Grades R to 2",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 22,
    text: "DBE workbook pages 22,23\nDraw a picture of your siblings and write a sentence what you do like about them.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 22,
    text: "DBE workbook pages 24,25,26,27,28.29 and page 31",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 22,
    text: "DBE workbook pages 42,43,44\nDraw a picture of something you want to learn.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 22,
    text: "DBE workbook 45,46,47\nDraw a picture of yourself practicing something you want to learn.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 22,
    text: "DBE workbook pages 51,52 and 53. Draw a picture of your caring for someone in your family.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 22,
    text: "DBE workbook pages 54,55, and 56\nDraw a picture where you are being helpful",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 22,
    text: "DBE workbook pages 56,57,58 and 59.\nDraw a picture of someone being picked on.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 22,
    text: "DBE workbook pages 60,61,62 and 63.\nDraw your face to show you were upset when your friend was teasing you.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 22,
    text: "DBE workbook pages 64 and 65",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "1-10",
    atpPage: 22,
    text: "Knowledge of the theme can be a positive attribute.\nUse questioning to determine pre-knowledge.",
  },
  {
    term: 2,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1-10",
    atpPage: 22,
    text: "Big books, Flash cards, Pictures, Posters, Readers\nWork sheets for learners to use while a group is busy with group guided reading\nRealia",
  },
  {
    term: 2,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 22,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.",
  },
  {
    term: 2,
    kind: "SBA Assessment of learning (Formal Assessment)",
    weeks: "1-10",
    atpPage: 22,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– Rubrics, checklists and writing activities can be used.\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 23,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\nASSESSMENT: TERM 2\nPROGRAMME OF ASSESSMENT:\n7",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 24,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\nASSESSMENT FOR LEARNING: CHECKLIST\n8",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 25,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\nASSESSMENT OF LEARNING: SBA ASSESSMENT SCORESHEET\n9",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 26,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 2\n10",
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
      "The DBE publishes Terms 1-4 as one PDF. Pages here are that PDF's page numbers (this term is PDF pages 17-26). The page numbers printed on the pages start again at 1 for each term: printed page 1 of Term 2 is PDF page 17.",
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
      "Pages 23-26 (programme of assessment, checklist, score sheet and rubrics) are printed as pictures of tables, so their words are not in the PDF's text and are not copied; only the running headings and page numbers are in the 'Weekly notes' sheet. They are assessment notes, not imported. A teacher should read them in the PDF.",
    where: "Term 2, pages 23-26",
  },
  {
    area: "Differs from the CAPS book",
    issue:
      "Term 2 Language Use also teaches the simple present and past tense (week 1), is/are (week 2), possessive nouns (week 3), adjectives (week 4), 'a' and 'an' (week 9) and plurals (week 10); the CAPS book's Term 2 language list has only the present progressive, countable and uncountable nouns and revision.",
    where: "Term 2, Language Use",
  },
  {
    area: "Printed as is",
    issue:
      "Kept exactly as printed: 'i-e (Sil)ent e)' (Phonics, week 8) and the song in week 4 beginning 'tried and tried to whistle' with a small letter.",
    where: "Term 2, pages 17 and 20",
  },
  {
    area: "Song row has no name",
    issue:
      "On page 17 the row with the songs has no printed row name, so each week's song is kept in the same objective as that week's greeting.",
    where: "Term 2, Listening and Speaking, page 17",
  },
];
