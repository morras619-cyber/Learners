/**
 * Word-for-word transcription of the 2026 Annual Teaching Plan (ATP), Natural Sciences and Technology, Grade 4
 * (English), from docs/sources/2026_ATP_Natural_Sciences_and_Technology_Grade_4.pdf.
 *
 * How the plan is laid out, and how it is copied here:
 * - The plan has one table per strand (such as "Life and Living") and does not print term
 *   numbers. Each strand is taken as one term, in the order printed (see FLAGS).
 * - Topic = the "CAPS Topics" cell. Objectives = the bullets of "Core Concepts, Skills and Values",
 *   word for word; the bold sub-heading above them is the concept. Sub-points stay on new lines
 *   starting with "– ". Weeks = the printed duration. Hours are not given in this plan.
 * - Each strand ends with a "Remediation, revision and consolidation" row and an
 *   "SBA (FORMAL ASSESSMENT)" row; both are kept as rows but are not topics for children.
 * - "Resources to Enhance Learning", "Informal Assessment" and the strand headings are in NOTES
 *   (spreadsheet only, not imported).
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by extracting the PDF tables with a script, checking pages by hand against the page
 * images, and checking by script that every line appears in the PDF. This file is only used to
 * build the review spreadsheet.
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2026 Annual Teaching Plan: Natural Sciences and Technology: Grade 4",
  documentVersion: "2026 ATP",
  documentYear: 2026,
  documentFile: "docs/sources/2026_ATP_Natural_Sciences_and_Technology_Grade_4.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Natural Sciences and Technology",
  subjectCode: "NST",
  grade: 4,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "NST-G4-T1-01",
    term: 1,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Living and non-living things",
    atpPages: "1",
    objectives: [
      {
        concept: "Living things",
        text: "there are many different kinds of living things",
        atpPage: 1,
      },
      {
        concept: "Living things",
        text: "living plants and animals can carry out all the seven life processes - feeding, growing, reproducing, breathing, excreting, sensing, moving",
        atpPage: 1,
      },
      {
        concept: "Living things",
        text: "some things appear not to be living (such as dried beans, dried yeast, a fertilised bird egg), but carry on ‘living’ given the right conditions",
        atpPage: 1,
      },
      {
        concept: "Non-living things",
        text: "non-living things cannot carry out all of the seven life processes",
        atpPage: 1,
      },
      {
        concept: "Non-living things",
        text: "some things were living and are now dead: dead wood, dry leaves.",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T1-02",
    term: 1,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Structure of plants and animals",
    atpPages: "1",
    objectives: [
      {
        concept: "Structure of plants",
        text: "basic structure of plants: roots, stems, leaves, flowers, fruits, seeds",
        atpPage: 1,
      },
      {
        concept: "Structure of plants",
        text: "visible differences between plants: such as size, shape and colour of roots, stems, leaves, flowers, fruits and seeds",
        atpPage: 1,
      },
      {
        concept: "Structure of animals",
        text: "basic structure of animals: head, tail, body, limbs, sense organs",
        atpPage: 1,
      },
      {
        concept: "Structure of animals",
        text: "visible differences between animals: such as size, shape, body covering and sense organs",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T1-03",
    term: 1,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "What plants need to grow",
    atpPages: "1",
    objectives: [
      {
        concept: "Conditions for growth",
        text: "plants need light, water and air to grow",
        atpPage: 1,
      },
      {
        concept: "Conditions for growth",
        text: "new plants can grow from cuttings and seeds",
        atpPage: 1,
      },
      {
        concept: "Conditions for growth",
        text: "seeds need water and warmth to grow (germination of seeds)",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T1-04",
    term: 1,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Habitats of animals",
    atpPages: "1",
    objectives: [
      {
        concept: "Different habitats",
        text: "a habitat is the place where a plant or animal lives",
        atpPage: 1,
      },
      {
        concept: "Different habitats",
        text: "there are different kinds of habitats such as grassland, forest, river, sea",
        atpPage: 1,
      },
      {
        concept: "Need for a habitat",
        text: "animals need a habitat for food, water, a place to shelter, have babies and escape from dangers",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T1-05",
    term: 1,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Structures for animal shelters",
    atpPages: "1",
    objectives: [
      {
        concept: "Animal shelters",
        text: "animal shelters can be natural including nests, shells, hollow trees, wasp nests or human made including dog kennels, cages, kraals, stables",
        atpPage: 1,
      },
      {
        concept: "Animal shelters",
        text: "animal shelters can be shell or frame structures, can have different shapes and sizes, and can be made from different materials",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T1-06",
    term: 1,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "1",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T1-07",
    term: 1,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "1",
    note: "Practical task/investigation\nTest",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T2-01",
    term: 2,
    weeks: "4 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Materials around us",
    atpPages: "2",
    objectives: [
      {
        concept: "Solids, liquids and gases",
        text: "solids, liquids and gases make up all the materials around us",
        atpPage: 2,
      },
      {
        concept: "Solids, liquids and gases",
        text: "some properties of solids, liquids and gases\n– solids keep their shape\n– liquids flow and take the shape of their container\n– gases, such as air, tend to spread out, have no definite shape but can be contained (like in a balloon)",
        atpPage: 2,
      },
      {
        concept: "Change of state",
        text: "heating and cooling (removing heat) cause solids, liquids and gases to change state\n– a solid first changes to a liquid (melting) when heated and then the liquid changes to a gas (evaporating) on further heating\n– gas first changes to a liquid (condensing) when cooled and then the liquid changes to a solid (freezing/solidifying) when cooled further",
        atpPage: 2,
      },
      {
        concept: "The water cycle",
        text: "water evaporates, condenses, freezes and melts in the water cycle",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T2-02",
    term: 2,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Solid materials",
    atpPages: "2",
    objectives: [
      {
        concept: "Raw and manufactured materials",
        text: "examples of some raw materials we use to make other useful materials\n– sand is used to make glass\n– clay is used to make ceramics\n– coal and oil are used to make plastics, paints and fabrics\n– wood and fibre from plants are used to make paper\n– animal wool and hide are used to make fabrics and leather",
        atpPage: 2,
      },
      {
        concept: "Properties of materials",
        text: "raw and manufactured materials have specific properties.",
        atpPage: 2,
      },
      {
        concept: "Properties of materials",
        text: "These properties can include being hard or soft, stiff or flexible, strong or weak, light or heavy, waterproof or absorbent",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T2-03",
    term: 2,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Strengthening materials",
    atpPages: "2",
    objectives: [
      {
        concept: "Ways to strengthen materials",
        text: "there are different ways to strengthen materials (such as paper) to build a strong structure:\n– we can fold paper into hollow pillars which are circular, triangular or square\n– we can roll paper into long thin tubes (struts)",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T2-04",
    term: 2,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "Strong frame structures",
    atpPages: "2",
    objectives: [
      {
        concept: "Struts and frame structures",
        text: "struts are joined into triangular shapes making a strong, stable structure, such as in roof trusses, bridges, cranes, pylons and skeletons (limb bones are struts)",
        atpPage: 2,
      },
      {
        concept: "Indigenous structures",
        text: "indigenous, traditional homes such as a Zulu hut (uguqa), Xhosa (rontabile and ungqu-phantsi) and Nama (matjieshuis) make use of a framework of struts (such as branches)",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T2-05",
    term: 2,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "2",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T2-06",
    term: 2,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "2",
    note: "Practical task/investigation\nTest",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T3-01",
    term: 3,
    weeks: "2½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Energy and energy transfer",
    atpPages: "3",
    objectives: [
      { concept: "Energy for life", text: "we use energy for everything we do", atpPage: 3 },
      { concept: "Energy for life", text: "we get our energy from food", atpPage: 3 },
      {
        concept: "Energy for life",
        text: "energy in our food comes from the Sun (plants use the energy from the Sun to make food for themselves and for animals and people)",
        atpPage: 3,
      },
      {
        concept: "Energy from the Sun",
        text: "energy is transferred from the Sun, to plants, to animals in a sequence known as an energy chain/ food chain",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T3-02",
    term: 3,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Energy around us",
    atpPages: "3",
    objectives: [
      {
        concept: "Energy",
        text: "we are aware of energy around us, including movement, heat, light, sound energy is also stored in sources such as food, wood, coal, oil products*, natural gas",
        atpPage: 3,
      },
      {
        concept: "Energy",
        text: "energy can be transferred from a source to where it is needed",
        atpPage: 3,
      },
      {
        concept: "Input and output energy",
        text: "machines and appliances need an input of energy to make them work",
        atpPage: 3,
      },
      {
        concept: "Input and output energy",
        text: "machines and appliances provide an output of energy (work) useful to us",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T3-03",
    term: 3,
    weeks: "1½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Movement and energy in a system",
    atpPages: "3",
    objectives: [
      {
        concept: "Movement and musical instruments",
        text: "many musical instruments (systems) use movement input energy (such as blowing, beating and plucking) to make them work",
        atpPage: 3,
      },
      {
        concept: "Movement and musical instruments",
        text: "many instruments have parts that can move or vibrate",
        atpPage: 3,
      },
      {
        concept: "Movement and musical instruments",
        text: "musical instruments produce sound as the main output energy",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T3-04",
    term: 3,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Energy and sound",
    atpPages: "3",
    objectives: [
      {
        concept: "Vibrations and sound",
        text: "musical instruments make sounds through vibrations\n– the sound always moves outwards from the part that is vibrating\n– we can feel or hear vibrations\n– vibrations travel through materials such as air, water, plastic, metal and wood",
        atpPage: 3,
      },
      { concept: "Making sounds", text: "sounds can be made loud or soft (volume)", atpPage: 3 },
      { concept: "Making sounds", text: "sounds can be made high or low (pitch)", atpPage: 3 },
      {
        concept: "Noise pollution",
        text: "sound that is loud, unpleasant or harmful to our ears and continues for a long time, is described as noise pollution",
        atpPage: 3,
      },
      {
        concept: "Noise pollution",
        text: "noise pollution can cause permanent damage to hearing (hearing aids can help people who are hearing-impaired)",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T3-05",
    term: 3,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "3",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T3-06",
    term: 3,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "3",
    note: "Practical task/investigation\nTest",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T4-01",
    term: 4,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Planet Earth",
    atpPages: "4",
    objectives: [
      {
        concept: "Features of the Earth",
        text: "the Earth is round like a ball (sphere) and is made of rock",
        atpPage: 4,
      },
      {
        concept: "Features of the Earth",
        text: "the main surface features of the Earth are land (rocks and soil), water and air",
        atpPage: 4,
      },
      {
        concept: "Features of the Earth",
        text: "most of the surface of the Earth is covered with water (oceans and seas)",
        atpPage: 4,
      },
      {
        concept: "Features of the Earth",
        text: "the land we can see is made up of continents* and islands",
        atpPage: 4,
      },
      {
        concept: "Features of the Earth",
        text: "there is a thin layer of air surrounding the Earth",
        atpPage: 4,
      },
      {
        concept: "Features of the Earth",
        text: "the Earth has many different habitats for living things",
        atpPage: 4,
      },
      { concept: "Earth and space", text: "the Earth is a planet in space", atpPage: 4 },
      {
        concept: "Earth and space",
        text: "from the Earth we can see the Sun, Moon and stars",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T4-02",
    term: 4,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "The Sun",
    atpPages: "4",
    objectives: [
      {
        concept: "Our closest star",
        text: "the Sun is a star\n– the Sun is made of hot gas and gives out heat and light\n– the Sun is very big (much bigger than the Earth)\n– the Sun is very far away, but is the closest star to the Earth",
        atpPage: 4,
      },
      {
        concept: "Our closest star",
        text: "the Sun provides heat and light to the Earth for living things",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T4-03",
    term: 4,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "The Earth and Sun",
    atpPages: "4",
    objectives: [
      {
        concept: "Moving around the Sun",
        text: "the Earth moves around the Sun in a pathway called the orbit\n– the Sun is a star and is at the centre of the solar system**\n– the Earth is one of eight planets*** in the solar system",
        atpPage: 4,
      },
      {
        concept: "The Sun and life",
        text: "the Earth gets the right amount of light and heat from the Sun for supporting life",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T4-04",
    term: 4,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "The Moon",
    atpPages: "4",
    objectives: [
      {
        concept: "Features of the Moon",
        text: "the Moon is a ball of rock in space\n– there is no air and water on the Moon\n– the Moon is smaller than the Earth\n– the Moon is closer to the Earth than the Sun",
        atpPage: 4,
      },
      {
        concept: "Phases of the Moon",
        text: "the Sun’s light shines onto the surface of the Moon\n– we can only see that part of the Moon which the sunlight shines on\n– the changing pattern of sunlight on the Moon is called the phases of the moon\n– the pattern repeats every 29 ½ days (about a month)",
        atpPage: 4,
      },
      {
        concept: "Moon stories",
        text: "cultural stories about the Moon tell us about the importance of the Moon in people’s lives",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T4-05",
    term: 4,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "Rocket systems",
    atpPages: "4",
    objectives: [
      {
        concept: "Modelling a rocket",
        text: "people have used rockets to go into space and to travel to the Moon",
        atpPage: 4,
      },
      {
        concept: "Modelling a rocket",
        text: "a rocket is a system used to propel vehicles into space",
        atpPage: 4,
      },
      {
        concept: "Modelling a rocket",
        text: "A rocket moves by pushing exhaust gases out through its back end",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T4-06",
    term: 4,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "4",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G4-T4-07",
    term: 4,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "4",
    note: "Test",
    objectives: [],
    priorKnowledge: [],
  },
];

/** Strand headings, resources and informal assessment: for reviewers, not imported. */
export const WEEKLY_NOTES: WeeklyNote[] = [
  { term: 1, kind: "Strand heading", weeks: "Whole term", atpPage: 1, text: "Life and Living" },
  {
    term: 2,
    kind: "Strand heading",
    weeks: "Whole term",
    atpPage: 2,
    text: "Matter and materials",
  },
  { term: 3, kind: "Strand heading", weeks: "Whole term", atpPage: 3, text: "Energy and change" },
  {
    term: 4,
    kind: "Strand heading",
    weeks: "Whole term",
    atpPage: 4,
    text: "Planet Earth and Beyond",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Living and non-living things",
    atpPage: 1,
    text: "• Examples and pictures of living and non- living things, including plants, animals and bread mould\n• Seeds\n• Yeast\n• Pictures of hatched eggs",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Living and non-living things",
    atpPage: 1,
    text: "• Use pictures and read case studies to distinguish between living and non-living things with reasons\n• Use everyday life experiences and examples to describe the seven life processes\n• Identify the different parts of a flowering plant",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Structure of plants and animals",
    atpPage: 1,
    text: "• Pictures/examples of different types of plant parts\n• Pictures of animals",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Structure of plants and animals",
    atpPage: 1,
    text: "• Compare the different parts of a plant (roots, stems and leaves) in terms of their size, colour and shape\n• Use various drawings and/or pictures to label the basic structure of flowering plants and animals\n• Use pictures of various animals to compare their differences and similarities",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "What plants need to grow",
    atpPage: 1,
    text: "• Seeds and cuttings\n• Rulers and measuring tape",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "What plants need to grow",
    atpPage: 1,
    text: "• Do a scientific investigation to find out what seeds need to germinate and grow into new plants\n• Keep a diary during the investigation to record observations and the results\n• Predict the result of your investigation",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Habitats of animals",
    atpPage: 1,
    text: "• Pictures of plants and animals and their habitats",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Habitats of animals",
    atpPage: 1,
    text: "• Identify, draw and describe the habitat in your school. Your drawing should have ONLY the plants and little animals that you can see in your habitat\n• Identify the habitats of indigenous South African plants and animals\n• Compare natural and human-made animal shelters\n• Design and draw an animal shelter, taking into account its purpose, shape, size and materials\n• Evaluate the suitability of the design",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Structures for animal shelters",
    atpPage: 1,
    text: "• Pictures and examples of animal shelters",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Structures for animal shelters",
    atpPage: 1,
    text: "• Compare natural and human-made animal shelters\n• Design and draw an animal shelter, taking into account its purpose, shape, size and materials\n• Evaluate the suitability of the design",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Materials around us",
    atpPage: 2,
    text: "• Examples of materials and substances including wood, stone, plastic, fabric, water, juice, tea, air, cooking oil and cooking gas\n• Examples of different substances such as ice, butter, wax, ice cream and chocolate\n• Video clips from the internet",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Materials around us",
    atpPage: 2,
    text: "• Investigate and write down the properties of solids, liquids and gases\n• Compare the properties of solids, liquids and gases\n• Describe and draw the stages of the water cycle\n• Make a model of the water cycle",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Solid materials",
    atpPage: 2,
    text: "• Examples of raw and manufactured materials to examine the properties, such as glass products, leather, ceramics, fabrics, wooden items and plastic products\n• Graph paper",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Solid materials",
    atpPage: 2,
    text: "• Explain the difference between raw and manufactured materials\n• Investigate materials that objects are made from\n• Classify materials into raw or manufactured\n• Investigate the properties of raw and manufactured materials, such as hard or soft, tough or fragile, stiff or flexible, strong in tension, etc.\n• Investigating the flexibility of a ruler. Record the results in a table and plot them on a graph\n• Link different materials with the purpose of the object",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Strengthening materials",
    atpPage: 2,
    text: "• Paper, wooden dowels (30 cm × 10 mm) or sticks, sticky tape and paper fasteners to make struts",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Strengthening materials",
    atpPage: 2,
    text: "• Explore different ways to strengthen paper, e.g. tubing and folding\n• Investigate the strongest pillar and draw a table and a bar graph of the results. Discuss the results and draw conclusions",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Strong frame structures",
    atpPage: 2,
    text: "• Pictures of frame structures\n• Paper, wooden dowels (30 cm × 10 mm) or sticks, sticky tape and paper fasteners",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Strong frame structures",
    atpPage: 2,
    text: "• Explore ways to make a strong structure\n• Design and make a bridge. It must span a minimum length of 1 m. It must be able to support a load (bags of coins and books)\n• Identify materials used in traditional homes, e.g. Zulu hut, Xhosa rondavels, etc.",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Energy and energy transfer",
    atpPage: 3,
    text: "• Pictures and examples of a selection of machines and appliances including a kettle, stove, torch, radio, iron, fan/hair dryer, car/bicycle and drum\n• Video clips from the internet",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Energy and energy transfer",
    atpPage: 3,
    text: "• Describe the transfer of energy from the Sun\n• Identify activities that people and animals do that require energy\n• Draw and explain how animals get energy for life processes from the Sun\n• Investigate the input and output energy of appliances, e.g. a kettle, stove, torch, radio, iron, fan/hair dryer, car/bicycle, drum, etc.",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Movement and energy in a system",
    atpPage: 3,
    text: "• Examples of musical instruments\n• Materials to make musical instruments",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Movement and energy in a system",
    atpPage: 3,
    text: "• Research about the various indigenous musical instruments and how they work\n• Investigate how musical instruments make music\n• Design and make your own musical instrument",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Energy and sound",
    atpPage: 3,
    text: "• Pictures of the human ear, its parts and how one hears\n• Examples of musical instruments made by learners\n• Video clips from the internet",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Energy and sound",
    atpPage: 3,
    text: "• Investigate how different types of movement cause vibrations that cause different sounds using an elastic band\n• Investigate how to make sounds louder and travel further\n• Identify and describe sources of noise pollution\n• Research the health risk of exposure to loud music and explain to your peers how best to protect their hearing",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "Planet Earth",
    atpPage: 4,
    text: "• Pictures of Earth showing its main features\n• Pictures of the Moon; Sun and planets\n• Models of the Earth, Moon and Sun\n• Video clips from the internet",
  },
  {
    term: 4,
    kind: "Informal Assessment",
    weeks: "Planet Earth",
    atpPage: 4,
    text: "• Describe and identify the main features of the Earth\n• Draw or make models of the Earth\n• Identify and describe the main features of the Sun\n• Draw or make models of the Sun\n• Explain how the Earth moves around the Sun\n• Interpret models and pictures of the Solar System",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "The Moon",
    atpPage: 4,
    text: "• Calendar for recording phases of the Moon\n• Cultural stories about the Moon\n• Video clips from the internet",
  },
  {
    term: 4,
    kind: "Informal Assessment",
    weeks: "The Moon",
    atpPage: 4,
    text: "• Investigate how the changing shape of light on the Moon results in different phases of the Moon\n• Identify the different phases of the Moon\n• Draw or make models of the Moon",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "Rocket systems",
    atpPage: 4,
    text: "• Apparatus including balloons of different sizes, straws, fishing line, hooks and measuring tape",
  },
  {
    term: 4,
    kind: "Informal Assessment",
    weeks: "Rocket systems",
    atpPage: 4,
    text: "• Make a model of a balloon rocket and test it\n• Investigate distances travelled by different balloon rockets\n• Evaluate balloon rockets",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "No term numbers in the plan",
    issue:
      'The plan prints one table per strand (such as "Life and Living") but no term numbers. We took each strand as one term, in the order printed (strand 1 = Term 1, and so on). Please confirm this is how schools pace it in 2026.',
    where: "Topics sheet, Term column",
  },
  {
    area: "CAPS cross-check not done",
    issue:
      "The CAPS document for this subject (2011) has not been compared with this plan yet, so CAPS columns are empty and any differences in term placement between CAPS and the ATP are not yet known.",
    where: "Topics sheet, CAPS columns",
  },
  {
    area: "Hours not given",
    issue:
      'This plan gives a duration in weeks for each topic but no hours, so Hours says "Not given in this ATP". The Weeks column holds the printed duration (such as "2½ weeks"), not week numbers.',
    where: "Topics sheet, Weeks and Hours",
  },
  {
    area: "Footnote markers without footnotes",
    issue:
      "Some lines end with *, ** or *** but the plan prints no footnotes for them (in some lines the explanation follows in brackets). The stars are copied as printed.",
    where: "Objectives sheet: search for *",
  },
  {
    area: "Not imported",
    issue:
      '"Resources to Enhance Learning", "Informal Assessment" and the strand headings are copied to the "Weekly notes (not imported)" sheet for reviewers. The last page (process and design skills) is not copied. Should any of it be shown in the app?',
    where: "Weekly notes (not imported) sheet",
  },
  {
    area: "Possible misprint",
    issue:
      '"Energy around us": the line "we are aware of energy around us, including movement, heat, light, sound energy is also stored in sources such as food, wood, coal, oil products*, natural gas" seems to join two points without a full stop or bullet. Copied as printed as one objective.',
    where: "NST-G4-T3-02, ATP p.3",
  },
];
