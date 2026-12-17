import {describe,it,expect} from "vitest";
import {evaluateFixturePolicy,evaluateStoredDraftSession} from "../../../scripts/review/ei3-teaching-policy";
import {draftBank} from "../../../scripts/review/ei3-investigative-draft";
import type {Observation,Review,ContrastReview,EvidenceScope,AcademicDimension} from "./ei3-cognitive-evidence";
const scope:EvidenceScope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:["FR6-ADDSUB"]};
type Fixture={row:Observation;review:Review};
function probe(id:string,dimension:AcademicDimension,outcome:Observation["outcome"],extra:Partial<Observation>={},rExtra:Partial<Review>={}):Fixture{
 const row:Observation={id,skill:"FR6-ADDSUB",language:"en",fingerprint:"fixture-"+id,form:"fixture-probe",format:"constructed",representation:"symbolic",outcome,attempt:1,assistance:"none",sensitiveTo:[],...extra};
 return {row,review:{skill:row.skill,language:row.language,fingerprint:row.fingerprint,form:row.form,format:row.format,representation:row.representation,
  dimensions:[dimension],reasoningFamily:"family-"+id,reviewRef:"fixture-only:"+id,...rExtra}};
}
const pair=(d:AcademicDimension,o:Observation["outcome"],prefix=d)=>[probe(prefix+"-1",d,o),probe(prefix+"-2",d,o)];
const run=(xs:Fixture[],contrasts:ContrastReview[]=[])=>evaluateFixturePolicy(scope,xs.map(x=>x.row),xs.map(x=>x.review),contrasts);
const action=(xs:Fixture[])=>run(xs).findings[0].action;
describe("EI3.3.4A fixture-only decision invariants; not diagnostic accuracy",()=>{
 it("defers without observations or with only unreviewed evidence",()=>{
  expect(action([])).toBe("investigate-further");
  const x=probe("a","conceptual","incorrect");
  expect(evaluateFixturePolicy(scope,[x.row],[]).findings[0].reason).toBe("no-reviewed-independent-evidence");
 });
 it("isolates conceptual difficulty from independently demonstrated procedural success",()=>{
  const x=run([...pair("conceptual","incorrect"),...pair("procedural","correct")]);
  expect(x.findings[0]).toMatchObject({action:"teach-concept",dimension:"conceptual",hypothesisOnly:true,causalDiagnosis:null,lessonId:null});
  expect(x.findings[0].evidenceIds).toHaveLength(4);
 });
 it("isolates procedure difficulty from independently demonstrated conceptual success",()=>{
  expect(action([...pair("conceptual","correct"),...pair("procedural","incorrect")])).toBe("practise-procedure");
 });
 it("requires separate foundational evidence before application support",()=>{
  const t=pair("transfer","incorrect");
  expect(action(t)).toBe("investigate-further");
  expect(action([...t,...pair("conceptual","correct"),...pair("procedural","correct")])).toBe("strengthen-application");
 });
 it("requires three separate dimensions for a provisional progress recommendation, never mastery",()=>{
  expect(action([...pair("conceptual","correct"),...pair("procedural","correct")])).toBe("investigate-further");
  const x=run([...pair("conceptual","correct"),...pair("procedural","correct"),...pair("transfer","correct")]);
  expect(x.findings[0].action).toBe("progress-and-reassess");
  expect(x).toMatchObject({curriculumAdvancementAllowed:false,retentionScheduleCreated:false,teachingAllowed:false,releaseAllowed:false,nextLesson:null});
  expect(x.findings[0].masteryConfirmed).toBe(false);
 });
 it("does not treat two incorrect numeric variations within one family as distinct evidence",()=>{
  const a=probe("a","conceptual","incorrect",{}, {reasoningFamily:"same"});
  const b=probe("b","conceptual","incorrect",{}, {reasoningFamily:"same"});
  expect(action([a,b,...pair("procedural","correct")])).toBe("investigate-further");
 });
 it("does not prescribe targeted instruction from multiple-choice difficulty alone",()=>{
  const a=probe("a","conceptual","incorrect",{format:"choice"}),b=probe("b","conceptual","incorrect",{format:"choice"});
  expect(action([a,b,...pair("procedural","correct")])).toBe("investigate-further");
 });
 it("defers mixed evidence, including an otherwise qualified recommendation",()=>{
  expect(action([...pair("conceptual","incorrect"),...pair("procedural","correct"),probe("contradiction","conceptual","correct")])).toBe("investigate-further");
 });
 it("defers when difficulties span both concepts and procedures",()=>{
  expect(action([...pair("conceptual","incorrect"),...pair("procedural","incorrect")])).toBe("investigate-further");
 });
 it("clarifies invalid notation without diagnosis even if an academic pattern appears",()=>{
  const x=run([...pair("conceptual","incorrect"),...pair("procedural","correct"),probe("invalid","procedural","invalid")]).findings[0];
  expect(x).toMatchObject({action:"clarify-question",reason:"response-format-needs-clarification",causalDiagnosis:null});
 });
 it("does not count not-sure or unanswered responses as difficulty",()=>{
  const x=run([probe("unsure","conceptual","not-sure"),probe("empty","procedural","unanswered")]).findings[0];
  expect(x.action).toBe("investigate-further");expect(x.proof.every(p=>p.difficultyIds.length===0)).toBe(true);
 });
 it("defers after any hint or unknown assistance, even on a different family in the skill",()=>{
  for(const assistance of ["hint","answer-shown","unknown"] as const){
   const x=run([...pair("conceptual","incorrect"),...pair("procedural","correct"),probe("assisted","procedural","correct",{assistance})]);
   expect(x.findings[0].reason).toBe("assistance-or-provenance-uncertain");
  }
 });
 it("prioritises a reviewed response contrast without inferring an accessibility cause",()=>{
  const l=probe("left","conceptual","correct",{format:"choice"},{reasoningFamily:"pair"});
  const r=probe("right","conceptual","incorrect",{}, {reasoningFamily:"pair"});
  const contrast:ContrastReview={id:"fixture-contrast",skill:"FR6-ADDSUB",language:"en",left:l.row.fingerprint,right:r.row.fingerprint,axis:"format",reviewRef:"fixture-only:contrast"};
  const x=run([l,r], [contrast]).findings[0];
  expect(x).toMatchObject({action:"clarify-question",reason:"reviewed-contrast-needs-investigation",causalDiagnosis:null,observedContrastIds:["fixture-contrast"]});
 });
 it("prevents overlapping observations from establishing separate dimensions for progress",()=>{
  const a=probe("a","conceptual","correct",{}, {dimensions:["conceptual","procedural","transfer"]});
  const b=probe("b","conceptual","correct",{}, {dimensions:["conceptual","procedural","transfer"]});
  expect(action([a,b])).toBe("investigate-further");
 });
 it("blocks progress when an unreviewed error remains unresolved",()=>{
  const xs=[...pair("conceptual","correct"),...pair("procedural","correct"),...pair("transfer","correct")];
  const x=evaluateFixturePolicy(scope,[...xs.map(x=>x.row),probe("unreviewed","conceptual","incorrect").row],xs.map(x=>x.review));
  expect(x.findings[0].reason).toBe("unresolved-excluded-difficulty");
 });
 it("refuses nonfixture approval references",()=>{
  const x=probe("a","conceptual","correct",{}, {reviewRef:"docs/teacher-review.md"});
  expect(()=>run([x])).toThrow("fixture");
 });
 it("keeps each skill separate without inventing cross-skill priority",()=>{
  const xs=[...pair("conceptual","incorrect"),...pair("procedural","correct")];
  const x=evaluateFixturePolicy({...scope,eligibleSkills:["FR6-ADDSUB","FR6-EQUIV"]},xs.map(x=>x.row),xs.map(x=>x.review));
  expect(x.findings.map(f=>f.action)).toEqual(["teach-concept","investigate-further"]);expect(x.nextLesson).toBeNull();
 });
 it("composes actual draft marking and empty stored registry without admitting educational evidence",()=>{
  const q=draftBank().find(q=>q.id==="A03-constructed-en")!;
  const x=evaluateStoredDraftSession(scope,[{id:"a",itemId:q.id,fingerprint:q.fingerprint,response:{kind:"answer",raw:"3/6"},attempt:1,assistance:"none"}]);
  expect(x.evidence.ledger[0]).toMatchObject({outcome:"correct",eligible:false});
  expect(x.registry).toEqual({approvedItems:0,approvedPairs:0});
  expect(x.policy.findings[0]).toMatchObject({action:"investigate-further",reason:"educational-activation-blocked"});
  expect(x.policy.teachingAllowed).toBe(false);
 });
 it("refuses stale fingerprints and mismatched language on the actual offline path",()=>{
  const q=draftBank().find(q=>q.id==="A03-constructed-en")!;
  const e={id:"a",itemId:q.id,fingerprint:q.fingerprint,response:{kind:"not-sure"} as const,attempt:1,assistance:"none" as const};
  expect(()=>evaluateStoredDraftSession(scope,[{...e,fingerprint:"0".repeat(64)}])).toThrow("drifted");
  expect(()=>evaluateStoredDraftSession({...scope,language:"af"},[e])).toThrow("Invalid observation");
 });
});
