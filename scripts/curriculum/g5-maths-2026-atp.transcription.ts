/**
 * Word-for-word transcription of the 2026 Annual Teaching Plan (ATP), Mathematics, Grade 5
 * (English), from docs/sources/2026_ATP_Mathematics_Grade_5.pdf.
 *
 * Same rules as the Grade 4 file (g4-maths-2026-atp.transcription.ts):
 * - Text is copied exactly as printed, including spelling, capitals and the ATP's own typos.
 *   Sub-points are kept on new lines starting with "– ".
 * - Every row cites the ATP page it is printed on.
 * - No CAPS cross-references yet (Grade 4 has them; for Grade 5 this is still to do).
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by extracting the PDF tables with a script and then checking every row by hand against
 * the page images. This file is only used to build the review spreadsheet
 * (data/curriculum/grade5_maths_2026_atp_topic_map.xlsx).
 */
import type { Flag, TopicRow } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2026 Annual Teaching Plans: English Mathematics: Grade 5",
  documentVersion: "2026 ATP",
  documentYear: 2026,
  documentFile: "docs/sources/2026_ATP_Mathematics_Grade_5.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Mathematics",
  grade: 5,
};

export const TOPICS: TopicRow[] = [
  {
    code: "G5-T1-01",
    term: 1,
    weeks: "1-2",
    hours: "9",
    kind: "topic",
    title: "WHOLE NUMBERS",
    atpPages: "1-2",
    note: "Revision of Grade 4 work (to be integrated into the topics accordingly)",
    objectives: [
      {
        concept:
          "Number range for counting, ordering, comparing and representing, and place value of digits",
        text: "Order, compare and represent numbers to at least 6-digit numbers",
        atpPage: 1,
      },
      {
        concept:
          "Number range for counting, ordering, comparing and representing, and place value of digits",
        text: "Recognise the place value of digits in whole numbers to at least 6-digit numbers",
        atpPage: 1,
      },
      {
        concept:
          "Number range for counting, ordering, comparing and representing, and place value of digits",
        text: "Round off to the nearest 5, 10, 100 and 1 000",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      {
        text: "Counting ordering, comparing, and representing place value of 4-digit numbers",
        atpPage: 2,
      },
      {
        text: "Recognise the place value of digits in whole numbers to at least 4-digit numbers",
        atpPage: 2,
      },
      { text: "Rounding off to the nearest 100", atpPage: 2 },
    ],
  },
  {
    code: "G5-T1-02",
    term: 1,
    weeks: "3",
    hours: "6",
    kind: "topic",
    title: "NUMBER SENTENCES",
    atpPages: "1-2",
    objectives: [
      {
        concept: "NUMBER SENTENCES",
        text: "Write number sentences to describe problem situations",
        atpPage: 1,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "NUMBER SENTENCES",
        text: "Solve and complete number sentences by:\n– Inspection\n– Trial and improvement\n– Checking the solution by substitution",
        atpPage: 1,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "Properties of whole numbers",
        text: "Recognize and use the commutative, associative and distributive properties of operations with whole numbers\n– 0 in terms of its additive property\n– 1 in terms of its multiplicative property",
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
    code: "G5-T1-03",
    term: 1,
    weeks: "4-6",
    hours: "18",
    kind: "topic",
    title: "WHOLE NUMBERS: ADDITION AND SUBTRACTION",
    atpPages: "1-2",
    note: "Note: Ensure that the strategies used do not compromise conceptual understanding",
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Addition and subtraction of whole numbers of at least 5-digits",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use any two techniques to perform and check written and mental calculations of whole numbers including:\n– Estimation\n– Adding and subtracting in columns\n– Building up and breaking down numbers\n– Using a number line\n– Rounding off and compensating\n– Using addition and subtraction as inverse operations",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems involving whole numbers, including:\n– Financial contexts\n– Measurement contexts",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Addition and subtraction of 4-digit numbers", atpPage: 2 },
      { text: "Round off to the nearest 10, 100, 1 000 and estimate answers", atpPage: 2 },
      {
        text: "Adding and subtracting units, multiples of 10 and multiples of 100, 1 000 to/from any 4-digit number",
        atpPage: 2,
      },
    ],
  },
  {
    code: "G5-T1-04",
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
    code: "G5-T1-05",
    term: 1,
    weeks: "7-9",
    hours: "15",
    kind: "topic",
    title: "WHOLE NUMBERS: MULTIPLICATION",
    atpPages: "1-2",
    note: "Note: Ensure that the strategies used do not compromise conceptual understanding",
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Multiplication of at least whole 3-digit by 2-digit numbers",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use any two techniques to perform and check written and mental calculations of whole numbers including:\n– Estimation\n– Building up and breaking down numbers\n– Doubling and halving\n– Using multiplication and division as inverse operations",
        atpPage: 1,
      },
      {
        concept: "Number range for multiples and factors",
        text: "Multiples of 2-digits whole numbers to at least 100",
        atpPage: 1,
      },
      {
        concept: "Number range for multiples and factors",
        text: "Factors of 2-digit whole numbers to at least 100",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems involving whole numbers, including:\n– Financial contexts\n– Measurement contexts\n– Comparing two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Multiply at least and 2-digit by 2-digit numbers", atpPage: 2 },
      { text: "Doubling and halving", atpPage: 2 },
      { text: "Multiplication facts for units by multiples of 10, 100 and 1 000", atpPage: 2 },
      { text: "Building up and breaking down 4-digit whole numbers", atpPage: 2 },
      { text: "Round off to the nearest 10, 100 and 1 000 to estimate answers", atpPage: 2 },
      { text: "Multiples of 1-digit numbers to at least 100", atpPage: 2 },
      { text: "1 in terms of its multiplicative property", atpPage: 2 },
    ],
  },
  {
    code: "G5-T1-06",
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
    code: "G5-T1-07",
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
  {
    code: "G5-T2-01",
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
    code: "G5-T2-02",
    term: 2,
    weeks: "1-3",
    hours: "12",
    kind: "topic",
    title: "WHOLE NUMBERS: DIVISION",
    atpPages: "3-4",
    note: "Note: Ensure that the strategies used do not compromise conceptual understanding",
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Division of at least whole 3-digit by 2-digit numbers",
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
      { text: "Division of 3-digit numbers by 1-digit numbers", atpPage: 4 },
      {
        text: "Solve problems in financial and measurement contexts with whole numbers including sharing, grouping and rate",
        atpPage: 4,
      },
      { text: "Multiples of 2-digit numbers to at least 100", atpPage: 4 },
      { text: "Factors of 2-digit whole numbers to at least 100", atpPage: 4 },
      { text: "1 in terms of its multiplicative property", atpPage: 4 },
    ],
  },
  {
    code: "G5-T2-03",
    term: 2,
    weeks: "4-5",
    hours: "9",
    kind: "topic",
    title: "COMMON FRACTIONS",
    atpPages: "3-4",
    objectives: [
      {
        concept: "Describing and ordering fractions:",
        text: "Count forwards and backwards in fractions",
        atpPage: 3,
      },
      {
        concept: "Describing and ordering fractions:",
        text: "Compare and order common fractions to at least twelfths",
        atpPage: 3,
      },
      {
        concept: "Calculations with fractions:",
        text: "Addition and subtraction of common fractions with the same denominators",
        atpPage: 3,
      },
      {
        concept: "Calculations with fractions:",
        text: "Addition and subtraction of mixed numbers",
        atpPage: 3,
      },
      {
        concept: "Calculations with fractions:",
        text: "Fractions of whole numbers which result in whole numbers",
        atpPage: 3,
      },
      {
        concept: "Calculations with fractions:",
        text: "Recognize, describe and use the equivalence of division and fractions",
        atpPage: 3,
      },
      {
        concept: "Solving problems",
        text: "Solve problems in contexts involving common fractions, including grouping and sharing",
        atpPage: 4,
      },
      {
        concept: "Equivalent forms:",
        text: "Recognize and use equivalent forms of common fractions (fractions in",
        atpPage: 4,
        note: "Printed like this: the sentence stops after 'fractions in'. Not completed by us.",
      },
    ],
    priorKnowledge: [
      {
        text: "Describe, compare and order common fractions of different denominators (halves, thirds, quarters, fifths, sixths, sevenths, eighths) fractions in diagram form",
        atpPage: 4,
      },
      { text: "Equivalent fractions", atpPage: 4 },
      { text: "Adding fractions in context", atpPage: 4 },
    ],
  },
  {
    code: "G5-T2-04",
    term: 2,
    weeks: "6",
    hours: "6",
    kind: "topic",
    title: "GEOMETRIC PATTERNS",
    atpPages: "3-4",
    objectives: [
      {
        concept: "Investigate and extend patterns",
        text: "Investigate and extend geometric patterns looking for relationships or rules of patterns:\n– in sequences not limited to a constant difference or ratio\n– of learner’s own creation",
        atpPage: 3,
      },
      {
        concept: "Investigate and extend patterns",
        text: "Describe observed relationships or rules in learner’s own words",
        atpPage: 3,
      },
      {
        concept: "Input and output values",
        text: "Determine input values, output values and rules for the patterns and relationships using flow diagrams",
        atpPage: 3,
      },
      {
        concept: "Equivalent forms",
        text: "Determine equivalence of different descriptions of the same relationship or rule presented:\n– Verbally\n– In a flow diagram\n– By a number sentence",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G5-T2-05",
    term: 2,
    weeks: "7-8",
    hours: "9",
    kind: "topic",
    title: "NUMERIC PATTERNS: INVESTIGATE AND EXTEND PATTERNS",
    atpPages: "3-4",
    objectives: [
      {
        concept: "INVESTIGATE AND EXTEND PATTERNS",
        text: "Investigate and extend numeric patterns looking for relationships or rules of patterns\n– sequences involving a constant difference or ratio\n– of learner’s own creation",
        atpPage: 3,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "INVESTIGATE AND EXTEND PATTERNS",
        text: "Describe observed relationships or rules for sequences involving constant difference or ratio in learners’ own words",
        atpPage: 3,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "Input and output values",
        text: "Determine input values, output values and rules for patterns and relationships:\n– Flow diagrams\n– Tables",
        atpPage: 3,
        note: "'Flow diagrams' and 'Tables' are printed as bullets under this line.",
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
    code: "G5-T2-06",
    term: 2,
    weeks: "9-10",
    hours: "12",
    kind: "topic",
    title: "PROPERTIES OF 2D SHAPES: RANGE OF SHAPES",
    atpPages: "3-4",
    objectives: [
      {
        concept: "RANGE OF SHAPES",
        text: "Recognise, visualise and name 2D shapes in the environment and geometric setting, focusing on\n– regular and irregular polygons: :triangles, squares, rectangles, other quadrilaterals, pentagons, hexagons, heptagons\n– Circles",
        atpPage: 3,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "RANGE OF SHAPES",
        text: "Recognise, visualise and name 2D shapes in the environment and geometric setting, focusing on circles",
        atpPage: 3,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "Characteristics of shapes",
        text: "Describe, sort and compare 2D shapes in terms of the following:\n– Straight and curved sides\n– Number of sides",
        atpPage: 4,
      },
      { concept: "Further activities", text: "Draw 2D shapes on grid paper", atpPage: 4 },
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
    code: "G5-T2-07",
    term: 2,
    weeks: "11-12",
    hours: "9",
    kind: "revision",
    title: "REVISION / ASSESSMENT TASK",
    atpPages: "3",
    note: "TEST: All Term 1 and 2 topics",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G5-T3-01",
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
    code: "G5-T3-02",
    term: 3,
    weeks: "1-2",
    hours: "9",
    kind: "topic",
    title: "PROPERTIES OF 3D OBJECTS: RANGE OF OBJECTS",
    atpPages: "5-7",
    objectives: [
      {
        concept: "RANGE OF OBJECTS",
        text: "Recognize, visualize and name 3-D objects in the environment and geometric settings, focusing on:\n– rectangular prisms and other prisms\n– cubes\n– cylinders\n– cones\n– pyramids",
        atpPage: 5,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "RANGE OF OBJECTS",
        text: "similarities and differences between cubes and rectangular prisms",
        atpPage: 5,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "Characteristics of objects",
        text: "Describe, sort and compare 3-D objects in terms of:\n– shape of faces\n– number of faces\n– flat and curved surfaces",
        atpPage: 5,
      },
      { concept: "Further activities", text: "Make 3-D models using cut out polygons", atpPage: 6 },
      {
        concept: "Further activities",
        text: "Cut open boxes to trace and describe their nets",
        atpPage: 6,
      },
    ],
    priorKnowledge: [
      {
        text: "Recognise, visualise and name:rectangular prisms, spheres, cylinders and pyramids",
        atpPage: 6,
      },
      {
        text: "Describe, sort and compare 3D objects in terms of:\n– Shapes of faces\n– Flat and curved surfaces",
        atpPage: 7,
      },
      { text: "Make 3D models using cut-out polygons", atpPage: 7 },
    ],
  },
  {
    code: "G5-T3-03",
    term: 3,
    weeks: "3-5",
    hours: "14",
    kind: "topic",
    title: "DATA CYCLE",
    atpPages: "5-7",
    objectives: [
      {
        concept: "Collecting and organising data",
        text: "Collect data using tally marks and tables for recording",
        atpPage: 5,
      },
      {
        concept: "Collecting and organising data",
        text: "Order data from smallest group to largest group",
        atpPage: 5,
      },
      {
        concept: "Representing data",
        text: "Draw a variety of graphs to display and interpret data including:\n– pictographs (many-to-one correspondence) data and representation)\n– bar graphs",
        atpPage: 5,
        note: "Unmatched bracket as printed.",
      },
      {
        concept: "Interpreting data",
        text: "Critically read and interpret data represented in\n– words\n– pictographs\n– bar graphs\n– pie charts",
        atpPage: 5,
      },
      {
        concept: "Analysing data",
        text: "Analyse data by answering questions related to\n– data categories\n– data sources and contexts",
        atpPage: 6,
      },
      {
        concept: "Reporting data",
        text: "Summarise data verbally and in short written paragraphs that include\n– drawing conclusions about the data\n– making predictions based on the data",
        atpPage: 6,
      },
      {
        concept: "Ungrouped data",
        text: "Examine ungrouped numerical data to determine the most frequently occurring score in the data set (mode)",
        atpPage: 6,
      },
      {
        concept: "PROBABILITY: Probability experiments",
        text: "Perform simple repeated events and list possible outcomes for experiments such as:\n– tossing a coin\n– rolling a die\n– spinning a spinner",
        atpPage: 6,
      },
      {
        concept: "PROBABILITY: Probability experiments",
        text: "Count and compare the frequency of actual outcomes for a series of trials up to 20 trials",
        atpPage: 6,
      },
    ],
    priorKnowledge: [
      { text: "Collect data using tally marks and tables for recording", atpPage: 6 },
      {
        text: "Draw a variety of graphs to display and interpret data including pictographs (one-to-one correspondence between data and representation), bar graphs",
        atpPage: 6,
      },
      {
        text: "Critically read and interpret data represented in words, pictographs, bar graphs, pie charts",
        atpPage: 7,
      },
      { text: "Analyse data by answering questions related to data categories", atpPage: 7 },
      { text: "Summarise data verbally and in short written paragraphs", atpPage: 7 },
      {
        text: "Perform simple repeated events and list possible outcomes for experiments such as tossing a coin and rolling a die",
        atpPage: 7,
      },
    ],
  },
  {
    code: "G5-T3-04",
    term: 3,
    weeks: "6",
    hours: "6",
    kind: "topic",
    title: "LENGTH",
    atpPages: "5-7",
    objectives: [
      {
        concept: "Practical measuring of 2-D shapes and 3-D objects by",
        text: "Estimate and practically measure 2D shapes and 3D objects using measuring instruments such as the following:\n– Rulers\n– Metre sticks\n– Tape measures\n– Trundle wheels",
        atpPage: 5,
      },
      {
        concept: "Practical measuring of 2-D shapes and 3-D objects by",
        text: "Record, compare and order lengths of shapes and objects in millimetres (mm) and centimetres (cm), metres (m) and kilometres (km)",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving involving length",
        text: "Solve problems in contexts involving length",
        atpPage: 6,
      },
      {
        concept: "Calculations and problem-solving involving length",
        text: "Convert between the following:\n– Millimetres (mm)\n– centimetres (cm)\n– metres (m)\n– kilometres (km)",
        atpPage: 6,
      },
      {
        concept: "Calculations and problem-solving involving length",
        text: "Conversions limited to whole numbers and common fractions",
        atpPage: 6,
      },
    ],
    priorKnowledge: [
      {
        text: "Estimate and practically measure 2D shapes and 3D objects using measuring instruments such as rulers, metre sticks, tape measures and trundle wheels",
        atpPage: 6,
      },
      {
        text: "Record, compare and order lengths of shapes and objects between consecutive units",
        atpPage: 7,
      },
      { text: "Solving problems", atpPage: 7 },
      { text: "Solve problems in contexts involving length", atpPage: 7 },
      { text: "Convert between the consecutive units", atpPage: 7 },
      { text: "Conversions limited to whole numbers and common fractions", atpPage: 7 },
    ],
  },
  {
    code: "G5-T3-05",
    term: 3,
    weeks: "7-8",
    hours: "9",
    kind: "topic",
    title: "PERIMETER, AREA AND VOLUME",
    atpPages: "5-6",
    objectives: [
      {
        concept: "PERIMETER, AREA AND VOLUME",
        text: "Measure perimeter using rulers or measuring tapes",
        atpPage: 5,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "Measurement of area",
        text: "Find areas of regular and irregular shapes by counting squares on grids in order to develop an understanding of square units",
        atpPage: 5,
      },
      {
        concept: "Measurement of volume",
        text: "Find volume/ capacity of objects by packing or filling them in order to develop an understanding of cubic units",
        atpPage: 5,
      },
    ],
    priorKnowledge: [
      { text: "Measure perimeter using rulers or measuring tapes", atpPage: 6 },
      {
        text: "Find areas of regular and irregular shapes by counting squares on grids in order to develop an understanding of square units",
        atpPage: 6,
      },
    ],
  },
  {
    code: "G5-T3-06",
    term: 3,
    weeks: "9-10",
    hours: "3 + 6 + 3",
    kind: "revision",
    title: "REVISION / FORMAL ASSESSMENT TASK",
    atpPages: "5",
    note: "TEST: All Term 3 topics",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G5-T4-01",
    term: 4,
    weeks: "1-3",
    hours: "12",
    kind: "topic",
    title: "TIME",
    atpPages: "8-9",
    objectives: [
      {
        concept: "Reading time and time instruments",
        text: "Read, tell and write time in 12-hour and 24-hour formats on both analogue and digital instruments in the following:\n– Hours\n– Minutes\n– Seconds",
        atpPage: 8,
      },
      {
        concept: "Reading time and time instruments",
        text: "Instruments include clocks watches and stopwatches",
        atpPage: 8,
      },
      {
        concept: "Reading calendars",
        text: "Reading calendars",
        atpPage: 8,
        note: "In the ATP this is a heading with no bullet points under it.",
      },
      {
        concept: "Calculations and problem solving with regard to time include the following:",
        text: "Solve problems in contexts involving time",
        atpPage: 9,
      },
      {
        concept: "Calculations and problem solving with regard to time include the following:",
        text: "Calculation of the number of days between any two dates within the same or consecutive years",
        atpPage: 9,
      },
      {
        concept: "Calculations and problem solving with regard to time include the following:",
        text: "calculation of time intervals where time is given in:\n– seconds and/or minutes\n– minutes and/or hours\n– hours and/or days\n– days, weeks and/or months\n– years and/or decades",
        atpPage: 9,
      },
    ],
    priorKnowledge: [
      {
        text: "Read, tell and write time in 12-hour and 24-hour formats on both analogue and digital instruments in hours, minutes and seconds",
        atpPage: 9,
      },
      {
        text: "Calculation of the number of days between any two dates within the same or consecutive years",
        atpPage: 9,
      },
      {
        text: "Calculation of time intervals where time is given in minutes or hours only",
        atpPage: 9,
      },
      { text: "Reading calendars", atpPage: 9 },
    ],
  },
  {
    code: "G5-T4-02",
    term: 4,
    weeks: "4",
    hours: "6",
    kind: "topic",
    title: "CAPACITY/VOLUME",
    atpPages: "8-9",
    objectives: [
      {
        concept: "Practical measuring",
        text: "Estimate and practically measure 3D objects using measuring instruments such as the following:\n– Measuring spoons\n– Measuring cups\n– Measuring jugs",
        atpPage: 8,
      },
      {
        concept: "Practical measuring",
        text: "Record, compare and order the capacity and volume of 3D objects in millilitres (ml) and litres (ℓ)",
        atpPage: 8,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Solve problems in contexts involving capacity/volume",
        atpPage: 8,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Convert between millilitres and litres (limited to examples with whole numbers and fractions)",
        atpPage: 8,
      },
    ],
    priorKnowledge: [
      {
        text: "Estimate, measure, compare, order and record length using non-standard measures, e.g. hand spans, paces, pencil lengths, counters, etc.",
        atpPage: 9,
      },
      {
        text: "Describe the length of objects by counting and stating the length in informal units",
        atpPage: 9,
      },
    ],
  },
  {
    code: "G5-T4-03",
    term: 4,
    weeks: "5",
    hours: "6",
    kind: "topic",
    title: "MASS",
    atpPages: "8-9",
    objectives: [
      {
        concept: "Practical measuring",
        text: "Estimate and practically measure 3D objects using measuring instruments such as the following:\n– bathroom scales\n– kitchen scales and\n– balances",
        atpPage: 8,
      },
      {
        concept: "Practical measuring",
        text: "Record, compare and order the mass in grams (g) and kilograms (kg);",
        atpPage: 8,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Solve problems in contexts involving mass",
        atpPage: 8,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Convert between grams and kilograms limited to examples with whole numbers and fractions",
        atpPage: 8,
      },
    ],
    priorKnowledge: [
      {
        text: "Practical measurement and estimation using bathroom scale, kitchen scale and balance.",
        atpPage: 9,
      },
      {
        text: "Measuring units (g and kg) converting between grams and kilograms limited to examples with whole numbers and fractions",
        atpPage: 9,
      },
    ],
  },
  {
    code: "G5-T4-04",
    term: 4,
    weeks: "6",
    hours: "6",
    kind: "topic",
    title: "TRANSFORMATION",
    atpPages: "8-9",
    objectives: [
      {
        concept: "Use transformations to make composite shapes",
        text: "Make composite 2-D shapes including shapes with line symmetry by tracing and moving a 2-D shape in one or more of the following ways:\n– by rotation\n– by translation\n– by reflection",
        atpPage: 8,
      },
      {
        concept: "Use transformations to make tessellations",
        text: "Make tessellated patterns including some patterns with line symmetry by tracing and moving 2-D shapes in one or more of the following ways\n– by rotation\n– by translation\n– by reflection",
        atpPage: 8,
      },
      {
        concept: "Describe patterns",
        text: "Refer to lines, 2-D shapes, 3-D objects, lines of symmetry, rotations, reflections and translations when describing patterns\n– in nature\n– from modern everyday life\n– from our cultural heritage",
        atpPage: 9,
      },
    ],
    priorKnowledge: [
      {
        text: "Put 2-D shapes together to make different composite 2-D shapes including some shapes with line symmetry.",
        atpPage: 9,
      },
      {
        text: "Pack out 2-D shapes to make tessellated patterns including some patterns with line symmetry.",
        atpPage: 9,
      },
      {
        text: "describing patterns in nature, from modern everyday life and our cultural heritage with reference to lines of symmetry, 2-D shapes, 3-D objects",
        atpPage: 9,
      },
    ],
  },
  {
    code: "G5-T4-05",
    term: 4,
    weeks: "7-10",
    hours: "21",
    kind: "revision",
    title: "REVISION / FORMAL ASSESSMENT TASK",
    atpPages: "8",
    note: "TEST: Term 1- 4 topics",
    objectives: [],
    priorKnowledge: [],
  },
];

export const FLAGS: Flag[] = [
  {
    area: "How we copied it",
    issue:
      "Trailing colon after a topic heading ('GEOMETRIC PATTERNS:') dropped; a sub-heading under a capitalised heading is joined with ': ' ('PROBABILITY: Probability experiments').",
    where: "ATP pp.3, 6",
  },
  {
    area: "Not done yet",
    issue:
      "No CAPS cross-references or CAPS term comparison for Grade 5 yet (Grade 4 has them). A teacher or a later stage should add them.",
    where: "Whole file",
  },
  {
    area: "ATP printing issue",
    issue:
      "Common fractions, Equivalent forms: 'Recognize and use equivalent forms of common fractions (fractions in' stops mid-sentence. Copied as printed; we did not guess the ending.",
    where: "ATP p.4",
  },
  {
    area: "ATP printing issue",
    issue:
      "Representing data: '– pictographs (many-to-one correspondence) data and representation)' has an unmatched bracket. Copied as printed.",
    where: "ATP p.5",
  },
  {
    area: "ATP printing issue",
    issue:
      "Capacity/volume: the 'Prerequisite skill or pre-knowledge' cell lists LENGTH items ('Estimate, measure, compare, order and record length using non-standard measures...'). Probably a copy-and-paste error in the ATP. Copied as printed.",
    where: "ATP p.9",
  },
  {
    area: "ATP printing issue",
    issue:
      "Time, prerequisite: 'Read, tell and write time in 12-hour and 24-hour' and 'formats on both analogue and digital instruments...' are printed as two bullets but are one sentence. Joined into one row.",
    where: "ATP p.9",
  },
  {
    area: "ATP printing issue",
    issue:
      "Numeric patterns: 'Flow diagrams' and 'Tables' are printed as their own bullets under 'Determine input values, output values and rules for patterns and relationships:'. Kept as sub-points of that line.",
    where: "ATP p.3",
  },
  {
    area: "ATP printing issue",
    issue:
      "2-D shapes: circles appear twice (as a sub-point of the first bullet and as a second bullet 'focusing on circles'). Both copied as printed.",
    where: "ATP p.3",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 2 INVESTIGATION (3 hours) and Term 3 PROJECT have no week given; the Term 3 project has no hours given.",
    where: "ATP pp.3, 5",
  },
];
