/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plans: Creative Arts (Dance): Grade 7
 * (Creative Arts (Dance)), from docs/sources/2023-24_ATP_Creative_Arts_Dance_Grade_7.pdf.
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
  documentName: "2023/24 Annual Teaching Plans: Creative Arts (Dance): Grade 7",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Creative_Arts_Dance_Grade_7.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx",
  subject: "Creative Arts (Dance)",
  subjectCode: "CADANCE",
  grade: 7,
};

const HOURS = "Not given per topic";

export const TOPICS: TopicRow[] = [
  {
    code: "CADANCE-G7-T1-01",
    term: 1,
    weeks: "1-3",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Theory and Literacy",
    atpPages: "1",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Dance Performance\nDance Theory and Literacy\nBaseline assessment using various activities:\n– Knowledge and understanding of safe environment and code of conduct\n– Understanding concepts of locomotor/non-locomotor exercises and examples of each\n– Describing good posture and alignment\n– Basic dance vocabulary\n– Dance elements of space, levels, shape and direction\n– Movement sentences, individually/groups\n– Movement games\n– Group discussions as reflection\n– Educational games\n– Worksheets",
        atpPage: 1,
      },
      {
        concept: "Week 3",
        text: "Dance Performance\nDance Conventions: Setting a safe environment, conventions for entering, leaving and greeting, code of conduct and dress code for a dance class\nIntroduction to principles of posture and alignment\n1. Warm up: Walks and runs, interspersed with freezes\n2. Introduction to floor work for core stability, strength and flexibility – flexing and stretching the feet\n3. Cooling down with focus on posture and alignment\nDance Theory and Literacy\nImportance of warm-up",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T1-02",
    term: 1,
    weeks: "4",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Improvisation and Composition; Dance Theory and Literacy",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 4",
        text: "Dance Performance\nDance Conventions: Continue with appropriate use of space, respect and trust\n1. Warm up: Continues with focus on principles of posture and alignment\n2. Floor work: Continues, adding rounding and lengthening of the spine with focus\n3. Cooling down safely\nDance Improvisation and Composition\nExploring elements of dance: Use of space, time and energy\nDance Theory and Literacy\n– Dance terminology\n– Importance of good posture and alignment",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T1-03",
    term: 1,
    weeks: "5",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Improvisation and Composition",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 5",
        text: "Dance Performance\n1. Warm up: Continues by exploring variations of shapes\n2. Joint mobility: Knee bends, rises in parallel\n3. Small jumps: Preparation for safe landing from movements of elevation/aerial movements (toe-ball-heel-bend), small jumps off two feet\n4. Cooling down with slow stretches\nDance Improvisation and Composition\nContinues, add exploring with relationships",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T1-04",
    term: 1,
    weeks: "6-7",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Improvisation and Composition; Dance Theory and Literacy",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 6",
        text: "Dance Performance\n1. Warm up: Continues by exploring various levels\n2. Joint mobility: Add outward rotation\n3. Small jumps: Add simple locomotor movements across the space\n4. Cooling down with safe, slow stretching\nDance Improvisation and Composition\nContinue exploring elements of dance – use of space: Shape, dimension, levels, direction and pathways\nDance Theory and Literacy\n– Dance terminology\n– Dance elements of space and time",
        atpPage: 1,
      },
      {
        concept: "Week 7",
        text: "Dance Performance\n1. Warm up: Continues by exploring various directions\n2. Floor work: Continues, with focus on posture and alignment\n3. Joint mobility: Add transfer of weight from side to side\n4. Small jumps: With simple locomotor combinations\n5. Cooling down with safe, slow stretching\nDance Improvisation and Composition\nContinue exploring elements of dance – focus on time: duration tempo, accents, phrasing using body percussion, stamps, claps\nDance Theory and Literacy\n– Dance terminology\n– Elements of dance as explored in Dance Improvisation and Composition",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T1-05",
    term: 1,
    weeks: "8-11",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Improvisation and Composition",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 8",
        text: "Dance Performance\nPreparation towards the FAT (Formal Assessment Task). Practise practical class work for the Formal Assessment Task.\n1. Warm up\n2. Floor work\n3. Joint mobility (with transfer of weight)\n4. Small jumps (with simple locomotor combinations)\n5. Cooling down\nDance Improvisation and Composition\nExploring the elements of time and space",
        atpPage: 1,
      },
      {
        concept: "Weeks 9-11",
        text: "Formal Practical Assessment Task (FAT)\nDance performance\nExplore practical class work:\n1. Warm up\n2. Floor work\n3. Joint mobility (with transfer of weight)\n4. Small jumps (with simple locomotor combinations)\n5. Cooling down\nDance Improvisation and Composition\nExploring the elements of time and space\n25 marks assessed with a rubric",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T2-01",
    term: 2,
    weeks: "1-2",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Theory and Literacy",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Dance Performance\nConsolidation of term 1 work\n1. Warm up: Focus on posture and alignment\n2. Floor work: Continue from previous term, focusing on core stability, flexibility and strength – flexing and stretching of feet\n3. Jumps: Continue from term 1, small jumps off two feet, focusing on safe landing\n4. Cooling down with safe, slow stretching\nDance Theory and Literacy\nDance terminology\nImportance of cooling down",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T2-02",
    term: 2,
    weeks: "3-11",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Improvisation and Composition; Dance Theory and Literacy",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 3-4",
        text: "Dance Performance\n1. Warm up: Use locomotor movements with freezes and incorporate use of direction, space and levels\n2. Floor work: Add inward and outward rotation from the hips and transference of weight – backwards and forwards\n3. Jumps: Add arm movements to develop mobility, coordination and control\n4. Cooling down continue with focus on breathing and using good posture and alignment\nDance Improvisation and Composition\nImprovise using element of force – flow of energy\nDance Theory and Literacy\nDance terminology\nElement of force and energy",
        atpPage: 2,
      },
      {
        concept: "Weeks 5-6",
        text: "Dance Performance\n1. Warm up: Gradually develop warm-up routine and focus on posture and alignment\n2. Floor work: Continues with strengthening and mobility exercises for feet, legs and hips\n3. Jumps: Add change of direction\n4. Turns: Introduce turning movements\n5. Cooling down with stretching, focusing on relaxation and breathing\nDance Improvisation and Composition\nImprovise using element of force – opposites (smooth and jerky movements)\nDance Theory and Literacy\nDance terminology\nImportance of spotting during turning movements",
        atpPage: 2,
      },
      {
        concept: "Weeks 7-8",
        text: "Dance Performance\n1. Warm up: Add arm movements to develop control and mobility\n2. Floor work: Continues with strengthening of abdominal and spinal muscles\n3. Turns: Introduce spotting during turning movements\n4. Short movement sequence using travelling/locomotor steps and small jumps\n5. Cooling down through relaxation and slow stretching while sitting\nDance Improvisation and Composition\nImprovisation with focus on relationships to the floor, other dancers and props\nDance Theory and Literacy\nDance terminology\nReflect on working with others",
        atpPage: 2,
      },
      {
        concept: "Weeks 9-10",
        text: "Dance Performance\nPreparation towards the FAT\n(Formal Assessment Task)\nPractise practical class work for the Formal Assessment Task\n1. Warm up\n2. Floor work\n3. Turns\n4. Jumps\n5. Short movement sequence\n6. Cooling down\nDance Improvisation and Composition\nExploring the elements of time, space and force (as covered in term 1 to 2)\nDance Theory and Literacy\nConsolidate and complete all work covered in term 1 to 2, in preparation of written assessment",
        atpPage: 2,
      },
      {
        concept: "Week 11",
        text: "Practical and written formal assessment\nPractical Formal Assessment\nDance Performance\nExplore practical class work:\n1. Warm up\n2. Floor work\n3. Turns\n4. Jumps\n5. Short movement sequence\n6. Cooling down\n25 marks assessed with a rubric Written Formal Assessment\n(Work from term 1 and 2)\nDance Performance\nDance Improvisation and Composition\nDance Theory and Literacy\n– Dance conventions\n– Terminology\n– Elements of Dance\n– Dance literacy\n– Self-reflection\nCognitive levels:\nLower order: 30%\nMiddle order: 40%\nHigher order: 30%\n25 marks assessed with a memorandum",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T3-01",
    term: 3,
    weeks: "1-4",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Theory and Literacy",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Dance Performance\nConsolidation of term 1 and 2 work\nDance Conventions should be established.\n1. Warm up: Reflect on term 2, focus on using locomotor movements to explore space, direction and levels\n2. Floor work: Focus on core stability, flexibility and articulation of the feet\n3. Turns: Revise turning movement while spotting\n4. Small jumps: Off two feet with focus on safe landing\n5. Combination of locomotor movements with coordinating arms\n6. Cooling down as in term 2, focus on breathing and stretching while sitting\nDance Theory and Literacy\nDance terminology\nDiscussion on how movements convey meaning",
        atpPage: 4,
      },
      {
        concept: "Weeks 3-4",
        text: "Dance Performance\nWarm up: Add knee bends and rises on two feet\n1. Floor work: Continue and increase the mobility of the ankles, knee and hip joint, as well as strengthening of the feet and legs\n2. Turns: Half turns while spotting, exploring the importance of eye focus and eye contact\n3. Small jumps: Off two feet landing safely on one foot\n4. Cooling down through breathing techniques for relaxation and stretches\nDance Theory and Literacy\nDance terminology – new words\nStudy two different dance styles, e.g. hip hop/ ballroom/ African/ ballet and discuss the differences and similarities",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T3-02",
    term: 3,
    weeks: "5-8",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Improvisation and Composition; Dance Theory and Literacy",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 5-6",
        text: "Dance Performance\n1. Warm up: Add arm coordination\n2. Floor work: Continues by adding strengthening exercises for the feet and legs\n3. Turns: Add full turns while spotting\n4. Small jumps: Jumping off one foot, landing on one foot\nLearning a short South African dance, e.g. gumboot, nama stap, amapiano, pantsula, etc.\n5. Cooling down with focus on breathing and leg stretches while lying down\nDance Improvisation and Composition\nLearners respond to different stimuli: Themes, ideas, stories, pictures, etc. using eye contact/focus\nDance Theory and Literacy\nDance terminology\nSelf-reflection on response to stimuli",
        atpPage: 4,
      },
      {
        concept: "Weeks 7-8",
        text: "Dance Performance\n1. Warm up: Add good use of posture and alignment\n2. Floor work: Strengthening of abdominal and spinal muscles\n3. Turns: Half and full turns while spotting, using eye contact and focus\n4. Jumps: With focus on safe landing\n5. Learning a short South African dance, e.g. gumboot dance, nama stap, amapiano, pantsula, etc.\n6. Cooling down with focus on breathing and relaxing while stretching\nDance Improvisation and Composition\nUse pictures – explore moods/ emotions\nLearners improvise in groups using stimuli: Themes, ideas, stories, pictures, etc. using eye contact/focus",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T3-03",
    term: 3,
    weeks: "9-11",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Improvisation and Composition",
    atpPages: "4",
    objectives: [
      {
        concept: "Week 9",
        text: "Dance Performance\nPreparation towards the FAT (Formal Assessment Task).\nDance Improvisation and Composition\nComposition of movement sequence based on stimulus",
        atpPage: 4,
      },
      {
        concept: "Weeks 10-11",
        text: "Formal Practical Assessment Task (FAT)\nDance Performance\nDance Improvisation and Composition\nComposition of movement sequence based on stimulus\n25 marks assessed with a rubric",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADANCE-G7-T4-01",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Dance Performance; Dance Improvisation and Composition; Dance Theory and Literacy",
    atpPages: "5",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Dance Performance\nConsolidation of work done in Term 1 to 3.\nRevise practical classwork as taught in term 1 to 3 by reflecting on the term 3 Formal Practical Assessment Task.\nDance Theory and Literacy\nRevision of dance theory and literacy from term 1 to 3.",
        atpPage: 5,
      },
      {
        concept: "Weeks 3-4",
        text: "Dance Performance\nMastery of the dance technique from the previous terms.\nMastery and performance of a short group/individual dance.\nDance Theory and Literacy\nReflect on the short dance performance in topic 1.",
        atpPage: 5,
      },
      {
        concept: "Weeks 5-6",
        text: "Dance Performance\nMastery of dance technique.\nDance Improvisation and Composition\nComposition in small groups (3 to 4 dancers/individuals) of a short dance sequence based on a South African picture, photograph or theme.\nDance Theory and Literacy\nReflection on own dance experiences.",
        atpPage: 5,
      },
      {
        concept: "Weeks 7-8",
        text: "Dance Performance\nMastery of dance technique in preparation of the Formal Practical Assessment. Mastery and performance of a short group/individual dance.\nDance Improvisation and Composition\nComposition in small groups (3 to 4 dancers/individual) of a short dance sequence based on a South African picture, photograph or theme.\nDance Theory and Literacy\nDance theory and dance terminology covered from term 1 to 3 in preparation of Formal Written Assessment.",
        atpPage: 5,
      },
      {
        concept: "Weeks 9-10",
        text: "Practical and Written Formal Assessment: Examination\nPractical Formal Assessment\nIndividual/Dance group performance – improvisation and composition: Mastery and performance of a short dance sequence based on a South African picture, photograph or theme\n25 marks assessed with a rubric\nWritten Formal Assessment\n(Work from term 3 and 4)\nDance Performance\nDance Improvisation and Composition\nDance Theory and Literacy\n– Dance conventions\n– Terminology\n– Elements of dance\n– Dance styles\n– Dance literacy\n– Self-reflection\nCognitive levels:\nLower order: 30%\nMiddle order: 40%\nHigher order: 30%\n25 marks assessed with a memorandum",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-8",
    atpPage: 1,
    text: "Basic and developing dance technique; understanding of concepts such as warm-up, locomotor and non-locomotor movement, basic understanding of dance elements such as time, force, space, shape, understanding and application towards correct posture and alignment",
  },
  {
    term: 1,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 9-11",
    atpPage: 1,
    text: "Preparation towards dance performance during past 8 weeks\nPerformance skills, audience behaviour and theatre etiquette",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-8",
    atpPage: 1,
    text: "Open and adequate classroom space, CD player, interactive whiteboard, data projector, laptop\nProps, pictures, photographs, stories, poems, anecdotes, one-liners, video clips, appropriate electronic apps, i.e. EdPuzzle, PowToons, Canva, Book Creator, etc. https://drive.google.com/open?id=11rxJEBmORUqZH7t4iGHjTr8QfYlQ1uOZ\nLesson plans: https://bit.ly/37WLphE",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 9-11",
    atpPage: 1,
    text: "Appropriate performance space: Classroom, hall, stage, etc. / CD player\nVideo camera / cell phone camera (optional)",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Continuous informal assessment through observation, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher.",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 1",
    atpPage: 1,
    text: "Workbook: Mind map on code of conduct in the dance class – discussion, negotiation and ideas for generating a class poster",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 2",
    atpPage: 1,
    text: "Workbook: Mind map/ worksheet/ diagram on elements of dance explored in previous phase",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 3",
    atpPage: 1,
    text: "Observation, side coaching and direction by teacher to introduce new principles and practical work\nWorkbook: Journal/ worksheet on the importance of warm-up",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 4",
    atpPage: 1,
    text: "Observation, side coaching and direction by teacher to introduce new principles and practical work.\nWorkbook: Reflection on new dance terminology and the importance of good posture and body alignment by means of journal/ worksheet/ mind maps, etc.",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 5",
    atpPage: 1,
    text: "Observation, side coaching and direction on safe landing, jumps, etc.",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 6",
    atpPage: 1,
    text: "Observation, side coaching and direction on safe landing, jumps, etc.\nWorkbook: Explore dance elements by means of a diagram/ worksheet/ mind map, etc.",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 7",
    atpPage: 1,
    text: "Teacher guidance towards dance performance\nPeer assessment on locomotor movement combinations and application of dance elements – worksheet for peer assessment",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 8",
    atpPage: 1,
    text: "Rehearsal, directing by teacher and peers towards polished dance performance. Workbook: Worksheet for reflection on dance performance",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 9-11",
    atpPage: 1,
    text: "Classroom discussion and critical reflection using dance terminology learnt during past weeks",
  },
  {
    term: 1,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Formal Assessment Task: Dance Performance",
  },
  {
    term: 2,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-10",
    atpPage: 2,
    text: "Basic and developing dance technique, understanding of concepts such as warm-up, locomotor and non-locomotor movement travelling, basic understanding of dance elements such as time, force, space, shape, understanding and application towards correct posture and alignment to strengthen control and mobility",
  },
  {
    term: 2,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Week 11",
    atpPage: 2,
    text: "Preparation towards dance performance during past 9 weeks\nPerformance skills, audience behaviour and theatre etiquette",
  },
  {
    term: 2,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-10",
    atpPage: 2,
    text: "Open and adequate classroom space, CD player, interactive whiteboard, data projector, laptop\nProps, pictures, photographs, stories, poems, anecdotes, one-liners, video clips, appropriate electronic apps, i.e. EdPuzzle, PowToons, Canva, Book Creator, etc. https://drive.google.com/open?id=11rxJEBmORUqZH7t4iGHjTr8QfYlQ1uOZ\nLesson plans: https://bit.ly/3qjM0m3",
  },
  {
    term: 2,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Week 11",
    atpPage: 2,
    text: "Appropriate performance space: classroom, hall, stage, etc. / CD player\nVideo camera / cell phone camera (optional)",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-11",
    atpPage: 3,
    text: "Continuous informal assessment through observation, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-2",
    atpPage: 3,
    text: "Observation, side coaching and direction by teacher – revision of term 1 principles and practical work.\nWorkbook: Journal/ worksheet on the importance of cooling down",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-2",
    atpPage: 3,
    text: "Practical and in workbook: Mind map/ worksheet/ diagram/ educational games on elements of dance explored in previous term",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 3-4",
    atpPage: 3,
    text: "Observation, side coaching and direction by teacher to continuously improve technique",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 3-4",
    atpPage: 3,
    text: "Workbook: Reflection by means of journal on elements of dance such as force and energy",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 5-6",
    atpPage: 3,
    text: "Observation, side coaching and direction on safe landing, jumps, turns, eye focus, etc.",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 5-6",
    atpPage: 3,
    text: "Workbook: Reflection on new dance terminology and elements of dance through worksheet/ diagram/ mind map/ puzzles/ journal, etc.",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 7-8",
    atpPage: 3,
    text: "Teacher guidance towards dance performance through observation, side coaching and direction on safe landing, jumps, turns, eye focus, etc.\nWorkbook: Reflection on working with others through journal.",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 9-10",
    atpPage: 3,
    text: "Rehearsal, side coaching, guidance by teacher and peers towards polished dance performance.\nPeer assessment on movement sequence – worksheet for peer assessment",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 11",
    atpPage: 3,
    text: "Classroom discussion and critical reflection using dance terminology learnt during past two terms",
  },
  {
    term: 2,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-11",
    atpPage: 3,
    text: "Formal Assessment Task: Dance Performance and Written Assessment",
  },
  {
    term: 3,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-8",
    atpPage: 4,
    text: "Basic and developing dance technique, understanding of concepts such as warm-up, locomotor and non-locomotor movement, basic understanding of different dance styles, understanding and learning of a short South African Dance",
  },
  {
    term: 3,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 9-11",
    atpPage: 4,
    text: "Preparation towards dance performance during past 9 weeks\nPerformance skills, audience behaviour and theatre etiquette",
  },
  {
    term: 3,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-8",
    atpPage: 4,
    text: "Open and adequate classroom space, CD player, interactive whiteboard, data projector, laptop\nProps, pictures, photographs, stories, poems, anecdotes, one-liners, video clips, appropriate electronic apps, i.e. EdPuzzle, PowToons, Canva, Book Creator, etc. https://drive.google.com/open?id=11rxJEBmORUqZH7t4iGHjTr8QfYlQ1uOZ\nLesson plans: https://bit.ly/36nNNPa",
  },
  {
    term: 3,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 9-11",
    atpPage: 4,
    text: "Appropriate performance space: Classroom, hall, stage, etc. / CD player Video camera / cell phone camera (optional)",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-11",
    atpPage: 4,
    text: "Continuous informal assessment through observation, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher.",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-2",
    atpPage: 4,
    text: "Workbook: Revise dance elements and techniques from term 1 and 2 through mind maps/ worksheets/ puzzles/ questionnaires/ educational games, etc.",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-2",
    atpPage: 4,
    text: "Observation, side coaching and direction by teacher to continuously improve technique\nClass/group discussions as reflection on how movements convey meaning",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 3-4",
    atpPage: 4,
    text: "Observation, side coaching and direction on safe landing, spotting, jumps, etc.\nWorkbook: Research on different dance styles by means of visual aids such as magazines/ newspapers/ digital resources etc.",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 3-4",
    atpPage: 4,
    text: "Observation, side coaching and direction by teacher to continuously improve technique\nWorkbook: Reflect and compare two dance styles (similarities and differences) by means of worksheet/ questionnaires/ journal, etc.",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 5-6",
    atpPage: 4,
    text: "Observation, side coaching and direction by teacher on learning South African dance steps and style\nWorkbook: Explore new dance terminology through mind maps/ worksheet/ questionnaire/ diagram, etc.",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 5-6",
    atpPage: 4,
    text: "Observation, side coaching and direction by teacher on learning South African dance steps and style\nWorkbook: Reflect by means of journal on personal response to stimuli in practical class",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 7-8",
    atpPage: 4,
    text: "Teacher guidance towards dance performance. Peer assessment on dance improvisation and composition – worksheet/ questionnaires for peer assessment",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 7-8",
    atpPage: 4,
    text: "Rehearsal, side coaching and guidance by teacher and peers towards polished dance performance\nWorkbook: Reflection by means of journal on dance improvisation and composition",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 9",
    atpPage: 4,
    text: "Rehearsal, side coaching, guidance by teacher and peers towards polished dance performance",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 10-11",
    atpPage: 4,
    text: "Classroom discussion and critical reflection using dance terminology learnt during past weeks",
  },
  {
    term: 3,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-11",
    atpPage: 4,
    text: "Formal Assessment Task: Dance Performance",
  },
  {
    term: 4,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-8",
    atpPage: 5,
    text: "Basic and developing Dance technique; understanding of concepts such as warm-up, locomotor and non-locomotor movement; basic understanding of Dance elements explored; understanding and mastery of correct posture and alignment; mastery of dance technique; reflection on own compositions/choreography.",
  },
  {
    term: 4,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-8",
    atpPage: 5,
    text: "Open and adequate classroom space, CD player, interactive whiteboard, data projector, laptop\nProps, pictures, photographs, stories, poems, anecdotes, one-liners, video clips, appropriate electronic apps, i.e. EdPuzzle, PowToons, Canva, Book Creator, etc. https://drive.google.com/open?id=11rxJEBmORUqZH7t4iGHjTr8QfYlQ1uOZ\nLesson plans: https://bit.ly/3k7IRS2",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-8",
    atpPage: 5,
    text: "Continuous informal assessment through observation, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-2",
    atpPage: 5,
    text: "Observation, side coaching and direction by teacher to continuously improve technique.\nWorkbook: Reflect on term 3’s final dance performance (movement sequence based on a stimulus) by means of journal/ worksheet",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-2",
    atpPage: 5,
    text: "Observation, side coaching and direction by teacher to continuously improve technique\nWorkbook: Revise dance terminology, techniques and skills from previous terms through mind maps/ worksheets/ diagrams/ questionnaires/ educational games, etc.",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 3-4",
    atpPage: 5,
    text: "Observation, side coaching and direction by teacher to continuously improve technique",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 3-4",
    atpPage: 5,
    text: "Workbook: Reflect on dance performance by means of journal or worksheet",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 5-6",
    atpPage: 5,
    text: "Observation, side coaching and direction by teacher to continuously improve technique\nWorkbook: Reflect on own dance experience through journal",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 5-6",
    atpPage: 5,
    text: "Observation, side coaching and guidance towards dance performance\nPeer reflection on dance sequence through worksheet/ questionnaire.",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 7-8",
    atpPage: 5,
    text: "Rehearsal; directing by teacher and peers towards polished dance performance\nWorkbook: Reflection by means of journal on final dance performance",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 7-8",
    atpPage: 5,
    text: "Classroom discussion and critical reflection using dance terminology learnt during the past year",
  },
  {
    term: 4,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-10",
    atpPage: 5,
    text: "Formal Assessment Task: Dance Performance and Written Assessment",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 Annual Teaching Plan for Creative Arts (Dance) Grade 7 was on the DBE website in December 2026 (only Mathematics and Natural Sciences have 2026 plans), so the 2023/24 plan is used and clearly labelled. Is this what schools use in 2026?",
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
