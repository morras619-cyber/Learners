/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 3, Term 4
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_3.pdf
 * (one PDF for Terms 1-4; Term 4 is PDF pages 37-46).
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
    code: "ENGFAL-G3-T4-01",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "37",
    objectives: [
      { concept: "Week 1", text: "The importance of education", atpPage: 37 },
      { concept: "Week 2", text: "The importance of education", atpPage: 37 },
      { concept: "Week 3", text: "Feeling calm", atpPage: 37 },
      { concept: "Week 4", text: "Feeling calm", atpPage: 37 },
      { concept: "Week 5", text: "Sadness", atpPage: 37 },
      { concept: "Week 6", text: "Sadness", atpPage: 37 },
      { concept: "Week 7", text: "History", atpPage: 37 },
      { concept: "Week 8", text: "History", atpPage: 37 },
      { concept: "Week 9", text: "CONSOLIDATION AND REVISION", atpPage: 37 },
      { concept: "Week 10", text: "CONSOLIDATION AND REVISION", atpPage: 37 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T4-02",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "37-39",
    note: "Done on Mondays, Wednesdays and Fridays\n– Start with a greeting\n– Song/Rhyme\n– Open-ended question (Question with no wrong answer)\n– Vocabulary for the day, and the sight words.",
    objectives: [
      { concept: "Week 1", text: "Greeting", atpPage: 37 },
      { concept: "Week 2", text: "Greeting", atpPage: 37 },
      { concept: "Week 3", text: "Greeting", atpPage: 37 },
      { concept: "Week 4", text: "Greeting", atpPage: 37 },
      { concept: "Week 5", text: "Greeting", atpPage: 37 },
      { concept: "Week 6", text: "Greeting", atpPage: 37 },
      { concept: "Week 7", text: "Greeting", atpPage: 37 },
      { concept: "Week 8", text: "Greeting", atpPage: 37 },
      { concept: "Week 9", text: "Greeting", atpPage: 37 },
      { concept: "Week 10", text: "Greeting", atpPage: 37 },
      {
        concept: "Week 1 (Song/ Rhyme)",
        text: "Lyrics | Actions\nAt school I must work before I play | Pretend to read and write\nI must always try my best every day | Hold up your arms, flex your muscles\nA plan for my future I can see | Hold your hand above your eyes\nAnd I know my success depends on me! | Nod your head and point at yourself\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 38,
      },
      {
        concept: "Week 2 (Song/ Rhyme)",
        text: "Lyrics | Actions\nEducation is important don’t you know? | Clap twice after this line\nEducation is important don’t you know? | Clap twice after this line\nEducation is important | -\nEducation is important | -\nEducation is important don’t you know? | Clap twice after this line\nEducation is the key to success | Clap twice after this line\nEducation is the key to success | Clap twice after this line\nEducation is the key | -\nEducation is the key | -\nEducation is the key to success! | Clap twice after this line\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 38,
      },
      {
        concept: "Week 3 (Song/ Rhyme)",
        text: "Lyrics | Actions\nLet’s meditate together | Join hands with the people next to you\nTogether, together\nLet’s meditate together\nSo we can be calm\nLet’s hold up our hands | Put hands up, palms together in meditation position (as if you’re saying please)\nAnd close our eyes | Close eyes\nLet’s all say ‘Ommm’ | Let your lips and teeth vibrate on the ‘mmm’ sound\nAnd empty our minds | -\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 38,
      },
      {
        concept: "Week 4 (Song/ Rhyme)",
        text: "Lyrics | Actions\nWe take a deep breath in | Breathe in deeply\nWe let a slow breath out | Breathe out slowly\nWe take a deep breath in | Breathe in deeply\nAnd another slow breath out | Breathe out slowly\nLet’s meditate together | Sit with hands pointing up, palms together (as if you’re saying please)\n‘til we all feel calm\nThat’s what it’s all about, ‘Ommm…’ | Close eyes and say ‘Ommm’\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 38,
      },
      {
        concept: "Week 5 (Song/ Rhyme)",
        text: "Lyrics | Actions\nWhen someone you love has gone | -\nAnd you’re feeling sad and alone | Wrap your arms around yourself\nI’ll be there to hold your hand | Hold a friend’s hands in both of yours\nTo listen and understand | -\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 38,
      },
      {
        concept: "Week 6 (Song/ Rhyme)",
        text: "Lyrics | Actions\nCry, cry, it’s okay to cry | Put your arm around a friend’s shoulder (as if to comfort them)\nWhen you’re feeling sad\nThe tears will help to ease your pain\nThen you won’t feel so bad\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 38,
      },
      {
        concept: "Week 7 (Song/ Rhyme)",
        text: "Lyrics | Actions\nWhat do you know about history? | Shrug your shoulders\nThings that happened long ago! | Use your thumbs to point backwards\nA time of kings, and queens and royalty | Put your hands on your head to make a crown\nA world so different to what we know! | --\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 38,
      },
      {
        concept: "Week 8 (Song/ Rhyme)",
        text: "Lyrics | Actions\nHistory history, a time so far | Use your thumbs to point backwards\nWhat a mystery you are | -\nYou can teach us something new | Put your index finger on your head\nThere’s so much to learn about you | Spread your arms out wide\nHistory history, a time so far | Use your thumbs to point backwards\nOh how interesting you are! | -\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 38,
      },
      {
        concept: "Weeks 9-10 (Song/ Rhyme)",
        text: "Revise all the songs and rhymes learnt this term.",
        atpPage: 38,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "education, primary school, secondary school, university, study, subject, pass, fail, graduate, drop out, opportunity, married",
        atpPage: 39,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "lawyer, law, judge, court, classmate, colleague, husband, wife, map, country",
        atpPage: 39,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "calm, meditate, sit, breath, deep breath, in, out, knees, neighbour, fence, peek, mind",
        atpPage: 39,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "exercise, run, hike, stress, diary, nature, calmer, calmest, inference, weird, embarrassed, character\nShow and tell: short oral presentation.",
        atpPage: 39,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "die, death, alive, funeral, funny, juggle, trick, joke, distract, absent, grief, grieving\nShow and tell: short oral presentation.",
        atpPage: 39,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "thoughtful, helpful, grateful, thankful,\nDiscuss the ending –ful with learners. Adding the –ful creates an adjective.\nadvice, relieved, sadness, happiness, feel better, heal, remember, memory",
        atpPage: 39,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "ancestor, ancient, human, structure, museum, history, ruins, ticket, tour guide, build, rebuild\nFormal assessment: Show and tell: short oral presentation..",
        atpPage: 39,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "century, years, international, trade, Egypt, Pyramids, China, beads, dig, carved, ground, underneath",
        atpPage: 39,
      },
      {
        concept: "Weeks 9-10 (Suggested)",
        text: "Revision and assessment\nOral description:\nUse pictures and learners describe the object in the picture to their friend/class. The friend/class guess what it is being described/ match the description with the picture.",
        atpPage: 39,
      },
      {
        concept: "Week 1 (Sight words)",
        text: "whole, tiny, life, without, know\nTeach the sight words using flashcards.\nLearners copy the sight words into their personal dictionaries.\nLearners practice reading the sight words at home.",
        atpPage: 39,
      },
      {
        concept: "Week 2 (Sight words)",
        text: "stopped, smart, important, fewer, they",
        atpPage: 39,
      },
      {
        concept: "Week 3 (Sight words)",
        text: "outside, ground, strange, sound, doing",
        atpPage: 39,
      },
      { concept: "Week 4 (Sight words)", text: "parents, why, weird, calm, tried", atpPage: 39 },
      { concept: "Week 5 (Sight words)", text: "could, try, better, maybe, smile", atpPage: 39 },
      { concept: "Week 6 (Sight words)", text: "say, anything, worse, listen", atpPage: 39 },
      {
        concept: "Week 7 (Sight words)",
        text: "waiting, family, great, their, guide",
        atpPage: 39,
      },
      {
        concept: "Week 8 (Sight words)",
        text: "said, beautiful, proud, ancestors, stood",
        atpPage: 39,
      },
      { concept: "Weeks 9-10 (Sight words)", text: "Revision", atpPage: 39 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T4-03",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – GROUP GUIDED READING AND INDEPENDENT READING",
    atpPages: "40",
    note: "Mondays, Tuesdays, Wednesdays, Thursdays , Fridays",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "Use week 1 to establish whether learners are still in the correct reading group.\nCall learners individually to you to determine their reading group. Try to divide your class into 5 groups. Have 3 texts ready. (One average, one easier, one more difficult. – DBE workbooks can be used or the EGRA tool.)\nGroup 1: This learner knows no or very few words. The learner does not seem to recognise letter-sound relationships.\nGroup 2: This learner knows just a few common words. He/she does not seem to recognise letter-sound relationships. This learner need a lot of help to read previously unseen words.\nGroup 3: This learner knows some common words. This learner needs help to decode previously unseen words.\nGroup 4: This learner knows many common words and can decode most words. This learner occasionally needs help to decode words.\nGroup 5: This learner knows many common words. This learner can decode previously unseen words. This learner reads with fluency and expression. This is one of the best readers in the class.\nWeek 2-10:\n– Listen to one group on a day while the rest of the class can do other activities, e.g. independent reading activities; worksheets or work in the DBE workbook.\n– Select text appropriate for the group.\n– First revise the sight words of the week.\n– Ask individual learners to read to you. Adhere to social distancing if necessary and call learners one by one to come and read to you.",
        atpPage: 40,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T4-04",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – SHARED READING",
    atpPages: "40",
    note: "Tuesdays and Thursday",
    objectives: [
      {
        concept: "Week 1",
        text: "Tuesday: Pre Read (Predict)\nThursday: First Read (Summarise)",
        atpPage: 40,
      },
      {
        concept: "Week 2",
        text: "Tuesday: Second Read (Summarise)\nThursday: Post Read (Story illustration)",
        atpPage: 40,
      },
      {
        concept: "Week 3",
        text: "Tuesday: Pre Read (Predict)\nThursday: First Read (Make inferences - guess)",
        atpPage: 40,
      },
      {
        concept: "Week 4",
        text: "Tuesday: Second Read (Make inferences – guess).\nThursday: Post Read (Oral recount/Summarise)",
        atpPage: 40,
      },
      {
        concept: "Week 5",
        text: "Tuesday: Pre Read (Predict)\nThursday: First Read (Making inferences)",
        atpPage: 40,
      },
      {
        concept: "Week 6",
        text: "Tuesday: Second Read (Making inferences)\nThursday: Post Read (Written comprehension)",
        atpPage: 40,
      },
      {
        concept: "Week 7",
        text: "Tuesday: Pre Read (Predict)\nThursday: First Read (Visualise)",
        atpPage: 40,
      },
      {
        concept: "Week 8",
        text: "Tuesday – Second Read (Visualise)\nThursday- Post Read (Summarise)",
        atpPage: 40,
      },
      { concept: "Week 9", text: "Tuesday: Pre Read\nThursday: First Read", atpPage: 40 },
      { concept: "Week 10", text: "Tuesday: Second Read\nThursday: Post Read", atpPage: 40 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T4-05",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "41",
    note: "Mondays, Wednesdays , Fridays",
    objectives: [
      {
        concept: "Week 1",
        text: "Vowel digraph: -ar far, star, bar, chart, car\n-er her, mother, father, monster\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 41,
      },
      {
        concept: "Week 2",
        text: "Vowel digraph: -ir bird, shirt, dirt, first\n-or short, port, sort, fork, corn\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 41,
      },
      {
        concept: "Week 3",
        text: "Vowel digraph: -ur hurt, fur, curl, burn, turn\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 41,
      },
      {
        concept: "Week 4",
        text: "spr- sprig, Spring, spray, sprint, sprung, sprout, spree, Sprite\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 41,
      },
      {
        concept: "Week 5",
        text: "str- stream, strike, strong, stretch, strap, street\nMonday:\nIntroduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 41,
      },
      {
        concept: "Week 6",
        text: "dr- dream, dry, drink, drop, drip, drift\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 41,
      },
      { concept: "Week 7", text: "Revision\nFormal Assessment", atpPage: 41 },
      {
        concept: "Week 8",
        text: "Revision\n-tch catch, fetch, watch, match, batch, crutch\nMonday:\nIntroduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 41,
      },
      {
        concept: "Week 9",
        text: "Revision\nSuffixes, e.g. lonely, strongly, singing, running, cooked, played",
        atpPage: 41,
      },
      { concept: "Week 10", text: "Revision", atpPage: 41 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T4-06",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "42",
    note: "Tuesdays and Thursdays",
    objectives: [
      {
        concept: "Week 1",
        text: "Planning and Drafting Tuesday:\nShared Writing with the teacher: Write a letter to a friend telling them why education is important.\nThursday:\nAdding sentences to the paragraph. Explain the conclusion sentence – summarises feelings about learning something new.",
        atpPage: 42,
      },
      {
        concept: "Week 2",
        text: "Tuesday: Edit Learners read their writing to their partner.\nHelp their partner look for and fix mistakes.\nRead the checklist and make sure all items have been completed.\nI used capital letters.\nI used punctuation (.!?)\nI read my sentences out loud.\nI checked my spelling (I circled words I need help with)\nThursday:\nWrite the letter in the classwork book.",
        atpPage: 42,
      },
      {
        concept: "Week 3",
        text: "Planning and Drafting Tuesday:\nShared Writing: Write a paragraph about something new you would like to learn.\nThursday:\nAdding sentences to the paragraph. Explain the conclusion sentence – summarises feelings about learning something new.",
        atpPage: 42,
      },
      {
        concept: "Week 4",
        text: "Tuesday: Edit Learners read their writing to their partner.\nHelp their partner look for and fix mistakes.\nRead the checklist and make sure all items have been completed.\nI used capital letters.\nI used punctuation (.!?)\nI read my sentences out loud.\nI checked my spelling (I circled words I need help with)\nThursday:\nPublish and share\nLearners write their paragraphs and read it to their partners.",
        atpPage: 42,
      },
      {
        concept: "Week 5",
        text: "Planning and Drafting Tuesday:\nWrite a paragraph about a time you felt sad.\nLearners write the topic sentence.\nThen add the supporting sentences.\nThursday:\nLearners add a conclusion sentence.",
        atpPage: 42,
      },
      {
        concept: "Week 6",
        text: "Tuesday: Edit\nWrite a paragraph about a time you felt sad, but someone made you feel better. Use the checklist,\nThursday: Publish and share\nFormal Assessment: Written",
        atpPage: 42,
      },
      {
        concept: "Week 7",
        text: "Tuesday: Write a list with headings of interesting facts learnt about history.\nThursday:\nWritten: Complete the graph in the classwork book.",
        atpPage: 42,
      },
      {
        concept: "Week 8",
        text: "Tuesday:\nEdit\nThursday: Publish and share\nWritten: Complete the graph in the DBE Workbook.",
        atpPage: 42,
      },
      {
        concept: "Week 9",
        text: "Tuesday:\nShared Writing: What are we going to do this holiday?\nThursday:\nCopy/Write at least 3 sentences in the classwork book.",
        atpPage: 42,
      },
      { concept: "Week 10", text: "Revision", atpPage: 42 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G3-T4-07",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LANGUAGE USAGE",
    atpPages: "43",
    note: "FRIDAYS",
    objectives: [
      {
        concept: "Week 1",
        text: "Practice putting simple sentences in the past tense. Revise the use of punctuation: capital letters and full stops.",
        atpPage: 43,
      },
      {
        concept: "Week 2",
        text: "Articles: ‘the’ and ‘a’\nExplain: ‘the’ is used with specific nouns; ‘a/an’ is used with general nouns.",
        atpPage: 43,
      },
      {
        concept: "Week 3",
        text: "Possessive pronouns: my, your, his, her, their, our",
        atpPage: 43,
      },
      {
        concept: "Week 4",
        text: "Comparative adjectives: small – smaller – smallest, important – more important – most important",
        atpPage: 43,
      },
      {
        concept: "Week 5",
        text: "Practice putting simple sentences in the future tense.\nRevise the use of punctuation: capital letters and full stops.",
        atpPage: 43,
      },
      { concept: "Week 6", text: "Language game: prepositions", atpPage: 43 },
      {
        concept: "Week 7",
        text: "Personal pronouns: he, his, she, her\nFormal Assessment",
        atpPage: 43,
      },
      {
        concept: "Week 8",
        text: "Language game: countable and uncountable nouns.\nCountable nouns, e.g. bird, book, pen\nUncountable nouns, e.g. sugar, milk, sand, water",
        atpPage: 43,
      },
      { concept: "Weeks 9-10", text: "Revision of all taught language structures.", atpPage: 43 },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 37,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\n2021 Annual Teaching Plan – Term 4: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 3\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n1",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 37,
    text: "Suggested Theme\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 38,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n2",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 38,
    text: "Song/ Rhyme",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 39,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n3",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 39,
    text: "Curriculum Coverage Tracking Date completed\nSuggested Vocabulary The vocabulary taught will depend on the theme that is chosen. (Teach 4 words a day)\nSight words",
  },
  {
    term: 4,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 39,
    text: "– Continues to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Follows and gives instructions.\n– Understands and responds to simple questions.\n– Asks for clarification.\n– Responds to and makes requests.\n– Participates in a short conversation on a familiar topic.\n– Identifies an object from a simple oral description.\n– Talks about objects in a picture or photograph in response to teacher’s instruction.\n– Listens to and gives a simple oral recount.\n– Understands and uses language structures in context.\n– Memorises and performs simple poems, action rhymes and songs.\n– Plays language games.\n– Begins to develop understanding and ability to use simple language structures in context: present and past tenses; countable and uncountable nouns, articles: ‘a’ and ‘the’; prepositions; comparative adjectives.\n– Reads aloud from own book in a guided reading group with the teacher. The whole group reads the same story or non-fiction text with the teacher.\n– Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words).\n– Reads with increasing fluency and expression.\n– Shows an understanding of punctuation when reading aloud.\n– Continues to build a sight vocabulary from the guided, shared and independent reading.\n– Listens to short stories, recounts or non-fiction texts told or read from a Big Book or illustrated poster.\n– Answers comprehension questions.\n– Predicts what will happen next in a story or personal recount.\n– Reads a short written text with the teacher, using the title for prediction.\n– Expresses feelings about the story.\n– Retells the story.\n– With the teacher’s help, gives a simple summary of the non-fiction text.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 40,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n4",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 40,
    text: "Curriculum Coverage Tracking Date completed\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 41,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n5",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 41,
    text: "Core Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic",
  },
  {
    term: 4,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 41,
    text: "– Recognises at least five new vowel digraphs (e.g. ‘ar’ as in ‘far’, ‘er’ as in ‘her’, ‘ir’ as in ‘bird’, ‘or’ as in ‘short’, ‘ur’ as in ‘hurt’.\n– Recognises the first sound (onset) and the last syllable (rime) in more complex patterns (e.g. ‘dr-eam; cr-eam; scr-eam; str-eam’)\n– Builds and sounds out words using sounds learnt.\n– Recognises more complex word families (e.g. ‘-tch’)\n– Recognises and uses some suffixes (e.g. ‘es’, ‘ies’, ‘-ly’, ‘-ing’, ‘-ed’)\n– Builds and sounds out words using sounds learnt.\nWriting skills:  Uses handwriting skills taught in Home Language.  Writes increasingly complex lists with headings.  Writes a paragraph of 6-8 sentences on a familiar topic.  Organises information in a chart, table or bar graph.  Writes a personal recount of experiences.  Together with the teacher, writes a simple story and copies it (Shared Writing).  Uses the writing process (drafting, writing, editing and publishing).  Uses punctuation already taught in Home Language (. , ? ! “ “). | Spelling:  Spells common words correctly and attempts to spell unfamiliar words using phonic knowledge.  Builds own word bank and personal dictionary.  Uses a children’s dictionary where necessary.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 42,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n6",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 42,
    text: "Core Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 43,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n7",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 43,
    text: "Curriculum Coverage Tracking Date completed\nExtension activities\nCAPS Topic\nCore Concepts, Skills and Values\nRequisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)\nSBA Assessment of learning (Formal Assessment)",
  },
  {
    term: 4,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 43,
    text: "Language structures:\n– Uses past tense with increasing accuracy.\n– Understands and uses the future tense.\n– Understands and uses comparative adjectives.\n– Revises some of the grammar covered informally in Grade R to 2.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 43,
    text: "DBE workbook 2 pages 34, 35 (Word work), 35 (Let’s Write)\nDraw and write why education is important.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 43,
    text: "DBE workbook 2 pages 36, 37, 38- 39, 40",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 43,
    text: "DBE workbook 2 pages 41, 42, 43 Draw and write about something that makes you feel calm.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 43,
    text: "DBE workbook 2 pages 45, 46, 47\nDraw and write about what you think the last time you felt sad.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 43,
    text: "DBE workbook 2 pages 50, 51, 51-53\nDraw a portrait of yourself. Write sentences to describe how you look.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 43,
    text: "DBE workbook 2 pages 54, 55, 56- 57, 58\nComplete activity cards for phonics/ comprehension/ writing.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 43,
    text: "DBE workbook 2 pages 61, 62-63, 64- 65\nWrite a story about your granny when she was young.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 43,
    text: "DBE workbook 2 pages 69. 70. 71- 72, 73-75",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 43,
    text: "Complete the activities in the DBE Workbook\nComplete activity cards for phonics/ comprehension/ writing.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 43,
    text: "Complete the activities in the DBE Workbook\nComplete activity cards for phonics/ comprehension/ writing.",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "1-10",
    atpPage: 43,
    text: "Knowledge of work done in grade 2.\nKnowledge of the theme can be a positive attribute.\nUse questioning to determine pre-knowledge.",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1-10",
    atpPage: 43,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nWork sheets for learners to use while a group is busy with group guided reading\nRealia",
  },
  {
    term: 4,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 43,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.",
  },
  {
    term: 4,
    kind: "SBA Assessment of learning (Formal Assessment)",
    weeks: "1-10",
    atpPage: 43,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– Rubrics, checklists and writing activities can be used.\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 44,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nASSESSMENT\nPROGRAMME OF ASSESSMENT:\n8",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 45,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nASSESSMENT OF LEARNING: SCORESHEET\n9",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 46,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 3 TERM 4\nRUBRIC EXAMPLES:\nTHE FOLLOWING RUBRICS ARE JUST EXAMPLES…………. THE TEACHER IS ALLOWED TO USE HER OWN\n10",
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
      "The DBE publishes Terms 1-4 as one PDF. Pages here are that PDF's page numbers (this term is PDF pages 37-46). The page numbers printed on the pages start again at 1 for each term: printed page 1 of Term 4 is PDF page 37.",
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
      "Pages 44-46 (programme of assessment, checklist, score sheet and rubrics) are printed as pictures of tables, so their words are not in the PDF's text and are not copied; only the running headings and page numbers are in the 'Weekly notes' sheet. They are assessment notes, not imported. A teacher should read them in the PDF.",
    where: "Term 4, pages 44-46",
  },
  {
    area: "Differs from the CAPS book",
    issue:
      "Term 4 Language Usage also teaches the past tense (week 1), the articles 'the' and 'a' (week 2), possessive pronouns (week 3), prepositions (week 6), personal pronouns (week 7) and countable and uncountable nouns (week 8); the CAPS book's Term 4 language list has the future tense, comparative adjectives and revision. Phonics week 7 is revision and formal assessment, and weeks 9-10 are revision.",
    where: "Term 4, Language Usage and Phonics",
  },
];
