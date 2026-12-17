/**
 * Word-for-word transcription of the Life Skills topics for Grade 2 from the Curriculum and
 * Assessment Policy Statement (CAPS), Life Skills, Grades R-3 (2011), docs/sources/CAPS_FP_Life_Skills_GrR-3_2011.pdf.
 *
 * The founder chose the CAPS document for Grades 1-3 (open question 30, option b): the only
 * Foundation Phase Life Skills plans on the DBE website are COVID-era revised plans from 2020.
 *
 * CAPS gives one page per term for each study area (pages are the PDF's page numbers; the
 * printed page numbers are 5 lower):
 * - Beginning Knowledge and Personal and Social Well-being: each "Topic: ... - N hours" is a
 *   topic, with its hours. Each bullet is one objective (sub-points "– " stay with it); the
 *   concept is the topic name. "Note:" lines go in the topic note.
 * - Creative Arts: "Performing Arts - 10 hours" and "Visual Arts - 10 hours" are topics; the bold
 *   sub-headings ("Creative games and skills", "Create in 2D", ...) are the objectives' concept.
 * - Physical Education: one topic per term (the page has no topic heading of its own); the bold
 *   sub-headings ("Locomotor", "Rhythm", ...) are the concept.
 * - "Consolidation of topics ..." is a revision row. The bullets that apply to the whole term,
 *   "Religious days and other special days - N hours" (a heading with no content listed) and the
 *   recommended resources are in WEEKLY_NOTES (spreadsheet only, not imported).
 * - CAPS gives no weeks, so Weeks says "Not given in CAPS".
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * The PDF's text layer drops the capital on some letters (it gives "topic: me" for the printed
 * "Topic: Me"). Capitals were restored from each letter's printed width, and checked by hand
 * against page images; see FLAGS. This file is only used to build the review spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "Curriculum and Assessment Policy Statement: Life Skills: Grades R-3",
  documentVersion: "CAPS 2011",
  documentYear: 2011,
  documentFile: "docs/sources/CAPS_FP_Life_Skills_GrR-3_2011.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/CurriculumAssessmentPolicyStatements(CAPS)/CAPSFoundation.aspx",
  subject: "Life Skills",
  subjectCode: "LS",
  grade: 2,
};

const WEEKS = "Not given in CAPS";

export const TOPICS: TopicRow[] = [
  {
    code: "LS-G2-T1-01",
    term: 1,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "What we need to live",
    atpPages: "47",
    note: "Beginning Knowledge and Personal and Social Well-being\nNote: There is no need to include the water cycle at this level.",
    objectives: [
      {
        concept: "What we need to live",
        text: "Different types of food - for growth, energy, health",
        atpPage: 47,
      },
      {
        concept: "What we need to live",
        text: "Water - why we need water, sources of water",
        atpPage: 47,
      },
      { concept: "What we need to live", text: "Air - clean air", atpPage: 47 },
      {
        concept: "What we need to live",
        text: "Sunlight - include protection from the sun",
        atpPage: 47,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T1-02",
    term: 1,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "Myself and others",
    atpPages: "47",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      { concept: "Myself and others", text: "Friends - qualities of a good friend", atpPage: 47 },
      {
        concept: "Myself and others",
        text: "People at school and at home - include sharing, helping, showing respectDealing positively with conflict - include self-esteem and bullying",
        atpPage: 47,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T1-03",
    term: 1,
    weeks: WEEKS,
    hours: "6 hours",
    kind: "topic",
    title: "Everyone is special",
    atpPages: "47",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      {
        concept: "Everyone is special",
        text: "People are similar and people are different",
        atpPage: 47,
      },
      {
        concept: "Everyone is special",
        text: "Things that help people - such as reading glasses, walking frames, guide dogs, hearing aids",
        atpPage: 47,
      },
      { concept: "Everyone is special", text: "Caring for people with disabilities", atpPage: 47 },
      { concept: "Everyone is special", text: "I can be a hero", atpPage: 47 },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T1-04",
    term: 1,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "Healthy living",
    atpPages: "47",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      {
        concept: "Healthy living",
        text: "Protecting food we eat - include protection from flies, keeping food cool",
        atpPage: 47,
      },
      { concept: "Healthy living", text: "Simple ways of purifying water", atpPage: 47 },
      {
        concept: "Healthy living",
        text: "Things that harm us - smoking, alcohol, drugs",
        atpPage: 47,
      },
      {
        concept: "Healthy living",
        text: "Good habits - such as regular exercise, limited television",
        atpPage: 47,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T1-05",
    term: 1,
    weeks: WEEKS,
    hours: "10 hours",
    kind: "topic",
    title: "Performing Arts",
    atpPages: "51",
    note: "Creative Arts",
    objectives: [
      {
        concept: "Creative games and skills",
        text: "Warming up the body: breathing exercises and use of different joints such as ankles; pointing and flexing and wrists circling, etc.",
        atpPage: 51,
      },
      {
        concept: "Creative games and skills",
        text: "Warming up the voice: using songs, singing vowels, rhymes and tongue twisters",
        atpPage: 51,
      },
      {
        concept: "Creative games and skills",
        text: "Singing songs using unison, rounds, and call and response",
        atpPage: 51,
      },
      {
        concept: "Creative games and skills",
        text: "Body percussion: keeping a steady beat and the use of different timbres (click, clap, stamp)",
        atpPage: 51,
      },
      {
        concept: "Creative games and skills",
        text: "Locomotor movements: walking, running, skipping, hopping in different directions on own and with a partner",
        atpPage: 51,
      },
      {
        concept: "Creative games and skills",
        text: "Non-locomotor movements: reaching, bending, rising on their own and with a partner",
        atpPage: 51,
      },
      {
        concept: "Creative games and skills",
        text: "Interactive story telling activities: listen and respond appropriately to partners, such as telling stories in pairs on ‘my favourite food’, accumulation stories, echo stories, etc.",
        atpPage: 51,
      },
      {
        concept: "Creative games and skills",
        text: "Cooling down and relaxation: lying down on back, breathing in and out, visualising colour as a stimulus",
        atpPage: 51,
      },
      {
        concept: "Improvise and interpret",
        text: "Creating short scenes based on appropriate topics, focusing on storyline",
        atpPage: 51,
      },
      {
        concept: "Improvise and interpret",
        text: "Creating appropriate characters: show differences between characters and character’s point of view in short scenes",
        atpPage: 51,
      },
      {
        concept: "Improvise and interpret",
        text: "Rhythm patterns using key words from selected topics such as people at work: ‘woodcutter’ chop-chop-chop, ‘butcher’ = slice-slice, and others",
        atpPage: 51,
      },
      {
        concept: "Improvise and interpret",
        text: "Using above examples to explore appropriate tempo and dynamics such as: ‘chop-chop-chop’ will be loud and fast, ‘slice-slice’ will be quiet and slow",
        atpPage: 51,
      },
      {
        concept: "Improvise and interpret",
        text: "Learn movements from a South African dance, such as gumboot dancing, and others",
        atpPage: 51,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T1-06",
    term: 1,
    weeks: WEEKS,
    hours: "10 hours",
    kind: "topic",
    title: "Visual Arts",
    atpPages: "51",
    note: "Creative Arts",
    objectives: [
      {
        concept: "Create in 2D",
        text: "Paint pictures of self with others in action (running, jumping, dancing, etc.) and discuss primary and secondary colours, cool and warm colours, shape and line",
        atpPage: 51,
      },
      {
        concept: "Create in 2D",
        text: "Create patterns using geometric shapes; discuss rhythm and repetition",
        atpPage: 51,
      },
      {
        concept: "Create in 3D (constructing)",
        text: "Use clay to make and decorate containers; discuss pattern, geometric shape, line, discuss surface texture and correct joining techniques",
        atpPage: 51,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T1-07",
    term: 1,
    weeks: WEEKS,
    hours: "20 hours",
    kind: "topic",
    title: "Physical Education",
    atpPages: "55",
    note: "Physical Education",
    objectives: [
      { concept: "Locomotor", text: "Play an indigenous game, e.g. Upuca", atpPage: 55 },
      { concept: "Locomotor", text: "Potato races", atpPage: 55 },
      {
        concept: "Locomotor",
        text: "Egg-and-spoon races - balance a small ball on a large spoon",
        atpPage: 55,
      },
      {
        concept: "Perceptual motor",
        text: "Throwing bean bags up in the air and catching them",
        atpPage: 55,
      },
      { concept: "Perceptual motor", text: "Throwing and hitting balls in pairs", atpPage: 55 },
      {
        concept: "Rhythm",
        text: "Jump over ropes that are placed parallel to one another - repeat and move ropes further apart",
        atpPage: 55,
      },
      { concept: "Rhythm", text: "Rope skipping", atpPage: 55 },
      { concept: "Co-ordination", text: "Throwing bean bags to a partner", atpPage: 55 },
      {
        concept: "Co-ordination",
        text: "Passing ball under legs with learners standing one behind the other",
        atpPage: 55,
      },
      {
        concept: "Balance",
        text: "Work in pairs, face one another with legs stretched out and feet touching, holding hands, pull and push forwards and backwards, soles of feet together",
        atpPage: 55,
      },
      {
        concept: "Balance",
        text: "Repeat standing up, using hands to push against one another with feet flat on the ground",
        atpPage: 55,
      },
      {
        concept: "Balance",
        text: "Balancing a bean bag on different parts of the body while walking on a straight line",
        atpPage: 55,
      },
      { concept: "Balance", text: "Control, co-ordination and balance exercises", atpPage: 55 },
      {
        concept: "Spatial orientation",
        text: "Stretch and curl - make body as tall and as small as possible, as long and as short as possible",
        atpPage: 55,
      },
      {
        concept: "Laterality",
        text: "Introduce activities using the non-dominant body part, arms and legs",
        atpPage: 55,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T2-01",
    term: 2,
    weeks: WEEKS,
    hours: "6 hours",
    kind: "topic",
    title: "Seasons",
    atpPages: "48",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      { concept: "Seasons", text: "The four seasons", atpPage: 48 },
      {
        concept: "Seasons",
        text: "How seasons affect us - clothes, food, activities",
        atpPage: 48,
      },
      {
        concept: "Seasons",
        text: "How seasons affect growing things - sowing, growing and harvesting",
        atpPage: 48,
      },
      {
        concept: "Seasons",
        text: "How seasons affect animals - include farming e.g. sheep shearing, animal dipping; birds e.g. migration and nesting",
        atpPage: 48,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T2-02",
    term: 2,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "Animals",
    atpPages: "48",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      {
        concept: "Animals",
        text: "Farm animals\n– Types\n– Uses - such as food and clothing",
        atpPage: 48,
      },
      { concept: "Animals", text: "Wild animals\n– Types\n– Camouflage", atpPage: 48 },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T2-03",
    term: 2,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "Animals and creatures that live in water",
    atpPages: "48",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      {
        concept: "Animals and creatures that live in water",
        text: "Fresh water\n– River - e.g. fish, crocodile\n– Ponds and dams - e.g. frog, dragonfly",
        atpPage: 48,
      },
      {
        concept: "Animals and creatures that live in water",
        text: "Salt water\n– Sea - e.g. shark, crayfish\n– Rock pools - e.g. starfish, crab",
        atpPage: 48,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T2-04",
    term: 2,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "Animal homes",
    atpPages: "48",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      {
        concept: "Animal homes",
        text: "Animals and creatures that make their homes - such as birds, some bees, ants",
        atpPage: 48,
      },
      {
        concept: "Animal homes",
        text: "Animals and creatures that find a home - such as baboons, snakes, squirrels",
        atpPage: 48,
      },
      {
        concept: "Animal homes",
        text: "Animals and creatures that carry their homes - such as snails, tortoises",
        atpPage: 48,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T2-05",
    term: 2,
    weeks: WEEKS,
    hours: "10 hours",
    kind: "topic",
    title: "Performing Arts",
    atpPages: "52",
    note: "Creative Arts",
    objectives: [
      {
        concept: "Creative games and skills",
        text: "Warming up the voice: developing articulation (lips, tongue, jaw) through imaginative play",
        atpPage: 52,
      },
      {
        concept: "Creative games and skills",
        text: "Warming up the body: contrasting movements using verbal and sound signals such as ‘Freeze!’, ‘Go!’, ‘Up!’",
        atpPage: 52,
      },
      {
        concept: "Creative games and skills",
        text: "Rhythm games focusing on listening skills and recalling contrasting rhythm patterns",
        atpPage: 52,
      },
      {
        concept: "Creative games and skills",
        text: "Playing percussion instruments/body percussion in time to music and/or class singing",
        atpPage: 52,
      },
      {
        concept: "Creative games and skills",
        text: "Locomotor movements: marching, leaping, jumping, galloping, turning on their own and with a partner",
        atpPage: 52,
      },
      {
        concept: "Creative games and skills",
        text: "Non-locomotor movements: rolling, swinging, stretching alone and with a partner",
        atpPage: 52,
      },
      {
        concept: "Creative games and skills",
        text: "Cooling down the body and relaxation: express moods and ideas through movement such as floating on a cloud, feeling sleepy, etc.",
        atpPage: 52,
      },
      {
        concept: "Improvise and interpret",
        text: "Performing rhythm patterns combined with locomotor movements such as clapping the rhythm of pony gallops, marching, skipping, etc.",
        atpPage: 52,
      },
      {
        concept: "Improvise and interpret",
        text: "Performing songs focusing on dynamics such as: loud and soft, slow and fast",
        atpPage: 52,
      },
      {
        concept: "Improvise and interpret",
        text: "Role play related to selected topics or stories told by the teacher, working with a partner in role and switching roles",
        atpPage: 52,
      },
      {
        concept: "Improvise and interpret",
        text: "Using drama techniques to explore characters’ thoughts and feelings, e.g. the drama is frozen and each character in turn is tapped on the shoulder, and asked to reveal what s/he is feeling at that moment, etc.",
        atpPage: 52,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T2-06",
    term: 2,
    weeks: WEEKS,
    hours: "10 hours",
    kind: "topic",
    title: "Visual Arts",
    atpPages: "52",
    note: "Creative Arts",
    objectives: [
      {
        concept: "Create in 2D",
        text: "Draw or paint pictures related to topics of the term; focus informally on line, tone, texture, colour",
        atpPage: 52,
      },
      {
        concept: "Create in 2D",
        text: "Use recyclable objects and thick paint to create a printed surface; talk about geometric and organic shapes",
        atpPage: 52,
      },
      {
        concept: "Create in 3D (constructing)",
        text: "Construct a mask using recyclable materials; discuss shape, texture, develop craft skills",
        atpPage: 52,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T2-07",
    term: 2,
    weeks: WEEKS,
    hours: "20 hours",
    kind: "topic",
    title: "Physical Education",
    atpPages: "56",
    note: "Physical Education",
    objectives: [
      {
        concept: "Locomotor",
        text: "Simulation activities such as “follow-the-leader”",
        atpPage: 56,
      },
      { concept: "Locomotor", text: "Relay running with or without equipment", atpPage: 56 },
      {
        concept: "Locomotor",
        text: "Relay running; dribble a ball; zigzag through skittles or markers",
        atpPage: 56,
      },
      {
        concept: "Locomotor",
        text: "Reaction drills, such as knee boxing; grab the ball before your partner does, etc.",
        atpPage: 56,
      },
      {
        concept: "Perceptual motor",
        text: "Ball skills - bouncing balls while marching on the spot",
        atpPage: 56,
      },
      {
        concept: "Perceptual motor",
        text: "Ball skills - bouncing balls against the wall",
        atpPage: 56,
      },
      {
        concept: "Perceptual motor",
        text: "Ball skills - bouncing balls around obstacles",
        atpPage: 56,
      },
      {
        concept: "Rhythm",
        text: "Skipping with and without skipping ropes; skipping on the spot and across a distance",
        atpPage: 56,
      },
      {
        concept: "Rhythm",
        text: "Keep the beat of music or drumming, move various parts of the body - head … arms… hips… legs and feet",
        atpPage: 56,
      },
      {
        concept: "Co-ordination",
        text: "Work with a partner - one rolls ball to other who kicks it back before it stops rolling",
        atpPage: 56,
      },
      {
        concept: "Co-ordination",
        text: "Throw a large ball at a target e.g. goal post or netball ring",
        atpPage: 56,
      },
      {
        concept: "Co-ordination",
        text: "Simulation activities, i.e. picking apples, digging in the garden, sawing a plank, etc.",
        atpPage: 56,
      },
      { concept: "Balance", text: "In pairs duck fighting or cock fighting", atpPage: 56 },
      { concept: "Balance", text: "Play simple games such as S.T.O.P", atpPage: 56 },
      { concept: "Balance", text: "Hop-scotch", atpPage: 56 },
      {
        concept: "Spatial orientation",
        text: "Circle formation playing “cat and mouse”",
        atpPage: 56,
      },
      { concept: "Spatial orientation", text: "Obstacle course", atpPage: 56 },
      {
        concept: "Laterality",
        text: "In pairs catch a ball with the non-dominant hand",
        atpPage: 56,
      },
      { concept: "Laterality", text: "In pairs kick a ball with non-dominant foot", atpPage: 56 },
      {
        concept: "Sports and games",
        text: "Games involving pulling, running, jumping and hoops, e.g. ‘tug-of-war’",
        atpPage: 56,
      },
      {
        concept: "Sports and games",
        text: "Play games such as “Wolf, wolf what’s the time?”",
        atpPage: 56,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T3-01",
    term: 3,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "Soil",
    atpPages: "49",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      { concept: "Soil", text: "Different soils - colours and textures", atpPage: 49 },
      {
        concept: "Soil",
        text: "Creatures that live in the soil - such as earthworms, moles",
        atpPage: 49,
      },
      {
        concept: "Soil",
        text: "Soil for the growth of plants; the value of growing vegetables",
        atpPage: 49,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T3-02",
    term: 3,
    weeks: WEEKS,
    hours: "6 hours",
    kind: "topic",
    title: "Transport",
    atpPages: "49",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      { concept: "Transport", text: "What transport is", atpPage: 49 },
      { concept: "Transport", text: "Road transport", atpPage: 49 },
      { concept: "Transport", text: "Rail transport", atpPage: 49 },
      { concept: "Transport", text: "Air transport", atpPage: 49 },
      { concept: "Transport", text: "Water transport", atpPage: 49 },
      { concept: "Transport", text: "Uses of different kinds of transport", atpPage: 49 },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T3-03",
    term: 3,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "Road safety",
    atpPages: "49",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      {
        concept: "Road safety",
        text: "Road safety rules\n– Pedestrians\n– Cyclists\n– Passengers",
        atpPage: 49,
      },
      { concept: "Road safety", text: "Road signs for pedestrians and cyclists", atpPage: 49 },
      { concept: "Road safety", text: "Scholar patrol", atpPage: 49 },
      { concept: "Road safety", text: "How traffic officers help us", atpPage: 49 },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T3-04",
    term: 3,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "People who help us",
    atpPages: "49",
    note: "Beginning Knowledge and Personal and Social Well-being\nNote: Invite someone who works in the community to visit the school",
    objectives: [
      {
        concept: "People who help us",
        text: "People who help us in our community - such as clinic nurse, after-care teacher, librarian",
        atpPage: 49,
      },
      { concept: "People who help us", text: "How different people help me", atpPage: 49 },
      {
        concept: "People who help us",
        text: "How I ask for information and assistance\n– Good manners",
        atpPage: 49,
      },
      {
        concept: "People who help us",
        text: "How I ask for help in an emergency\n– Who to contact\n– What information to give",
        atpPage: 49,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T3-05",
    term: 3,
    weeks: WEEKS,
    hours: "10 hours",
    kind: "topic",
    title: "Performing Arts",
    atpPages: "53",
    note: "Creative Arts",
    objectives: [
      {
        concept: "Creative games and skills",
        text: "Warming up the body: curling and stretching the spine sitting on the floor, curling into a tight ball, unfolding lengthening the spine, etc.",
        atpPage: 53,
      },
      {
        concept: "Creative games and skills",
        text: "Landing softly through the feet (toe-ball-heel, bending knees) while hopping, skipping, jumping and leaping, etc.",
        atpPage: 53,
      },
      {
        concept: "Creative games and skills",
        text: "Locomotor movements: sliding the feet on the floor and running with a leap on their own and with a partner",
        atpPage: 53,
      },
      {
        concept: "Creative games and skills",
        text: "Non-locomotor movements: turning, falling, stamping, kicking on their own and with a partner",
        atpPage: 53,
      },
      {
        concept: "Creative games and skills",
        text: "Polyrhythms using body percussion and/or percussion instruments",
        atpPage: 53,
      },
      {
        concept: "Creative games and skills",
        text: "Listening to music and identifying moods such as ‘sad’, ‘happy’, ‘calm’ and ‘excited’",
        atpPage: 53,
      },
      {
        concept: "Creative games and skills",
        text: "Simple mime; imitating everyday activities focusing on weight and shape, such as picking up a ‘heavy rock’ or a ‘light feather’, etc.",
        atpPage: 53,
      },
      {
        concept: "Creative games and skills",
        text: "Games focusing on numeracy and literacy such as number songs and rhymes, participatory stories, making letter shapes through movement, writing names with toes, verbal dynamics (pull, twist, stretch, bend, spin)",
        atpPage: 53,
      },
      {
        concept: "Creative games and skills",
        text: "Cooling down the body and relaxation: lying on the back tightening/contracting all the muscles, making tight fists, clenching shoulders and then releasing all the muscles making body heavy on the floor, etc.",
        atpPage: 53,
      },
      {
        concept: "Improvise and interpret",
        text: "Creating a simple puppet using waste material: sock puppets, finger puppets, shadow puppets",
        atpPage: 53,
      },
      {
        concept: "Improvise and interpret",
        text: "Own puppet performance based on appropriate vocal characterisation and manipulation of own puppet",
        atpPage: 53,
      },
      {
        concept: "Improvise and interpret",
        text: "Create sounds and rhythms specific to the mood or character of the puppet by using voice, instruments or found objects",
        atpPage: 53,
      },
      {
        concept: "Improvise and interpret",
        text: "Exploring the movement characteristics of the puppet such as: ‘the hungry lion crawling and creeping about to catch the mouse’, etc.",
        atpPage: 53,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T3-06",
    term: 3,
    weeks: WEEKS,
    hours: "10 hours",
    kind: "topic",
    title: "Visual Arts",
    atpPages: "53",
    note: "Creative Arts",
    objectives: [
      {
        concept: "Create in 2D",
        text: "Make paintings or drawings of birds, fish, insects, reptiles, etc. use oil pastels in warm colours and wash over in inks of cool colours; discuss colour, shape, texture, pattern and emphasis; look at and discuss famous artworks of natural world",
        atpPage: 53,
      },
      {
        concept: "Create in 2D",
        text: "Make paintings of fantasy plants and flowers; discuss primary and secondary colours, emphasis, and concepts like behind, in front of, underneath, etc.",
        atpPage: 53,
      },
      {
        concept: "Create in 3D (constructing)",
        text: "Use recyclable materials and papier maché to make useful objects: egg cups, containers, plant holders, etc. decorate using pattern; discuss geometric shapes and cool and warm colours, develop craft skills",
        atpPage: 53,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T3-07",
    term: 3,
    weeks: WEEKS,
    hours: "20 hours",
    kind: "topic",
    title: "Physical Education",
    atpPages: "57",
    note: "Physical Education",
    objectives: [
      {
        concept: "Locomotor",
        text: "Obstacle course with bean bag on hand/shoulder/foot/head",
        atpPage: 57,
      },
      {
        concept: "Locomotor",
        text: "Reaction time drills, i.e. at the teacher’s command… run…hit the deck… hop… stop… etc.",
        atpPage: 57,
      },
      {
        concept: "Perceptual motor",
        text: "Free play and time to experiment with different ways of using a bean bag",
        atpPage: 57,
      },
      {
        concept: "Perceptual motor",
        text: "Perception games following a pattern - placing items in the correct order, i.e. running and place markers on predetermined places, using the correct order",
        atpPage: 57,
      },
      { concept: "Perceptual motor", text: "Catching and throwing a tennis ball", atpPage: 57 },
      { concept: "Rhythm", text: "Layout swing on a jungle gym using over-grasp", atpPage: 57 },
      {
        concept: "Rhythm",
        text: "Using over-grasp, swing on a horizontal bar of a jungle gym",
        atpPage: 57,
      },
      {
        concept: "Co-ordination",
        text: "Circle formation running clock wise and anti-clock wise",
        atpPage: 57,
      },
      {
        concept: "Co-ordination",
        text: "Using over-grasp, arm travelling on jungle gym",
        atpPage: 57,
      },
      { concept: "Balance", text: "Balancing on one leg", atpPage: 57 },
      {
        concept: "Balance",
        text: "Balancing moves along ropes, planks, balancing beams (balance on one leg; arms horizontal)",
        atpPage: 57,
      },
      { concept: "Balance", text: "“Horse and cart”", atpPage: 57 },
      { concept: "Balance", text: "Hula hoop swings with arm, hips and neck", atpPage: 57 },
      {
        concept: "Spatial orientation",
        text: "Introduce forward and backward rolls - explain safety",
        atpPage: 57,
      },
      {
        concept: "Spatial orientation",
        text: "“Wolf and Sheep” using the optimal play area",
        atpPage: 57,
      },
      {
        concept: "Spatial orientation",
        text: "Crawl through a “tunnel”, i.e. underneath a chair, through motor tyres or make-shift tunnels",
        atpPage: 57,
      },
      {
        concept: "Laterality",
        text: "In circle formation throw a ball clock wise… anti-clock wise",
        atpPage: 57,
      },
      {
        concept: "Laterality",
        text: "Lateral trunk movements such as throw a ball sideways L/R like in rugby",
        atpPage: 57,
      },
      {
        concept: "Sports and games",
        text: "Divide learners into teams and compete in relay races - explain rules and how this works",
        atpPage: 57,
      },
      {
        concept: "Sports and games",
        text: "Traditional games of the learner’s own choosing",
        atpPage: 57,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T4-01",
    term: 4,
    weeks: WEEKS,
    hours: "4 hours",
    kind: "topic",
    title: "Our country",
    atpPages: "50",
    note: "Beginning Knowledge and Personal and Social Well-being\nNotes:Anthem can be learnt throughout the term.Include learners from other countries by including their flags where possible.",
    objectives: [
      {
        concept: "Our country",
        text: "A map of South Africa\n– Name and location of own province\n– Where we live",
        atpPage: 50,
      },
      {
        concept: "Our country",
        text: "South African flag - include recognising the flag and places where we can see it flying",
        atpPage: 50,
      },
      { concept: "Our country", text: "South African anthem - listening and singing", atpPage: 50 },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T4-02",
    term: 4,
    weeks: WEEKS,
    hours: "6 hours",
    kind: "topic",
    title: "Ways we communicate",
    atpPages: "50",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      {
        concept: "Ways we communicate",
        text: "Speaking - include explaining, conversation, poetry and song",
        atpPage: 50,
      },
      {
        concept: "Ways we communicate",
        text: "Writing - include writing a letter or card and posting it",
        atpPage: 50,
      },
      {
        concept: "Ways we communicate",
        text: "Reading - include instructions and advertisements",
        atpPage: 50,
      },
      {
        concept: "Ways we communicate",
        text: "Listening - include radio and stories",
        atpPage: 50,
      },
      {
        concept: "Ways we communicate",
        text: "Looking - include lip reading, signing and gestures",
        atpPage: 50,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T4-03",
    term: 4,
    weeks: WEEKS,
    hours: "6 hours",
    kind: "topic",
    title: "Life at night",
    atpPages: "50",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [
      {
        concept: "Life at night",
        text: "Things I do at night - get ready for bed, read and tell stories, sleep and dream",
        atpPage: 50,
      },
      {
        concept: "Life at night",
        text: "People who work at night - such as security officers, doctors, pilots, truck drivers",
        atpPage: 50,
      },
      {
        concept: "Life at night",
        text: "Night animals - such as owls, hamsters, porcupines, leopards, jackal",
        atpPage: 50,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T4-04",
    term: 4,
    weeks: WEEKS,
    hours: "2 hours",
    kind: "revision",
    title: "Consolidation of topics and assessment",
    atpPages: "50",
    note: "Beginning Knowledge and Personal and Social Well-being",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T4-05",
    term: 4,
    weeks: WEEKS,
    hours: "10 hours",
    kind: "topic",
    title: "Performing Arts",
    atpPages: "54",
    note: "Creative Arts",
    objectives: [
      {
        concept: "Creative games and skills",
        text: "Warming up the body: using circles, angles, curves and zig-zags",
        atpPage: 54,
      },
      {
        concept: "Creative games and skills",
        text: "Warming up the voice: using songs and rhymes focusing on high and low notes and fast and slow tempo",
        atpPage: 54,
      },
      {
        concept: "Creative games and skills",
        text: "Singing songs to improve the ability to sing in tune",
        atpPage: 54,
      },
      {
        concept: "Creative games and skills",
        text: "Combining non-locomotor and locomotor movements such as twisting combined with galloping on their own and with a partner",
        atpPage: 54,
      },
      {
        concept: "Creative games and skills",
        text: "Simple mime: imitating everyday activities focusing on weight, shape and space such as ‘crouching in a narrow cave’, ‘kicking a ball on a big soccer field’, etc.",
        atpPage: 54,
      },
      {
        concept: "Creative games and skills",
        text: "Composing soundscapes, using dynamics, pitch, timbre and tempo to express character, feelings and mood such as: ‘grandfather = loud, low pitch, slow’, ‘bird = quiet, high pitch, fast’, etc.",
        atpPage: 54,
      },
      {
        concept: "Creative games and skills",
        text: "Cooling down the body and relaxation: moving to slow soothing music",
        atpPage: 54,
      },
      {
        concept: "Improvise and interpret",
        text: "Listening to music and identifying how dynamics, pitch, timbre and tempo combine to tell a story such as ‘Peter and the Wolf’, etc.",
        atpPage: 54,
      },
      {
        concept: "Improvise and interpret",
        text: "Improvising appropriate movements and characters using axial, locomotor and levels to interpret a story such as ‘Peter and the Wolf’, etc.",
        atpPage: 54,
      },
      {
        concept: "Improvise and interpret",
        text: "Developing a puppet performance by focusing on a conversation between puppets",
        atpPage: 54,
      },
      {
        concept: "Improvise and interpret",
        text: "Exploring attitude, status and relationships of puppet - characters such as the villain, animal characters, the witch, the princess, etc.",
        atpPage: 54,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T4-06",
    term: 4,
    weeks: WEEKS,
    hours: "10 hours",
    kind: "topic",
    title: "Visual Arts",
    atpPages: "54",
    note: "Creative Arts",
    objectives: [
      {
        concept: "Create in 2D",
        text: "Make paintings relevant to the term’s topics; discuss colour, tone, texture, contrast, shape",
        atpPage: 54,
      },
      { concept: "Create in 3D (constructing)", text: "Make clay models", atpPage: 54 },
    ],
    priorKnowledge: [],
  },
  {
    code: "LS-G2-T4-07",
    term: 4,
    weeks: WEEKS,
    hours: "20 hours",
    kind: "topic",
    title: "Physical Education",
    atpPages: "58",
    note: "Physical Education",
    objectives: [
      {
        concept: "Locomotor/Non-locomotor",
        text: "Jump high; walk with big steps; walk with small steps; skip; hop",
        atpPage: 58,
      },
      { concept: "Locomotor/Non-locomotor", text: "Athletics - sprinting", atpPage: 58 },
      { concept: "Locomotor/Non-locomotor", text: "Athletics - relay running", atpPage: 58 },
      {
        concept: "Perceptual motor",
        text: "Flashcards with different action words on them - jump, run, skip, hop, sit, walk and stand.",
        atpPage: 58,
      },
      { concept: "Perceptual motor", text: "Tennis and cricket activities", atpPage: 58 },
      {
        concept: "Rhythm",
        text: "Step up and down on steps or balancing forms - 10 times",
        atpPage: 58,
      },
      {
        concept: "Rhythm",
        text: "Swimming, breathing exercises using buckets of water",
        atpPage: 58,
      },
      {
        concept: "Co-ordination",
        text: "Swimming exercises - lie on back and kick legs; lie on stomach; kick legs and move arms in a swimming action",
        atpPage: 58,
      },
      { concept: "Balance", text: "Athletics - long jump build-up activities", atpPage: 58 },
      { concept: "Balance", text: "Athletics - high jump build-up activities", atpPage: 58 },
      {
        concept: "Spatial orientation",
        text: "Following directions, e.g. ‘Walk 6 steps forward, 10 steps backward and 3 steps to the left. Stop. Walk sideways crossing legs. Hop 6 times on one leg and 9 times on the other leg’",
        atpPage: 58,
      },
      {
        concept: "Spatial orientation",
        text: "Skipping around play area alone and with a partner",
        atpPage: 58,
      },
      { concept: "Laterality", text: "Stretching, up and sideways", atpPage: 58 },
      { concept: "Sports and games", text: "Play various games", atpPage: 58 },
      { concept: "Sports and games", text: "Mini cricket", atpPage: 58 },
      {
        concept: "Sports and games",
        text: "Swimming exercises - breathing exercises. Practise blowing bubbles through a straw in water.",
        atpPage: 58,
      },
      {
        concept: "Sports and games",
        text: "Learners put faces into water and blow bubbles",
        atpPage: 58,
      },
    ],
    priorKnowledge: [],
  },
];

/** Whole-term guidance, special days and resources: for reviewers, not imported. */
export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "Beginning Knowledge and Personal and Social Well-being: heading with hours, no content listed",
    weeks: "Whole term",
    atpPage: 47,
    text: "Religious days and other special days - 2 hours",
  },
  {
    term: 1,
    kind: "Beginning Knowledge and Personal and Social Well-being: for the whole term",
    weeks: "Whole term",
    atpPage: 47,
    text: "– Do routine activities and free play activities indoors and outdoors as specified in Section 2.\n– Use a class calendar to discuss the day and the month daily throughout the year.\n– Revision, assessment and feedback should be done on an ongoing basis. (Time allocations allow this.)\n– Religious days and other special days celebrated by the community should be discussed as they occur throughout the term. (Two hours per term are allocated for this)",
  },
  {
    term: 1,
    kind: "Beginning Knowledge and Personal and Social Well-being: recommended resources",
    weeks: "Whole term",
    atpPage: 47,
    text: "In addition to the standard resources for Life Skills you will\nneed:\n• Examples of things that help people - such as reading\nglasses, walking frames, guide dogs, hearing aids\n• Equipment to show simple ways of purifying water",
  },
  {
    term: 1,
    kind: "Creative Arts: for the whole term",
    weeks: "Whole term",
    atpPage: 51,
    text: "The following content is to be covered in the course of term 1. Select appropriate Life Skills topics for the term to provide the context for Performing Arts and Visual Arts lessons.",
  },
  {
    term: 1,
    kind: "Creative Arts: recommended resources",
    weeks: "Whole term",
    atpPage: 51,
    text: "Refer to the standard resources for Life Skills listed in\nSection 2",
  },
  {
    term: 1,
    kind: "Physical Education: for the whole term",
    weeks: "Whole term",
    atpPage: 55,
    text: "The following content is to be covered in the course of term 1. Select Life Skills topics for the term to provide the context for Physical Education lessons, where appropriate. Alternative activities and school sports may also be included. Adapt activities for disabled learners.",
  },
  {
    term: 1,
    kind: "Physical Education: recommended resources",
    weeks: "Whole term",
    atpPage: 55,
    text: "for Term 1\nBats, balls, bean bags, obstacle course equipment\nContainers as targets",
  },
  {
    term: 2,
    kind: "Beginning Knowledge and Personal and Social Well-being: heading with hours, no content listed",
    weeks: "Whole term",
    atpPage: 48,
    text: "Religious days and other special days - 2 hours",
  },
  {
    term: 2,
    kind: "Beginning Knowledge and Personal and Social Well-being: for the whole term",
    weeks: "Whole term",
    atpPage: 48,
    text: "– Do routine activities and free play activities indoors and outdoors as specified in Section 2\n– Revision, assessment and feedback should be done on an ongoing basis. (Time allocations allow this.)\n– Religious days and other special days celebrated by the community should be discussed as they occur throughout the term. (Two hours per term are allocated for this)",
  },
  {
    term: 2,
    kind: "Beginning Knowledge and Personal and Social Well-being: recommended resources",
    weeks: "Whole term",
    atpPage: 48,
    text: "In addition to the standard resources for Life Skills you will\nneed:\n• Examples of clothes for different seasons\n• Pictures and information books",
  },
  {
    term: 2,
    kind: "Creative Arts: for the whole term",
    weeks: "Whole term",
    atpPage: 52,
    text: "The following content is to be covered in the course of the term 2. Select appropriate Life Skills topics for the term to provide the context for Performing Arts and Visual Arts lessons.",
  },
  {
    term: 2,
    kind: "Creative Arts: recommended resources",
    weeks: "Whole term",
    atpPage: 52,
    text: "Refer to the standard resources for Life Skills listed in\nSection 2",
  },
  {
    term: 2,
    kind: "Physical Education: for the whole term",
    weeks: "Whole term",
    atpPage: 56,
    text: "The following content is to be covered in the course of term 2. Select Life Skills topics for the term to provide the context for Physical Education lessons, where appropriate. Alternative activities and school sports may also be included. Adapt activities for disabled learners.",
  },
  {
    term: 2,
    kind: "Physical Education: recommended resources",
    weeks: "Whole term",
    atpPage: 56,
    text: "Variety of balls, skittles, bean bags",
  },
  {
    term: 3,
    kind: "Beginning Knowledge and Personal and Social Well-being: heading with hours, no content listed",
    weeks: "Whole term",
    atpPage: 49,
    text: "Religious days and other special days - 2 hours",
  },
  {
    term: 3,
    kind: "Beginning Knowledge and Personal and Social Well-being: for the whole term",
    weeks: "Whole term",
    atpPage: 49,
    text: "– Do routine activities and free play activities indoors and outdoors as specified in Section 2.\n– Revision, assessment and feedback should be done on an ongoing basis. (Time allocations allow this.)\n– Religious days and other special days celebrated by the community should be discussed as they occur throughout the term. (Two hours per term are allocated for this)",
  },
  {
    term: 3,
    kind: "Beginning Knowledge and Personal and Social Well-being: recommended resources",
    weeks: "Whole term",
    atpPage: 49,
    text: "In addition to the standard resources for Life Skills you will\nneed:\n• Samples of different soil types\n• Picture and information books\n• Road signs\n• Community members who help others",
  },
  {
    term: 3,
    kind: "Creative Arts: for the whole term",
    weeks: "Whole term",
    atpPage: 53,
    text: "The following content is to be covered in the course of term 3. Select appropriate Life Skills topics for the term to provide the context for Performing Arts and Visual Arts lessons.",
  },
  {
    term: 3,
    kind: "Creative Arts: recommended resources",
    weeks: "Whole term",
    atpPage: 53,
    text: "Refer to the standard resources for Life Skills listed in\nSection 2",
  },
  {
    term: 3,
    kind: "Physical Education: for the whole term",
    weeks: "Whole term",
    atpPage: 57,
    text: "The following content is to be covered in the course of term 3. Select Life Skills topics for the term to provide the context for Physical Education lessons, where appropriate. Alternative activities and school sports may also be included. Adapt activities for disabled learners.",
  },
  {
    term: 3,
    kind: "Physical Education: recommended resources",
    weeks: "Whole term",
    atpPage: 57,
    text: "Obstacle course equipment; bean bags; balls of various\nkinds",
  },
  {
    term: 4,
    kind: "Beginning Knowledge and Personal and Social Well-being: heading with hours, no content listed",
    weeks: "Whole term",
    atpPage: 50,
    text: "Religious days and other special days - 2 hours",
  },
  {
    term: 4,
    kind: "Beginning Knowledge and Personal and Social Well-being: for the whole term",
    weeks: "Whole term",
    atpPage: 50,
    text: "– Do routine activities and free play activities indoors and outdoors as specified in Section 2\n– Revision, assessment and feedback should be done on an ongoing basis. (Time allocations allow this.)\n– Religious days and other special days celebrated by the community should be discussed as they occur throughout the term. (Two hours per term are allocated for this)",
  },
  {
    term: 4,
    kind: "Beginning Knowledge and Personal and Social Well-being: recommended resources",
    weeks: "Whole term",
    atpPage: 50,
    text: "In addition to the standard resources for Life Skills you will\nneed:\n• A wall map of South Africa divided into provinces\n• The South African flag\n• Examples of different instruments of communication\n• Pictures and items about religious festivals\n• Photographs and information books",
  },
  {
    term: 4,
    kind: "Creative Arts: for the whole term",
    weeks: "Whole term",
    atpPage: 54,
    text: "The following content is to be covered in the course of term 4. Select appropriate Life Skills topics for the term to provide the context for Performing Arts and Visual Arts lessons.",
  },
  {
    term: 4,
    kind: "Creative Arts: recommended resources",
    weeks: "Whole term",
    atpPage: 54,
    text: "Refer to the standard resources for Life Skills listed in\nSection 2",
  },
  {
    term: 4,
    kind: "Physical Education: for the whole term",
    weeks: "Whole term",
    atpPage: 58,
    text: "The following content is to be covered in the course of term 4. Select Life Skills topics for the term to provide the context for Physical Education lessons, where appropriate. Alternative activities and school sports may also be included. Adapt activities for disabled learners.",
  },
  {
    term: 4,
    kind: "Physical Education: recommended resources",
    weeks: "Whole term",
    atpPage: 58,
    text: "Ropes, whistles, mats, buckets for water activities; mini\ncricket equipment",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Source: CAPS, not an ATP",
    issue:
      "Grade 2 Life Skills comes from the CAPS document (2011), as the founder chose (open question 30, option b). The only Foundation Phase Life Skills ATPs on the DBE website are COVID-era revised plans (2020). CAPS gives topics and hours per term but no weeks.",
    where: "Source sheet",
  },
  {
    area: "Page numbers",
    issue:
      "Pages are the PDF's page numbers. The page numbers printed on the CAPS pages are 5 lower (PDF page 35 is printed page 30).",
    where: "All pages columns",
  },
  {
    area: "Capitals restored",
    issue:
      'The PDF\'s text layer loses the capital on some letters (it reads "topic: me", "how I get to school" where the page prints "Topic: Me", "How I get to school"). Capitals were restored from the printed width of each letter. Two letters have the same width as capitals (a plain "m" and a bold "i"), so they were made capitals only at the start of a line or bullet, or after ": " in a heading. Please check capitals against the PDF.',
    where: "All sheets",
  },
  {
    area: "Our choice: topics",
    issue:
      'Beginning Knowledge and Personal and Social Well-being: each "Topic: ... - N hours" is a topic. Creative Arts: "Performing Arts" and "Visual Arts" are the topics, with the bold sub-headings as concepts. Physical Education: one topic per term titled "Physical Education" (the area name), with the bold sub-headings ("Locomotor", "Rhythm", ...) as concepts. Each bullet is one objective; sub-points stay with it, starting with "– ".',
    where: "Topics and Objectives sheets",
  },
  {
    area: "Religious days and other special days",
    issue:
      'Every term lists "Religious days and other special days - N hours" as a heading with no content under it. It is in the weekly notes, not a topic. Should children see it?',
    where: "Weekly notes (not imported) sheet",
  },
  {
    area: "Not imported",
    issue:
      "The bullets that apply to the whole term (routines, class calendar, weather chart, revision and assessment, special days), the introduction paragraphs of Creative Arts and Physical Education, and the recommended resources are in the weekly notes for reviewers. Should any of it be shown in the app?",
    where: "Weekly notes (not imported) sheet",
  },
  {
    area: "Weeks not given",
    issue:
      'CAPS gives hours per topic but no weeks, so Weeks says "Not given in CAPS". Hours are as printed.',
    where: "Topics sheet, Weeks",
  },
  {
    area: "ATP cross-check not done",
    issue:
      "These topics have not been compared with the 2020 COVID-era ATPs, which may teach topics in a different order or term.",
    where: "Topics sheet",
  },
  {
    area: "Heading printed on a note line",
    issue:
      'Term 1 prints "Topic: Myself and others - 4 hours" at the end of the line "Note: There is no need to include the water cycle at this level." It is split into the note and the topic. The next line prints "showing respectDealing positively with conflict" with no break; kept as printed (it may be two bullets run together).',
    where: "Term 1, page 47",
  },
];
