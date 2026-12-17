import {describe,it,expect} from "vitest";
import {buildCognitiveEvidence,type Observation,type Review,type ContrastReview,type EvidenceScope} from "./ei3-cognitive-evidence";
const scope:EvidenceScope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:["FR6-ADDSUB","FR6-EQUIV"]};
const o=(id:string,extra:Partial<Observation>={}):Observation=>({id,fingerprint:id,language:"en",skill:"FR6-ADDSUB",form:"add-sub",outcome:"correct",assistance:"none",attempt:1,format:"constructed",representation:"symbolic",sensitiveTo:[],...extra});
const r=(id:string,extra:Partial<Review>={}):Review=>({fingerprint:id,language:"en",skill:"FR6-ADDSUB",form:"add-sub",dimensions:["procedural"],reviewRef:"fixture-only",reasoningFamily:"same-denominator-procedure",format:"constructed",representation:"symbolic",...extra});
const f=(rows:Observation[],reviews:Review[]=[],pairs:ContrastReview[]=[])=>buildCognitiveEvidence(scope,rows,reviews,pairs).findings[0];
const dimension=(rows:Observation[],reviews:Review[],d:string)=>f(rows,reviews).academic[d];
describe("EI3.3.2 architecture invariants (not measured learner accuracy)",()=>{
 it("keeps unreviewed correct answers as observations, not academic conclusions",()=>{
  const x=f([o("1")]);expect(x.academic.procedural.status).toBe("not-observed");expect(x.reliability.independentUnreviewed).toBe(1);
 });
 it("procedure success does not imply conceptual understanding or transfer",()=>{
  const x=f([o("1")],[r("1")]);expect(x.academic.procedural.status).toBe("success-observed");
  expect(x.academic.conceptual.status).toBe("not-observed");expect(x.academic.transfer.status).toBe("not-observed");
 });
 it("preserves conflicting evidence within a dimension",()=>{
  const x=dimension([o("1"),o("2",{outcome:"incorrect"})],[r("1"),r("2")],"procedural");
  expect(x.status).toBe("mixed-observations");expect(x.successIds).toEqual(["1"]);expect(x.difficultyIds).toEqual(["2"]);
 });
 it("does not multiply distinct reasoning families with new numbers",()=>{
  expect(dimension([o("1"),o("2")],[r("1"),r("2")],"procedural").successFamilies).toBe(1);
 });
 it("records choice evidence separately from constructed responses",()=>{
  const x=dimension([o("1",{format:"choice"}),o("2")],[r("1",{format:"choice"}),r("2")],"procedural");
  expect(x.choiceSuccessIds).toEqual(["1"]);expect(x.constructedSuccessIds).toEqual(["2"]);
 });
 it("excludes assisted, repeated, later, unknown, invalid and uncertain responses",()=>{
  const rows=[o("1",{assistance:"hint"}),o("2",{fingerprint:"1"}),o("3",{attempt:2}),o("4",{assistance:"unknown"}),o("5",{outcome:"invalid"}),o("6",{outcome:"not-sure"}),o("7",{outcome:"unanswered"}),o("8",{assistance:"answer-shown"})];
  const x=f(rows,[r("1"),r("3"),r("4"),r("5"),r("6"),r("7"),r("8")]);
  expect(x.academic.procedural.status).toBe("not-observed");expect(x.reliability.repeatedIds).toEqual(["2"]);expect(x.reliability.notSureIds).toEqual(["6"]);expect(x.reliability.invalidIds).toEqual(["5"]);
 });
 it("retains pattern support, contradiction and alternative evidence without confirming a belief",()=>{
  const code="ADDS_TOPS_AND_BOTTOMS";
  const rows=[o("1",{outcome:"incorrect",sensitiveTo:[code],matchedPattern:code}),o("2",{sensitiveTo:[code]}),o("3",{outcome:"incorrect",sensitiveTo:[code]})];
  const x=buildCognitiveEvidence(scope,rows,[r("1"),r("2"),r("3")]);
  expect(x.findings[0].patterns[0]).toMatchObject({supportingIds:["1"],contradictingIds:["2"],alternativeIds:["3"]});expect(x.misconceptionConfirmed).toBe(false);
 });
 it("does not infer accessibility causes from unmatched formats",()=>{
  const x=f([o("1",{format:"choice"}),o("2",{outcome:"incorrect"})],[r("1",{format:"choice"}),r("2")]);expect(x.accessibility.status).toBe("no-contrast-established");
 });
 it("records reviewed matched contrast without inferring a reading or notation diagnosis",()=>{
  const pair:ContrastReview={id:"p",skill:"FR6-ADDSUB",language:"en",left:"1",right:"2",axis:"format",reviewRef:"fixture-pair"};
  const x=f([o("1",{format:"choice"}),o("2",{outcome:"incorrect"})],[r("1",{format:"choice"}),r("2")],[pair]);
  expect(x.accessibility.status).toBe("contrast-observed");expect(x.accessibility.causeEstablished).toBe(false);
  expect(f([o("1",{format:"choice"}),o("2",{outcome:"not-sure"})],[r("1",{format:"choice"}),r("2")],[pair]).accessibility.contrasts[0].status).toBe("incomplete");
 });
 it("rejects a pair whose reviewed reasoning demand differs",()=>{
  const pair:ContrastReview={id:"p",skill:"FR6-ADDSUB",language:"en",left:"1",right:"2",axis:"format",reviewRef:"fixture"};
  expect(()=>f([],[r("1",{format:"choice"}),r("2",{reasoningFamily:"different"})],[pair])).toThrow();
 });
 it("rejects duplicate observation IDs, duplicate reviews and cross-language observations",()=>{
  expect(()=>f([o("1"),o("1")])).toThrow();expect(()=>f([],[r("1"),r("1")])).toThrow();expect(()=>f([o("1",{language:"af"})])).toThrow();
 });
 it("rejects fabricated unsupported pattern matches and item metadata drift",()=>{
  expect(()=>f([o("1",{outcome:"incorrect",matchedPattern:"x"})])).toThrow();expect(()=>f([o("1")],[r("1",{format:"choice"})])).toThrow();
 });
 it("keeps skill evidence separate",()=>{
  const x=buildCognitiveEvidence(scope,[o("1")],[r("1")]);expect(x.findings[1].academic.procedural.status).toBe("not-observed");
 });
 it("cannot authorise a teaching decision, mastery, transfer, retention or release",()=>{
  const x=buildCognitiveEvidence(scope,[o("1")],[r("1",{dimensions:["conceptual","procedural","transfer"]})]);
  expect(x).toMatchObject({teachingDecision:null,masteryConfirmed:false,transferConfirmed:false,retentionConfirmed:false,releaseAllowed:false});
 });
});