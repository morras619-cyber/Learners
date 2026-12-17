const {test}=require("node:test");
const assert=require("node:assert/strict");
const {resumeArtKey,progressFraction}=require("../practiceResume.cjs");
const round=code=>({topic:{title:"READING AND VIEWING",subject:{code}}});
test("resume artwork is based on the actual subject code, never topic wording",()=>{
  for(const [code,key] of Object.entries({ENGHL:"english",ENGFAL:"english",AFRHL:"afrikaans",AFRFAL:"afrikaans",MATH:"math",NST:"science",NS:"science",LS:"life",LO:"life",SSG:"geography",SSH:"history",TECH:"technology",EMS:"ems",CADANCE:"creative",CADRAMA:"creative",CAMUSIC:"creative",CAVISUAL:"creative"})) assert.equal(resumeArtKey(round(code)),key);
  assert.equal(resumeArtKey({topic:{title:"LEES EN KYK"}}),null);
  assert.equal(resumeArtKey(round("UNKNOWN")),null);
});
test("progress uses saved index and total, clamped without claiming mastery",()=>{
  for(const [i,t,f] of [[0,10,0],[1,10,.1],[2,10,.2],[10,10,1],[11,10,1],[-1,10,0],[2,0,0],[NaN,10,0],[undefined,10,0]]) assert.equal(progressFraction(i,t),f);
});
