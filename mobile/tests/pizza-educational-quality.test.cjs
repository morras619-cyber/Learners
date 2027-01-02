const {test}=require("node:test");
const assert=require("node:assert/strict");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const g6=require("../../scripts/pizza-curriculum/grade6-generator.cjs");
const other=require("../../scripts/pizza-curriculum/other-grades-generator.cjs");
const {buildChoices,hints,explanation,same}=require("../../scripts/pizza-curriculum/question-presentation.cjs");
const {classify}=require("../../scripts/pizza-curriculum/educational-quality.cjs");
function pool(g){
 if(g===6){const p=g6.draftPolicy(map,trace,{purpose:"offline-demo",sourceSet:"2026 ATP",grade:6,term:2,eligibleObjectiveCodes:["G6-T2-05-01","G6-T2-05-02","G6-T2-05-03","G6-T2-05-04","G6-T2-05-06","G6-T2-05-07","G6-T2-05-08","G6-T2-06-04"]});return Object.keys(p.selected).flatMap(k=>g6.buildPool(p,k));}
 const p=other.selectPolicy(map,trace,{purpose:"offline-demo",sourceSet:"2026 ATP",grade:g,term:4,selections:map.mappings.filter(m=>m.grade===g).map(m=>({mappingId:m.activity+":"+m.objectiveCode+":"+m.templateKey,mode:m.term===4?"current":"revision"}))});return p.selected.flatMap(m=>other.makePool(p,m.mappingId));
}
function bounds(q){return map.mappings.find(m=>m.activity===q.kind&&m.objectiveCode===q.objectiveCode).params;}

test("all candidates have an explicit game context and no premature physical or live permission",()=>{
 let n=0;
 for(let g=1;g<=7;g++)for(const q of pool(g)){
   const c=classify(q);n++;assert.equal(c.grade,g);assert.ok(c.stage);assert.equal(c.releaseAllowed,false);assert.equal(c.physicalToppingEligible,false);
   if(c.stage==="topping-plan"){assert.ok(Number.isInteger(c.requiredPartition)&&c.requiredPartition>1);assert.match(q.prompt.en,/separate part/);}
   if(g<=3){const all=[q.prompt,...hints(q),explanation(q)];for(const s of all){assert.doesNotMatch(s.en+s.af,/\d+\/\d+|[×÷]/);assert.ok(s.en.length<220&&s.af.length<240,q.id);}}
   if(g===2&&q.kind==="unit"){const choices=buildChoices(q,{seed:n,bounds:bounds(q)});assert.equal(choices.length,q.objectiveCode==="G2-T2-09-01"&&[3,5].includes(q.answer.d)?2:3);assert.ok(choices.every(x=>x.answer.n===1&&bounds(q).denominators.includes(x.answer.d)));}
   if(q.kind==="mixed"){const choices=buildChoices(q,{seed:n,bounds:bounds(q)});assert.ok(choices.every(x=>!/^0 \d+\//.test(x.label.en)));}
   if(q.kind==="compare")assert.match(explanation(q).af,/; Antwoord:/);
 }assert.equal(n,15772);
});
test("correct answer position is not predictable across sequential seeds",()=>{
 const q=pool(6).find(q=>q.kind==="relatedAdd");const counts=[0,0,0];
 for(let seed=0;seed<300;seed++){const options=buildChoices(q,{seed,bounds:bounds(q)});assert.equal(options.length,3);counts[options.findIndex(x=>same(x.answer,q.answer))]++;}
 assert.ok(counts.every(n=>n>=65&&n<=135),JSON.stringify(counts));
});

test("worked mixed-number examples begin with displayed operands, and money and sharing prompts name the task",()=>{
 for(const g of [5,6,7])for(const q of pool(g).filter(q=>q.kind==="mixed")){
  const o=q.operands,a=o.mixedA??{whole:Math.floor(o.a/o.d),n:o.a%o.d,d:o.d},b=o.mixedB??{whole:Math.floor(o.b/o.e),n:o.b%o.e,d:o.e};
  const expression=a.whole+" "+a.n+"/"+a.d+" "+o.op+" "+b.whole+" "+b.n+"/"+b.d;
  const ex=explanation(q);assert.ok(ex.en.includes(expression)&&ex.af.includes(expression),q.id);
 }
 for(const q of pool(1).filter(q=>q.kind==="share")){assert.match(q.prompt.af,/Hoeveel sampioene kom op een pizza/);assert.match(explanation(q).af,/Elke pizza kry/);}
 for(const q of pool(4).filter(q=>q.kind==="share"&&q.operands.total===1&&q.answer.kind==="fraction")){assert.match(q.prompt.en,/Share 1 pizza equally/);assert.match(q.prompt.af,/Verdeel 1 pizza gelykop/);}
});
