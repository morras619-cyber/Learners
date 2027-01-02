const {test}=require("node:test");
const assert=require("node:assert/strict");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const {selectPolicy,makePool}=require("../../scripts/pizza-curriculum/other-grades-generator.cjs");
const {buildChoices,hints,explanation,createPresentationSession,same}=require("../../scripts/pizza-curriculum/question-presentation.cjs");
const {createAdaptiveSession}=require("../../scripts/pizza-curriculum/adaptive-session.cjs");
const {foundationReview}=require("../../scripts/pizza-curriculum/educational-quality.cjs");
function pool(g){
 const p=selectPolicy(map,trace,{purpose:"offline-demo",sourceSet:"2026 ATP",grade:g,term:4,selections:map.mappings.filter(m=>m.grade===g).map(m=>({mappingId:m.activity+":"+m.objectiveCode+":"+m.templateKey,mode:m.term===4?"current":"revision"}))});
 return p.selected.flatMap(m=>makePool(p,m.mappingId));
}
const bounds=q=>map.mappings.find(m=>m.activity===q.kind&&m.objectiveCode===q.objectiveCode).params;
test("Foundation Phase review: every candidate accounted for, bounded and age-appropriate presentation contract",()=>{
 let n=0,blocked=0;
 for(const g of [1,2,3])for(const q of pool(g)){
  n++;const r=foundationReview(q),c=buildChoices(q,{seed:n,bounds:bounds(q)});
  assert.equal(r.releaseAllowed,false);assert.equal(r.rendererGateOpen,true);assert.equal(r.learnerTestingGateOpen,true);
  if(r.issues.length){blocked++;assert.equal(q.objectiveCode,"G2-T2-09-01");assert.ok([2,4].includes(q.operands.d));}
  assert.equal(c.filter(x=>same(x.answer,q.answer)).length,1);
  if(q.kind==="count")assert.ok(c.every(x=>x.answer.value>=1&&x.answer.value<=(g===1?10:20)));
  if(q.kind==="share"){assert.match(q.prompt.en,/Use all the mushrooms/);assert.match(q.prompt.af,/Gebruik al die sampioene/);}
  if(q.kind==="unit"){assert.ok(c.every(x=>x.answer.n===1&&bounds(q).denominators.includes(x.answer.d)));if(q.objectiveCode==="G2-T2-09-01"&&!r.issues.length)assert.ok(c.every(x=>[3,5].includes(x.answer.d)));}
  if(q.kind==="portion"){assert.match(hints(q)[0].en,new RegExp("Make "+q.operands.d+" equal groups"));assert.ok(!q.prompt.en.includes("1 half"));assert.ok(!q.prompt.af.includes("1 helfte"));}
  if(q.kind==="slicePrice"){assert.match(hints(q)[0].af,/totale prys/);assert.match(explanation(q).af,/Een skyf kos R/);}
  for(const x of [q.prompt,...hints(q),explanation(q),...c.map(x=>x.label)])assert.doesNotMatch(x.en+x.af,/\d+\/\d+|[×÷]/);
 }
 assert.equal(n,1066);assert.equal(blocked,2);
});
test("Grade 3 equivalent fraction options have distinct equal-size diagrams without explicit answer metadata",()=>{
 const qs=pool(3).filter(q=>q.kind==="equivalent");
 for(const q of qs){
  const a=createAdaptiveSession([q],{grade:3,term:4,seed:7,maxQuestions:1}),p=createPresentationSession(a,[q],{seed:7,boundsFor:bounds});
  const n=p.next();assert.equal(n.question.operands.otherN,undefined);assert.equal(n.question.presentation.answerLabel,undefined);
  assert.ok(n.choices.every(c=>c.diagram.parts===q.operands.otherD&&!c.answer&&!c.reason));
  assert.equal(n.choices.filter(c=>c.diagram.highlight*q.answer.d===c.diagram.parts*q.answer.n).length,1);
  assert.equal(new Set(n.choices.map(c=>c.diagram.highlight)).size,n.choices.length);
 }
});
