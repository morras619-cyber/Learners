/**
 * Word-for-word transcription of the 2026 Annual Teaching Plan (ATP), Mathematics, Grade 4
 * (English), from docs/sources/2026_ATP_Mathematics_Grade_4.pdf.
 *
 * RULES FOR THIS FILE
 * - Text is copied exactly as printed, including spelling (Recognise/Recognize), capitals and
 *   the ATP's own typos. Do NOT reword. Sub-points are kept on new lines starting with "– ".
 * - Every row cites the ATP page it is printed on.
 * - CAPS references point to the 2011 CAPS Mathematics Intermediate Phase document, using the
 *   page numbers PRINTED on the pages (PDF page = printed page + 5).
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * This file is only used to build the review spreadsheet
 * (data/curriculum/grade4_maths_2026_atp_topic_map.xlsx). After that, the spreadsheet is the
 * source of truth: corrections are made in the spreadsheet and re-imported.
 */

export type ObjectiveRow = { concept: string; text: string; atpPage: number; note?: string };
export type PriorKnowledgeRow = { text: string; atpPage: number };
export type CapsRef = {
  /** CAPS topic number and name from Section 2.7 (Specification of content). */
  topic: string;
  /** Printed CAPS page(s) of the Grade 4 content for this topic (phase overview). */
  pages: string;
  /** Terms in which CAPS places this topic for Grade 4 (time allocation table, CAPS p.34). */
  terms: number[];
};
export type TopicRow = {
  code: string;
  term: number;
  weeks: string;
  hours: string;
  kind: "topic" | "assessment" | "revision";
  title: string;
  atpPages: string;
  note?: string;
  caps?: CapsRef[];
  objectives: ObjectiveRow[];
  priorKnowledge: PriorKnowledgeRow[];
};

const STRATEGY_NOTE =
  "Note: Ensure that the strategies used do not compromise conceptual understanding";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2026 Annual Teaching Plans: English Mathematics: Grade 4",
  documentFile: "docs/sources/2026_ATP_Mathematics_Grade_4.pdf",
  capsDocumentName:
    "Curriculum and Assessment Policy Statement (CAPS) Mathematics Intermediate Phase Grades 4-6 (DBE, 2011)",
  capsDocumentFile: "docs/sources/CAPS_IP_Mathematics_Gr4-6_2011.pdf",
  subject: "Mathematics",
  grade: 4,
};

export const TOPICS: TopicRow[] = [
  // ───────────────────────────── TERM 1 (ATP pages 1-2) ─────────────────────────────
  {
    code: "G4-T1-01",
    term: 1,
    weeks: "1-2",
    hours: "9",
    kind: "topic",
    title: "WHOLE NUMBERS",
    atpPages: "1-2",
    note: "Revision of Grade 3 work (to be integrated into the topics accordingly)",
    caps: [{ topic: "1.1 Whole numbers", pages: "14", terms: [1, 2, 3, 4] }],
    objectives: [
      {
        concept:
          "Number range for counting, ordering, comparing and representing, as well as place value of digits",
        text: "Count forwards and backwards in 2s, 3s, 5s, 10s, 25s, 50s, 100s between 0 and at least 10 000",
        atpPage: 1,
      },
      {
        concept:
          "Number range for counting, ordering, comparing and representing, as well as place value of digits",
        text: "Order, compare and represent numbers to at least four-digit numbers",
        atpPage: 1,
      },
      {
        concept:
          "Number range for counting, ordering, comparing and representing, as well as place value of digits",
        text: "Represent odd and even numbers to at least 1 000.",
        atpPage: 1,
      },
      {
        concept:
          "Number range for counting, ordering, comparing and representing, as well as place value of digits",
        text: "Recognise the place value of digits in whole numbers to at least four-digit numbers",
        atpPage: 1,
      },
      {
        concept:
          "Number range for counting, ordering, comparing and representing, as well as place value of digits",
        text: "Round off to the nearest 10, 100 and 1 000",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      {
        text: "Counting ordering, comparing and representing the place value of three-digit numbers up to 800",
        atpPage: 2,
      },
      {
        text: "Recognise the place value of digits in whole numbers to at least three-digit numbers up to 800",
        atpPage: 2,
      },
      { text: "Round off to the nearest 10", atpPage: 2 },
    ],
  },
  {
    code: "G4-T1-02",
    term: 1,
    weeks: "3",
    hours: "6",
    kind: "topic",
    title: "NUMBER SENTENCES",
    atpPages: "1-2",
    caps: [
      { topic: "2.3 Number sentences", pages: "20", terms: [1, 3] },
      {
        topic: "1.1 Whole numbers (properties of whole numbers)",
        pages: "15",
        terms: [1, 2, 3, 4],
      },
    ],
    objectives: [
      {
        concept: "Number sentences",
        text: "Write number sentences to describe problem situations",
        atpPage: 1,
      },
      {
        concept: "Number sentences",
        text: "Solve and complete number sentences by:\n– Inspection\n– Trial and improvement\n– Checking the solution by substitution",
        atpPage: 1,
      },
      {
        concept: "Properties of whole numbers",
        text: "Recognize and use the commutative, associative and distributive properties of operations with whole numbers",
        atpPage: 1,
      },
      {
        concept: "Properties of whole numbers",
        text: "0 in terms of its additive property",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      { text: "Multiply 2, 3, 4, 5 and 10 to at least 100", atpPage: 2 },
      { text: "Divide numbers to 100 by 2, 3, 4, 5 and 10", atpPage: 2 },
      { text: "Use of appropriate symbols (+, −, ×, ÷, =)", atpPage: 2 },
    ],
  },
  {
    code: "G4-T1-03",
    term: 1,
    weeks: "4-6",
    hours: "18",
    kind: "topic",
    title: "WHOLE NUMBERS: ADDITION AND SUBTRACTION",
    atpPages: "1-2",
    note: STRATEGY_NOTE,
    caps: [{ topic: "1.1 Whole numbers", pages: "14-15", terms: [1, 2, 3, 4] }],
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Addition and subtraction of whole numbers of at least 4-digits",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use any two techniques to perform and check written and mental calculations of whole numbers including:\n– Estimation\n– Building up and breaking down numbers\n– Using a number line\n– Rounding off and compensating\n– Using addition and subtraction as inverse operations",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems involving whole numbers, including the following:\n– Financial contexts\n– Measurement contexts",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      {
        text: "Counting, ordering, comparing and representing the place value of three-digit numbers up to 800",
        atpPage: 2,
      },
      { text: "Add up to 800", atpPage: 2 },
      { text: "Subtract from 800", atpPage: 2 },
      {
        text: "Recognise the place value of digits in whole numbers to at least 800",
        atpPage: 2,
      },
      { text: "Round off to the nearest 10, 100 and 1 000", atpPage: 2 },
      {
        text: "Adding and subtracting units, multiples of 10 and multiples of 100 to/from any three-digit number up to 800",
        atpPage: 2,
      },
    ],
  },
  {
    code: "G4-T1-04",
    term: 1,
    weeks: "7",
    hours: "3",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: ASSIGNMENT",
    atpPages: "1",
    note: "Whole numbers: Counting, ordering and representing numbers; Number sentences; Whole numbers: Addition and subtraction. Note: Assignment to be completed in class within three hours",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G4-T1-05",
    term: 1,
    weeks: "7-9",
    hours: "15",
    kind: "topic",
    title: "WHOLE NUMBERS: MULTIPLICATION",
    atpPages: "1-2",
    note: STRATEGY_NOTE,
    caps: [{ topic: "1.1 Whole numbers", pages: "14-15", terms: [1, 2, 3] }],
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Multiplication of one-digit numbers by numbers up to 10",
        atpPage: 1,
      },
      {
        concept: "Number range for calculations",
        text: "Multiplication of at least a two-digit number by a one-digit number",
        atpPage: 1,
      },
      {
        concept: "Number range for calculations",
        text: "Multiplication of at least a whole two-digit number by two-digit numbers",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use any two techniques to perform and check written and mental calculations of whole numbers including:\n– Estimation\n– Building up and breaking down numbers\n– Doubling and halving\n– Using multiplication and division as inverse operations",
        atpPage: 1,
      },
      {
        concept: "Number range for multiples and factors",
        text: "Multiples of one-digit numbers to at least 100",
        atpPage: 2,
      },
      {
        concept: "Number range for multiples and factors",
        text: "Factors of one-digit whole numbers to at least 10",
        atpPage: 2,
      },
      {
        concept: "Number range for multiples and factors",
        text: "Factors of two-digit whole numbers to at least 100",
        atpPage: 2,
      },
      {
        concept: "Solving problems",
        text: "Solve problems involving whole numbers, including:\n– Financial contexts\n– Measurement contexts\n– Comparing two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Multiply 2, 3, 4, 5 and 10 to at least 100", atpPage: 2 },
      { text: "Multiply 1 by one-digit whole numbers", atpPage: 2 },
      { text: "Halving and doubling", atpPage: 2 },
      { text: "Multiplication facts for units by multiples of 10 and 100", atpPage: 2 },
      { text: "Building up and breaking down three-digit whole numbers.", atpPage: 2 },
      { text: "Round off to the nearest 10 and estimate answers", atpPage: 2 },
    ],
  },
  {
    code: "G4-T1-06",
    term: 1,
    weeks: "10",
    hours: "4",
    kind: "revision",
    title: "REVISION",
    atpPages: "1",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G4-T1-07",
    term: 1,
    weeks: "11",
    hours: "6",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK",
    atpPages: "1",
    note: "TEST: All topics",
    objectives: [],
    priorKnowledge: [],
  },

  // ───────────────────────────── TERM 2 (ATP pages 3-4) ─────────────────────────────
  {
    code: "G4-T2-01",
    term: 2,
    weeks: "(not stated)",
    hours: "3",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: INVESTIGATION",
    atpPages: "3",
    note: "Note: Administer an investigation on any ONE of the Term 2 topics before teaching it",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G4-T2-02",
    term: 2,
    weeks: "1-3",
    hours: "15",
    kind: "topic",
    title: "WHOLE NUMBERS: DIVISION",
    atpPages: "3-4",
    note: STRATEGY_NOTE,
    caps: [{ topic: "1.1 Whole numbers", pages: "14-15", terms: [1, 2, 4] }],
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Division of at least a two-digit number by a one-digit number",
        atpPage: 3,
      },
      {
        concept: "Number range for calculations",
        text: "Division of at least a whole three-digit number by one-digit numbers",
        atpPage: 3,
      },
      {
        concept: "Calculation techniques",
        text: "Use any two of the range of techniques to perform and check written and mental calculations with whole numbers including:\n– Estimation\n– Building up and breaking down numbers\n– Using multiplication and division as inverse operations",
        atpPage: 3,
      },
      {
        concept: "Solving problems",
        text: "Solve problems in contexts involving whole numbers, including:\n– Financial contexts\n– Measurement contexts\n– Comparing two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)\n– Grouping and equal sharing with remainders",
        atpPage: 4,
      },
    ],
    priorKnowledge: [
      { text: "Divide numbers to 100 by 2, 3, 4, 5 and 10", atpPage: 4 },
      { text: "Halving and doubling", atpPage: 4 },
      { text: "Building up and breaking down three-digit whole numbers", atpPage: 4 },
      { text: "Use multiplication and division as inverse operations", atpPage: 4 },
      { text: "Round off to the nearest 10 and estimate answers", atpPage: 4 },
    ],
  },
  {
    code: "G4-T2-03",
    term: 2,
    weeks: "4-5",
    hours: "6",
    kind: "topic",
    title: "GEOMETRIC PATTERNS:",
    atpPages: "3-4",
    caps: [{ topic: "2.2 Geometric patterns", pages: "19", terms: [2, 4] }],
    objectives: [
      {
        concept: "Investigate and extend patterns",
        text: "Investigate and extend geometric patterns looking for relationships or rules of patterns:\n– in sequences not limited to a constant difference or ratio\n– of the learners’ own creation",
        atpPage: 3,
      },
      {
        concept: "Investigate and extend patterns",
        text: "Describe observed relationships or rules in learners’ own words",
        atpPage: 3,
      },
      {
        concept: "Input and output values",
        text: "Determine input values, output values and rules for the patterns and relationships using flow diagrams",
        atpPage: 3,
      },
      {
        concept: "Equivalent forms",
        text: "Determine equivalence of different descriptions of the same relationship or rule presented in the following ways:\n– Verbally\n– In a flow diagram\n– By a number sentence",
        atpPage: 4,
      },
    ],
    priorKnowledge: [
      { text: "Investigate and extend patterns", atpPage: 4 },
      { text: "Describe patterns in own words", atpPage: 4 },
    ],
  },
  {
    code: "G4-T2-04",
    term: 2,
    weeks: "5-6",
    hours: "9",
    kind: "topic",
    title: "NUMERIC PATTERNS:",
    atpPages: "3-4",
    caps: [{ topic: "2.1 Numeric patterns", pages: "18-19", terms: [1, 3] }],
    objectives: [
      {
        concept: "Investigate and extend patterns",
        text: "Investigate and extend numeric patterns looking for relationships or rules of patterns\n– sequences involving a constant difference or ratio\n– of learner’s own creation",
        atpPage: 3,
      },
      {
        concept: "Investigate and extend patterns",
        text: "Describe observed relationships or rules for sequences involving constant difference or ratio in learners’ own words",
        atpPage: 3,
      },
      {
        concept: "Input and output values",
        text: "Determine input values, output values and rules for patterns and relationships:\n– Flow diagrams\n– Tables",
        atpPage: 4,
      },
      {
        concept: "Equivalent forms",
        text: "Determine the equivalence of different descriptions of the same relationship or rule presented in the following ways:\n– Verbally\n– In a flow diagram\n– In a table\n– By a number sentence",
        atpPage: 4,
      },
    ],
    priorKnowledge: [
      { text: "Investigate and extend patterns", atpPage: 4 },
      { text: "Describe patterns in own words", atpPage: 4 },
    ],
  },
  {
    code: "G4-T2-05",
    term: 2,
    weeks: "7-8",
    hours: "12",
    kind: "topic",
    title: "PROPERTIES OF 2D SHAPES:",
    atpPages: "3-4",
    caps: [
      { topic: "3.1 Properties of 2-D shapes", pages: "21-22", terms: [1, 3] },
      { topic: "3.3 Symmetry", pages: "23", terms: [2] },
    ],
    objectives: [
      {
        concept: "Range of shapes",
        text: "Recognise, visualise and name 2-D shapes in the environment and geometric setting, focusing on regular and irregular polygons:\n– Triangles\n– Squares\n– Rectangles\n– Other quadrilaterals\n– Pentagons\n– Hexagons\n– Heptagons",
        atpPage: 3,
      },
      {
        concept: "Range of shapes",
        text: "Recognise, visualise and name 2-D shapes in the environment and geometric setting, focusing on circles",
        atpPage: 3,
      },
      {
        concept: "Characteristics of shapes",
        text: "Describe, sort and compare 2-D shapes in terms of the following:\n– Straight and curved sides\n– Number of sides",
        atpPage: 4,
      },
      {
        concept: "Further activities",
        text: "Draw 2-D shapes on grid paper",
        atpPage: 4,
      },
      {
        concept: "SYMMETRY",
        text: "Recognize, draw and describe line(s) of symmetry in 2-D shapes",
        atpPage: 4,
      },
    ],
    priorKnowledge: [
      { text: "Identify circles, triangles, squares and rectangles", atpPage: 4 },
      {
        text: "Describe, sort and compare 2D shapes in terms of the following:\n– Shape\n– Straight sides\n– Round sides",
        atpPage: 4,
      },
    ],
  },
  {
    code: "G4-T2-06",
    term: 2,
    weeks: "9-10",
    hours: "9",
    kind: "topic",
    title: "PROPERTIES OF 3D OBJECTS:",
    atpPages: "3-4",
    caps: [{ topic: "3.2 Properties of 3-D objects", pages: "22", terms: [2, 4] }],
    objectives: [
      {
        concept: "Range of objects",
        text: "Recognize, visualize and name 3-D objects in the environment and geometric settings, focusing on:\n– rectangular prisms,\n– spheres\n– cylinders\n– pyramids",
        atpPage: 3,
      },
      {
        concept: "characteristics of objects",
        text: "Describe, sort and compare 3-D objects in terms of\n– shapes of faces\n– flat and curved surfaces",
        atpPage: 3,
      },
      {
        concept: "Further activities",
        text: "Make 3-D models using cut out polygons",
        atpPage: 3,
      },
    ],
    priorKnowledge: [
      {
        text: "Recognise and name 3-D objects in the classroom and in pictures\n– ball shapes (spheres)\n– box shapes (prisms)\n– cylinders",
        atpPage: 4,
      },
    ],
  },
  {
    code: "G4-T2-07",
    term: 2,
    weeks: "11-12",
    hours: "9",
    kind: "revision",
    title: "REVISION / ASSESSMENT TASK",
    atpPages: "3",
    note: "TEST: All Term 1 & 2 topics",
    objectives: [],
    priorKnowledge: [],
  },

  // ───────────────────────────── TERM 3 (ATP pages 5-6) ─────────────────────────────
  {
    code: "G4-T3-01",
    term: 3,
    weeks: "(not stated)",
    hours: "(not stated)",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: PROJECT",
    atpPages: "5",
    note: "Note: The project must cover a combination of topics from Term 1 to 3 and must be completed before the end of Term 3",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G4-T3-02",
    term: 3,
    weeks: "1-3",
    hours: "9",
    kind: "topic",
    title: "COMMON FRACTIONS",
    atpPages: "5-6",
    caps: [{ topic: "1.2 Common fractions", pages: "16", terms: [2, 3, 4] }],
    objectives: [
      {
        concept: "Describing and ordering fractions",
        text: "Compare and order common fractions with different denominators (halves, thirds, quarters, fifths, sixths, sevenths and eighths)",
        atpPage: 5,
      },
      {
        concept: "Describing and ordering fractions",
        text: "Describe and compare common fractions in diagram form",
        atpPage: 5,
      },
      {
        concept: "Calculations with fractions",
        text: "Recognise, describe and use the equivalence of division and fractions",
        atpPage: 5,
      },
      {
        concept: "Calculations with fractions",
        text: "Addition of common fractions with same denominators.",
        atpPage: 5,
      },
      {
        concept: "Solving problems",
        text: "Solve problems in contexts involving fractions, including grouping and equal sharing",
        atpPage: 5,
      },
      {
        concept: "Equivalent forms",
        text: "Recognise and use equivalent forms of common fractions (denominators which are multiples of one another)",
        atpPage: 5,
      },
    ],
    priorKnowledge: [
      {
        text: "Use and name unitary and non-unitary fractions in familiar contexts including halves, quarters, eighths, thirds, sixths and fifths",
        atpPage: 6,
      },
      { text: "Recognise fractions in diagrammatic form", atpPage: 6 },
      {
        text: "Recognise that two halves or three thirds make one whole and that one half and two quarters are equivalent",
        atpPage: 6,
      },
      { text: "Write fractions as one half, two thirds", atpPage: 6 },
    ],
  },
  {
    code: "G4-T3-03",
    term: 3,
    weeks: "4-6",
    hours: "14",
    kind: "topic",
    title: "DATA CYCLE",
    atpPages: "5-6",
    caps: [
      { topic: "5.1 Collecting and organising data", pages: "30", terms: [1, 3] },
      { topic: "5.2 Representing data", pages: "30", terms: [1, 3] },
      { topic: "5.3 Analysing, interpreting and reporting data", pages: "31", terms: [1, 3] },
      { topic: "5.4 Probability", pages: "31", terms: [4] },
    ],
    objectives: [
      {
        concept: "Collecting and organising data",
        text: "Collect data using tally marks and tables for recording",
        atpPage: 5,
      },
      {
        concept: "Representing data",
        text: "Draw a variety of graphs to display and interpret data including:\n– pictographs (one-to-one correspondence) data and representation)\n– bar graphs",
        atpPage: 5,
      },
      {
        concept: "Interpreting data",
        text: "Critically read and interpret data represented in\n– words\n– pictographs\n– bar graphs\n– pie charts",
        atpPage: 5,
      },
      {
        concept: "Analysing data",
        text: "Analyse data by answering questions related to data categories",
        atpPage: 5,
      },
      {
        concept: "Reporting data",
        text: "Summarise data verbally and in short written paragraphs making predictions based on the data",
        atpPage: 6,
      },
      {
        concept: "PROBABILITY: Probability experiments",
        text: "Perform simple repeated events and list possible outcomes for experiments such as:\n– tossing a coin\n– rolling a die",
        atpPage: 6,
      },
    ],
    priorKnowledge: [
      {
        text: "Collect data about the class or school to answer questions posed by the teacher",
        atpPage: 6,
      },
      { text: "Organise data supplied by teacher or workbook/textbook", atpPage: 6 },
      { text: "Organise data in lists, tally marks and tables", atpPage: 6 },
      {
        text: "Represent data in\n– pictograph (limited to pictographs with one-to-one correspondence)\n– bar graphs",
        atpPage: 6,
      },
      {
        text: "Answer questions about data presented in\n– pictographs (limited to pictographs with one-to-one correspondence)\n– bar graphs",
        atpPage: 6,
      },
    ],
  },
  {
    code: "G4-T3-04",
    term: 3,
    weeks: "7",
    hours: "6",
    kind: "topic",
    title: "MASS",
    atpPages: "5-6",
    caps: [{ topic: "4.2 Mass", pages: "26", terms: [4] }],
    objectives: [
      {
        concept: "Practical measuring",
        text: "Estimate and practically measure 3D objects using measuring instruments such as the following:\n– bathroom scales\n– kitchen scales and\n– balances",
        atpPage: 5,
      },
      {
        concept: "Practical measuring",
        text: "Record, compare and order the mass in grams (g) and kilograms (kg);",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Solve problems in contexts involving mass",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Convert between grams and kilograms limited to examples with whole numbers and fractions",
        atpPage: 5,
      },
    ],
    priorKnowledge: [
      { text: "Estimate, measure, compare, order and record mass", atpPage: 6 },
      {
        text: "Compare, order and record the mass of commercially packaged objects",
        atpPage: 6,
      },
    ],
  },
  {
    code: "G4-T3-05",
    term: 3,
    weeks: "8",
    hours: "6",
    kind: "topic",
    title: "TRANSFORMATIONS",
    atpPages: "5-6",
    caps: [{ topic: "3.4 Transformations", pages: "23", terms: [3, 4] }],
    objectives: [
      {
        concept: "Build composite shapes",
        text: "Put 2-D shapes together to make different composite 2-D shapes including some shapes with line symmetry.",
        atpPage: 5,
      },
      {
        concept: "Tessellations",
        text: "Pack out 2-D shapes to make tessellated patterns including some patterns with line symmetry.",
        atpPage: 5,
      },
      {
        concept: "Describe patterns",
        text: "Refer to lines, 2-D shapes, 3-D objects and lines of symmetry when describing patterns\n– in nature\n– from modern everyday life\n– our cultural heritage",
        atpPage: 5,
      },
    ],
    priorKnowledge: [
      {
        text: "Recognise and draw line of symmetry in 2-D geometrical and non-geometrical shapes",
        atpPage: 6,
      },
    ],
  },
  {
    code: "G4-T3-06",
    term: 3,
    weeks: "9-10",
    hours: "6 + 3",
    kind: "revision",
    title: "REVISION / FORMAL ASSESSMENT TASKS",
    atpPages: "5",
    note: "TEST: All Term 3 topics",
    objectives: [],
    priorKnowledge: [],
  },

  // ───────────────────────────── TERM 4 (ATP pages 7-8) ─────────────────────────────
  {
    code: "G4-T4-01",
    term: 4,
    weeks: "1-3",
    hours: "12",
    kind: "topic",
    title: "TIME",
    atpPages: "7-8",
    caps: [{ topic: "4.4 Time", pages: "27", terms: [1] }],
    objectives: [
      {
        concept: "Reading time and time instruments",
        text: "Read, tell and write time in 12-hour and 24-hour formats on both analogue and digital instruments in the following:\n– Hours\n– Minutes\n– Seconds",
        atpPage: 7,
      },
      {
        concept: "Reading time and time instruments",
        text: "Instruments include clocks watches and stopwatches",
        atpPage: 7,
      },
      {
        concept: "Reading calendars",
        text: "Reading calendars",
        atpPage: 7,
        note: "In the ATP this is a heading with no bullet points under it.",
      },
      {
        concept: "Calculations and problem solving with regard to time include the following:",
        text: "Solve problems in contexts involving time",
        atpPage: 7,
      },
      {
        concept: "Calculations and problem solving with regard to time include the following:",
        text: "Calculation of the number of days between any two dates within the same or consecutive years",
        atpPage: 7,
      },
      {
        concept: "Calculations and problem solving with regard to time include the following:",
        text: "calculation of time intervals where time is given in:\n– seconds and/or minutes\n– minutes and/or hours\n– hours and/or days\n– days, weeks and/or months\n– years and/or decades",
        atpPage: 7,
      },
    ],
    priorKnowledge: [
      { text: "Read dates on calendars", atpPage: 8 },
      {
        text: "Place birthdays, religious festivals, public holidays, historical events and school events on a calendar",
        atpPage: 8,
      },
      {
        text: "Use calendars to calculate and describe lengths of time in days or weeks or months, including the following:\n– Converting between days and weeks\n– Converting between weeks and months",
        atpPage: 8,
      },
      {
        text: "Use clocks to calculate length of time in hours, half hours and quarters of an hour",
        atpPage: 8,
      },
    ],
  },
  {
    code: "G4-T4-02",
    term: 4,
    weeks: "4",
    hours: "6",
    kind: "topic",
    title: "LENGTH",
    atpPages: "7-8",
    caps: [{ topic: "4.1 Length", pages: "25", terms: [2] }],
    objectives: [
      {
        concept: "Practical measuring",
        text: "Estimate and practically measure 2D shapes and 3D objects using measuring instruments such as the following:\n– Rulers\n– Metre sticks\n– Tape measures\n– Trundle wheels",
        atpPage: 7,
      },
      {
        concept: "Practical measuring",
        text: "Record, compare and order lengths of shapes and objects in millimetres (mm) and centimetres (cm), metres (m) and kilometres (km)",
        atpPage: 7,
      },
      {
        concept: "Solving problems",
        text: "Solve problems in contexts involving length",
        atpPage: 7,
      },
      {
        concept: "Solving problems",
        text: "Convert between the following:\n– Millimetres (mm) and centimetres (cm)\n– Centimetres (cm) and metres (m)\n– Metres (m) and kilometres (km)",
        atpPage: 7,
      },
      {
        concept: "Solving problems",
        text: "Conversions limited to whole numbers and common fractions",
        atpPage: 7,
      },
    ],
    priorKnowledge: [
      {
        text: "Estimate, measure, compare, order and record length using non-standard measures, e.g. hand spans, paces, pencil lengths, counters, etc.",
        atpPage: 8,
      },
      {
        text: "Describe the length of objects by counting and stating the length in informal units",
        atpPage: 8,
      },
    ],
  },
  {
    code: "G4-T4-03",
    term: 4,
    weeks: "5",
    hours: "6",
    kind: "topic",
    title: "PERIMETER, AREA AND VOLUME",
    atpPages: "7-8",
    caps: [{ topic: "4.6 Perimeter, area and volume", pages: "28", terms: [4] }],
    objectives: [
      {
        concept: "Perimeter",
        text: "Measure perimeter using rulers or measuring tapes",
        atpPage: 7,
        note: "The ATP prints no sub-heading above this bullet; 'Perimeter' is taken from the topic title.",
      },
      {
        concept: "Measurement of area",
        text: "Find areas of regular and irregular shapes by counting squares on grids in order to develop an understanding of square units",
        atpPage: 7,
      },
      {
        concept: "Measurement of volume",
        text: "Find volume/ capacity of objects by packing or filling them in order to develop an understanding of cubic units",
        atpPage: 7,
      },
    ],
    priorKnowledge: [
      { text: "Solve problems in contexts involving length", atpPage: 8 },
      {
        text: "Convert between the following:\n– Millimetres (mm) and centimetres (cm)\n– Centimetres (cm) and metres (m)\n– Metres (m) and kilometres (km)",
        atpPage: 8,
      },
    ],
  },
  {
    code: "G4-T4-04",
    term: 4,
    weeks: "6",
    hours: "6",
    kind: "topic",
    title: "CAPACITY/VOLUME",
    atpPages: "7-8",
    caps: [{ topic: "4.3 Capacity/Volume", pages: "26", terms: [3] }],
    objectives: [
      {
        concept: "Practical measuring",
        text: "Estimate and practically measure 3D objects using measuring instruments such as the following:\n– Measuring spoons\n– Measuring cups\n– Measuring jugs",
        atpPage: 7,
      },
      {
        concept: "Practical measuring",
        text: "Record, compare and order the capacity and volume of 3D objects in millilitres (ml) and litres (ℓ)",
        atpPage: 7,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Solve problems in contexts involving capacity/volume",
        atpPage: 7,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Convert between millilitres and litres (limited to examples with whole numbers and fractions)",
        atpPage: 7,
      },
    ],
    priorKnowledge: [
      {
        text: "Estimate, measure, compare, order and record the capacity of objects by measuring in litres, half litres and quarter litres",
        atpPage: 8,
      },
      {
        text: "Describe the volume on jugs where the volume is near to a numbered millilitre gradation line using almost/ nearly/close to/a bit more than/more or less than/exactly the number of litres read on the jug",
        atpPage: 8,
      },
    ],
  },
  {
    code: "G4-T4-05",
    term: 4,
    weeks: "7-10",
    hours: "21",
    kind: "revision",
    title: "REVISION / FORMAL ASSESSMENT TASK",
    atpPages: "7",
    note: "TEST: Tem 1- 4 topics",
    objectives: [],
    priorKnowledge: [],
  },
];

/** Things a teacher (or the founder) must decide. Found while transcribing; not resolved. */
const FOUNDER_ATP_TERMS = "Founder, 3 Dec 2026: follow the 2026 ATP term placement.";
const FOUNDER_LEAVE_OUT = "Founder, 3 Dec 2026: leave out for now; a teacher may revisit.";

export type Flag = { area: string; issue: string; where: string; decision?: string };
/** Foundation Phase plans print these per week, not per topic: kept word for word, not imported. */
export type WeeklyNote = {
  term: number;
  kind: string;
  weeks: string;
  atpPage: number;
  text: string;
};
export const FLAGS: Flag[] = [
  // Term placement: CAPS 2011 vs 2026 ATP
  ...(
    [
      ["Time", "Term 1", "Term 4", "4.4, p.27"],
      ["Length", "Term 2", "Term 4", "4.1, p.25"],
      ["Mass", "Term 4", "Term 3", "4.2, p.26"],
      ["Capacity/volume", "Term 3", "Term 4", "4.3, p.26"],
      ["Numeric patterns", "Terms 1 and 3", "Term 2", "2.1, pp.18-19"],
      ["Properties of 2-D shapes", "Terms 1 and 3", "Term 2", "3.1, pp.21-22"],
      ["Probability", "Term 4", "Term 3 (inside DATA CYCLE)", "5.4, p.31"],
    ] as const
  ).map(([topic, caps, atp, ref]) => ({
    area: "Term placement",
    issue: `${topic}: CAPS 2011 places it in ${caps}; the 2026 ATP teaches it in ${atp}. The app follows the ATP's term unless you decide otherwise.`,
    where: `CAPS p.34 (time allocation) and CAPS ${ref}`,
    decision: FOUNDER_ATP_TERMS,
  })),
  {
    area: "Term placement",
    issue:
      "CAPS spreads several topics over more than one term (e.g. common fractions in Terms 2, 3 and 4; whole-number addition and subtraction in all four terms). The 2026 ATP teaches each mainly once. The app shows each topic in its ATP term only.",
    where: "CAPS p.34",
    decision: FOUNDER_ATP_TERMS,
  },
  // Missing from ATP
  {
    area: "Missing from 2026 ATP",
    issue:
      "Viewing objects (CAPS 3.5: match different views of everyday objects; identify everyday objects from different views) is in CAPS Grade 4 Term 3 but does not appear in the 2026 ATP.",
    where: "CAPS p.23, p.34",
    decision: FOUNDER_LEAVE_OUT,
  },
  {
    area: "Missing from 2026 ATP",
    issue:
      "Position and movement (CAPS 3.6: locate objects on a grid / map with alpha-numeric grid references) is in CAPS Grade 4 Term 4 but does not appear in the 2026 ATP.",
    where: "CAPS p.24, p.34",
    decision: FOUNDER_LEAVE_OUT,
  },
  {
    area: "Missing from 2026 ATP",
    issue:
      "Mental Mathematics (10 minutes daily, CAPS 1.1) is in every CAPS term but is not listed as a topic in the 2026 ATP.",
    where: "CAPS p.13, p.34",
  },
  {
    area: "Missing from 2026 ATP",
    issue:
      "History of time (CAPS 4.4: 'Know some ways in which time was measured and represented in the past') is in CAPS Grade 4 but not in the 2026 ATP.",
    where: "CAPS p.27",
  },
  // ATP content that goes beyond CAPS Grade 4 wording
  {
    area: "ATP goes beyond CAPS Grade 4",
    issue:
      "Factors ('Factors of one-digit whole numbers to at least 10', 'Factors of two-digit whole numbers to at least 100') are in the ATP Term 1. CAPS Grade 4 lists only multiples; factors appear from Grade 5.",
    where: "ATP p.2; CAPS p.15",
  },
  {
    area: "ATP goes beyond CAPS Grade 4",
    issue:
      "'0 in terms of its additive property' is in the ATP Term 1. In CAPS it appears from Grade 5.",
    where: "ATP p.1; CAPS p.15",
  },
  {
    area: "ATP goes beyond CAPS Grade 4",
    issue:
      "'Heptagons' are in the ATP's list of 2-D shapes. CAPS Grade 4 lists up to hexagons; heptagons appear in Grade 5.",
    where: "ATP p.3; CAPS p.21",
  },
  {
    area: "ATP goes beyond CAPS Grade 4",
    issue:
      "Time: the ATP includes stopwatches and time intervals up to 'years and/or decades'. CAPS Grade 4 says clocks and watches, and time intervals in 'minutes or hours only' (the longer list is Grade 5).",
    where: "ATP p.7; CAPS p.27",
  },
  {
    area: "ATP goes beyond CAPS Grade 4",
    issue:
      "Reporting data: the ATP adds 'making predictions based on the data'. In CAPS this appears from Grade 5.",
    where: "ATP p.6; CAPS p.31",
  },
  // Printing problems in the ATP itself
  {
    area: "ATP printing issue",
    issue:
      "The pages for Terms 2, 3 and 4 all say 'TERM 1' in the top-left header cell. Copied by term from the page title instead.",
    where: "ATP pp.3, 5, 7",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 1: the week headers do not line up with the topic columns around Weeks 7-9 (Formal Assessment Task, 3 hours, and Multiplication, 15 hours). Recorded as Assessment in week 7 and Multiplication in weeks 7-9.",
    where: "ATP p.1",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 2: Geometric patterns and Numeric patterns columns overlap Week 5. Recorded as weeks 4-5 and 5-6.",
    where: "ATP p.3",
  },
  {
    area: "ATP printing issue",
    issue:
      "Representing data: '– pictographs (one-to-one correspondence) data and representation)' has an unmatched bracket. CAPS reads 'pictographs (one-to-one correspondence between data and representation)'. Copied as printed.",
    where: "ATP p.5; CAPS p.30",
  },
  {
    area: "ATP printing issue",
    issue: "'TEST: Tem 1- 4 topics' (typo for Term). Copied as printed.",
    where: "ATP p.7",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 3 formal assessment PROJECT and Term 2 INVESTIGATION have no week given; Term 3 project has no hours given.",
    where: "ATP pp.3, 5",
  },
];
