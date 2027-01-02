const {test}=require("node:test");
const assert=require("node:assert/strict");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const {selectPolicy,makePool}=require("../../scripts/pizza-curriculum/other-grades-generator.cjs");
const {buildChoices,hints,explanation,same,label}=require("../../scripts/pizza-curriculum/question-presentation.cjs");
const {intermediateReview}=require("../../scripts/pizza-curriculum/educational-quality.cjs");
function pool(g){
 const p=selectPolicy(map,trace,{purpose:"offline-demo",sourceSet:"2026 ATP",grade:g,term:4,selections:map.mappings.filter(m=>m.grade===g).map(m=>({mappingId:m.activity+":"+m.objectiveCode+":"+m.templateKey,mode:m.term===4?"current":"revision"}))});
 return p.selected.flatMap(m=>makePool(p,m.mappingId));
}
const bounds=q=>map.mappings.find(m=>m.activity===q.kind&&m.objectiveCode===q.objectiveCode).params;
test("all 23 Grade 4–5 mapped families retain blocked release status, appropriate scenario and exact distinct options",()=>{
 const seen=new Set(),counts={4:0,5:0},issues={};
 for(const grade of [4,5])for(const q of pool(grade)){
  counts[grade]++;seen.add(q.kind+":"+q.objectiveCode);const r=intermediateReview(q),o=q.operands,p=bounds(q);
  assert.equal(r.releaseAllowed,false);assert.equal(r.physicalToppingEligible,false);assert.equal(r.rendererGateOpen,true);
  for(const issue of r.issues){const key=issue.split(":")[0];issues[key]=(issues[key]||0)+1;}
  const c=buildChoices(q,{seed:counts[grade],bounds:p});assert.equal(c.filter(x=>same(x.answer,q.answer)).length,1,q.id);
  assert.equal(new Set(c.map(x=>x.label.en)).size,c.length,q.id);assert.equal(new Set(c.map(x=>x.label.af)).size,c.length,q.id);
  if(["likeAdd","fractionSubtract"].includes(q.kind)){
   const n=o.a+(o.op==="+"?o.b:-o.b);
   assert.equal(o.d,o.e);assert.equal(label(q,q.answer,false),n+"/"+o.d);
   assert.ok(c.every(x=>p.denominators.includes(Number(x.label.en.split("/")[1]))),q.id);
   assert.match(hints(q)[1].af,/Hou die noemer dieselfde/);assert.match(explanation(q).af,/Die noemer bly dieselfde/);
  }
  if(q.kind==="mixed"){assert.equal(o.d,o.e);const ex=explanation(q);assert.ok(ex.en.includes(" = "+label(q,q.answer,false)));assert.match(hints(q)[0].af,/heel pizzas/);}
  if(q.kind==="equivalent"){assert.equal(r.stage,"order-card-calculation");assert.match(q.prompt.af,/Bestelkaart|bestelkaart/);assert.match(explanation(q).af,/dieselfde getal/);}
  if(q.kind==="share"&&q.answer.kind==="fraction"){assert.equal(r.stage,"order-planning");assert.match(hints(q)[0].af,/elke pizza gelykop/);assert.equal(q.answer.n*o.people,q.answer.d*o.total);}
  if(q.kind==="slicePrice"){assert.match(q.prompt.af,/Elke skyf kos ewe veel/);assert.ok(explanation(q).af.includes("R"+q.answer.value));}
  if(q.kind==="compare"){assert.match(q.prompt.af,/Ben se bestelling/);assert.equal(q.answer.value,o.n*o.e===o.h*o.d?"=":o.n*o.e<o.h*o.d?"<":">");}
 }
 assert.equal(seen.size,23);assert.deepEqual(counts,{4:1333,5:2965});
 assert.equal(issues["IP-01"],25);
 assert.ok(issues["IP-02"]>0&&issues["IP-03"]>0);
 console.log("Intermediate review dispositions:",JSON.stringify({counts,issues}));
});
test("same-denominator mixed subtraction explicitly teaches borrowing, without invalid equation",()=>{
 const q=pool(5).find(q=>q.kind==="mixed"&&q.operands.op==="−"&&q.operands.a%q.operands.d<q.operands.b%q.operands.e);
 assert.ok(q);const o=q.operands,d=o.d,a=o.a,b=o.b;
 assert.equal(q.answer.n*d,q.answer.d*(a-b));
 const ex=explanation(q);
 assert.match(ex.af,/Ruil een hele pizza/);
 assert.ok(ex.en.includes(Math.floor(a/d)+" "+a%d+"/"+d+" = "+(Math.floor(a/d)-1)+" + "+(a%d+d)+"/"+d+";"));
});
