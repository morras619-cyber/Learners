const {test}=require("node:test");
const assert=require("node:assert/strict");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const {selectPolicy,makePool,verifyAnswer,session}=require("../../scripts/pizza-curriculum/other-grades-generator.cjs");
function independentlyCheck(q){
 const o=q.operands,a=q.answer;switch(q.kind){
 case "count":return a.value===o.n&&q.presentation.count===o.n;
 case "share":return a.kind==="fraction"?a.n*o.people===a.d*o.total:a.value*o.people===o.total;
 case "price":case "change":case "balance":return a.value===o.a+(o.op==="+"?o.b:-o.b);
 case "slicePrice":return a.value*o.q===o.total;
 case "unit":case "nonunit":return a.n*o.d===a.d*o.n&&q.presentation.parts===o.d&&q.presentation.highlight===o.n;
 case "equivalent":return a.kind==="fraction"?a.n*o.d===a.d*o.n&&o.otherN*o.d===o.otherD*o.n:a.value*o.d===o.n*o.target;
 case "portion":return a.value*o.d===o.n*o.total;
 case "compare":return a.value===(o.n*o.e===o.h*o.d?"=":o.n*o.e<o.h*o.d?"<":">");
 case "likeAdd":case "unrelatedAdd":case "fractionSubtract":case "mixed":case "multiplyFraction":return a.n*o.d*o.e===a.d*(o.op==="×"?o.a*o.b:o.a*o.e+(o.op==="+"?1:-1)*o.b*o.d);
 case "discount":return a.value*100===o.total*(100-o.percent);
 case "percent":case "conversion":return a.value*o.d===o.n*100;
 case "decimal":return a.value===o.a+(o.op==="+"?o.b:-o.b);
 default:return false;
 }
}
const id=m=>m.activity+":"+m.objectiveCode+":"+m.templateKey;
const req=(g,t)=>({purpose:"offline-demo",sourceSet:"2026 ATP",grade:g,term:t,selections:map.mappings.filter(m=>m.grade===g&&m.term<=t).map(m=>({mappingId:id(m),mode:m.term===t?"current":"revision"}))});
test("every selected mapping produces exact, bilingual draft candidates",()=>{
 const totals={};let links=0;
 for(const g of [1,2,3,4,5,7]){
  const policy=selectPolicy(map,trace,req(g,4));let n=0;
  for(const m of policy.selected){links++;const pool=makePool(policy,m.mappingId);const ids=new Set();
   for(const q of pool){assert.ok(!ids.has(q.id));ids.add(q.id);assert.ok(independentlyCheck(q),q.id);assert.equal(verifyAnswer(q,q.answer),true);assert.ok(q.prompt.en&&q.prompt.af);assert.equal(q.evidence,"DEMO_ONLY");assert.equal(q.releaseAllowed,false);assert.equal(q.objectiveCode,m.objectiveCode);assert.equal(q.grade,g);n++;
    const o=q.operands,p=m.params;
    if(g<=3){assert.doesNotMatch(q.prompt.en+q.prompt.af,/[×÷]|\d+\/\d+/);if(q.presentation.answerLabel){assert.doesNotMatch(q.presentation.answerLabel.en+q.presentation.answerLabel.af,/\d+\/\d+/);}}
    if(q.kind==="count")assert.ok(o.n>=p.min&&o.n<=p.max);
    if(["price","change","balance"].includes(q.kind))assert.ok(Math.max(o.a,o.b,q.answer.value)<=p.max);
    if(q.kind==="portion")assert.ok(p.denominators.includes(o.d)&&o.total<=p.max);
    if(q.kind==="slicePrice")assert.ok(o.total<=p.max&&o.total<=(p.groupMax||Infinity));
    if(g===4&&q.kind==="likeAdd")assert.ok(q.answer.n<q.answer.d);
    if(["unit","nonunit"].includes(q.kind))assert.ok(p.denominators.includes(o.d)&&o.n<o.d);
    if(["likeAdd","fractionSubtract","mixed","unrelatedAdd","multiplyFraction"].includes(q.kind)){
      assert.ok(p.denominators.includes(o.d)&&p.denominators.includes(o.e));
      if(g===4||g===5)assert.equal(o.d,o.e);
      if(g===7&&q.kind!=="multiplyFraction")assert.ok(o.d%o.e!==0&&o.e%o.d!==0);
    }
    if(q.kind==="decimal"){assert.equal(o.scale,1000);assert.match(q.prompt.en,/\d+\.\d{3} kg/);assert.match(q.prompt.af,/\d+,\d{3} kg/);}
    if(q.kind==="discount")assert.ok(p.percents.includes(o.percent)&&o.total<=p.max&&q.answer.value<o.total);
   }
  }totals[g]=n;
 }
 assert.equal(links,55);assert.deepEqual(totals,{"1":63,"2":467,"3":536,"4":1333,"5":2965,"7":6691});
});
test("all 24 other-grade term profiles select only explicit taught-scope candidates without duplicates",()=>{
 for(const g of [1,2,3,4,5,7])for(let t=1;t<=4;t++){
  const p=selectPolicy(map,trace,req(g,t));for(let seed=0;seed<10;seed++){
   const a=session(p,{seed,count:12});assert.deepEqual(a,session(p,{seed,count:12}));assert.equal(new Set(a.map(q=>q.kind+":"+JSON.stringify(q.operands))).size,12);assert.ok(a.every(q=>q.sourceTerm<=t));
  }
 }
});
test("fail closed for grade mismatch, future term, unapproved source, implicit revision and live request",()=>{
 const r=req(1,1);
 for(const change of [{purpose:"live"},{sourceSet:"2027 ATP"},{grade:6},{selections:[]},{selections:[{mappingId:"unit:G2-T2-09-01:name-fraction",mode:"current"}]},{selections:[{mappingId:"price:G1-T2-07-03:money",mode:"current"}]}])assert.throws(()=>selectPolicy(map,trace,{...r,...change}));
 const later=req(1,2);assert.throws(()=>selectPolicy(map,trace,{...later,selections:[{mappingId:"count:G1-T1-03-01:count-objects",mode:"current"}]}));
 const p=selectPolicy(map,trace,r);assert.throws(()=>makePool(p,"unit:G2-T2-09-01:name-fraction"));
 assert.equal(p.masteryAllowed,false);assert.equal(p.rewardAllowed,false);assert.equal(p.releaseAllowed,false);
});
