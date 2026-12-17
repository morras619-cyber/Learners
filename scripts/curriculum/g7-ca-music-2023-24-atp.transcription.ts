/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plans: Creative Arts (Music): Grade 7
 * (Creative Arts (Music)), from docs/sources/2023-24_ATP_Creative_Arts_Music_Grade_7.pdf.
 *
 * No 2026 plan for this subject was on the DBE website when this was made, so the 2023/24 plan
 * is used. It is clearly labelled as such.
 *
 * The plan is a week grid. Each 'CAPS TOPIC' cell is a topic (neighbouring weeks with the same
 * title are one topic); each 'Core concepts, skills and values' cell is one objective, word for
 * word, with its week(s) as the concept. Pre-knowledge, resources and assessment rows are in
 * WEEKLY_NOTES (spreadsheet only, not imported). Everything here is DRAFT until a qualified
 * teacher has checked it against the PDF.
 *
 * Made by reading the PDF's ruled table lines with a script (cells spanning several weeks kept
 * together; text printed across columns kept apart), checking pages against the page images,
 * and checking by script that every printed word is kept. This file is only used to build the
 * review spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2023/24 Annual Teaching Plans: Creative Arts (Music): Grade 7",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Creative_Arts_Music_Grade_7.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx",
  subject: "Creative Arts (Music)",
  subjectCode: "CAMUSIC",
  grade: 7,
};

const HOURS = "Not given per topic";

export const TOPICS: TopicRow[] = [
  {
    code: "CAMUSIC-G7-T1-01",
    term: 1,
    weeks: "1",
    hours: HOURS,
    kind: "topic",
    title: "Baseline assessment",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 1",
        text: "– Treble clef\n– Letter names of notes on the treble clef\nDuration –concepts of all note values:\nSemibreve\nMinim\nCrotchet\nQuaver\nSemi-quaver\n– Clapping or drumming short rhythmic phrases that use crotchets, minims and quavers",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T1-02",
    term: 1,
    weeks: "2-3",
    hours: HOURS,
    kind: "topic",
    title: "Music literacy",
    atpPages: "1",
    objectives: [
      {
        concept: "Weeks 2-3",
        text: "– Treble clef\n– Letter names of notes on the treble clef\n– Duration – Concepts of all note values:\nSemibreve\nMinim\nCrotchet\nQuaver\nSemi-quaver\n– Clapping or drumming short rhythmic phrases that use crotchets, minims and quavers\n– Pitch\nSight singing melodic phrases from known and unknown songs using tonic sol-fa",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T1-03",
    term: 1,
    weeks: "4-9",
    hours: HOURS,
    kind: "topic",
    title: "Music literacy; Music listening; Performing and creating music",
    atpPages: "1",
    objectives: [
      {
        concept: "Weeks 4-5",
        text: "– Listening to performed music and identify or describe the meter of the music as duple (two beats), triple (three beats) or quadruple time (four beats)\n– Pitch:\nSight singing melodic phrases from known and unknown songs using tonic sol-fa (do, re, mi, fa, so, la, ti, do).\n– Following simple musical scores while listening to music\n– Active listening to a variety of recorded or live music by clapping or humming and/or moving",
        atpPage: 1,
      },
      {
        concept: "Weeks 6-7",
        text: "– Listening to performed music and identify or describe the story that the music is telling (sad/happy, recognising a dance, a march, etc.) and the instruments used in the performance\n– Following simple musical scores while listening to music\n– Active listening to a variety of recorded or live music by clapping or humming and/or moving",
        atpPage: 1,
      },
      {
        concept: "Weeks 8-9",
        text: "– Accompanying songs with body percussion, found or self-made instruments, traditional instruments, Orff instruments\n– Playing music from graphic scores\n– Creating instrumental music in group and solo context using:\n- Rhythmic repetition through clapping or drumming\n- Rhythmic question and answer through clapping or drumming",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T1-04",
    term: 1,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "Formal practical assessment",
    atpPages: "1",
    objectives: [
      {
        concept: "Weeks 10-11",
        text: "Formal assessment task\nPractical Music Performance\n25 marks assessed with a rubric:\nPractical performance by individual and/or groups\nGroup and solo performances of music created including all concepts covered during first term.",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T2-01",
    term: 2,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "Music literacy; Music listening; Performing and creating music",
    atpPages: "2",
    objectives: [
      {
        concept: "Week 1",
        text: "– Duration: Introduction of the dotted note, also in relation to: crotchets, quavers, minims, semibreves, dotted minim\n– Active listening to a variety of recorded or live music by clapping or humming or moving along\n– Listening to a variety of recorded or live music and describing the meter of the music as duple (2 beats) or triple (3 beats) or quadruple\n(4 beats) time",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "– Clapping or drumming short rhythmic phrases that use crotchets, minims and quavers\n– Active listening to a variety of recorded or live music by clapping or humming or moving along\n– Listening to a variety of recorded or live music and describing the tempo (fast/slow; faster/slower)\n– Follow musical scores while listening to music",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "– Sight singing melodic phrases from known and unknown songs using tonic sol-fa\n– Active listening to a variety of recorded or live music by clapping or humming or moving along\n– Listening to a variety of recorded or live music and describing the dynamics (soft/loud, softer/louder)\n– Follow musical scores while listening to music",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "– Active listening to a variety of recorded or live music by clapping or humming or moving along\n– Listening to a variety of recorded or live music and describing the meaning or story of the music\n– Follow musical scores while listening to music\n– Accompanying songs with body percussion, found or self-made instruments, traditional instruments, African drumming, Orff instruments including instruments that learners are studying",
        atpPage: 2,
      },
      {
        concept: "Week 5",
        text: "– Active listening to a variety of recorded or live music by clapping or humming or moving along\n– Listening to a variety of recorded or live music and describing the lyrics of the music\n– Follow musical scores while listening to music\n– Accompanying songs with body percussion, found or self-made instruments, traditional instruments, African drumming, Orff instruments including instruments that learners are studying",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-7",
        text: "– Accompanying songs with body percussion, found or self-made instruments, traditional instruments, African drumming, Orff instruments including instruments that learners are studying\n– Performing and composing music that uses non-conventional notation, e.g. graphic scores",
        atpPage: 2,
      },
      {
        concept: "Week 8",
        text: "– Creating own vocal and instrumental music in group and solo context: Melodic repetition (vocal or instrumental), melodic question and answer (vocal or instrumental), rhythmic improvisation on African drums",
        atpPage: 2,
      },
      {
        concept: "Week 9",
        text: "Creating own vocal and instrumental music in group and solo context: Melodic repetition (vocal or instrumental), melodic question and answer (vocal or instrumental), rhythmic improvisation on African drums",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T2-02",
    term: 2,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "Formal practical and written assessment",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 10-11",
        text: "GUIDELINES FOR MID-YEAR TESTS\nContent is made up of notes, reflections, activities in learners’ workbooks (Music Literacy) based on all the practical and theoretical work done during term 1 and 2.\nNB: Classroom discussion and critical reflection using music terminology, sharing ideas on individual and group performances.\nAppreciation for polished performance and skills acquired.\nRehearsal towards polished performance during past 8 weeks.\nPerformance skills, audience behaviour, theatre etiquette.\nFormal practical performance: Individual and /or groups\n25 marks\nFormal written assessment focussing on music literacy covered during term 1 and 2\n25 marks\nCognitive levels:\nLower order: 30%\nMiddle order: 40%\nHigher order: 30%\nEqual weighting between practical and written assessment.\nRecommendation: Test slot on timetable to assess practical and theory test",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T3-01",
    term: 3,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "Music literacy; Music listening; Performing and creating music",
    atpPages: "3",
    objectives: [
      {
        concept: "Week 1",
        text: "– Treble and bass clef\n– Letter names of notes on the treble and bass clef\n– Pitch: Sight singing melodic phrases from known and unknown songs using tonic sol-fa\n– Listen to a variety of recorded or live music and describe the meter (duple or triple or quadruple time, the tempo (fast/slow) and the dynamics (soft/loud) of the music",
        atpPage: 3,
      },
      {
        concept: "Week 2",
        text: "– Duration: Consolidation of content learned\n– Pitch: Sight singing melodic phrases from known and unknown songs using tonic sol-fa\n– Clapping or drumming rhythms that use crotchets, minims, quavers, dotted minims and semibreves\n– Listening to a variety of recorded or live music and describing the meaning or story, the lyrics and the texture of the music",
        atpPage: 3,
      },
      {
        concept: "Weeks 3-4",
        text: "– Clapping or drumming rhythms that use crotchets, minims, quavers, dotted minims and semibreves\n– Introducing the concept of polyrhythm",
        atpPage: 3,
      },
      {
        concept: "Week 5",
        text: "– Create a graphic score (sound picture) of a musical piece listened to or based on a story or poem, e.g. storm, rain, etc.\n– Performing music that uses non-conventional notation, e.g. graphic scores\n– African drumming",
        atpPage: 3,
      },
      {
        concept: "Week 6",
        text: "(Continuing from previous week)\n– Create a graphic score (sound picture) of a musical piece listened to or based on a story or poem, e.g. storm, rain, etc.\n– Performing music that uses non-conventional notation, e.g. graphic scores\n– African drumming",
        atpPage: 3,
      },
      {
        concept: "Week 7",
        text: "Create own vocal and instrumental music in group and solo context including some of the following:\n– Melodic repetition\n– Melodic question and answer\n– Rhythmic improvisation on an ostinato or riff by clapping or drumming\nVocal or melodic improvisation on an ostinato or riff",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-9",
        text: "Create own vocal and instrumental music in group and solo context including some of the following:\n– Melodic repetition\n– Melodic question and answer\n– Rhythmic improvisation on an ostinato or riff by clapping or drumming\nVocal or melodic improvisation on an ostinato or riff",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T3-02",
    term: 3,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "Formal practical assessment",
    atpPages: "3",
    objectives: [
      {
        concept: "Weeks 10-11",
        text: "Formal assessment task:\nPractical music performance\n25 marks assessed with a rubric:\nPractical performance by individual and/or groups\nGroup and solo performances of music created including all concepts covered during first term",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T4-01",
    term: 4,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Music literacy; Music listening; Performing and creating music",
    atpPages: "4",
    objectives: [
      {
        concept: "Week 1",
        text: "– Treble and bass clef\n– Letter names of notes on the treble and bass clef\n– Pitch: Sight singing melodic phrases from known and unknown songs using tonic sol-fa\n– Listening to a variety of recorded or live music and describing the meter (duple or triple or quadruple time, the tempo (fast/slow) and the dynamics (soft/loud) of the music",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "– Duration: Consolidation of content learned\n– Pitch: Sight singing melodic phrases from known and unknown songs using tonic sol-fa\n– Clapping or drumming rhythms that use crotchets, minims, quavers, dotted minims and semibreves\n– Listening to a variety of recorded or live music and describing the meaning or story, the lyrics and the texture of the music",
        atpPage: 4,
      },
      {
        concept: "Weeks 3-4",
        text: "– Clapping or drumming polyrhythmic phrases\n– Clapping or drumming short rhythmic phrases that use crotchets, minims, semibreves, quavers and semiquavers\n– Pitch: Sight singing melodic phrases from known and unknown songs using tonic sol-fa",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "– Creating a graphic score (sound picture) of a musical piece listened to or based on a story or poem, e.g. storm, rain\n– Performing music that uses non-conventional notation, e.g. graphic scores\n– African drumming",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "– Create own vocal and instrumental music in group and solo context including the following:\n– Rhythmic and melodic improvisation on an ostinato or riff\n– Sound pictures based on a story or poem using the voice or instruments\n– Writing own four-line song lyrics and melody based on a social issue",
        atpPage: 4,
      },
      {
        concept: "Week 7",
        text: "(Continuing from previous week)\n– Create own vocal and instrumental music in group and solo context including the following:\n– Rhythmic and melodic improvisation on an ostinato or riff\n– Sound pictures based on a story or poem using the voice or instruments\n– Writing own four-line song lyrics and melody based on a social issue",
        atpPage: 4,
      },
      {
        concept: "Week 8",
        text: "(Continuing from previous week)\n– Create own vocal and instrumental music in group and solo context including the following:\n– Rhythmic and melodic improvisation on an ostinato or riff\n– Sound pictures based on a story or poem using the voice or instruments\n– Writing own four-line song lyrics and melody based on a social issue",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CAMUSIC-G7-T4-02",
    term: 4,
    weeks: "9-10",
    hours: HOURS,
    kind: "assessment",
    title: "GUIDELINES FOR END-OF-YEAR EXAMINATION",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 9-10",
        text: "Content is made up of notes, reflections, activities in learners’ workbooks (Music Literacy) based on all the practical and theoretical work done during term 3 and 4.\nNB: Classroom discussion and critical reflection using music terminology, sharing ideas on individual and group performances.\nAppreciation for polished performance and skills acquired.\nRehearsal towards polished performance during past 8 weeks.\nPerformance skills, audience behaviour, theatre etiquette.\nFormal practical performance: individual and /or groups\n25 marks\nFormal written assessment focussing on music literacy covered during term 3 and 4.\n25 marks\nCognitive levels:\nLower order: 30%\nMiddle order: 40%\nHigher order: 30%\nEqual weighting between practical and written assessment\nRecommendation: Exam slot on timetable to assess practical and theory test",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Basic understanding of musical staves, treble clef and letter names of the lines and spaces in the treble clef. Basic understanding of note values: crotchets, minims and quavers and semibreve. Elementary use of non-melodic instruments or body percussion to consolidate rhythmic patterns in a practical fun way. Some understanding of tonic- sol-fa through songs.",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-4",
    atpPage: 1,
    text: "– CD player / laptop with selected songs\n– Workbook\n– Sheet with stave\n– Poster with stave and treble clef\n– Flashcards with crotchets, minims and quavers, semibreves, semiquavers",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 4-5",
    atpPage: 1,
    text: "– Workbook:\n– Poster /copy of short well-known songs.\n– CD player/ laptop with selected songs",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 6-9",
    atpPage: 1,
    text: "– Score sheets with repertoire of music\n– Compilation of various songs\n– Sound system /music equipment\n– DVD, CD, sheet music\n– Recorded music on USB\n– Non-melodic musical instruments, e.g. drum, rattle, maracas, sticks, tambourine",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 10-11",
    atpPage: 1,
    text: "Appropriate performance space: classroom, hall, stage, etc.;\nCD player, video camera/ cell phone camera (optional)\nMusic system",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Open, adequate classroom space, CD player, interactive whiteboard/ data projector & laptop; videos clips, appropriate electronic apps, i.e. EdPuzzle; PowToon; Canva; Book Creator, Muse Score and audio editor programmes, etc.\nSenior Phase Music Guide. WCED: https://bit.ly/2JBzAFj\nLesson Plans: https://bit.ly/37WLphE",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Continuous informal assessment through observation, classroom discussions, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher.",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 1",
    atpPage: 1,
    text: "Music Literacy quizzes to consolidate concepts learned during the first week (written sheet or music workbook)",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 2-4",
    atpPage: 1,
    text: "Workbook: Practical consolidation/ revision of treble clef & as crotchets, quavers, minims using rhythmic patterns and well-known songs.\nShort written test to consolidate concepts.",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 4-5",
    atpPage: 1,
    text: "Observation, listening to selected pieces of music\nDiscussion on Sol-fa notation",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 6-7",
    atpPage: 1,
    text: "Workbook: worksheet\nDiscussion of each song: history, mood, era, etc.",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 8-9",
    atpPage: 1,
    text: "Workbook: Groupwork creating graphic scores to perform own music\nSide coaching on group work creating graphic score",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 10-11",
    atpPage: 1,
    text: "Classroom discussion and reflection on performances",
  },
  {
    term: 1,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-9",
    atpPage: 1,
    text: "Supporting learners/groups, rendering assistance with their creation of their practical performance\nObservational support of practical music processes",
  },
  {
    term: 1,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 10-11",
    atpPage: 1,
    text: "Formal assessment task: Practical music performance\n25 marks assessed with a rubric:\nPractical performance by individual and / groups",
  },
  {
    term: 2,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-9",
    atpPage: 2,
    text: "Basic understanding of musical staves, treble clef and letter names of the lines and spaces in the treble clef\nBasic understanding of note values: crotchets, minims, quavers, semibreve and the value of dotted notes in relation to all the note values\nElementary use of non-melodic instruments or body percussion to consolidate rhythmic patterns in a practical fun way\nSome understanding of tonic- sol-fa through songs",
  },
  {
    term: 2,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 1-9",
    atpPage: 2,
    text: "Open, adequate classroom space, CD player, interactive whiteboard/ data projector & laptop, videos clips, appropriate electronic apps, i.e. EdPuzzle; PowToon; Canva; Book Creator, Muse Score and audio editor programmes etc.\nLesson plans: https://bit.ly/39BuXGc\nMusical instruments, textbooks/songbooks/file resource with or without CD with music and/or accompaniments.",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Weeks 1-9",
    atpPage: 2,
    text: "Continuous informal assessment through observation, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 1",
    atpPage: 2,
    text: "Workbook: New terminology explored with quizzes, pictures, diagrams, etc.",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 2",
    atpPage: 2,
    text: "Workbook: Mind map of elements of music",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 3",
    atpPage: 2,
    text: "Workbook: Mind map of elements of music",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 4",
    atpPage: 2,
    text: "Workbook: Reflection by means of journal on relationship in music",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 5",
    atpPage: 2,
    text: "Peer assessment on creating musical performances",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Weeks 6-7",
    atpPage: 2,
    text: "Peer assessment on creating musical performances",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 8",
    atpPage: 2,
    text: "Rehearsal, directing by teacher and peers towards polished music performance",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 9",
    atpPage: 2,
    text: "Rehearsal, directing by teacher and peers towards polished music performance",
  },
  {
    term: 2,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-9",
    atpPage: 2,
    text: "Supporting learners /groups, rendering assistance with their creation of their practical performance\nObservational support of practical music processes",
  },
  {
    term: 3,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-9",
    atpPage: 3,
    text: "Basic understanding of musical staves, treble clef and letter names of the lines and spaces in the treble clef.\nBasic understanding of note values: crotchets, minims, quavers, semibreve and the value of dotted notes in relation to all the note values.\nElementary use of non-melodic instruments or body percussion to consolidate rhythmic patterns in a practical fun way.\nSome understanding of tonic- sol-fa through songs.",
  },
  {
    term: 3,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 1-9",
    atpPage: 3,
    text: "Open, adequate classroom space, CD player, interactive whiteboard/ data projector & laptop; videos clips, appropriate electronic apps, i.e. EdPuzzle; PowToon; Canva; Book Creator, Muse Score & audio editor programmes etc.\nLesson plans: https://bit.ly/36nNNPa\nMusical instruments, textbooks/songbooks/file resource with or without CD with music and/or accompaniments",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 1-9",
    atpPage: 3,
    text: "Continuous informal assessment through observation, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 1",
    atpPage: 3,
    text: "Workbook: New terminology explored with quizzes, pictures, diagrams, etc.",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 2",
    atpPage: 3,
    text: "Workbook: Mind map of elements of music",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 3-4",
    atpPage: 3,
    text: "Workbook: Reflection by means of journal on relationship in music",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 5-6",
    atpPage: 3,
    text: "Peer assessment on creating musical performances",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 6-7",
    atpPage: 3,
    text: "Peer assessment on creating musical performances",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 8-9",
    atpPage: 3,
    text: "Rehearsal, directing by teacher and peers towards polished music performance",
  },
  {
    term: 3,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-9",
    atpPage: 3,
    text: "Supporting learners /groups rendering assistance with their creation of their practical performance. Observational support of practical music processes",
  },
  {
    term: 3,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 10-11",
    atpPage: 3,
    text: "Formal assessment task: Practical music performance",
  },
  {
    term: 4,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-8",
    atpPage: 4,
    text: "Basic understanding of musical staves, treble and bass clefs and letter names of the lines and spaces in the treble clef and bass clef\nBasic understanding of note values: crotchets, minims, quavers and semibreve as well as dotted notes in relation to all note values\nElementary use of non-melodic instruments or body percussion to consolidate rhythmic patterns in a practical fun way\nSome understanding of tonic- sol-fa through songs",
  },
  {
    term: 4,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-8",
    atpPage: 4,
    text: "Open, adequate classroom space, CD player, interactive whiteboard/ data projector & laptop; videos clips, appropriate electronic apps, i.e. EdPuzzle; PowToon; Canva; Book Creator, Muse Score and audio editor programmes etc. Lesson plans: https://bit.ly/3k7IRS2\nMusical instruments, textbooks/ songbooks/file resource with or without CD with music and/or accompaniments",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 1-8",
    atpPage: 4,
    text: "Continuous informal assessment through observation, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 1",
    atpPage: 4,
    text: "Workbook: New terminology explored with quizzes, pictures, diagrams, etc.",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 2",
    atpPage: 4,
    text: "Workbook: Mind map of elements of music",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Weeks 3-4",
    atpPage: 4,
    text: "Workbook: Reflection by means of journal on relationship in music",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 5",
    atpPage: 4,
    text: "Workbook: Reflection by means of journal on relationship in music",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 6",
    atpPage: 4,
    text: "Peer assessment on creating musical performances",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 7",
    atpPage: 4,
    text: "Peer assessment on creating musical performances",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT, REMEDIATION)",
    weeks: "Week 8",
    atpPage: 4,
    text: "Rehearsal, directing by teacher and peers towards polished music performance",
  },
  {
    term: 4,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-8",
    atpPage: 4,
    text: "Supporting learners/groups rendering assistance with their creation of their practical performance\nObservational support of practical music processes",
  },
  {
    term: 4,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 9-10",
    atpPage: 4,
    text: "Formal assessment task: Practical music performance\nFormal written question paper",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 Annual Teaching Plan for Creative Arts (Music) Grade 7 was on the DBE website in December 2026 (only Mathematics and Natural Sciences have 2026 plans), so the 2023/24 plan is used and clearly labelled. Is this what schools use in 2026?",
    where: "Whole plan",
  },
  {
    area: "How the plan was copied",
    issue:
      "The plan is a week grid. Each cell of the 'CAPS TOPIC(S)' row is a topic, titled as printed; neighbouring weeks with the same title are one topic (titles printed slightly differently in some weeks are one topic, titled as first printed, with the other wording in the topic note). Where one cell lists several CAPS topic names, they are joined with '; '. Each cell of the 'Core concepts, skills and values' row is one objective, word for word, with its week(s) as the concept (and the heading printed above it, if any). A cell printed the same in two weeks is stored once. Bullets are written '– ' and indented sub-bullets '◦ '. Is this split useful?",
    where: "Whole plan",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Assessment and revision weeks",
    issue:
      "Weeks whose CAPS topic is a formal assessment, test or examination are assessment rows and revision or consolidation weeks are revision rows: children do not see them. Their guidance is kept word for word.",
    where: "Whole plan",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Not imported",
    issue:
      "Pre-requisite knowledge, resources, informal assessment, SBA (formal assessment) rows, and any text printed across several weeks (arrows and banners) or under the table are kept word for word in the 'Weekly notes (not imported)' sheet only.",
    where: "Whole plan",
  },
  {
    area: "Four art forms",
    issue:
      "The DBE publishes one plan per art form (Dance, Drama, Music, Visual Arts), so they are loaded as four subjects, and for now a Grade 7 child sees all four. As we understand the CAPS, a school teaches two of the four art forms. Should the parent choose the child's two art forms (as with the language subjects), or should all four be shown? Please check with a teacher.",
    where: "Whole plan",
  },
];
