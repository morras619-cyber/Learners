import {describe,it,expect} from "vitest";
import {generateKeyPairSync,sign} from "node:crypto";
import {deskReview,pairInventory,readStoredOfflineRegistry,evaluateOfflineRegistry,signingBytes,registryVersion,type Payload,type Trust} from "../../../scripts/review/ei3-evidence-registry";
import {draftBank,draftMetadata} from "../../../scripts/review/ei3-investigative-draft";
import {buildCognitiveEvidence,type Observation} from "./ei3-cognitive-evidence";
const fixture=generateKeyPairSync("ed25519");
const trust:Trust={version:registryVersion,reviewers:[{reviewerId:"test-only",role:"independent-grade6-maths-educator",languages:["en"],publicKeyPem:fixture.publicKey.export({format:"pem",type:"spki"}).toString(),authorisationRef:"docs/test-fixture.md"}]};
const item=draftBank().find(q=>q.id==="A01-symbolic-en")!;
const evidence={reviewRef:"docs/test-fixture.md",scopeEvidenceRef:"docs/test-caps-fixture.md",reasoning:"Fixture only; no teacher approval.",alternativeStrategies:"Fixture only; routine algorithm.",languageNotes:"Fixture only; language reviewed.",accessibilityNotes:"Fixture only; not real approval."};
const payload={kind:"item",registryVersion,bankVersion:draftMetadata.version,reviewerId:"test-only",language:"en",decision:"approve",itemId:item.id,fingerprint:item.fingerprint,dimensions:["procedural"],evidence} as Payload;
const signed=(p:Payload)=>({payload:p,signature:sign(null,signingBytes(p),fixture.privateKey).toString("base64")});
const run=(records:unknown[],t:unknown=trust)=>evaluateOfflineRegistry(t,{version:registryVersion,records});
describe("EI3.3.3B offline review registry (keys and approvals in tests are ephemeral fixtures only)",()=>{
 it("covers every draft item and all proposed contrasts without educator approval",()=>{
  const rows=deskReview(),pairs=pairInventory();expect(rows).toHaveLength(120);expect(new Set(rows.map(r=>r.fingerprint)).size).toBe(120);
  expect(rows.every(r=>r.educatorStatus==="pending"&&r.caseNote&&r.objective)).toBe(true);
  expect(pairs).toHaveLength(72);expect(pairs.every(p=>p.technicalBlock&&p.educatorStatus==="pending")).toBe(true);
 });
 it("real stored registry is empty and release and teaching are denied",()=>{
  expect(readStoredOfflineRegistry()).toMatchObject({approvedItems:0,approvedPairs:0,trustedReviewers:0,releaseAllowed:false,teachingAllowed:false});
 });
 it("accepts a properly signed allowed fixture, producing exact evidence metadata",()=>{
  const r=run([signed(payload)]);expect(r.approvedItems).toBe(1);
  expect(r.reviews[0]).toMatchObject({fingerprint:item.fingerprint,language:"en",skill:item.skill,dimensions:["procedural"],reasoningFamily:item.reasoningFamily});
  expect(r.teachingAllowed).toBe(false);
 });
 it("refuses a signature with altered evidence or decision",()=>{
  const s=signed(payload);expect(()=>run([{...s,payload:{...s.payload,evidence:{...evidence,reasoning:"Modified explanation invalidates signature."}}}])).toThrow("Invalid review signature");
  expect(()=>run([{...s,payload:{...s.payload,decision:"reject"}}])).toThrow("Invalid review signature");
 });
 it("refuses unknown identity, unauthorised language and untrusted fixture keys",()=>{
  expect(()=>run([signed(payload)],{version:registryVersion,reviewers:[]})).toThrow("Unauthorised");
  const af=draftBank().find(q=>q.id==="A01-symbolic-af")!;
  expect(()=>run([signed({...payload,itemId:af.id,fingerprint:af.fingerprint,language:"af"} as Payload)])).toThrow("Unauthorised");
 });
 it("refuses stale or forged fingerprints even with valid signatures",()=>{
  expect(()=>run([signed({...payload,fingerprint:"0".repeat(64)} as Payload)])).toThrow("drifted");
 });
 it("refuses duplicate and contradictory approvals",()=>{
  expect(()=>run([signed(payload),signed(payload)])).toThrow("Duplicate");
  expect(()=>run([signed(payload),signed({...payload,decision:"reject"} as Payload)])).toThrow("Duplicate");
 });
 it("records rejection without making academic evidence eligible",()=>{
  expect(run([signed({...payload,decision:"reject"} as Payload)])).toMatchObject({approvedItems:0,decisions:[{decision:"reject"}]});
 });
 it("refuses premature transfer or conceptual approval of a symbolic calculation",()=>{
  for(const dim of ["conceptual","transfer"])expect(()=>run([signed({...payload,dimensions:[dim]} as Payload)])).toThrow("Unreviewable dimension");
 });
 it("refuses visual and constructed approval until technical dependencies are resolved",()=>{
  for(const id of ["A01-visual-en","A01-constructed-en"]){
   const q=draftBank().find(q=>q.id===id)!;
   expect(()=>run([signed({...payload,itemId:q.id,fingerprint:q.fingerprint} as Payload)])).toThrow("Item technical blocker");
  }
 });
 it("refuses a signed wording-only contrast whose representations differ",()=>{
  const p=pairInventory().find(q=>q.id==="A01-context-en")!;
  const x:Payload={kind:"pair",registryVersion,bankVersion:draftMetadata.version,reviewerId:"test-only",language:"en",decision:"approve",pairId:p.id,left:p.left,right:p.right,axis:"wording",evidence,comparisonNotes:"Fixture only; not a real matched comparison."};
  expect(()=>run([signed(x)])).toThrow("Pair technical blocker");
 });
 it("rejects duplicate keys under different identities",()=>{
  expect(()=>run([],{...trust,reviewers:[trust.reviewers[0],{...trust.reviewers[0],reviewerId:"second"}]})).toThrow("key reused");
 });
 it("passes only registry-approved items into the existing evidence architecture",()=>{
  const scope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:["FR6-ADDSUB"]} as const;
  const row:Observation={id:"obs1",fingerprint:item.fingerprint,language:"en",skill:"FR6-ADDSUB",form:item.form,format:"choice",representation:"symbolic",outcome:"correct",assistance:"none",attempt:1,sensitiveTo:[]};
  expect(buildCognitiveEvidence(scope,[row],readStoredOfflineRegistry().reviews).ledger[0].eligible).toBe(false);
  expect(buildCognitiveEvidence(scope,[row],run([signed(payload)]).reviews).ledger[0].eligible).toBe(true);
 });
});