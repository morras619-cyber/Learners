/** EI3.3.4A: offline policy experiment. No production routing, lesson activation or persistence.
 * Rule thresholds below are conservative, predeclared engineering hypotheses, not calibrated
 * probabilities or validated educational cutoffs. No previous simulation outcomes are inputs.
 */
import {buildCognitiveEvidence,ACADEMIC_DIMENSIONS,type AcademicDimension,type EvidenceScope,type Observation,type Review,type ContrastReview} from "../../src/learning/first-day/ei3-cognitive-evidence";
import {draftBank} from "./ei3-investigative-draft";
import {markInvestigativeDraft,type Response} from "./ei3-investigative-marking";
import {readStoredOfflineRegistry} from "./ei3-evidence-registry";

export const POLICY_VERSION="ei3.3.4a-fixture-policy-1";
export type Action="investigate-further"|"clarify-question"|"teach-concept"|"practise-procedure"|"strengthen-application"|"progress-and-reassess";
type Evidence=ReturnType<typeof buildCognitiveEvidence>;
type LedgerRow=Evidence["ledger"][number];
const ids=(rs:readonly LedgerRow[])=>rs.map(r=>r.id);
const families=(rs:readonly LedgerRow[])=>new Set(rs.map(r=>r.reasoningFamily)).size;
const hasConstructed=(rs:readonly LedgerRow[])=>rs.some(r=>r.format==="constructed");
const distinctEvidence=(a:readonly LedgerRow[],b:readonly LedgerRow[])=>!a.some(r=>b.some(s=>s.id===r.id));
const thresholds={minReasoningFamilies:2,requireConstructed:true,allowMixedEvidence:false} as const;

function decide(evidence:Evidence,source:"fixture-only"|"stored-registry-blocked"){
 const findings=evidence.findings.map(f=>{
  const rows=evidence.ledger.filter(r=>r.skill===f.skill);
  const eligible=rows.filter(r=>r.eligible);
  const academic=ACADEMIC_DIMENSIONS.map(d=>{
   const observed=eligible.filter(r=>r.dimensions.includes(d));
   const correct=observed.filter(r=>r.outcome==="correct"),wrong=observed.filter(r=>r.outcome==="incorrect");
   const strongSuccess=wrong.length===0&&families(correct)>=thresholds.minReasoningFamilies&&hasConstructed(correct);
   const strongDifficulty=correct.length===0&&families(wrong)>=thresholds.minReasoningFamilies&&hasConstructed(wrong);
   return {dimension:d,correct,wrong,strongSuccess,strongDifficulty,mixed:correct.length>0&&wrong.length>0};
  });
  const dim=(d:AcademicDimension)=>academic.find(x=>x.dimension===d)!;
  const c=dim("conceptual"),p=dim("procedural"),t=dim("transfer");
  const proof=academic.map(x=>({dimension:x.dimension,successIds:ids(x.correct),difficultyIds:ids(x.wrong),
   successFamilies:families(x.correct),difficultyFamilies:families(x.wrong),strongSuccess:x.strongSuccess,strongDifficulty:x.strongDifficulty,mixed:x.mixed}));
  const result=(action:Action,reason:string,evidenceIds:string[]=[],dimension:AcademicDimension|null=null)=>({
   skill:f.skill,action,reason,evidenceIds:[...new Set(evidenceIds)].sort(),dimension,
   proof,observedContrastIds:f.accessibility.contrasts.filter(x=>x.status==="different-observed-outcome").map(x=>x.id),
   hypothesisOnly:true as const,causalDiagnosis:null,masteryConfirmed:false as const,retentionConfirmed:false as const,lessonId:null
  });
  // Stored registry path cannot select an intervention, even if a future source file contains
  // some valid signed item approvals. The release/teaching gates have not been lifted.
  if(source==="stored-registry-blocked")return result("investigate-further","educational-activation-blocked");
  if(!rows.length)return result("investigate-further","no-observations");
  // Invalid input is a format issue, not a knowledge deficit. Clarification is a neutral offer.
  const invalid=rows.filter(r=>r.outcome==="invalid");
  if(invalid.length)return result("clarify-question","response-format-needs-clarification",ids(invalid));
  const contrast=f.accessibility.contrasts.filter(x=>x.status==="different-observed-outcome");
  if(contrast.length)return result("clarify-question","reviewed-contrast-needs-investigation",contrast.flatMap(x=>[x.leftId!,x.rightId!]));
  // Do not infer baseline competence or need after a hint/answer exposure within a skill.
  // Even a new item or family after help can be contaminated.
  const assistance=rows.filter(r=>r.assistance!=="none");
  if(assistance.length)return result("investigate-further","assistance-or-provenance-uncertain",ids(assistance));
  // Missing or uncertain responses never count as wrong. Prefer further evidence, not a lesson.
  const uncertain=rows.filter(r=>r.outcome==="not-sure"||r.outcome==="unanswered");
  if(uncertain.length)return result("investigate-further","uncertain-or-incomplete-response",ids(uncertain));
  if(eligible.length===0)return result("investigate-further","no-reviewed-independent-evidence");
  if(academic.some(x=>x.mixed))return result("investigate-further","contradictory-academic-observations",
    academic.filter(x=>x.mixed).flatMap(x=>ids([...x.correct,...x.wrong])));
  // Unreviewed or repeated responses are never positive support for a decision. When there
  // are unresolved explicit errors outside reviewed evidence, do not suppress them to progress.
  const unresolved=rows.filter(r=>!r.eligible&&r.outcome==="incorrect");
  if(unresolved.length)return result("investigate-further","unresolved-excluded-difficulty",ids(unresolved));
  if(c.strongDifficulty&&p.strongSuccess&&t.wrong.length===0&&distinctEvidence(c.wrong,p.correct))
   return result("teach-concept","concept-difficulty-with-separate-procedural-success",ids([...c.wrong,...p.correct]),"conceptual");
  if(p.strongDifficulty&&c.strongSuccess&&t.wrong.length===0&&distinctEvidence(p.wrong,c.correct))
   return result("practise-procedure","procedure-difficulty-with-separate-conceptual-success",ids([...p.wrong,...c.correct]),"procedural");
  if(t.strongDifficulty&&c.strongSuccess&&p.strongSuccess&&distinctEvidence(c.correct,p.correct)&&
      distinctEvidence(t.wrong,c.correct)&&distinctEvidence(t.wrong,p.correct))
   return result("strengthen-application","application-difficulty-with-separate-foundation-success",ids([...t.wrong,...c.correct,...p.correct]),"transfer");
  if(c.strongSuccess&&p.strongSuccess&&t.strongSuccess&&distinctEvidence(c.correct,p.correct)&&
      distinctEvidence(c.correct,t.correct)&&distinctEvidence(p.correct,t.correct)&&rows.every(r=>r.eligible))
   return result("progress-and-reassess","separate-initial-success-across-dimensions",ids([...c.correct,...p.correct,...t.correct]));
  return result("investigate-further","insufficient-or-nonspecific-evidence",ids(eligible));
 });
 return {version:POLICY_VERSION,source,thresholds,findings,
  // Do not rank multiple skills with arbitrary scores. A later policy must validate scheduling.
  nextLesson:null,learningJourneyStarted:false as const,curriculumAdvancementAllowed:false as const,
  teachingAllowed:false as const,releaseAllowed:false as const,retentionScheduleCreated:false as const};
}

/** Explicit fixture-only boundary. Every review reference must be labelled fixture-only.
 * Nothing in this function is proof of actual educator approval. Never expose as a runtime API. */
export function evaluateFixturePolicy(scope:EvidenceScope,rows:readonly Observation[],reviews:readonly Review[],contrasts:readonly ContrastReview[]=[]){
 if(![...reviews,...contrasts].every(r=>r.reviewRef.startsWith("fixture-only:")))throw Error("Only labelled fixture reviews accepted");
 return decide(buildCognitiveEvidence(scope,rows,reviews,contrasts),"fixture-only");
}
export type DraftResponseEvent={id:string;itemId:string;fingerprint:string;response:Response;attempt:number;assistance:Observation["assistance"]};
/** Offline composition of frozen draft bank, exact marker, stored registry and evidence ledger.
 * No caller-supplied review authority, marks, dimensions, wrong patterns or answer keys.
 * The empty stored registry intentionally blocks intervention even on technically correct inputs.
 */
export function evaluateStoredDraftSession(scope:EvidenceScope,events:readonly DraftResponseEvent[]){
 const bank=draftBank(),registry=readStoredOfflineRegistry();
 const rows:Observation[]=events.map(e=>{
  const q=bank.find(x=>x.id===e.itemId);
  if(!q||q.fingerprint!==e.fingerprint)throw Error("Unknown or drifted draft item");
  const mark=markInvestigativeDraft(q.id,q.fingerprint,e.response);
  return {id:e.id,skill:q.skill as Observation["skill"],language:q.language,form:q.form,fingerprint:q.fingerprint,
   format:q.format as Observation["format"],representation:q.representation as Observation["representation"],outcome:mark.outcome,
   attempt:e.attempt,assistance:e.assistance,sensitiveTo:[]};
 });
 const inScope=(r:Review|ContrastReview)=>r.language===scope.language&&scope.eligibleSkills.includes(r.skill);
 const evidence=buildCognitiveEvidence(scope,rows,registry.reviews.filter(inScope),registry.contrastReviews.filter(inScope));
 return {evidence,policy:decide(evidence,"stored-registry-blocked"),registry:{approvedItems:registry.approvedItems,approvedPairs:registry.approvedPairs}};
}
