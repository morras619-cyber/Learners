/** Readiness audit only. No fixture approval, no changes to frozen policy or content. */
import {mkdirSync,writeFileSync} from "node:fs";
import {draftBank,draftCases} from "./ei3-investigative-draft";
import {deskReview,pairInventory,readStoredOfflineRegistry} from "./ei3-evidence-registry";
import {interventionBank,rehearseTeachingCycle} from "./ei3-teaching-cycle";
import {evaluateFixturePolicy} from "./ei3-teaching-policy";
import {parseDraftFraction} from "./ei3-investigative-marking";
import {SKILLS,ACADEMIC_DIMENSIONS,type AcademicDimension,type Observation,type Review,type EvidenceScope} from "../../src/learning/first-day/ei3-cognitive-evidence";
const bank=draftBank(),drafts=deskReview(),registry=readStoredOfflineRegistry(),pairs=pairInventory();
const inventory=SKILLS.flatMap(skill=>(["en","af"] as const).map(language=>{
 const rows=bank.filter(q=>q.skill===skill&&q.language===language);
 const dimensions=ACADEMIC_DIMENSIONS.map(dimension=>{
  const potential=rows.filter(q=>drafts.find(r=>r.id===q.id)!.proposedDimensions.some(d=>d===dimension));
  const unblocked=potential.filter(q=>!drafts.find(r=>r.id===q.id)!.technicalBlock);
  const count=(r:typeof rows)=>({items:r.length,families:new Set(r.map(q=>q.reasoningFamily)).size,constructed:r.filter(q=>q.format==="constructed").length});
  const ceiling=count(potential),now=count(unblocked);
  return {dimension,potential:ceiling,unblocked:now,structuralThresholdReachableEvenIfAllBlocksCleared:ceiling.families>=2&&ceiling.constructed>=1};
 });
 return {skill,language,dimensions,actualApproved:registry.reviews.filter(r=>r.skill===skill&&r.language===language).length};
}));
/** Exercise policy on every uniform-by-dimension outcome assignment across the real draft
 * inventory, hypothetically granting *only* the desk-review proposed dimensions and lifting
 * technical blocks in fixture space. This is an optimistic upper-bound engineering probe,
 * not real review, not an exhaustive response enumeration or measured accuracy. */
const reachability=inventory.map(({skill,language})=>{
 const scope:EvidenceScope={purpose:"isolated-preview",grade:6,language,eligibleSkills:[skill]};
 const qs=bank.filter(q=>q.skill===skill&&q.language===language);
 const reviews:Review[]=qs.map(q=>({fingerprint:q.fingerprint,skill,language,form:q.form,format:q.format as Review["format"],representation:q.representation as Review["representation"],reasoningFamily:q.reasoningFamily,dimensions:drafts.find(r=>r.id===q.id)!.proposedDimensions,reviewRef:"fixture-only:optimistic-ceiling:"+q.id}));
 const actions:Record<string,number>={};let traces=0;
 for(const c of ["correct","incorrect","absent"] as const)for(const p of ["correct","incorrect","absent"] as const)for(const t of ["correct","incorrect","absent"] as const){
  const outcomes={conceptual:c,procedural:p,transfer:t};
  const observations:Observation[]=reviews.flatMap(r=>{
   const outcome=outcomes[r.dimensions[0]];if(!outcome||outcome==="absent")return [];
   return [{id:r.fingerprint,fingerprint:r.fingerprint,skill,language,form:r.form,format:r.format,representation:r.representation,outcome,attempt:1,assistance:"none",sensitiveTo:[]}];
  });
  const a=evaluateFixturePolicy(scope,observations,reviews).findings[0].action;
  actions[a]=(actions[a]??0)+1;traces++;
 }
 return {skill,language,traces,actions};
});
function gcd(a:bigint,b:bigint):bigint{while(b!==0n){const t=a%b;a=b;b=t;}return a;}
function reduced(s:string){const x=parseDraftFraction(s)!;const g=gcd(x.n,x.d);return String(x.n/g)+"/"+String(x.d/g);}
function key(a:string,b:string,op:string){const p=[reduced(a),reduced(b)];if(op==="+")p.sort();return p.join(op);}
const diagnostic=new Map(draftCases.filter(c=>c.skill==="FR6-ADDSUB").map(c=>[key(c.a,c.b,c.op),c.id]));
const overlaps=interventionBank().filter(b=>b.language==="en").flatMap(b=>b.items.flatMap(i=>{
 const match=diagnostic.get(key(i.operands[0],i.operands[1],i.operation));
 return match?[{track:b.track,caseId:i.caseId,phase:i.phase,diagnosticCase:match,mathematicalKey:key(i.operands[0],i.operands[1],i.operation)}]:[];
}));
// Probe a real state machine corner case using labelled artificial evidence.
const scope:EvidenceScope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:["FR6-ADDSUB"]};
const fixtureRows:Observation[]=ACADEMIC_DIMENSIONS.filter(d=>d!=="transfer").flatMap(d=>[1,2].map(n=>({id:d+n,fingerprint:"fixture-"+d+n,skill:"FR6-ADDSUB" as const,language:"en" as const,form:"fixture",format:"constructed" as const,representation:"symbolic" as const,outcome:d==="conceptual"?"correct" as const:"incorrect" as const,attempt:1,assistance:"none" as const,sensitiveTo:[]})));
const fixtureReviews:Review[]=fixtureRows.map((r,i)=>({skill:r.skill,language:r.language,fingerprint:r.fingerprint,form:r.form,format:r.format,representation:r.representation,dimensions:[i<2?"conceptual":"procedural"],reasoningFamily:"fixture-family-"+i,reviewRef:"fixture-only:readiness-"+i}));
const f={scope,rows:fixtureRows,reviews:fixtureReviews};
const b=interventionBank().find(x=>x.track==="practise-procedure"&&x.language==="en")!;
const ev=(i:number,day:number)=>({kind:"response" as const,id:"e"+i,day,itemId:b.items[i].id,fingerprint:b.items[i].fingerprint,response:{kind:"answer" as const,raw:b.items[i].answer},attempt:1,assistance:"none" as const});
const before=[ev(0,0),ev(1,0),ev(2,0),ev(3,0),{kind:"lesson-complete" as const,id:"lesson",day:0},ev(4,0),ev(5,0)];
const perfect=rehearseTeachingCycle(f,before);
let day21AfterMissed7="accepted";try{rehearseTeachingCycle(f,[...before,ev(8,21)]);}catch(e){day21AfterMissed7=(e as Error).message;}
let resumedNextDay="accepted";try{rehearseTeachingCycle(f,[ev(0,0),ev(1,1)]);}catch(e){resumedNextDay=(e as Error).message;}
const report={version:"ei3.3.4c-readiness-1",source:"8103b0e4bec7f29342ac2da46e1c86aa9854094e",inventory,reachability,
 overlaps,cycleProbes:{perfectBaselineStillReceivesGuidedIntervention:perfect.records.some(x=>x.phase==="guided"),day21AfterMissed7,resumedNextDay},
 actualApprovedItems:registry.approvedItems,actualApprovedPairs:registry.approvedPairs,blockedPairs:pairs.filter(p=>p.technicalBlock).length,
 independentEvaluationReady:false,releaseAllowed:false,accuracyMeasured:false};
mkdirSync("artifacts/ei3-readiness",{recursive:true});writeFileSync("artifacts/ei3-readiness/report.json",JSON.stringify(report,null,2)+"\n");
console.log("EI_READINESS "+JSON.stringify(report));
