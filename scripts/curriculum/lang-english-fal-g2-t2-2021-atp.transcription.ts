/**
 * Word-for-word transcription of the 2021 Revised Annual Teaching Plan: English First Additional Language: Grade 2, Term 2
 * (English First Additional Language), from docs/sources/2021_ATP_English_FAL_Grade_2_Term_2.pdf.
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
    "2021 Revised Annual Teaching Plan: English First Additional Language: Grade 2, Term 2",
  documentVersion: "2021 revised ATP",
  documentYear: 2021,
  documentFile: "docs/sources/2021_ATP_English_FAL_Grade_2_Term_2.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "English First Additional Language",
  subjectCode: "ENGFAL",
  grade: 2,
};

const HOURS = "Not given per topic (see the topic note)";

export const TOPICS: TopicRow[] = [
  {
    code: "ENGFAL-G2-T2-01",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Suggested Theme",
    atpPages: "1",
    objectives: [
      { concept: "Week 1", text: "Helping friends", atpPage: 1 },
      { concept: "Week 2", text: "Helping friends", atpPage: 1 },
      { concept: "Week 3", text: "Setting goals", atpPage: 1 },
      { concept: "Week 4", text: "Setting goals", atpPage: 1 },
      { concept: "Week 5", text: "We have feelings", atpPage: 1 },
      { concept: "Week 6", text: "We have feelings", atpPage: 1 },
      { concept: "Week 7", text: "Making mistakes", atpPage: 1 },
      { concept: "Week 8", text: "Making mistakes", atpPage: 1 },
      { concept: "Week 9", text: "Being safe and responsible", atpPage: 1 },
      { concept: "Week 10", text: "Being safe and responsible", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T2-02",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "LISTENING AND SPEAKING",
    atpPages: "1-2",
    note: "Done on Mondays Wednesdays and Fridays\n– Start with a greeting\n– Song/Rhyme (Songs/Rhymes given are only examples – choose a song/rhyme according to the theme you have chosen)\n– Open-ended question (Question with no wrong answer)\n– Vocabulary for the day, and the sight words.",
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
        text: "Lyrics | Actions\nThe more we get together, together, together | Point to all your friends\nThe more we get together,t he happier we‟ll be | Point to all your friends\nFor your friends ar my friends | Point to one person\nAnd my friends are your friends | Point to yourself\nThe more we get together, the happier we‟ll be",
        atpPage: 1,
      },
      {
        concept: "Week 2 (Song/ Rhyme)",
        text: "Lyrics | Actions\nIf you want to be a friend, clap your hands | Clap twice\nIf you want to be a friend, clap your hands | Clap twice\nA friend is always kind to you\nIf you want to be a friend, clap your hands | Clap twice",
        atpPage: 1,
      },
      {
        concept: "Week 3 (Song/ Rhyme)",
        text: "Lyrics | Actions\nAlways try to do your best | Clap three times on “do your best”\nDo your best, do your best! | Clap three times on “do your best”\nAlways try to do your best. | Clap three times on “do your best”\nWhatever that may be!\nWinning isn‟t everything | Shake your head\nWinning isn‟t everything\nIt‟s that you‟ve done your best! | Clap three times on “do your best”",
        atpPage: 1,
      },
      {
        concept: "Week 4 (Song/ Rhyme)",
        text: "Lyrics | Actions\nHave a dream, set a goal | Raise on arm into the air, pointing on finger up\nBelieve it with your heart and soul | Clasp your hands over your heart\nMake a plan, know what to do | Tap your head\nSo all our goals and dreams come true | Raise both hands up - outstretc hed\n(Sung to the tune of „This old man‟)",
        atpPage: 1,
      },
      {
        concept: "Week 5 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI have feelings, so do you | Point to yourself , then point to your friend\nLet‟s all sing about a few\nWe feel happy, we feel sad. | Make a smiley face, make a sad face\nWe feel scared, we feel mad. | Wrap your arms around yourself.\nI am proud of being me, | Put your thumb in the air\nThat‟s a feeling , too, you see\nI have feelings , | Point to yourself ,",
        atpPage: 1,
      },
      {
        concept: "Week 6 (Song/ Rhyme)",
        text: "Lyrics | Actions\nThe expressio n on my face | Point to your face\nI like a book! | Hold your hands together like an open book\nYou can see how I feel inside | Put your hand on your heart\nBy the way I look.\nA yawn tells you I‟m tired | Yawn\nA smile I feel glad. | Smile\nI tighten my lips when I am angry | Make an angry face\nA frown , I‟m feeling sad | Frown",
        atpPage: 1,
      },
      {
        concept: "Week 7 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI make mistakes, | Point to your chest\nAll the time! | -\nMistakes happen, | Shrug your shoulder s\nAnd it is fine. | Thumbs up\nI make mistakes, | Point to your chest\nIt‟s how I learn. | -\nAll we can do is try our best, | Thumbs up\nBut life is not an exam or test! | Wave your forefinger in the air",
        atpPage: 1,
      },
      {
        concept: "Week 8 (Song/ Rhyme)",
        text: "Lyrics | Actions\nI‟ve got a special secret everyone should know: | Pretend to whisper\nIt‟s about the mistakes we make as we learn and grow! | -\nEveryone makes mistakes, oh yes they do! | Point to everyone around you\nYour sister and your brother and your dad and mother too; | Point to everyone around you\nBig people, small people, matter of | Raise your hands up in the air, bend down",
        atpPage: 1,
      },
      {
        concept: "Week 9 (Song/ Rhyme)",
        text: "Lyrics\nI can wash my hands you see\nWash the as clean as clean can be\nInside, outside, my fingers too\nAround my thumbs and I‟m through\nNow rinse away the dirt and stains\nSend those germs down the drain!\nI can wash my hands you see",
        atpPage: 1,
      },
      {
        concept: "Week 10 (Song/ Rhyme)",
        text: "Actions\nRub your hands together\nPretend to wash around your thumbs\nPretend to wash around your thumbs\nPretend to shake the water offyour hands\nRub your hands together",
        atpPage: 1,
      },
      {
        concept: "Week 1 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Question of the day)",
        text: "so do you. | then point to your friend\nWe just sang about a few.\nAdapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Question of the day)",
        text: "Adapt your question according to the theme and the vocabulary taught for the week.",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Question of the day)",
        text: "fact, all people! | towards the floor, point to everyone around you",
        atpPage: 2,
      },
      {
        concept: "Weeks 9-10 (Question of the day)",
        text: "Adapt the question according to your theme and vocabulary taught.",
        atpPage: 2,
      },
      {
        concept: "Week 1 (Suggested)",
        text: "friendship, kind, helpful, fun, swing, slide, fun, outside, pretend, inside, toys, game",
        atpPage: 2,
      },
      {
        concept: "Week 2 (Suggested)",
        text: "laugh, secret, share, snack, hug, hold hands, understand, listen, mean, nice, stand up for, bully",
        atpPage: 2,
      },
      {
        concept: "Week 3 (Suggested)",
        text: "goal, set, future, excellent, improve, quicker, neater, better, save, money, buy, earn",
        atpPage: 2,
      },
      {
        concept: "Week 4 (Suggested)",
        text: "easy, difficult, achieve, competition, plan, work, practise, try, proud, thankful, clever, hard-working, succeed, fail, try, give up",
        atpPage: 2,
      },
      {
        concept: "Week 5 (Suggested)",
        text: "early, late, grumpy, unhappy, journey, tired, hungry, thirsty, anxious, surgery, trip, disappointed",
        atpPage: 2,
      },
      {
        concept: "Week 6 (Suggested)",
        text: "frown, choose, study, fail, mixed, comfort, sibling, parent, wait, yawn, quietly, wake up",
        atpPage: 2,
      },
      {
        concept: "Week 7 (Suggested)",
        text: "mistake, accident, apologise, sorry, tripped, break, calm, drop careful, carefully, scrambled eggs, careless",
        atpPage: 2,
      },
      {
        concept: "Week 8 (Suggested)",
        text: "forget, hurt, oops, secret, towards, away, worry, worried, understanding, angry, path, ground",
        atpPage: 2,
      },
      {
        concept: "Week 9 (Suggested)",
        text: "lost, dark, forest, responsible, seatbelt, safe, unsafe, wear, son, daughter, frightened, hurry,",
        atpPage: 2,
      },
      {
        concept: "Week 10 (Suggested)",
        text: "chase, climb, torn, dirty, take care, animal, clean, feed, fault, adventure, no one, everyone",
        atpPage: 2,
      },
      { concept: "Week 1 (Sight words)", text: "tyre, how, home, rode, waited", atpPage: 2 },
      { concept: "Week 2 (Sight words)", text: "we, had, with, let‟s tree", atpPage: 2 },
      { concept: "Week 3 (Sight words)", text: "please, half, garden, bike, idea", atpPage: 2 },
      {
        concept: "Week 4 (Sight words)",
        text: "together, cost, enough, kitten, noise",
        atpPage: 2,
      },
      { concept: "Week 5 (Sight words)", text: "aunt, needs, happy, cousin, was", atpPage: 2 },
      {
        concept: "Week 6 (Sight words)",
        text: "wasn‟t beautiful, flowers, dinner, listened",
        atpPage: 2,
      },
      { concept: "Week 7 (Sight words)", text: "friends, dozen, didn‟t, soon, come", atpPage: 2 },
      { concept: "Week 8 (Sight words)", text: "heard, tray, slimy, joked. laughed", atpPage: 2 },
      { concept: "Week 9 (Sight words)", text: "parcel, farm, across, chase, short", atpPage: 2 },
      { concept: "Week 10 (Sight words)", text: "home, very, couldn‟t, sorry, tired", atpPage: 2 },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T2-03",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – GROUP GUIDED READING",
    atpPages: "3",
    note: "Mondays, Tuesdays, Wednesdays, Thursdays , Fridays",
    objectives: [
      {
        concept: "Weeks 1-10",
        text: "– Revise your groups if needed\n– Divide your class into 5 groups\n– Give the rest of the class an activity to do while you are busy with the group for the day (worksheet, DBE workbook etc.)\n– Select text appropriate to the reading ability of the group\n– Revise sight words that will appear in the text\n– Teach learners word attacking skills.",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T2-04",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "READING – SHARED READING",
    atpPages: "3",
    note: "Tuesdays and Thursday",
    objectives: [
      { concept: "Week 1", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 3 },
      {
        concept: "Week 2",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 3,
      },
      { concept: "Week 3", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 3 },
      {
        concept: "Week 4",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 3,
      },
      { concept: "Week 5", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 3 },
      {
        concept: "Week 6",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 3,
      },
      { concept: "Week 7", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 3 },
      {
        concept: "Week 8",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 3,
      },
      { concept: "Week 9", text: "Tuesday 1 Pre Read\nThursday – First Read", atpPage: 3 },
      {
        concept: "Week 10",
        text: "Tuesday 2- Second read\nThursday 2 – Post reading activity",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T2-05",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "PHONICS",
    atpPages: "4",
    note: "Mondays, Wednesdays , Fridays",
    objectives: [
      {
        concept: "Week 1",
        text: "Revise some sounds taught in term 1 (e, i, -an words)\nLook at a en e sounds mat, man, pan, bat pen, hen, red leg , peg, get, wet,",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "Revise some sounds taught in term 1 (o, u, -at words)\nLook at b and p sounds bun, bed, bat, but, pan, pot, pit, pin,",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "-y ( word endings) shy, try, fly, sky, sly, why, dry, by, my\nMonday: Introduce the sound and words.\nWednesday-Segmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "-s ( word endings) tie/ties; pie/pies, die/dies; lie/lies\nMonday: Introduce the sound and words.\nWednesday-Segmenting and blending\nFriday: After segmenting let the learners write the words in their books..",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "Long and short vowel sounds\nA short vowel sound is produced when the vowel in a syllable is followed by a consonant. (This type of syllable is called a closed syllable.)\nExplain the sound in long Vowels The alphabet sounds (when the vowel “says its name”) are called “long vowels.” We call them „long‟ because we hold them longer than the short sounds, but they are completely different sounds-- not a longer version of the same sound. • mad-made cap-cape rat-rate hat-hate sit-site bit-bite kit- kite",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "Long and short vowel sounds not-note rob-robe ton-tone hop-hope cut-cute tub-tube cub-cube",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "Words ending in – ed bed, shed, fed, bled, sled, asked, baked,\nMonday: Introduce the sound and words.\nWednesday-Segmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "Words ending in –ing walking, baking, cooking, singing, writing, doing, barking\nMonday: Introduce the sound and words.\nWednesday-Segmenting and blending\nFriday: After segmenting let the learners write the words in their books.",
        atpPage: 4,
      },
      {
        concept: "Week 9",
        text: "Revision of all sounds taught so far\nMonday: Revise using flashcards / pictures.\nWednesday-Segmenting and blending\nFriday: Word building and sentence construction.",
        atpPage: 4,
      },
      {
        concept: "Week 10",
        text: "Revision of all sounds taught so far\nMonday: Revise using flashcards / pictures.\nWednesday-Segmenting and blending\nFriday: Word building and sentence construction.",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "ENGFAL-G2-T2-06",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "WRITING",
    atpPages: "5",
    note: "Tuesdays and Thursdays",
    objectives: [
      {
        concept: "Week 1",
        text: "My friend is…..\nHe / she is…..\nWe like to…..\nLearners write about their best friend.",
        atpPage: 5,
      },
      {
        concept: "Week 2",
        text: "I helped my friend….\nI felt……\nMy friend felt…..\nLearners write about a time they helped their friend and how it let them feel.…",
        atpPage: 5,
      },
      {
        concept: "Week 3",
        text: "I will set a goal! My goal is to improve my…\nI am setting this goal because…\nI will achieve this goal by…………\nLearners write about what they want to improve at school for example their writing, reading etc.",
        atpPage: 5,
      },
      {
        concept: "Week 4",
        text: "My goals:\n1.\n2..\nLearners write about goals they have inside or outside the school.",
        atpPage: 5,
      },
      {
        concept: "Week 5",
        text: "I feel happy when:….\n1.\n2.\nLearners make a list of things that make them happy.\nI feel grumpy when…..\n1.\n2.\nLearners make a list of things that make them unhappy.",
        atpPage: 5,
      },
      {
        concept: "Week 6",
        text: "I had mixed feelings when….\nI felt………..\nI also felt………\nLearners write about a time when they were happy and sad for example when they went on a school trip…….",
        atpPage: 5,
      },
      {
        concept: "Week 7",
        text: "Once I ………….. Then……….\nLearners write about a time they made a mistake",
        atpPage: 5,
      },
      {
        concept: "Week 8",
        text: "If I made a mistake I must……….\nNext time I will….\nLearners write about what to do after they have made a mistake.",
        atpPage: 5,
      },
      {
        concept: "Week 9",
        text: "I feel safe when…. 1\n2.\nI feel unsafe when: 1.\n2.",
        atpPage: 5,
      },
      {
        concept: "Week 10",
        text: "I am responsible when I ……..\nI feel…….\nLearners write to show they care about others or keep themselves safe.",
        atpPage: 5,
      },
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\n2021 Annual Teaching Plan – Term 2: ENGLISH FIRST ADDITIONAL LANGUAGE: Grade 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n1",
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
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n2",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 2,
    text: "Question of the day\nSuggested Vocabulary Vocabulary will depend on the chosen theme. (Teach 4 words a day)\nSight words\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 2,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 2,
    text: "– Continues to develop an oral (listening and speaking) vocabulary using themes or topics.\n– Follows a short sequence of instructions.\n– Gives simple instructions.\n– Understands and responds to simple questions such as „Which …?‟ „Whose …?‟.\n– Makes simple requests and statements.\n– Identifies an object from a simple oral description.\n– Talks about objects in a picture in response to teacher‟s instructions.\n– Listens to and gives a simple recount.\n– Memorises and performs simple poems, actions rhymes and songs.\n– Plays language games.\n– Reads aloud from own book in a guided reading group with the teacher. The whole group reads the same story or nonfiction text with the teacher.\n– Uses the reading strategies taught in the Home Language to make sense and monitor self when reading (phonics, context clues, structural analysis, sight words).\n– Reads with increasing fluency and expression.\n– Shows an understanding of punctuation when reading aloud.\n– Continues to build a sight vocabulary from the guided, shared and independent reading.\n– Listens to short stories, recounts or non-fiction texts told or read from a Big Book or illustrated poster.\n– Understands and responds to instructions (e.g. learners point to objects in the picture/ name objects in the story).\n– Answers simple literal questions about the text with short answers.\n– Name some of the things in the picture in response to questions from the teacher.\n– Acts out the story, using some of the dialogue.\n– With help from the teacher, retells the story.",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 3,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n3",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 3,
    text: "Curriculum Coverage Tracking Date completed\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nCAPS Topic",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 4,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n4",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 4,
    text: "CAPS Topic\nCore Concepts, Skills and Values\nCurriculum Coverage Tracking Date completed",
  },
  {
    term: 2,
    kind: "Curriculum Coverage Tracking Date completed",
    weeks: "1-10",
    atpPage: 4,
    text: "– Identifies letter-sound relationships of all single letters\n– Recognises common endings in words ( e.g. „ed‟, „ ing‟, „y‟ and „ s‟)\n– Builds up and breaks down simple words beginning with a single consonant into onset and rime (e.g. f-at, p-in, r-ed) and into individual sounds (e.g. f-a-t, p-i-n, r-e-d)\n– Distinguishes aurally between long and short vowel sounds, (e.g. „not‟ and „note‟, „hat‟ and „hate‟)\n– Uses handwriting skills taught in Home Language\n– Chooses and copies a caption to match a picture\n– With help writes a caption for a picture\n– Completes sentences by filling in missing words\n– Write sentences using words containing the phonic sounds and common sight words already taught\n– Uses punctuation already taught in the Home Language (capital letters and full stops)\n– Builds own word bank and personal dictionary",
  },
  {
    term: 2,
    kind: "Page heading",
    weeks: "",
    atpPage: 5,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\nTerm 2\nWeek 1 Week 2 Week 3 Week 4 Week 5 Week 6 Week 7 Week 8 Week 9 Week 10\n51 days\n5",
  },
  {
    term: 2,
    kind: "Row headings",
    weeks: "",
    atpPage: 5,
    text: "Curriculum Coverage Tracking Date completed\nCAPS Topic\nCore Concepts, Skills and Values\nExtension activities\nRequisite Pre- Knowledge",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "1",
    atpPage: 5,
    text: "DBE workbook pages 16 and 17\nDraw your best friend",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "2",
    atpPage: 5,
    text: "DBE workbook 1 page 17\nDraw what you and your friend like doing together.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "3",
    atpPage: 5,
    text: "DBE workbook 1 pages 22, 23 and 27\nComplete a worksheet, e,g, writing captions to match pictures/ sequencing pictures/completing sentences.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "4",
    atpPage: 5,
    text: "DBE workbook pages 28 and 29\nDraw a picture of what you want to be when you grow up",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "5",
    atpPage: 5,
    text: "DBE workbook 1 pages 42, 43, 44 and 45\nDraw a picture of how you are feeling today.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "6",
    atpPage: 5,
    text: "DBE workbook pages 46, 47, 48, 49\nDraw different faces.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "7-8",
    atpPage: 5,
    text: "DBE workbook pages 53, 54, 55, and 56. Draw a sad, disappointed face.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "9",
    atpPage: 5,
    text: "DBE workbook pages 57, 58, 59, 61\nDraw a picture of you where you are working hard.",
  },
  {
    term: 2,
    kind: "Extension activities",
    weeks: "10",
    atpPage: 5,
    text: "DBE workbook pages 62 ,63, 65 and 66\nDraw a picture that shows you are responsible",
  },
  {
    term: 2,
    kind: "Requisite Pre- Knowledge",
    weeks: "1-10",
    atpPage: 5,
    text: "Knowledge of work done in grade 1.\nKnowledge of the theme can be a positive attribute.\nUse questioning to determine pre-knowledge.",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 6,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\nResources Big books\n(other than Flash cards\ntextbook) to Pictures\nPosters\nenhance\nReaders\nlearning\nWork sheets for learners to use while a group is busy with group guided reading\nRealia\n The activities must be observed and assessed during daily lesson activities in Languages.\nAssessment\n Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\nfor learning\n This must be done informally and ongoing.\n(Informal\nAssessment)\nSBA  The activities must be observed and assessed during daily lesson activities in Languages.\nAssessment  Each skill is not meant to be an assessment activity but rather should ensure that leaners are afforded opportunities to demonstrate these skills orally and practically.\nof learning  Rubrics, checklists and writing activities can be used.\n(Formal  Assessment can only take place if the concepts have been taught and learners had enough time to practice.\nAssessment)\n6",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 7,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\nASSESSMENT: TERM 2\nPROGRAMME OF ASSESSMENT:\n7",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 8,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\nASSESSMENT FOR LEARNING: CHECKLIST TO USE\n8",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 9,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\nASSESSMENT OF LEARNING: SBA ASSESSMENT SCORESHEET\n9",
  },
  {
    term: 2,
    kind: "Page text",
    weeks: "",
    atpPage: 10,
    text: "FIRST ADDITIONAL LANGUAGE GRADE 2 TERM 2\n10",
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
