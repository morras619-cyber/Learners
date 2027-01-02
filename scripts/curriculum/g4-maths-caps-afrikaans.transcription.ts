/**
 * Official Afrikaans names for the Grade 4 Mathematics topics and objectives, copied word for
 * word from the Afrikaans CAPS ("Kurrikulum- en assesseringsbeleidsverklaring, Wiskunde,
 * Intermediêre fase, Graad 4-6", © 2011 DBE), docs/sources/KABV_IF_Wiskunde_Gr4-6_2011.pdf.
 *
 * WHY THIS EXISTS
 * Our curriculum comes from the English 2026 ATP. No Afrikaans 2026 Grade 4 ATP could be found
 * online, so the Afrikaans names come from the official Afrikaans CAPS, which is the policy
 * the ATP is based on. We never translate curriculum ourselves.
 *
 * RULES FOR THIS FILE
 * - Afrikaans text is copied exactly as printed (spelling, capitals, punctuation). Sub-points
 *   are on new lines starting with "– " (CAPS prints "--"). A heading's final colon is dropped.
 * - A row gets Afrikaans text ONLY when the English 2026 ATP line says the same as an English
 *   CAPS Grade 4 line; then the matching Afrikaans CAPS line is used. Where the ATP reworded,
 *   split or combined CAPS lines, the Afrikaans is left EMPTY (`af: null`) with the reason. The
 *   app then shows the English. These rows need the Afrikaans 2026 ATP.
 * - Pages are the numbers PRINTED on the Afrikaans CAPS pages (PDF page = printed page + 5).
 * - `en` repeats the English wording so the import can check it is attaching the Afrikaans to
 *   the right row. Everything here is DRAFT until a fluent Afrikaans maths teacher checks it.
 */

export type AfText = { concept: string; text: string; page: number };
export type ObjectiveName = {
  code: string;
  en: string;
  af: AfText | null;
  note?: string;
};
export type TopicName = {
  code: string;
  en: string;
  af: string | null;
  page?: string;
  note?: string;
};

export const SOURCE = {
  language: "af",
  curriculumVersion: "2026 ATP",
  documentName:
    "Kurrikulum- en assesseringsbeleidsverklaring (KABV): Wiskunde, Intermediêre fase, Graad 4-6",
  documentVersion: "KABV 2011",
  documentYear: 2011,
  documentFile: "docs/sources/KABV_IF_Wiskunde_Gr4-6_2011.pdf",
  documentUrl:
    "https://www.education.gov.za/Portals/0/CD/National%20Curriculum%20Statements%20and%20Vocational/CAPS%20IP%20%20AFR%20%20WISKUNDE%20GR%204-6%20%20web.pdf",
} as const;

export const SUBJECT = { code: "MATH", en: "Mathematics", af: "Wiskunde", page: "cover" };

const NOT_IN_CAPS =
  "The 2026 ATP words this differently from CAPS, so there is no official Afrikaans wording. Needs the Afrikaans 2026 ATP.";
const TECHNIQUES =
  "The ATP says 'any two techniques ... perform and check'; CAPS says 'a range of techniques' with a different list. Needs the Afrikaans 2026 ATP.";
const MERGED = "The ATP combines and shortens two CAPS bullets here. Needs the Afrikaans 2026 ATP.";
const MEASURING =
  "The ATP rewrites the CAPS table (instruments and units) as one sentence. Needs the Afrikaans 2026 ATP.";

export const TOPICS: TopicName[] = [
  { code: "G4-T1-01", en: "WHOLE NUMBERS", af: "Heelgetalle", page: "15" },
  { code: "G4-T1-02", en: "NUMBER SENTENCES", af: "Getallesinne", page: "21" },
  {
    code: "G4-T1-03",
    en: "WHOLE NUMBERS: ADDITION AND SUBTRACTION",
    af: "Heelgetalle: Optelling en aftrekking",
    page: "36",
  },
  {
    code: "G4-T1-05",
    en: "WHOLE NUMBERS: MULTIPLICATION",
    af: "Heelgetalle: Vermenigvuldiging",
    page: "36",
  },
  { code: "G4-T2-02", en: "WHOLE NUMBERS: DIVISION", af: "Heelgetalle: deling", page: "36" },
  { code: "G4-T2-03", en: "GEOMETRIC PATTERNS:", af: "Meetkundige patrone", page: "20" },
  { code: "G4-T2-04", en: "NUMERIC PATTERNS:", af: "Numeriese patrone", page: "19" },
  { code: "G4-T2-05", en: "PROPERTIES OF 2D SHAPES:", af: "Eienskappe van 2-D vorms", page: "22" },
  {
    code: "G4-T2-06",
    en: "PROPERTIES OF 3D OBJECTS:",
    af: "Eienskappe van 3-D voorwerpe",
    page: "23",
  },
  { code: "G4-T3-02", en: "COMMON FRACTIONS", af: "Gewone breuke", page: "36" },
  {
    code: "G4-T3-03",
    en: "DATA CYCLE",
    af: "Datahantering",
    page: "32",
    note: "The ATP says 'Data cycle'; CAPS calls this content area 'Data handling' / 'Datahantering' (p.32, p.36). Check with the Afrikaans 2026 ATP.",
  },
  { code: "G4-T3-04", en: "MASS", af: "Massa", page: "27" },
  { code: "G4-T3-05", en: "TRANSFORMATIONS", af: "Transformasies", page: "24" },
  { code: "G4-T4-01", en: "TIME", af: "Tyd", page: "29" },
  { code: "G4-T4-02", en: "LENGTH", af: "Lengte", page: "26" },
  {
    code: "G4-T4-03",
    en: "PERIMETER, AREA AND VOLUME",
    af: "Omtrek, oppervlakarea en volume",
    page: "31",
  },
  { code: "G4-T4-04", en: "CAPACITY/VOLUME", af: "Kapasiteit/Volume", page: "28" },
];

const getalgebied =
  "Getalgebied vir tel, ordening, vergelyking en voorstelling asook plekwaarde van syfers";

export const OBJECTIVES: ObjectiveName[] = [
  // ── Term 1 ──
  {
    code: "G4-T1-01-01",
    en: "Count forwards and backwards in 2s, 3s, 5s, 10s, 25s, 50s, 100s between 0 and at least 10 000",
    af: {
      concept: getalgebied,
      text: "Tel aan en terug in 2’s, 3’e, 5’e, 10e, 25’s, 50’s, 100e tussen 0 en minstens 10 000.",
      page: 15,
    },
  },
  {
    code: "G4-T1-01-02",
    en: "Order, compare and represent numbers to at least four-digit numbers",
    af: {
      concept: getalgebied,
      text: "Orden, beskryf en voorstelling van getalle tot minstens 4-syferheelgetalle.",
      page: 15,
    },
  },
  {
    code: "G4-T1-01-03",
    en: "Represent odd and even numbers to at least 1 000.",
    af: {
      concept: getalgebied,
      text: "Voorstelling van ewe en onewe getalle tot minstens 1 000.",
      page: 15,
    },
  },
  {
    code: "G4-T1-01-04",
    en: "Recognise the place value of digits in whole numbers to at least four-digit numbers",
    af: {
      concept: getalgebied,
      text: "Herken die plekwaarde van syfers in heelgetalle tot minstens 4-syferheelgetalle.",
      page: 15,
    },
  },
  {
    code: "G4-T1-01-05",
    en: "Round off to the nearest 10, 100 and 1 000",
    af: { concept: getalgebied, text: "Afronding tot die naaste 10, 100, 1 000.", page: 15 },
  },
  {
    code: "G4-T1-02-01",
    en: "Write number sentences to describe problem situations",
    af: {
      concept: "Getallesinne",
      text: "Skryf getallesinne om ŉ probleemsituasie te beskryf.",
      page: 21,
    },
  },
  {
    code: "G4-T1-02-02",
    en: "Solve and complete number sentences by:\n– Inspection\n– Trial and improvement\n– Checking the solution by substitution",
    af: {
      concept: "Getallesinne",
      text: "Los getallesinne op en voltooi dit deur:\n– inspeksie;\n– proses van probeer en verbeter.\n– Kontroleer die oplossing deur vervanging.",
      page: 21,
    },
    note: "CAPS prints the last line as its own bullet; the ATP puts it in the list, so it is listed the same way here.",
  },
  {
    code: "G4-T1-02-03",
    en: "Recognize and use the commutative, associative and distributive properties of operations with whole numbers",
    af: {
      concept: "Eienskappe van heelgetalle",
      text: "herken en gebruik die kommutatiewe, assosiatiewe en distributiewe eienskappe van heelgetalle.",
      page: 16,
    },
  },
  {
    code: "G4-T1-02-04",
    en: "0 in terms of its additive property",
    af: {
      concept: "Eienskappe van heelgetalle",
      text: "0 in terme van sy optellings-eienskap;",
      page: 16,
    },
    note: "CAPS lists this line for Grade 5 only; the Afrikaans is the Grade 5 line, which has the same English wording.",
  },
  {
    code: "G4-T1-03-01",
    en: "Addition and subtraction of whole numbers of at least 4-digits",
    af: {
      concept: "Getalgebied vir berekeninge",
      text: "Optel en aftrek van heelgetalle tot minstens 4 syfers.",
      page: 15,
    },
  },
  {
    code: "G4-T1-03-02",
    en: "Use any two techniques to perform and check written and mental calculations of whole numbers including:\n– Estimation\n– Building up and breaking down numbers\n– Using a number line\n– Rounding off and compensating\n– Using addition and subtraction as inverse operations",
    af: null,
    note: TECHNIQUES,
  },
  {
    code: "G4-T1-03-03",
    en: "Solve problems involving whole numbers, including the following:\n– Financial contexts\n– Measurement contexts",
    af: {
      concept: "Probleemoplossing",
      text: "Los probleme wat heelgetalle behels in konteks op, insluitend:\n– finansiële kontekste;\n– meting in konteks.",
      page: 16,
    },
  },
  {
    code: "G4-T1-05-01",
    en: "Multiplication of one-digit numbers by numbers up to 10",
    af: null,
    note: NOT_IN_CAPS,
  },
  {
    code: "G4-T1-05-02",
    en: "Multiplication of at least a two-digit number by a one-digit number",
    af: null,
    note: NOT_IN_CAPS,
  },
  {
    code: "G4-T1-05-03",
    en: "Multiplication of at least a whole two-digit number by two-digit numbers",
    af: {
      concept: "Getalgebied vir berekeninge",
      text: "Vermenigvuldiging van minstens 2-syferheelgetalle met 2-syferheelgetalle.",
      page: 15,
    },
  },
  {
    code: "G4-T1-05-04",
    en: "Use any two techniques to perform and check written and mental calculations of whole numbers including:\n– Estimation\n– Building up and breaking down numbers\n– Doubling and halving\n– Using multiplication and division as inverse operations",
    af: null,
    note: TECHNIQUES,
  },
  {
    code: "G4-T1-05-05",
    en: "Multiples of one-digit numbers to at least 100",
    af: {
      concept: "Getalgebied vir veelvoude en faktore",
      text: "Veelvoude van 1-syferheelgetalle tot minstens 100.",
      page: 16,
    },
  },
  {
    code: "G4-T1-05-06",
    en: "Factors of one-digit whole numbers to at least 10",
    af: null,
    note: NOT_IN_CAPS,
  },
  {
    code: "G4-T1-05-07",
    en: "Factors of two-digit whole numbers to at least 100",
    af: {
      concept: "Getalgebied vir veelvoude en faktore",
      text: "Faktore van 2-syferheelgetalle tot minstens 100",
      page: 16,
    },
    note: "CAPS lists this line for Grade 5 only; the Afrikaans is the Grade 5 line, which has the same English wording.",
  },
  {
    code: "G4-T1-05-08",
    en: "Solve problems involving whole numbers, including:\n– Financial contexts\n– Measurement contexts\n– Comparing two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)",
    af: null,
    note: MERGED,
  },
  // ── Term 2 ──
  {
    code: "G4-T2-02-01",
    en: "Division of at least a two-digit number by a one-digit number",
    af: null,
    note: NOT_IN_CAPS,
  },
  {
    code: "G4-T2-02-02",
    en: "Division of at least a whole three-digit number by one-digit numbers",
    af: {
      concept: "Getalgebied vir berekeninge",
      text: "Deling van minstens 3-syferheelgetalle deur 1-syferheelgetalle.",
      page: 15,
    },
  },
  {
    code: "G4-T2-02-03",
    en: "Use any two of the range of techniques to perform and check written and mental calculations with whole numbers including:\n– Estimation\n– Building up and breaking down numbers\n– Using multiplication and division as inverse operations",
    af: null,
    note: TECHNIQUES,
  },
  {
    code: "G4-T2-02-04",
    en: "Solve problems in contexts involving whole numbers, including:\n– Financial contexts\n– Measurement contexts\n– Comparing two or more quantities of the same kind (ratio)\n– Comparing two quantities of different kinds (rate)\n– Grouping and equal sharing with remainders",
    af: null,
    note: MERGED,
  },
  {
    code: "G4-T2-03-01",
    en: "Investigate and extend geometric patterns looking for relationships or rules of patterns:\n– in sequences not limited to a constant difference or ratio\n– of the learners’ own creation",
    af: null,
    note: "CAPS has a third sub-point ('represented in physical or diagram form') that the ATP leaves out. Needs the Afrikaans 2026 ATP.",
  },
  {
    code: "G4-T2-03-02",
    en: "Describe observed relationships or rules in learners’ own words",
    af: {
      concept: "Ondersoek en brei patrone uit",
      text: "Waarneming en beskrywing van die verwantskappe of reëls in eie woorde.",
      page: 20,
    },
  },
  {
    code: "G4-T2-03-03",
    en: "Determine input values, output values and rules for the patterns and relationships using flow diagrams",
    af: {
      concept: "Inset- en uitsetwaardes",
      text: "Bepaal insetwaardes, uitsetwaardes en reëls vir patrone en verwantskappe deur vloeidiagramme te gebruik.",
      page: 20,
    },
  },
  {
    code: "G4-T2-03-04",
    en: "Determine equivalence of different descriptions of the same relationship or rule presented in the following ways:\n– Verbally\n– In a flow diagram\n– By a number sentence",
    af: {
      concept: "Ekwivalente vorms",
      text: "Bepaal die ekwivalensie van verskillende beskrywings van dieselfde verwantskap of reël wat soos volg voorgestel word:\n– woordeliks;\n– in vloeidiagramme;\n– met getallesinne.",
      page: 20,
    },
  },
  {
    code: "G4-T2-04-01",
    en: "Investigate and extend numeric patterns looking for relationships or rules of patterns\n– sequences involving a constant difference or ratio\n– of learner’s own creation",
    af: {
      concept: "Ondersoek en brei patrone uit",
      text: "Ondersoek en brei numeriese patrone uit deur na die verwantskap of reëls van die patrone te kyk:\n– reekse met ŉ konstante verskil of verhouding;\n– leerder se eie skepping.",
      page: 19,
    },
  },
  {
    code: "G4-T2-04-02",
    en: "Describe observed relationships or rules for sequences involving constant difference or ratio in learners’ own words",
    af: null,
    note: "The ATP adds 'for sequences involving constant difference or ratio' to the CAPS line. Needs the Afrikaans 2026 ATP.",
  },
  {
    code: "G4-T2-04-03",
    en: "Determine input values, output values and rules for patterns and relationships:\n– Flow diagrams\n– Tables",
    af: {
      concept: "Inset- en uitsetwaardes",
      text: "Bepaal insetwaardes, uitsetwaardes en reëls vir patrone en verwantskappe deur die volgende te gebruik:\n– vloeidiagramme;\n– tabelle.",
      page: 19,
    },
  },
  {
    code: "G4-T2-04-04",
    en: "Determine the equivalence of different descriptions of the same relationship or rule presented in the following ways:\n– Verbally\n– In a flow diagram\n– In a table\n– By a number sentence",
    af: {
      concept: "Ekwivalente vorms",
      text: "Bepaal die ekwivalensie van verskillende beskrywings van dieselfde verwantskap of reël wat soos volg voorgestel word:\n– woordeliks;\n– in vloeidiagramme;\n– in ŉ tabel;\n– met getallesinne.",
      page: 20,
    },
  },
  {
    code: "G4-T2-05-01",
    en: "Recognise, visualise and name 2-D shapes in the environment and geometric setting, focusing on regular and irregular polygons:\n– Triangles\n– Squares\n– Rectangles\n– Other quadrilaterals\n– Pentagons\n– Hexagons\n– Heptagons",
    af: null,
    note: "The ATP list includes heptagons; the Afrikaans CAPS Grade 4 list does not. Needs the Afrikaans 2026 ATP.",
  },
  {
    code: "G4-T2-05-02",
    en: "Recognise, visualise and name 2-D shapes in the environment and geometric setting, focusing on circles",
    af: null,
    note: "The ATP makes circles a separate line; CAPS has them as a sub-point. Needs the Afrikaans 2026 ATP.",
  },
  {
    code: "G4-T2-05-03",
    en: "Describe, sort and compare 2-D shapes in terms of the following:\n– Straight and curved sides\n– Number of sides",
    af: {
      concept: "Eienskappe van vorms",
      text: "Beskryf, sorteer en vergelyk 2-D vorms in terme van:\n– reguit en geboë sye;\n– aantal sye.",
      page: 22,
    },
  },
  {
    code: "G4-T2-05-04",
    en: "Draw 2-D shapes on grid paper",
    af: { concept: "Aanvullende aktiwiteite", text: "Teken 2-D vorms op grafiekpapier.", page: 22 },
  },
  {
    code: "G4-T2-05-05",
    en: "Recognize, draw and describe line(s) of symmetry in 2-D shapes",
    af: {
      concept: "Simmetrie",
      text: "Herken, teken en beskryf die simmetrielyn/e in 2-D vorms.",
      page: 24,
    },
  },
  {
    code: "G4-T2-06-01",
    en: "Recognize, visualize and name 3-D objects in the environment and geometric settings, focusing on:\n– rectangular prisms,\n– spheres\n– cylinders\n– pyramids",
    af: {
      concept: "Reeks voorwerpe",
      text: "Herken, visualiseer en benoem 3-D vorms in die omgewing en ŉ meetkundige agtergrond en fokus op:\n– reghoekige prismas;\n– sfere;\n– silinders;\n– piramiedes.",
      page: 23,
    },
  },
  {
    code: "G4-T2-06-02",
    en: "Describe, sort and compare 3-D objects in terms of\n– shapes of faces\n– flat and curved surfaces",
    af: {
      concept: "Eienskappe van voorwerpe",
      text: "Beskryf, sorteer en vergelyk 3-D voorwerpe in terme van:\n– vorm van vlakke;\n– plat en geboë oppervlakke.",
      page: 23,
    },
  },
  {
    code: "G4-T2-06-03",
    en: "Make 3-D models using cut out polygons",
    af: {
      concept: "Aanvullende aktiwiteite",
      text: "Maak 3-D modelle deur uitgeknipte veelhoeke te gebruik.",
      page: 23,
    },
  },
  // ── Term 3 ──
  {
    code: "G4-T3-02-01",
    en: "Compare and order common fractions with different denominators (halves, thirds, quarters, fifths, sixths, sevenths and eighths)",
    af: {
      concept: "Beskrywing en ordening van breuke",
      text: "Vergelyk en orden gewone breuke met verskillende noemers (halwes, derdes, kwarte, vyfdes, sesdes, sewendes en agtstes).",
      page: 17,
    },
  },
  {
    code: "G4-T3-02-02",
    en: "Describe and compare common fractions in diagram form",
    af: {
      concept: "Beskrywing en ordening van breuke",
      text: "Beskryf en vergelyk gewone breuke in diagramvorm.",
      page: 17,
    },
  },
  {
    code: "G4-T3-02-03",
    en: "Recognise, describe and use the equivalence of division and fractions",
    af: {
      concept: "Berekeninge met breuke",
      text: "Herken, beskryf en gebruik die ekwivalente vorms van verdeling en breuke.",
      page: 17,
    },
  },
  {
    code: "G4-T3-02-04",
    en: "Addition of common fractions with same denominators.",
    af: {
      concept: "Berekeninge met breuke",
      text: "Optelling van gewone breuke met dieselfde noemers.",
      page: 17,
    },
  },
  {
    code: "G4-T3-02-05",
    en: "Solve problems in contexts involving fractions, including grouping and equal sharing",
    af: {
      concept: "Probleemoplossing",
      text: "Los probleme in konteks op wat breuke behels, insluitend groepering en gelyke verdeling.",
      page: 17,
    },
  },
  {
    code: "G4-T3-02-06",
    en: "Recognise and use equivalent forms of common fractions (denominators which are multiples of one another)",
    af: {
      concept: "Ekwivalente vorms",
      text: "Herken en gebruik ekwivalente vorms van gewone breuke (breuke waarvan een noemer ŉ veelvoud is van die ander).",
      page: 17,
    },
  },
  {
    code: "G4-T3-03-01",
    en: "Collect data using tally marks and tables for recording",
    af: {
      concept: "Versameling en organisering van data",
      text: "Versamel data deur telling en tabelle te gebruik vir rekordering.",
      page: 32,
    },
  },
  {
    code: "G4-T3-03-02",
    en: "Draw a variety of graphs to display and interpret data including:\n– pictographs (one-to-one correspondence) data and representation)\n– bar graphs",
    af: {
      concept: "Voorstelling van data",
      text: "Teken ŉ verskeidenheid grafieke om die data te vertoon en te interpreteer, insluitend:\n– piktogramme (een-tot-een verhouding tussen die data en die voorstelling);\n– staafgrafieke.",
      page: 32,
    },
  },
  {
    code: "G4-T3-03-03",
    en: "Critically read and interpret data represented in\n– words\n– pictographs\n– bar graphs\n– pie charts",
    af: {
      concept: "Interpretasie van data",
      text: "Kritiese lees en interpretasie van data wat voorgestel word:\n– woordeliks;\n– piktogramme;\n– staafgrafieke;\n– sirkeldiagramme.",
      page: 33,
    },
  },
  {
    code: "G4-T3-03-04",
    en: "Analyse data by answering questions related to data categories",
    af: {
      concept: "Analise van data",
      text: "Analiseer data deur vrae te beantwoord wat verwant is aan die data-kategorieë.",
      page: 33,
    },
  },
  {
    code: "G4-T3-03-05",
    en: "Summarise data verbally and in short written paragraphs making predictions based on the data",
    af: null,
    note: "The ATP adds 'making predictions based on the data' to the CAPS Grade 4 line. Needs the Afrikaans 2026 ATP.",
  },
  {
    code: "G4-T3-03-06",
    en: "Perform simple repeated events and list possible outcomes for experiments such as:\n– tossing a coin\n– rolling a die",
    af: {
      concept: "Eksperimente t.o.v. waarskynlikheid",
      text: "Uitvoering van eenvoudige herhaalde gebeure en lys die moontlike uitkomste vir die eksperimente soos:\n– gooi van ŉ muntstuk;\n– rol van ŉ dobbelsteentjie.",
      page: 34,
    },
  },
  {
    code: "G4-T3-04-01",
    en: "Estimate and practically measure 3D objects using measuring instruments such as the following:\n– bathroom scales\n– kitchen scales and\n– balances",
    af: null,
    note: MEASURING,
  },
  {
    code: "G4-T3-04-02",
    en: "Record, compare and order the mass in grams (g) and kilograms (kg);",
    af: null,
    note: MEASURING,
  },
  {
    code: "G4-T3-04-03",
    en: "Solve problems in contexts involving mass",
    af: {
      concept: "Berekeninge en probleemoplossing met betrekking tot massa",
      text: "Los probleme in konteks op met betrekking tot massa.",
      page: 27,
    },
  },
  {
    code: "G4-T3-04-04",
    en: "Convert between grams and kilograms limited to examples with whole numbers and fractions",
    af: {
      concept: "Berekeninge en probleemoplossing met betrekking tot massa",
      text: "Omskakeling tussen gramme en kilogramme wat beperk is tot voorbeelde met heelgetalle en breuke.",
      page: 27,
    },
  },
  {
    code: "G4-T3-05-01",
    en: "Put 2-D shapes together to make different composite 2-D shapes including some shapes with line symmetry.",
    af: {
      concept: "Bou saamgestelde vorms",
      text: "Sit 2-D vorms bymekaar om verskillende saamgestelde 2-D vorms te bou en sluit vorms in wat ŉ simmetrielyn het.",
      page: 24,
    },
  },
  {
    code: "G4-T3-05-02",
    en: "Pack out 2-D shapes to make tessellated patterns including some patterns with line symmetry.",
    af: {
      concept: "Tesselasies",
      text: "Pak 2-D vorms uit om tesselasie-patrone te maak en sluit vorms in wat ŉ simmetrielyn het.",
      page: 24,
    },
  },
  {
    code: "G4-T3-05-03",
    en: "Refer to lines, 2-D shapes, 3-D objects and lines of symmetry when describing patterns\n– in nature\n– from modern everyday life\n– our cultural heritage",
    af: {
      concept: "Beskryf patrone",
      text: "Verwys na lyne, 2-D vorms, 3-D voorwerpe en simmetrielyne wanneer patrone beskryf word:\n– in die natuur;\n– uit die moderne, alledaagse lewe;\n– uit ons kultuur-erfenis.",
      page: 24,
    },
  },
  // ── Term 4 ──
  {
    code: "G4-T4-01-01",
    en: "Read, tell and write time in 12-hour and 24-hour formats on both analogue and digital instruments in the following:\n– Hours\n– Minutes\n– Seconds",
    af: {
      concept: "Lees van tyd en tydinstrumente",
      text: "Lees, sê en skryf 12-uur en 24-uur tyd op analoog- en digitale tyd in:\n– ure;\n– minute;\n– sekondes.",
      page: 29,
    },
  },
  {
    code: "G4-T4-01-02",
    en: "Instruments include clocks watches and stopwatches",
    af: null,
    note: "The ATP adds stopwatches; the Afrikaans CAPS Grade 4 line names only watches and clocks. Needs the Afrikaans 2026 ATP.",
  },
  {
    code: "G4-T4-01-03",
    en: "Reading calendars",
    af: { concept: "Lees van almanakke", text: "Lees van almanakke", page: 29 },
  },
  {
    code: "G4-T4-01-04",
    en: "Solve problems in contexts involving time",
    af: {
      concept: "Berekeninge en probleemoplossing met betrekking tot tyd insluitend",
      text: "Los probleme in konteks op met betrekking tot tyd.",
      page: 29,
    },
  },
  {
    code: "G4-T4-01-05",
    en: "Calculation of the number of days between any two dates within the same or consecutive years",
    af: {
      concept: "Berekeninge en probleemoplossing met betrekking tot tyd insluitend",
      text: "Berekening van die aantal dae tussen enige twee datums van dieselfde of twee opeenvolgende jare.",
      page: 29,
    },
  },
  {
    code: "G4-T4-01-06",
    en: "calculation of time intervals where time is given in:\n– seconds and/or minutes\n– minutes and/or hours\n– hours and/or days\n– days, weeks and/or months\n– years and/or decades",
    af: null,
    note: "The ATP lists five kinds of interval; the Afrikaans CAPS Grade 4 line only has minutes or hours. Needs the Afrikaans 2026 ATP.",
  },
  {
    code: "G4-T4-02-01",
    en: "Estimate and practically measure 2D shapes and 3D objects using measuring instruments such as the following:\n– Rulers\n– Metre sticks\n– Tape measures\n– Trundle wheels",
    af: null,
    note: MEASURING,
  },
  {
    code: "G4-T4-02-02",
    en: "Record, compare and order lengths of shapes and objects in millimetres (mm) and centimetres (cm), metres (m) and kilometres (km)",
    af: null,
    note: MEASURING,
  },
  {
    code: "G4-T4-02-03",
    en: "Solve problems in contexts involving length",
    af: {
      concept: "Berekeninge en probleemoplossing met betrekking tot lengte",
      text: "Los probleme in konteks op met betrekking tot lengte.",
      page: 26,
    },
  },
  {
    code: "G4-T4-02-04",
    en: "Convert between the following:\n– Millimetres (mm) and centimetres (cm)\n– Centimetres (cm) and metres (m)\n– Metres (m) and kilometres (km)",
    af: null,
    note: "The Afrikaans CAPS prints 'meters (cm) en kilometers (cm)' (wrong units), so it is not copied. Needs the Afrikaans 2026 ATP.",
  },
  {
    code: "G4-T4-02-05",
    en: "Conversions limited to whole numbers and common fractions",
    af: {
      concept: "Berekeninge en probleemoplossing met betrekking tot lengte",
      text: "Omskakelings is beperk tot heelgetalle en gewone breuke.",
      page: 26,
    },
  },
  {
    code: "G4-T4-03-01",
    en: "Measure perimeter using rulers or measuring tapes",
    af: {
      concept: "Omtrek",
      text: "Meet die omtrek deur liniale of maatbande te gebruik.",
      page: 31,
    },
  },
  {
    code: "G4-T4-03-02",
    en: "Find areas of regular and irregular shapes by counting squares on grids in order to develop an understanding of square units",
    af: {
      concept: "Meting van oppervlakarea",
      text: "Bepaal die oppervlakarea van reëlmatige en onreëlmatige vorms deur die vierkante op ŉ rooster te tel om sodoende begrip vir vierkanteenhede te ontwikkel.",
      page: 31,
    },
  },
  {
    code: "G4-T4-03-03",
    en: "Find volume/ capacity of objects by packing or filling them in order to develop an understanding of cubic units",
    af: {
      concept: "Meting van volume",
      text: "Bepaal die volume/kapasiteit van voorwerpe deur dit te pak of te vul om sodoende ŉ begrip vir kubieke eenhede te ontwikkel.",
      page: 31,
    },
  },
  {
    code: "G4-T4-04-01",
    en: "Estimate and practically measure 3D objects using measuring instruments such as the following:\n– Measuring spoons\n– Measuring cups\n– Measuring jugs",
    af: null,
    note: MEASURING,
  },
  {
    code: "G4-T4-04-02",
    en: "Record, compare and order the capacity and volume of 3D objects in millilitres (ml) and litres (ℓ)",
    af: null,
    note: MEASURING,
  },
  {
    code: "G4-T4-04-03",
    en: "Solve problems in contexts involving capacity/volume",
    af: {
      concept: "Berekeninge en probleemoplossing met betrekking tot kapasiteit/volume insluitend",
      text: "Los probleme in konteks op met betrekking tot kapasiteit/volume.",
      page: 28,
    },
  },
  {
    code: "G4-T4-04-04",
    en: "Convert between millilitres and litres (limited to examples with whole numbers and fractions)",
    af: {
      concept: "Berekeninge en probleemoplossing met betrekking tot kapasiteit/volume insluitend",
      text: "Omskakeling tussen liters en milliliters wat beperk is tot voorbeelde met heelgetalle en breuke.",
      page: 28,
    },
  },
];
