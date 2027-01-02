const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const map=require("../../data/curriculum/pizza-shop-objective-map.json");
const trace=require("../../data/curriculum/pizza-shop-source-trace.json");
const diag=require("../../data/diagnostics/grade6_fractions.json");
const root=path.resolve(__dirname,"../..");
const id=m=>m.activity+":"+m.objectiveCode+":"+m.templateKey;
test("PS2B.2 every source reference resolves to the actual transcription objective",()=>{
  assert.equal(trace.releaseAllowed,false);
  assert.deepEqual(trace.rows.map(x=>x.mappingId),map.mappings.map(id));
  for(const x of trace.rows){
    const s=fs.readFileSync(path.join(root,x.transcription),"utf8");
    const t=s.slice(s.indexOf('code: "'+x.topicCode+'"'));
    const objs=t.split("objectives: [")[1].split(/\n {4}\],/)[0];
    const entries=[...objs.matchAll(/\bconcept:\s*("(?:[^"\\]|\\.)*")\s*,\s*text:\s*("(?:[^"\\]|\\.)*")\s*,\s*atpPage:\s*(\d+)/g)];
    const e=entries[Number(x.objectiveCode.slice(-2))-1];
    assert.ok(e,x.objectiveCode);assert.equal(JSON.parse(e[1]),x.objectiveConcept);assert.equal(JSON.parse(e[2]),x.objectiveText);assert.equal(+e[3],x.sourcePage);
    assert.equal(x.releaseAllowed,false);
  }
});
test("existing diagnostic candidates never masquerade as database IDs or prior-grade targets",()=>{
  for(const x of trace.rows.filter(x=>x.diagnosticSkillCode)){
    assert.equal(x.grade,6);
    const s=diag.skills.find(k=>k.code===x.diagnosticSkillCode);
    assert.equal(s.kind,"target");assert.ok(s.objectiveCodes.includes(x.objectiveCode));
    assert.equal(x.diagnosticStatus,"EXISTING_DRAFT_SKILL_CANDIDATE_NOT_DB_VERIFIED");
  }
  assert.equal(new Set(trace.rows.map(x=>x.diagnosticSkillCode).filter(Boolean)).size,6);
  assert.ok(trace.rows.filter(x=>x.official2027).every(x=>!x.releaseAllowed));
});
