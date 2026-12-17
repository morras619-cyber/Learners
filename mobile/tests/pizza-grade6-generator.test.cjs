const {test}=require("node:test");
const assert=require("node:assert/strict");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const {draftPolicy,buildPool,makeSession,checkAnswer}=require("../../scripts/pizza-curriculum/grade6-generator.cjs");
const request={"purpose":"offline-demo","grade":6,"term":2,"sourceSet":"2026 ATP","eligibleObjectiveCodes":["G6-T2-05-01","G6-T2-05-02","G6-T2-05-03","G6-T2-05-04","G6-T2-05-06","G6-T2-05-07","G6-T2-05-08","G6-T2-06-04"]};
const policy=draftPolicy(map,trace,request);
const kinds=Object.keys(policy.selected);
test("candidate policy rejects other grades/terms/source sets, unknown objectives and implicit selection",()=>{
  for(const change of [{grade:5},{term:1},{sourceSet:"2027 ATP"},{purpose:"live"},{eligibleObjectiveCodes:[]},{eligibleObjectiveCodes:["G7-T1-03-02"]}]){
    assert.throws(()=>draftPolicy(map,trace,{...request,...change}));
  }
  const narrow=draftPolicy(map,trace,{...request,eligibleObjectiveCodes:["G6-T2-05-02"]});
  assert.throws(()=>buildPool(narrow,"percent"));
  assert.equal(narrow.releaseAllowed,false);
  assert.equal(narrow.masteryAllowed,false);
  assert.equal(narrow.rewardAllowed,false);
});
test("every enumerated question has independently checked arithmetic, exact source and bilingual prompt",()=>{
  const ids=new Set();
  for(const kind of kinds)for(const q of buildPool(policy,kind)){
    assert.ok(!ids.has(q.id));ids.add(q.id);
    assert.equal(q.objectiveCode,policy.selected[kind].objectiveCode);
    assert.equal(q.evidence,"DEMO_ONLY");assert.equal(q.releaseAllowed,false);
    assert.ok(q.prompt.en&&q.prompt.af);
    assert.equal(checkAnswer(q,q.answer),true);
    const o=q.operands,A=q.answer,p=policy.selected[kind].params;
    if(["relatedAdd","fractionSubtract","mixed"].includes(kind)){
      assert.equal(A.n*o.a.d*o.b.d,A.d*(o.a.n*o.b.d+(o.op==="+"?1:-1)*o.b.n*o.a.d));
      assert.ok(A.n>0);
      if(kind==="mixed")assert.equal(o.a.d,o.b.d);
      else{
        assert.notEqual(o.a.d,o.b.d);
        assert.ok(o.a.d%o.b.d===0||o.b.d%o.a.d===0);
        assert.ok(A.n<=A.d);
      }
      assert.ok(p.denominators.includes(o.a.d)&&p.denominators.includes(o.b.d));
      assert.ok(p.ops.includes(o.op));
      assert.equal(checkAnswer(q,{kind:"fraction",n:A.n*2,d:A.d*2}),true);
      assert.equal(checkAnswer(q,{kind:"fraction",n:A.n+1,d:A.d}),false);
    }else if(kind==="compare"){
      const delta=o.a.n*o.b.d-o.b.n*o.a.d;
      assert.equal(A.value,delta===0?"=":delta<0?"<":">");
      assert.ok(p.denominators.includes(o.a.d)&&p.denominators.includes(o.b.d));
      assert.ok(o.a.d%o.b.d===0||o.b.d%o.a.d===0||(o.a.n===1&&o.b.n===1));
    }else if(kind==="portion"){
      assert.equal(A.value*o.a.d,o.total*o.a.n);assert.ok(o.total<=p.max&&p.denominators.includes(o.a.d));
    }else if(kind==="equivalent"){
      assert.equal(A.value*o.a.d,o.a.n*o.denominator);assert.ok(o.denominator/o.a.d<=p.maxFactor);
    }else if(kind==="percent"){
      assert.equal(A.value*100,o.percent*o.total);assert.ok(p.percents.includes(o.percent)&&o.total<=p.max);
    }else if(kind==="conversion"){
      assert.equal(A.value*o.a.d,o.a.n*100);assert.ok(p.denominators.includes(o.a.d));
    }else if(kind==="decimal"){
      assert.equal(A.value,o.a+(o.op==="+"?o.b:-o.b));
      assert.ok([o.a,o.b,A.value].every(v=>Number.isSafeInteger(v)&&v>0&&v<=p.maxWhole*100));
      assert.match(q.prompt.af,/R\d+,\d{2}/);assert.match(q.prompt.en,/R\d+\.\d{2}/);
    }else assert.fail("unknown form");
    if(A.kind!=="fraction"&&A.kind!=="comparison")assert.equal(checkAnswer(q,{kind:A.kind,value:A.value+1}),false);
    assert.equal(checkAnswer(q,{kind:"fraction",n:1,d:0}),false);
  }
  assert.equal(ids.size,3717);
});
test("deterministic balanced sessions contain no duplicate question IDs",()=>{
  for(let seed=0;seed<50;seed++){
    const opts={seed,count:36,activities:kinds};
    const a=makeSession(policy,opts),b=makeSession(policy,opts);
    assert.deepEqual(a,b);assert.equal(new Set(a.map(q=>q.id)).size,36);
    for(const k of kinds)assert.equal(a.filter(q=>q.kind===k).length,4);
  }
  assert.notDeepEqual(makeSession(policy,{seed:1,count:18,activities:kinds}),makeSession(policy,{seed:2,count:18,activities:kinds}));
  assert.throws(()=>makeSession(policy,{seed:1,count:3,activities:["percent","percent"]}));
});
test("fraction variety includes thirds, sixths, eighths, tenths and twelfths",()=>{
  const d=new Set(buildPool(policy,"relatedAdd").flatMap(q=>[q.operands.a.d,q.operands.b.d]));
  for(const n of [3,6,8,10,12])assert.ok(d.has(n));
});
