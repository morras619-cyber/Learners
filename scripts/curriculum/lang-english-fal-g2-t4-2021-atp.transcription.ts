/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 2, Term 4
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_2_Term_4.pdf.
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
    "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 2, Term 4",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_2_Term_4.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G2-T4-01",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "1",
    objectives: [
      { concept: "Week 1", text: "Solving problems", atpPage: 1 },
      { concept: "Week 2", text: "Solving problems", atpPage: 1 },
      { concept: "Week 3", text: "Historical figures", atpPage: 1 },
      { concept: "Week 4", text: "Historical figures", atpPage: 1 },
      { concept: "Week 5", text: "Bullying and appearance", atpPage: 1 },
      { concept: "Week 6", text: "Bullying and appearance", atpPage: 1 },
      { concept: "Week 7", text: "Using technology for good", atpPage: 1 },
      { concept: "Week 8", text: "Using technology for good", atpPage: 1 },
      { concept: "Week 9", text: "CONSOLIDATION AND REVISION", atpPage: 1 },
      { concept: "Week 10", text: "CONSOLIDATION AND REVISION", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T4-02",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "1-3",
    note: "Done on Mondays, Wednesdays and Fridays\n– Start with a greeting\n– Song/Rhyme\n– Open-ended question (Question with no wrong answer)\n– Vocabulary for the day, and the sight words.",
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
        concept: "Week 1 (Song/ Rhyme Question of the day)",
        text: "LYRICS | ACTIONS\nEvery problem has a solution | Put your index finger in the air\nBig or small there’s a resolution! | Stretch your hands out wide, bring your hands together again\nWe solve problems every day, | --\nWhat problem have you solved today? | Turn and ask your partner\nRecounts personal news.\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nI have a problem, and so do you | Point to yourself, and then to a friend\nLet’s think together about what to do | Put your finger to your head, thinking\nLet’s find the answers in good time | Point to your wrist, like you you’re wearing a watch\nSo we can leave our problems behind! | Point behind yourself\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nWhen the queen, goes marching in | March on the spot\nWhen the queen goes marching in | March on the spot\nPeople stop and stare in wonder | Stop and open your eyes wide\nWhen the queen goes marching in | March on the spot\nWhen the king goes marching in | March on the spot\nWhen the king goes marching in | March on the spot\nPeople stop, and stare in wonder | Stop and open your eyes wide\nWhen the king goes marching in | March on the spot\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nHistory is his story | Point at a boy as you say ‘his’\nBut not only his! | Shake your head and fold your arms\nIt’s also her story | Point at a girl as you say ‘her’\nAnd your story | Point at someone as you say ‘your’\nAnd my story too! | Point at yourself as you say ‘my’\nRecounts personal news.\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nEveryone stand up tall and proud | Stand up tall\nWe’re gonna stop bullying now! | Put your hand up like a stop sign\nEveryone march in place and sing | March in place\nLet’s work together to stop bullying! | Hold hands with the people next to you\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nWe can’t have kids who say mean things | Shake your finger from side to side\nOr push and shove | Pretend to push and shove\nOr pinch and tease | Pretend to pinch and tease\nLet’s be kind | Shake hands with a partner\nSay no to bullies | Shake your head from side to side\nLet’s be kind | Hug a partner\nSAY NO TO BULLIES! | Say this loud and stamp your foot\nFormal Assessment: Recounts personal news.\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nOur world belongs to us | Spread your arms out wide\nTake good care of it we must! | Hug yourself tightly\nThere’s something each of us can do | Point to everyone around you\nTo keep it great for me and you! | Point to yourself,\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Song/ Rhyme Question of the day)",
        text: "Lyrics | Actions\nYou can help save the world | Spread your arms out wide\nIn the little things you do | Put your fingers together\nIt doesn’t have to be a lot | Wave your index finger\nJust give it all you’ve got! | Put your fist in the air\nRecounts personal news.\nPut a question on the board related to the theme and let a group answer.",
        atpPage: 2,
      },
      {
        concept: "Weeks 9-10 (Song/ Rhyme Question of the day)",
        text: "Revise all the songs and rhymes learnt this term.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "problem, solve, fix, maths, hang, wall, important, confident, ruin, classroom, rip, gone",
        atpPage: 3,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "happy, happier, happiest, smile, listen, listener, front, back, sorry, furious, terrible, respect",
        atpPage: 3,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "history, past, statue, famous, king, queen, kingdom, throne, warrior, war, protect, fight",
        atpPage: 3,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "leader, meeting, powerful, fierce, trade, trader, money, market, ancestor, strength, role model",
        atpPage: 3,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "mirror, reflection, appearance, look, beautiful, pretty, ugly, call, dirty, clean, rubbish, hole",
        atpPage: 3,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "speak up, proud, tease, stop, small, big, size, fit, skinny, thin, fat, body",
        atpPage: 3,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "social media, post, video, photograph, Earth, plastic, internet, save, speech, convince, expert, climate",
        atpPage: 3,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "heat up, destroy, destroying, article, speech, flyer, protest, rally, Facebook, Instagram, Twitter",
        atpPage: 3,
      },
      {
        concept: "Weeks 9-10 (Suggested)",
        text: "Revision and assessment\nOral description:\nUse pictures and learners describe the object in the picture to their friend/class. The friend/class guess what it is being described/ match the description with the picture.",
        atpPage: 3,
      },
      {
        concept: "Week 1 (Sight words)",
        text: "this, then, helping, school, turn\nTeach the sight words using flashcards.\nLearners copy down the sight words into their personal dictionaries/word bank.\nLearners practice reading the sight words at home.",
        atpPage: 3,
      },
      { concept: "Week 2 (Sight words)", text: "thought, weekend, story, when, choir", atpPage: 3 },
      { concept: "Week 3 (Sight words)", text: "passed, asked, who’s, until, before", atpPage: 3 },
      { concept: "Week 4 (Sight words)", text: "young, other, how, saw, raise", atpPage: 3 },
      { concept: "Week 5 (Sight words)", text: "break, mean, remember, wonder, help", atpPage: 3 },
      { concept: "Week 6 (Sight words)", text: "idea, sounds, tell, what, happen", atpPage: 3 },
      {
        concept: "Week 7 (Sight words)",
        text: "easy, brain, differently, people, difficult",
        atpPage: 3,
      },
      { concept: "Week 8 (Sight words)", text: "energy, save, about, gift, fight", atpPage: 3 },
      { concept: "Weeks 9-10 (Sight words)", text: "Revision", atpPage: 3 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T4-03",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – GROUP GUIDED READING",
    atpPages: "4",
    note: "Mondays, Tuesdays, Wednesdays, Thursdays , Fridays",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "Use week 1 to establish whether learners are still in the correct reading group.\nCall learners individually to you to determine their reading group. Try to divide your class into 5 groups. Have 3 texts ready. (One average, one easier, one more difficult. – DBE workbooks can be used or the EGRA tool.)\nGroup 1: This learner knows no or very few words. The learner does not seem to recognise letter-sound relationships.\nGroup 2: This learner knows just a few common words. He/she does not seem to recognise letter-sound relationships. This learner need a lot of help to read previously unseen words.\nGroup 3: This learner knows some common words. This learner needs help to decode previously unseen words.\nGroup 4: This learner knows many common words and can decode most words. This learner occasionally needs help to decode words.\nGroup 5: This learner knows many common words. This learner can decode previously unseen words. This learner reads with fluency and expression. This is one of the best readers in the class.\nWeek 2-10:\n– Listen to one group on a day while the rest of the class can do other activities, e.g. worksheets or work in the DBE workbook.\n– Select text appropriate for the group.\n– First revise the sight words of the week.\n– Ask individual learners to read to you. Adhere to social distancing if necessary and call learners one by one to come and read to you.\n– Formal Assessment: Oral – Week 7",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T4-04",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – SHARED READING",
    atpPages: "5",
    note: "Tuesdays and Thursday",
    objectives: [
      {
        concept: "Week 1",
        text: "Tuesday: Pre Read\nThursday: First Read (Search the text –recall details)",
        atpPage: 5,
      },
      {
        concept: "Week 2",
        text: "Tuesday: Second Read (Search the text –recall details) Thursday: Post Read (Story illustration)",
        atpPage: 5,
      },
      {
        concept: "Week 3",
        text: "Tuesday: Pre Read\nThursday: First Read (Make evaluations)",
        atpPage: 5,
      },
      {
        concept: "Week 4",
        text: "Tuesday: Second Read (Make evaluations). Thursday: Post Read (Oral recount)",
        atpPage: 5,
      },
      {
        concept: "Week 5",
        text: "Tuesday: Pre Read\nThursday: First Read (Making inferences)",
        atpPage: 5,
      },
      {
        concept: "Week 6",
        text: "Tuesday: Second Read (Making inferences) Thursday: Post Read (Dramatize/Act out)",
        atpPage: 5,
      },
      {
        concept: "Week 7",
        text: "Tuesday: Pre Read\nThursday: First Read (Search the text – recall details)",
        atpPage: 5,
      },
      {
        concept: "Week 8",
        text: "Tuesday – Second Read (Search the text – recall details) Thursday- Post Read (Recount)",
        atpPage: 5,
      },
      { concept: "Week 9", text: "Tuesday: Pre Read\nThursday: First Read", atpPage: 5 },
      { concept: "Week 10", text: "Tuesday: Second Read\nThursday: Post Read", atpPage: 5 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T4-05",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "5",
    note: "Mondays, Wednesdays , Fridays",
    objectives: [
      {
        concept: "Week 1",
        text: "fl- fly, flash, flip, flap, flat\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 5,
      },
      {
        concept: "Week 2",
        text: "sl- sly, slot, sling, slow, slab\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 5,
      },
      {
        concept: "Week 3",
        text: "cl- cling, clap, cloth, clue, class pl plan, play, plum,\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 5,
      },
      {
        concept: "Week 4",
        text: "br- bring, brim, brown, break, brick gr- grow, grass, green, grab, gran, grid\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 5,
      },
      {
        concept: "Week 5",
        text: "-oo- book, room, boot, foot, tooth, cook, cool\nMonday:\nIntroduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 5,
      },
      {
        concept: "Week 6",
        text: "-ee tree, bee, see, cheese, teeth, feet, greet, meet\nMonday: Introduce the sound and words\nWednesday-\nSegmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 5,
      },
      { concept: "Week 7", text: "Revision\nFormal Assessment", atpPage: 5 },
      {
        concept: "Week 8",
        text: "Distinguish aurally between sounds that are often confused, e.g. ship/sheep",
        atpPage: 5,
      },
      { concept: "Week 9", text: "Revision", atpPage: 5 },
      { concept: "Week 10", text: "Revision", atpPage: 5 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T4-06",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "6",
    note: "Tuesdays and Thursdays",
    objectives: [
      {
        concept: "Week 1",
        text: "Tuesday:\nOne time, I felt angry because … (2 sentences)\nThursday:\nI solved the problem by …\nIt worked because ……….\nOR\nI didn’t work because …….",
        atpPage: 6,
      },
      {
        concept: "Week 2",
        text: "Tuesday:\nIn the story …….. Zweli feels …….\nThursday:\nIf my story got ripped from the wall, I would feel …..\nI think I would ……",
        atpPage: 6,
      },
      {
        concept: "Week 3",
        text: "Tuesday:\nThings I know about history:\n1. ……….\n2. ……….\nThursday:\nQuestions I have about history:\n1. ……….\n2. ……….",
        atpPage: 6,
      },
      {
        concept: "Week 4",
        text: "Tuesday:\nIn the story …..\nI learned that …..\nThursday:\nI liked when …\nI think Queen Amina is a role model because …..",
        atpPage: 6,
      },
      {
        concept: "Week 5",
        text: "Tuesday:\nThis is _________. He/She is a bully.\nThursday:\nThe bully said, ‘_____ .’\nHe/She feels _________ .",
        atpPage: 6,
      },
      {
        concept: "Week 6",
        text: "Tuesday:\nPractical using word cards: Puts jumbled sentences in the correct order\nThursday:\nCopy the sentences that were practiced on Tuesday into the classwork book.",
        atpPage: 6,
      },
      {
        concept: "Week 7",
        text: "Tuesday:\nPractical using word cards: Puts jumbled sentences in the correct order\nThursday:\nWritten: Copy the sentences that were practiced on Tuesday into the classwork book.",
        atpPage: 6,
      },
      {
        concept: "Week 8",
        text: "Tuesday: Practical: Organise information in a simple graphic form, e.g. how many learners have a cell phone.\nThursday:\nWritten: Complete the graph in the classwork book.",
        atpPage: 6,
      },
      {
        concept: "Week 9",
        text: "Tuesday: Practical: Organise information on a graph (DBE Workbook 2, pg 47)\nThursday:\nWritten: Complete the graph in the DBE Workbook.",
        atpPage: 6,
      },
      {
        concept: "Week 10",
        text: "Tuesday:\nShared Writing: What are we going to do this holiday?\nThursday:\nCopy/Write at least 3 sentences in the classwork book.",
        atpPage: 6,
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\n2021 Annual Teaching Plan – Term 4: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 2\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n1",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 1,
    text: "Suggested Theme\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 2,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n2",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Song/ Rhyme Question of the day",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n3",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Curriculum Coverage Tracking Date completed\nSuggested Vocabulary The vocabulary taught will depend on the theme that is chosen. (Teach 4 words a day)\nSight words",
  },
  {
    term: 4,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 3,
    text: "– Continues to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Follows and gives a short sequence of instructions.\n– Understands and responds to simple questions.\n– Make simple requests and statements.\n– Identifies an object from a simple oral description.\n– Talks about objects in a picture in response to teacher’s instruction.\n– Listens to and gives a simple recount.\n– Memorises and performs simple poems, action rhymes and songs.\n– Plays language games.\n– Begins to develop understanding and ability to use simple language structures in context: use the verb ‘to be’ (e.g. It is summer), greater range of adjectives, and adverbs.\n– Reads aloud from own book in a guided reading group with the teacher. The whole group reads the same story or non-fiction text with the teacher.\n– Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words).\n– Reads with increasing fluency and expression.\n– Shows an understanding of punctuation when reading aloud.\n– Continues to build a sight vocabulary from the guided, shared and independent reading.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n4",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "Curriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n5",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Core Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 4,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 5,
    text: "– Listens to short stories, recounts or non-fiction texts told or read from a Big Book or illustrated poster.\n– Understands and responds to instructions (e.g. learners point to objects in the picture/ name objects in the story).\n– Answers simple literal questions about the text with short answers.\n– Name some of the things in the picture in response to questions from the teacher.\n– Acts out the story, using some of the dialogue.\n– With help from the teacher, retells the story or gives a simple summary of the text.\n– Groups common words into word families.\n– Builds up and breaks down simple words beginning with some consonant blends (e.g. fl-, sl-, cl-, pl-, br-, cr-, dr-, gr-, tr-)\n– Recognises vowel digraphs: -oo-, -ee\n– Distinguishes aurally between sounds that are often confused.\nWriting skills:  Uses handwriting skills taught in Home Language.  Writes sentences using words containing the phonic sounds and common sight words already taught.  Puts jumbled sentences in the correct order to make a paragraph and copies it.  Writes a paragraph of at least 3 sentences on a familiar topic.  Organises information in a simple graphic form (e.g. chart or time line). | Language structures:  Uses some nouns and pronouns (I, you, he, she, it, etc.) when writing.  Uses simple present, present progressive and past tenses when writing.  Uses plurals of some familiar words when writing. Spelling:  Writes familiar words and sentences from dictation.  Spells words correctly from memory.  Uses a children’s dictionary where necessary.  Builds own word bank and personal dictionary.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n6",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 6,
    text: "Core Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nExtension activities\nCAPS Topic",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 6,
    text: "DBE workbook 2 pages 36, 36 – 37, 38.\nDraw and write about a problem you have solved.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 6,
    text: "DBE workbook 2 pages 38, 41,42\nDraw and write about a time you got into a fight with a friend. How did you solve the problem?",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 6,
    text: "DBE workbook 2 pages 43, 43-44, 44\nDraw and write about a historical figure that you know.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 6,
    text: "DBE workbook 2 pages 45, 46, 47\nDraw and write about what you think a king or queen would look like now.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 6,
    text: "DBE workbook 2 pages 48, 49 (Word work), 49 (Let’s write)\nDraw a portrait of yourself. Write sentences to describe how you look.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 6,
    text: "DBE workbook 2 pages 50, 51, 52\nComplete activity cards for phonics/ comprehension/ writing.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "7",
    atpPage: 6,
    text: "DBE workbook 2 pages 53. 55, 56\nComplete activity cards for phonics/ comprehension/ writing.\nDraw a picture of yourself using a computer or smart phone.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "8",
    atpPage: 6,
    text: "DBE workbook 2 pages 61, 62, 63\nComplete activity cards for phonics/ comprehension/ writing.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 6,
    text: "Complete the activities in the DBE Workbook\nComplete activity cards for phonics/ comprehension/ writing.",
  },
  {
    term: 4,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 6,
    text: "Complete the activities in the DBE Workbook\nComplete activity cards for phonics/ comprehension/ writing.",
  },
  {
    term: 4,
    kind: "Page heading",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nTerm 4\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n47 days\n7",
  },
  {
    term: 4,
    kind: "Row headings",
    weeks: "",
    atpPage: 7,
    text: "Requisite Pre- Knowledge\nResources (other than textbook) to enhance learning\nAssessment for learning (Informal Assessment)\nSBA Assessment of learning (Formal Assessment)",
  },
  {
    term: 4,
    kind: "Requisite Pre- Knowledge",
    weeks: "1-10",
    atpPage: 7,
    text: "Knowledge of work done in grade 1.\nKnowledge of the theme can be a positive attribute.\nUse questioning to determine pre-knowledge.",
  },
  {
    term: 4,
    kind: "Resources (other than textbook) to enhance learning",
    weeks: "1-10",
    atpPage: 7,
    text: "Big books\nFlash cards\nPictures\nPosters\nReaders\nWork sheets for learners to use while a group is busy with group guided reading\nRealia",
  },
  {
    term: 4,
    kind: "Assessment for learning (Informal Assessment)",
    weeks: "1-10",
    atpPage: 7,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– This must be done informally and ongoing.",
  },
  {
    term: 4,
    kind: "SBA Assessment of learning (Formal Assessment)",
    weeks: "1-10",
    atpPage: 7,
    text: "– The activities must be observed and assessed during daily lesson activities in Languages.\n– Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\n– Rubrics, checklists and writing activities can be used.\n– Assessment can only take place if the concepts have been taught and learners had enough time to practice.",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nASSESSMENT: TERM 4\nPROGRAMME OF ASSESSMENT:\nComponent What skills will be assessed Form of Assessment Score Date to be completed Date completed\nassessment tool (Suggestion)\nListening  Using a frame, gives a simple recount of at least 3 to 4 sentences on personal news. Observation/ Rubric 5 By week 9\nand practical and\nSpeaking  Demonstrates an understanding of some basic vocabulary. Oral Checklist n/a\n Answers simple literal questions about a story/text.\nTeacher notes: Each skill is not meant to be an assessment activity, rather ensure your learners are afforded opportunities to demonstrate these skills orally in daily lessons. By week 9 you should be able to complete the checklist and\nscore each learner on 2 skills according to the rubric. On SASAMS we enter 1 score for listening and speaking\nPhonics  Word building with consonant blends. Observation/ Rubric 10 By week 9\nWritten  Word building with vowel digraphs. practical &\n Builds words with consonant blends. Oral Checklist n/a\n Builds words with vowel digraphs.\n Group the words into word families.\nTeacher notes: Phonics written activity should be no longer than 15 minutes and it should be done in small groups so that the activities can be mediated with all learners accordingly. For SASAMS you should have 1\nscores (Written activity)\nReading Choose a short reading passage of 50 - 60 words (DBE Workbook or Reader) Observation Classwork 5 By week 9\nWritten Types of questions & Oral book\n Multiple choice questions\n Fill in the missing words (cloze procedure)\nReading Group Guided Reading Sessions Checklist\nOral  Assess each learner individually on recognition of 50-60 sight words (EGRA/DBE Workbook/Graded reader)\nTeacher notes: Learners should be assessed on one oral reading activity in the Group Guided Reading session in Weeks 8. By Week 7 one written comprehension activity should be done as a whole class activity for 15-\n20 minutes. The passage should be read to the class and the comprehension activities should be mediated accordingly. For SASAMS you should have 1 score for Reading (written comprehension)\nWriting  Write at least 3 sentences on a familiar topic/picture using capital letters and full stops. Written Classwork 5 or By week 9\nbook depending on\nrubric used\nTeacher notes: By Week 7/8 learners should be assessed formally on 1 written recording which should be reflected in the Class workbook. The scoring to be done according to the rubric. For SASAMS one score will be\ncaptured for writing.\nTOTAL SCORE: Scores will be captured on SASAMS. The score will be converted to indicate level 1-7\n8",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nASSESSMENT FOR LEARNING: CHECKLIST TO USE\n9",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nASSESSMENT OF LEARNING: SCORESHEET\n10",
  },
  {
    term: 4,
    kind: "Page text",
    weeks: "",
    atpPage: 11,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 4\nRUBRIC EXAMPLES:\nTHE FOLLOWING RUBRICS ARE JUST EXAMPLES…………. THE TEACHER IS ALLOWED TO USE HER OWN\n11",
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
