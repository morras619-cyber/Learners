/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 2, Term 3
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_2_Term_3.pdf.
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
    "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 2, Term 3",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_2_Term_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G2-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "1",
    objectives: [
      { concept: "Week 1", text: "Traditions", atpPage: 1 },
      { concept: "Week 2", text: "Traditions", atpPage: 1 },
      { concept: "Week 3", text: "Community", atpPage: 1 },
      { concept: "Week 4", text: "Community", atpPage: 1 },
      { concept: "Week 5", text: "Creative thinking", atpPage: 1 },
      { concept: "Week 6", text: "Creative thinking", atpPage: 1 },
      { concept: "Week 7", text: "Healthy eating", atpPage: 1 },
      { concept: "Week 8", text: "Healthy eating", atpPage: 1 },
      { concept: "Week 9", text: "Worried and afraid", atpPage: 1 },
      { concept: "Week 10", text: "Worried and afraid", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "1-3",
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
        text: "Lyrics | Actions\nThese are Grand- mother’s glasses | make circles around each eye with fingers\nThis is Grand- mother’s cap | hold fingers interlocked overhead\nThis is the way she folds her hands | fold hands\nAnd lays them in her lap | lay hands in lap.",
        atpPage: 1,
      },
      {
        concept: "Week 2 (Song/ Rhyme)",
        text: "Lyrics | Actions\nThese are Grand- mother’s glasses | make circles around each eye with fingers\nThis is Grand- mother’s cap | hold fingers interlocked overhead\nThis is the way she folds her hands | fold hands\nAnd lays them in her lap | lay hands in lap.",
        atpPage: 1,
      },
      {
        concept: "Week 3 (Song/ Rhyme)",
        text: "Lyrics | Actions\nStone soup, stone soup Bubbling in the pot | Shimmy and shake to show water bubbling\nStone soup, stone soup Getting nice and hot! | Rub hands together in anticipation\nLet’s each add a little To the water in the pot | Pretend to put something in a pot\nThen stir it altogether What a lot we’ve got! | Pretend to stir a pot\nStone soup, stone soup Bubbling in the pot | Shimmy and shake to show water bubbling\nStone soup, stone soup Getting nice and hot! | Rub hands together in anticipation",
        atpPage: 1,
      },
      {
        concept: "Week 4 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI will share my food with my brothers and my sisters | Hold out your hands\nwill share my food with love | Make a heart shape with your hands\nI will share my food with my brothers and my sisters | Hold out your hands\nIn the name of God above | Point to the sky and smile",
        atpPage: 1,
      },
      {
        concept: "Week 5 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI use news- paper, news- paper, news- paper I use news- paper to make a soccer ball | Pretend to wrap news- paper around a small ball\nI use a packet, a packet, a packet I use a packet to make a soccer ball | Pretend to wrap a packet around the ball\nI use a handbag, a handbag, a handbag | Pretend to put the ball into a handbag",
        atpPage: 1,
      },
      {
        concept: "Week 6 (Song/ Rhyme)",
        text: "Lyrics | Actions\nLet’s get creative | Point to your head\nLet’s make somethin g new | Pretend to make somethin g\nThen we can sit and play\nTogether , me and you. | Point to yourself, point to your friend\nLet’s get creative | Point to your head\nCreativity is free\nThen we can sit and play | Pretend to make somethin g\nTogether you and me!",
        atpPage: 1,
      },
      {
        concept: "Week 7 (Song/ Rhyme)",
        text: "Lyrics | Actions\nDon’t eat lots of snacks | Wag your finger and shake your head\nYour body won’t like that! | Hold your fists up to fight\nFruit and veg are good to eat, | Nod your head up and down\nHealthy foods can be a treat! | Hold your thumbs up and smile",
        atpPage: 1,
      },
      {
        concept: "Week 8 (Song/ Rhyme)",
        text: "Lyrics | Actions\nProteins make us smart and strong | Point at your head and then flex muscles\nToo much sugar is so wrong! | Shake your head and cross your arms\nFruit is a healthy treat, | Smile and hold up one finger\nAnd so are beans and eggs and meat! | Hold up fingers two, three and four",
        atpPage: 1,
      },
      {
        concept: "Week 9 (Song/ Rhyme)",
        text: "Lyrics | Actions\nDon’t keep worries in your head | Wag your finger and shake your head\nTell your teacher or mom instead | Pretend to whisper in someone ’s ear\nShare your fears, yes you must\nTell them to someone you trust! | Smile",
        atpPage: 1,
      },
      {
        concept: "Week 10 (Song/ Rhyme)",
        text: "Lyrics | Actions\nWhen I’m not feeling fine | Shake your head ‘no’\nkeep this in my mind | Put your finger to your head\nI can take a breath or two | Put your hand on your chest\nI take a deep breath in | Breath\nlet a slow breath out | Breath out slowly\nAnd again, in and out… | Keep breathing",
        atpPage: 1,
      },
      {
        concept: "Week 1 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Question of the day)",
        text: "Adapt the question to suit your theme; for example “ Did you ever had an argument with your friend? “",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Question of the day)",
        text: "Adapt the question to be related to your theme and vocabulary taught for the week",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Question of the day)",
        text: "I use a handbag to make a soccer ball\nI use a plastic bag, plastic bag, plastic bag I uses a plastic bag to make a soccer ball | Pretend to put the ball into a plastic bag and to close it\nNow I plays soccer, soccer, soccer Now I plays soccer with his soccer ball!\nAdapt the question to relate to your theme for example. Which animal do you like? A zebra with stripes or a leopard with spots?",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Question of the day)",
        text: "Adapt the question to relate to your theme .",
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
        concept: "Week 1 (Suggested Vocabulary)",
        text: "slaughter, animal, celebration, tradition, song, dance, learn, culture, pot, clay, dry, design",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Suggested Vocabulary)",
        text: "church, mosque, religion, pray, carry on, scratch, shiny, inside, holidays, celebrate, clothing, jewellery",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Suggested Vocabulary)",
        text: "town, city, village, community, place, school, church, shop, helpful, teacher, farmer, herder",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Suggested Vocabulary)",
        text: "soup, ingredient, slaughter, stir, trick, villagers, plan, thin, sneaky, clever, rich, poor",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Suggested Vocabulary)",
        text: "creative, idea, old, new, find, newspaper, handbag, packet, toy, make, search, Practice",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Suggested Vocabulary)",
        text: "creative, idea, old, recycle, trash, bin, string, problem, solution, solve, determined, wear, necklace, music, instrument",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Suggested Vocabulary)",
        text: "healthy, unhealthy, snack, treat, protein, meat, eggs, peanuts, focus, strong, brain, body",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Suggested Vocabulary)",
        text: "kitchen, cabinet, delicious, disgusting, culture, embarrassed, point, respect, full, hungry, yard, field",
        atpPage: 3,
      },
      {
        concept: "Week 9 (Suggested Vocabulary)",
        text: "afraid, scared, spider, snake, worry, worried, nervous, trust, hungry, pay, paid, fees",
        atpPage: 3,
      },
      {
        concept: "Week 10 (Suggested Vocabulary)",
        text: ", cry, shake, scream, shoulder, exam, meet, people, sports, comfort, kiss, money, buy",
        atpPage: 3,
      },
      { concept: "Week 1 (Sight words)", text: "soil, mixed, own, round, night", atpPage: 3 },
      { concept: "Week 2 (Sight words)", text: "rain, woke, ruined, dance, first", atpPage: 3 },
      {
        concept: "Week 3 (Sight words)",
        text: "spare, worried, quickly, village, delicious",
        atpPage: 3,
      },
      { concept: "Week 4 (Sight words)", text: "famous, share, tasty, bowl, more", atpPage: 3 },
      { concept: "Week 5 (Sight words)", text: "it’s, friend, there, thinks, uses", atpPage: 3 },
      { concept: "Week 6 (Sight words)", text: "wants, didn’t, because, asked, was", atpPage: 3 },
      {
        concept: "Week 7 (Sight words)",
        text: "auntie, better, dried, disgusting, other",
        atpPage: 3,
      },
      { concept: "Week 8 (Sight words)", text: "kitchen, boiled, strong, teased, ate", atpPage: 3 },
      { concept: "Week 9 (Sight words)", text: "heard, voice, how, couldn’t, paid", atpPage: 3 },
      { concept: "Week 10 (Sight words)", text: "ever, new, next, year, wondered", atpPage: 3 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – SHARED READING",
    atpPages: "3",
    note: "TUESDAYS AND THURSDAYS\nLet learners make predictions ( pre read) visualise, make inferences ( make a good guess) , make connections",
    objectives: [
      {
        concept: "Week 1",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 2",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 3",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 4",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 5",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 6",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 7",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 8",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 9",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
      {
        concept: "Week 10",
        text: "Tuesday 1 Pre Read\nThursday – First Read\nTuesday2- Second read\nThursday2 – Post reading activity",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "GROUP GUIDED READING LISTEN TO ONE GROUP PER DAY",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Revise your groups if needed\n– Divide your class into 5 groups\n– Give the rest of the class an activity to do while you are busy with the group for the day (worksheet, DBE workbook etc.)\n– Select text appropriate to the reading ability of the group\n– Revise sight words that will appear in the text\n– Teach learners word attacking skills.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T3-05",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "4",
    note: "MONDAYS, WEDNESDAYS , FRIDAYS",
    objectives: [
      {
        concept: "Week 1",
        text: "Do revision of sounds taught in term 1 on the first two days sp spill, spell, spank, spunk, spit, spat, spin, spot\nIntroduce the sound and words.\nSegmenting and blending\nPlay a game like letter swap\nLearners write the words in their exercise books.",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "Do revision of sounds taught s sh- ship, shop, shut, shed, shell, shack, shock, shall\nIntroduce the sound and words.\nSegmenting and blending.\nLearners write the words in their exercise books.",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "Do revision of previous sounds and words.\n-sh wish, fish, cash, bush, push, wash, crash, trash\nIntroduce the sound and words.\nSegmenting and blending.\nLearners write the words in their exercise books.",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "Review past sounds Review past words th then, theft, they, think, thank, that, theft, the Introduce the sound and words.\nSegmenting and blending.\nLearners write the words in their exercise books.",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "Review past sounds Review past words\nWord families\nGroup common words into word families – Rearrange the words bin | bed | why fed | pin | my fly | shed | tin",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "Review past sounds Review past words\n-ch chin, chop, check, chain, much, such, each\nIntroduce the sound and words.\nSegmenting and blending.\nLearners write the words in their exercise books.",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "Review past sounds Review past words th bath, cloth, with, mouth, maths, tooth, fifth, depth\nIntroduce the sound and words.\nSegmenting and blending.\nLearners write the words in their exercise books.",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "Review past sounds Review past words sl/ and /-ing/ slash/slashing; slip/slipping; sling/slinging\nIntroduce the sound and words.\nSegmenting and blending.\nLearners write the words in their exercise books.",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "Review past sounds\nReview past words\n-oo- pool, fool, tool, drool, spoon, soon, moon, loon\nIntroduce the sound and words.\nSegmenting and blending\nPlay a game like letter swap.",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "Review past sounds Review past words ch/ and /-ed/ - rich, such, much, chatted, chipped, chopped, chilled, checked\nIntroduce the sound and words.\nSegmenting and blending.\nLearners write the words in their exercise books.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T3-06",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING (twice during the week)",
    atpPages: "5",
    note: "Remember to model the writing on the board first……….",
    objectives: [
      {
        concept: "Week 1",
        text: "Day 1\nI want to learn how to…just like my…\nHe / she is…\nDay 2:\nI am…",
        atpPage: 5,
      },
      {
        concept: "Week 2",
        text: "Day 1\nIn my family we… We do this because…\nDay 2\nI like when…\nI also like…",
        atpPage: 5,
      },
      {
        concept: "Week 3",
        text: "Learners write about a place in their community that they like.\nDay 1\nI like…\nI like it because…\nDay 2\nWhen I go there, I…\nI also…",
        atpPage: 5,
      },
      {
        concept: "Week 4",
        text: "Learners write about persons in their community they admire.\nDay 1\nI want to be like…….\nI think he/she is…\nDay 2\nWrite a message on a card to thank a person in your community.",
        atpPage: 5,
      },
      {
        concept: "Week 5",
        text: "Learners write about a toy they would love to make.\nDay 1\nI want to make a… First, I need…\nDay 2\nNext I need…..\nI can’t wait",
        atpPage: 5,
      },
      {
        concept: "Week 6",
        text: "Learners write about a future invention.\nDay 1\nOne day……\nIt will help with….\nDay 2\nWe will all be ….. The world will be ….",
        atpPage: 5,
      },
      {
        concept: "Week 7",
        text: "Day 1\nFruits and vegetables I like to eat:\n1. I like…\n2. I like…\n3. I like…\nDay 2\nProteins I like to eat:\n1.I like…\n2.I like…\n3.I like…",
        atpPage: 5,
      },
      {
        concept: "Week 8",
        text: "Day 1\nMy favourite healthy food is…. …………. I love this food because……..\nDay 2\nI want to try……….. I want to try because….",
        atpPage: 5,
      },
      {
        concept: "Week 9",
        text: "Day 1\nDear ____,\nI felt afraid of… When I felt afraid, you…\n…\nDay 2\nIt was kind when you…\nThank you for… Love, ____…",
        atpPage: 5,
      },
      {
        concept: "Week 10",
        text: "Day 1\nI am worried about………………… I am also worried about…………\nDay 2\nI don’t need to worry because…………….. I will tell………..",
        atpPage: 5,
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\n2021 Annual Teaching Plan – Term 3: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 2\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n1",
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n2",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Question of the day",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n3",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Curriculum Coverage Tracking Date completed\nCore Concepts, Skills and Values\nSuggested Vocabulary\nSight words\nCAPS Topic",
  },
  {
    term: 3,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 3,
    text: "– Continues to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Follows and gives a short sequence of instructions.\n– Understands and responds to simple questions.\n– Make simple requests and statements.\n– Identifies an object from a simple oral description.\n– Talks about objects in a picture in response to teacher’s instruction.\n– Listens to and gives a simple recount.\n– Memorises and performs simple poems, action rhymes and songs.\n– Plays language games.\n– Reads aloud from own book in a guided reading group with the teacher. This means the whole group reads the same\n– story or non-fiction text with the teacher\n– Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics,\n– context clues, structural analysis, sight words)\n– Reads with increasing fluency and expression\n– Shows an understanding of punctuation when reading aloud\n– Continues to build a sight vocabulary from the guided, shared and independent reading\n– Builds up and breaks down simple words beginning with a single consonant into onset and rime (e.g. p-ig, h-en)\n– Groups common words into word families (e.g. bin, pin, tin)\n– Recognises common endings in words ‘ing’ and ‘ed’\n– Recognises common consonant digraphs (e.g. sh, ch, th) at the beginning and end of words.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n4",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "CAPS TOPIC\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\nTerm 3\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n52 days\n5",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Curriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 3,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 5,
    text: "Writing skills:  Uses handwriting skills taught in Home Language.  Writes a caption for a picture.  Completes sentences by filling in missing words.  Writes sentences using words containing the phonic sounds and common sight words already taught.  Writes sentences using a frame.  Writes some short, simple texts already taught in Home Language, e.g. message on a card. | Language structures:  Uses some nouns and pronouns (I, you, he, she, it, etc.) when writing.  Uses punctuation already taught in Home Language (capital letters and full stops) Spelling:  Writes familiar words and sentences from dictation.  Spells words correctly from memory.  Uses a children’s dictionary where necessary.  Builds own word bank and personal dictionary.",
  },
  {
    term: 3,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\n6",
  },
  {
    term: 3,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "Extension activities\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 6,
    text: "DBE Workbook 1 Pages 67,69 and 70 Draw your last birthday",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 6,
    text: "DBE Workbook 1",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 6,
    text: "DBE Workbook 2 Pages 3 and 4\nDraw a picture of your community.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 6,
    text: "DBE Workbook 3 pages 5,6 and 7\nLearners write about the people and places in their community.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 6,
    text: "DBE Workbook 2 pages 8 and 9\nLearners write about an idea they have.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 6,
    text: "DBE Workbook 2 pages 10,12,13\nLearners write about a time they were creative.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 6,
    text: "DBE Workbook 2 Pages 14,25,16,17.\nLearners draw food they would love to eat. l",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 6,
    text: "DBE Workbook 2 pages 18,19 and 20. Learners draw a picture of healthy food.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 6,
    text: "DBE Workbook 2 pages 21,22,23,24\nLearners draw something they are scared of.",
  },
  {
    term: 3,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 6,
    text: "DBE workbook 2 pages 26,27,28\nLearners draw a face that is frightened.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "1",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "2",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "3",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "4",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "5",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "6",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "7",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "8",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "9",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Requisite Pre- Knowledge",
    weeks: "10",
    atpPage: 6,
    text: "Learners are familiar with the topic.",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1",
    atpPage: 6,
    text: "Big books\nFlash cards Pictures Posters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "2",
    atpPage: 6,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "3",
    atpPage: 6,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "4",
    atpPage: 6,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "5",
    atpPage: 6,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "6",
    atpPage: 6,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "7",
    atpPage: 6,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "8",
    atpPage: 6,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "9",
    atpPage: 6,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "10",
    atpPage: 6,
    text: "Big books\nFlash cards Pictures\nPosters\nReaders\nDBE Workbook 1",
  },
  {
    term: 3,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 6,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\nASSESSMENT\nPROGRAMME OF ASSESSMENT:\nComponent What skills will be assessed Form of Assessment tool Score Date to be Date completed\nassessment (Suggestion) completed\nListening  Gives a simple recount Answer simple literal questions about text/story Demonstrates understanding of Observation/ Checklist By week 9\nand basic vocabulary practical and Oral\nSpeaking  Retells a story that is told or read ( at least 3 or 4 sentences) Rubric 10\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. By week 9 you should be able to complete the checklist and score\neach learner on 2 skills according to the rubric. On SASAMS we enter 1 score for listening and speaking\nPhonics  Build up and break down words Group word families Recognises words with – ed, -ing ends Observation/ Checklist n/a By week 9\nConsonant blends: sh-, ch-, th, at beginning and end of words practical & Oral\nOral\n Spelling: Word list of 10 words and 1-2 sentences dictation Rubric 5+10\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Oral Phonic skills will be observed and assessed during daily lessons\nactivities. By week 9 you should be able to score each learner accordingly using the attached checklist and rubric. On SASAMS we enter 1 score for Phonics\nReading  Word recognition: Sight words: 40 - 50 words Observation & Oral Checklist n/a By week 9\nOral\n Group Guided Reading Sessions Assess each learner on oral reading choose a text (DBE Workbook, Rubric 10\nReader) which has at least 40-50 words and ask questions about the text.\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. Learners will be observed and assessed on these reading skills during\nyour daily class activities and by week 9 you should be able to score each child according the rubric. On SASAMS we enter 1 score for listening and speaking\nWriting  Writes and illustrates birthday card /a get well card Written Rubric 5 By week 9\n Writes a sentence from dictation, punctuate the sentence. Classwork book\nTeacher notes: Writing skills should be observed during shared reading lessons and by Week 9 you should be able to complete the checklist based on your observations. There is no formal writing activity and n recording on SASAMS.\nTOTAL SCORE: Scores will be captured on SASAMS. The score will be converted to indicate level 1-7\n7",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\nASSESSMENT FOR LEARNING: CHECKLIST TO USE\nLISTENING AND SPEAKING PHONICS READING WRITING COMMENT\n,\nf g n\ns s n , o\nodihsi\nnrtt\nogoo , d a\ni n d , r t\ntiwwe - o c\nsdhwi\nennn – c d\nuaww , f e\ntqth - o m\nnsooit h c\nulrddwsdon\noasnre\nr e : s f\nMark with x or cdkkessedt\n√ eeaali : r e n\nit nyidddnce\nrlureemrnoo\nyarroniwns\neerslbbaeate\nllofwlitte\nppteuddbnnh\nstbdsggh\nm m / annrtnget\niitraaaenioise\nssxtcosncs\nsowiaat\nareppnnne 0 a\netnvuuiru\nstopgog 5 s t\newucdduossedec\nsmillcnr – t\nvosiiodbori n\ninbeauurenot 0 u\nGAaDbBBGReCaW 4 W p\nLearner’s names\nASSESSMENT OF LEARNING: SCORESHEET\nListening and PHONICS READING WRITING TOTAL COMMENTS\nSpeaking\nd s\nl 0 e ll\no c e\nt 1\nsnsw\nf e\nioet\nt t 0 t\na t n 5 e\ns a g\nh i e - r\nt l s 0 t\n4 s a\ny 4 d 2 u /\nr r , l\nr o - l d\no 1 g i r\nt o ) n\nsWdda\n3 s i c\ne : n d n\na ( n a\ncgaay\nsdnnoea\nlaisirss\nlelted\neetldaldth\ntrnertarit\nepocrorrr\nreiWia\nRosSwdOwbc\nDATE\nSCORE 5 15 5 5 30\nNAMES OF\nLEARNERS\n1\n2\n3\n4\n5\n8",
  },
  {
    term: 3,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 3\nRUBRIC EXAMPLES:\n9",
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
