/**
 * Word-for-word transcription of the 2023/24 Annual Teaching Plan (ATP), Mathematics, Grade 3
 * (English), from docs/sources/2023-24_ATP_Mathematics_Grade_3.pdf.
 *
 * No 2026 ATP for Grade 3 Mathematics was published on the DBE website when this was made, so
 * the most recent official plan (2023/24) is used. It is clearly labelled as such.
 *
 * Foundation Phase plans are laid out per week (Week 1 and 2 ... Week 9 and 10), not per topic:
 * - Topic = each bold heading row. Objectives = the bullet lines under it, word for word.
 * - A line printed in several week columns is stored once; its concept lists those weeks.
 * - Sub-points stay on new lines starting with "– ".
 * - Previous knowledge, DBE workbook activities and informal assessment are in WEEKLY_NOTES
 *   (spreadsheet only, not imported). Formal assessment (SBA) is one row per term.
 * - Everything here is DRAFT until a qualified teacher has checked it against the PDF.
 *
 * Made by extracting the PDF tables with a script, checking every page by hand against the page
 * images, and checking by script that every line appears in the PDF (see FLAGS for the few
 * hand-typed exceptions). This file is only used to build the review spreadsheet
 * (data/curriculum/grade3_maths_2023-24_atp_topic_map.xlsx).
 */
import type { Flag, TopicRow, WeeklyNote } from "./g4-maths-2026-atp.transcription";

export const SOURCE = {
  curriculumVersion: "2026 ATP",
  documentName: "2023/24 Annual Teaching Plans: Mathematics: Grade 3",
  documentVersion: "2023/24 ATP",
  documentYear: 2023,
  documentFile: "docs/sources/2023-24_ATP_Mathematics_Grade_3.pdf",
  documentUrl:
    "https://www.education.gov.za/Curriculum/NationalCurriculumStatementsGradesR-12/2023ATPsFP.aspx",
  subject: "Mathematics",
  grade: 3,
};

const HOURS = "7 hrs per week for all Maths (not given per topic)";

export const TOPICS: TopicRow[] = [
  {
    code: "G3-T1-01",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Counting - integrated with number patterns and mental maths",
    atpPages: "1",
    objectives: [
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4",
        text: "Count forwards and backwards in 1s from any number between 0 to 180",
        atpPage: 1,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Count forwards and backwards in 10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-80 and in 100s to at least 500\n– use relationship between + and –\n– emphasise more than, less than\n– ascending and descending order",
        atpPage: 1,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Count forwards and backwards in 10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-180 and in 100s to at least 500\n– use relationship between + and –\n– emphasise more than, less than\n– ascending and descending order",
        atpPage: 1,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Count forwards and backwards in 1s from any number between 0 to 200",
        atpPage: 1,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Count forwards and backwards in 10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-200 and in 100s to at least 500\n– use relationship between + and –\n– emphasise more than, less than\n– ascending and descending order",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-02",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Mental maths",
    atpPages: "1",
    note: "Number range 200. Ask quick maths questions to promote quick thinking. Calculation strategies: Put the big number first in order to count on or count back, number line, doubling or halving, build up or break down",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Order a given set of numbers",
        atpPage: 1,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4",
        text: "Compare numbers to 150 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 1,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4",
        text: "Rapid recall addition and subtraction facts to 15",
        atpPage: 1,
      },
      {
        concept:
          "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Add or subtract multiples of 10 from 0-100",
        atpPage: 1,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Compare numbers to 200 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 1,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Rapid recall addition and subtraction facts to 20",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-03",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Count objects reliably",
    atpPages: "1",
    objectives: [
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Count out concrete objects to 180",
        atpPage: 1,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Estimate, check by counting reliably to 180",
        atpPage: 1,
      },
      {
        concept:
          "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Encourage group counting",
        atpPage: 1,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Count out concrete objects to 190",
        atpPage: 1,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Estimate, check by counting reliably to 190",
        atpPage: 1,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Count out concrete objects to 200",
        atpPage: 1,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Estimate, check by counting reliably to 200",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-04",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Number symbols and number names",
    atpPages: "1",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Recognise, identify, read number symbols up to 500",
        atpPage: 1,
      },
      {
        concept:
          "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Write number symbols and number names to 250",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-05",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Describe, compare and order numbers to 99",
    atpPages: "1",
    objectives: [
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Describe and compare numbers to 80\n– smaller than, greater than, >, <, =",
        atpPage: 1,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4; WEEK 7 AND 8",
        text: "Describe and order numbers from smallest to greatest and greatest to smallest",
        atpPage: 1,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Describe and compare numbers to 99\n– smaller than, greater than",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-06",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Place value",
    atpPages: "1",
    note: "Recognise place value of number to 99 allow learners to pack out flard cards / place value cards daily.",
    objectives: [
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Decompose two-digit numbers into multiples of tens and ones up to 80",
        atpPage: 1,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Identify and know the value of each digit",
        atpPage: 1,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Decompose two-digit numbers into multiples of tens and ones up to 99",
        atpPage: 1,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-07",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Solve problems in context up to 99",
    atpPages: "2",
    note: "building up and breaking down, doubling and halving, number lines, rounding off in tens; See pp. 79-80 in CAPS for problem types",
    objectives: [
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Solve problems in context and explain solutions to addition and subtraction",
        atpPage: 2,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 5 AND 6; WEEK 7 AND 8",
        text: "Solve money problems involving totals & change",
        atpPage: 2,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Solve problems in context and explain solutions to\n– repeated addition leading to multiplication\n– equal grouping and sharing leading to division that may include remainders.",
        atpPage: 2,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Solve problems in context and explain solutions\n– addition and subtraction\n– repeated addition leading to multiplication\n– sharing leading to fractions",
        atpPage: 2,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Solve problems in context and explain solutions\n– repeated addition leading to multiplication\n– sharing leading to fractions",
        atpPage: 2,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Solve problems in context and explain solutions\n– addition and subtraction\n– repeated addition leading to multiplication\n– equal grouping and sharing leading to division that includes remainders",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-08",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Calculations (context-free)",
    atpPages: "2",
    note: "strategies building up and breaking down, doubling and halving, number lines, rounding off in tens",
    objectives: [
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4",
        text: "Addition and subtraction to 80 (+, -, =, □)",
        atpPage: 2,
      },
      {
        concept:
          "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Practise number bonds to 20",
        atpPage: 2,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Multiply, 1 to 10 by 2 and 5 (×, □, =)",
        atpPage: 2,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8",
        text: "Multiply, 1 to 10 by 2, 5, 3, 4 (×, □, =)",
        atpPage: 2,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8",
        text: "Divide numbers to 50 by 2, 5, 10 (÷, □, =)",
        atpPage: 2,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Addition and subtraction to 99 (+, -, =, □)",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-09",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Fractions",
    atpPages: "2",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 BASELINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Use and name unitary fractions 1/2, 1/4, 1/3, 1/5, recognise fractions in diagrammatic form, write as 1 half, 1 third, 1 quarter",
        atpPage: 2,
        note: "Fractions printed stacked in the ATP (one number above the other) are written here as 1/2, 3/4 and so on.",
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-10",
    term: 1,
    weeks: "1-2",
    hours: HOURS,
    kind: "topic",
    title: "Telling time",
    atpPages: "2",
    objectives: [
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Read dates on calendars, place birthdays, public events, holidays on calendars",
        atpPage: 2,
      },
      {
        concept: "WEEK 1 AND 2 BASELINE ASSESSMENT",
        text: "Tell 12-hour time in hours, half hours and quarter hours, minutes on analogue and digital clocks",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-11",
    term: 1,
    weeks: "3-4",
    hours: HOURS,
    kind: "topic",
    title: "Geometric patterns (Integrated with 3D objects)",
    atpPages: "2",
    objectives: [
      {
        concept: "WEEK 3 AND 4",
        text: "Copy, extend and describe\n– Simple patterns made of physical objects, drawings, shapes",
        atpPage: 2,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Range of patterns\n– Simple patterns in which shapes or groups of shapes are repeated in the same way",
        atpPage: 2,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Create and describe own patterns",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-12",
    term: 1,
    weeks: "5-6",
    hours: HOURS,
    kind: "topic",
    title: "Length",
    atpPages: "2",
    objectives: [
      {
        concept: "WEEK 5 AND 6",
        text: "Estimate, measure, compare and record length using non-standard measures: handspans, paces, etc.",
        atpPage: 2,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Describe the length of objects and give the length in informal units",
        atpPage: 2,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Use language to talk about comparisons: longer, shorter, taller, wider",
        atpPage: 2,
      },
      {
        concept: "WEEK 5 AND 6: Introducing formal measuring",
        text: "Estimate, measure, compare, order and record length using meter sticks, metre lengths of string",
        atpPage: 2,
      },
      {
        concept: "WEEK 5 AND 6: Introducing formal measuring",
        text: "Estimate and measure lengths in centimetres using a ruler",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-13",
    term: 1,
    weeks: "7-8",
    hours: HOURS,
    kind: "topic",
    title: "DATA HANDLING",
    atpPages: "2",
    // No topic heading printed: the content-area heading is used as the title.
    objectives: [
      {
        concept: "WEEK 7 AND 8",
        text: "Collect data about the class or school",
        atpPage: 2,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Represent data in",
        atpPage: 2,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Tables, bar graphs",
        atpPage: 2,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Analyse data from representations provided",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-14",
    term: 1,
    weeks: "9-10",
    hours: HOURS,
    kind: "topic",
    title: "Telling time",
    atpPages: "2",
    objectives: [
      {
        concept: "WEEK 9 AND 10",
        text: "Read dates on calendars, place birthdays, public events, holidays on calendars",
        atpPage: 2,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Tell 12-hour time in hours, half hours and quarter hours, minutes on analogue and digital clocks",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-15",
    term: 1,
    weeks: "3-4",
    hours: HOURS,
    kind: "topic",
    title: "SPACE & SHAPE",
    atpPages: "2",
    // No topic heading printed: the content-area heading is used as the title.
    objectives: [
      {
        concept: "WEEK 3 AND 4",
        text: "Range of 3D objects\n– boxes, balls, cylinders",
        atpPage: 2,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Features of objects in terms of:\n– straight sides, round sides, roll, slide",
        atpPage: 2,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Language of position: in front of, next to, inside, etc.",
        atpPage: 2,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-16",
    term: 1,
    weeks: "1-4",
    hours: HOURS,
    kind: "revision",
    title: "REMEDIATION",
    atpPages: "2",
    note: "Supporting learning gaps\nReteaching using another strategy for improved learning. Record all findings in the event of further support required",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-17",
    term: 1,
    weeks: "3-8",
    hours: HOURS,
    kind: "revision",
    title: "CONSOLIDATION",
    atpPages: "2",
    note: "Reinforcing more of the same (practise) to embed knowledge and skills. Provide opportunity for the learner to ask questions",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-18",
    term: 1,
    weeks: "7-10",
    hours: HOURS,
    kind: "revision",
    title: "REVISION",
    atpPages: "2",
    note: "Repeat of the knowledge and skills taught to establish if learning has taken place and understood. This practice takes place before any new concepts can be taught. Revision of work strengthens the learner’s knowledge and supports further learning",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T1-19",
    term: 1,
    weeks: "1-10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT) (AOL) ONE FAT PER TERM",
    atpPages: "3",
    note: "[WEEK 3 AND 4]\nOral & written\n• Measurement\n[WEEK 5 AND 6]\nPractical\n• Space and shape\n• Patterns, functions and algebra\nWritten\n• Numbers, operations and relationships\n[WEEK 7 AND 8]\nWritten & oral\nMeasurement\nWritten\nNumbers, operations and relationships\nData handling\n[WEEK 9 AND 10]\nPractical\n• Numbers, operations and relationships\n[All weeks]\nFormal assessment must be fair, reliable and valid. The assessment must reveal what the learner knows, the onus is on the teacher to:\n• Teach and assess well for learning gains. (AfL)\nUse an appropriate form of assessment so that the learner’s knowledge and skills can be gauged and the evidence of the learner’s achievement can be justified at all times",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-01",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Counting - integrated with number patterns and mental maths",
    atpPages: "4",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT: Count forwards and backwards in",
        text: "1s from any number between 0 to 200",
        atpPage: 4,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-200",
        atpPage: 4,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "50s, 100s to at least 1000\n– use relationship between + and –\n– emphasise more than, less than\n– ascending and descending order",
        atpPage: 4,
      },
      {
        concept: "WEEK 3 AND 4: Count forwards and backwards in",
        text: "1s from any number between 0 to 300",
        atpPage: 4,
      },
      {
        concept: "WEEK 3 AND 4: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-300",
        atpPage: 4,
      },
      {
        concept: "WEEK 5 AND 6: Count forwards and backwards in",
        text: "1s from any number between 0 to 400",
        atpPage: 4,
      },
      {
        concept: "WEEK 5 AND 6: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-400",
        atpPage: 4,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "1s from any number between 0 to 500",
        atpPage: 4,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-500",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-02",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Mental maths: number range 500",
    atpPages: "4",
    note: "Ask quick maths questions to promote quick thinking. Calculation strategies: Put the big number first in order to count on or count back, number line, doubling or halving, build up or break down",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Order a given set of numbers",
        atpPage: 4,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
        text: "Compare numbers to 200 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 4,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Rapid recall addition and subtraction facts to 20",
        atpPage: 4,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Add or subtract multiples of 10 from 0-100",
        atpPage: 4,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Compare numbers to 300 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 4,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Compare numbers to 400 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 4,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Compare numbers to 500 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 4,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Compare numbers to 500 and say which is:1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-03",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Count objects reliably to 500",
    atpPages: "4",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
        text: "Count out concrete objects to 200",
        atpPage: 4,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
        text: "Estimate, check by counting reliably up to 200",
        atpPage: 4,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Encourage group counting",
        atpPage: 4,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Count out concrete objects to 300",
        atpPage: 4,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Estimate, check by counting reliably up to 300",
        atpPage: 4,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Count out concrete objects to 400",
        atpPage: 4,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Estimate, check by counting reliably up to 400",
        atpPage: 4,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Count out concrete objects to 500",
        atpPage: 4,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Estimate, check by counting reliably up to 500",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-04",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Number symbols and number names",
    atpPages: "4",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Recognise, identify, read number symbols up to 500",
        atpPage: 4,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Write number symbols and number names to 250",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-05",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Describe, compare and order numbers to 500",
    atpPages: "4",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
        text: "Describe and compare numbers to 200\n– smaller than, greater than",
        atpPage: 4,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Describe and order numbers from smallest to greatest and greatest to smallest",
        atpPage: 4,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Describe and compare numbers to 300\n– smaller than, greater than",
        atpPage: 4,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Describe and compare numbers to 400\n– smaller than, greater than",
        atpPage: 4,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Describe and compare numbers to 500\n– smaller than, greater than",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-06",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Place value",
    atpPages: "4",
    note: "Recognise place value of numbers",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 5 AND 6; WEEK 7 AND 8",
        text: "Know what each digit represents",
        atpPage: 4,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
        text: "Decompose two-digit numbers up to 200 into multiples of hundreds, tens and ones up to 200",
        atpPage: 4,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 5 AND 6; WEEK 7 AND 8",
        text: "Identify and state the value of each digit",
        atpPage: 4,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Decompose two-digit numbers up to 400 into multiples of hundreds, tens and ones up to 400",
        atpPage: 4,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Decompose two-digit numbers up to 500 into multiples of hundreds, tens and ones up to 500",
        atpPage: 4,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-07",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Solve problems in context up to 400",
    atpPages: "5",
    note: "building up and breaking down, doubling and halving, number lines, rounding off in tens; See pp. 79-80 in CAPS for problem types.",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
        text: "Solve problems in context and explain solutions\n– addition and subtraction\n– repeated addition leading to multiplication",
        atpPage: 5,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 7 AND 8",
        text: "Solve money problems involving totals & change",
        atpPage: 5,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Solve problems in context and explain solutions\n– repeated addition leading to multiplication\n– equal grouping and sharing leading to division that may include remainders.\n– sharing leading to fractions",
        atpPage: 5,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Solve problems in context and explain solutions\n– addition and subtraction\n– repeated addition leading to multiplication .",
        atpPage: 5,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Solve problems in context and explain solutions\n– repeated addition leading to multiplication\n– sharing leading to fractions",
        atpPage: 5,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Solve problems in context and explain solutions\n– repeated addition leading to multiplication\n– equal grouping and sharing leading to division that may include remainders.",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-08",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Calculations (context-free)",
    atpPages: "5",
    note: "building up and breaking down, doubling and halving, number lines, rounding off in tens",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
        text: "Addition and subtraction to 200 (+, -, =, □)",
        atpPage: 5,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
        text: "Practise number bonds to 20",
        atpPage: 5,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 7 AND 8",
        text: "Multiply numbers 1 to 10 by 2, 4, 5, 10, 3 and 5 to 50 (×, □, =)",
        atpPage: 5,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Divide numbers to 50 by 2, 3, 5, 4, 10 (÷, □,=)",
        atpPage: 5,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Addition and subtraction to 400 (+, -, =, □)",
        atpPage: 5,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Practise number bonds to 30",
        atpPage: 5,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Divide numbers to 50 by 2, 3, 5, 4, 10 (÷,□,=)",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-09",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Fractions",
    atpPages: "5",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Use and name unitary fractions 1/2, 1/4, 1/3, 1/5",
        atpPage: 5,
        note: "Fractions printed stacked in the ATP (one number above the other) are written here as 1/2, 3/4 and so on.",
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Recognise fractions in diagrammatic form",
        atpPage: 5,
        note: "Fractions printed stacked in the ATP (one number above the other) are written here as 1/2, 3/4 and so on.",
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Write as 1 half, 1 third, 1 quarter",
        atpPage: 5,
        note: "Fractions printed stacked in the ATP (one number above the other) are written here as 1/2, 3/4 and so on.",
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-10",
    term: 2,
    weeks: "3-4",
    hours: HOURS,
    kind: "topic",
    title: "SPACE AND SHAPE",
    atpPages: "5",
    // No topic heading printed: the content-area heading is used as the title.
    objectives: [
      {
        concept: "WEEK 3 AND 4",
        text: "Range of 2D shapes (rectangles, triangles, circles, squares)",
        atpPage: 5,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Features of shapes",
        atpPage: 5,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Symmetry",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-11",
    term: 2,
    weeks: "5-6",
    hours: HOURS,
    kind: "topic",
    title: "Mass",
    atpPages: "5",
    objectives: [
      {
        concept: "WEEK 5 AND 6",
        text: "Estimate, measure, compare, order, record mass using balancing scale and non-standard measures e.g. bricks, blocks",
        atpPage: 5,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Use language of comparison light, heavy, lighter, heavier etc.",
        atpPage: 5,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Introduce formal units of measurement read scale: grams, kilograms",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-12",
    term: 2,
    weeks: "7-8",
    hours: HOURS,
    kind: "topic",
    title: "Time",
    atpPages: "5",
    objectives: [
      {
        concept: "WEEK 7 AND 8",
        text: "Read 12 hr time in hours and half hours. Use analogue clock to tell time.",
        atpPage: 5,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Calculate length of time and passing of time",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-13",
    term: 2,
    weeks: "9-10",
    hours: HOURS,
    kind: "topic",
    title: "Geometric patterns",
    atpPages: "5",
    objectives: [
      {
        concept: "WEEK 9 AND 10",
        text: "Copy, extend and describe simple geometric patterns.",
        atpPage: 5,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Recognise, describe 2d shapes and features",
        atpPage: 5,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Time: Hour, half hour analogue time",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-14",
    term: 2,
    weeks: "3-4",
    hours: HOURS,
    kind: "topic",
    title: "DATA HANDLING",
    atpPages: "5",
    // No topic heading printed: the content-area heading is used as the title.
    objectives: [
      {
        concept: "WEEK 3 AND 4",
        text: "Collect and sort data",
        atpPage: 5,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Represent sorted data",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-15",
    term: 2,
    weeks: "7-8",
    hours: HOURS,
    kind: "topic",
    title: "DATA HANDLING",
    atpPages: "5",
    // No topic heading printed: the content-area heading is used as the title.
    objectives: [
      {
        concept: "WEEK 7 AND 8",
        text: "Analyse and interpret data",
        atpPage: 5,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-16",
    term: 2,
    weeks: "1-4",
    hours: HOURS,
    kind: "revision",
    title: "REMEDIATION",
    atpPages: "5",
    note: "Supporting learning gaps\nReteaching using another strategy for improved learning. Record all findings in the event of further support required",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-17",
    term: 2,
    weeks: "3-8",
    hours: HOURS,
    kind: "revision",
    title: "CONSOLIDATION",
    atpPages: "5",
    note: "Reinforcing more of the same (practise) to embed knowledge and skills. Provide opportunity for the learner to ask questions",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-18",
    term: 2,
    weeks: "7-10",
    hours: HOURS,
    kind: "revision",
    title: "REVISION",
    atpPages: "5",
    note: "Repeat of the knowledge and skills taught to establish if learning has taken place and understood. This practice takes place before any new concepts can be taught. Revision of work strengthens the learner’s knowledge and supports further learning",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T2-19",
    term: 2,
    weeks: "1-10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT) (AOL) ONE FAT PER TERM",
    atpPages: "6",
    note: "[WEEK 3 AND 4]\nWritten\n• Patterns, functions & algebra\n• Numbers, operations & relationships\n[WEEK 5 AND 6]\nPractical\n• Space and shape\nOral\n• Numbers, operations & relationships\n[WEEK 7 AND 8]\nWritten\n• Numbers, operations & relationships.\n• Data handling\n[WEEK 9 AND 10]\nWritten\n• Measurement numbers, operations &\nrelationships\n[All weeks]\nFormal assessment must be fair, reliable and valid. The assessment must reveal what the learner knows, the onus is on the teacher to:\n• Teach and assess well for learning gains\n• Use an appropriate form of assessment so that the learner’s knowledge and skills can be gauged and the evidence of the learner’s achievement can be justified at all times",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-01",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Counting - integrated with number patterns and mental maths",
    atpPages: "7",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2: Count forwards and backwards in",
        text: "1s from any number between 0 to 500",
        atpPage: 7,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-500",
        atpPage: 7,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "50s, 100s to at least 1000\n– use relationship between + and –\n– emphasise more than, less than\n– ascending and descending order",
        atpPage: 7,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6: Count forwards and backwards in",
        text: "1s from any number between 0 to 600",
        atpPage: 7,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-600",
        atpPage: 7,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "1s from any number between 0 to 700",
        atpPage: 7,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-700",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-02",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Mental maths: Number range 700",
    atpPages: "7",
    note: "Ask quick maths questions to promote quick thinking. Calculation strategies: Put the big number first in order to count on or count back, number line, doubling or halving, build up or break down",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Order a given set of numbers",
        atpPage: 7,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2",
        text: "Compare numbers to 500 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 7,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Rapid recall addition and subtraction facts to 20",
        atpPage: 7,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Add or subtract multiples of 10 from 0-100",
        atpPage: 7,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Multiplication and division facts for:\n– two times table up to 2×10 and 20÷ 2\n– ten times table up to 10×10 and 100 ÷ 10",
        atpPage: 7,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6",
        text: "Compare numbers to 600 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 7,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Compare numbers to 700 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-03",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Count objects reliably to 700",
    atpPages: "7",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2",
        text: "Count out concrete objects to 500",
        atpPage: 7,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2",
        text: "Estimate, check by counting reliably up to 500",
        atpPage: 7,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Encourage group counting",
        atpPage: 7,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6",
        text: "Count out concrete objects to 600",
        atpPage: 7,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6",
        text: "Estimate, check by counting reliably up to 600",
        atpPage: 7,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Count out concrete objects to 700",
        atpPage: 7,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Estimate, check by counting reliably up to 700",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-04",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Number symbols and number names",
    atpPages: "7",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Recognise, identify, read number symbols up to 1000",
        atpPage: 7,
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Write number symbols and number names to 500",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-05",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Describe, compare and order numbers to 700",
    atpPages: "7",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2",
        text: "Describe and compare numbers to 500\n– Smaller than, greater than",
        atpPage: 7,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Describe and order numbers from smallest to greatest and greatest to smallest",
        atpPage: 7,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Describe and compare numbers to 600\n– Smaller than, greater than",
        atpPage: 7,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Describe and compare numbers to 700\n– Smaller than, greater than",
        atpPage: 7,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-06",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Place value",
    atpPages: "8",
    note: "Recognise place value of numbers to 700",
    objectives: [
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Know what each digit represents",
        atpPage: 8,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Decompose two-digit numbers up to 700 into multiples of hundreds, tens and ones up to 700",
        atpPage: 8,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Identify and state the value of each digit",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-07",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Solve problems in context up to 700",
    atpPages: "8",
    note: "building up and breaking down, doubling and halving, number lines, rounding off in tens; See pp. 79-80 in CAPS for problem types.",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2",
        text: "Solve problems in context and explain solutions\n– addition and subtraction\n– repeated addition leading to multiplication\n– sharing leading to fractions",
        atpPage: 8,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 5 AND 6",
        text: "Solve money problems involving totals & change",
        atpPage: 8,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Solve problems in context and explain solutions\n– repeated addition leading to multiplication\n– equal grouping and sharing leading to division that may include remainders",
        atpPage: 8,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Sharing leading to fractions",
        atpPage: 8,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Solve problems in context and explain solutions\n– addition and subtraction\n– repeated addition leading to multiplication\n– equal grouping and sharing leading to division that may include remainders",
        atpPage: 8,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Solve problems in context and explain solutions to\n– addition and subtraction\n– repeated addition leading to multiplication",
        atpPage: 8,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Solve money problems involving totals &change",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-08",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Calculations (context-free)",
    atpPages: "8",
    note: "Building up and breaking down, doubling and halving, number lines, rounding off in tens",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2",
        text: "Addition and subtraction to 500 (+, -, =, □)",
        atpPage: 8,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Practise number bonds to 30",
        atpPage: 8,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Multiply numbers 1 to 10 by 2, 4, 5, 10, 3 and 5 to 100 (×, □, =)",
        atpPage: 8,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6",
        text: "Divide numbers to 99 by 2, 3, 5, 4, 10 (÷, □, =)",
        atpPage: 8,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Addition and subtraction to 800 (+, -, =, □)",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-09",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Fractions",
    atpPages: "8",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Use, name unitary fractions and non-unitary fractions 1/2, 1/4, 1/3, 1/5, 1/6, 1/8, 3/4, 2/5, 2/4, etc. and note that 2/4 = 1/2 and 4/4 and 3/3 = 1 whole",
        atpPage: 8,
        note: "Fractions printed stacked in the ATP (one number above the other) are written here as 1/2, 3/4 and so on.",
      },
      {
        concept:
          "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Recognise fractions in diagrammatic form",
        atpPage: 8,
        note: "Fractions printed stacked in the ATP (one number above the other) are written here as 1/2, 3/4 and so on.",
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-10",
    term: 3,
    weeks: "1-4",
    hours: HOURS,
    kind: "topic",
    title: "Time",
    atpPages: "8",
    objectives: [
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4",
        text: "Telling time (dealt with during whole class teaching)",
        atpPage: 8,
      },
      {
        concept: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2; WEEK 3 AND 4",
        text: "Use calendars to calculate and describe length of time in days or weeks",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-11",
    term: 3,
    weeks: "5-6",
    hours: HOURS,
    kind: "topic",
    title: "Position, orientation, and views:",
    atpPages: "8",
    objectives: [
      {
        concept: "WEEK 5 AND 6",
        text: "Position and directions (on an informal map)",
        atpPage: 8,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Give directions",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-12",
    term: 3,
    weeks: "7-8",
    hours: HOURS,
    kind: "topic",
    title: "Time",
    atpPages: "8",
    objectives: [
      {
        concept: "WEEK 7 AND 8",
        text: "Use clocks to calculate length and passing of time in hours or half hours",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-13",
    term: 3,
    weeks: "3-4",
    hours: HOURS,
    kind: "topic",
    title: "Capacity / Volume:",
    atpPages: "8",
    objectives: [
      {
        concept: "WEEK 3 AND 4",
        text: "Estimate, measure, compare and record volume using non-standard measures: cups, spoons etc.",
        atpPage: 8,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Describe, compare, record in informal units",
        atpPage: 8,
      },
      {
        concept: "WEEK 3 AND 4: Introduce formal measuring (ml, litre)",
        text: "Use language to talk about comparisons: with litres, know that 1 cup = 250 ml, teaspoon = 5ml",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-14",
    term: 3,
    weeks: "7-8",
    hours: HOURS,
    kind: "topic",
    title: "DATA HANDLING",
    atpPages: "8",
    // No topic heading printed: the content-area heading is used as the title.
    objectives: [
      {
        concept: "WEEK 7 AND 8",
        text: "Collect and sort data",
        atpPage: 8,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Represent sorted data",
        atpPage: 8,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Analyse and interpret data",
        atpPage: 8,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-15",
    term: 3,
    weeks: "1-4",
    hours: HOURS,
    kind: "revision",
    title: "REMEDIATION",
    atpPages: "9",
    note: "Supporting learning gaps\nReteaching using another strategy for improved learning. Record all findings in the event of further support required",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-16",
    term: 3,
    weeks: "3-8",
    hours: HOURS,
    kind: "revision",
    title: "CONSOLIDATION",
    atpPages: "9",
    note: "Reinforcing more of the same (practise) to embed knowledge and skills. Provide opportunity for the learner to ask questions",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-17",
    term: 3,
    weeks: "7-10",
    hours: HOURS,
    kind: "revision",
    title: "REVISION",
    atpPages: "9",
    note: "Repeat of the knowledge and skills taught to establish if learning has taken place and understood.\nThis practice takes place before any new concepts can be taught. Revision of work strengthens the learner’s knowledge and supports further learning",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T3-18",
    term: 3,
    weeks: "1-10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT) (AOL) ONE FAT PER TERM",
    atpPages: "9",
    note: "[WEEK 5 AND 6]\nWritten, oral\n• Patterns, functions & algebra\n• Numbers, operations & relationships\n[WEEK 7 AND 8]\nPractical, written\n• Data handling\n• Measurement\n[WEEK 9 AND 10]\nWritten\n• Numbers, operations & relationships\n• Space and shape\n[All weeks]\nFormal assessment must be fair, reliable and valid. The assessment must reveal what the learner knows, the onus is on the teacher to:\n• Teach and assess well for learning gains.\n• Use an appropriate form of assessment so that the learner’s knowledge and skills can be gauged and the evidence of the learner’s achievement can be justified at all times",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-01",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Counting – integrated with number patterns and mental maths",
    atpPages: "10",
    objectives: [
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT: Count forwards and backwards in",
        text: "1s from any number between 0 to 700",
        atpPage: 10,
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-700 and in",
        atpPage: 10,
      },
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "20s, 25s, 50s, 100s to at least 1000\n– use relationship between + and –\n– emphasise more than, less than\n– ascending and descending order",
        atpPage: 10,
      },
      {
        concept: "WEEK 3 AND 4: Count forwards and backwards in",
        text: "1s from any number between 0 to 800",
        atpPage: 10,
      },
      {
        concept: "WEEK 3 AND 4: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-800 and in",
        atpPage: 10,
      },
      {
        concept: "WEEK 5 AND 6: Count forwards and backwards in",
        text: "1s from any number between 0 to 900",
        atpPage: 10,
      },
      {
        concept: "WEEK 5 AND 6: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-900 and in",
        atpPage: 10,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "1s from any number between 0 to 1000",
        atpPage: 10,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10: Count forwards and backwards in",
        text: "10s, 5s and 2s, 3s, 4s and from any multiple of 10, 5, 2, 3, 4 between 0-1000",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-02",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Mental maths: number range 750",
    atpPages: "10",
    note: "Ask quick maths questions to promote quick thinking. Calculation strategies: Put the big number first in order to count on or count back, number line, doubling or halving, build up or break down",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Order a given set of numbers",
        atpPage: 10,
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT",
        text: "Compare numbers to 750 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –\n– use relationship between × and ÷",
        atpPage: 10,
      },
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Rapid recall addition and subtraction facts to 30",
        atpPage: 10,
      },
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Add or subtract multiples of 10 from 0-100",
        atpPage: 10,
      },
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Multiplication and division facts for:\n– two times table up to 2×10 and 20÷ 2\n– ten times table up to 10×10 and 100 ÷ 10",
        atpPage: 10,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Compare numbers to 800 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –\n– use relationship between × and ÷",
        atpPage: 10,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Compare numbers to 900 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –\n– use relationship between × and ÷",
        atpPage: 10,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Compare numbers to 1000 and say which is: 1, 2, 3, 4, 5, 10 more or 1, 2, 3, 4, 5, 10 less\n– use relationship between + and –\n– use relationship between × and ÷",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-03",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Count objects reliably to 1000",
    atpPages: "10",
    objectives: [
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT",
        text: "Count out concrete objects to 700",
        atpPage: 10,
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT",
        text: "Estimate, check by counting reliably up to 700",
        atpPage: 10,
      },
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Encourage group counting",
        atpPage: 10,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Count out concrete objects to 800",
        atpPage: 10,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Estimate, check by counting reliably up to 800",
        atpPage: 10,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Count out concrete objects to 900",
        atpPage: 10,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Estimate, check by counting reliably up to 900",
        atpPage: 10,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Count out concrete objects to 1000",
        atpPage: 10,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Estimate, check by counting reliably up to 1000",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-04",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Number symbols and number names",
    atpPages: "10",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Recognise, identify, read number symbols up to 1000",
        atpPage: 10,
      },
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Write number symbols and number names to 0-1000",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-05",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Describe, compare and order numbers to 999",
    atpPages: "10",
    objectives: [
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT",
        text: "Describe and compare numbers to 700\n– smaller than, greater than",
        atpPage: 10,
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Describe and order numbers from smallest to greatest and greatest to smallest",
        atpPage: 10,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Describe and compare numbers to 800\n– smaller than, greater than",
        atpPage: 10,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Describe and compare numbers to 900\n– smaller than, greater than",
        atpPage: 10,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Describe and order numbers from smallest greatest and greatest to smallest",
        atpPage: 10,
      },
      {
        concept: "WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Describe and compare numbers to 999\n– smaller than, greater than",
        atpPage: 10,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-06",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Place value",
    atpPages: "11",
    note: "Recognise place value of numbers to 999",
    objectives: [
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Know what each digit represents",
        atpPage: 11,
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT",
        text: "Decompose two-digit numbers up to 700 into multiples of hundreds, tens and ones up to 700",
        atpPage: 11,
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Identify and state the value of each digit",
        atpPage: 11,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Decompose two-digit numbers up to 900 into multiples of hundreds, tens and ones up to 900",
        atpPage: 11,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Decompose two-digit numbers up to 999 into multiples of hundreds, tens and ones up to 999",
        atpPage: 11,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-07",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Solve Problems in context up to 999",
    atpPages: "11",
    note: "building up and breaking down, doubling and halving, number lines, rounding off in tens; See pp. 79-80 in CAPS for problem types.",
    objectives: [
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT",
        text: "Solve problems in context and explain solutions\n– repeated addition leading to multiplication\n– equal grouping and sharing leading to division that may include remainders.\n– sharing leading to fractions",
        atpPage: 11,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Solve problems in context and explain solutions\n– addition and subtraction with 3 -digit numbers\n– repeated addition leading to multiplication\n– equal grouping and sharing leading to division that may include remainders.",
        atpPage: 11,
      },
      {
        concept: "WEEK 3 AND 4; WEEK 5 AND 6; WEEK 9 AND 10",
        text: "Solve money problems involving totals & change",
        atpPage: 11,
      },
      {
        concept: "WEEK 5 AND 6",
        text: "Solve problems in context and explain solutions\n– sharing leading to fractions",
        atpPage: 11,
      },
      {
        concept: "WEEK 7 AND 8",
        text: "Solve problems in context and explain solutions\n– equal grouping and sharing leading to division that may include remainders.",
        atpPage: 11,
      },
      {
        concept: "WEEK 9 AND 10",
        text: "Solve problems in context and explain solutions",
        atpPage: 11,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-08",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Calculations (context-free)",
    atpPages: "11",
    note: "Building up and breaking down, doubling and halving, number lines, rounding off in tens",
    objectives: [
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Practise number bonds to 30",
        atpPage: 11,
      },
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Multiply 1-10 by 2 and 5 to 100 (×, □, =)",
        atpPage: 11,
      },
      {
        concept:
          "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4; WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Divide numbers to 99 by 2, 5, 10 (÷, □, =)",
        atpPage: 11,
      },
      {
        concept: "WEEK 3 AND 4",
        text: "Addition and subtraction to 900 (+, -, =, □)",
        atpPage: 11,
      },
      {
        concept: "WEEK 5 AND 6; WEEK 7 AND 8; WEEK 9 AND 10",
        text: "Addition and subtraction to 999 (+, -, =, □)",
        atpPage: 11,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-09",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "topic",
    title: "Fractions",
    atpPages: "11",
    objectives: [
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 9 AND 10; WEEK 5 AND 6",
        text: "Use, name unitary fractions and non-unitary fractions 1/2, 1/4, 1/3, 1/5, 1/6, 1/8, 3/4, 2/5, 2/4, etc. and note that 2/4 = 1/2 and 4/4 and 3/3 = 1 whole",
        atpPage: 11,
        note: "Fractions printed stacked in the ATP (one number above the other) are written here as 1/2, 3/4 and so on.",
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 9 AND 10; WEEK 5 AND 6",
        text: "Recognise fractions in diagrammatic form",
        atpPage: 11,
        note: "Fractions printed stacked in the ATP (one number above the other) are written here as 1/2, 3/4 and so on.",
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-10",
    term: 4,
    weeks: "1-4",
    hours: HOURS,
    kind: "topic",
    title: "Telling time",
    atpPages: "11",
    objectives: [
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4",
        text: "Read dates on calendars, place birthdays on calendars",
        atpPage: 11,
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4",
        text: "Tell 12-hour time in hours, half hours and quarter hours, minutes on analogue clocks, length of time",
        atpPage: 11,
      },
      {
        concept: "WEEK 1 AND 2 END-LINE ASSESSMENT; WEEK 3 AND 4",
        text: "Use calendars to calculate the length of time in days and weeks, convert between days and weeks, convert between weeks and months",
        atpPage: 11,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-11",
    term: 4,
    weeks: "5-6",
    hours: HOURS,
    kind: "topic",
    title: "Language of position and views",
    atpPages: "11",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-12",
    term: 4,
    weeks: "7-10",
    hours: HOURS,
    kind: "topic",
    title: "Length, Mass, Capacity – practise more problem solving using formal units of measuring",
    atpPages: "11",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-13",
    term: 4,
    weeks: "5-8",
    hours: HOURS,
    kind: "topic",
    title: "DATA HANDLING",
    atpPages: "11",
    // No topic heading printed: the content-area heading is used as the title.
    objectives: [
      {
        concept: "WEEK 5 AND 6; WEEK 7 AND 8",
        text: "Analyse data from representations provided",
        atpPage: 11,
      },
    ],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-14",
    term: 4,
    weeks: "1-4",
    hours: HOURS,
    kind: "revision",
    title: "REMEDIATION",
    atpPages: "12",
    note: "Supporting learning gaps\nReteaching using another strategy for improved learning. Record all findings in the event of further support required",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-15",
    term: 4,
    weeks: "3-8",
    hours: HOURS,
    kind: "revision",
    title: "CONSOLIDATION",
    atpPages: "12",
    note: "Reinforcing more of the same (practise) to embed knowledge and skills. Provide opportunity for the learner to ask questions",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-16",
    term: 4,
    weeks: "7-10",
    hours: HOURS,
    kind: "revision",
    title: "REVISION",
    atpPages: "12",
    note: "Repeat of the knowledge and skills taught to establish if learning has taken place and understood. This practise takes place before any new concepts can be taught. Revision of work strengthens the learner’s knowledge and supports further learning",
    objectives: [],
    priorKnowledge: [],
  },
  {
    code: "G3-T4-17",
    term: 4,
    weeks: "1-10",
    hours: HOURS,
    kind: "assessment",
    title: "SBA (FORMAL ASSESSMENT) (AOL) ONE FAT PER TERM",
    atpPages: "12",
    note: "[WEEK 3 AND 4]\nOral, written, practical\n• Numbers, operations and relationships\n• Measurement\n• Patterns functions and algebra\n[WEEK 5 AND 6]\nOral\n• Space and shape\nWritten\n• Numbers, operations and relationships\n• Data handling\n[WEEK 7 AND 8; WEEK 9 AND 10]\nWritten\n• Measurement\n• Numbers, operations and relationships\n[All weeks]\nFormal assessment must be fair, reliable and valid. The assessment must reveal what the learner knows, the onus is on the teacher to:\n• Teach and assess well for learning gains\nUse an appropriate form of assessment so that the learner’s knowledge and skills can be gauged and the evidence of the learner’s achievement can be justified at all times",
    objectives: [],
    priorKnowledge: [],
  },
];

export const WEEKLY_NOTES: WeeklyNote[] = [
  {
    term: 1,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 1 AND 2 BASELINE ASSESSMENT",
    atpPage: 2,
    text: "• Accurate counting in multiples of 2, 5, 10, 3\n• Number bonds of 20\n• Problem-solving strategies and basic operations\n(relationships between +, - and ×, ÷)\n• Grouping and sharing to 20",
  },
  {
    term: 1,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 3 AND 4",
    atpPage: 2,
    text: "• Accurate counting in multiples\n• Talk about 3D objects: boxes, balls\n• Grouping and sharing leading to fractions\n• Problem solving strategies (+, -, ×, ÷)\n• Fractions 1 quarter, 1 half, 1 third",
  },
  {
    term: 1,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 5 AND 6",
    atpPage: 2,
    text: "• Comparing number, more than, less than, is equal\nto\n• Recognition of SA money coins and notes\n• Name and sequence days of the week, months of\nyear,\n• Name and sequence months of the year\n• Telling time and calculating lengths of time",
  },
  {
    term: 1,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 7 AND 8",
    atpPage: 2,
    text: "• Accurate counting in multiples\n• Interpret bar graphs\n• Grouping and sharing leading to fractions\n• Addition and subtraction facts of 20\n• Talk about problem solving strategies\n• Know 2 and 3-digit numbers and the values of\neach digit",
  },
  {
    term: 1,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 9 AND 10",
    atpPage: 2,
    text: "• Accurate counting in multiples\n• Language of position: in front of, behind, etc.\n• Number bonds up to 20\n• Talk about problem solving strategies\n• Can link counting in multiples of 5, 2 to\nmultiplication tables",
  },
  {
    term: 1,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 1 AND 2 BASELINE ASSESSMENT",
    atpPage: 2,
    text: "DBE workbook practice activities\n- Estimation, sort and count via grouping, pp. 2-3\n- Clever counting, equal groups, addition leading to\nmultiplication, pp. 4-5\n- Counting in 2s,5s,10s linking the hundred board,\nnumber names, pp. 6-7\n- Counting in multiples of 10, 5, 2 - hundred board\nand completing number patterns in multiples of 10,\n5, 2, 3, pp. 8-9\n- Place value: tens & ones and ascending order, pp.\n10-11\n- Addition and subtraction fact families, pp. 12-13\n- Fractions: shapes that show halves, pp. 16-17",
  },
  {
    term: 1,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 3 AND 4",
    atpPage: 2,
    text: "DBE workbook practice activities\n- Linking halves and doubles to fractions, using\nmultiples of 10, 2, pp. 14 -15\n- Estimation and counting money, problem solving\nwith totals and change, pp. 18-19\n- Number patterns: 200 number board and\ngeometric extended patterns, pp. 21-22\n- 3d objects- position, pp. 22-23\n- Telling time in hours quarters, minutes – problem\nsolving, pp. 26-27\n- Compare and order number, one more, one less,\nten more, ten less, smallest, biggest, more than,\nless than, is equal to, pp. 36-37",
  },
  {
    term: 1,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 5 AND 6",
    atpPage: 2,
    text: "DBE workbook practice activities\n- Place value (tens and ones) using dienes blocks,\npp. 38-39\n- Place value introducing flard cards, pp. 40-41\n- Measuring length: informal, pp. 28-29\n- Number line strategy for addition of 2-digit\nnumbers, pp. 42-44\n- Problem solving using number line strategy\n- Addition – number line strategy, pp. 44-45\n- Subtraction using the number line and breaking\ndown method, pp. 46-49",
  },
  {
    term: 1,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 7 AND 8",
    atpPage: 2,
    text: "DBE workbook practice activities\n- Data handling- analysing and interpreting data,\npp. 34-35\n- Data handling, pp. 50-51\n- Counting in 10s, number line, pp. 52-53\n- Group counting in 5s link to addition on the\nnumber line and multiplication, pp. 54-55\n- Count 2s, pairs, repeated addition leading to\nmultiplication, pp. 56-58\n- Count money: Totals, pp. 60-61\n- Division sharing between 2, among 5, 3, pp. 68-\n69",
  },
  {
    term: 1,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 9 AND 10",
    atpPage: 2,
    text: "DBE workbook practice activities\n- Division on the number line, pp. 70-71\n- Counting in 3s repeated addition leading to\nmultiplication and on number line, pp. 62-63\n- Counting in 4s repeated addition leading to\nmultiplication and on number line, pp. 64-65\n- Counting grid patterns in 2s, 5s, 4s, 3s\nrepeated addition leading to multiplication,\npp. 66-67\n- Division sharing between 2, among 5, 3, pg.73\n- Time – analogue clock, calendar, pp. 74-75",
  },
  {
    term: 1,
    kind: "INFORMAL ASSESSMENT (AFL)",
    weeks: "All weeks",
    atpPage: 3,
    text: "ORAL, PRACTICAL, WRITTEN: Assess core concepts, skills and values above\n• Continuous assessment prevails. The onus is on the teacher to teach well and to observe if meaningful learning has occurred, can the learner communicate his, her understanding of the concepts learnt and can the learner apply his, her knowledge of the\nconcepts learnt aptly\n• The teacher is vigilant and records the observations made, this is integrated in the lesson time as per DBE directive",
  },
  {
    term: 2,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
    atpPage: 5,
    text: "• Compare numbers less than, more than to 200\n• Describe, order on number line to 200\n• Solve problems in context involving R…cents\n• Arrange numbers from smallest to greatest and\ngreatest to smallest\n• Addition and subtraction in context and context\nfree to 100 on number line",
  },
  {
    term: 2,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 3 AND 4",
    atpPage: 5,
    text: "• Use break down and build up method for\nproblems in context and context free\ncalculations up to 200\n• Grouping and sharing to 30\n• Addition and subtraction of 3-digit and 2-digit\nnumbers\n• Solve word problems: money (R c)",
  },
  {
    term: 2,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 5 AND 6",
    atpPage: 5,
    text: "• Read, write number symbols up to 300\n• Compare and order numbers up to 300\n• Missing numbers on the number line\n• Place value to 300\n• Number bonds to 10\n• Add and subtract in context & context-free - 300",
  },
  {
    term: 2,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 7 AND 8",
    atpPage: 5,
    text: "• Read analogue time: half hours, hours\n• Expanded notation to 400\n• Addition and subtraction in context and context\nfree to 400\n• Multiplication and division up to 20\n• Sharing equally leading to fractions\n• Add, subtract in context & context-free - 400",
  },
  {
    term: 2,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 9 AND 10",
    atpPage: 5,
    text: "• Place value to 400\n• Number bonds to 12\n• Unitary fractions – making 1 whole\n• Addition, subtraction in context & context-free\n• Place value to 400\n• Repeated addition leading to × to 40\n• Halving to 40",
  },
  {
    term: 2,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT",
    atpPage: 5,
    text: "DBE workbook 1 practice activities\n- Division on number line, equal sharing pp. 70-71\n- Fractions and more sharing between 2, 3 pp. 72-\n73\n- Analogue time ½, ¼, hours and minutes, problem\nsolving and the calendar pp. 74-75\n- Number board counting and filling in missing\nnumbers. Order smallest to biggest: pp. 76-77\n- Counting in multiples and linking it to groups of 10\npp. 78-79\n- Add 2-digit numbers with base ten blocks pp. 80-\n81",
  },
  {
    term: 2,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 3 AND 4",
    atpPage: 5,
    text: "DBE workbook 1 practice activities\n- Adding 2-digit numbers taking away & putting\n10s together and taking 10s apart pp. 82-83\n- Add 2-digit numbers with base ten blocks pp.\n80-81\n- Adding 2-digit numbers taking away & putting 10s\ntogether and taking 10s apart pp. 82-83\n- Add, combine: Different methods pp. 86-87\n- Addition and subtraction showing method pg.88\nAllow learners to talk about their methods\n- Grids, data collecting and answer questions,\ncollect data and draw own pictograph. Survey\ncan be done with 10-15 learners pp. 84-85\n- Problem solving pp. 89-91",
  },
  {
    term: 2,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 5 AND 6",
    atpPage: 5,
    text: "DBE workbook 1 practice activities\n- Count and calculate pg.92\n- 3 numbers that add up, working in 50s pg.93\n- Measuring in cm – learners will remember if\ntaught well in term 1 pp. 94-95\n- Counting: target 300 number board - calculations,\nfill in the next numbers, break down numbers\norder from smallest to biggest pp. 96-97\n- Adding and subtracting with 100s – breaking\ndown method pp. 98-99\n- Counting: Target 400 number board -, fill in the\nnext numbers, break down numbers order\nnumbers from smallest to greatest pp. 100-101",
  },
  {
    term: 2,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 7 AND 8",
    atpPage: 5,
    text: "DBE workbook 1 practice activities\n- Weighing kg, addition and rounding off to\nnearest 10, combining mass estimating,\ncalculating, finding the difference pp. 102-103\n- Counting: Target 500 count forward from 400\nand count back ward from 500 pp. 104-105\n- Add and subtract 3-digit numbers pp. 106-107\n- Adding using letter and picture clues, true and\nfalse and problem-solving pp. 108-109\n- Time: Analogue and problem solving pp122-123\n- Building up to 500, counting in 10s, linking to\nmultiplied by 10 pp. 112-113",
  },
  {
    term: 2,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 9 AND 10",
    atpPage: 5,
    text: "DBE workbook 1 practice activities\n- Multiplication & division by 10. pp. 114-115\n- Count in 2s, 5s using number grids pp. 116-117\n- Paving with tiles: Covering the area, arrays pp.\n118-119\n- Using 5s – grid link to counting in 5s, forwards\nand backwards from any number-linking to R5\ncoins, multiplying by 5 pp. 120-121\n- Time: ¼, ½ hours, on the number line, problem\nsolving pp. 122-123\n- Counting in 3s 4s, linking to multiplication. pp.\n124-125",
  },
  {
    term: 2,
    kind: "INFORMAL ASSESSMENT (AFL)",
    weeks: "All weeks",
    atpPage: 6,
    text: "ORAL, PRACTICAL, WRITTEN\n• Continuous assessment prevails. The onus is on the teacher to teach well and to observe if meaningful learning has occurred. Can the learner communicate his / her understanding of the concepts learnt and can the learner apply his / her knowledge of the\nconcepts learnt aptly?\n• The teacher is vigilant and records the observations made, this is integrated in the lesson time as per DBE directive",
  },
  {
    term: 3,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2",
    atpPage: 8,
    text: "• Count in multiples of 2, 5 and 10 to 50\n• Copy and extend simple geometric patterns\n• Using physical objects and drawings\n• Grouping and sharing up to 20",
  },
  {
    term: 3,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 3 AND 4",
    atpPage: 8,
    text: "• Count in multiples of 2, 5 and 10 to 50\n• Bonds to 10\n• Grouping and sharing up to 20\n• Number names and symbols to 20",
  },
  {
    term: 3,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 5 AND 6",
    atpPage: 8,
    text: "• Count in multiples of 5 and 10 to 60\n• Bonds to 10\n• Sharing up to 20 with remainders\n• Fractions: Half and quarters",
  },
  {
    term: 3,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 7 AND 8",
    atpPage: 8,
    text: "• Addition to 30\n• Grouping and sharing to 30\n• Multiplication and division to 50",
  },
  {
    term: 3,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 9 AND 10",
    atpPage: 8,
    text: "• Relationship of addition and subtraction\n• Order, compare and describe numbers to 50",
  },
  {
    term: 3,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 1 AND 2 DIAGNOSTIC ASSESSMENT 2",
    atpPage: 9,
    text: "DBE workbook 1 practice activities\n- Count in 50s, pp. 126-127\n1 1 1 1 2 3 1\n- Fractions , , , , , etc. pp. 130-133\n2 4 3 6 3 6 5\n- 3D objects language of position, pp. 34-135\n- Halving and doubling working in 10s, pp. 136-\n137\n- Halving and doubling adding and subtracting\ninput and output, pp.138-139\n- Group in 4s, combine, solve problems, pp. 140-\n141\n- Fun, find the rule, pp. 142-143\nDBE workbook 2 practise activities\n- Data, counting in 10s, pp. 66-67",
  },
  {
    term: 3,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 3 AND 4",
    atpPage: 9,
    text: "DBE workbook 2 practice activities\n- Map work, pp. 8- 9\n- More numbers 500 to 600, count in 2s, 10s, 5s,\ncount the base ten blocks, number line, smallest\nto biggest and biggest to smallest, pp. 2-3\n- Place value cards link to base ten blocks adding\nmultiples of hundreds, tens and ones, value of\ndigits, number names, pp. 4-5\n- 2D shapes – features, draw shapes in different\npositions, pp. 16-17\n- Rounding off in tens, number line, money,\nproblem solving, pp. 26-27\n- Multiply by 5 to 75 links to groups and sharing to\ndo the division, grids, input output, pp. 28-29\n- Multiplication in 2s to 75 and division,- pp. 34-35\n- Let’s go shopping, pp. 64-65",
  },
  {
    term: 3,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 5 AND 6",
    atpPage: 9,
    text: "DBE workbook 2 practice activities\n- More numbers 600 to 700, count in 2s, 10s, 5s,\ncount the base ten blocks, number line, smallest\nto biggest and biggest to smallest, pp. 6-7\n- Numbers 600 to 700, number sentences, pg.10\n- Numbers 650 to 750, counting in 2s, 5s, 10s,\npg.12\n- How many blocks, number line, biggest to\nsmallest, smallest to biggest, pg.13\n- Add and subtract: Number families: Doubles and\nhalves, halving to subtract, problem solving, pp.\n22-23\n- Telling time: Work out length of day and night,\nproblem solving, pp. 32-33.",
  },
  {
    term: 3,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 7 AND 8",
    atpPage: 9,
    text: "DBE workbook 2 practice activities\n• Number lines more than, less than value of\ndigits, break down numbers, pg.11\n- Addition and subtraction to 800, money problem,\nadd from 600, count back from 800, pp. 17-18\n- Add 3-digit numbers and 2- digit numbers pg.19\n- Add and subtract: number families, number\nsentences, problem solving, pp. 20-21\n- Number patterns to 800, sequences + or – 10,\nnumber line, pp. 24-25\n- Add and subtract to 800 number board, add or\nsubtract 5, complete number sequence, number\nline, pp 30-31\n- Multiplication: 2s and 5s up to 75, pp. 38-39\n- Multiplication: Threes up to 75, pp. 40-41\n- Multiplication: 2s, 3s and 4s up to 75, pp. 42-43\n- Sharing leading to fractions, pp. 58- 59",
  },
  {
    term: 3,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 9 AND 10",
    atpPage: 9,
    text: "DBE workbook 2 practice activities\n- Numbers 650 to 750, counting in 2s, 5s, 10s,\npg.12\n- Numbers 700-750- write number sentences,\nnumber line, <, > values of digits, number names,\npp.14-15\n- Number patterns in 2 to 800, sequencing\nnumbers, add 2 subtract 2, number line, pp. 36-37\n- Number patterns in 4 to 800, sequencing\nnumbers, add 4 subtract 4, number line pp. 48-49\n- Multiplication in 4s up to 75, pp. 46-47\n- Multiplication and division: 2s, 3s, 4s and 5s up to\n75, pp. 50-51",
  },
  {
    term: 3,
    kind: "INFORMAL ASSESSMENT (AFL)",
    weeks: "All weeks",
    atpPage: 9,
    text: "Assess core concepts, skills and values above\nORAL, PRACTICAL, WRITTEN\nContinuous assessment prevails through observations. The onus is on the teacher to be cognisant of learner progress and vigilant about whether the learner learns meaningfully and with understanding\nThe teacher aptly records the observations made; this is integrated in the lesson time per DBE directive",
  },
  {
    term: 4,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 1 AND 2 END-LINE ASSESSMENT",
    atpPage: 11,
    text: "• Count in multiples up to 700\n• Compare and order objects and numbers up to\n700\n• Solve grouping and sharing to 75\n• Number names 0-700\n• Place value hundreds, tens and ones\n• Solve number problems in context and context\nfree involving addition and subtraction up to 700\n• Division up to 70 (with and without remainders)",
  },
  {
    term: 4,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 3 AND 4",
    atpPage: 11,
    text: "• Count, compare and order objects and numbers\nup to 700\n• Solve grouping and sharing problems in context\nand context free leading to division up to 75\n• Recognise fractions in diagram and fraction wall\n• Practise number bonds to 20\n• Multiply numbers 1 to 10 by 2, 5, 3, 4 (×, =, □)\nup to 80\n• How to build the fraction wall",
  },
  {
    term: 4,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 5 AND 6",
    atpPage: 11,
    text: "• Count, compare and order objects and numbers\nup to 800\n• Place value: Hundreds, tens and ones up to 800\n• Solve repeated addition problems in context\nleading to multiplication with answers up to 80\n• Practise number bonds to 20\n• Unitary and non-unitary fractions 1 half = 2\nquarters",
  },
  {
    term: 4,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 7 AND 8",
    atpPage: 11,
    text: "• Count, compare and order objects and\nnumbers up to 800 using smaller than, greater\nthan, more than, less than, equal to\n• Solve number problems in context and context\nfree involving addition and subtraction up to\n600\n• Solve money problems\n• Practise number bonds to 25\n• Work with halves and whole in fractions",
  },
  {
    term: 4,
    kind: "PREVIOUS KNOWLEDGE",
    weeks: "WEEK 9 AND 10",
    atpPage: 11,
    text: "• Add and subtract 3-digit numbers\n• Problem solving\n• Check multiplication using multiplication\n• Number bonds to 30\n• Link counting in multiples to multiplication\n• Can tell analogue and digital time\n• Unitary and non-unitary fractions link to division",
  },
  {
    term: 4,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 1 AND 2 END-LINE ASSESSMENT",
    atpPage: 12,
    text: "DBE workbook 2 practice activities\n- Measuring using a ruler – working in centimetres\n- Problem solving, pp. 68-69\n- Number 700-800, count and write – missing\nnumber patterns of 10,5,2, number line, smallest\nto biggest, etc. pp. 70-71\n- Addition using flard cards and base ten blocks,\nnumber line, more than, less than, is equal to,\nnumber names, pp. 72-73\n- Problem solving: Weighing things, pp. 78-79\n- Problem solving: Baking day, pg. 88\n- Weighing objects, problem solving pp. 80-81\n𝟏 𝟏 𝟏 𝟏\n- Equal parts of a whole: fractions , , ,\n𝟐 𝟒 𝟑 𝟓\nsolving problems, pp. 120-121\n- More fraction problems, pp. 122-123",
  },
  {
    term: 4,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 3 AND 4",
    atpPage: 12,
    text: "DBE workbook 2 practice activities\n- Problem solving: Watering the garden pg. 89\n- Money, counting coins and notes, problem\nsolving, pp. 90-91\n- More addition and subtraction problem solving,\npp. 92-93\n- Number patterns: 10s up to 900, linking with\ngroups of 10 and to patterns of 10 and\nmultiplication, pp. 98-99\n- Number patterns: 5s up to 1000, counting in 5s,\nnoting the patterns circled and shaded, adding\nand subtracting five, pg. 104\n- Rounding off to nearest 10, number line and\nsolving problems, pp. 100-101\n- Multiplication and division input and output\ndiagrams, grids, break down method for division\nand solve problems to 100, pp.102-103",
  },
  {
    term: 4,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 5 AND 6",
    atpPage: 12,
    text: "DBE workbook 2 practice activities\n- Numbers 800-900 count and write – missing\nnumbers, patterns of 10, 5, 2, number line\n- Smallest to biggest, etc. pp. 74-75\n- Addition using flard cards and base ten blocks,\nnumber line, more than, less than, is equal to,\nnumber names, pp. 76-77\n- Addition and subtraction to 999 doubling\nnumbers, adding, 125 pg. 94\n- Fill in the missing numbers – complete patterns\nof 5 and describing it, pg. 105\n- Number patterns in 2s up to 900, link to adding\n2 and subtracting 2, link to odd and even\nnumbers and solving problems, pp. 108-109\n- Number patterns in 3s up to 1000, number chart\nwith patterns, completing the patterns, adding\nand subtracting 3, pp. 114-115\n- 3D objects: features, pp. 124-125",
  },
  {
    term: 4,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 7 AND 8",
    atpPage: 12,
    text: "DBE workbook 2 practice activities\n- Numbers 900-1000 number board, number\ngrids in 10, 5, 2, base ten blocks, number line,\nsmallest to biggest, biggest to smallest, pp.\n82-83\n- Addition using flard cards and base ten blocks,\nnumber line, more than, less than, is equal to,\nnumber names, pp. 84-85\n- Addition and subtraction to 999 base ten\nblocks, using doubles, near doubles problem\nsolving, pp. 86-87\n- More about symmetry, pp. 106-107\n- Number patterns in 4s up to 1000, number\nchart with patterns, completing the patterns,\nadding and subtracting 4, pp. 118-119\n- More fractions: Fraction wall, solve problems,\npp.126-127\n- More grouping and sharing: Quick calculations\ndividing by 3, 4, 5, 2, 10, pp. 128-129",
  },
  {
    term: 4,
    kind: "SUGGESTED DBE WORKBOOK ACTIVITIES",
    weeks: "WEEK 9 AND 10",
    atpPage: 12,
    text: "DBE workbook 2 practice activities\n- What makes 1000? Addition and subtraction, add\nand take away 10s and 100s, pg. 95\n- Measurement puzzles: pp. 96-97\n- Multiplication and division: 2s to 100, grid for ×2,\nbreak down method, solving problems, pp. 110-\n111\n- Multiplication and division: 3s to 100, grid for ×2,\nbreak down method, solving problems, pp. 112-\n113\n- Multiplication and division: 4s to 100, grid for ×4,\nbreak down method, solving problems, pp. 116-\n117\n- Tangram fraction: solving problems, pp. 130-131\n1\n- Measuring capacity, grids adding , making a\n4\n𝟏 𝟏\nlitre, how many ml, , , litres, pp. 132-135\n𝟐 𝟒",
  },
  {
    term: 4,
    kind: "INFORMAL ASSESSMENT (AFL)",
    weeks: "All weeks",
    atpPage: 12,
    text: "Assess core concepts, skills and values above",
  },
  {
    term: 4,
    kind: "INFORMAL ASSESSMENT (AFL)",
    weeks: "All weeks",
    atpPage: 12,
    text: "ORAL, PRACTICAL, WRITTEN",
  },
  {
    term: 4,
    kind: "INFORMAL ASSESSMENT (AFL)",
    weeks: "All weeks",
    atpPage: 12,
    text: "• Continuous assessment prevails through observations. The onus is on the teacher to be cognisant of learner progress and vigilant about whether the learner learns meaningfully and with understanding",
  },
  {
    term: 4,
    kind: "INFORMAL ASSESSMENT (AFL)",
    weeks: "All weeks",
    atpPage: 12,
    text: "• The teacher aptly records the observations made; this is integrated in the lesson time per DBE directive",
  },
];

export const FLAGS: Flag[] = [
  {
    area: "Older edition in use",
    issue:
      "No 2026 ATP for Grade 3 Mathematics was on the DBE website when this was made, so the 2023/24 ATP is used. Every topic cites it.",
    where: "Source sheet",
  },
  {
    area: "CAPS cross-check not done",
    issue:
      "The Foundation Phase CAPS (2011) has not been compared with this plan yet, so CAPS columns are empty and any term-placement differences between CAPS and the ATP are not yet known.",
    where: "Topics sheet, CAPS columns",
  },
  {
    area: "Weekly notes not imported",
    issue:
      "The plan prints PREVIOUS KNOWLEDGE, SUGGESTED DBE WORKBOOK ACTIVITIES and INFORMAL ASSESSMENT (AFL) per week, not per topic. They are kept word for word in the 'Weekly notes (not imported)' sheet and are not loaded into the app.",
    where: "Weekly notes sheet",
  },
  {
    area: "Same line in several weeks",
    issue:
      "Where the plan prints the same line in several week columns, it is stored once. The 'Concept' column lists every week it is printed under (and any small sub-heading above it).",
    where: "Objectives sheet, Concept column",
  },
  {
    area: "Hours not given per topic",
    issue:
      "The plan gives Maths time per week (1 hr 24 mins x 5 = 7 hrs per week OR 1hr 30 mins x 4 days plus one 1-hr lesson per week = 7 hrs), not per topic. The Hours column says so.",
    where: "Page 1, 4, 7, 10 (time allocation box)",
  },
  {
    area: "No topic heading printed",
    issue:
      "Some boxes have only a content-area heading (e.g. SPACE AND SHAPE, DATA HANDLING) and no topic heading. The content-area heading is used as the topic title.",
    where: "Topics sheet",
  },
  {
    area: "Long headings split",
    issue:
      "Very long bold headings are split into a title and a note at the first full stop or bracket (no words changed), e.g. 'DATA HANDLING ...'.",
    where: "Topics sheet, ATP note column",
  },
  {
    area: "Assessment and revision weeks approximate",
    issue:
      "The SBA (formal assessment) boxes and the REMEDIATION / CONSOLIDATION / REVISION boxes do not line up with the week columns. The weeks shown for them are our best reading of the layout.",
    where: "Last page of each term",
  },
  {
    area: "Week 1 and 2 assessment",
    issue:
      "Week 1 and 2 of each term is headed with an assessment (baseline/readiness, diagnostic, end-line) as well as content. Both are kept as printed in the week names.",
    where: "Header row of each term",
  },
  {
    area: "Fractions written differently",
    issue:
      "The plan prints fractions stacked (1 over 2). These are typed by hand from the page images as 1/2, 3/4 etc. They are the only lines that do not match the PDF text word for word.",
    where: "Pages 2, 5, 8, 11 (Fractions)",
  },
  {
    area: "Possible wording slip in the plan",
    issue:
      "Place value: 'Decompose two-digit numbers up to 200 into multiples of hundreds, tens and ones' (numbers up to 200 can have three digits). Copied as printed; a teacher should check.",
    where: "Pages 4, 8, 11",
  },
];
