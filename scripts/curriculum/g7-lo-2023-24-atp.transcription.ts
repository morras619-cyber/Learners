/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plans: Life Orientation: Grade 7
 * (Life Orientation), from docs/sources/2023-24_ATP_Life_Orientation_Grade_7.pdf.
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
  documentName: "2023/24 Annual Teaching Plans: Life Orientation: Grade 7",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Life_Orientation_Grade_7.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx",
  subject: "Life Orientation",
  subjectCode: "LO",
  grade: 7,
};

const HOURS = "Not given per topic";

export const TOPICS: TopicRow[] = [
  {
    code: "LO-G7-T1-01",
    term: 1,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "Development of the self in society",
    atpPages: "1",
    objectives: [
      {
        concept: "Weeks 1-3",
        text: "Basic hygiene principles\nConcept: Self-image\n– Identify and reflect on positive personal qualities: Relationship with self, family and friends\n– Strategies to enhance self-image through positive actions: Respect for self\n– Personal interests, abilities and potential\n– Strategies to enhance others’ self-image through positive actions: Respect for others and respect for diversity",
        atpPage: 1,
      },
      {
        concept: "Weeks 4-6",
        text: "– Changes in boys and girls: Puberty and gender constructs\n– Physical and emotional changes\n– Understanding the changes and how these impact relationships\n– Respect for own and others’ body changes and emotions\n– Appreciation and acceptance of the self and others",
        atpPage: 1,
      },
      {
        concept: "Weeks 7-9",
        text: "– Peer pressure: Effects of peer pressure\n– How peer pressure may influence an individual:\n◦ Use of substances\n◦ Crime\n◦ Unhealthy sexual behaviour\n◦ Bullying\n◦ Rebellious behavior\n– Appropriate responses to pressure: Assertiveness and coping skills\n– Negotiation skills: Ability to disagree in constructive ways\n– Where to find help",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T1-02",
    term: 1,
    weeks: "10-11",
    hours: HOURS,
    kind: "topic",
    title: "World of work",
    atpPages: "1",
    objectives: [
      {
        concept: "Weeks 10-11",
        text: "– Importance of reading and studying: Reading for enjoyment and reading with understanding\n– Skills to develop memory: Ability to recall",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T1-03",
    term: 1,
    weeks: "1-11",
    hours: HOURS,
    kind: "topic",
    title: "Physical Education",
    atpPages: "1",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "– Participation in a fitness programme\n– Safety issues relating to fitness activities",
        atpPage: 1,
      },
      {
        concept: "Weeks 3-5",
        text: "– Participation in a fitness programme\n– Participation and movement performance in a fitness programme",
        atpPage: 1,
      },
      { concept: "Weeks 6-8", text: "Participation in a fitness programme", atpPage: 1 },
      {
        concept: "Weeks 9-11",
        text: "– Participation in a fitness programme\n– Participation and movement performance in a fitness programme",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T2-01",
    term: 2,
    weeks: "1-5",
    hours: HOURS,
    kind: "topic",
    title: "Constitutional rights and responsibilities",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Basic hygiene principles\n– Human rights as stipulated in the South African Constitution:\n◦ Application of human rights\n◦ Application of responsibilities in relation to human rights\n– Fair play in a variety of athletic and sport activities: Role of values, trust and respect for difference",
        atpPage: 2,
      },
      {
        concept: "Weeks 3-5",
        text: "– Dealing with abuse in different contexts: Between adults and children and between peers\n– Identify threatening and risky situations\n– Effects of abuse on personal and social health and relationships\n– Importance of communication to promote healthy and non-violent relationships\n– How to protect oneself from threatening and risky situations\n– Places of protection and safety for victims of abuse: Where to find help",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T2-02",
    term: 2,
    weeks: "6-9",
    hours: HOURS,
    kind: "topic",
    title: "World of work",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 6-9",
        text: "Career fields:\n– Qualities relating to each field: Interests and abilities\n– School subjects related to each career field\n– Work environment and activities in each career field\n– Opportunities within each career field\n– Challenges within each career field\n– Level of schooling: Requirements for each career field\n– Duration of study for each career field\n– Services and sources for career fields and study information",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T2-03",
    term: 2,
    weeks: "10-11",
    hours: HOURS,
    kind: "assessment",
    title: "Formal assessment",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 10-11",
        text: "– The form of assessment at the end of Term 2 will be a controlled test and Physical Education task (PET) based on Term 1 and Term 2’s work\n– Notes and guidelines for the controlled test are as follows:",
        atpPage: 2,
      },
      {
        concept: "Weeks 10-11 (Section A: 25 marks)",
        text: "All questions are compulsory\nA source or case study may be used to contextualise the questions\nThe questions should be a combination of three or more types of questions: List, what, why, multiple choice, matching columns and missing words\nQuestions will test understanding and factual knowledge\nResponses should be short and direct and range from one word to a phrase or a full sentence",
        atpPage: 2,
      },
      {
        concept: "Weeks 10-11 (Section B: 25 marks)",
        text: "All questions are compulsory\nQuestions may be short and open-ended, scenario-based, source-based or case study questions\nQuestions should be knowledge based, i.e. include information that learners have acquired from the Life Orientation class\nLearners should display, present and apply knowledge and skills gained. Learners will display an understanding of real-life issues affecting the youth and society at large and advise on possible solutions and demonstrate goal-setting and decision-making skills\nLearners should provide direct responses, full sentences in point form and extended writing in short paragraphs",
        atpPage: 2,
      },
      {
        concept: "Weeks 10-11 (Section C: 20 marks)",
        text: "Three 10-mark questions will be set, of which learners will be expected to answer TWO\nQuestions will predominantly focus on the application of knowledge and skills\nLearners will solve problems, make decisions and give advice. They will provide few direct responses and extended writing ranging from descriptive paragraphs to short essays that state or examine an issue\nEach question will focus on the specific information or the integration of content\nA short text/diagram/data/graph/ cartoon can be provided as stimulus",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T2-04",
    term: 2,
    weeks: "1-9",
    hours: HOURS,
    kind: "topic",
    title: "Physical Education",
    atpPages: "2",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "– Playing community or indigenous games that include the concept of invasion\n– Safety issues relating to participation in invasion games",
        atpPage: 2,
      },
      {
        concept: "Weeks 3-5",
        text: "– Playing community or indigenous games that include the concept of invasion\n– Participation and movement performance in community or indigenous games that include the concept of invasion",
        atpPage: 2,
      },
      {
        concept: "Weeks 6-9",
        text: "– Playing community or indigenous games that include the concept of invasion\n– Participation and movement performance in community or indigenous games that include the concept of invasion",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T3-01",
    term: 3,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "Health and social and environmental responsibility",
    atpPages: "3",
    objectives: [
      {
        concept: "Weeks 1-4",
        text: "Basic hygiene principles\nSubstance abuse:\n– Types/forms of substance abuse\n– -Symptoms of substance abuse\n– Personal factors that contribute to substance abuse: Intrapersonal and interpersonal\n– Protective factors that reduce the likelihood of substance abuse\n– Prevention measures: Early detection",
        atpPage: 3,
      },
      {
        concept: "Weeks 5-7",
        text: "Concept: Environmental health:\n– Local environmental health problems\n– Community and individual projects and strategies to prevent and deal with environmental health problems\n– Problem-solving skills: An action plan to address an environmental health problem and formulate environmentally sound choices and actions",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T3-02",
    term: 3,
    weeks: "8-11",
    hours: HOURS,
    kind: "topic",
    title: "World of work",
    atpPages: "3",
    objectives: [
      {
        concept: "Weeks 8-11",
        text: "– Simulation of career-related activities: Name of career, who is the employer\n– Dress code for the career\n– Tools or working equipment for the career\n– Activities related to work environment\n– Place or institution of employment\n– Personality characteristics\n– Requirements for this career: School subjects and level of schooling\n– Where to study and duration of study\n– Related careers\n– Value and importance of work in fulfilling personal needs and potential\nFORMAL ASSESSMENT\nProject\nPET",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T3-03",
    term: 3,
    weeks: "1-11",
    hours: HOURS,
    kind: "topic",
    title: "Physical Education",
    atpPages: "3",
    objectives: [
      {
        concept: "Weeks 1-4",
        text: "– Performing a sequence of physical activities including rotation, balance, elevation and rhythmic movements\n– Safety issues relating to movement activities",
        atpPage: 3,
      },
      {
        concept: "Weeks 5-7",
        text: "– Performing a sequence of physical activities including rotation, balance, elevation and rhythmic movements\n– Participation and movement performance of a sequence of physical activities including rotation, balance, elevation and rhythmic movements",
        atpPage: 3,
      },
      {
        concept: "Weeks 8-11",
        text: "– Performing a sequence of physical activities including rotation, balance, elevation and rhythmic movements\n– Participation and movement performance of a sequence of physical activities including rotation, balance, elevation and rhythmic movements",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T4-01",
    term: 4,
    weeks: "1-2",
    hours: HOURS,
    kind: "topic",
    title: "Development of the self in society",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "Basic hygiene principles\nConcepts: Personal diet and nutrition\n– Factors that influence choice of personal diet:\n◦ Ecological factors\n◦ Social factors\n◦ Economic factors\n◦ Cultural factors\n◦ Political factors\n– Ways to improve nutritional value of own personal diet: A plan for healthy eating habits",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T4-02",
    term: 4,
    weeks: "3-5",
    hours: HOURS,
    kind: "topic",
    title: "Health and social and environmental responsibility",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 3-5",
        text: "– Common diseases:\n◦ Tuberculosis\n◦ Diabetes\n◦ Epilepsy\n◦ Obesity\n◦ Anorexia\n◦ HIV and AIDS\n◦ COVID-19\n– Causes of diseases: Social, economic and environmental factors including use of alcohol and tobacco, poor eating habits and physical inactivity\n– Treatment options, care and support\n– Resources on health information and health services\n– Strategies for living with tuberculosis, diabetes, epilepsy, HIV and AIDS and COVID-19\n– Dealing with grief, trauma, loss and crises",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T4-03",
    term: 4,
    weeks: "6-7",
    hours: HOURS,
    kind: "topic",
    title: "Constitutional rights and responsibilities",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 6-7",
        text: "Role of oral traditions and scriptures in major religions in South Africa:\n– Judaism\n– Christianity\n– Islam\n– Hinduism\n– Buddhism\n– Baháʼí faith\n– African religion",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T4-04",
    term: 4,
    weeks: "8-10",
    hours: HOURS,
    kind: "assessment",
    title: "Formal assessment",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 8-10",
        text: "– The form of assessment at the end of Term 2 will be a controlled test and Physical Education task (PET) based on Term 1 and Term 2’s work\n– Notes and guidelines for the controlled test are as follows:",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-10 (Section A: 25 marks)",
        text: "All questions are compulsory\nA source or case study may be used to contextualise the questions\nThe questions should be a combination of three or more types of questions: List, what, why, multiple choice, matching columns and missing words\nQuestions will test understanding and factual knowledge\nResponses should be short and direct and range from one word to a phrase or a full sentence",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-10 (Section B: 25 marks)",
        text: "All questions are compulsory\nQuestions may be short and open-ended, scenario-based, source-based or case study questions\nQuestions should be knowledge based, i.e. include information that learners have acquired from the Life Orientation class\nLearners should display, present and apply knowledge and skills gained. Learners will display an understanding of real-life issues affecting the youth and society at large and advise on possible solutions and demonstrate goal-setting and decision-making skills\nLearners should provide direct responses, full sentences in point form and extended writing in short paragraphs",
        atpPage: 4,
      },
      {
        concept: "Weeks 8-10 (Section C: 20 marks)",
        text: "Three 10-mark questions will be set, of which learners will be expected to answer TWO\nQuestions will predominantly focus on the application of knowledge and skills\nLearners will solve problems, make decisions and give advice. They will provide few direct responses and extended writing ranging from descriptive paragraphs to short essays that state or examine an issue\nEach question will focus on the specific information or the integration of content\nA short text/diagram/data/graph/ cartoon can be provided as stimulus",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LO-G7-T4-05",
    term: 4,
    weeks: "1-7",
    hours: HOURS,
    kind: "topic",
    title: "Physical Education",
    atpPages: "4",
    objectives: [
      {
        concept: "Weeks 1-2",
        text: "– Participation in an outdoor recreational programme\n– Safety issues relating to outdoor recreational activities",
        atpPage: 4,
      },
      {
        concept: "Weeks 3-5",
        text: "– Participation in an outdoor recreational programme\n– Participation and movement performance in an outdoor recreational programme",
        atpPage: 4,
      },
      {
        concept: "Weeks 6-7",
        text: "– Participation in an outdoor recreational programme\n– Participation and movement performance in an outdoor recreational programme",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 1-2",
    atpPage: 1,
    text: "– YouTube videos\n– Magazines\n– Posters\n– Printable workbooks\n– Pictures\n– Library materials",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 3-5",
    atpPage: 1,
    text: "– YouTube videos\n– Magazines\n– Posters\n– Printable workbooks\n– Pictures\n– Library materials",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 6-8",
    atpPage: 1,
    text: "– YouTube videos\n– Magazines\n– Posters\n– Printable workbooks\n– Pictures\n– Library materials",
  },
  {
    term: 1,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 9-11",
    atpPage: 1,
    text: "– Magazines\n– Library materials",
  },
  {
    term: 1,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT)",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Classwork/homework/class discussions",
  },
  {
    term: 1,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-11",
    atpPage: 1,
    text: "Written task: 70 marks\nPhysical Education task (PET): 30 marks",
  },
  {
    term: 2,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 1-11",
    atpPage: 2,
    text: "– YouTube videos\n– Magazines\n– South African Constitution\n– Bill of Rights\n– Posters\n– Physical Education guidelines",
  },
  {
    term: 2,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT)",
    weeks: "Weeks 1-11",
    atpPage: 2,
    text: "Classwork/homework/class discussions",
  },
  {
    term: 2,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-11",
    atpPage: 2,
    text: "Controlled test: 70 marks (Terms 1 and 2 content)\nPhysical Education task (PET): 30 marks",
  },
  {
    term: 3,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 1-11",
    atpPage: 3,
    text: "– YouTube videos\n– Magazines\n– Physical Education guidelines",
  },
  {
    term: 3,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT)",
    weeks: "Weeks 1-11",
    atpPage: 3,
    text: "Classwork/homework/class discussions",
  },
  {
    term: 3,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-11",
    atpPage: 3,
    text: "Project: 70 marks\nPhysical Education task (PET): 30 marks",
  },
  {
    term: 4,
    kind: "Resources (printed: RESOURCES TO ENHANCE LEARNING)",
    weeks: "Weeks 1-10",
    atpPage: 4,
    text: "YouTube videos\nMagazines\nPosters\nPhysical Education guidelines",
  },
  {
    term: 4,
    kind: "Informal assessment (printed: INFORMAL ASSESSMENT)",
    weeks: "Weeks 1-10",
    atpPage: 4,
    text: "Classwork/homework/class discussions",
  },
  {
    term: 4,
    kind: "SBA (formal assessment) (printed: SBA (FORMAL ASSESSMENT))",
    weeks: "Weeks 1-10",
    atpPage: 4,
    text: "Examination: 70 marks (Terms 3 and 4 content)\nPhysical Education task (PET): 30 marks",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 Annual Teaching Plan for Life Orientation Grade 7 was on the DBE website in December 2026 (only Mathematics and Natural Sciences have 2026 plans), so the 2023/24 plan is used and clearly labelled. Is this what schools use in 2026?",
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
    area: "Physical Education",
    issue:
      "Each term's 'Physical Education' row (printed under the term's other topics) is its own topic per term, titled as printed ('Physical Education'). The Grades 4-6 Life Skills plans were loaded the same way.",
    where: "Terms 1-4",
    decision: "Our choice; please confirm.",
  },
  {
    area: "Possible slip in the plan",
    issue:
      "The Term 4 formal assessment cell says 'The form of assessment at the end of Term 2 will be a controlled test and Physical Education task (PET) based on Term 1 and Term 2’s work', the same words as in Term 2. It may have been copied from Term 2 by mistake (Term 4 normally ends with a final examination). Copied as printed; please check.",
    where: "Term 4, Weeks 8-10",
  },
  {
    area: "Basic hygiene principles",
    issue:
      "Every term's first cell starts with 'Basic hygiene principles' (apparently a COVID-19 addition, as in the Life Skills plans). Kept as printed.",
    where: "Terms 1-4",
  },
];
