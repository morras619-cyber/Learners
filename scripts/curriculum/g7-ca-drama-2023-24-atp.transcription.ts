/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plans: Creative Arts (Drama): Grade 7
 * (Creative Arts (Drama)), from docs/sources/2023-24_ATP_Creative_Arts_Drama_Grade_7.pdf.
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
  documentName: "2023/24 Annual Teaching Plans: Creative Arts (Drama): Grade 7",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Creative_Arts_Drama_Grade_7.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx",
  subject: "Creative Arts (Drama)",
  subjectCode: "CADRAMA",
  grade: 7,
};

const HOURS = "Not given per topic";

export const TOPICS: TopicRow[] = [
  {
    code: "CADRAMA-G7-T1-01",
    term: 1,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "Dramatic skills development; Playmaking (improvised drama)",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 1",
        text: "Voice: Relaxation and breathing exercises\nPhysical: Release tension and mirror work activities\nCommence development of short improvisation (use themes relevant to learners)\nProvide and explore stimulus – pictures, photographs, stories, anecdotes or one-liners",
        atpPage: 1,
      },
      {
        concept: "Week 2",
        text: "Voice: Relaxation, breathing and resonance exercises\nPhysical: Use imagery to warm-up the body\nDevelop a storyline with beginning, middle and end\nFocus on who, what, where and when",
        atpPage: 1,
      },
      {
        concept: "Week 3",
        text: "Voice: Relaxation, breathing and resonance exercises\nPhysical: Use imagery to warm-up the body\nShape and develop scenes – using tableaux",
        atpPage: 1,
      },
      {
        concept: "Week 4",
        text: "Voice: Relaxation, breathing and articulation exercises, e.g. tongue twisters\nPhysical: Explore movement dynamics\nDevelop characters, space, theme and message of drama",
        atpPage: 1,
      },
      {
        concept: "Week 5",
        text: "Voice: Relaxation, breathing and articulation exercises\nPhysical: Explore movement dynamics\nExplore physical relationships in space, focus points, levels, and proximity of characters to each other\nConsider where the audience is seated",
        atpPage: 1,
      },
      {
        concept: "Week 6",
        text: "Voice: Relaxation, breathing and articulation exercises\nPhysical: Explore movement dynamics\nFocus of listening and concentration, action and reaction\nPractise the scene, refining it for performance (homework – rehearse own part and if possible, in group to prepare for formal practical assessment in week 8 to 11)",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T1-02",
    term: 1,
    weeks: "7-8",
    hours: HOURS,
    kind: "topic",
    title: "Careers",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 7",
        text: "Research Performing careers: actors/ dancers/ singers/ clowns/ stand-up comedians\nRehearse improvised drama for assessment",
        atpPage: 1,
      },
      {
        concept: "Week 8",
        text: "Present/submit (video/written/audio/elect ronic – website/PowerPoint) research careers of performing Careers: actors/ dancers/ singers/ clowns/ stand-up comedians\nRehearse improvised drama for assessment",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T1-03",
    term: 1,
    weeks: "9-11",
    hours: HOURS,
    kind: "assessment",
    title: "Formal practical assessment",
    atpPages: "1",
    objectives: [
      {
        concept: "Week 9",
        text: "Classroom improvised drama\nOR\nRecording/filming of improvised drama",
        atpPage: 1,
      },
      {
        concept: "Weeks 10-11",
        text: "Classroom improvised drama\nOR\nRecording/filming of improvised drama",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T2-01",
    term: 2,
    weeks: "1-8",
    hours: HOURS,
    kind: "topic",
    title: "Dramatic skills development; Interpretation & performance: Choral verse/ folktales",
    atpPages: "2",
    note: "Also printed as: 'Dramatic skills development; Interpretation & performance: Choral verse/folktales'.",
    objectives: [
      {
        concept: "Week 1",
        text: "Voice: Relaxation & posture, breathing exercises\nPhysical: Release tension, loosen and energise the body\nChoral verse:\nText analysis",
        atpPage: 2,
      },
      {
        concept: "Week 2",
        text: "Voice: Relaxation & breathing exercises\nPhysical: Release tension, loosen and energise the body\nChoral verse:\n– Speaking in unison, antiphon, using cumulative methods, solo lines, sharing lines, etc.\n– Listening and responding to cues.\nCareers:\nCreative team, including writer, director, producer, designer, composer, and lighting designer",
        atpPage: 2,
      },
      {
        concept: "Week 3",
        text: "Voice: Relaxation & breathing, resonance\nPhysical: Release tension, loosen and energise the body, focus and mirror work\nChoral verse:\n– Speaking in unison, antiphon, using cumulative methods, solo lines, sharing lines, etc.\n– Listening and responding to cues\n– Using voice (pitch, pace, volume, tone-colour, pause, emphasis) in harmony with others\n– Listening and responding to cues\nCareers:\nCreative team (continue from previous week)",
        atpPage: 2,
      },
      {
        concept: "Week 4",
        text: "Voice: Breathing, Resonance\nPhysical: release tension, loosen and energise body, focus, mirror work\nChoral verse:\n– Speaking in unison, antiphon, using cumulative methods, solo lines, sharing lines, etc.\n– Listening and responding to cues\n– Using voice (pitch, pace, volume, tone-colour, pause, emphasis) in harmony with others\n– Listening and responding to cues\nCareers:\nCreative team (continue from previous week)",
        atpPage: 2,
      },
      {
        concept: "Week 5",
        text: "Voice: Breathing, resonance, articulation\nPhysical: Use imagery to explore movement dynamics\nChoral verse:\nIn addition to techniques explored during previous weeks, add:\nGroup movement, working as one, using body percussion\nCareers:\nCreative team (continue from previous week)",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-8",
        text: "Voice: Articulation\nPhysical: Use imagery to warm up the body and explore movement dynamics\nChoral verse:\nRehearse all aspects explored in previous weeks towards polished performance",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-8",
        text: "Voice: Articulation\nPhysical: Use imagery to warm up, explore movement dynamics, lead and follow, movements in pairs, small groups and as a class\nChoral verse:\nRehearse all aspects explored in previous weeks towards polished performance",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T2-02",
    term: 2,
    weeks: "9-11",
    hours: HOURS,
    kind: "assessment",
    title: "Practical and written examination",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 9-11",
        text: "Practical Examination: Group Performance\n– Vocal and physical skills\n– Interpretation & performance of texts: Choral Verse/ folktales\n25 marks\nWritten Control Test: Drama terminology\n– Elements of drama as explored in all topics\n– Reflection and appreciation\n– Analysis and application using dramatic texts: Choral verse/ folktales\n– Careers\n25 marks\nEqual weighting between theory and practical examination\nRecommendation: Exam slot on timetable to assess practical examination\nCognitive levels:\nLower order: 30%\nMiddle order: 40%\nHigher order: 30%",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T3-01",
    term: 3,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "Dramatic skills development; Playmaking (improvised drama)",
    atpPages: "3",
    objectives: [
      {
        concept: "Week 1",
        text: "Voice: Relaxation, breathing, posture exercises\nPhysical: Physical loosening up and energising of the body\nImprovised drama\nCreate a drama using a cultural or social event as stimulus\nDrama elements in cultural and social events, compared to their use in theatre",
        atpPage: 3,
      },
      {
        concept: "Week 2",
        text: "Voice: Relaxation, breathing, resonance exercises (cont.)\nPhysical: Physical loosening up and energising of the body\nImprovised drama (cont.)\n– Actors\n– Audience\n– Space",
        atpPage: 3,
      },
      {
        concept: "Week 3",
        text: "Voice: Relaxation, breathing, resonance exercises (cont.)\nPhysical: Trust exercises in partners and small groups\nImprovised drama (cont.)\n– Time\n– Costumes",
        atpPage: 3,
      },
      {
        concept: "Week 4",
        text: "Voice: Relaxation, breathing, articulation exercises (cont.)\nPhysical: Mirror work (using slow, controlled mirroring of narrative mime sequences)\nImprovised drama (cont.)\n– Props\n– Special effects",
        atpPage: 3,
      },
      {
        concept: "Week 5",
        text: "Voice: Relaxation, breathing, articulation exercises (cont.)\nPhysical: Imagery to warm up the body and explore movement dynamics\nImprovised drama (cont.)\n– Music or accompaniment\n– Movement or choreography\n– Chants or use of call and response, dialogue",
        atpPage: 3,
      },
      {
        concept: "Week 6",
        text: "Voice: Relaxation, breathing, articulation exercises (cont.)\nPhysical: Lead and follow movements in pairs, small groups and as a class\nPractise the drama, refining it for performance, prepare for formal practical assessment in week 9- 11",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T3-02",
    term: 3,
    weeks: "7-8",
    hours: HOURS,
    kind: "topic",
    title: "Careers",
    atpPages: "3",
    objectives: [
      {
        concept: "Week 7",
        text: "Research careers of support team, including the stage manager, stagehands, make-up artists, costume mistress, props mistress, lighting and sound technicians and front-of-house staff\nPractise the drama to prepare for formal practical assessment in week 9 -11",
        atpPage: 3,
      },
      {
        concept: "Week 8",
        text: "Present/ submit (video/ written/ audio/ electronic – website/ PowerPoint) research careers of support team, including the stage manager, stagehands, make-up artists, costume mistress, props mistress, lighting and sound technicians and front-of-house staff.\nPractise the drama to prepare for formal practical assessment in weeks 9-11",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T3-03",
    term: 3,
    weeks: "9-11",
    hours: HOURS,
    kind: "assessment",
    title: "Formal Practical Assessment",
    atpPages: "3",
    objectives: [{ concept: "Weeks 9-11", text: "Classroom improvised drama", atpPage: 3 }],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T4-01",
    term: 4,
    weeks: "1-6",
    hours: HOURS,
    kind: "topic",
    title: "Dramatic skills development; Interpretation & performance: Folktales/choral verse",
    atpPages: "4",
    note: "Also printed as: 'Dramatic skills development; Interpretation & performance: Folktales/ choral verse'.",
    objectives: [
      {
        concept: "Week 1",
        text: "Voice: Relaxation & Posture, breathing exercises\nPhysical: Release tension, loosen and energise the body\nFolktales (individual or group performance):\nText analysis",
        atpPage: 4,
      },
      {
        concept: "Week 2",
        text: "Voice: Relaxation & breathing exercises\nPhysical: Release tension, loosen and energise the body\nFolktales (individual or group performance):\nStorytelling techniques, narrative and dialogue\nCareers\nRelated fields of Study, drama teacher, drama therapist, drama life coach, voice and speech therapist, movement therapist, radio and television presenters, master-of-ceremonies and agents",
        atpPage: 4,
      },
      {
        concept: "Week 3",
        text: "Voice: Relaxation & breathing, resonance\nPhysical: Release tension, loosen and energise the body, focus and mirror work\nFolktales (individual or group performance):\nVocal modulation and expression: Pitch, inflection, pace, pause, volume, emphasis, tone-colour\nCareers\nFields of Study: Continue from previous week",
        atpPage: 4,
      },
      {
        concept: "Week 4",
        text: "Voice: Breathing, resonance\nPhysical: Release tension, loosen and energise body, focus, mirror work\nFolktales (individual or group performance):\nIn addition to elements explored in previous weeks, add: Movement, body language, facial expression, eye contact\nVocal characterisation and physical characterisation\nCareers\nFields of Study: Continue from previous week",
        atpPage: 4,
      },
      {
        concept: "Week 5",
        text: "Voice: Breathing, resonance, articulation.\nPhysical: Use imagery to explore movement dynamics Folktales (individual or group performance):\nUse vocal sound effects as background sounds or as a soundtrack: Integrating song where appropriate",
        atpPage: 4,
      },
      {
        concept: "Week 6",
        text: "Voice: Articulation\nPhysical: Use imagery to warm up the body and explore movement dynamics.\nFolktales (individual or group performance):\nRehearse all aspects explored in previous weeks towards polished performance",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "CADRAMA-G7-T4-02",
    term: 4,
    weeks: "7-10",
    hours: HOURS,
    kind: "assessment",
    title: "Practical examination: Individual or group performance",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 7-10",
        text: "Vocal and physical skills\nInterpretation & performance of texts: Folktales/ choral verse\n25 marks\nWritten examination: Drama terminology\n– Elements of drama as explored in all topics\n– Reflection and appreciation\n– Analysis and application using dramatic texts: Folktales/ choral verse\n– Careers\n25 marks\nRecommendation: Exam slot on timetable to assess practical examination\nCognitive levels:\nLower order: 30%\nMiddle order: 40%\nHigher order: 30%",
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
    weeks: "Weeks 1-6",
    atpPage: 1,
    text: "Voice – basic skills and understanding of breathing, resonance, articulation and projection\nPhysical – basic skills in warming up the body, posture, physical characterisation and use of space\nBasic improvisation technique – Understanding and application of drama elements such as character, plot, time, space and audience",
  },
  {
    term: 1,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 7-8",
    atpPage: 1,
    text: "Basic research skills:\nAccess: (how to find information)\nEnquire, locate, identify, observe, research\nProcess: (the information)\nArrange, compare, evaluate, analyse, communicate Use: Accept, reject, apply, choose",
  },
  {
    term: 1,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 9-11",
    atpPage: 1,
    text: "Rehearsal towards polished performance during past 8 weeks\nPerformance skills, audience behaviour, theatre etiquette",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Open and adequate classroom space\nCD player, interactive whiteboard, data projector, television, laptop\nPictures, photographs, stories, poems, anecdotes, one-liners, video clips, HEI brochures, books, magazine articles, newspapers\nAppropriate digital apps i.e. EdPuzzle, PowToons, Canva, Book Creator, websites, video maker apps\nLesson plans: https://bit.ly/37WLphE",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Continuous informal assessment through observation, classroom discussions, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 1",
    atpPage: 1,
    text: "Explore stimulus for improvisation: Mind maps",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 2",
    atpPage: 1,
    text: "Workbook: Mind map of elements of drama and skeleton of plot of the play",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 3",
    atpPage: 1,
    text: "Observation, side coaching and direction of tableaux",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 4",
    atpPage: 1,
    text: "Workbook: Character analysis in template, journal or visual image of theme, poster of message of play",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 5",
    atpPage: 1,
    text: "Observation, side coaching, direction of physical relationships and use of space Reflection of progress",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 6",
    atpPage: 1,
    text: "Rehearsal: Side coaching, directing by teacher and peers towards polished performance",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 7",
    atpPage: 1,
    text: "Workbook: First draft of research.",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Week 8",
    atpPage: 1,
    text: "Dry run of research presentation",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT AND REMEDIATION)",
    weeks: "Weeks 9-11",
    atpPage: 1,
    text: "Classroom discussion and reflection",
  },
  {
    term: 1,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-8",
    atpPage: 1,
    text: "Formal assessment task: Practical assessment during week 9 to 11",
  },
  {
    term: 1,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 9-11",
    atpPage: 1,
    text: "Formal assessment task:\nDrama performance\n25 marks assessed with a rubric",
  },
  {
    term: 2,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-8",
    atpPage: 2,
    text: "Voice (basic skill and understanding of breathing, resonance, articulation and projection) and physical (basic skill in warming up the body, posture, physical characterisation, use of space) ; ability to read and interpret texts at a basic level, understanding and application of drama elements character, plot, time, space, audience",
  },
  {
    term: 2,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-8",
    atpPage: 2,
    text: "Open, adequate classroom space\nCD player, interactive whiteboard, data projector & laptop\nPictures, photographs, stories, poems, anecdotes, one-liners, videos clips\nAppropriate electronic apps, i.e. EdPuzzle; PowToons; Canva; Book Creator, etc.\nWebsites, HEI brochures, books, magazines articles, newspapers used as sources for careers in the arts, possible presentation by practising artists, video clips of drama related careers; appropriate applications for research and presentation\nLesson plans: https://bit.ly/3lEYT6E",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 1",
    atpPage: 2,
    text: "Workbook: Text analysis of Choral verse",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 2",
    atpPage: 2,
    text: "Observation, side coaching",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 3",
    atpPage: 2,
    text: "Observation, side coaching and direction.\nWorkbook: new terminology explored quizzes, worksheets on creative team (careers)",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 4",
    atpPage: 2,
    text: "Workbook: Creative team (careers)\nObservation, side coaching",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Week 5",
    atpPage: 2,
    text: "Workbook: Creative team (careers)\nObservation, side coaching",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Weeks 6-8",
    atpPage: 2,
    text: "Rehearsal, side coaching, directing by teacher and peers towards polished performance; self and peer assessment",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT; REMEDIATION)",
    weeks: "Weeks 6-8",
    atpPage: 2,
    text: "Rehearsal, side coaching, directing by teacher and peers towards polished performance\nReflection on own and other performance",
  },
  {
    term: 2,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-8",
    atpPage: 2,
    text: "Written and practical formal assessment during week 9-11",
  },
  {
    term: 3,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-6",
    atpPage: 3,
    text: "Voice (basic skill and understanding of breathing, resonance, articulation and projection) and physical (basic skill in warming up the body, posture, physical characterisation, use of space), basic improvisation technique, understanding and application of drama elements character, plot, time, space, audience",
  },
  {
    term: 3,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 7-8",
    atpPage: 3,
    text: "Basic skills:\nAccess: (how find information)\nEnquire, locate, identify, observe, research\nProcess: (the information)\nArrange, compare, evaluate, analyse, communicate\nUse: Accept, reject, apply, choose",
  },
  {
    term: 3,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-11",
    atpPage: 3,
    text: "Open, adequate classroom space, CD player, interactive whiteboard, data projector & laptop\nPictures, photographs, stories, poems, anecdotes, one-liners, videos clips\nAppropriate electronic apps, i.e. EdPuzzle; PowToons; Canva; Book Creator, etc.\nWebsites, HEI brochures, books, magazines articles, newspapers used as sources for careers in the arts, possible presentation by practising artists, video clips of drama related careers, appropriate applications for research and presentation\nLesson plans: https://bit.ly/36nNNPa",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Weeks 1-11",
    atpPage: 3,
    text: "Continuous informal assessment through observation, classroom discussions, learners’ continuous reflection in workbooks (journals, worksheets, puzzles, quizzes, class tests, etc.) assessed by self, peer or teacher",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 1",
    atpPage: 3,
    text: "Workbook: Mind map of elements of drama, skeleton of plot of the play",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 2",
    atpPage: 3,
    text: "Workbook: Mind map of elements of drama, skeleton of plot of the play",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 3",
    atpPage: 3,
    text: "Observation, side coaching and direction of application of time\nWorkbook: Costume design",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 4",
    atpPage: 3,
    text: "Workbook: Design and list props, special effects",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 5",
    atpPage: 3,
    text: "Observation, side coaching and direction of all aspects developed thus far",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 6",
    atpPage: 3,
    text: "Rehearsal, side coaching, directing by teacher and peers towards polished performance",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 7",
    atpPage: 3,
    text: "Workbook: Exploration of support team (careers)",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 8",
    atpPage: 3,
    text: "Workbook: Presentation of support team (careers)",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Weeks 9-11",
    atpPage: 3,
    text: "Classroom discussion and reflection",
  },
  {
    term: 3,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-8",
    atpPage: 3,
    text: "Formal practical assessment: Week 9-11",
  },
  {
    term: 3,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 9-11",
    atpPage: 3,
    text: "Formal assessment task: Drama performance\n25 marks assessed with a rubric",
  },
  {
    term: 4,
    kind: "Pre-requisite knowledge (printed: REQUISITE PRE- KNOWLEDGE)",
    weeks: "Weeks 1-6",
    atpPage: 4,
    text: "Voice (basic skill and understanding of breathing, resonance, articulation and projection) and physical (basic skill in warming up the body, posture, physical characterisation, use of space), ability to read and interpret texts at a basic level, understanding and application of drama elements character, plot, time, space, audience",
  },
  {
    term: 4,
    kind: "Resources (printed: RESOURCES (OTHER THAN TEXTBOOK) TO ENHANCE LEARNING)",
    weeks: "Weeks 1-6",
    atpPage: 4,
    text: "Open, adequate classroom space\nCD player, interactive whiteboard, data projector, laptop\nPictures, photographs, stories, poems, anecdotes, one-liners, videos clips\nAppropriate electronic apps, i.e. EdPuzzle; PowToons; Canva; Book Creator, etc.\nWebsites, HEI brochures, books, magazines articles, newspapers used as sources for careers in the arts, possible presentation by practising artists, video clips of drama related careers; appropriate applications for research and presentation\nLesson plans: https://bit.ly/3k7IRS2",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 1",
    atpPage: 4,
    text: "Workbook: Text analysis of Folktale",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Weeks 2-3",
    atpPage: 4,
    text: "Observation, side coaching and direction of tableaux\nWorkbook: new terminology explored quizzes, difference between narrative and dialogue, modulation explored Workbook: Fields of Study: Careers worksheet",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Week 4",
    atpPage: 4,
    text: "Observation, side coaching.\nFields of Study: Careers-research: first draft submitted\nWorkbook: worksheet on body language, facial expression, eye contact",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT REMEDIATION)",
    weeks: "Weeks 5-6",
    atpPage: 4,
    text: "Rehearsal, side coaching, directing by teacher and peers towards polished performance, self and peer assessment.\nCareers: Fields of Study: Research submitted",
  },
  {
    term: 4,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-6",
    atpPage: 4,
    text: "Formal practical and written examination: Week 7-0",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 Annual Teaching Plan for Creative Arts (Drama) Grade 7 was on the DBE website in December 2026 (only Mathematics and Natural Sciences have 2026 plans), so the 2023/24 plan is used and clearly labelled. Is this what schools use in 2026?",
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
