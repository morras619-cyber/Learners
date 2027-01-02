/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plans: English First Additional Language: Grade 4
 * (English First Additional Language), from docs/sources/2023-24_ATP_English_FAL_Grade_4.pdf.
 *
 * No 2026 ATP for this subject and grade was on the DBE website when this was made, so the most
 * recent official plan is used. It is clearly labelled as such.
 *
 * The plan is a week grid, one block of pages per term (pages 1-20), with a WEEK column and four
 * skill columns: LISTENING AND SPEAKING; READING AND VIEWING; WRITING AND PRESENTING; LANGUAGE STRUCTURES AND CONVENTIONS.
 * - In each term every skill column is one topic, titled with the column heading as printed.
 *   Each two-week cell is one objective, word for word; the concept is its weeks (and, in
 *   Term 3, the creative writing project stage printed in the week column).
 * - Formal assessment tasks printed in the week grid are assessment rows (not shown to
 *   children); the note is the box as printed.
 * - Baseline notes, notes to the teacher and the term summary pages are in WEEKLY_NOTES
 *   (spreadsheet only, not imported).
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by extracting the PDF tables with a script (rows from the ruled lines, columns from the
 * cell borders), checking pages by hand against the page images, and checking by script that
 * every printed word is kept once. This file is only used to build the review spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2023/24 Annual Teaching Plans: English First Additional Language: Grade 4",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_English_FAL_Grade_4.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 4,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G4-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "1-5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Listens to information text of a poster advertising an event\n– Identifies specific details\n– Interprets the information given\n– Relates to personal experience",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-4",
        text: "Listens to and responds to an extract from the novelette\nIntroductory activities\n– Makes predictions\n– Listens to extracts from the novel\n– Listens for main message and specific details\n– Describes events\n– Discusses the main ideas and specific details\n– Explains events clearly and in sequence\n– Expresses feelings in relation to events\n– Relates to own life\n– Discusses the social, moral and cultural values in the text\n– Participates in group discussions\n– Takes turns\n– Stays on topic\n– Asks relevant questions\n– Maintains discussions\n– Responds to others’ ideas with empathy and respect",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Listens to a short story\nIntroductory activities\n– Makes predictions\n– Identifies characters\n– Recalls main idea\n– Answers oral questions\nRetells a story\nRetells events in correct sequence\nNames the characters correctly",
        atpPage: 3,
      },
      {
        concept: "Weeks 7-8",
        text: "Listens to and discusses a recipe\nIntroductory activities\n– Makes predictions\n– Recalls procedure\n– Identifies the features of instructional text\n– Gives clear instructions on how to make a cup of tea\n– Makes notes and applies instructions read\n– Asks questions to clarify comments on clarity of instructions",
        atpPage: 4,
      },
      {
        concept: "Weeks 9-10",
        text: "Participates in short conversation on a familiar topic\n– Takes turns\n– Stays on topic\n– Asks relevant questions\nPractises listening and speaking (Chooses one for daily practise)\n– Performs a simple rhyme, poem or song\n– Plays a simple language game\n– Gives and follows simple instructions/ directions\n– Tells own news\nRetells a story heard or read",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING AND VIEWING",
    atpPages: "1-5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Reads information text with visuals, e.g., charts/ tables/ diagrams/ mind maps/ maps/ pictures\n– Pre-reading: Predicting from title and pictures/visuals\n– Use reading strategies, e.g., skimming\n– Asks and answers questions\n– Discusses main idea and specific details\n– Interprets the information in the visuals\nReading for meaning\n– Pre-reading: Discusses pictures\n– Interprets the information\n– Discusses the purpose of the text\n– Discusses some of the language used\n– Identifies and discusses design features such as colour and different sizes or kinds of print (font)\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nAssessment for Learning – in preparation for Read Aloud\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-4",
        text: "Reads an extract from a novelette\n– Pre-reading strategies: Skims, scans, predicts from title and discusses related themes/ content\n– Identifies and explains the central events\n– Discusses the characters\n– Identifies and discusses feelings expressed\n– Relates events and characters to own life\nUses summary writing frame\n✓ Who?\n✓ What?\n✓ When?\n✓ Where?\n✓ Why?\n✓ How?\nLiterature study\n– Discusses the structure, language use, purpose and audience\n– Identifies the difference/s between biographies/ diaries and stories\n– Uses a dictionary for vocabulary development\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired /independent reading of novelette\nAssessment for Learning – in preparation for Read Aloud\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Reads a short story\nPre-reading: Predicting from title and pictures\n– Uses reading strategies: Making predictions, uses phonic and contextual clues\n– Discusses new vocabulary from the read text\nReading for meaning\nUses a dictionary\nUses reading strategies\n- Skimming for main ideas\n- Scanning for supporting details\n- Making predictions\n- Inferring the meaning of unfamiliar words and images\n- Reviewing to promote understanding Uses reading comprehension strategies\n- Visualisation\n- Making connections\n- Predictions\n- Inferences\nLiterature study\n– Identifies and comments on the characters\n– Gives and explains own feelings about the text\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nAssessment for Learning – in preparation for Read Aloud\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes",
        atpPage: 3,
      },
      {
        concept: "Weeks 7-8",
        text: "Reads a recipe\n– Pre-reading: Predicting from title and pictures\n– Uses reading strategies, e.g., prediction and contextual clues\n– Discusses specific details of the text\n– Discusses sequence of instructions\nReading for meaning\nUses reading strategies below\n– Skimming for main ideas\n– Scanning for supporting details\n– Making predictions\n– Inferring the meaning of unfamiliar words and images\nUse reading comprehension strategies\n– Visualisation\n– Making connections\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nAssessment for Learning – in preparation for Read Aloud\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes",
        atpPage: 4,
      },
      {
        concept: "Weeks 9-10",
        text: "Reads poster or notices\n– Pre-reading: Discusses pictures\n– Discusses what the text is about\n– Identifies specific information\n– Interprets the information\n– Discusses the purpose of the text\n– Discusses some of the language use\n– Identifies and discusses design features such as colour and different sizes or kinds of print (font)\nPractises reading\n– Reads aloud with appropriate pronunciation, expression and tempo\nReading methodologies\nRead aloud/ Drop all and read/ Group guided/ shared/ paired/ independent reading of novelette\nAssessment for Learning – in preparation for Read Aloud\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING AND PRESENTING",
    atpPages: "1-5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Writes an advertisement\n– Uses content appropriate for purpose and audience\n– Uses appropriate visuals and layout for the purpose\n– Uses appropriate grammar and vocabulary\n– Uses language creatively\n– Uses the dictionary to check spelling and meanings of words\nUses the writing process\n– Brainstorms ideas using mind maps\n– Produces first draft\n– Revises\n– Proofreads\n– Writes final draft\n– Presents neat, legible final draft Records words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress.",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-4",
        text: "Write a character sketch of the main/ compelling central character\n– Uses a frame\n– Pre-writing: Listens to extracts from a novelette\n– Selects content appropriate for the purpose\n– Uses appropriate language and text structure\n– Uses the correct format\n– Organises content logically – uses chronology\n– Uses appropriate grammar, spelling and punctuation, including subject-verb concord\nUses the writing process\n– Planning/ pre-writing\n– Drafting\n– Revising\n– Editing\n– Proofreading\n– Presenting\nRecords words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress.",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Writes a story based on a personal experience/ event\n– Chooses appropriate content for the topic\n– Uses the story structure as a frame\n– Includes characters\n– Uses appropriate grammar, spelling and punctuation\n– Uses a range of vocabulary related to topic\n– Creates a personal dictionary\nUses the writing process\n✓ Planning/ pre-writing\n✓ Drafting\n✓ Revising\n✓ Editing\n✓ Proofreading\n✓ Presenting\nRecords words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress.",
        atpPage: 3,
      },
      {
        concept: "Weeks 7-8",
        text: "Writes instructions: How to make a cup of tea\n– Lists materials and ingredients\n– Uses correct specific details\n– Uses correct sequence\n– Uses the command form of the verb\n– Uses correct structure and format\n– Records words and their meanings in a personal dictionary\nUses the writing process\n– Planning/ pre-writing\n– Drafting\n– Revising\n– Editing\n– Proofreading\n– Presenting\nRecords words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress.",
        atpPage: 4,
      },
      {
        concept: "Weeks 9-10",
        text: "Designs a poster advertising an event\n– Selects appropriate information\n– Uses the correct format\n– Uses design features such as colour and different sizes or kinds of print (font)\nUses the writing process\n– Planning/ pre-writing\n– Drafting\n– Revising\n– Editing\n– Proofreading\n– Presenting\nRecords words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress.",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LANGUAGE STRUCTURES AND CONVENTIONS",
    atpPages: "1-5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Word level work\nArticles, plurals (noun prefixes), common nouns, abstract nouns, adjectives, verbs\nSentence level work\nSimple sentences, statements, questions\nWord meaning\nSimiles, metaphors, idioms\nSpelling and punctuation\nQuestion mark, exclamation mark, dictionary use",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-4",
        text: "Word level work\nRelative pronouns, reflexive pronouns, adverbs, connections, interjections\nSentence level work\nSimple present tense, simple past tense, concord\nWord meaning\nAntonyms, synonyms\nSpelling and punctuation\nFull stop, comma, dictionary use, word division",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Word level work\nCountable and uncountable nouns\nSentence level work\nSimple sentences\nSpelling and punctuation\nFull stop, capital and lower case (small) letters",
        atpPage: 3,
      },
      {
        concept: "Weeks 7-8",
        text: "Word level work\nPersonal pronouns, possessive pronouns, demonstrative pronouns, conjunctions\nSentence level work\nSubject, object, simple sentences\nWord meaning\nBorrowed words",
        atpPage: 4,
      },
      {
        concept: "Weeks 9-10",
        text: "Word level work\nAdverbs\nSentence level work\nComplex sentences, metaphors, similes\nWord meaning\nOne word for a phrase",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T1-05",
    term: 1,
    weeks: "3-4",
    hours: HOURS,
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK 1: ORAL",
    atpPages: "3",
    note: "FORMAL ASSESSMENT TASK 1: ORAL\n• Read Aloud (20 marks)\nCommence with this task in Term 1 and conclude in Term 2 when the mark will be recorded.",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T1-06",
    term: 1,
    weeks: "5-6",
    hours: HOURS,
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK 2: WRITING",
    atpPages: "4",
    note: "FORMAL ASSESSMENT TASK 2: WRITING\n• Essay (20 marks)\nNarrative or descriptive\nThree (3) paragraphs\nDone during the term",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T1-07",
    term: 1,
    weeks: "7-8",
    hours: HOURS,
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK 3: RESPONSE TO TEXTS (40 marks)",
    atpPages: "5",
    note: "FORMAL ASSESSMENT TASK 3: RESPONSE TO TEXTS (40 marks)\n• Literary/ non-literary text (15 marks)\n• Visual text (10 marks)\n• Language structures and conventions (15 marks)",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T2-01",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "7-10",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Listens to a poem/ song\nIntroductory activities\n– Makes predictions\n– Recalls main idea\n– Discusses central idea\n– Relates to own experience\n– Identifies rhyme and rhythm\n– Expresses feelings stimulated by the poem\n– Performs song/ selected lines",
        atpPage: 7,
      },
      {
        concept: "Weeks 3-4",
        text: "Listens to weather reports\nIntroductory activity\n– Makes predictions\n– Listens for specific details\n– Participates in class (teacher-led discussions)\n– Discusses usefulness of the information\n– Links information to own life\n– Discusses possible effects on people\n– Compares conditions in different places\n– Indicates preferred destinations with reasons\n– Justifies own opinion\n– Identifies features of weather\n– Reports register and the nature of language used\n– Uses interaction strategies to communicate effectively in group situations\nListens to a description and describes an object\n– Identifies the object described correctly\n– Uses words that correctly describe the object\n– Uses some new words\n– Uses adjectives",
        atpPage: 8,
      },
      {
        concept: "Weeks 5-6",
        text: "Listens to a dialogue\nIntroductory activities\n– Makes predictions\n– Listens and relates to own experience\n– Identifies specific details\n– Participates in group discussions\n– Takes turns to speak\n– Stays on topic\n– Asks relevant questions\n– Maintains discussion\n– Responds to others’ ideas with empathy and respect\n– Gives balanced and constructive feedback\nRole-play a scenario related to the chosen novelette in Term 1",
        atpPage: 9,
      },
      {
        concept: "Weeks 7-8",
        text: "Listens to and carries out instructions, e.g., directions/ rules/ safety rules when crossing the road/ how to wash your hands/ instructions for making something\nIntroductory activities\n– Makes predictions\n– Recalls procedure\n– Identifies the features of instructional texts\n– Notes key headings\n– Gives clear instructions and examples\n– Makes notes and applies instructions read\n– Asks questions for clarity\n– Comments on clarity of instructions\nListens to and gives directions\n– Listens for specific details\n– Uses details accurately\n– Uses the correct language form\nPractises Listening and Speaking\n(Choose one for daily practise)\n– Responds physically to instructions\n– Gives and follows simple instructions/directions",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T2-02",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "READING AND VIEWING",
    atpPages: "7-10",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Reads a poem/ song/ limerick\nLiterature study\n– Discusses main idea/s\n– Expresses feelings stimulated by the song\n– Identifies rhythm and rhyme and their effects\n– Breaks up words into syllables to understand rhythm\nReading for meaning\nUses reading strategies below\n– Skimming for main ideas\n– Scanning for supporting details\n– Making predictions\n– Inferring the meaning of unfamiliar words and images\nUses reading comprehension strategies\n– Visualisation\n– Making connections\n– Predictions\n– Inferences\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nAssessment for Learning – in preparation for Read Aloud\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes",
        atpPage: 7,
      },
      {
        concept: "Weeks 3-4",
        text: "Reads weather report / chart/ table / map\n– Pre-reading: Predicts from title and pictures/ visuals\n– Uses reading strategies: Skims to get the general idea and scans for specific details\n– Identifies the way the text is organised\n– Compares differences and similarities in different places\n– Reads an information text with visuals, e.g., a map\n– Uses dictionary to check meaning of new vocabulary\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nAssessment for Learning – in preparation for Read Aloud\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes",
        atpPage: 8,
      },
      {
        concept: "Weeks 5-6",
        text: "Reads a dialogue\n– Pre-reading: Predicts from title and pictures\n– Uses reading strategies: Skimming, scanning, making predictions, inferring the meaning of unfamiliar words and images\n– Reviews to promote understanding\n– Understands the vocabulary\n– Identifies main and supporting ideas\n– Discusses new vocabulary from the read text\n– Uses a dictionary\n– Reflects on texts read independently\n– Retells story or main ideas in 3 to\n5 sentences\nLiterature study\n– Identifies and comments on the plot\n– Gives reasons for action\n– Identifies and discusses values in the text\n– Expresses emotional response to texts read\nReading for meaning\nUses the reading comprehension strategies below\n– Visualisation\n– Making connections\n– Predictions\n– Inferences\nAsking questions\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nAssessment for Learning – in preparation for Read Aloud",
        atpPage: 9,
      },
      {
        concept: "Weeks 7-8",
        text: "Reads an instructional text, e.g., directions/ rules/ safety rules when crossing the road/ how to wash your hands/ instructions for making something\n– Pre-reading: Predicting from title and pictures\n– Uses reading strategies:\nPrediction and contextual clues\n– Discusses specific details of text\n– Discusses sequence of instructions\n– Uses the dictionary to check spelling and meanings of words\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nAssessment of Read Aloud\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes.",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T2-03",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "WRITING AND PRESENTING",
    atpPages: "7-10",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Writes a poem/ song/ limerick\n– Selects appropriate content\n– Uses the relevant structure and format\n– Plans, drafts and revises a song\n– Uses appropriate rhythm and rhyme\n– Uses knowledge of syllables to develop rhythm of the text\n– Records words and their meanings in a personal dictionary\nUses the writing process\n✓ Planning/ pre-writing\n✓ Drafting\n✓ Revising\n✓ Editing\n✓ Proofreading\n✓ Presenting\nRecords words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses drawings or sentences using the words or explanations to show the meaning, etc.. Uses reading log/ card to manage reading progress.",
        atpPage: 7,
      },
      {
        concept: "Weeks 3-4",
        text: "Writes information text, e.g., weather chart\n– Organises information logically\n– Includes specific details\n– Uses topic and supporting sentences to develop coherent paragraphs\n– Designs appropriate visuals, e.g., charts/ tables/ maps\n– Uses appropriate grammar, spelling and punctuation\n– Uses appropriate vocabulary\n– Records words and their meanings in a personal dictionary\nUses the writing process\n✓ Planning/ pre-writing\n✓ Drafting\n✓ Revising\n✓ Editing\n✓ Proofreading\n✓ Presenting\nRecords words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses drawings or sentences using the words or explanations to show the meaning, etc.\nUses reading log/ card to manage reading progress.",
        atpPage: 8,
      },
      {
        concept: "Weeks 5-6",
        text: "Writes an interview\n– Selects appropriate content\n– Uses the frame\n– Uses direct speech for dialogue\n– Extends sentences by adding adjectives and adverbs\n– Uses extended vocabulary, including pronouns, connecting words and phrases\n– Uses appropriate grammar, spelling and punctuation\n– Uses the dictionary to check spelling and meanings of words\nUses the writing process\n✓ Planning/ pre-writing\n✓ Drafting\n✓ Revising\n✓ Editing\n✓ Proofreading\n✓ Presenting\nWrites a book review of the chosen novelette in Term 1\nRecords words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress.",
        atpPage: 9,
      },
      {
        concept: "Weeks 7-8",
        text: "Writes an essay explaining why it is important to follow instructions\n– Selects appropriate content for the topic\n– Uses the appropriate structure as a frame\n– Orders information logically\n– Uses topic and supporting sentences to develop coherent paragraphs\n– Uses appropriate grammar, spelling and punctuation\n– Presents work neatly using headings and spacing for paragraphs\n– Records words and their meanings in a personal dictionary\nUses the writing process\n– Planning/ pre-writing\n– Drafting\n– Revising\n– Editing\n– Proofreading\n– Presenting\nRecords words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress.",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T2-04",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "LANGUAGE STRUCTURES AND CONVENTIONS",
    atpPages: "7-10",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Word level work\nAbstract and concrete nouns, compound nouns\nSentence level work\nSimple sentences\nWord meaning\nRhymes, borrowed words, personification, alliteration\nSpelling and punctuation\nFull stop, comma",
        atpPage: 7,
      },
      {
        concept: "Weeks 3-4",
        text: "Word level work\nRegular and irregular verbs, finite and infinite verbs, transitive verbs, adjectives\nSentence level work\nSubject-verb agreement, past tense, future tense\nWord meaning\nIdioms and proverbs",
        atpPage: 8,
      },
      {
        concept: "Weeks 5-6",
        text: "Word level work\nInfinitive verbs\nSentence level work\nDirect speech, quotation marks for direct speech main clause, dependent clause (simple)\nWord meaning\nSimiles, metaphor, idioms and proverbs\nSpelling and punctuation\nComma, colon, semi colon, inverted commas, question mark, exclamation mark, full stop",
        atpPage: 9,
      },
      {
        concept: "Weeks 7-8",
        text: "Word level work\nAuxiliary verbs, modal verbs, moods\nSentence level work\nFuture tense\nSpelling and punctuation\nWord division, dictionary use",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T2-05",
    term: 2,
    weeks: "3-4",
    hours: HOURS,
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK 1: ORAL",
    atpPages: "8",
    note: "FORMAL ASSESSMENT TASK 1: ORAL\n• Read Aloud (20 marks)\nThis task is a continuation from Term 1. It will be completed and recorded in Term 2.",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T2-06",
    term: 2,
    weeks: "5-6",
    hours: HOURS,
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK 4",
    atpPages: "10",
    note: "FORMAL ASSESSMENT TASK 4\n• Transactional writing (10 marks)\nWritten before the June controlled test",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "12-16",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Listens to folklore, e.g., myth/ legend\nIntroductory activities\n– Predicts what the text could be about\n– Identifies the plot, characters and setting\n– Discusses the main message\n– Answers oral questions\nLearners to retell the story (Folklore: Myth or legend)\n– Retells events in the text in the correct sequence\n– Names the characters correctly\n– Expresses thoughts and feelings about the storyline/ characters/ setting/ message / theme of the text, etc.",
        atpPage: 12,
      },
      {
        concept: "Weeks 3-4 (CWP STAGE 1 RESEARCH)",
        text: "Listens to and participates in a brief conversation on the creative writing project based on the selected genre, e.g., poetry/ drama/ short story\nIntroductory activities\n– Discusses the research process and timeline\n– Discusses the development of a driving question/ topic\n– Talks about the use of research sources and resources\n– Focuses on note-taking\n– Explains referencing and the importance of a bibliography\n– Explains the assessment criteria and descriptors in the rubric/ checklist\nLearners are to:\n– Divide into groups or work individually\n– Gather information for research\n– Share ideas, opinions and participate in the discussion\n– Compile a bibliography\n– Keep a record of the research process (Portfolio of Evidence)",
        atpPage: 12,
      },
      {
        concept: "Weeks 5-6 (CWP STAGE 3 ORAL PRESENTATION)",
        text: "Listening and Speaking strategies Focuses on the relevant literature genre, e.g., poetry/ folklore/ drama/ short story\nIntroductory activities\n– Iterates the driving question/ topic focused on during research\n– Discusses literary features and elements relevant to the genre researched\n– Ensures that all learners are prepared to commence with Stage 2: Writing\n– Discusses with learners how to plan their writing using their research findings\n– Discusses the writing process\n– Gives instructions based on the writing activity\n– Discusses the format of the writing activity to be produced (essay/ report/ poster, etc.)\nLearners are to:\n– Contribute to the discussion\n– Understand expectations related to the driving question/ topic",
        atpPage: 13,
      },
      {
        concept: "Weeks 7-8",
        text: "Listens to a poem/s and completes a listening comprehension activity\nIntroductory activities\n– Discusses what the poem is about\n– Relates to own experience\n– Identifies rhyme and rhythm\n– Identifies words which begin with the same sound\n– Expresses feelings stimulated by the poem\n– Performs poem/ selected stanzas\nLearners are to:\n– Practise various listening and speaking activities\n– Relate poem to own experience\n– Identify rhythm and rhyme in the poem\n– Express feelings stimulated by the poem\n– Identify words which begin with the same sound\n– Practise, using words that imitate their sounds, e.g., bees buzz, glass tinkles, etc. (onomatopoeia)\n– Perform a poem/ selected stanzas\nNOTE\nOngoing Assessment for Learning",
        atpPage: 15,
      },
      {
        concept: "Weeks 9-10",
        text: "Listens to an advertisement read aloud or from radio or TV\nIntroductory activities\n– Makes predictions\n– Interprets and discusses message, including the values in the text\n– Discusses the structure, language use, purpose and audience of the text\nLearners are to participate in group discussions on a social issue related to the advertisement\n– Discuss social values\n– Ask relevant questions using appropriate question forms, e.g. who, which, what, when, how, why\nNOTE\nOngoing Assessment for Learning",
        atpPage: 15,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING AND VIEWING",
    atpPages: "12-16",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Reads folklore, e.g., myth/ legend\nReading for meaning/ Reading comprehension\nIntroductory activities\n– Pre-reading: Makes predictions from the title and pictures in the text\nLearners are to:\n– Use reading strategies to make predictions\n– Use contextual clues to make meaning\n– Discuss plot, main characters and setting\n– Discuss the message/ moral of the story\n– Express opinions and own feelings about the text\n– Distinguish between realistic and unrealistic events in the story\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nReading for enjoyment\n– Novel/ reader to be read daily for a minimum of 30 minutes\n– Reflects on texts read independently\n– Relates to own context",
        atpPage: 12,
      },
      {
        concept: "Weeks 3-4 (CWP STAGE 1 RESEARCH)",
        text: "Reads for information based on the genre selected, e.g., poetry/ drama/ short story\nIntroductory activities\n– Provides research material\n– Encourages learners to add to research material provided\n– Reviews the text to promote understanding\n– Discusses the effects of the features/ elements of poetry/ folklore/ drama/ short story\n– Discusses the impact of visual techniques evident in literature (poetry/ folklore/ drama/ short story)\nLearners are to:\n– Use reading strategies for comprehension\n– Skim for main ideas\n– Scan for supporting details\n– Make predictions\n– Infer the meaning of unfamiliar words and images\n– Synthesise selected information into a graphic organiser, e.g., a mind map, sequence chart, Venn diagram, etc.\n– Take notes in preparation for Stage 2: Writing",
        atpPage: 12,
      },
      {
        concept: "Weeks 5-6 (CWP STAGE 3 ORAL PRESENTATION)",
        text: "Reading and Viewing strategies\nGuides learners to understand the creative writing project rubric/s and assessment requirements\nIntroductory activities\n– Provides clarity regarding timelines\n– Guides learners to read and use the research notes\n– Reads and discusses the rubric\n– Unpacks the criteria and descriptors in the rubric\nLearners are to:\n– Read the selected genre\n– Read and understand the rubric\n– Read and understand the writing frame\n– Identify the conventions specific to the genre being researched",
        atpPage: 13,
      },
      {
        concept: "Weeks 7-8",
        text: "Reads a poem/s and completes a reading comprehension\nIntroductory activities\n– Pre-reading: Predicts from title and pictures\n– Uses reading strategies, e.g., prediction\n– Looks at pictures carefully\n– Uses contextual clues\nLearners are to:\n– Identify rhythm and rhyme\n– Break up words into syllables\n– Express feelings stimulated by the poem read\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nReading for enjoyment\n– Poetry/ novelette to be read daily for a minimum of 30 minutes\n– Reflects on texts read independently\n– Relates to own context",
        atpPage: 15,
      },
      {
        concept: "Weeks 9-10",
        text: "Reads an advertisement and completes a reading comprehension\nIntroductory activities\n– Interprets and discusses the message, including the values in the text\n– Discusses the structure, purpose and audience of the text\nLearners are to:\n– Discuss language use, including persuasive and emotive language and the economical use of language\n– Ask relevant, critical questions using appropriate question forms, e.g., who, which, what, when, how, why\n– Identify and discuss stereotypes\n– Identify and discuss graphical techniques such as colour, design, choice of images, etc. and how they affect the message conveyed\nReading methodologies\n– Reads aloud (Drop All and Read)\n– Group-guided reading\n– Shared reading\n– Paired reading\n– Independent reading of the novelette\n– Reads aloud with appropriate pronunciation, expression and tempo\n– Reflects on texts read during independent/ paired reading\n– Completes a short oral book review, using an appropriate frame\nReading for enjoyment\n– Poetry/ reader to be read daily for a minimum of 30 minutes\n– Reflects on texts read independently\n– Relates to own context",
        atpPage: 15,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING AND PRESENTING",
    atpPages: "12-16",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Writes a recount of the folklore genre read, e.g., myth/ legend, using a writing frame\nIntroductory activities\n– Introduces the characters, place and time of the text read\nLearners are to:\n– Describe a series of events that took place\n– Express an opinion of the text read\n– Use a writing frame or sentence starters (where necessary)\n– Retell events in sequential order\n– Use varied vocabulary\n– Write recounts in the past tense\nPersonal dictionary\n– Records words and their meanings in a personal dictionary\n– Uses drawings or sentences using the words or explanations to show the meaning, etc.\n– Place new vocabulary on a word wall",
        atpPage: 12,
      },
      {
        concept: "Weeks 3-4 (CWP STAGE 1 RESEARCH)",
        text: "Uses different types of graphic organisers to collate research findings of the creative writing project\nIntroductory activities\n– Demonstrates appropriate frames/ tools to support the type of product to be produced, e.g., mind map, sequence chart, Venn diagram, etc.\n– Iterates referencing and the importance of a bibliography\n– Reiterates the assessment criteria and descriptors in the rubric/ checklist\n– Reminds learners to pay attention to responding to the driving question/ topic\nLearners are to:\n– Focus on the research process\n– Respond to the driving question/ topic of research by selecting relevant information from the sources used during research\n– Do note-taking in own words and in preparation for Stage 2: Writing\n– Follow a writing frame (if provided)\n– Use suitable language conventions related to literary analysis",
        atpPage: 12,
      },
      {
        concept: "Weeks 5-6 (CWP STAGE 3 ORAL PRESENTATION)",
        text: "Writes/ draws/ creates the written aspect of the selected topic\nIntroductory activities\n– Gives the learners a frame to use when writing\n– Guides the learners on how to complete the writing frame\n– Discusses the writing process:\n✓ Planning/ pre-writing\n✓ Drafting\n✓ Revising\n✓ Editing\n✓ Proofreading\n✓ Presenting\n– Discusses the literary elements/ features specific to the selected genre\nLearners are to:\n– Use a writing frame (if required)\n– Edit the first draft\n– Proofread after editing the first draft\n– Write and present the final draft",
        atpPage: 13,
      },
      {
        concept: "Weeks 7-8",
        text: "Writes sentences that rhyme\nIntroductory activities\n– Identifies and demonstrates how words rhyme by manipulating, adding, deleting or substituting sounds in words\n– Uses descriptive language to explain or to ask questions\n– Recognises letters and letter-sound matches\nLearners are to:\n– Write pairs of sentences of the same length that rhyme\n– Use appropriate rhythm and rhyme\n– Use knowledge of syllables to develop the rhythm and rhyme\nPersonal dictionary\n– Record words and their meanings in a personal dictionary\n– Use drawings or sentences using the words or explanations to show the meaning, etc.\n– Place new vocabulary on a word wall",
        atpPage: 15,
      },
      {
        concept: "Weeks 9-10",
        text: "Writes an advertisement\nIntroductory activities\n– Interprets and discusses the message, including the values in the text\n– Discusses the structure, purpose and audience of the text\nLearners are to:\n– Use content appropriate for the purpose and audience\n– Use appropriate visuals and layout for the purpose\n– Use appropriate grammar and vocabulary\n– Use language creatively\n– Use the dictionary to check spelling and meanings of words\nUse the writing process\n✓ Brainstorms ideas using mind maps\n✓ Produces a first draft\n✓ Revises\n✓ Proofreads\n✓ Writes final draft\n✓ Presents neat, legible final draft\nPersonal dictionary\n– Records words and their meanings in a personal dictionary\n– Uses drawings or sentences, using the words or explanations to show the meaning, etc.\n– Places new vocabulary on a word wall",
        atpPage: 15,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LANGUAGE STRUCTURES AND CONVENTIONS",
    atpPages: "12-16",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Word level work\nPrefix, roots and suffix, past tense\nSentence level work\nSimple sentences, complex sentences, paragraphs\nWord meaning\nProverbs, idioms, moral (of the story)\nPunctuation\nFull stop, comma, colon, semi-colon, capital letters",
        atpPage: 12,
      },
      {
        concept: "Weeks 3-4 (CWP STAGE 1 RESEARCH)",
        text: "Word level work\nAdverbs\nSentence level work\nComplex sentences\nWord meaning\nOne word for a phrase\nStrengthening of language structures and conventions that are related to research of the literary genre focused on, e.g., poetry/ folklore/ drama/ short story\n– Organisation of research findings, e.g., mind map, sequence chart, Venn diagram, etc.\n– Clarity of information\n– Use of vocabulary related to research\n– Referencing conventions",
        atpPage: 12,
      },
      {
        concept: "Weeks 5-6 (CWP STAGE 3 ORAL PRESENTATION)",
        text: "Word level work\nStems\nSentence level work\nSimple sentences, complex sentences\nSentence level work\nVerb clause\nSpelling and punctuation\nColon\nReinforcement of language structures and conventions covered in previous weeks\n– Punctuation and spelling\n– Vocabulary in context\n– Correct format and features\n– Main and supporting ideas\n– Paragraph/ visual conventions\n– Logical progression of paragraphs/ ideas to ensure coherence\n– Language conventions as required by the selected topics",
        atpPage: 13,
      },
      {
        concept: "Weeks 7-8",
        text: "Word level work\nConjunctions\nSentence level work\nStatements, simple sentences\nWord meaning\nPersonification, alliteration, similes, metaphors, rhythm and rhyme\nSpelling and punctuation Dictionary use, abbreviations: acronyms, truncation, initialisation",
        atpPage: 15,
      },
      {
        concept: "Weeks 9-10",
        text: "Word level work\nCollective nouns, reflexive pronouns, stems, conjunctions\nSentence level work\nSubject-verb agreement, adjectives, adverbs, verbs, similes, metaphors, idioms\nSpelling and punctuation\nFull stop, commas, colon, semi-colon, question mark, exclamation mark, capital letters",
        atpPage: 15,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T4-01",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "18-20",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Listens to a short story\nIntroductory activities\n– Makes predictions\n– Listens and relates to own experience\n– Identifies specific details\n– Keeps to the topic\n– Identifies plot, setting and characters\n– Answers oral questions based on the story\n– Retells the story\nParticipates in group discussions\n– Takes turns to speak\n– Stays on topic\n– Asks relevant questions\n– Maintains discussion\n– Discusses the literary devices\n– Responds to others’ ideas with empathy and respect\n– Gives balanced and constructive feedback\nAssessment for Learning – in preparation for oral presentation",
        atpPage: 18,
      },
      {
        concept: "Weeks 3-4",
        text: "Listens to a play/ drama read aloud or from radio or TV\n– Predicts from the title\n– Retells the drama in sequence\n– Names characters correctly\n– Role-plays a character or a familiar situation\n– Selects appropriate content\n– Uses details accurately\n– Expresses thoughts and feelings\n– Stays on topic\n– Shows awareness of social differences\nAssessment for Learning – in preparation for oral presentation",
        atpPage: 19,
      },
      {
        concept: "Weeks 5-6",
        text: "Listens to and discusses current issues based on newspaper or magazine article\nIntroductory activities\n– Makes predictions\n– Listens for specific details\n– Identifies the main message\n– Relates to own life\n– Discusses the main ideas and specific detail\n– Uses information from the text in response to the questions\n– Discusses the social, moral and cultural values in the text\n– Participates in a class / teacher-led discussion\nPresents a prepared speech\n– Selects relevant content\n– Uses beginning, middle and ending\n– Stays on topic\n– Uses logical organisation of ideas\n– Uses presentation skills, e.g., volume, pause, posture\nAssessment for Learning – in preparation for oral presentation",
        atpPage: 20,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T4-02",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "READING AND VIEWING",
    atpPages: "18-20",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Reads a short story\n– Pre-reading: Predicts from title and pictures\nReading for meaning\n– Uses reading strategies\n– Skimming for main ideas and scanning for supporting details\n– Making predictions\n– Inferring the meaning of unfamiliar words and images\n– Reviewing to promote understanding\n– Understands the impact of figurative and rhetorical devises\n– Determines the impact on visual techniques\nLiterature study\n– Identifies and comments on the plot, setting and characters\n– Gives reasons for action of the characters\n– Understands the vocabulary\n– Identifies main and supporting ideas\n– Identifies and discusses values in the text\n– Discusses new vocabulary from the read text\n– Uses a dictionary\n– Reflects on texts read independently\n– Retells story or main ideas in 3 to 5 sentences\n– Expresses emotional response to texts read\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes.",
        atpPage: 18,
      },
      {
        concept: "Weeks 3-4",
        text: "Reads a play or drama and completes a reading comprehension\n– Pre-reading: Predicting from title\n– Uses reading strategies\n– Identifies the storyline\n– Discusses characters and setting\n– Expresses feelings stimulated by the text\n– Discusses features of the text, especially punctuation and format\n– Acts out the play or a short section of the play\nReading methodologies\nRead aloud/ Drop all and read/ group guided/ shared/ paired/ independent reading of novelette\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes.",
        atpPage: 19,
      },
      {
        concept: "Weeks 5-6",
        text: "Reads newspaper or magazine article\n– Pre-reading: Predicting from title and pictures\nReading for meaning\n– Uses reading strategies, e.g., makes predictions, uses contextual clues to find meaning, skims for general idea\n– Uses headline, by-line, lead paragraph, answers to who, what, where, when, why and how\n– Discusses headlines\n– Discusses central idea and specific details\n– Comments on choice of pictures in text\n– Explains meaning of unfamiliar words\nReflects on texts read during independent/ pair reading\n– Retells story or explains main ideas\n– Expresses emotional response to texts read\nReading for enjoyment\nNovel/ reader to be read daily for at least 30 minutes",
        atpPage: 20,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T4-03",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "WRITING AND PRESENTING",
    atpPages: "18-20",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Writes a short story\n– Uses the correct format\n– Selects appropriate content for the topic\n– Uses topic and supporting sentences to develop coherent paragraphs\n– Links paragraphs using connecting words and phrases\n– Uses a variety of vocabulary\n– Uses appropriate grammar, spelling, punctuation and spaces between paragraphs\n– Uses the dictionary to check spelling and meanings of words\nUses the writing process\n✓ Brainstorms ideas using mind maps\n✓ Produces first draft\n✓ Revises\n✓ Proofreads\n✓ Writes final draft\n✓ Presents neat, legible final draft with correct spacing between paragraphs Records words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress.",
        atpPage: 18,
      },
      {
        concept: "Weeks 3-4",
        text: "Writes a dialogue\n– Selects appropriate characters\n– Organises the conversation logically\n– Uses the frame correctly\n– Uses direct speech appropriately\n– Uses a variety of vocabulary\n– Uses appropriate grammar, spelling, punctuation and spacing\n– Records words and their meanings in a personal dictionary\nUses the writing process\n✓ Brainstorms ideas, using mind maps\n✓ Produces a first draft\n✓ Revises\n✓ Proofreads\n✓ Writes the final draft\n✓ Presents neat, legible final draft Records words and their meanings in a personal dictionary or word wall.\nUses a dictionary for spelling and vocabulary development.\nUses reading log/ card to manage reading progress",
        atpPage: 19,
      },
      {
        concept: "Weeks 5-6",
        text: "Writes a summary of a newspaper report\n– Uses headline, by-line, lead paragraph, answers to who, what, where, when, why and how\n– Selects appropriate content\n– Uses an appropriate frame\n– Writes a headline/title\n– Sequences events correctly\n– Uses appropriate vocabulary\n– Uses appropriate grammar, spelling and punctuation\n– Corrects spelling using a dictionary.\nUses the writing process\n✓ Planning/ pre-writing,\n✓ Drafting,\n✓ Revising,\n✓ Editing,\n✓ Proofreading, and\n✓ Presenting\nRecords words and their meanings in a personal dictionary or word wall.\nUses drawings or sentences using the words or explanations to show the meaning, etc. Uses reading log/ card to manage reading progress.",
        atpPage: 20,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T4-04",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "LANGUAGE STRUCTURES AND CONVENTIONS",
    atpPages: "18-20",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Word level work\nAdverbs of place and degree, tenses, conjunctions, pronouns (focus on concepts that have been covered)\nSentence level work\nNoun phrase, noun clause\nSpelling and punctuation\nCapital letters, full stop, comma, word division",
        atpPage: 18,
      },
      {
        concept: "Weeks 3-4",
        text: "Word level work\nCollective nouns, reflexive pronouns, stems\nSentence level work\nSubject-verb agreement, direct and indirect speech\nSpelling and punctuation\nFull stop, comma, colon, semi-colon, question mark",
        atpPage: 19,
      },
      {
        concept: "Weeks 5-6",
        text: "Word level work\nAdjectives, verbs: main verbs, regular verbs, transitive and intransitive verbs\nSentence level work\nSubject, object, subject-verb agreement, present tense\nSpelling and punctuation\nFull stop, comma, question mark, exclamation mark, etc.",
        atpPage: 20,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T4-05",
    term: 4,
    weeks: "3-4",
    hours: HOURS,
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK 7",
    atpPages: "19",
    note: "FORMAL ASSESSMENT TASK 7\n• Oral presentation (20 marks)\nThis task is a continuation from Term 3. It will be completed and recorded in Term 4.",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G4-T4-06",
    term: 4,
    weeks: "7-8",
    hours: HOURS,
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK 8",
    atpPages: "20",
    note: "FORMAL ASSESSMENT TASK 8\n• Transactional writing (10 marks)\nWritten before the controlled test\nRevision\nFormal assessment of the oral presentation\nFORMAL ASSESSMENT TASK 9: END-OF-THE-YEAR CONTROLLED TEST\nRESPONSE TO TEXTS (40 marks)",
    objectives: [],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Note in the week grid",
    weeks: "1",
    atpPage: 1,
    text: "Baseline Assessment (set internally by the school) and Orientation to be conducted during the first 3 days of the term in Week 1 – Day 1 to 3. Data is captured so that competency is determined\nand learning gaps identified. This information should be used to inform subsequent teaching and learning activities.",
  },
  {
    term: 2,
    kind: "Note in the week grid",
    weeks: "9-10",
    atpPage: 11,
    text: "Task 5: June controlled test: Response to text (40 marks)\nQuestion 1: Literary/ non-literary text (15 marks)\nQuestion 2: Visual text (10 marks)\nQuestion 3: Summary writing (5 marks)\nQuestion 4: Language structures and conventions (10 marks)",
  },
  {
    term: 3,
    kind: "Note in the week grid",
    weeks: "3-4",
    atpPage: 13,
    text: "NOTE TO THE TEACHER\n✓ The research process continues over the two-week cycle\n✓ Evidence of activities and the process to be kept in learner workbook/ file/ portfolio of\nevidence\n✓ Demonstrate how to do research – “I do, We do, You do”\n✓ Findings in the research should respond to the driving question/ topic\n✓ Pay special attention to referencing and the format of the bibliography\n✓ Assess Stage 1: Research, using a rubric/ checklist and providing feedback to learners\n✓ All activities must be done in class with the guidance of the teacher\n✓ Assessment for Learning should be ongoing",
  },
  {
    term: 3,
    kind: "Note in the week grid",
    weeks: "5-6",
    atpPage: 14,
    text: "NOTE TO THE TEACHER\n✓ The writing process continues over the two-week cycle\n✓ Evidence of writing process to be kept in learner workbook/ file/ portfolio of evidence\n✓ Manage the writing process\n✓ Findings in the research should respond to the driving question/ topicPay special\nattention to referencing and the format of the bibliography\nNOTES\n• All activities must be done in class with the guidance of the teacher.\n• The oral presentation may be done in the following ways: Independent, pairs or groups\nbut marked individually with a separate rubric.\n• It should be relevant to the genre chosen, e.g., poetry/ folklore/ drama/ short story.\n✓ Assess Stage 2: Writing, using a rubric and providing feedback to learners\n✓ All activities must be done in class with the guidance of the teacher\n✓ Each learner to write his/ her own work that will be marked individually, using a\nrubric\n• For example: Drama can do role-play, Poetry: Slam Poetry, etc. Preparation for the oral\npresentation should commence in Term 3 and executed during Term 4 for recording and\nreporting purposes.\n• Assessment for Learning should be ongoing.",
  },
  {
    term: 4,
    kind: "Note in the week grid",
    weeks: "9-10",
    atpPage: 21,
    text: "Question 1: Literary / non-literary text comprehension (15 marks)\nQuestion 2: Visual text comprehension (10 marks)\nQuestion 3: Summary writing (5 marks)\nQuestion 4: Language structures and conventions (10 marks)",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 6,
    text: "FORMATIVE ASSESSMENT ACTIVITIES (ASSESSMENT FOR LEARNING)",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 6,
    text: "Listening and Speaking activities\n• Variety of Listening and Speaking activities\nReading and Viewing activities\n• Reading process\n• Reading Aloud activities\n• Reading comprehension activities\n• Literature activities based on the three prescribed\ngenres for the semester\nWriting and Presenting activities\n• Writing process\n• Summary\n• Creative writing\n• Transactional texts\nLanguage Structures and\nConventions activities\nVariety of Language\nStructures and Convention\nactivities are aligned to the\ntext type",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 6,
    text: "CAPS: FORMAL ASSESSMENT TASKS: FIRST ADDITIONAL LANGUAGES (FAL): GRADE 4 TERM 1",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 6,
    text: "FORMAL ASSESSMENT TASK 1\nFORMAL ASSESSMENT TASK 2: WRITING\nFORMAL ASSESSMENT TASK 3",
  },
  {
    term: 1,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 6,
    text: "ORAL\n• Read Aloud (20 marks)\nCommence with this task in Term 1 and conclude in Term 2 when\nthe mark will be recorded.\n• Essay (20 marks)\nDescriptive/ narrative (3 paragraphs)\nDuring the term\nRESPONSE TO TEXTS (40 marks)\n• Literary/ non- literary text (15 marks)\n• Visual text (10 marks)\n• Language structures and conventions (15 marks)",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 7,
    text: "TERM 2",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "FORMATIVE ASSESSMENT ACTIVITIES (ASSESSMENT FOR LEARNING)",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "Listening and Speaking activities\nReading and Viewing activities\nWriting and Presenting activities\nLanguage Structures and",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "• Variety of Listening and Speaking activities\n• Reading process\n• Writing process\nConventions activities",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "• Reading aloud activities\n• Reading comprehension activities\n• Literature activities based on the three\nprescribed genres for the semester\n• Summary\n• Creative writing\n• Transactional text\nVariety of Language Structures and Convention\nactivities are aligned with text types",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "CAPS: FORMAL ASSESSMENT TASKS: FIRST ADDITIONAL LANGUAGES (FAL): GRADE 4 TERM 2",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "FORMAL ASSESSMENT TASK 1: ORAL\nFORMAL ASSESSMENT TASK 4: WRITING\nFORMAL ASSESSMENT TASK 5: JUNE CONTROLLED TEST",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "• Read Aloud (20 marks)\n• Transactional writing: (10 marks)\nRESPONSE TO TEXTS (40 marks)",
  },
  {
    term: 2,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 11,
    text: "This task is a continuation from Term 1. It will be completed and\nrecorded in Term 2.\nWritten before the controlled test\n• Question 1: Literary / non-literary text comprehension (15\nmarks)\n• Question 2: Visual text comprehension (10 marks)\n• Question 3: Summary writing (5 marks)\n• Question 4: Language structures and conventions in context\n(10 marks)",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 12,
    text: "TERM 3",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "FORMATIVE ASSESSMENT TASKS (ASSESSMENT FOR LEARNING): GRADE 4 TERM 3",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "Listening and Speaking activities\n• Variety of Listening and Speaking activities\n• Class discussions\n• Conversations\n• Debate\nReading and Viewing activities\n• Read daily\n• Reading process\n• Reading aloud and other methodologies\n• Reading comprehension activities (Reading\nfor meaning)\n• Literature activities based on the literature\ngenres studied\nWriting and Presenting activities\n• Writing process\n• Summarise\n• Paragraphing\n• Creative writing\n• Transactional texts\nLanguage Structures and Conventions\nactivities\nVariety of Language Structures and Convention\nactivities are aligned with text types",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "INFORMAL OR FORMATIVE ASSESSMENT",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "• Informal assessments should be used to guide instruction and opportunities for remediation and strengthening",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "• Through the use of questioning, discussions and observation, informal assessments can provide a teacher with quick feedback",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "• Assessment for Learning should be ongoing",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "• Ongoing Assessment for Learning to prepare for the oral presentation in Term 4",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "CAPS: SUMMARY OF FORMAL ASSESSMENT TASKS: FIRST ADDITIONAL LANGUAGES (FAL): GRADE 4 TERM 3",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "FORMAL ASSESSMENT TASK 6: CREATIVE WRITING PROJECT\nFORMAL ASSESSMENT TASK 7: ORAL",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "• Stage 1: Research (10 marks)\n• Oral presentation of creative writing project (20 marks)",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "• Stage 2: Writing (30 marks)\nTotal marks (20)",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "Total marks (40)\n▪ Commence with the oral task in Term 3 and conclude in Term 4 when the marks will be",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "▪ Creative writing project will be based on any ONE of the literature genres studied: Poetry/\nrecorded",
  },
  {
    term: 3,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 17,
    text: "folklore/ drama/ short story\n▪ There must be a variation of genres across the grades\n▪ Ongoing Assessment for Learning to prepare for the oral presentation in Term 4\n▪ Grades 4-6 proposed amendments of weightings of 80% (SBA) and 20% (exams)",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 18,
    text: "TERM 4",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "FORMATIVE ASSESSMENT ACTIVITIES (ASSESSMENT FOR LEARNING)",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "Listening and Speaking activities\n• Variety of Listening and Speaking activities\nReading and Viewing activities\n• Reading process\n• Read Aloud activities\n• Reading comprehension activities\n• Literature activities based on the three\nprescribed genres for the semester\nWriting and Presenting activities\n• Writing process\n• Summary\n• Creative writing\n• Transactional text\nLanguage Structures and Conventions\nactivities\nVariety of Language Structures and Convention\nactivities are aligned with the text types",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "CAPS: SUMMARY OF FORMAL ASSESSMENT TASKS: FIRST ADDITIONAL LANGUAGES (FAL): GRADE 4 TERM 4",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "FORMAL ASSESSMENT TASK 7: ORAL\n• Read Aloud (20 marks)\nThis task is a continuation from Term 3. It will be completed and\nrecorded in Term 4.\nFORMAL ASSESSMENT TASK 8: WRITING\n• Transactional writing (10 marks)\nWritten before the end-of-the-year controlled test\nFORMAL ASSESSMENT TASK 9: END-OF-THE-YEAR\nCONTROLLED TEST\nRESPONSE TO TEXTS (40 marks)\n• Question 1: Literary / non-literary text comprehension (15\nmarks)\n• Question 2: Visual text comprehension (10 marks)\n• Question 3: Summary writing (5 marks)\n• Question 4: Language structures and conventions (10 marks)",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "CAPS: FORMAL ASSESSMENT TASKS: FIRST ADDITIONAL LANGUAGES (FAL): GRADE 4",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "DURING THE YEAR\nEXAMINATION",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "SCHOOL-BASED ASSESSMENT (SBA)\nEXAMS",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "Six (6) formal assessment tasks\n1 oral task: Presentation on the creative writing project (Semester 2)",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "1 oral task (Read Aloud across Semester 1)\n1 transactional writing task",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "3 writing tasks\n1 end-of-the-year controlled test",
  },
  {
    term: 4,
    kind: "Term summary page (formative and formal assessment)",
    weeks: "Whole term",
    atpPage: 22,
    text: "1 response to texts\n1 June controlled test",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 Annual Teaching Plan for English First Additional Language Grade 4 was on the DBE website in December 2026, so the most recent official plan (2023/24) is used, clearly labelled as such. Is this what schools use in 2026?",
    where: "Whole plan",
  },
  {
    area: "How the plan was copied",
    issue:
      "The plan is a week grid with four skill columns (LISTENING AND SPEAKING; READING AND VIEWING; WRITING AND PRESENTING; LANGUAGE STRUCTURES AND CONVENTIONS). In each term every column is one topic, titled with the column heading as printed, and every two-week cell is one objective, word for word, with its weeks as the concept. Bullets are written '– ' and ticks '✓ '; bold sub-headings are kept on their own lines. Is this split useful to children and parents, or should the text types (for example 'Reads folklore') become the topics?",
    where: "Whole plan",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Not imported",
    issue:
      "The baseline assessment note, notes to the teacher, the 'NOTES' boxes and the term summary pages (formative assessment activities and the CAPS summary of formal assessment tasks) are kept word for word in the 'Weekly notes (not imported)' sheet only.",
    where: "Whole plan",
  },
  {
    area: "Formal assessment",
    issue:
      "Each formal assessment task printed in the week grid is an assessment row (children do not see it); its note is the box as printed. Where a box also holds a note to the teacher, the note is kept with it. The weeks are those of the row the box is printed under.",
    where: "Assessment rows",
  },
  {
    area: "Home Language or First Additional Language",
    issue:
      "Home Language and First Additional Language are loaded as separate subjects. A learner takes one Home Language and one First Additional Language, so the parent chooses each child's Home Language and the child sees only those two language subjects.",
    where: "Whole plan",
    decision: "Decided by the founder (open question 31): parents choose.",
  },
  {
    area: "Week labels",
    issue:
      "In Term 3 the week column also names the creative writing project stage (Weeks 3-4: 'CWP STAGE 1 RESEARCH'; Weeks 5-6: 'CWP STAGE 3 ORAL PRESENTATI ON'). The label is kept in the objective's concept, as printed (a word split over two lines in the PDF is joined).",
    where: "Term 3",
  },
  {
    area: "Possible misprint",
    issue:
      "Term 3 Weeks 5-6 continue on the next page under the label 'CWP STAGE 3 ORAL PRESENTATION', but the cells describe Stage 2 (writing), and the oral presentation is in Term 4. Copied as printed; is the label a slip for 'CWP STAGE 2 WRITING'?",
    where: "Term 3, Weeks 5-6",
  },
];
