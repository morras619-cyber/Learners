/**
 * Word-for-word transcription of the 2026 Annual Teaching Plan (ATP), Natural Sciences, Grade 7
 * (English), from docs/sources/2026_ATP_Natural_Sciences_Grade_7.pdf.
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
  documentName: "2026 Annual Teaching Plan: Natural Sciences: Grade 7",
  documentVersion: "2026 ATP",
  documentYear: 2026,
  documentFile: "docs/sources/2026_ATP_Natural_Sciences_Grade_7.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx",
  subject: "Natural Sciences",
  subjectCode: "NS",
  grade: 7,
};

const HOURS = "Not given in this ATP";

export const TOPICS: TopicRow[] = [
  {
    code: "NS-G7-T1-01",
    term: 1,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "The Biosphere",
    atpPages: "1",
    objectives: [
      {
        concept: "The concept of the biosphere",
        text: "the biosphere is where life exists and includes the lithosphere (soil and rocks), hydrosphere (water), and atmosphere (gases)",
        atpPage: 1,
      },
      {
        concept: "The concept of the biosphere",
        text: "it also includes all living organisms, and dead organic matter",
        atpPage: 1,
      },
      {
        concept: "The concept of the biosphere",
        text: "there are many different kinds of living things including plants, animals, microorganisms",
        atpPage: 1,
      },
      {
        concept: "The concept of the biosphere",
        text: "all living things can carry out all the seven life processes: nutrition (feeding), growth, reproduction, respiration (energy production), excretion, sensitivity (to the environment), movement",
        atpPage: 1,
      },
      {
        concept: "Requirements for sustaining life",
        text: "living things need energy, gases, water, soil and favourable temperatures",
        atpPage: 1,
      },
      {
        concept: "Requirements for sustaining life",
        text: "living things are suited (adapted) to the environment in which they live, such as fish have fins to move easily through water",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T1-02",
    term: 1,
    weeks: "3½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Biodiversity",
    atpPages: "1-2",
    objectives: [
      {
        concept: "Classification of living things",
        text: "plants, animals and microorganisms, and their habitats make up the total biodiversity of the Earth",
        atpPage: 1,
      },
      {
        concept: "Classification of living things",
        text: "living organisms are sorted and classified according to their shared characteristics",
        atpPage: 1,
      },
      {
        concept: "Classification of living things",
        text: "scientists have grouped the organisms into a classification system",
        atpPage: 1,
      },
      {
        concept: "Classification of living things",
        text: "the five main groups (called Kingdoms) of living organisms include Bacteria, Protista, Fungi, Plants and Animals",
        atpPage: 1,
      },
      {
        concept: "Classification of living things",
        text: "basic differences in processes such as movement, nutrition and reproduction, distinguishes plants from animals",
        atpPage: 1,
      },
      {
        concept: "Classification of living things",
        text: "Kingdoms are further subdivided into Phyla/Divisions, then Classes, then Families, then Orders, then Genera, and the smallest group is Species",
        atpPage: 1,
      },
      {
        concept: "Diversity of animals",
        text: "animals are classified as either vertebrates (animals with backbones) or invertebrates (animals without backbones)",
        atpPage: 1,
      },
      {
        concept: "Diversity of animals",
        text: "vertebrates are subdivided into five classes on the basis of distinguishing characteristics:\n– Fish\n– Amphibians\n– Reptiles\n– Birds\n– Mammals",
        atpPage: 1,
      },
      {
        concept: "Diversity of animals",
        text: "invertebrates are subdivided into the Phyla Arthropoda and Mollusca, on the basis of distinguishing characteristics",
        atpPage: 1,
      },
      {
        concept: "Diversity of animals",
        text: "arthropods have a hard outer covering (exoskeleton) and jointed legs, such as Insects (locust), Arachnids (spider), Crustaceans (crab)",
        atpPage: 1,
      },
      {
        concept: "Diversity of animals",
        text: "Molluscs are soft bodied animals such as snails\n[Note: Classification of all of the invertebrates is not required]",
        atpPage: 1,
      },
      {
        concept: "Diversity of plants",
        text: "plants are classified as plants with seeds (such as maize) or plants without seeds (such as ferns)",
        atpPage: 1,
      },
      {
        concept: "Diversity of plants",
        text: "plants with seeds are Angiosperms (flowering plants) and Gymnosperms (cone bearing plants such as the cycad)",
        atpPage: 1,
      },
      {
        concept: "Diversity of plants",
        text: "plants can produce their seeds in flowers (Angiosperms) or in cones (Gymnosperms)",
        atpPage: 2,
      },
      {
        concept: "Diversity of plants",
        text: "Angiosperms consist of two major groups, dicotyledons and monocotyledons. These groups differ with respect to their roots, stems, leaves, flowers, fruits and seeds\n[Note: Emphasise local and other South African examples]",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T1-03",
    term: 1,
    weeks: "3½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Sexual Reproduction",
    atpPages: "2-3",
    objectives: [
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "seeds are produced in flowers, which are the sexual organs of Angiosperms",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "the components of a flower usually include:\n– male structures called stamens for producing pollen (containing male sex cells)\n– female structures called stigma (for receiving pollen), style and ovary (for producing female sex cells)\n– petals (for attracting pollinators)\n– sepals (for protecting the flower bud)",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "pollination and fertilisation are essential processes for flowers to produce seeds",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "pollination is the transfer of pollen between plants of the same species for the purpose of fertilisation",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "wind and water can facilitate pollination",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "pollination can also be aided by pollinators such as insects, birds, mammals",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "flowers have special adaptations to promote pollination, such as large colourful petals, scent and sweet nectar to attract insects and birds",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "pollinators play an important role in the production of food crops (such as maize) for humans",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "fertilisation is the fusion of the male and female sex cells to produce seeds",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "during fertilization the following happens: each mature pollen grain contains two male sex cells. When the pollen attaches to the stigma of a flower from the same species, the pollen produces a pollen tube, which grows down the neck of the style, transporting the male sex cells to the ovule. Within the embryo sac of the ovule, one male sex cell fertilizes the egg, which develops into a seed. The other male sex cell unites with two cells in the embryo sac and this results in the development of the endosperm, the starchy food that feeds the developing seed. The ovary enlarges and becomes a fruit.",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "the seeds are contained in fruit",
        atpPage: 2,
      },
      {
        concept: "Sexual reproduction in Angiosperms",
        text: "fruits and seeds are dispersed in various ways",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "the main purpose of reproduction is for the sperm (male sex cell) and egg (female sex cell) to combine, develop and produce a baby",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "puberty is the stage in the human life cycle when sexual organs mature for reproduction",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "humans also experience drastic physical and emotional changes during this stage",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "the male reproductive organs include the penis and the testis (produces sperm cells)",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "the female reproductive organs include the vagina, uterus, ovaries (contain egg cells/ ova)",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "fertilisation is a process when the sperm fuses with the egg",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "the uterus develops a thick layer of blood in preparation for a fertilised egg",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "if fertilisation does not take place, menstruation occurs. The thick layer of blood breaks down and is released through the vagina",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "if fertilisation takes place, the fertilised egg is embedded (implanted) in the blood lining of the uterus. This leads to pregnancy.",
        atpPage: 2,
      },
      {
        concept: "Human Reproduction",
        text: "pregnancy can be prevented by using contraceptives such as condoms to prevent the sperm reaching the egg",
        atpPage: 3,
      },
      {
        concept: "Human Reproduction",
        text: "condoms also prevent the transmission of HIV/AIDS and other STDs (sexually transmitted diseases), if used effectively\n[Note: It is important that learners understand that early sexual activity can have serious consequences. Learners need to know enough about this topic to be able to make informed decisions and responsible choices]",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T1-04",
    term: 1,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "Variation",
    atpPages: "3",
    objectives: [
      {
        concept: "Variations exist within a species",
        text: "a species is a category within the classification system. Living things of the same type belong to the same species. For example, humans are one species and dogs are another species",
        atpPage: 3,
      },
      {
        concept: "Variations exist within a species",
        text: "individuals of the same species can reproduce to make more individuals of the same species",
        atpPage: 3,
      },
      {
        concept: "Variations exist within a species",
        text: "all people are human (Homo sapiens) and belong to the same species",
        atpPage: 3,
      },
      {
        concept: "Variations exist within a species",
        text: "differences between living things of the same species is called variation",
        atpPage: 3,
      },
      {
        concept: "Variations exist within a species",
        text: "variation amongst humans can be inherited. Some inherited characteristics are height and tongue-rolling",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T1-05",
    term: 1,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "3",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T1-06",
    term: 1,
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
    code: "NS-G7-T2-01",
    term: 2,
    weeks: "1½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Introduction to the Periodic Table of Elements",
    atpPages: "4",
    objectives: [
      {
        concept: "Arrangement of elements on the Periodic Table",
        text: "the Periodic Table of Elements is a classification system for the elements which make up matter and materials in the world [an element is a pure substance which cannot be broken down further]",
        atpPage: 4,
      },
      {
        concept: "Arrangement of elements on the Periodic Table",
        text: "the Periodic Table was devised by Dmitri Mendeleev in the 1860s. He arranged the elements according to their properties in a table format",
        atpPage: 4,
      },
      {
        concept: "Arrangement of elements on the Periodic Table",
        text: "the elements of the Periodic Table are arranged into three main categories; metals, semi-metals and non-metals:\n– metals are arranged on the left hand side of the table\n– non-metals are found on the far right hand side of the table\n– semi-metals are found in the region between metals and nonmetals",
        atpPage: 4,
      },
      {
        concept: "Arrangement of elements on the Periodic Table",
        text: "each element has its own name, symbol, atomic number and position on the Periodic Table",
        atpPage: 4,
      },
      {
        concept: "Some properties of metals, semi-metals and non-metals",
        text: "metals are usually shiny, ductile and malleable, solid (except mercury) and have high melting and boiling points",
        atpPage: 4,
      },
      {
        concept: "Some properties of metals, semi-metals and non-metals",
        text: "non-metals have a variety of different properties (depending on whether they are solids or gases)",
        atpPage: 4,
      },
      {
        concept: "Some properties of metals, semi-metals and non-metals",
        text: "semi-metals are solids and have some properties of metals and some properties of non-metal",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T2-02",
    term: 2,
    weeks: "2½ weeks",
    hours: HOURS,
    kind: "topic",
    title: "Properties of Materials",
    atpPages: "4",
    objectives: [
      {
        concept: "Physical properties of materials",
        text: "properties of materials determine their suitability for a particular use such as: (refer to Grade 5 Energy & Change)\n– boiling and melting points\n– electrical conductivity\n– heat conductivity",
        atpPage: 4,
      },
      {
        concept: "Physical properties of materials",
        text: "the boiling point of a substance is the temperature at which the liquid starts boiling (boiling is a rapid change in state from a liquid state to a gas state)",
        atpPage: 4,
      },
      {
        concept: "Physical properties of materials",
        text: "other factors (such as cost, colour and texture) are also taken into account when using materials",
        atpPage: 4,
      },
      {
        concept: "Impact on the environment",
        text: "the production and/or use of materials such as metals, plastics and fuels has an impact on the environment",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T2-03",
    term: 2,
    weeks: "3 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Separating Mixtures",
    atpPages: "4-5",
    objectives: [
      {
        concept: "Mixtures",
        text: "a mixture is made up of two or more substances or materials that have different physical properties. Where the properties differ, the substances can be separated",
        atpPage: 4,
      },
      {
        concept: "Methods of physical separation",
        text: "the physical properties of the materials in a mixture determine the separating method to be used",
        atpPage: 4,
      },
      {
        concept: "Methods of physical separation",
        text: "some methods used to separate materials include hand sorting (separating sheep wool from thorns), sieving (separating stones from sand), filtration (separating sand from water) (refer to Grade 6 Matter & Materials)",
        atpPage: 4,
      },
      {
        concept: "Methods of physical separation",
        text: "additional methods include\n– using a magnet (separating iron from sand)\n– evaporation (retrieving salt from sea water)\n– distillation (retrieving pure water from sea water). Distillation always involves boiling and condensation [change from gas to a liquid]\n– chromatography (separating different colour pigments from one colour pigment, such as black",
        atpPage: 4,
      },
      {
        concept: "Sorting and recycling materials",
        text: "it is every person’s responsibility to dispose of waste in a proper way",
        atpPage: 5,
      },
      {
        concept: "Sorting and recycling materials",
        text: "only certain materials are suitable for recycling, such as metals, plastics and glass. Organic waste can be made into compost. Material which cannot be recycled has to be dumped",
        atpPage: 5,
      },
      {
        concept: "Sorting and recycling materials",
        text: "local authorities have systems for sorting and disposing of waste materials",
        atpPage: 5,
      },
      {
        concept: "Sorting and recycling materials",
        text: "there are negative consequences associated with poor waste management such as pollution of water, soil and the environment; health hazards and diseases; blockage of sewage and water drainage systems; waste of land used for landfills; wastage of valuable materials which could be recycled",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T2-04",
    term: 2,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Acids, Bases, and Neutrals",
    atpPages: "5",
    objectives: [
      {
        concept: "Tastes of substances",
        text: "the human tongue can sense four different tastes, salty, sweet, sour and bitter [There is a survival advantage to being able to distinguish these tastes, such as selecting a ripe apple which usually tastes sweet, but discarding an unripe one which tastes sour]\n[Note: not all substances are safe to taste]",
        atpPage: 5,
      },
      {
        concept: "Properties of acids, bases and neutrals",
        text: "acids and bases are an important group of chemicals",
        atpPage: 5,
      },
      {
        concept: "Properties of acids, bases and neutrals",
        text: "many foods and household chemicals can be classified as acids, bases, or neutrals depending on their properties",
        atpPage: 5,
      },
      {
        concept: "Properties of acids, bases and neutrals",
        text: "acids (such as lemon and other fruit juices, vinegar, tartaric acid, swimming pool acid) have the following properties\n– taste sour\n– feel rough on the skin\n– many are dangerous to taste or feel (are corrosive)",
        atpPage: 5,
      },
      {
        concept: "Properties of acids, bases and neutrals",
        text: "bases (such as bicarbonate of soda, washing powder, most soaps, bleach and household cleaners) have the following properties\n– taste bitter\n– feel slippery on the skin\n– many are dangerous to taste or feel (are corrosive)\n[soluble bases are called alkaline/s]",
        atpPage: 5,
      },
      {
        concept: "Properties of acids, bases and neutrals",
        text: "neutrals (such as pure water, salt solution, sugar solution, cooking oil) are neither acids nor bases",
        atpPage: 5,
      },
      {
        concept: "Acid-base indicators",
        text: "red and blue litmus paper can be used to test/indicate whether a substance is an acid, a base or a neutral\n– red litmus paper remains red in an acid and a neutral, but turns blue in a base\n– blue litmus paper remains blue in a base and a neutral, but turns red in an acid",
        atpPage: 5,
      },
      {
        concept: "Acid-base indicators",
        text: "we always use both red and blue litmus to test a substance",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T2-05",
    term: 2,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "5",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T2-06",
    term: 2,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "5",
    note: "Practical task/investigation\nTest",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T3-01",
    term: 3,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "Sources of Energy",
    atpPages: "6",
    objectives: [
      {
        concept: "Renewable and non-renewable sources of energy",
        text: "energy is needed to make everything work, move or live",
        atpPage: 6,
      },
      {
        concept: "Renewable and non-renewable sources of energy",
        text: "a source of energy has energy stored waiting to be used, or energy that is needed to make something happen\n– non-renewable sources of energy cannot be replenished once used, such as fossil fuels (coal, oil, natural gas) and nuclear fuels (such as uranium)\n[Links to Planet Earth and Beyond Grade 7 term 4]",
        atpPage: 6,
      },
      {
        concept: "Renewable and non-renewable sources of energy",
        text: "renewable sources of energy are continually replenished, such as hydro power, wind, sunlight, biofuel (wood)",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T3-02",
    term: 3,
    weeks: "2 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Potential & Kinetic Energy",
    atpPages: "6",
    objectives: [
      {
        concept: "Potential energy",
        text: "potential energy is energy that is stored in a system, such as in a stretched rubber band, a weight balanced on the edge of a table, a cell (battery), fuel",
        atpPage: 6,
      },
      {
        concept: "Potential energy",
        text: "there is also potential energy in food [all energy is measured in a unit called the joule (J)]. The energy content in foods is usually labelled on food packaging [Note: definition and calculation of joules is NOT required]",
        atpPage: 6,
      },
      {
        concept: "Kinetic energy",
        text: "kinetic energy is the energy that a body has when it is moving, such as when a rubber band snaps back, a weight falls off a table, wind blows, water falls, a vehicle moves, current flows through a circuit (electricity)",
        atpPage: 6,
      },
      {
        concept: "Potential and kinetic energy in systems",
        text: "potential and kinetic energy are involved in\n– mechanical systems\n– thermal (heating) systems\n– electrical systems\n– biological systems\n[a system is a set of parts working together]",
        atpPage: 6,
      },
      {
        concept: "Law of conservation of energy",
        text: "energy can neither be created nor destroyed but can be converted from one form to another",
        atpPage: 6,
      },
      {
        concept: "Law of conservation of energy",
        text: "energy can be transferred in a system when different parts of the system interact with one another and cause changes [Approach should be to provide learners with examples rather than a definition]",
        atpPage: 6,
      },
      {
        concept: "Law of conservation of energy",
        text: "energy can also be transferred from one system to another such as from an electrical system to a mechanical system in a motor",
        atpPage: 6,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T3-03",
    term: 3,
    weeks: "3 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Heat Transfer",
    atpPages: "6-7",
    objectives: [
      {
        concept: "Heating as a transfer of energy",
        text: "heating is a process in which energy is transferred from a hotter body to cooler body",
        atpPage: 6,
      },
      {
        concept: "Heating as a transfer of energy",
        text: "the energy transfer continues until both bodies are at the same temperature",
        atpPage: 6,
      },
      {
        concept: "Heating as a transfer of energy",
        text: "heat is transferred in three ways by:\n– conduction\n– convection\n– radiation",
        atpPage: 6,
      },
      {
        concept: "Conduction",
        text: "is the transfer of heat between solid objects that are in direct physical contact with each other",
        atpPage: 6,
      },
      {
        concept: "Conduction",
        text: "heat “travels” from the source of heat through the object, or from one object to another by conduction",
        atpPage: 6,
      },
      {
        concept: "Conduction",
        text: "metals are conductors of heat. Some metals conduct heat better than others",
        atpPage: 6,
      },
      {
        concept: "Conduction",
        text: "good conductors are used for making things such as cooking pots",
        atpPage: 7,
      },
      {
        concept: "Conduction",
        text: "other materials prevent/slow down conduction of heat, and are called insulators of heat (such as plastics and wood). These are generally poor conductors of heat",
        atpPage: 7,
      },
      {
        concept: "Convection",
        text: "is the transfer of heat from one place to another by the movement of liquid or gas particles\n– air and water expand when heated and the particles move upwards. When cooled they move down again. This is called a convection current",
        atpPage: 7,
      },
      {
        concept: "Radiation",
        text: "radiation is the transfer of heat and does not require physical contact or movement of particles",
        atpPage: 7,
      },
      {
        concept: "Radiation",
        text: "the heat from the Sun travels mainly by radiation across empty space to the Earth",
        atpPage: 7,
      },
      {
        concept: "Radiation",
        text: "shiny surfaces (such as silver) are good reflectors of radiant heat and dark surfaces (such as black) absorb heat energy (links to Light in Grade 8 and FET)",
        atpPage: 7,
      },
      {
        concept: "Radiation",
        text: "radiation heats up dark surfaces more quickly (absorb heat) than it heats up shiny surfaces (reflect heat)",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T3-04",
    term: 3,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "Insulation and Energy Saving",
    atpPages: "7",
    objectives: [
      {
        concept: "Using insulating materials",
        text: "heat can be ‘lost’ through conduction, convection and radiation from our bodies and objects such as electric geysers,",
        atpPage: 7,
      },
      {
        concept: "Using insulating materials",
        text: "heat can also be gained through radiation, conduction and convection, for example in solar water heaters",
        atpPage: 7,
      },
      {
        concept: "Using insulating materials",
        text: "people use insulating materials to help minimise heat loss in winter or heat gain in summer",
        atpPage: 7,
      },
      {
        concept: "Using insulating materials",
        text: "insulating materials slow down heat transfer (heat loss or gain) through conduction, convection and radiation. Insulators are used:\n– for making things such as “cool boxes”\n– in the ceilings of buildings,\n– for clothing (such as coats, jerseys, woolly hats) and blankets",
        atpPage: 7,
      },
      {
        concept: "Using insulating materials",
        text: "conservation of heat energy in homes and buildings can be improved by minimising heat loss in winter and heat gain in summer",
        atpPage: 7,
      },
      {
        concept: "Using insulating materials",
        text: "many indigenous, traditional homes and technologies in South Africa are designed for our climate and to be energy efficient",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T3-05",
    term: 3,
    weeks: "1 week",
    hours: HOURS,
    kind: "topic",
    title: "Energy Transfer to Surroundings",
    atpPages: "7",
    objectives: [
      {
        concept: "Useful and ‘wasted’ energy",
        text: "systems such as appliances, tools, vehicles, machines provide useful energy outputs",
        atpPage: 7,
      },
      {
        concept: "Useful and ‘wasted’ energy",
        text: "some energy that is transferred in a system can escape to the surrounding environment as ‘wasted energy’",
        atpPage: 7,
      },
      {
        concept: "Useful and ‘wasted’ energy",
        text: "the output energy in a system is always less than the input energy, because some of the energy escapes to the surroundings",
        atpPage: 7,
      },
      {
        concept: "Useful and ‘wasted’ energy",
        text: "‘wasted’ energy can escape in the form of heat and/or sound\n– sound is an example of ‘wasted’ energy in an electric drill, food processor, hair dryer",
        atpPage: 7,
      },
      {
        concept: "Useful and ‘wasted’ energy",
        text: "heat is an example of ‘wasted’ energy in a candle, lamp, engine",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T3-06",
    term: 3,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "7",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T3-07",
    term: 3,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "7",
    note: "Project\nTest",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T4-01",
    term: 4,
    weeks: "4 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Relationship of the Sun to the Earth",
    atpPages: "8",
    objectives: [
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "the Sun radiates heat and light in all directions",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "the Earth receives energy from the Sun in the form of heat and light (solar energy)",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "the Earth spins on its axis once per day",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "the Earth’s axis is an imaginary line that goes through the centre of the Earth from the north pole to the south pole",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "the Earth’s axis is not vertical, it is tilted from the vertical by an angle of 23,5º",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "the tilt of the Earth’s axis does not change as the Earth orbits around the Sun",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "due to the tilt of the Earth, the intensity of the solar energy (amount per unit area) that reaches different parts of the Earth changes through the year",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "differing intensities of solar energy reaching the southern and northern hemispheres through the year lead to the four seasons",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "when the solar energy falls more directly on the southern hemisphere, the solar energy is spread over a smaller area and it is summer in the southern hemisphere",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "when the solar energy falls obliquely (at an extreme angle) on the southern hemisphere, the solar energy is spread over a wider area and it is winter in the southern hemisphere",
        atpPage: 8,
      },
      {
        concept: "Solar energy and the Earth’s seasons",
        text: "the length of the day also depends upon the season. In summer, days are longer than in winter. This is also caused by the tilt of the Earth’s axis.",
        atpPage: 8,
      },
      {
        concept: "Solar energy and life on Earth",
        text: "plants absorb light from the Sun and produce energy containing food (refer to Grade 8)",
        atpPage: 8,
      },
      {
        concept: "Solar energy and life on Earth",
        text: "all plants and animals depend on this process for their energy (refer to Grade 8)",
        atpPage: 8,
      },
      {
        concept: "Solar energy and life on Earth",
        text: "the Sun’s energy sustains all life on Earth",
        atpPage: 8,
      },
      {
        concept: "Stored solar energy",
        text: "dead plants and animals can eventually form coal, oil or gas (fossil fuels) after millions of years",
        atpPage: 8,
      },
      {
        concept: "Stored solar energy",
        text: "this happens when:\n– the remains of dead plants and animals are covered by layers of mud and soil\n– the layers press down on these remains\n– more layers lead to increased pressure\n– increased pressure, over long periods of time, changes these remains into coal, oil or gas",
        atpPage: 8,
      },
      {
        concept: "Stored solar energy",
        text: "the coal, oil and gas store energy from the Sun that was absorbed by plant s millions of years ago",
        atpPage: 8,
      },
      {
        concept: "Stored solar energy",
        text: "humans are using this store of energy (coal, oil and gas) faster than it is being formed (non- renewable resource)",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T4-02",
    term: 4,
    weeks: "4 weeks",
    hours: HOURS,
    kind: "topic",
    title: "Relationship of the Moon to the Earth",
    atpPages: "8-9",
    objectives: [
      {
        concept: "Relative positions",
        text: "the Moon revolves around the Earth in its orbit",
        atpPage: 8,
      },
      {
        concept: "Gravity",
        text: "gravity is the tendency of all objects to attract (pull) each other",
        atpPage: 8,
      },
      {
        concept: "Gravity",
        text: "the pull of gravity depends on how much mass each object has and how far apart they are\n– more massive objects exert a stronger pull than smaller objects over the same distance\n– for objects of the same mass, the closer they are to each other, the stronger is the pull of gravity between them",
        atpPage: 8,
      },
      {
        concept: "Gravity",
        text: "the Earth is held in its orbit around the Sun by the pull of the Sun’s gravity",
        atpPage: 8,
      },
      {
        concept: "Gravity",
        text: "the Moon is held in its orbit around the Earth by the pull of the Earth’s gravity",
        atpPage: 8,
      },
      { concept: "Gravity", text: "the Moon also has its own gravity", atpPage: 9 },
      {
        concept: "Tides",
        text: "tides are the predictable, repeated rise and fall of sea and ocean levels",
        atpPage: 9,
      },
      {
        concept: "Tides",
        text: "tides on Earth are caused mainly by the gravity of the Moon",
        atpPage: 9,
      },
      {
        concept: "Tides",
        text: "the gravity of the Moon pulls on the water in the seas and oceans on Earth",
        atpPage: 9,
      },
      {
        concept: "Tides",
        text: "this pull causes the Earth to experience high and low tides in the oceans. There are usually two high tides and two low tides over a day and a night",
        atpPage: 9,
      },
      {
        concept: "Tides",
        text: "when the Moon is aligned with (in line with) the Sun (at Full Moon and New Moon), the Sun’s gravity adds to the Moon’s gravity. This causes higher than usual high tides and extra-low low tides (spring tides)",
        atpPage: 9,
      },
      {
        concept: "Tides",
        text: "tides sustain unique shoreline ecosystems between the high and low water levels\n[an ecosystem is a community of living organisms and their interaction with the environment]",
        atpPage: 9,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T4-03",
    term: 4,
    weeks: "1 week",
    hours: HOURS,
    kind: "revision",
    title: "Remediation, revision and consolidation",
    atpPages: "9",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "NS-G7-T4-04",
    term: 4,
    weeks: "Not given in this ATP",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT)",
    atpPages: "9",
    note: "Practical task/investigation\nTest",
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
    atpPage: 4,
    text: "Matter and materials",
  },
  { term: 3, kind: "Strand heading", weeks: "Whole term", atpPage: 6, text: "Energy and change" },
  {
    term: 4,
    kind: "Strand heading",
    weeks: "Whole term",
    atpPage: 8,
    text: "Planet Earth and beyond",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "The Biosphere",
    atpPage: 1,
    text: "• Reference materials\n• Pictures and/or video clips of Earth and its biosphere\n• Seeds, soil and containers to grow seeds, rulers or measuring tapes",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "The Biosphere",
    atpPage: 1,
    text: "• Describe the components of Earth’s biospheres and identify living organisms found in each sphere\n• Investigate conditions required to sustain life such as light and water for the growth of seedlings\n• Germinate seeds and grow the seedlings under different conditions. Observe, draw and record the stages in the life cycle by measuring the height of the plant as it grows and record observations in diagrams, tables and graphs",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Biodiversity",
    atpPage: 1,
    text: "• Selection of pictures, photographs or drawings of vertebrates and invertebrates • Reference materials\n• Selection of plants collected in and around the school property\n• Magnifying lenses\n• Live or preserved specimens",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Biodiversity",
    atpPage: 1,
    text: "• Distinguishing characteristics of the 5 classes of vertebrates\n• Identify the distinguishing characteristics of the five (5) classes of vertebrates\n• Identify the distinguishing characteristics of the four (4) groups (classes /phyla) of invertebrates by observing and describing the land snail",
  },
  {
    term: 1,
    kind: "Resources to Enhance Learning",
    weeks: "Sexual Reproduction",
    atpPage: 2,
    text: "• A variety of plant specimens\n• Soil\n• Containers to grow plants\n• Seeds (such as beans and maize)\n• Rulers or measuring tapes",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Sexual Reproduction",
    atpPage: 2,
    text: "• Identify and describe the observable differences between angiosperms and gymnosperms\n• Identify and describe the observable differences between monocotyledons and dicotyledons\n• Identify, draw and describe the components of a flower\n• Compare the structure of a variety of flowers, how they are adapted to promote pollination and the methods of pollination\n• Identify different fruits and describe their methods of seed dispersal\n• Define the terms puberty, menstruation, fertilization, pregnancy and contraception",
  },
  {
    term: 1,
    kind: "Informal Assessment",
    weeks: "Variation",
    atpPage: 3,
    text: "• collect information (data) about the height of learners in the class and show the results as a bar graph\n• record information about how many learners are able (or not) to roll their tongues",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Introduction to the Periodic Table of Elements",
    atpPage: 4,
    text: "• Periodic tables\n• Three colours of pencils/crayons",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Introduction to the Periodic Table of Elements",
    atpPage: 4,
    text: "• Identify the names and symbols of the first 20 elements of the periodic table [learners need NOT memorise the atomic number of each element]\n• Identify metals, semi-metals, and non-metals on the periodic table of elements\n• Discuss the arrangement of elements in the Periodic Table of Elements",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Properties of Materials",
    atpPage: 4,
    text: "• Selection of materials for example: Paper, cardboard, copper wire, wood, rubber, plastic, stone/clay, brick, glass, aluminium foil, wax paper, rope/string\n• Heat sources\n• Tripod stands, gauze and glass containers\n• Thermometers",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Properties of Materials",
    atpPage: 4,
    text: "• Measure the temperature of water as it heats up to boiling point, draw accurate line graphs, understand, and explain the results",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Separating Mixtures",
    atpPage: 4,
    text: "• Measuring cylinders, funnels, filter paper, beakers, evaporating dish, salt, food colouring\n• Sieves\n• Filter paper\n• Funnel\n• Glass or plastic jars\n• Magnets\n• Iron or metal filings (or coins)\n• Sugar/salt\n• Heat source\n• Liebig condenser (if available) or test tubes, stoppers and glass and rubber tubes\n• Black ink\n• Koki colours\n• Methylated spirits\n• Containers, beakers, ice cream sticks for stirring, measuring spoons, hot water, salt (coarse and fine)",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Separating Mixtures",
    atpPage: 4,
    text: "• Explain the separation processes correctly and write about how to separate and collect sand, iron filings, salt, ethanol, and water from a mixture\n• Design and explaining about the best ways to separate and collect all the materials from a mixture\n• List and explain the following methods of separation: filtration, sieving, magnetism, evaporation, distillation & chromatography\n• Discuss practical applications of each of the methods of separation in daily life and environmental contexts (e.g. recycling, water purification)",
  },
  {
    term: 2,
    kind: "Resources to Enhance Learning",
    weeks: "Acids, Bases, and Neutrals",
    atpPage: 5,
    text: "• Red litmus paper\n• Blue litmus paper\n• Glass containers\n• Liquids such as: tea, rooibos, coffee, milk, fruit juices, fizzy drinks\n• Household substances such as: vinegar, tartaric acid, lemon, antacids, shampoo, soap, bicarbonate of soda, liquid soap",
  },
  {
    term: 2,
    kind: "Informal Assessment",
    weeks: "Acids, Bases, and Neutrals",
    atpPage: 5,
    text: "• Classify several common beverages/household substances into acids or bases or neutrals using an indicator\n• Investigate common beverages to determine whether they are acids, bases or neutrals (such as water, tea and rooibos, coffee, milk, fruit juices, fizzy drinks)\n• Investigate a range of household substances (such vinegar, tartaric acid, aspirin, antacids’ shampoo, soap’ bicarbonate of soda, salt water, sugar water, liquid soap) to test whether they are acids, bases or neutrals. Record results on a table and draw conclusions",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Sources of Energy",
    atpPage: 6,
    text: "• Reference materials\n• Pictures and reading texts about non- renewable and renewable sources of energy\n• Rubber bands\n• Various food packaging with labels showing energy content\n• Scissors, paper, rulers\n• Candles, cans\n• Cells (batteries), conducting wire, motors, torch bulbs, buzzers",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Sources of Energy",
    atpPage: 6,
    text: "• Classify the energy sources as either renewable or non-renewable\n• Discuss the advantages of using nuclear fuels instead of fossil fuels",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Potential & Kinetic Energy",
    atpPage: 6,
    text: "• Find the energy content in different foods, by reading the labels on food packing\n• Investigate energy in: - mechanical systems such as – a cricket ball hit a ball. - thermal system – such a candle heating a can of water - electrical systems – such as a cell/battery in a circuit activating a motor/buzzer/light bulb - Biological system such as a horse eats a plant",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Heat Transfer",
    atpPage: 6,
    text: "• Video clips from the internet to show conduction, convection and radiation\n• Spirit/Bunsen burner\n• Steel, brass, aluminium and Iron rods\n• Styrofoam\n• Wood\n• Plastic\n• Wax or Vaseline\n• Drawing pins\n• Heat conducting tins (if available)\n• Wristwatch with a second hand/stopwatch\n• Food colouring or crystal of potassium permanganate\n• Glass/transparent plastic container\n• Candles\n• Shiny silver surfaces (wrapped by aluminium foil)\n• Matt black surfaces (painted matt black)\n• Thermometers\n• Cardboard or paper and glue",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Heat Transfer",
    atpPage: 6,
    text: "• Identifying energy transfers in mechanical systems\n• Investigate the energy transfers when boiling water\n• Investigate which surfaces absorb the most radiation\n• Investigate which are the best insulating material\n• Investigate heat conduction using various metals such as aluminium, steel, brass, iron rods and compare their rates of conduction. Identify variables that could affect the findings. [attach a pin to one end of each rod with Vaseline. Heat the other end of the rod in a water bath of hot water and record the time of how long it takes for the pin to fall off]. Draw a bar graph to show the results",
  },
  {
    term: 3,
    kind: "Resources to Enhance Learning",
    weeks: "Insulation and Energy Saving",
    atpPage: 7,
    text: "• Pictures/diagrams of solar water heaters\n• Video clips from internet\n• Thermometers\n• Insulating materials such as Styrofoam, newspaper, plastic and glass containers, ice\n• Cooking pot (or container), cardboard box to make a “hotbox”, insulation materials such as paper, fabric, cushions, blankets\n• Materials to build a model of a house\n• Insulating materials\n• Pictures or examples of tools/appliances such as electric drill, electric iron, kettle, food mixer",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Insulation and Energy Saving",
    atpPage: 7,
    text: "• Investigate different insulating materials such as Styrofoam, newspaper, plastic, glass by how well they keep hot objects (such as a cup of hot tea or prevent cold objects such as ice from heating up. Measure the temperature loss or gain and record results. Sequence the insulators from very good to poor\n• Discuss energy-saving strategies such as geyser blankets, ceiling insulation etc\n• Thermal lunchbox challenge – learners design and test a lunchbox that keeps food warm using insulating materials",
  },
  {
    term: 3,
    kind: "Informal Assessment",
    weeks: "Energy Transfer to Surroundings",
    atpPage: 7,
    text: "• Research the wasted energy from different machines and appliances such as : a car which waste about 65% of the energy from fuel in the form of heat & power station which waste about 50% of the energy from burning coal to the surrounding",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "Relationship of the Sun to the Earth",
    atpPage: 8,
    text: "• Reference materials\n• Globe/ball\n• Torch\n• Pictures and video clips from the internet of the Sun and showing: - the Earth’s passage around the Sun - the changing amounts of solar energy reaching different parts of the Earth through the year\n• Pictures and video clips from the internet of: - the Sun and\n• how coal, oil and gas are formed from the Sun’s energy",
  },
  {
    term: 4,
    kind: "Informal Assessment",
    weeks: "Relationship of the Sun to the Earth",
    atpPage: 8,
    text: "• Investigate the direct and indirect light and its effects on temperature\n• Investigate what would happen if the Sun's rays are blocked from reaching Earth\n• Explain the flow of energy from the Sun to Earth",
  },
  {
    term: 4,
    kind: "Resources to Enhance Learning",
    weeks: "Relationship of the Moon to the Earth",
    atpPage: 8,
    text: "• Ball and rope or string\n• Video clips from the internet showing: - The Moon in orbit around the Earth - The Moon’s gravity results in ocean tides on Earth - Full Moon and new Moon cause spring tides\n• Pictures and texts about shoreline ecosystems\n• Reference materials on significant discoveries relating to astronomy",
  },
  {
    term: 4,
    kind: "Informal Assessment",
    weeks: "Relationship of the Moon to the Earth",
    atpPage: 8,
    text: "• Draw a diagram which shows the flow of energy from the Sun through to the formation of fossil fuels like coal, oil and gas\n• Demonstrate the pull of gravity by swinging a ball attached to the rope/string in a circular motion\n• Use diagrams to explain the effects of the Moon’s gravity on the Earth\n• Explain the effects of the Moon’s gravity on ecosystem on Earth",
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
    area: "Teacher notes kept",
    issue:
      'Notes in square brackets (such as "[Note: Classification of all of the invertebrates is not required]") are kept with the objective they follow, on a new line.',
    where: "Objectives sheet: search for [",
  },
  {
    area: "Possible misprint",
    issue:
      'The last sub-point under "additional methods include" ends mid-sentence: "chromatography (separating different colour pigments from one colour pigment, such as black". Copied as printed.',
    where: "NS-G7-T2-03, ATP p.5",
  },
  {
    area: "Sensitive topic",
    issue:
      'Term 1 "Sexual Reproduction" includes human reproduction, puberty and contraception, as printed in the plan. Please decide how (or whether) children should see these objectives in the app.',
    where: "NS-G7-T1-03, ATP p.2-3",
  },
];
