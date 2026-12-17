const {test}=require("node:test");
const assert=require("node:assert/strict");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const {draftPolicy,buildPool}=require("../../scripts/pizza-curriculum/grade6-generator.cjs");
const {buildChoices,hints,explanation,same,label}=require("../../scripts/pizza-curriculum/question-presentation.cjs");
const {grade6Review}=require("../../scripts/pizza-curriculum/educational-quality.cjs");
const policy=draftPolicy(map,trace,{purpose:"offline-demo",sourceSet:"2026 ATP",grade:6,term:2,eligibleObjectiveCodes:["G6-T2-05-01","G6-T2-05-02","G6-T2-05-03","G6-T2-05-04","G6-T2-05-06","G6-T2-05-07","G6-T2-05-08","G6-T2-06-04"]});
const pool=Object.keys(policy.selected).flatMap(k=>buildPool(policy,k));
test("Grade 6 generated candidates: exact choices, contextual teaching and source flags",()=>{
 const issues={},kinds=new Set();let hundredths=0,i=0;
 for(const q of pool){
  kinds.add(q.kind);const o=q.operands,p=policy.selected[q.kind].params,r=grade6Review(q),c=buildChoices(q,{seed:i++,bounds:p}),ex=explanation(q);
  assert.equal(r.releaseAllowed,false);assert.equal(r.physicalToppingEligible,false);assert.equal(r.rendererGateOpen,true);assert.equal(c.filter(x=>same(x.answer,q.answer)).length,1,q.id);assert.equal(new Set(c.map(x=>x.label.en)).size,c.length,q.id);
  for(const issue of r.issues){const key=issue.split(":")[0];issues[key]=(issues[key]||0)+1;}
  if(q.kind==="compare"){assert.equal(r.stage,"order-card-calculation");if(o.a.d===100||o.b.d===100){hundredths++;assert.equal(r.issues.length,0);}}
  if(["relatedAdd","fractionSubtract"].includes(q.kind)){
   const den=Math.max(o.a.d,o.b.d);const n=o.a.n*den/o.a.d+(o.op==="+"?1:-1)*o.b.n*den/o.b.d;
   assert.equal(label(q,q.answer,false),n+"/"+den);assert.ok(c.every(x=>p.denominators.includes(Number(x.label.en.split("/")[1]))),q.id);
   assert.match(hints(q)[0].af,/veelvoud/);assert.match(ex.af,/groter noemer/);assert.ok(ex.en.includes(n+"/"+den));
  }
  if(q.kind==="mixed"){const a=o.mixedA,b=o.mixedB;assert.equal(a.d,b.d);assert.ok(ex.af.includes(a.whole+" "+a.n+"/"+a.d+" "+o.op+" "+b.whole+" "+b.n+"/"+b.d));assert.match(hints(q)[0].af,/heel pizzas/);assert.ok(ex.en.includes(" = "+label(q,q.answer,false)));}
  if(q.kind==="percent"){assert.match(q.prompt.af,/oorspronklike prys afgetrek/);assert.equal(q.answer.value*100,o.percent*o.total);assert.match(ex.af,/nie die prys ná afslag nie/);}
  if(q.kind==="conversion"){assert.equal(r.stage,"order-card-calculation");assert.ok(ex.en.includes(" = "+q.answer.value+"%"));assert.equal(q.answer.value*o.a.d,100*o.a.n);}
  if(q.kind==="decimal"){assert.match(hints(q)[0].af,/desimale kommas/);assert.match(ex.af,/R\d+,\d{2}/);assert.match(ex.en,/R\d+\.\d{2}/);assert.equal(q.answer.value,o.a+(o.op==="+"?o.b:-o.b));}
  if(q.kind==="equivalent"){assert.equal(r.stage,"order-card-calculation");assert.equal(r.issues.length,o.denominator===100?1:0);assert.equal(q.answer.value*o.a.d,o.a.n*o.denominator);}
 }
 assert.equal(pool.length,3717);assert.equal(kinds.size,9);assert.deepEqual(issues,{"G6-01":4});assert.ok(hundredths>0);
 console.log("Grade 6 dispositions",JSON.stringify({total:pool.length,issues,hundredths}));
});
test("mapping coverage is explicitly incomplete, not full Grade 6 curriculum",()=>{
 const links=map.mappings.filter(m=>m.grade===6);
 const implemented=new Set(pool.map(q=>q.kind+":"+q.objectiveCode));
 const missing=links.filter(m=>!implemented.has(m.activity+":"+m.objectiveCode)).map(m=>m.activity+":"+m.objectiveCode);
 assert.deepEqual(missing.sort(),["balance:G6-T1-02-05","change:G6-T1-02-05","conversion:G6-T2-06-08","price:G6-T1-02-05","share:G6-T2-05-05","slicePrice:G6-T1-03-09"].sort());
});
