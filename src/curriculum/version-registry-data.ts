/**
 * The curriculum version registry (CRA5B). Version-controlled reference data: one record per
 * school year, grade and subject family, saying which official documents it was built from and
 * how far it has been approved.
 *
 * Rules for editing this file:
 * - Never change the frozen fields of a record once it has been used (see version-registry.ts,
 *   `FROZEN_FIELDS`). A correction is a new record with a new id, and the old one stays.
 * - Every source has a path in the repository and its SHA-256 checksum. The test suite checks
 *   each checksum against the file, so a changed source file is noticed.
 * - `isActive` says whether learners see the version. Nothing in CRA5B sets a 2027 record active.
 *   Being active is not enough: `activeVersionFor` also checks status, gates and official sources.
 * - Source roles: `official_*` for documents the DBE or the gazette published; `internal_topic_map`
 *   for spreadsheets this project built from them. An internal file never satisfies an approval gate.
 * - Gates are set only by the people named in them: founder approval by the founder, and
 *   `educationalQualityAssured` only once the evidence in `qualityEvidence` is complete (policy of
 *   16 December 2026). Code never sets a gate. External educator feedback is optional and is
 *   recorded in `educatorFeedback`; it is never a gate.
 */
import {
  QA_AREAS,
  type CurriculumVersionRecord,
  type QaArea,
  type QualityEvidence,
} from "./version-registry";

const QA_ENTRY_NOT_STARTED = { status: "not_started" as const, evidence: [], openIssues: [] };

/**
 * Quality evidence for a record. Every area starts not started. Areas with existing audit work
 * point at that work (reused, not repeated). Open conflicts stay listed as open issues, which
 * blocks the area until they are resolved.
 */
function qualityEvidence(
  entries: Partial<Record<QaArea, QualityEvidence[QaArea]>>,
): QualityEvidence {
  const out = {} as QualityEvidence;
  for (const area of QA_AREAS) out[area] = entries[area] ?? { ...QA_ENTRY_NOT_STARTED };
  return out;
}

const AUDIT = "docs/review/curriculum-audit";

/**
 * 2027 records. U-07 was reassessed in CRA5C.1 against S19 of 2026 (the circular that covers 2027):
 * it changes sequencing and Algebraic Language, and Social Sciences week alignment. Its effect on
 * this ATP is not yet checked line by line, so alignment stays partial.
 */
function qa2027(extraIssues: string[]): QualityEvidence {
  return qualityEvidence({
    sourceAlignment: {
      status: "partial",
      evidence: [
        `${AUDIT}/02-source-register.md`,
        `${AUDIT}/09-unresolved-conflicts.md`,
        "docs/sources/2027/2026_Circular_S19_Retention_and_Revised_ATPs_2027.pdf",
        "docs/specs/cra5c1-source-reconciliation.md",
      ],
      openIssues: [
        "S19 of 2026 is read; its changes to this ATP are not yet checked line by line (docs/specs/cra5c1-source-reconciliation.md)",
        ...extraIssues,
      ],
    },
  });
}

const CAPS_SS_4_6 = {
  id: "caps-ss-4-6-2011",
  title: "CAPS Social Sciences Intermediate Phase Grades 4-6 (2011)",
  path: "docs/sources/caps/CAPS_IP_Social_Sciences_Gr4-6_2011.pdf",
  sha256: "8f3d900799c699ba95aa86a38182948fcd970288c4c933006e59ab0122846222",
  role: "official_caps" as const,
};

const CAPS_MATHS_4_6 = {
  id: "caps-maths-4-6-2011",
  title: "CAPS Mathematics Intermediate Phase Grades 4-6 (2011)",
  path: "docs/sources/CAPS_IP_Mathematics_Gr4-6_2011.pdf",
  sha256: "7fec668a6d3b0ed4ae6974a9739970a2128a80553589f682ff5d5bffc02a783e",
  role: "official_caps" as const,
};

const CAPS_MATHS_7_9 = {
  id: "caps-maths-7-9-2011",
  title: "CAPS Mathematics Senior Phase Grades 7-9 (2011)",
  path: "docs/sources/caps/CAPS_SP_Mathematics_Gr7-9_2011.pdf",
  sha256: "64dcd19ee1d67109ff4172d9b098259954a2e77a55aeae0d11ee7ec033b0d8f8",
  role: "official_caps" as const,
};

const GAZETTE_2027 = {
  id: "gazette-52178-2027-calendar",
  title: "2027 Calendar for Public Schools, Government Gazette No. 52178",
  path: "docs/sources/calendar/Gazette_52178_2027_School_Calendar.pdf",
  sha256: "342efede8a3061f134442e0c5beaf64f47b44eb26ec14c5d9cf04a57ad2e551a",
  role: "official_calendar" as const,
};

const GAZETTE_2026 = {
  id: "gazette-52177-2026-calendar",
  title: "2026 Calendar for Public Schools, Government Gazette No. 52177",
  path: "docs/sources/calendar/Gazette_52177_2026_School_Calendar.pdf",
  sha256: "4fdea7b7be5d844e1982be98746a1199184ae173486fa22a0259d3e11c1efb96",
  role: "official_calendar" as const,
};

const ATP_2027 = {
  maths6: {
    id: "atp-2027-maths-6",
    title: "2027 Annual Teaching Plan, Mathematics Grade 6",
    path: "docs/sources/2027/2027_ATP_Mathematics_Grade_6.pdf",
    sha256: "ae3c224dc611743e7f0bf3bb03e16c8727f6ea5e6f6a2a6f3fa19ab2cbca3462",
    role: "official_atp" as const,
  },
  maths7: {
    id: "atp-2027-maths-7",
    title: "2027 Annual Teaching Plan, Mathematics Grade 7",
    path: "docs/sources/2027/2027_ATP_Mathematics_Grade_7.pdf",
    sha256: "828d5629ac2dced9466571417730a78a7e7c28b329fd5b2b0c47fc34648c09f7",
    role: "official_atp" as const,
  },
  ss4: {
    id: "atp-2027-ss-4",
    title: "2027 Annual Teaching Plan, Social Sciences Grade 4",
    path: "docs/sources/2027/2027_ATP_Social_Sciences_Grade_4.pdf",
    sha256: "30fa359694e6842e3fa5ffff268b6a8a7c16c5a4851c6fa89ff40efc2d5fef1e",
    role: "official_atp" as const,
  },
  ss5: {
    id: "atp-2027-ss-5",
    title: "2027 Annual Teaching Plan, Social Sciences Grade 5",
    path: "docs/sources/2027/2027_ATP_Social_Sciences_Grade_5.pdf",
    sha256: "7cfabbe6bacbb05481861e3f74119aef81022d8f13e22424585b79bbd7768557",
    role: "official_atp" as const,
  },
  ss6: {
    id: "atp-2027-ss-6",
    title: "2027 Annual Teaching Plan, Social Sciences Grade 6",
    path: "docs/sources/2027/2027_ATP_Social_Sciences_Grade_6.pdf",
    sha256: "4b1221346aca37a46b40374b150e11808f95c0035c988c9729d0a0db00fd0746",
    role: "official_atp" as const,
  },
  ss7: {
    id: "atp-2027-ss-7",
    title: "2027 Annual Teaching Plan, Social Sciences Grade 7",
    path: "docs/sources/2027/2027_ATP_Social_Sciences_Grade_7.pdf",
    sha256: "5bc4a5c5487b15930ea0fec4cc2781329ea5675faccb06e0e8cd3905d958434a",
    role: "official_atp" as const,
  },
  ssPoa: {
    id: "poa-2027-ss-4-9",
    title: "2027 Programme of Assessment, Social Sciences Grades 4-9",
    path: "docs/sources/2027/2027_Programme_of_Assessment_Social_Sciences_Gr4-9.pdf",
    sha256: "8b472c8469aefc369a3c0b0abfaf522a35d4788f010db63a6d8ce6a4b02aa5cd",
    role: "official_programme_of_assessment" as const,
  },
};

const CAPS_MATHS_FP_1_3 = {
  id: "caps-maths-fp-1-3-2011",
  title: "CAPS Mathematics Foundation Phase Grades R-3 (2011), English",
  path: "docs/sources/caps/CAPS_FP_Mathematics_Gr1-3_2011_English.pdf",
  sha256: "e3b5bc415912b6f0eb13ca8d18a57d7c951d23b399e20f38315fc13f2feed011",
  role: "official_caps" as const,
};

const S19_2026 = {
  id: "s19-2026-circular",
  title:
    "Circular S19 of 2026: Retention of Grades R-12 2023/2024 ATPs including revised ATPs for 2027",
  path: "docs/sources/2027/2026_Circular_S19_Retention_and_Revised_ATPs_2027.pdf",
  sha256: "3b715b9f159ce7eeaaee7fa309625a1e114550b53d66b3c7a580b7aad97bb448",
  role: "official_circular" as const,
};

/**
 * Official reference documents that are NOT attached to any curriculum version. They are evidence
 * for numeric rules (numeric-registry.ts) and for source reconciliation. Attaching one to a record
 * would change that record's frozen `sources`, which is not allowed (see FROZEN_FIELDS). Checked
 * by the same checksum test as the record sources.
 */
const KABV_IP_4_6 = {
  id: "kabv-if-wiskunde-4-6-2011",
  title: "KABV Intermediate Phase Wiskunde Grade 4-6 (2011), Afrikaans translation of CAPS",
  path: "docs/sources/KABV_IF_Wiskunde_Gr4-6_2011.pdf",
  sha256: "6613d07e57aaf5c77556728a9275ee71d335f393cca1de1506bc74f47d360aa3",
  role: "official_caps" as const,
};

export const REFERENCE_SOURCES = [CAPS_MATHS_FP_1_3, KABV_IP_4_6, S19_2026] as const;

const NOT_YET_GATED = {
  sourcesVerified: true,
  contentAudited: false,
  educationalQualityAssured: false,
  founderApproved: false,
};

export const CURRICULUM_VERSION_REGISTRY: readonly CurriculumVersionRecord[] = [
  {
    // The live content in the database today. It is labelled "2026 ATP" in the database but holds
    // 2023/24 ATP and CAPS 2011 content (CRA2027 audit, 00 and 09). Kept so the app keeps working
    // exactly as it does; it is not renamed or re-gated by CRA5B.
    id: "legacy-2026-atp-db",
    academicYear: 2026,
    grades: [1, 2, 3, 4, 5, 6, 7],
    subjects: [
      "MATH",
      "ENGHL",
      "ENGFAL",
      "AFRHL",
      "AFRFAL",
      "SSH",
      "SSG",
      "NST",
      "NS",
      "TECH",
      "LS",
      "EMS",
      "LO",
      "CA",
    ],
    sourceAtp: "Legacy: 2021, 2023/24 and CAPS 2011 topic maps (data/curriculum)",
    sources: [GAZETTE_2026],
    missingSources: [],
    status: "draft",
    isActive: true,
    gates: {
      sourcesVerified: false,
      contentAudited: false,
      educationalQualityAssured: false,
      founderApproved: false,
    },
    dbName: "2026 ATP",
    qualityEvidence: qualityEvidence({
      sourceAlignment: {
        status: "partial",
        evidence: [`${AUDIT}/02-source-register.md`, `${AUDIT}/09-unresolved-conflicts.md`],
        openIssues: [
          "Conflicts U-01 to U-25 in 09-unresolved-conflicts.md are not closed by this record",
        ],
      },
      contentAudit: {
        status: "partial",
        evidence: [
          `${AUDIT}/04-content-audit.md`,
          `${AUDIT}/05-progression-audit.md`,
          `${AUDIT}/12-verified-share.md`,
        ],
        openIssues: [
          "Verified share is partial (12-verified-share.md); correction plan in 10-correction-plan.md",
        ],
      },
      bilingualVerification: {
        status: "partial",
        evidence: [`${AUDIT}/08-terminology-audit.md`],
        openIssues: [],
      },
      mathematicalAccuracy: {
        status: "partial",
        evidence: [
          "src/practice/maths/answer-guards.test.ts",
          "src/practice/maths/grade-range-guards.test.ts",
        ],
        openIssues: [
          "Grade 4-7 fraction, decimal, percentage and money limits not yet sourced (docs/specs/numeric-registry.md)",
        ],
      },
      technicalValidation: {
        status: "partial",
        evidence: ["src/curriculum/version-registry.test.ts", "npm run ci"],
        openIssues: [],
      },
    }),
    educatorFeedback: [],
    notes: [
      "Live in the database today. Content is not yet teacher-reviewed; PrototypeBanner applies.",
      "Label is misleading: it holds 2023/24 content. Renaming is a database change for CRA5E, with approval.",
    ],
  },
  {
    id: "caps-2027-g4-ss",
    academicYear: 2027,
    grades: [4],
    subjects: ["SSH", "SSG"],
    sourceAtp: "2027 ATP",
    sources: [ATP_2027.ss4, ATP_2027.ssPoa, CAPS_SS_4_6, GAZETTE_2027],
    missingSources: [],
    status: "draft",
    isActive: false,
    gates: { ...NOT_YET_GATED },
    qualityEvidence: qa2027([
      "U-19: CAPS-only SS topics and 'and/or' wording (09-unresolved-conflicts.md)",
      "U-20: printed errors in the SS ATP text (09-unresolved-conflicts.md)",
    ]),
    educatorFeedback: [],
    notes: [
      "Topic mapping in CRA4B (14). Skill identities unchanged; content is unreviewed.",
      "Blueprint term lists differ from the Programme of Assessment (16, D10–D11): fix before activation.",
    ],
  },
  {
    id: "caps-2027-g5-ss",
    academicYear: 2027,
    grades: [5],
    subjects: ["SSH", "SSG"],
    sourceAtp: "2027 ATP",
    sources: [ATP_2027.ss5, ATP_2027.ssPoa, CAPS_SS_4_6, GAZETTE_2027],
    missingSources: [],
    status: "draft",
    isActive: false,
    gates: { ...NOT_YET_GATED },
    qualityEvidence: qa2027([
      "U-19: CAPS-only SS topics and 'and/or' wording (09-unresolved-conflicts.md)",
      "U-20: printed errors in the SS ATP text (09-unresolved-conflicts.md)",
    ]),
    educatorFeedback: [],
    notes: [
      "Heritage skill (commemoration) is ATP-only removal; CAPS aim 2.4.3 retained (D17). Questions preserved as supplementary practice.",
    ],
  },
  {
    id: "caps-2027-g6-ss",
    academicYear: 2027,
    grades: [6],
    subjects: ["SSH", "SSG"],
    sourceAtp: "2027 ATP",
    sources: [ATP_2027.ss6, ATP_2027.ssPoa, CAPS_SS_4_6, GAZETTE_2027],
    missingSources: [],
    status: "draft",
    isActive: false,
    gates: { ...NOT_YET_GATED },
    qualityEvidence: qa2027([
      "U-19: CAPS-only SS topics and 'and/or' wording (09-unresolved-conflicts.md)",
      "U-20: printed errors in the SS ATP text (09-unresolved-conflicts.md)",
    ]),
    educatorFeedback: [],
    notes: [
      "Assessment allocation 15+25 = 40 retained, supported by the official 2027 Grade 6 ATP (founder decision, CRA5 instructions). The Programme of Assessment lists 10+20 = 30 against 40-mark tasks; recorded as an interpretation, open to optional educator feedback.",
    ],
  },
  {
    id: "caps-2027-g7-ss",
    academicYear: 2027,
    grades: [7],
    subjects: ["SSH", "SSG"],
    sourceAtp: "2027 ATP",
    sources: [ATP_2027.ss7, ATP_2027.ssPoa, GAZETTE_2027],
    missingSources: [
      "CAPS Social Sciences Senior Phase Grades 7-9 (2011) not yet registered: Cape farming detail unverified",
    ],
    status: "draft",
    isActive: false,
    gates: { ...NOT_YET_GATED },
    qualityEvidence: qa2027([
      "U-19: CAPS-only SS topics and 'and/or' wording (09-unresolved-conflicts.md)",
      "U-20: printed errors in the SS ATP text (09-unresolved-conflicts.md)",
    ]),
    educatorFeedback: [],
    notes: [
      "Scheduling defects in the 2027 ATP are corrected from the gazetted calendar (CRA5 instructions).",
    ],
  },
  {
    id: "caps-2027-g6-maths",
    academicYear: 2027,
    grades: [6],
    subjects: ["MATH"],
    sourceAtp: "2027 ATP",
    sources: [ATP_2027.maths6, CAPS_MATHS_4_6, GAZETTE_2027],
    missingSources: [],
    status: "draft",
    isActive: false,
    gates: { ...NOT_YET_GATED },
    qualityEvidence: qa2027([
      "U-01: Maths Gr 6-7 plan for 2026 (09-unresolved-conflicts.md)",
      "U-11: Maths Gr 4-6 placement (09-unresolved-conflicts.md)",
    ]),
    educatorFeedback: [],
    notes: [
      "Probability: up to 50 trials, accepted (CRA5 instructions). No Grade 6 probability template exists yet (CRA6).",
      "Composite shapes/tessellations and four-operations wording: ATP-only removals; templates kept as supplementary practice.",
    ],
  },
  {
    id: "caps-2027-g7-maths",
    academicYear: 2027,
    grades: [7],
    subjects: ["MATH"],
    sourceAtp: "2027 ATP",
    sources: [ATP_2027.maths7, CAPS_MATHS_7_9, GAZETTE_2027],
    missingSources: [],
    status: "draft",
    isActive: false,
    gates: { ...NOT_YET_GATED },
    qualityEvidence: qa2027(["U-12: Maths Gr 7 placement (09-unresolved-conflicts.md)"]),
    educatorFeedback: [],
    notes: [
      "Probability (CAPS 5.4, printed p.36) and algebraic expressions (CAPS 2.3/2.4) accepted as CAPS content requiring development (CRA6).",
    ],
  },
  {
    id: "caps-2027-g4-maths-provisional",
    academicYear: 2027,
    grades: [4],
    subjects: ["MATH"],
    sourceAtp: "2026 ATP, retained provisionally for 2027 (founder decision)",
    sources: [
      {
        id: "topic-map-grade4-maths-2026",
        title: "Grade 4 Mathematics 2026 ATP topic map (repository file)",
        path: "data/curriculum/grade4_maths_2026_atp_topic_map.xlsx",
        sha256: "66b6595f7c4bbf4a59faee9059e53589e4beadd710f15e9d4aceea2bed20759e",
        role: "internal_topic_map",
      },
      GAZETTE_2027,
    ],
    missingSources: [
      "No 2027 Grade 4 Mathematics ATP in the repository. The DBE index says 2027; the file says 2026.",
    ],
    status: "draft",
    isActive: false,
    gates: { ...NOT_YET_GATED, sourcesVerified: false },
    qualityEvidence: qa2027([
      "U-11: Maths Gr 4-6 placement (09-unresolved-conflicts.md)",
      "2026 Grade 4 Maths ATP retained provisionally; no 2027 ATP in the repository (version record notes)",
    ]),
    educatorFeedback: [],
    notes: [
      "Retained provisionally (founder decision). Discrepancy goes to DBE correspondence (letter Q4).",
    ],
  },
];
