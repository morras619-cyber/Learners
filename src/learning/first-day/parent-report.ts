/**
 * FD3 — honest, bilingual first-session parent report. A pure projection of FD1/FD2,
 * not a second diagnostic engine. Only trusted server-side session results are inputs.
 * Preview only: no real family data, delivery, persistence or curriculum activation.
 */
import type { Misconception } from "@/diagnosis/generators";
import type { Finding, Skill } from "./diagnostic";
import type { createFirstDayTeaching } from "./teaching";

export const FD3_VERSION = "fd3-preview-1";
type SessionReport = ReturnType<ReturnType<typeof createFirstDayTeaching>["report"]>;
type Language = "en" | "af";
type Words = { en: string; af: string };
const SKILLS: Record<Skill, Words> = {
  "FR6-ADDSUB": {
    en: "Adding and subtracting fractions",
    af: "Optel en aftrek van breuke",
  },
  "FR6-EQUIV": {
    en: "Equivalent fractions",
    af: "Ekwivalente breuke",
  },
  "FR6-COMPARE": {
    en: "Comparing fractions",
    af: "Vergelyk van breuke",
  },
};
const OBSERVATIONS: Record<Finding["status"], Words> = {
  "not-assessed": {
    en: "Not explored in this session yet.",
    af: "Nog nie in hierdie sessie verken nie.",
  },
  "limited-evidence": {
    en: "A small amount of encouraging evidence; more questions are needed.",
    af: "'n Klein hoeveelheid bemoedigende bewyse; nog vrae is nodig.",
  },
  "early-success": {
    en: "Correct answers across different question types today; understanding is not yet confirmed.",
    af: "Vandag korrek geantwoord op verskillende vraagtipes; begrip is nog nie bevestig nie.",
  },
  "check-further": {
    en: "Some uncertainty or difficulty today. We recommend exploring this further.",
    af: "Vandag was daar onsekerheid of moeite. Ons stel voor dat ons dit verder ondersoek.",
  },
  "support-suggested": {
    en: "Repeated difficulty or uncertainty today suggests that support may be useful.",
    af: "Herhaalde moeite of onsekerheid vandag dui daarop dat ondersteuning nuttig kan wees.",
  },
};
// Only descriptions supported by the pilot's actual generators. No guessed diagnosis.
const PATTERNS: Partial<Record<Misconception, Words>> = {
  WHOLE_NUMBER_THINKING: {
    en: "Some answers suggest that larger numbers in a fraction may be mistaken for a larger fraction.",
    af: "Sommige antwoorde dui daarop dat groter getalle in 'n breuk moontlik met 'n groter breuk verwar word.",
  },
  EQUIV_ADDS_SAME_NUMBER: {
    en: "Some answers suggest adding the same number to the numerator and denominator instead of multiplying both.",
    af: "Sommige antwoorde dui daarop dat dieselfde getal by die teller en noemer getel word, eerder as om albei te vermenigvuldig.",
  },
  EQUIV_CHANGES_ONE_PART: {
    en: "Some answers suggest changing only one part of a fraction when finding an equivalent fraction.",
    af: "Sommige antwoorde dui daarop dat net een deel van 'n breuk verander word wanneer 'n ekwivalente breuk gesoek word.",
  },
  ADDS_TOPS_AND_BOTTOMS: {
    en: "Some answers suggest adding the numerators and denominators separately.",
    af: "Sommige antwoorde dui daarop dat die tellers en noemers afsonderlik bymekaar getel word.",
  },
  NO_COMMON_DENOMINATOR: {
    en: "Some answers suggest difficulty using a common denominator.",
    af: "Sommige antwoorde dui op moeite om 'n gemene noemer te gebruik.",
  },
  WRONG_OPERATION: {
    en: "Some answers suggest difficulty choosing the operation required by a word problem.",
    af: "Sommige antwoorde dui op moeite om die bewerking te kies wat 'n woordprobleem vereis.",
  },
};
const OUTCOMES: Record<SessionReport["outcome"], Words> = {
  "no-support-indicated": {
    en: "No immediate difficulty was observed in the questions answered. More evidence is needed before drawing a longer-term conclusion.",
    af: "Geen onmiddellike moeite is in die beantwoorde vrae waargeneem nie. Meer bewyse is nodig voordat 'n langtermyngevolgtrekking gemaak word.",
  },
  "early-independent-success": {
    en: "Both short follow-up questions in the final round were answered correctly without assistance. This is encouraging early success, not confirmed mastery.",
    af: "Albei kort opvolgvrae in die laaste rondte is korrek sonder hulp beantwoord. Dit is bemoedigende vroeë sukses, nie bevestigde bemeestering nie.",
  },
  "needs-more-support": {
    en: "Independent understanding has not yet been demonstrated in this session. We recommend further targeted help.",
    af: "Onafhanklike begrip is nog nie in hierdie sessie getoon nie. Ons beveel verdere doelgerigte hulp aan.",
  },
  incomplete: {
    en: "The session is incomplete. These observations are limited to the questions answered and activities completed.",
    af: "Die sessie is onvoltooid. Hierdie waarnemings is beperk tot die beantwoorde vrae en voltooide aktiwiteite.",
  },
  "question-pool-unavailable": {
    en: "The available question pool could not complete the planned activity. This is a limitation of the preview, not a finding about the learner.",
    af: "Die beskikbare vraebank kon nie die beplande aktiwiteit voltooi nie. Dit is 'n beperking van die voorskou, nie 'n bevinding oor die leerder nie.",
  },
};
type PlanAction = "resume-session" | "review-content" | "targeted-support" | "independent-follow-up" | "explore-skill" | "continue-observing";
type PlanItem = {
  action: PlanAction;
  skill: Skill | null;
  title: string;
  reason: string;
  evidenceIds: string[];
  timing: "next-session" | "before-next-session";
};
const PLAN: Record<PlanAction, { title: Words; reason: Words }> = {
  "resume-session": {
    title: { en: "Return to the unfinished learning activity", af: "Keer terug na die onvoltooide leeraktiwiteit" },
    reason: { en: "Complete the activity before drawing further conclusions.", af: "Voltooi die aktiwiteit voordat verdere gevolgtrekkings gemaak word." },
  },
  "review-content": {
    title: { en: "Review available learning content", af: "Hersien beskikbare leerinhoud" },
    reason: { en: "A preview content limitation prevented completion; review it before another attempt.", af: "'n Inhoudsbeperking in die voorskou het voltooiing verhinder; hersien dit voor 'n volgende poging." },
  },
  "targeted-support": {
    title: { en: "Practise with targeted support", af: "Oefen met doelgerigte ondersteuning" },
    reason: { en: "Revisit the concept with a suitable explanation and guided practice.", af: "Hersien die konsep met 'n gepaste verduideliking en begeleide oefening." },
  },
  "independent-follow-up": {
    title: { en: "Try fresh questions on another day", af: "Probeer nuwe vrae op 'n ander dag" },
    reason: { en: "Check whether the learner can still solve similar problems without help.", af: "Kyk of die leerder steeds soortgelyke probleme sonder hulp kan oplos." },
  },
  "explore-skill": {
    title: { en: "Explore this skill further", af: "Verken hierdie vaardigheid verder" },
    reason: { en: "There is not yet enough evidence to recommend a specific intervention.", af: "Daar is nog nie genoeg bewyse om 'n spesifieke intervensie aan te beveel nie." },
  },
  "continue-observing": {
    title: { en: "Continue normal practice", af: "Gaan voort met gewone oefening" },
    reason: { en: "Collect more varied evidence without assigning a difficulty that has not been shown.", af: "Versamel meer uiteenlopende bewyse sonder om 'n probleem toe te skryf wat nie getoon is nie." },
  },
};

export function buildFirstDayParentReport(source: SessionReport, language: Language = source.diagnostic.language) {
  if (!["en", "af"].includes(language) || source.diagnostic.scope !== "isolated-preview" ||
      source.version !== "fd2-preview-1" || source.releaseAllowed !== false)
    throw new Error("FD3 expects a trusted isolated FD2 report and a supported language.");
  // Do not expose live/interim answers while a child is still completing independent checks.
  // The final report is available after completion or an explicit stop.
  if (source.phase !== "complete") throw new Error("Finish or stop the session before reporting.");
  const say = (w: Words) => w[language];
  const findings = source.diagnostic.findings.map((f) => ({
    skill: f.skill,
    title: say(SKILLS[f.skill]),
    status: f.status,
    observation: say(OBSERVATIONS[f.status]),
    possiblePattern: f.possibleMixUp && PATTERNS[f.possibleMixUp]
      ? say(PATTERNS[f.possibleMixUp]!) : null,
    counts: { answered: f.answered, right: f.right, wrong: f.wrong, notSure: f.notSure },
    questionForms: f.forms,
    evidenceIds: [...f.evidenceIds],
  }));
  const roundReports = source.rounds.map((r) => ({
    method: r.method,
    lessonCompleted: source.completedLessons.includes(r.method),
    guided: structuredClone(r.guided),
    independent: structuredClone(r.independent),
  }));
  const totalGuided = roundReports.reduce((n,r) => n+r.guided.answered,0);
  const totalIndependent = roundReports.reduce((n,r) => n+r.independent.answered,0);
  const plan: PlanItem[] = [];
  const add = (action: PlanAction, skill: Skill | null, ids: readonly string[] = []) => {
    if (plan.length >= 3 || plan.some((p) => p.skill === skill && p.action === action)) return;
    const words = PLAN[action];
    plan.push({ action, skill, title: say(words.title), reason: say(words.reason),
      evidenceIds: [...new Set(ids)], timing: action === "review-content" ? "before-next-session" : "next-session" });
  };
  const selected = source.skill ? findings.find((f) => f.skill === source.skill) : undefined;
  const selectedIds = [...(selected?.evidenceIds ?? []), ...roundReports.flatMap(r => r.independent.evidenceIds)];
  if (source.outcome === "question-pool-unavailable") {
    add("review-content", source.skill, selectedIds);
    // Don't suggest a retry against the same unavailable content.
  } else if (source.outcome === "incomplete") {
    add("resume-session", source.skill, selectedIds);
  } else if (source.outcome === "early-independent-success") {
    add("independent-follow-up", source.skill, selectedIds);
  } else if (source.outcome === "needs-more-support") {
    add("targeted-support", source.skill, selectedIds);
  }
  if (source.outcome !== "question-pool-unavailable") {
    for (const f of findings) {
      if (f.skill === source.skill) continue;
      if (f.status === "support-suggested" || f.status === "check-further")
        add("targeted-support", f.skill, f.evidenceIds);
    }
    for (const f of findings) {
      if (f.status === "not-assessed" || f.status === "limited-evidence")
        add("explore-skill", f.skill, f.evidenceIds);
    }
    if (plan.length === 0) add("continue-observing", null);
  }
  return {
    version: FD3_VERSION, scope: "isolated-preview" as const, grade: 6 as const, language,
    title: language === "en" ? "First learning session" : "Eerste leersessie",
    scopeNote: language === "en"
      ? "This preview covers only the selected fraction skills, not all Grade 6 mathematics."
      : "Hierdie voorskou dek slegs die gekose breukvaardighede, nie alle Graad 6-wiskunde nie.",
    caution: language === "en"
      ? "Preliminary observations, not a formal diagnosis. Independent mastery and long-term retention have not been confirmed."
      : "Voorlopige waarnemings, nie 'n formele diagnose nie. Onafhanklike bemeestering en langtermynbehoud is nog nie bevestig nie.",
    diagnosticAnswered: source.diagnostic.answered, assessedSkills: source.diagnostic.assessedSkills,
    findings, teaching: {
      skill: source.skill, title: source.skill ? say(SKILLS[source.skill]) : null,
      contentStatus: source.lessonContentStatus,
      completedLessons: [...source.completedLessons],
      explanations: source.completedApproaches.map((m) => ({
        method: m.method, title: say(m.title),
      })),
      rounds: roundReports,
      totalGuided, totalIndependent,
    },
    outcome: source.outcome, summary: say(OUTCOMES[source.outcome]), plan,
    // Not scheduled, sent or recorded in live learner history.
    scheduled: false as const, delivered: false as const,
    masteryConfirmed: false as const, retentionConfirmed: false as const,
    persistentMisconceptionConfirmed: false as const, releaseAllowed: false as const,
  };
}
