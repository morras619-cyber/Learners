const {test}=require("node:test");
const assert=require("node:assert/strict");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const {selectPolicy,makePool}=require("../../scripts/pizza-curriculum/other-grades-generator.cjs");
const {buildChoices,hints,explanation,same,label}=require("../../scripts/pizza-curriculum/question-presentation.cjs");
const {grade7Review}=require("../../scripts/pizza-curriculum/educational-quality.cjs");
const policy=selectPolicy(map,trace,{purpose:"offline-demo",sourceSet:"2026 ATP",grade:7,term:1,selections:map.mappings.filter(m=>m.grade===7).map(m=>({mappingId:m.activity+":"+m.objectiveCode+":"+m.templateKey,mode:"current"}))});
const rows=policy.selected.flatMap(m=>makePool(policy,m.mappingId).map(q=>({q,m})));
const gcd=(a,b)=>b?gcd(b,a%b):a;
test("all Grade 7 candidates, bilingual choices, arithmetic, scope and game context",()=>{
 const issues={},limitations={},families=new Set();let i=0;
 for(const {q,m} of rows){
  families.add(m.mappingId);const o=q.operands,r=grade7Review(q),c=buildChoices(q,{seed:i++,bounds:m.params}),ex=explanation(q),h=hints(q);
  assert.equal(r.releaseAllowed,false);assert.equal(r.physicalToppingEligible,false);assert.equal(r.rendererGateOpen,true);assert.equal(r.learnerTestingGateOpen,true);
  assert.equal(c.filter(x=>same(x.answer,q.answer)).length,1,q.id);assert.equal(new Set(c.map(x=>x.label.en)).size,c.length,q.id);assert.equal(new Set(c.map(x=>x.label.af)).size,c.length,q.id);
  assert.ok([q.prompt,ex,...h].every(x=>x.af&&x.en),q.id);assert.doesNotMatch(ex.en+ex.af,/NaN|undefined|Infinity/);
  for(const x of r.issues)issues[x.split(":")[0]]=(issues[x.split(":")[0]]||0)+1;
  for(const x of r.limitations)limitations[x.split(":")[0]]=(limitations[x.split(":")[0]]||0)+1;
  if(["unrelatedAdd","fractionSubtract","mixed"].includes(q.kind)){
   assert.ok(o.d%o.e!==0&&o.e%o.d!==0);const l=o.d*o.e/gcd(o.d,o.e),n=o.a*l/o.d+(o.op==="+"?1:-1)*o.b*l/o.e;
   assert.equal(q.answer.n*l,q.answer.d*n);assert.match(h[1].af,/kleinste gemene veelvoud/);assert.ok(ex.en.includes(n+"/"+l));
   if(q.kind==="mixed"){assert.ok(ex.en.includes(Math.floor(o.a/o.d)+" "+o.a%o.d+"/"+o.d));assert.ok(ex.en.includes(Math.floor(o.b/o.e)+" "+o.b%o.e+"/"+o.e));}
  }
  if(q.kind==="multiplyFraction"){assert.ok(o.a<o.d&&o.b<o.e);assert.equal(q.answer.n*o.d*o.e,q.answer.d*o.a*o.b);assert.match(q.prompt.af,/oorblywende kaas/);assert.match(ex.af,/vol sak/);}
  if(q.kind==="discount"){const reduction=o.total*o.percent/100;assert.equal(q.answer.value,o.total-reduction);assert.ok(ex.af.includes("R"+reduction+"; R"+o.total+" − R"+reduction+" = R"+q.answer.value));assert.match(q.prompt.af,/prys ná afslag/);}
  if(["percent","conversion"].includes(q.kind)){assert.equal(q.answer.value*o.d,o.n*100);assert.ok(ex.af.includes(" = "+q.answer.value+"%"));assert.equal(r.stage,"order-card-calculation");}
  if(q.kind==="decimal"){assert.equal(o.scale,1000);assert.equal(q.answer.value,o.a+(o.op==="+"?o.b:-o.b));assert.match(ex.af,/\d+,\d{3} kg/);assert.match(ex.en,/\d+\.\d{3} kg/);assert.ok(ex.af.includes(q.answer.value+" g = "+label(q,q.answer,true)));assert.ok(!ex.af.includes("R"));}
  if(q.kind==="equivalent"){assert.equal(r.reviewDisposition,"blocked-source-scope");assert.equal(r.stage,"order-card-calculation");assert.equal(q.answer.value*o.d,o.n*o.target);}
 }
 assert.equal(rows.length,6691);assert.equal(families.size,13);assert.ok(issues["G7-01"]>0);assert.ok(["G7-02","G7-03","G7-04"].every(k=>limitations[k]>0));
 console.log("Grade 7 review dispositions",JSON.stringify({total:rows.length,families:families.size,issues,limitations}));
});
test("Grade 7 review is separate from activation or assessment authority",()=>{
 assert.throws(()=>grade7Review({...rows[0].q,releaseAllowed:true}));
 assert.throws(()=>grade7Review({...rows[0].q,objectiveCode:"G6-T2-05-02"}));
 assert.ok(policy.releaseAllowed===false&&policy.masteryAllowed===false&&policy.rewardAllowed===false);
});
