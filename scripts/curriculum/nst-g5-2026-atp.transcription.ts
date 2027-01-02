/**
 * Word-for-word transcription of the 2026 Annual Teaching Plan (ATP), Natural Sciences and Technology, Grade 5
 * (English), from docs/sources/2026_ATP_Natural_Sciences_and_Technology_Grade_5.pdf.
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
  documentName: "2026 Annual Teaching Plan: Natural Sciences and Technology: Grade 5",
  documentVersion: "2026 ATP",
  documentYear: 2026,
  documentFile: "docs/sources/2026_ATP_Natural_Sciences_and_Technology_Grade_5.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Natural Sciences and Technology",
  subjectCode: "NST",
  grade: 5,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "NST-G5-T1-01",
    term: 1,
    weeks: "2½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Plants and animals on Earth",
    atpPages: "1",
    objectives: [
      {
        concept: "Many different plants and animals",
        text: "there are many different plants and animals living in different habitats on Earth* (South Africa has a wide variety of indigenous plants and animals and their habitats)",
        atpPage: 1,
      },
      { concept: "Inter-dependence", text: "plants and animals depend on each other", atpPage: 1 },
      {
        concept: "Inter-dependence",
        text: "they also depend on the resources available (such as air, water, soil, food, and places to hide) in their own habitats",
        atpPage: 1,
      },
      {
        concept: "Animal types",
        text: "there are many different kinds of animals,\n– some do not have bones, and some have hard outer ‘skins’ or shells (invertebrates)",
        atpPage: 1,
      },
      { concept: "Animal types", text: "some have bones (vertebrates)", atpPage: 1 },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T1-02",
    term: 1,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "Animal skeletons",
    atpPages: "1",
    objectives: [
      {
        concept: "Skeletons of vertebrates",
        text: "a vertebrate skeleton consists of bones and joints, and is inside the body",
        atpPage: 1,
      },
      {
        concept: "Skeletons of vertebrates",
        text: "bones are hard and form a strong frame structure",
        atpPage: 1,
      },
      {
        concept: "Skeletons of vertebrates",
        text: "a skeleton provides support for an animal’s body and protection for its organs;\n– skull - protects the brain\n– backbone with vertebrae - protects the spinal cord\n– ribs - protect the lungs and heart\n– shoulder blades, arms, legs, hip bones – for movement",
        atpPage: 1,
      },
      {
        concept: "Movement",
        text: "vertebrate animals can move because there are\n– muscles attached to the skeleton",
        atpPage: 1,
      },
      {
        concept: "Movement",
        text: "joints between the bones*** (In this grade, details about how muscles are attached, and the structure of joints are not required)",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T1-03",
    term: 1,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Skeletons as structures",
    atpPages: "1",
    objectives: [
      {
        concept: "Frame and shell structures",
        text: "a vertebrate skeleton is a frame structure (also refer to grade 4 Matter & Materials)",
        atpPage: 1,
      },
      {
        concept: "Frame and shell structures",
        text: "some invertebrate skeletons are shell structures such as that of a crab",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T1-04",
    term: 1,
    weeks: "1½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Food chains",
    atpPages: "1",
    objectives: [
      {
        concept: "Food and feeding",
        text: "green plants make their own food** and build their branches and stems using water and carbon dioxide from the air, and energy from sunlight. (This important process is called “photosynthesis.” However no further detail is required in this grade, learners will deal with it in detail only in higher grades). Plants use carbon dioxide from the air and release oxygen into the air",
        atpPage: 1,
      },
      {
        concept: "Food and feeding",
        text: "animals need food to carry out their life processes (to move, feed, grow, sense the environment, excrete, breathe and reproduce)",
        atpPage: 1,
      },
      {
        concept: "Food and feeding",
        text: "all animals depend on plants as their primary source of food (herbivores, carnivores and omnivores)",
        atpPage: 1,
      },
      {
        concept: "Food and feeding",
        text: "a food chain describes the feeding relationships between plants and animals.",
        atpPage: 1,
      },
      {
        concept: "Food and feeding",
        text: "a food chain\n– starts with a plant, (produces foods)\n– then follows with an animal that eats the plant\n– after that with an animal that eats that animal",
        atpPage: 1,
      },
      {
        concept: "Food and feeding",
        text: "includes the transfer of energy which flows from the plant through to the last animal in the chain",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T1-05",
    term: 1,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Life cycles",
    atpPages: "2",
    objectives: [
      {
        concept: "Growth and development",
        text: "plants and animals grow and develop throughout their lives",
        atpPage: 2,
      },
      {
        concept: "Growth and development",
        text: "a life cycle describes the stages and processes that take place as a plant or animal grows and develops",
        atpPage: 2,
      },
      {
        concept: "Growth and development",
        text: "a life cycle describes how one generation of a plant or animal gives rise to the next generation through reproduction",
        atpPage: 2,
      },
      {
        concept: "Growth and development",
        text: "death can occur at any stage of the life cycle",
        atpPage: 2,
      },
      {
        concept: "Growth and development",
        text: "many animals care for their young in order for them to grow and develop",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T1-06",
    term: 1,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "2",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T1-07",
    term: 1,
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
    code: "NST-G5-T2-01",
    term: 2,
    weeks: "2½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Metals and non-metals",
    atpPages: "3",
    objectives: [
      {
        concept: "Properties of metals",
        text: "metals are used to make things because they have certain properties",
        atpPage: 3,
      },
      {
        concept: "Properties of metals",
        text: "some properties of metals\n– shiny\n– hard\n– strong\n– can be hammered, shaped (malleable) and made into thin wires without breaking (ductile)\n– melt at high temperatures",
        atpPage: 3,
      },
      {
        concept: "Properties of metals",
        text: "metals are mined from the Earth* (How and where metals are mined is covered in Social Sciences)",
        atpPage: 3,
      },
      {
        concept: "Properties of non-metals",
        text: "non-metals are used to make things because they have certain properties",
        atpPage: 3,
      },
      {
        concept: "Properties of non-metals",
        text: "some properties** (There are many different non-metals and they have a variety of different properties. Here the focus is only on two of the most general properties) of solid non-metals\n– dull\n– can break easily (brittle)",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T2-02",
    term: 2,
    weeks: "2½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Uses of metals",
    atpPages: "3",
    objectives: [
      {
        concept: "Other properties of metals",
        text: "metals are useful because of their special properties\n– metals conduct heat\n– some metals are magnetic and some are not\n– only iron rusts (some metals tarnish or become dull)",
        atpPage: 3,
      },
      {
        concept: "Uses of metals",
        text: "metals are used to make things such as coins, wire, jewellery, furniture, buildings and bridges, motor cars, kitchen utensils, roofs",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T2-03",
    term: 2,
    weeks: "2½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Processing materials",
    atpPages: "3",
    objectives: [
      {
        concept: "Combining materials",
        text: "materials can be processed to make new materials/products, such as\n– mixing and setting (such as plaster of Paris (or Polyfilla) and water to make plaster)\n– mixing and setting (such as sand, gravel, cement and water to make concrete)\n– mixing (such as flour and water to make a sticky paste that can be used as glue)\n– mixing and cooking (such as making dough)\n– mixing and cooling (such as jelly powder and water to make jelly)\n– mixing, drying and/or firing (such as wet clay and straw to make clay bricks)",
        atpPage: 3,
      },
      {
        concept: "Combining materials",
        text: "the properties of the new materials/products may be different from the properties of the materials we started with",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T2-04",
    term: 2,
    weeks: "1½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Processed materials",
    atpPages: "3",
    objectives: [
      {
        concept: "Properties and uses",
        text: "materials such as plaster of Paris, concrete, fabrics, ceramics and glass, plastics and paints, have their own special properties",
        atpPage: 3,
      },
      {
        concept: "Properties and uses",
        text: "processed materials are useful because of their special properties. They can be strong, durable, waterproof, fire resistant, have interesting colours or textures",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T2-05",
    term: 2,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "3",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T2-06",
    term: 2,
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
    code: "NST-G5-T3-01",
    term: 3,
    weeks: "3 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Stored energy in fuels",
    atpPages: "4",
    objectives: [
      { concept: "Fuels", text: "energy is stored in fuels (including food*)", atpPage: 4 },
      { concept: "Fuels", text: "we use fuels as sources of useful energy", atpPage: 4 },
      {
        concept: "Fuels",
        text: "everyday fuels that we use include coal, wood, petrol, paraffin, gas and candle wax",
        atpPage: 4,
      },
      {
        concept: "Fuels",
        text: "when we burn these fuels we get useful output energy such as heat and light",
        atpPage: 4,
      },
      {
        concept: "Burning fuels",
        text: "fuels need heat to set them alight, and air (oxygen) to keep on burning",
        atpPage: 4,
      },
      { concept: "Safety with fire", text: "fires can be a threat in our communities", atpPage: 4 },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T3-02",
    term: 3,
    weeks: "3 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Energy and electricity",
    atpPages: "4",
    objectives: [
      {
        concept: "Cells and batteries",
        text: "energy can be stored in torch cells and batteries",
        atpPage: 4,
      },
      {
        concept: "Cells and batteries",
        text: "a circuit is a system that transfers electrical energy to where it is needed",
        atpPage: 4,
      },
      {
        concept: "Mains electricity",
        text: "electricity from the power station is transferred in a circuit to our homes and back to the power station",
        atpPage: 4,
      },
      {
        concept: "Mains electricity",
        text: "a power station needs a source of energy",
        atpPage: 4,
      },
      {
        concept: "Mains electricity",
        text: "the source of energy in a power station can be a fuel such as coal** (The focus here is on coal-fired power stations. There are also other power stations such as hydro-electric and nuclear power stations)",
        atpPage: 4,
      },
      {
        concept: "Safety with electricity",
        text: "safety precautions should be taken when using electricity",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T3-03",
    term: 3,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Energy and movement",
    atpPages: "4",
    objectives: [
      {
        concept: "Elastic and springs",
        text: "we can make things move using stretched or twisted elastic and compressed springs",
        atpPage: 4,
      },
      {
        concept: "Elastic and springs",
        text: "when we stretch or twist elastic or compress a spring, we store energy in it",
        atpPage: 4,
      },
      {
        concept: "Elastic and springs",
        text: "when we release the elastic or spring again, we get movement energy",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T3-04",
    term: 3,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "4",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T3-05",
    term: 3,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "4",
    note: "Practical task/investigation\nTest",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T4-01",
    term: 4,
    weeks: "1½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Planet Earth",
    atpPages: "5",
    objectives: [
      {
        concept: "The Earth moves",
        text: "the Earth travels in an orbit (pathway) around the Sun",
        atpPage: 5,
      },
      {
        concept: "The Earth moves",
        text: "the Earth takes about 365 days to travel once around the Sun, this is called a year",
        atpPage: 5,
      },
      { concept: "The Earth moves", text: "the Earth spins on its own axis", atpPage: 5 },
      {
        concept: "The Earth moves",
        text: "the Earth takes about 24 hours to spin once, this is called a day",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T4-02",
    term: 4,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "The surface of the Earth",
    atpPages: "5",
    objectives: [
      {
        concept: "Rocks",
        text: "the surface of the Earth is called the crust, and consists of rocks (even under the oceans), and soil",
        atpPage: 5,
      },
      { concept: "Rocks", text: "soil, air, water and sunlight support life on Earth", atpPage: 5 },
      {
        concept: "Soil comes from rocks",
        text: "the land is made up of rocks, subsoil and topsoil",
        atpPage: 5,
      },
      { concept: "Soil comes from rocks", text: "soil supports life on Earth", atpPage: 5 },
      {
        concept: "Soil comes from rocks",
        text: "topsoil lies on the surface – topsoil is formed when rocks break into small grains over time",
        atpPage: 5,
      },
      {
        concept: "Soil types",
        text: "soil is usually a mixture of different types of soil grains in different proportions\n– sandy soil – has a high proportion of course sand grains\n– clayey soil – has a high proportion of fine grains of clay\n– loamy soil – has a mixture of sand, clay and other soil grains. Loamy soil also contains humus (decomposed compost)",
        atpPage: 5,
      },
      {
        concept: "Soil types",
        text: "the soil also has air, water, remains of dead organisms and very small living organisms in it",
        atpPage: 5,
      },
      {
        concept: "Soil types",
        text: "soil forms very slowly in nature – once topsoil is lost, it cannot be replaced, and thus we need to conserve it",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T4-03",
    term: 4,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Sedimentary rocks",
    atpPages: "5",
    objectives: [
      {
        concept: "Formation of sedimentary rock",
        text: "sedimentary rocks are formed over a very long time in the following way:\n– first, rocks break down into small grains\n– then, mud and sand is moved by wind and water\n– after that, mud and sand gets deposited in low lying areas\n– over time, new layers of mud and sand are deposited on top of existing layers\n– after a very long time, these layers become compacted and hardened and form sedimentary rock",
        atpPage: 5,
      },
      {
        concept: "Formation of sedimentary rock",
        text: "sedimentary rocks always have visible layers within the rock",
        atpPage: 5,
      },
      {
        concept: "Formation of sedimentary rock",
        text: "examples of sedimentary rock are shale, sandstone and limestone",
        atpPage: 5,
      },
      { concept: "Uses of sedimentary rock", text: "limestone is used to make cement", atpPage: 5 },
      {
        concept: "Uses of sedimentary rock",
        text: "sandstone and shale are used in buildings",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T4-04",
    term: 4,
    weeks: "2½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Fossils",
    atpPages: "5-6",
    objectives: [
      {
        concept: "Fossils in rock",
        text: "fossils are the remains of ancient plants and animals preserved in rock\n– fossils are found in some layers of sedimentary rock\n– fossils are evidence/a record of the history of life on Earth",
        atpPage: 5,
      },
      {
        concept: "Fossils in rock",
        text: "there are two main types of fossils; body and trace fossils",
        atpPage: 5,
      },
      {
        concept: "Body and trace fossils",
        text: "body fossils form from the hard parts of plant and animal bodies including teeth, bones, shells, stems, leaves and seeds",
        atpPage: 5,
      },
      {
        concept: "Body and trace fossils",
        text: "trace fossils form from traces left by animals including footprints, nests, eggs and droppings",
        atpPage: 6,
      },
      {
        concept: "Body and trace fossils",
        text: "some features of fossils resemble the features of plants and animals living today",
        atpPage: 6,
      },
      {
        concept: "Importance of South African fossils",
        text: "South Africa has a particularly rich fossil record of plants, animals and early humans",
        atpPage: 6,
      },
      {
        concept: "Importance of South African fossils",
        text: "important fossils found in South Africa include the Coelacanth and African dinosaurs",
        atpPage: 6,
      },
      {
        concept: "Importance of South African fossils",
        text: "the “Cradle of humankind” is one of the sites where important fossils of humankind have been found in South Africa",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T4-05",
    term: 4,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "6",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NST-G5-T4-06",
    term: 4,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "6",
    note: "Test",
    objectives: [],
    priorKnowledge: [],
  },
];

/** Strand headings, resources and informal assessment: for reviewers, not imported. */
export const WEEKLY_NOTES: WeeklyNote[] = [
  { term: 1, kind: "Strand heading", weeks: "Whole term", atpPage: 1, text: "Life and living" },
  {
    term: 2,
    kind: "Strand heading",
    weeks: "Whole term",
    atpPage: 3,
    text: "Matter and materials",
  },
  { term: 3, kind: "Strand heading", weeks: "Whole term", atpPage: 4, text: "Energy and change" },
  {
    term: 4,
    kind: "Strand heading",
    weeks: "Whole term",
    atpPage: 5,
    text: "Planet Earth and Beyond",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Plants and animals on Earth",
    atpPage: 1,
    text: "• Pictures of plants and animals",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Plants and animals on Earth",
    atpPage: 1,
    text: "• Identify different habitats in South Africa and some of the plants and animals that we find there\n• Describe and compare animals without bones to animals with bones\n• Describe interdependence between living and non-living things\n• Identify the interdependence between the animals and/or plants and the non-living things in their environment\n• Identify common characteristics of invertebrates and vertebrates",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Animal skeletons",
    atpPage: 1,
    text: "• Pictures and examples of animal skeletons/bones",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Animal skeletons",
    atpPage: 1,
    text: "• Identify the different types of skeletons\n• Use pictures of animals to identify the five groups of vertebrates and their common characteristics\n• Identify and describe different bones in a vertebrate skeleton and state the functions of each bone\n• Label a diagram of the human skeleton\n• Describe how different vertebrate animals move, including humans\n• Design, draw, make and evaluate a skeleton. Write a paragraph about the skeleton that you built to address what worked and what did not work. Your skeleton should have the following specifications: It must be three- dimensional, it must look realistic, it must have/show the basic parts, i.e. skull, backbone and ribs, and it must be strong and rigid so that it can stand on its own",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Skeletons as structures",
    atpPage: 1,
    text: "• Paper, drinking straws, wooden dowels or sticks (30 cm × 10 mm), sticky tape and metal paper fasteners",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Food chains",
    atpPage: 1,
    text: "• Pictures of various plants and animals",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Food chains",
    atpPage: 1,
    text: "• Describe how each living thing gets food and how energy is passed from one organism to the next\n• Sequence plants and animals to make up a proper food chain in which the energy is transferred from one organism to the next, with up to four organisms each, and describe their relationships\n• Draw a food chain using common plants and animals with at least one sentence next to, below, or above each arrow.\n• Classify animals according to their feeding relationships (as herbivores, omnivores, carnivores, scavengers or decomposers)\n• Identify predators and their prey\n• Explain the four stages in the life cycle of a",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Life cycles",
    atpPage: 2,
    text: "• Pictures of different stages in the development of various plants and animals",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Life cycles",
    atpPage: 2,
    text: "• flowering plant\n• Describe the different stages in the life cycle of an animal",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Metals and non-metals",
    atpPage: 3,
    text: "• Examples of metal objects such as copper wire, coins, nails, cooking pots or knives and forks\n• Examples of non-metal objects such as a piece of chalk, a pile of sand or a piece of coal",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Metals and non-metals",
    atpPage: 3,
    text: "• Revision: Grade 4: States of matter\n• Investigate, compare and record the properties of some metal objects (such as copper wire, coins, nails, cooking pots, knives and forks) and some non-metal objects (such as a piece of chalk, a stone, a pile of sand or a piece of coal)\n• Identify properties of metals (i.e., conducting electricity and conducting heat) and relate these properties to uses of metals.\n• Investigate ways to make old and dull metal objects shiny again\n• Investigate how rust occurs\n• Research and write about the properties and uses of metals from the home environment",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Uses of metals",
    atpPage: 3,
    text: "• Magnets and objects such as coins, iron filings, nails, drawing pins, paper clips or wire",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Processing materials",
    atpPage: 3,
    text: "• Materials and substances such as plaster of Paris (or Polyfilla), sand, gravel, cement, flour, ingredients to make dough, jelly powder, wet clay and straw",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Processing materials",
    atpPage: 3,
    text: "• Investigate reasons why we process materials\n• Describe, with examples, the properties of processed materials\n• Explain, with examples, the purpose of processing materials\n• Explain the difference between raw materials, natural materials and processed materials\n• Research the traditional processing methods that humans have been using to give materials more desirable properties",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Processed materials",
    atpPage: 3,
    text: "• Clay\n• Pictures and examples of objects made by weaving plant material",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Stored energy in fuels",
    atpPage: 4,
    text: "• Examples of substances including wood, coal, candle (wax), paraffin, peanut, a biscuit\n• Candles and different sized glass containers\n• Cells (batteries), lengths of wire, light bulbs",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Stored energy in fuels",
    atpPage: 4,
    text: "• Compare energy from various packaging for foods collected from home\n• Examine various fuels including wood, coal, candle (wax), paraffin, peanut, a biscuit. Burn three different fuels from above, and compare and describe the\n• input energy needed to make them burn\n• output energy obtained from the fuel\n• Investigate how long a candle will burn when covered with different sized glass containers (the candles will stop burning when all the oxygen is used up)\n• Write and draw about fires in our communities including causes, prevention and act out what action to take during a fire [This can be used as a possible project]",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Energy and electricity",
    atpPage: 4,
    text: "• Cells (batteries), lengths of wire and light bulbs",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Energy and electricity",
    atpPage: 4,
    text: "• Investigate the source of electricity in a torch\n• Compare the differences between batteries and cells\n• Explore and explain various ways of making a complete simple circuit\n• Draw simple circuit diagrams with correct symbols and labels\n• Use diagrams to trace and explain how the electricity comes from the power station to our homes/schools, including the power station, pylons, substations, electricity boxes, wall sockets, plugs and appliances such as a TV, kettle, stove, torch, radio, iron, fan/hair dryer and computer, etc.\n• Use pictures and illustrations to explain safety tips for using electricity",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Energy and movement",
    atpPage: 4,
    text: "• Elastic bands and compressed springs, a catapult, elastic powered aeroplanes, “jack- in-a-box”",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Energy and movement",
    atpPage: 4,
    text: "• Explain how stored energy can be changed into movement energy using elastic bands, a compressed metal spring, etc.\n• Investigate the different ways in which stored energy can be changed into movement energy using elastic bands, a compressed metal spring, etc.",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "Planet Earth",
    atpPage: 5,
    text: "• Pictures of the Earth showing its main features\n• Video clips\n• Pictures and models of the Earth, Moon, Sun and other planets\n• A light source such as a torch, lamp/candle",
  },
  {
    term: 4,
    kind: "Informal Assessment",
    weeks: "Planet Earth",
    atpPage: 5,
    text: "• Describe and identify the main features of the Earth\n• Draw or make models of the Earth\n• Demonstrate the Earth’s movement in its orbit around the Sun\n• Describe the Earth’s movement around its own axis\n• Identify the main elements (soil, air, water and sunlight) that support life on Earth\n• Identify and describe different soil types correctly\n• Explain the formation of sedimentary rock\n• Distinguish between body and trace fossils\n• Explain aspects of South Africa’s fossil record",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "The surface of the Earth",
    atpPage: 5,
    text: "• Samples of different types of soil\n• Measuring cylinders, funnels and filter paper and beakers\n• Seeds and rulers to measure length\n• Sandy soil\n• Clayey soil\n• Loamy soil\n• Stones\n• Dry plant material",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "Sedimentary rocks",
    atpPage: 5,
    text: "• Pictures and/or samples of sedimentary rock such as limestone and sandstone",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "Fossils",
    atpPage: 5,
    text: "• Pictures and/or samples of sedimentary rock\n• Play dough, clay, plaster of Paris and a variety of parts of plants and animals\n• Pictures of fossils\n• Information texts about South African fossils",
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
    area: "Bullet layout copied as printed",
    issue:
      'In "Animal types", "Movement" and "Food chains" the plan puts some items that read like sub-points on their own bullets (for example "some have bones (vertebrates)", "joints between the bones", "includes the transfer of energy..."). Each bullet is one objective, as printed.',
    where: "NST-G5-T1-01, -02, -04, ATP p.1",
  },
  {
    area: "Possible misprint",
    issue:
      '"sandy soil – has a high proportion of course sand grains": "course" is probably "coarse". Kept as printed.',
    where: "NST-G5-T4-02, ATP p.5",
  },
];
