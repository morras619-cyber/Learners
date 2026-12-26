/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Mathematics, Grade 7
 * (English), from docs/sources/2023-24_ATP_Mathematics_Grade_7.pdf.
 *
 * No 2026 ATP for Grade 7 Mathematics was published on the DBE website when this was made, so
 * the most recent official plan (2023/24) is used. It is clearly labelled as such.
 *
 * Same rules as the Grade 4 file (g4-maths-2026-atp.transcription.ts):
 * - Text is copied exactly as printed, including spelling, capitals and the ATP's own typos.
 *   Sub-points are kept on new lines starting with "– ".
 * - Every row cites the ATP page it is printed on.
 * - No CAPS cross-references yet.
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by extracting the PDF tables with a script and then checking every row by hand against
 * the page images. This file is only used to build the review spreadsheet
 * (data/curriculum/grade7_maths_2023-24_atp_topic_map.xlsx).
 */
import type { Flag, TopicRow } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2023/24 Annual Teaching Plans: Mathematics: Grade 7",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Mathematics_Grade_7.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsSP.aspx",
  subject: "Mathematics",
  grade: 7,
};

export const TOPICS: TopicRow[] = [
  {
    code: "G7-T1-01",
    term: 1,
    weeks: "1-4",
    hours: "13,5 hrs",
    kind: "topic",
    title: "WHOLE NUMBERS",
    atpPages: "1",
    note: "N.B. Calculator is only used to check the correctness of the answer",
    objectives: [
      {
        concept: "WHOLE NUMBERS",
        text: "Revise the following:\n– Ordering and comparing whole numbers\n– Properties of operations with whole numbers\n– Calculations using all operations with whole numbers",
        atpPage: 1,
        note: "No sub-heading printed above this line: the topic heading is used.",
      },
      {
        concept: "Calculation techniques",
        text: "Use any strategy to perform and check written and mental calculations of whole numbers including:\n– Long division\n– Adding, subtracting and multiplying in columns\n– Estimation\n– Rounding off and compensating\n– Using a calculator",
        atpPage: 1,
      },
      {
        concept: "Multiples and factors",
        text: "List prime factors of numbers to at least 3-digit whole numbers",
        atpPage: 1,
      },
      {
        concept: "Multiples and factors",
        text: "Find the LCM and HCF of whole numbers by inspection or factorisation",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems involving whole numbers, including:\n– Comparing of two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)\n– Sharing in a given ratio where the whole is given",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems that involve whole numbers, percentages and decimal fractions in financial contexts such as:\n– Profit, loss and discount\n– Budgets\n– Accounts\n– Loans\n– Simple interest",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      { text: "Order, compare, represent and place value of 9-digit numbers", atpPage: 1 },
      { text: "Rounding off to the nearest 5, 10, 100, 1000, 10 000, etc.", atpPage: 1 },
      { text: "All operations with whole numbers", atpPage: 1 },
      { text: "Multiples and factors of 3-digit whole numbers", atpPage: 1 },
      { text: "Prime factors of 2-digit whole numbers up to 100", atpPage: 1 },
      { text: "Properties of operations with whole numbers", atpPage: 1 },
      { text: "Identity element of 0 and 1", atpPage: 1 },
    ],
  },
  {
    code: "G7-T1-02",
    term: 1,
    weeks: "4-5",
    hours: "2 hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: ASSIGNMENT",
    atpPages: "1",
    note: "Whole numbers. N.B. Assignment to be done in class over 2 hrs",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T1-03",
    term: 1,
    weeks: "5-7",
    hours: "9 hrs",
    kind: "topic",
    title: "COMMON FRACTIONS",
    atpPages: "1",
    objectives: [
      {
        concept: "Ordering, comparing and simplifying common fractions",
        text: "Extend to thousandths",
        atpPage: 1,
      },
      {
        concept: "Calculations with fractions",
        text: "Addition and subtraction of fractions including mixed numbers where one denominator is not a multiple of the other",
        atpPage: 1,
      },
      {
        concept: "Calculations with fractions",
        text: "Multiplication common fractions, including mixed numbers, not limited to fractions where one denominator is a multiple of another",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Convert mixed numbers to common fractions in order to perform calculations with them",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use knowledge of multiples and factors to write fractions in the simplest form before or after calculations",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use knowledge of equivalent fractions to add and subtract common fractions",
        atpPage: 1,
      },
      { concept: "Percentages", text: "Calculate the percentage of part of a whole", atpPage: 1 },
      {
        concept: "Percentages",
        text: "Calculate percentage increase or decrease of whole numbers",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems in contexts involving common fractions and mixed numbers, including grouping and sharing; and finding fractions of whole numbers",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems in contexts involving percentages",
        atpPage: 1,
        note: "Printed as two bullets ('Solve problems in contexts' / 'involving percentages'); one sentence.",
      },
    ],
    priorKnowledge: [
      { text: "Ordering and comparing fractions specifically tenths and hundredths", atpPage: 1 },
      {
        text: "Addition and subtraction of common fractions, including mixed numbers where one denominator is a multiple of another",
        atpPage: 1,
      },
      {
        text: "Recognise and use equivalent forms of common fractions with 1-digit or 2-digit denominators",
        atpPage: 1,
      },
      { text: "Finding fractions of whole numbers", atpPage: 1 },
      { text: "Finding percentages of whole numbers", atpPage: 1 },
      { text: "Equivalence between fractions and percentage forms of the same number", atpPage: 1 },
    ],
  },
  {
    code: "G7-T1-04",
    term: 1,
    weeks: "7-9",
    hours: "11,5 hrs",
    kind: "topic",
    title: "DECIMAL FRACTIONS",
    atpPages: "1",
    objectives: [
      {
        concept: "Ordering and comparing decimal fractions",
        text: "Count forwards and backwards in decimal fractions to at least 3 decimal places",
        atpPage: 1,
      },
      {
        concept: "Ordering and comparing decimal fractions",
        text: "Place value of decimals to at least 3 decimal places",
        atpPage: 1,
      },
      {
        concept: "Ordering and comparing decimal fractions",
        text: "Order and compare decimal fractions to at least 3 decimals",
        atpPage: 1,
      },
      {
        concept: "Ordering and comparing decimal fractions",
        text: "Rounding off decimal fractions to at least 2 decimal places",
        atpPage: 1,
      },
      {
        concept: "Calculations with decimal fractions",
        text: "Addition and subtraction to decimal fractions of at least three decimal places",
        atpPage: 1,
      },
      {
        concept: "Calculations with decimal fractions",
        text: "Multiply decimal fractions to include:\n– Decimal fractions to at least 3 decimal places by whole numbers\n– Decimal fractions to at least 2 decimal places by decimal fractions to at least 1 decimal place",
        atpPage: 1,
      },
      {
        concept: "Calculations with decimal fractions",
        text: "Divide decimal fractions to include decimal fractions to at least 3 decimal places by whole numbers",
        atpPage: 1,
      },
      {
        concept: "Calculation techniques",
        text: "Use knowledge of place value to estimate the number of decimal places in the result before",
        atpPage: 1,
        note: "Printed like this: the sentence stops after 'before'.",
      },
      {
        concept: "Calculation techniques",
        text: "Use rounding off and a calculator to check results where appropriate",
        atpPage: 1,
      },
      {
        concept: "Solving problems",
        text: "Solve problems in context involving decimal fractions",
        atpPage: 1,
      },
      {
        concept: "Equivalent forms",
        text: "Recognise equivalence between common fraction and decimal fraction forms of the same number",
        atpPage: 1,
      },
      {
        concept: "Equivalent forms",
        text: "Recognise equivalence between common fraction, decimal fraction and percentage forms of the same number",
        atpPage: 1,
      },
    ],
    priorKnowledge: [
      {
        text: "Count forwards and backwards in decimal fractions to at least two decimal places",
        atpPage: 1,
      },
      { text: "Compare and order decimal fractions to at least two decimal places", atpPage: 1 },
      { text: "Place value of digits to at least two decimal places", atpPage: 1 },
      { text: "Rounding off decimal fractions to at least 1 decimal place", atpPage: 1 },
      {
        text: "Addition and subtraction of decimal fractions of at least two decimal places",
        atpPage: 1,
      },
      { text: "Multiplication of decimal fractions by 10 and 100", atpPage: 1 },
      { text: "Equivalence between fractions and percentage forms of the same number", atpPage: 1 },
    ],
  },
  {
    code: "G7-T1-05",
    term: 1,
    weeks: "10",
    hours: "4,5 (3,5) hrs",
    kind: "revision",
    title: "REVISION",
    atpPages: "1",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T1-06",
    term: 1,
    weeks: "11",
    hours: "3,5 (4,5) hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: TEST",
    atpPages: "1",
    note: "All topics",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T2-01",
    term: 2,
    weeks: "(not stated)",
    hours: "(not stated)",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: INVESTIGATION",
    atpPages: "2",
    note: "N.B. Administer an investigation on any ONE of the term 2 topics before teaching it",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T2-02",
    term: 2,
    weeks: "1-2",
    hours: "4,5 hrs",
    kind: "topic",
    title: "EXPONENTS",
    atpPages: "2",
    objectives: [
      {
        concept: "Mental calculations",
        text: "Determine squares to at least 12² and their square roots",
        atpPage: 2,
      },
      {
        concept: "Mental calculations",
        text: "Determine cubes to at least 6³ and their cube roots",
        atpPage: 2,
      },
      {
        concept: "Comparing and representing numbers in exponential form",
        text: "Compare and represent whole numbers in exponential form: aᵇ = a × a × a × ... for b number of factors",
        atpPage: 2,
        note: "Printed as a formula (a to the power b).",
      },
      {
        concept: "Calculations using numbers in exponential form",
        text: "Recognise and use the appropriate laws of operations with numbers involving exponents and square and cube roots",
        atpPage: 2,
      },
      {
        concept: "Calculations using numbers in exponential form",
        text: "Calculations involving all four operations using numbers in exponential form, limited exponents up to 5, and square and cube roots",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "All four operations with whole numbers", atpPage: 2 },
      { text: "Comparing whole numbers", atpPage: 2 },
    ],
  },
  {
    code: "G7-T2-03",
    term: 2,
    weeks: "2-5",
    hours: "9 hrs",
    kind: "topic",
    title: "INTEGERS",
    atpPages: "2",
    objectives: [
      {
        concept: "Counting, ordering and comparing integers",
        text: "Count forwards and backwards in integers for any interval",
        atpPage: 2,
      },
      {
        concept: "Counting, ordering and comparing integers",
        text: "Recognise, order and compare integers",
        atpPage: 2,
      },
      { concept: "Calculations with integers", text: "Add and subtract with integers", atpPage: 2 },
      {
        concept: "Properties of integers",
        text: "Recognise and use commutative and associative properties of addition for integers",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Number line", atpPage: 2 },
      { text: "Addition and subtraction with whole numbers", atpPage: 2 },
    ],
  },
  {
    code: "G7-T2-04",
    term: 2,
    weeks: "6-7",
    hours: "9 hrs",
    kind: "topic",
    title: "NUMERIC AND GEOMETRIC PATTERNS",
    atpPages: "2",
    objectives: [
      {
        concept: "Investigate and extend patterns",
        text: "Investigate and extend numeric and geometric patterns looking for relationships between numbers, including patterns:\n– Represented in physical or diagram form\n– Not limited to sequences involving a constant\n– Difference or ratio\n– Of learner’s own creation\n– Represented in tables",
        atpPage: 2,
      },
      {
        concept: "Investigate and extend patterns",
        text: "Describe and justify the general rules for observed relationships between numbers in own words",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "All operations with whole numbers", atpPage: 2 },
      { text: "Addition and subtraction as inverse operations", atpPage: 2 },
      {
        text: "Multiplication and division as inverse operations (with whole numbers)",
        atpPage: 2,
      },
      { text: "Addition and subtraction of integers", atpPage: 2 },
      {
        text: "Investigate and extend numeric and geometric patterns looking for relationships in patterns not limited to constant difference or ratio",
        atpPage: 2,
      },
      {
        text: "Describe the general rules for the observed relationships with patterns limited to constant difference or ratio",
        atpPage: 2,
      },
    ],
  },
  {
    code: "G7-T2-05",
    term: 2,
    weeks: "8-9",
    hours: "9 hrs",
    kind: "topic",
    title: "FUNCTIONS AND RELATIONSHIPS",
    atpPages: "2",
    objectives: [
      {
        concept: "Input and output values",
        text: "Determine input values, output values or rules for patterns and relationships using:\n– Flow diagrams\n– Tables\n– Formulae",
        atpPage: 2,
      },
      {
        concept: "Equivalent forms",
        text: "Determine, interpret and justify equivalence of different descriptions of the same relationship or rule presented:\n– Verbally\n– In flow diagrams\n– In tables\n– By formulae\n– By number sentences",
        atpPage: 2,
      },
    ],
    priorKnowledge: [
      { text: "Input and output values with whole numbers", atpPage: 2 },
      {
        text: "Equivalent representations of different descriptions of the same relationship or rule presented\n– Verbally\n– In a flow diagram\n– In a table\n– By a number sentence",
        atpPage: 2,
      },
      { text: "Rules for calculating the areas of squares and rectangles", atpPage: 2 },
      { text: "Rules for calculating the volume of rectangular prisms", atpPage: 2 },
    ],
  },
  {
    code: "G7-T2-06",
    term: 2,
    weeks: "10",
    hours: "4 hrs",
    kind: "revision",
    title: "REVISION",
    atpPages: "2",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T2-07",
    term: 2,
    weeks: "11",
    hours: "3 hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: TEST",
    atpPages: "2",
    note: "All term 1 & 2 topics",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T3-01",
    term: 3,
    weeks: "(not stated)",
    hours: "(not stated)",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: PROJECT",
    atpPages: "3",
    note: "N.B. The project must cover a combination of topics from term 1 to term 3 and must be completed before the end of term 3",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T3-02",
    term: 3,
    weeks: "1-4",
    hours: "13,5 hrs",
    kind: "topic",
    title: "CONSTRUCTION OF GEOMETRIC FIGURES",
    atpPages: "3",
    objectives: [
      {
        concept: "Measuring angles",
        text: "Accurately use a protractor to measure and classify angles:\n– < 90° (acute angles)\n– Right-angles\n– >90° (obtuse angles)\n– Straight angles\n– >180° but less than 360° (reflex angles)",
        atpPage: 3,
        note: "Degree signs are printed as a raised 'o'.",
      },
      {
        concept: "Constructions",
        text: "Accurately construct the following using a compass, ruler and protractor, limited to:\n– Angles, to one degree of accuracy\n– Parallel lines\n– Perpendicular lines",
        atpPage: 3,
      },
      { concept: "Constructions", text: "Describe and name parts of a circle", atpPage: 3 },
      { concept: "GEOMETRY OF STRAIGHT LINES: Define", text: "Line segment", atpPage: 3 },
      { concept: "GEOMETRY OF STRAIGHT LINES: Define", text: "Ray", atpPage: 3 },
      { concept: "GEOMETRY OF STRAIGHT LINES: Define", text: "Straight line", atpPage: 3 },
      { concept: "GEOMETRY OF STRAIGHT LINES: Define", text: "Parallel lines", atpPage: 3 },
      { concept: "GEOMETRY OF STRAIGHT LINES: Define", text: "Perpendicular lines", atpPage: 3 },
    ],
    priorKnowledge: [
      { text: "Straight sides and curved sides", atpPage: 3 },
      { text: "Types of angles and their definitions", atpPage: 3 },
    ],
  },
  {
    code: "G7-T3-03",
    term: 3,
    weeks: "5-6",
    hours: "9 hrs",
    kind: "topic",
    title: "GEOMETRY OF 2D SHAPES",
    atpPages: "3",
    objectives: [
      {
        concept: "Classifying 2D shapes",
        text: "Describe, sort, name and compare triangles according to their sides and angles, focussing on:\n– Equilateral triangles\n– Isosceles triangles\n– Right-angled triangles",
        atpPage: 3,
      },
      {
        concept: "Classifying 2D shapes",
        text: "Describe, sort, name and compare quadrilaterals in terms of:\n– Length of sides\n– Parallel and perpendicular sides\n– Size of angles (right angles or not)",
        atpPage: 3,
      },
      {
        concept: "Similar and congruent 2D shapes",
        text: "Recognise and describe similar and congruent figures by comparing:\n– Shape\n– Size",
        atpPage: 3,
      },
      {
        concept: "Solving problems",
        text: "Solve simple geometric problems involving unknown sides and angles in triangles and quadrilaterals, using known properties",
        atpPage: 3,
      },
    ],
    priorKnowledge: [
      { text: "Naming of shapes according to the number of sides", atpPage: 3 },
      { text: "Difference between a rectangle and a parallelogram", atpPage: 3 },
      { text: "Types of angles", atpPage: 3 },
    ],
  },
  {
    code: "G7-T3-04",
    term: 3,
    weeks: "7-8",
    hours: "9 hrs",
    kind: "topic",
    title: "TRANSFORMATION GEOMETRY",
    atpPages: "3",
    objectives: [
      {
        concept: "Transformations",
        text: "Recognise, describe and perform translations, reflections and rotations with geometric figures and shapes on squared paper",
        atpPage: 3,
      },
      {
        concept: "Transformations",
        text: "Identify and draw lines of symmetry in geometric figures",
        atpPage: 3,
      },
      {
        concept: "Enlargements and reductions",
        text: "Draw enlargements and reductions of geometric figures on squared paper and compare them in terms of shape and size",
        atpPage: 3,
      },
    ],
    priorKnowledge: [
      { text: "Symmetry", atpPage: 3 },
      { text: "Use transformation terms to describe patterns in shapes", atpPage: 3 },
      { text: "Increase/decrease the sides of 2D shapes by the same ratio", atpPage: 3 },
    ],
  },
  {
    code: "G7-T3-05",
    term: 3,
    weeks: "9",
    hours: "9 hrs (weeks 9-10 together)",
    kind: "revision",
    title: "REVISION",
    atpPages: "3",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T3-06",
    term: 3,
    weeks: "10-11",
    hours: "9 hrs (weeks 9-10 together) + 3hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: TEST",
    atpPages: "3",
    note: "All topics",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T4-01",
    term: 4,
    weeks: "1-2",
    hours: "8 hrs",
    kind: "topic",
    title: "AREA AND PERIMETER OF 2D SHAPES",
    atpPages: "4-5",
    objectives: [
      {
        concept: "Area and perimeter",
        text: "Calculate the perimeter of regular and irregular polygons",
        atpPage: 4,
      },
      {
        concept: "Area and perimeter",
        text: "Use appropriate formulae to calculate perimeter and area of:\n– Squares\n– Rectangles\n– Triangles",
        atpPage: 4,
      },
      {
        concept: "Calculations and solving problems",
        text: "Solve problems involving perimeter and area of polygons",
        atpPage: 4,
      },
      {
        concept: "Calculations and solving problems",
        text: "Calculate to at least 1 decimal place",
        atpPage: 4,
      },
      {
        concept: "Calculations and solving problems",
        text: "Use and convert between appropriate SI units, including:\n– mm² ↔ cm²\n– cm² ↔ m²",
        atpPage: 4,
      },
    ],
    priorKnowledge: [
      { text: "Perimeter using rulers or measuring tapes", atpPage: 5 },
      {
        text: "Find areas of regular and irregular shapes by counting squares on grids",
        atpPage: 5,
      },
      { text: "Relationship between perimeter and area of rectangles and squares", atpPage: 5 },
    ],
  },
  {
    code: "G7-T4-02",
    term: 4,
    weeks: "3-4",
    hours: "9 hrs",
    kind: "topic",
    title: "SURFACE AREA AND VOLUME OF 3D OBJECTS",
    atpPages: "4-5",
    objectives: [
      {
        concept: "Surface area and volume",
        text: "Use appropriate formulae to calculate the surface area, volume and capacity of:\n– Cubes\n– Rectangular prisms",
        atpPage: 4,
      },
      {
        concept: "Surface area and volume",
        text: "Describe the interrelationship between surface area and volume of the objects mentioned above",
        atpPage: 4,
      },
      {
        concept: "Calculations and solving problems",
        text: "Solve problems involving surface area, volume and capacity",
        atpPage: 4,
      },
      {
        concept: "Calculations and solving problems",
        text: "Use and convert between appropriate SI units, including:\n– mm² ↔ cm²\n– cm² ↔ m²\n– mm³ ↔ cm³\n– cm³ ↔ m³",
        atpPage: 4,
      },
      {
        concept: "Calculations and solving problems",
        text: "Use equivalence between units when solving problems:\n– 1 cm³ ↔ 1 ml\n– 1 m³ ↔ 1 kl",
        atpPage: 4,
      },
    ],
    priorKnowledge: [
      { text: "Conversions between SI units of length", atpPage: 5 },
      { text: "Area of 2D shapes by counting the number of squares", atpPage: 5 },
      { text: "3D objects: Volume of 3D objects by counting the number of cubes", atpPage: 5 },
    ],
  },
  {
    code: "G7-T4-03",
    term: 4,
    weeks: "5-6",
    hours: "9 hrs",
    kind: "topic",
    title: "DATA HANDLING",
    atpPages: "4-5",
    note: "PROVIDE LEARNERS WITH DATA TO SAVE TIME",
    objectives: [
      {
        concept: "Collect data",
        text: "Pose questions relating to social, economic, and environmental issues in own environment",
        atpPage: 4,
      },
      {
        concept: "Collect data",
        text: "Select appropriate sources for the collection of data (including peers, family, newspapers, books, magazines)",
        atpPage: 4,
      },
      {
        concept: "Collect data",
        text: "Distinguish between samples and populations and suggest appropriate samples for investigation",
        atpPage: 4,
      },
      {
        concept: "Collect data",
        text: "Design and use simple questionnaires to answer questions with:\n– yes/no type responses\n– multiple choice responses",
        atpPage: 4,
      },
      {
        concept: "Organise and summarise data",
        text: "Organise (including grouping where appropriate) and record data using\n– Tally marks\n– Tables\n– Stem-and-leaf displays",
        atpPage: 4,
      },
      { concept: "Organise and summarise data", text: "Group data into intervals", atpPage: 4 },
      {
        concept: "Organise and summarise data",
        text: "Summarise and distinguishing between ungrouped numerical data by determining:\n– Mean\n– Median\n– Mode",
        atpPage: 4,
      },
      {
        concept: "Organise and summarise data",
        text: "Identify the largest and smallest scores in a data set and determine the difference between them in order to determine the spread of the data (range)",
        atpPage: 4,
      },
      {
        concept: "Represent data",
        text: "Draw a variety of graphs by hand/technology to display and interpret data (grouped and ungrouped) including:\n– Bar graphs and double bar graphs\n– Histograms with given intervals\n– Pie charts",
        atpPage: 4,
      },
      {
        concept: "Interpret data",
        text: "Critically read and interpret data represented in:\n– Words\n– Bar graphs\n– Double bar graphs\n– Pie charts\n– Histograms",
        atpPage: 4,
      },
      {
        concept: "Analyse data",
        text: "Critically analyse data by answering questions related to:\n– Data categories, including data intervals\n– Data sources and contexts\n– Central tendencies (mean, mode, median)\n– Scales used on graphs",
        atpPage: 4,
      },
      {
        concept: "Report data",
        text: "Summarise data in short paragraphs that include\n– Drawing conclusions about the data\n– Making predictions based on the data\n– Identifying sources of error and bias in the data\n– Choosing appropriate summary statistics for the data (mean, median, mode)",
        atpPage: 4,
      },
    ],
    priorKnowledge: [{ text: "Complete data cycle", atpPage: 5 }],
  },
  {
    code: "G7-T4-04",
    term: 4,
    weeks: "7-8",
    hours: "9 hrs",
    kind: "revision",
    title: "REVISION",
    atpPages: "4-5",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G7-T4-05",
    term: 4,
    weeks: "9-10",
    hours: "8 hrs",
    kind: "assessment",
    title: "FORMAL ASSESSMENT TASK: EXAMINATION PAPER 1 AND PAPER 2",
    atpPages: "4-5",
    note: "All topics from term 1-4",
    objectives: [],
    priorKnowledge: [],
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "This is the 2023/24 ATP. No 2026 ATP for Grade 7 Mathematics was on the DBE website (checked December 2026). It is stored inside the app's '2026 ATP' curriculum set, but every topic cites this 2023/24 document. Replace it when the DBE publishes a newer plan.",
    where: "Whole file",
  },
  {
    area: "Not done yet",
    issue:
      "No CAPS cross-references or CAPS term comparison for Grade 7 yet. (Grade 7 is Senior Phase: the CAPS document is the Senior Phase Mathematics CAPS, not the Intermediate Phase one.)",
    where: "Whole file",
  },
  {
    area: "How we copied it",
    issue:
      "Trailing colons after topic headings ('COMMON FRACTIONS:', 'EXPONENTS:') were dropped. Superscripts printed as small raised digits are written as ², ³, ᵇ; raised 'o' after angles as °.",
    where: "ATP pp.1-4",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 3 formal assessment: no heading is printed, only 'N.B. The project must cover a combination of topics from term 1 to term 3...'. We used the title 'FORMAL ASSESSMENT TASK: PROJECT'.",
    where: "ATP p.3",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 3: '9 hrs' covers weeks 9 and 10 together (Revision in week 9, Test in weeks 10-11 with another 3hrs). How the 9 hours split is not stated.",
    where: "ATP p.3",
  },
  {
    area: "ATP printing issue",
    issue:
      "Term 1: Revision '4,5 (3,5) hrs' and Test '3,5 (4,5) hrs'. Copied as printed; a teacher should say which applies.",
    where: "ATP p.1",
  },
  {
    area: "ATP printing issue",
    issue:
      "Week headers do not line up with topic columns in Term 1 (Week 4: Whole numbers / Assignment; Week 5: Assignment / Common fractions; Week 7) and Term 2 (Week 2: Exponents / Integers). Recorded as overlapping weeks.",
    where: "ATP pp.1-2",
  },
  {
    area: "ATP printing issue",
    issue:
      "Decimal fractions: 'Use knowledge of place value to estimate the number of decimal places in the result before' stops mid-sentence. Copied as printed.",
    where: "ATP p.1",
  },
  {
    area: "ATP printing issue",
    issue:
      "The Term 2 page title says 'NATIONAL ANNUAL TEACHING PLANS' while the other pages say '2023/24 ANNUAL TEACHING PLANS'.",
    where: "ATP p.2",
  },
  {
    area: "ATP printing issue",
    issue: "Term 2 INVESTIGATION and Term 3 PROJECT have no week or hours given.",
    where: "ATP pp.2, 3",
  },
];
