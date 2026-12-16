const {test}=require("node:test");
const assert=require("node:assert/strict");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const g6=require("../../scripts/pizza-curriculum/grade6-generator.cjs");
const other=require("../../scripts/pizza-curriculum/other-grades-generator.cjs");
const {createAdaptiveSession}=require("../../scripts/pizza-curriculum/adaptive-session.cjs");
const {buildChoices,hints,explanation,createPresentationSession,same,label}=require("../../scripts/pizza-curriculum/question-presentation.cjs");
function pool(g){
 if(g===6){const p=g6.draftPolicy(map,trace,{purpose:"offline-demo",sourceSet:"2026 ATP",grade:6,term:2,eligibleObjectiveCodes:["G6-T2-05-01","G6-T2-05-02","G6-T2-05-03","G6-T2-05-04","G6-T2-05-06","G6-T2-05-07","G6-T2-05-08","G6-T2-06-04"]});return Object.keys(p.selected).flatMap(k=>g6.buildPool(p,k));}
 const p=other.selectPolicy(map,trace,{purpose:"offline-demo",sourceSet:"2026 ATP",grade:g,term:4,selections:map.mappings.filter(m=>m.grade===g).map(m=>({mappingId:m.activity+":"+m.objectiveCode+":"+m.templateKey,mode:m.term===4?"current":"revision"}))});return p.selected.flatMap(m=>other.makePool(p,m.mappingId));
}
function bounds(q){return map.mappings.find(m=>m.activity===q.kind&&m.objectiveCode===q.objectiveCode).params;}
test("all candidate forms: distinct choices, exactly one correct, bilingual hints and solutions",()=>{
 let total=0;
 for(const grade of [1,2,3,4,5,6,7])for(const q of pool(grade)){
   total++;const c=buildChoices(q,{seed:total,bounds:bounds(q)});
   assert.ok(c.length>=2&&c.length<=3,q.id);assert.equal(c.filter(x=>same(x.answer,q.answer)).length,1,q.id);
   for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++)assert.ok(!same(c[i].answer,c[j].answer),q.id);
   assert.equal(new Set(c.map(x=>x.label.en)).size,c.length,q.id);assert.equal(new Set(c.map(x=>x.label.af)).size,c.length,q.id);
   assert.ok(c.every(x=>x.label.en&&x.label.af));assert.equal(hints(q).length,2);assert.ok(hints(q).every(x=>x.en&&x.af));assert.ok(explanation(q).en&&explanation(q).af);
   if(grade<=3){for(const x of c)assert.doesNotMatch(x.label.en+x.label.af,/\d+\/\d+|[×÷]/);assert.doesNotMatch(explanation(q).en+explanation(q).af,/\d+\/\d+|[×÷]/);}
 }
 assert.equal(total,15772);
});
test("choice position varies; assistance and worked solutions never promote",()=>{
 const p=pool(6).filter(q=>q.kind==="relatedAdd"),byId=new Map(p.map(q=>[q.id,q])),positions=new Set();
 for(let seed=0;seed<60;seed++){
   const q=p[seed%p.length],c=buildChoices(q,{seed,bounds:bounds(q)});positions.add(c.find(x=>same(x.answer,q.answer)).id);
   const a=createAdaptiveSession(p,{grade:6,term:2,seed,maxQuestions:8}),s=createPresentationSession(a,p,{seed,boundsFor:bounds});
   let n=s.next();assert.equal(n.question.answer,undefined);assert.ok(n.choices.every(x=>!x.answer&&!x.reason));const h=s.help(n.question.id);assert.equal(h.step,1);assert.equal(s.help(n.question.id).step,2);
   const right=n.choices.find(x=>x.label.en===label(byId.get(n.question.id),byId.get(n.question.id).answer,false));
   const done=s.submit(n.question.id,right.id);assert.equal(done.outcome,"assisted");assert.ok(done.solution.en);assert.equal(s.snapshot().groups[0].tier,1);
   n=s.next();if(n.status==="question"){const shown=s.showSolution(n.question.id);assert.equal(shown.masteryAllowed,false);assert.equal(s.snapshot().groups[0].tier,1);assert.throws(()=>s.submit(n.question.id,"option-1"));}
 }
 assert.equal(positions.size,3);
});
