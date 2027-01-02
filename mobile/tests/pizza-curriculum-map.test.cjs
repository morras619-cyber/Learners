const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const registry=require("../../data/curriculum/pizza-shop-objective-map.json");
const id=m=>m.activity+":"+m.objectiveCode+":"+m.templateKey;
test("PS2B source references and parameters resolve exactly",()=>{
  assert.equal(registry.releaseAllowed,false);
  assert.equal(registry.year2027,"BLOCKED_PENDING_CRA");
  const sources=new Map(registry.sources.map(s=>[s.path,JSON.parse(fs.readFileSync(path.join(root,s.path),"utf8"))]));
  assert.equal(sources.size,7);
  const seen=new Set();
  for(const m of registry.mappings){
    assert.ok(!seen.has(id(m)));seen.add(id(m));
    const s=sources.get(m.source);
    const matches=s.questions.filter(q=>q.objectiveCode===m.objectiveCode&&q.templateKey===m.templateKey);
    assert.equal(matches.length,1,id(m));assert.deepEqual(m.params,matches[0].params);assert.equal(m.basis,matches[0].basis);
    assert.equal(m.sourceVersion,s.curriculumVersion);
    assert.ok(m.objectiveCode.startsWith("G"+m.grade+"-T"+m.term+"-"));
    assert.equal(m.topicCode,m.objectiveCode.slice(0,-3));
    assert.equal(m.status,"CANDIDATE_ONLY");assert.equal(m.requiresTaughtTopic,true);
  }
});
test("all 28 profiles are exhaustive, blocked and do not use future terms or other grades",()=>{
  assert.equal(registry.profiles.length,28);
  assert.equal(new Set(registry.profiles.map(p=>p.grade+":"+p.term)).size,28);
  for(const p of registry.profiles){
    assert.equal(p.status,"BLOCKED_RELEASE");
    assert.deepEqual(Object.keys(p.activities).sort(),Object.keys(registry.activities).sort());
    for(const [activity,a] of Object.entries(p.activities)){
      const expected=registry.mappings.filter(m=>m.activity===activity&&m.grade===p.grade&&m.term<=p.term);
      assert.deepEqual(a.currentTerm,expected.filter(m=>m.term===p.term).map(id));
      assert.deepEqual(a.priorTermRevision,expected.filter(m=>m.term<p.term).map(id));
      assert.equal(a.status,registry.activities[activity].implementation==="play-only"?"PLAY_ONLY":expected.length?"CANDIDATE_ONLY":"BLOCKED_NO_SAME_GRADE_MAPPING");
    }
  }
});
test("protect foundation phase and grade 6/7 distinctions",()=>{
  const at=(g,t,a)=>registry.profiles.find(p=>p.grade===g&&p.term===t).activities[a];
  assert.equal(at(1,1,"price").status,"BLOCKED_NO_SAME_GRADE_MAPPING");
  assert.equal(at(2,1,"unit").status,"BLOCKED_NO_SAME_GRADE_MAPPING");
  assert.equal(at(2,4,"nonunit").status,"BLOCKED_NO_SAME_GRADE_MAPPING");
  assert.equal(at(3,2,"nonunit").status,"BLOCKED_NO_SAME_GRADE_MAPPING");
  assert.equal(at(4,2,"likeAdd").status,"BLOCKED_NO_SAME_GRADE_MAPPING");
  assert.equal(at(6,1,"relatedAdd").status,"BLOCKED_NO_SAME_GRADE_MAPPING");
  assert.equal(at(6,4,"unrelatedAdd").status,"BLOCKED_NO_SAME_GRADE_MAPPING");
  assert.equal(at(6,4,"discount").status,"BLOCKED_NO_SAME_GRADE_MAPPING");
  assert.equal(at(7,1,"unrelatedAdd").status,"CANDIDATE_ONLY");
  assert.equal(at(7,1,"discount").status,"CANDIDATE_ONLY");
  assert.equal(at(6,2,"kitchen").status,"PLAY_ONLY");
  assert.equal(at(6,2,"timer").status,"PLAY_ONLY");
});
