/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Mathematics, Grade 6
 * (English), from docs/sources/2023-24_ATP_Mathematics_Grade_6.pdf.
 *
 * No 2026 ATP for Grade 6 Mathematics was published on the DBE website when this was made, so
 * the most recent official plan (2023/24) is used. It is clearly labelled as such.
 *
 * Same rules as the Grade 4 file (g4-maths-2026-atp.transcription.ts):
 * - Text is copied exactly as printed, including spelling, capitals and the ATP's own typos.
 *   Sub-points are kept on new lines starting with "– " (ticks as "✓ ").
 * - Every row cites the ATP page it is printed on.
 * - No CAPS cross-references yet.
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by extracting the PDF tables with a script and then checking every row by hand against
 * the page images. This file is only used to build the review spreadsheet
 * (data/curriculum/grade6_maths_2023-24_atp_topic_map.xlsx).
 */
import type { Flag, TopicRow } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2023/24 Annual Teaching Plans: Mathematics: Grade 6",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Mathematics_Grade_6.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsIP.aspx",
  subject: "Mathematics",
  grade: 6,
};

export const TOPICS: TopicRow[] = [
  {
    code: "G6-T1-01",
    term: 1,
    weeks: "1-2",
    hours: "9 hrs",
    kind: "topic",
    title: "WHOLE NUMBERS",
    atpPages: "1",
    note: "REVISION OF GRADE 5 WORK (to be integrated into the topics, accordingly)",
    objectives: [
      {
        concept: "Counting, ordering, comparing, representing and place value (6-9-digit numbers)",
        text: "Order, compare and represent numbers up to at least 9-digit numbers",
        atpPage: 1,
      },
      {
        concept: "Counting, ordering, comparing, representing and place value (6-9-digit numbers)",
        text: "Represent prime numbers to at least 100",
        atpPage: 1,
      },
      {
        concept: "Counting, ordering, comparing, representing and place value (6-9-digit numbers)",
        text: "Recognize the place value of digits in whole numbers to at least 9-digit numbers",
        atpPage: 1,
      },
      {
        concept: "Counting, ordering, comparing, representing and place value (6-9-digit numbers)",
        text: "Round off to the nearest 5, 10, 100 and 1 000",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      {
        text: "Counting, ordering, comparing, representing and place value of (4-6-digit numbers)",
        atpPage: 1,
      },
      { text: "Represent odd and even numbers to at least 1 000.", atpPage: 1 },
    ],
  },
  {
    code: "G6-T1-02",
    term: 1,
    weeks: "3-4",
    hours: "12 hrs",
    kind: "topic",
    title: "WHOLE NUMBERS: Addition and subtraction",
    atpPages: "1",
    note: "Note:\n– Ensure that the strategies used do not compromise conceptual understanding\n– Calculator must only be used to check the correctness of the solution",
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Addition and subtraction of whole numbers with at least 5-digit and 6-digit numbers",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use any two of the range of techniques to perform and check written and mental calculations with whole numbers including:\n– Estimation\n– Adding, subtracting in columns\n– Building up and breaking down numbers\n– Rounding off and compensating\n– Using a number line\n– Using addition and subtraction as inverse operations\n– Using a calculator",
        atpPage: 1,
      },
      {
        concept: "Properties of whole numbers",
        text: "Recognise and use the commutative, associative, distributive properties of whole numbers",
        atpPage: 1,
      },
      {
        concept: "Properties of whole numbers",
        text: "0 in terms of its additive property",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems involving whole numbers, including:\n– Financial contexts\n– Measurement contexts",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      { text: "Addition and subtraction of 5-digit numbers", atpPage: 1 },
      { text: "Properties of operations with whole numbers", atpPage: 1 },
    ],
  },
  {
    code: "G6-T1-03",
    term: 1,
    weeks: "5-6",
    hours: "12 hrs",
    kind: "topic",
    title: "WHOLE NUMBERS: Multiplication",
    atpPages: "1",
    note: "Note:\n– Ensure that the strategies used do not compromise conceptual understanding\n– Calculator must only be used to check the correctness of the solution",
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Multiplication of at least whole 4-digit by 3-digit numbers",
        atpPage: 1,
      },
      {
        concept: "Number range for calculations",
        text: "Multiple operations on whole numbers with or without brackets",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use any two of the range of techniques to perform and check written and mental calculations with whole numbers including:\n– Estimation\n– Multiplying in columns\n– Building up and breaking down numbers\n– Doubling and halving\n– Using multiplication and division as inverse operations\n– Using a calculator",
        atpPage: 1,
      },
      {
        concept: "Number range for multiples and factors",
        text: "Multiples of 2-digit and 3-digit numbers",
        atpPage: 1,
      },
      {
        concept: "Number range for multiples and factors",
        text: "Factors of 2-digit and 3-digit whole numbers",
        atpPage: 1,
      },
      {
        concept: "Number range for multiples and factors",
        text: "Prime factors of numbers to at least 100",
        atpPage: 1,
      },
      {
        concept: "Properties of whole numbers",
        text: "Recognise and use the commutative, associative, distributive properties of whole numbers",
        atpPage: 1,
      },
      {
        concept: "Properties of whole numbers",
        text: "1 in terms of its multiplicative property",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems involving whole numbers, including:\n– Financial contexts\n– Measurement contexts\n– Comparing two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      { text: "Multiplication of 3-digit by 2-digit numbers", atpPage: 1 },
      { text: "Prime numbers", atpPage: 1 },
      { text: "Multiples of 2-digits whole numbers to at least 100", atpPage: 1 },
      { text: "Factors of 2-digit whole numbers to at least 100", atpPage: 1 },
      { text: "Properties of operations with whole numbers", atpPage: 1 },
    ],
  },
  {
    code: "G6-T1-04",
    term: 1,
    weeks: "7",
    hours: "3 hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: ASSIGNMENT",
    atpPages: "1",
    note: "Whole numbers: Counting, ordering, comparing, representing and place value; Addition and subtraction; Multiplication. Note: Assignment to be completed in class within 3 hrs",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T1-05",
    term: 1,
    weeks: "8-9",
    hours: "12 hrs",
    kind: "topic",
    title: "WHOLE NUMBERS: Division",
    atpPages: "1",
    note: "Note:\n– Ensure that the strategies used do not compromise conceptual understanding\n– Calculator must only be used to check the correctness of the solution",
    objectives: [
      {
        concept: "Number range for calculations",
        text: "Division of at least whole 4-digit by 3-digit numbers",
        atpPage: 1,
      },
      {
        concept: "Number range for calculations",
        text: "Multiple operations on whole numbers with or without brackets",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use any two of the range of techniques to perform and check written and mental calculations with whole numbers including:\n– Estimation\n– Long division\n– Building up and breaking down numbers\n– Using multiplication and division as inverse operations\n– Using a calculator",
        atpPage: 1,
      },
      {
        concept: "Properties of whole numbers",
        text: "Recognise and use the distributive property of whole numbers",
        atpPage: 1,
      },
      {
        concept: "Properties of whole numbers",
        text: "1 in terms of its multiplicative property",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems involving whole numbers, including:\n– Financial contexts\n– Measurement contexts\n– Comparing two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)\n– Grouping and equal sharing with remainders",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      { text: "Division of 3-digit by 2-digit numbers", atpPage: 1 },
      { text: "Multiples of 2-digits whole numbers to at least 100", atpPage: 1 },
      { text: "Factors of 2-digit whole numbers to at least 100", atpPage: 1 },
      { text: "Properties of operations with whole numbers", atpPage: 1 },
    ],
  },
  {
    code: "G6-T1-06",
    term: 1,
    weeks: "10",
    hours: "3/6 hrs",
    kind: "revision",
    title: "REVISION",
    atpPages: "1",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T1-07",
    term: 1,
    weeks: "11",
    hours: "6/3 hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: TEST",
    atpPages: "1",
    note: "All topics",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T2-01",
    term: 2,
    weeks: "(not stated)",
    hours: "3 hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: INVESTIGATION",
    atpPages: "2",
    note: "Note: Administer an investigation on any ONE of the term 2 topics before teaching it",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T2-02",
    term: 2,
    weeks: "1-2",
    hours: "6 hrs",
    kind: "topic",
    title: "NUMBER SENTENCES",
    atpPages: "2",
    objectives: [
      {
        concept: "NUMBER SENTENCES",
        text: "Write number sentences to describe problem situations",
        atpPage: 2,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "NUMBER SENTENCES",
        text: "Solve and complete number sentences by:\n– Inspection\n– Trial and improvement",
        atpPage: 2,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "NUMBER SENTENCES",
        text: "Check solutions by substitution",
        atpPage: 2,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
    ],
    priorKnowledge: [{ text: "Number sentences at the level of Grade 5", atpPage: 2 }],
  },
  {
    code: "G6-T2-03",
    term: 2,
    weeks: "2-3",
    hours: "6 hrs",
    kind: "topic",
    title: "NUMERIC PATTERNS",
    atpPages: "2",
    objectives: [
      {
        concept: "Investigate and extend patterns",
        text: "Investigate and extend numeric patterns looking for relationships or rules of patterns:\n– Sequences not limited to a constant difference or ratio\n– Of learner’s own creation\n– Represented in tables",
        atpPage: 2,
      },
      {
        concept: "Investigate and extend patterns",
        text: "Describe observed relationships or rules in learner’s own words",
        atpPage: 2,
      },
      {
        concept: "Input and output values",
        text: "Determine input values, output values and rules for the patterns and relationships using:\n– flow diagrams\n– tables",
        atpPage: 2,
      },
      {
        concept: "Equivalent forms",
        text: "Determine equivalence of different descriptions of the same relationship or rule presented:\n– Verbally\n– In a flow diagram\n– In a table\n– By a number sentence",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Investigate and extend patterns", atpPage: 2 },
      { text: "Describe patterns in own words", atpPage: 2 },
      { text: "Describe general rules observed in patterns", atpPage: 2 },
      { text: "Determine input and output values", atpPage: 2 },
    ],
  },
  {
    code: "G6-T2-04",
    term: 2,
    weeks: "4-5",
    hours: "6 hrs",
    kind: "topic",
    title: "GEOMETRIC PATTERNS",
    atpPages: "2",
    objectives: [
      {
        concept: "Investigate and extend patterns",
        text: "Investigate and extend geometric patterns looking for relationships or rules of patterns:\n– Represented in physical or diagram form\n– Sequences not limited to a constant difference or ratio\n– Of learner’s own creation",
        atpPage: 2,
      },
      {
        concept: "Investigate and extend patterns",
        text: "Describe observed relationships or rules in learner’s own words",
        atpPage: 2,
      },
      {
        concept: "Input and output values",
        text: "Determine input values, output values and rules for the patterns and relationships using:\n– Flow diagrams\n– Tables",
        atpPage: 2,
      },
      {
        concept: "Equivalent forms",
        text: "Determine equivalence of different descriptions of the same relationship or rule presented:\n– Verbally\n– In a flow diagram\n– In a table\n– By a number sentence",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Investigate and extend patterns", atpPage: 2 },
      { text: "Describe patterns in own words", atpPage: 2 },
    ],
  },
  {
    code: "G6-T2-05",
    term: 2,
    weeks: "5-7",
    hours: "15 hrs",
    kind: "topic",
    title: "COMMON FRACTIONS",
    atpPages: "2",
    objectives: [
      {
        concept: "Describing and ordering fractions",
        text: "Compare and order common fractions, including specifically tenths and hundredths",
        atpPage: 2,
      },
      {
        concept: "Calculations with fractions:",
        text: "Addition and subtraction of common fractions in which one denominator is a multiple of another",
        atpPage: 2,
      },
      {
        concept: "Calculations with fractions:",
        text: "Addition and subtraction of mixed numbers",
        atpPage: 2,
      },
      { concept: "Calculations with fractions:", text: "Fractions of whole numbers", atpPage: 2 },
      {
        concept: "Solving problems",
        text: "Solve problems in contexts involving common fractions, including grouping and sharing",
        atpPage: 2,
      },
      { concept: "Percentages", text: "Find percentages of whole numbers", atpPage: 2 },
      {
        concept: "Equivalent forms",
        text: "Recognise and use equivalent forms of common fractions with 1-digit or 2-digit denominators (fractions in which one denominator is a multiple of another)",
        atpPage: 2,
      },
      {
        concept: "Equivalent forms",
        text: "Recognise equivalence between common fraction and percentage forms of the same number",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Whole numbers", atpPage: 2 },
      { text: "Equal sharing", atpPage: 2 },
      { text: "Fractions of whole numbers", atpPage: 2 },
      { text: "Equivalence", atpPage: 2 },
    ],
  },
  {
    code: "G6-T2-06",
    term: 2,
    weeks: "8-9",
    hours: "12 hrs",
    kind: "topic",
    title: "DECIMAL FRACTIONS",
    atpPages: "2",
    objectives: [
      {
        concept: "Recognising, ordering and place value of decimal fractions",
        text: "Count forwards and backwards in decimal fractions to at least two decimal places",
        atpPage: 2,
      },
      {
        concept: "Recognising, ordering and place value of decimal fractions",
        text: "Compare and order decimal fractions to at least two decimal places",
        atpPage: 2,
      },
      {
        concept: "Recognising, ordering and place value of decimal fractions",
        text: "Place value of digits to at least two decimal places",
        atpPage: 2,
      },
      {
        concept: "Calculations with decimal fractions",
        text: "Addition and subtraction of decimal fractions of at least two decimal places",
        atpPage: 2,
      },
      {
        concept: "Calculations with decimal fractions",
        text: "Multiply decimal fractions by 10 and 100",
        atpPage: 2,
      },
      {
        concept: "Solving problems",
        text: "Solve problems in context involving decimal fractions",
        atpPage: 2,
      },
      {
        concept: "Equivalent forms:",
        text: "Recognise equivalence between common fraction and decimal fraction forms of the same number",
        atpPage: 2,
      },
      {
        concept: "Equivalent forms:",
        text: "Recognise equivalence between common fraction, decimal fraction and percentage forms of the same number",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Common fractions", atpPage: 2 },
      { text: "Percentages", atpPage: 2 },
      { text: "Compare and order tenths and hundredths", atpPage: 2 },
      { text: "Fractions of whole numbers", atpPage: 2 },
      { text: "Equivalence", atpPage: 2 },
    ],
  },
  {
    code: "G6-T2-07",
    term: 2,
    weeks: "10",
    hours: "4 hrs",
    kind: "revision",
    title: "REVISION OF TERM 1 & 2 WORK",
    atpPages: "2",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T2-08",
    term: 2,
    weeks: "11",
    hours: "6 hrs",
    kind: "assessment",
    title: "ASSESSMENT TASK: TEST",
    atpPages: "2",
    note: "All term 1 & 2 topics",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T3-01",
    term: 3,
    weeks: "(not stated)",
    hours: "(not stated)",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: PROJECT",
    atpPages: "3-4",
    note: "Note: The project must cover a combination of topics from term 1-3 and must be completed before the end of term 3",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T3-02",
    term: 3,
    weeks: "1-2",
    hours: "6 hrs",
    kind: "topic",
    title: "LENGTH",
    atpPages: "3-4",
    objectives: [
      {
        concept: "Practical measuring",
        text: "Estimate and practically measure 2D shapes and 3D objects using measuring instruments such as:\n– Rulers\n– Metre sticks\n– Tape measures\n– Trundle wheels",
        atpPage: 3,
      },
      {
        concept: "Practical measuring",
        text: "Record, compare and order lengths of shapes and objects in millimetres (mm), centimetres (cm), metres (m), kilometres (km)",
        atpPage: 3,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Solve problems in contexts involving length",
        atpPage: 3,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Convert between millimetres (mm), centimetres (cm), metres (m) and kilometres (km)",
        atpPage: 3,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Conversions should include common fractions and decimal fractions forms to 2 decimal places",
        atpPage: 3,
      },
    ],
    priorKnowledge: [
      { text: "Estimating, measuring, recording, comparing and ordering length", atpPage: 4 },
      { text: "Use measuring instruments", atpPage: 4 },
      { text: "Units of length", atpPage: 4 },
      { text: "Solve problems in contexts", atpPage: 4 },
      { text: "Conversions limited to whole numbers and common fractions", atpPage: 4 },
    ],
  },
  {
    code: "G6-T3-03",
    term: 3,
    weeks: "2-4",
    hours: "12 hrs",
    kind: "topic",
    title: "PROPERTIES OF 2D SHAPES",
    atpPages: "3-4",
    objectives: [
      {
        concept: "Range of shapes",
        text: "Regular and irregular polygons\n– Triangles, squares, rectangles, parallelograms, other quadrilaterals, pentagons, hexagons, heptagons, octagons",
        atpPage: 3,
      },
      {
        concept: "Range of shapes",
        text: "Similarities and differences between rectangles and parallelograms",
        atpPage: 3,
      },
      {
        concept: "Features of shapes",
        text: "Describe, sort and compare 2D shapes in terms of\n– Number of sides\n– Length of sides\n– Size of angles\n✓ Acute\n✓ Right\n✓ Obtuse\n✓ Straight\n✓ Reflex\n✓ Revolution",
        atpPage: 3,
      },
      { concept: "Further activities", text: "Draw 2D shapes on grid paper", atpPage: 3 },
      {
        concept: "Further activities",
        text: "Draw circles, patterns in circles and patterns with circles using a pair of compasses",
        atpPage: 3,
      },
      {
        concept: "Angles",
        text: "Recognise and name the following angles in 2D shapes:\n– Acute\n– Right\n– Obtuse\n– Straight\n– Reflex\n– Revolution",
        atpPage: 3,
      },
    ],
    priorKnowledge: [
      { text: "Similarities and differences between squares and rectangles", atpPage: 4 },
      {
        text: "Recognise and describe angles in 2D shapes:\n– Right angles\n– Angles smaller than right angles\n– Angles greater than right angles",
        atpPage: 4,
      },
      {
        text: "Describe, sort and compare 2D shapes in terms of\n– Straight and curved sides\n– Number of sides\n– Lengths of sides\n– Angles in shapes, limited to right angles, angles smaller than right angles and angles greater than right angles",
        atpPage: 4,
      },
    ],
  },
  {
    code: "G6-T3-04",
    term: 3,
    weeks: "5-6",
    hours: "9 hrs",
    kind: "topic",
    title: "SYMMETRY",
    atpPages: "3-4",
    note: "Includes TRANSFORMATIONS (6 hrs)",
    objectives: [
      {
        concept: "SYMMETRY",
        text: "Recognize, draw and describe lines of symmetry in 2-D shapes",
        atpPage: 3,
        note: "Printed as a bold heading under SYMMETRY.",
      },
      {
        concept: "TRANSFORMATIONS (6 hrs): Use transformations to make composite shapes",
        text: "Make composite 2D shapes including shapes with line symmetry by tracing and moving a 2D shape in one or more of the following ways:\n– By rotation\n– By translation\n– By reflection",
        atpPage: 3,
        note: "Printed as separate lines without bullets; shown here as sub-points.",
      },
      {
        concept: "Use transformations to make tessellations",
        text: "Make tessellated patterns including some patterns with line symmetry by tracing and moving 2D shapes in one or more of the following ways:\n– By rotation\n– By translation\n– By reflection",
        atpPage: 3,
        note: "Printed as separate lines without bullets; shown here as sub-points.",
      },
      {
        concept: "Describe patterns",
        text: "Refer to lines, 2D shapes, 3D objects and/or lines of symmetry and/or rotations and/or reflections and/or translations when describing patterns:\n– In nature\n– From modern everyday life\n– From our cultural heritage",
        atpPage: 3,
        note: "Printed as separate lines without bullets; shown here as sub-points.",
      },
      {
        concept: "Enlargement and reductions",
        text: "Draw enlargement and reductions of 2D shapes to compare size and shape of\n– Triangles\n– Quadrilaterals",
        atpPage: 3,
        note: "Printed as separate lines without bullets; shown here as sub-points.",
      },
    ],
    priorKnowledge: [
      { text: "2D shapes", atpPage: 4 },
      { text: "Symmetry", atpPage: 4 },
      { text: "Similarities and differences between cubes and rectangular prisms", atpPage: 4 },
      {
        text: "Describe, sort and compare 3-D objects in terms of:\n– Shape of faces\n– Number of faces\n– Flat and curved surfaces",
        atpPage: 4,
      },
    ],
  },
  {
    code: "G6-T3-05",
    term: 3,
    weeks: "7",
    hours: "6 hrs",
    kind: "topic",
    title: "PROPERTIES OF 3D OBJECTS",
    atpPages: "3-4",
    objectives: [
      {
        concept: "Range of objects",
        text: "Recognise, visualize and name 3-D objects in the environment and geometric settings, focusing on:\n– rectangular prisms\n– cubes\n– tetrahedrons\n– pyramids",
        atpPage: 3,
      },
      {
        concept: "Range of objects",
        text: "Similarities and differences between tetrahedrons and other pyramids",
        atpPage: 3,
      },
      {
        concept: "Characteristics of objects",
        text: "Describe, sort and compare 3-D objects in terms of:\n– number and shape of faces\n– number of vertices\n– number of edges",
        atpPage: 3,
      },
      {
        concept: "Further activities",
        text: "Make 3D models using:\n– drinking straws, toothpicks etc.\n– nets",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G6-T3-06",
    term: 3,
    weeks: "8-9",
    hours: "9 hrs",
    kind: "topic",
    title: "AREA, PERIMETER AND VOLUME",
    atpPages: "3-4",
    objectives: [
      {
        concept: "Perimeter",
        text: "Measure perimeter using rulers or measuring tapes",
        atpPage: 3,
      },
      {
        concept: "Measurement of area",
        text: "Continue to find areas of regular and irregular shapes by counting squares on grids",
        atpPage: 3,
      },
      {
        concept: "Measurement of area",
        text: "Develop rules for calculating the areas of squares and rectangles",
        atpPage: 3,
      },
      {
        concept: "Measurement of volume",
        text: "Continue to find volume/capacity of objects by packing or filling them",
        atpPage: 3,
      },
      {
        concept: "Measurement of volume",
        text: "Develop an understanding of why the volume of rectangular prisms is given by length multiplied by width multiplied by height",
        atpPage: 3,
      },
      {
        concept: "Investigate",
        text: "Relationship between perimeter and area of rectangles and squares.",
        atpPage: 3,
      },
      {
        concept: "Investigate",
        text: "Relationship between surface area and volume of rectangular prisms",
        atpPage: 3,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G6-T3-07",
    term: 3,
    weeks: "10",
    hours: "6 hrs",
    kind: "revision",
    title: "REVISION",
    atpPages: "3-4",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T3-08",
    term: 3,
    weeks: "11",
    hours: "4 hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASKS: TEST",
    atpPages: "3-4",
    note: "All term 3 topics",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T4-01",
    term: 4,
    weeks: "1-2",
    hours: "9 hrs",
    kind: "topic",
    title: "MASS",
    atpPages: "5",
    objectives: [
      {
        concept: "Practical measuring",
        text: "Estimate and practically measure 3D objects using measuring instruments such as:\n– Bathroom scales (analogue and digital);\n– Kitchen scales (analogue and digital)\n– Balances",
        atpPage: 5,
      },
      {
        concept: "Practical measuring",
        text: "Record, compare and order mass of objects in grams (g) and kilograms (kg)",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Solve problems in contexts involving mass",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Convert between grams and kilograms to include fraction and decimal forms (to 2 decimal places)",
        atpPage: 5,
      },
    ],
    priorKnowledge: [
      { text: "Estimating, measuring, recording, comparing and ordering mass", atpPage: 5 },
      { text: "Use measuring instruments", atpPage: 5 },
      { text: "Units of mass", atpPage: 5 },
      { text: "Solve problems in contexts", atpPage: 5 },
      { text: "Conversions limited to whole numbers and common fractions", atpPage: 5 },
    ],
  },
  {
    code: "G6-T4-02",
    term: 4,
    weeks: "3",
    hours: "6 hrs",
    kind: "topic",
    title: "TIME",
    atpPages: "5",
    objectives: [
      {
        concept: "Reading time and time instruments",
        text: "Read, tell and write time in 12-hour and 24-hour formats on both analogue and digital instruments in:\n– Hours\n– Minutes\n– Seconds",
        atpPage: 5,
      },
      {
        concept: "Reading time and time instruments",
        text: "Instruments include clocks, watches and stopwatches",
        atpPage: 5,
      },
      {
        concept: "Reading calendars",
        text: "Reading calendars",
        atpPage: 5,
        note: "In the ATP this is a heading with no bullet points under it.",
      },
      {
        concept: "Calculations and problem-solving related to time",
        text: "Solve problems in contexts involving time",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving related to time",
        text: "Read time zone maps and calculating time differences based on time zones",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving related to time",
        text: "Calculation of time intervals where time is given in:\n– Seconds and/or minutes;\n– Minutes and/or hours\n– Hours and /or days\n– Days and/or weeks and/or months\n– Years and/or decades\n– Centuries and/or decades and/or years",
        atpPage: 5,
      },
    ],
    priorKnowledge: [
      {
        text: "Calculation of the number of days between any two dates within the same or consecutive years",
        atpPage: 5,
      },
      {
        text: "Calculation of time intervals where time is given in minutes or hours only",
        atpPage: 5,
      },
    ],
  },
  {
    code: "G6-T4-03",
    term: 4,
    weeks: "4",
    hours: "6 hrs",
    kind: "topic",
    title: "CAPACITY AND VOLUME",
    atpPages: "5",
    objectives: [
      {
        concept: "Practical measuring",
        text: "Estimate and practically measure 3D objects using measuring instruments such as:\n– Measuring spoons\n– Measuring cups,\n– Measuring jugs",
        atpPage: 5,
      },
      {
        concept: "Practical measuring",
        text: "Record, compare and order capacity and volume of 3D objects in millilitres (ml), litres (l) and kilolitres (kl)",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Solve problems in contexts involving capacity/volume",
        atpPage: 5,
      },
      {
        concept: "Calculations and problem-solving",
        text: "Convert between kilolitres, litres and millilitres to include fraction and decimal forms (to 2 decimal places)",
        atpPage: 5,
      },
    ],
    priorKnowledge: [
      { text: "Number sentences", atpPage: 5 },
      {
        text: "All operations with whole numbers, common fractions and decimal fractions",
        atpPage: 5,
      },
    ],
  },
  {
    code: "G6-T4-04",
    term: 4,
    weeks: "5-6",
    hours: "12 hrs",
    kind: "topic",
    title: "DATA HANDLING",
    atpPages: "5",
    note: "Note: PROVIDE LEARNERS WITH DATA TO SAVE TIME",
    objectives: [
      {
        concept: "Collecting and organising data: Collect data",
        text: "Use tally marks and tables for recording",
        atpPage: 5,
      },
      {
        concept: "Collecting and organising data: Collect data",
        text: "Use simple questionnaires (yes/no type response)",
        atpPage: 5,
      },
      {
        concept: "Collecting and organising data: Collect data",
        text: "Order data from smallest group to largest group",
        atpPage: 5,
      },
      {
        concept: "Representing data",
        text: "Draw a variety of graphs to display and interpret data including:\n– Pictographs with many-to-one representations\n– Bar graphs and double bar graphs",
        atpPage: 5,
      },
      {
        concept: "Analysing, interpreting and reporting data",
        text: "Critically read and interpret data represented in:\n– Words\n– Pictographs\n– Bar graphs\n– Double bar graphs\n– Pie charts",
        atpPage: 5,
      },
      {
        concept: "Analysing, interpreting and reporting data",
        text: "Analyse data by answering questions related to:\n– Data categories, including data intervals\n– Data sources and contexts\n– Central tendencies – (mode and median)",
        atpPage: 5,
      },
      {
        concept: "Analysing, interpreting and reporting data",
        text: "Summarise data verbally and in short written paragraphs that include\n– Drawing conclusions about the data\n– Making predictions based on the data",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G6-T4-05",
    term: 4,
    weeks: "7",
    hours: "6 hrs",
    kind: "topic",
    title: "USE ALL FOUR BASIC OPERATIONS TO SOLVE PROBLEMS IN CONTEXT",
    atpPages: "5",
    objectives: [
      {
        concept: "Solving problems",
        text: "Solve problems in contexts involving whole numbers and fractions, including:\n– Financial contexts\n– Measurement contexts\n– Fractions, including grouping and equal sharing\n– Comparing two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G6-T4-06",
    term: 4,
    weeks: "8",
    hours: "6 hrs",
    kind: "revision",
    title: "REVISION",
    atpPages: "5",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G6-T4-07",
    term: 4,
    weeks: "9-10",
    hours: "6 hrs + 3 hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: TEST",
    atpPages: "5",
    note: "Term 3 & 4 topics and fundamental topics of term 1 & 2",
    objectives: [],
    priorKnowledge: [],
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "This is the 2023/24 ATP. No 2026 ATP for Grade 6 Mathematics was on the DBE website (checked December 2026). It is stored inside the app's '2026 ATP' curriculum set, but every topic cites this 2023/24 document. Replace it when the DBE publishes a newer plan.",
    where: "Whole file",
  },
  {
    area: "Not done yet",
    issue: "No CAPS cross-references or CAPS term comparison for Grade 6 yet (Grade 4 has them).",
    where: "Whole file",
  },
  {
    area: "How we copied it",
    issue:
      "Term 1: three topics are printed as 'WHOLE NUMBERS' with a bold sub-heading (Addition and subtraction; Multiplication; Division). We joined heading and sub-heading as 'WHOLE NUMBERS: Addition and subtraction' etc. so children can tell them apart.",
    where: "ATP p.1",
  },
  {
    area: "ATP printing issue",
    issue:
      "The Term 3 page title says 'MATHEMATICS: GRADE 5 (TERM 3)' although this is the Grade 6 plan (the running header says Grade 6).",
    where: "ATP p.3",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 1: Revision is '3/6 hrs' and the Test is '6/3 hrs'. Copied as printed; a teacher should say which applies.",
    where: "ATP p.1",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 2: the week headers do not line up with the topic columns (Number sentences / Numeric patterns around Week 2; Geometric patterns / Common fractions around Week 5). Recorded as weeks 1-2, 2-3, 4-5 and 5-7.",
    where: "ATP p.2",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 3: the prerequisite cell under SYMMETRY (weeks 5-6) lists 3-D object items (cubes and rectangular prisms, faces, surfaces); the PROPERTIES OF 3D OBJECTS column (week 7) has none. Copied under Symmetry as printed.",
    where: "ATP p.4",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 3 SYMMETRY also contains 'TRANSFORMATIONS (6 hrs)' inside a 9-hour column. Its lists ('By rotation', 'In nature', 'Triangles' ...) are printed as plain lines; shown as sub-points.",
    where: "ATP p.3",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 2 INVESTIGATION (3 hrs) and Term 3 PROJECT have no week given; the Term 3 project has no hours given.",
    where: "ATP pp.2, 3",
  },
];
