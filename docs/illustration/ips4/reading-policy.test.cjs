const assert = require("node:assert/strict");
const { test } = require("node:test");
const { POLICY, makeRegistry, authorizeDisplay, classifyReadingEvidence } = require("./reading-policy.cjs");
const { loadEquivalence } = require("./exposure-equivalence.cjs");
const manifest = require("./pilot-upload-manifest.json");
const eq=loadEquivalence();
const actual=makeRegistry(manifest,eq);
const enabled=makeRegistry({...manifest,entries:manifest.entries.map(e=>({...e,runtimeApproved:true}))},eq);
const party=manifest.entries.find(e=>e.title==="The party");
const row=actual.byPassage.get(party.passageId);
const alias=[...actual.byPassage.values()].find(r=>r.id!==row.id&&r.family===row.family);
const ctx={featureEnabled:true,policy:POLICY,mode:"supported-reading",ownedSession:true,currentQuestion:true,
  noHints:false,helpActive:false,learnerId:"child-a",sessionId:"session-a",passageId:row.id,
  questionId:row.questionIds[0],textSha256:row.textSha256,exactContentSha256:row.exactContentSha256,
  questionSetSha256:row.questionSetSha256,assetSha256:party.sha256};
const persist=async e=>({...e,committed:true});
test("ten pilot assets, 11 passage identities, 61 distinct question IDs",()=>{
  assert.equal(actual.assets.size,10);assert.equal(actual.byPassage.size,11);
  assert.equal(actual.byQuestion.size,61);assert.equal(actual.assets.has(alias.id),false);
});
test("real manifest cannot authorize display",async()=>{
  let called=false;
  assert.equal((await authorizeDisplay(actual,ctx,async e=>{called=true;return persist(e)})).allowed,false);
  assert.equal(called,false);
});
test("valid simulated runtime authorization commits before display",async()=>{
  let committed=false;
  const result=await authorizeDisplay(enabled,ctx,async e=>{await Promise.resolve();committed=true;return persist(e)});
  assert.equal(result.allowed,true);assert.equal(committed,true);assert.equal(result.exposure.family,row.family);
});
for(const [field,value] of Object.entries({featureEnabled:false,policy:"stale",mode:"independent-reading",
  ownedSession:false,currentQuestion:false,noHints:true,helpActive:true,learnerId:"",sessionId:"",
  passageId:"wrong",questionId:"wrong",textSha256:"wrong",exactContentSha256:"wrong",
  questionSetSha256:"wrong",assetSha256:"wrong"})){
  test("deny changed "+field,async()=>assert.equal((await authorizeDisplay(enabled,{...ctx,[field]:value},persist)).allowed,false));
}
test("missing, failed or mismatched persistence never authorizes",async()=>{
  for(const p of [undefined,async()=>{throw Error("db")},async()=>null,async e=>({...e,committed:false}),
    async e=>({...e,committed:true,learnerId:"child-b"}),async e=>({...e,committed:true,assetSha256:"wrong"})])
    assert.equal((await authorizeDisplay(enabled,ctx,p)).allowed,false);
});
const answer=(r=row,extra={})=>({serverResolved:true,learnerId:"child-a",mode:"independent-reading",
  answeredAt:200,passageId:r.id,questionId:r.questionIds[0],textSha256:r.textSha256,
  exactContentSha256:r.exactContentSha256,questionSetSha256:r.questionSetSha256,...extra});
const history=(rows=[],extra={})=>({complete:true,learnerId:"child-a",rows,...extra});
const exposure={learnerId:"child-a",family:row.family,firstExposedAt:100};
test("supported answer never eligible even if picture fails to render",()=>{
  assert.equal(classifyReadingEvidence(actual,answer(row,{mode:"supported-reading"}),history()).eligible,false);
});
test("same passage and equivalent language remain supported indefinitely",()=>{
  for(const r of [row,alias]) assert.equal(classifyReadingEvidence(actual,answer(r,{answeredAt:9999999999}),history([exposure])).eligible,false);
});
test("past independent evidence is not retroactively invalidated",()=>{
  assert.equal(classifyReadingEvidence(actual,answer(row,{answeredAt:99}),history([exposure])).eligible,true);
});
test("same timestamp is conservative",()=>{
  assert.equal(classifyReadingEvidence(actual,answer(row,{answeredAt:100}),history([exposure])).eligible,false);
});
test("fresh known unrelated passage remains eligible subject to existing rules",()=>{
  const other=[...actual.byPassage.values()].find(r=>r.family!==row.family);
  assert.equal(classifyReadingEvidence(actual,answer(other),history([exposure])).eligible,true);
});
test("missing history, wrong child, unknown passage and stale fingerprints fail closed",()=>{
  for(const h of [null,history([],{complete:false}),history([],{learnerId:"child-b"}),history([{...exposure,learnerId:"child-b"}])])
    assert.equal(classifyReadingEvidence(actual,answer(),h).eligible,false);
  for(const extra of [{serverResolved:false},{questionId:"unknown"},{questionSetSha256:"stale"},{mode:"unknown"}])
    assert.equal(classifyReadingEvidence(actual,answer(row,extra),history()).eligible,false);
});
test("siblings have separate histories",()=>{
  assert.equal(classifyReadingEvidence(actual,answer(row,{learnerId:"child-b"}),history([],{learnerId:"child-b"})).eligible,true);
});
