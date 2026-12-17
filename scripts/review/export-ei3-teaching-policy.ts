import {mkdirSync,writeFileSync} from "node:fs";
import {evaluateFixturePolicy,evaluateStoredDraftSession} from "./ei3-teaching-policy";
import {draftBank} from "./ei3-investigative-draft";
import type {AcademicDimension,Observation,Review,EvidenceScope} from "../../src/learning/first-day/ei3-cognitive-evidence";
const scope:EvidenceScope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:["FR6-ADDSUB"]};
function group(d:AcademicDimension,outcome:Observation["outcome"]){
 return [1,2].map(i=>{
  const id=d+"-"+i;
  const row:Observation={id,fingerprint:"fixture-"+id,skill:"FR6-ADDSUB",language:"en",form:"fixture-"+d,outcome,assistance:"none",attempt:1,format:"constructed",representation:"symbolic",sensitiveTo:[]};
  const review:Review={skill:row.skill,language:row.language,fingerprint:row.fingerprint,form:row.form,format:row.format,representation:row.representation,dimensions:[d],reasoningFamily:"fixture-family-"+id,reviewRef:"fixture-only:"+id};
  return {row,review};
 });
}
const cases=[
 {name:"insufficient",rows:[]},
 {name:"concept",rows:[...group("conceptual","incorrect"),...group("procedural","correct")]},
 {name:"procedure",rows:[...group("conceptual","correct"),...group("procedural","incorrect")]},
 {name:"application",rows:[...group("conceptual","correct"),...group("procedural","correct"),...group("transfer","incorrect")]},
 {name:"progress-proposal",rows:[...group("conceptual","correct"),...group("procedural","correct"),...group("transfer","correct")]},
 {name:"clarification",rows:group("procedural","invalid")},
 {name:"multiple-difficulties",rows:[...group("conceptual","incorrect"),...group("procedural","incorrect")]}
];
const examples=cases.map(c=>({name:c.name,result:evaluateFixturePolicy(scope,c.rows.map(x=>x.row),c.rows.map(x=>x.review))}));
const q=draftBank().find(q=>q.id==="A03-constructed-en")!;
const actual=evaluateStoredDraftSession(scope,[{id:"draft-example",itemId:q.id,fingerprint:q.fingerprint,response:{kind:"answer",raw:"3/6"},attempt:1,assistance:"none"}]);
const summary={fixtureExamples:examples.length,fixtureActions:[...new Set(examples.map(x=>x.result.findings[0].action))],approvedItems:actual.registry.approvedItems,approvedPairs:actual.registry.approvedPairs,actualPathAction:actual.policy.findings[0].action,actualPathReason:actual.policy.findings[0].reason,teachingAllowed:false,releaseAllowed:false,independentAccuracyMeasured:false};
const out="artifacts/ei3-teaching-policy";
mkdirSync(out,{recursive:true});writeFileSync(out+"/review.json",JSON.stringify({summary,examples,actual},null,2)+"\n");console.log("TEACHING_POLICY "+JSON.stringify(summary));
