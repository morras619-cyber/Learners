import {describe,it,expect} from "vitest";
import {draftBank,draftCases} from "../../../scripts/review/ei3-investigative-draft";
import {markInvestigativeDraft,parseDraftFraction} from "../../../scripts/review/ei3-investigative-marking";
import {renderVisualReview} from "../../../scripts/review/ei3-investigative-visual-review";
import {readStoredOfflineRegistry} from "../../../scripts/review/ei3-evidence-registry";
const rows=draftBank();
const q=(id:string)=>rows.find(x=>x.id===id)!;
const mark=(id:string,raw:string)=>markInvestigativeDraft(id,q(id).fingerprint,{kind:"answer",raw});
describe("EI3.3.3C offline marking and visual structure",()=>{
 it("marks every valid choice key in all 96 choice items without assigning a misconception",()=>{
  const choices=rows.filter(x=>x.format==="choice");expect(choices).toHaveLength(96);
  for(const r of choices)for(const c of r.choices)expect(mark(r.id,c.key)).toEqual({outcome:c.key===r.answer?"correct":"incorrect",reason:null,matchedPattern:null,releaseAllowed:false});
 });
 it("marks all 24 constructed response keys in both languages",()=>{
  const items=rows.filter(r=>r.format==="constructed");expect(items).toHaveLength(24);
  for(const r of items)expect(mark(r.id,r.answerValue).outcome).toBe("correct");
 });
 it("accepts exact equivalent fractions and rejects distinct amounts across all arithmetic items",()=>{
  const items=rows.filter(r=>r.format==="constructed"&&r.skill==="FR6-ADDSUB");
  expect(items).toHaveLength(8);
  for(const r of items){
   const [n,d]=r.answerValue.split("/").map(BigInt);
   for(const k of [1n,2n,3n,7n,19n,1000n])expect(mark(r.id,String(n*k)+"/"+String(d*k)).outcome).toBe("correct");
   expect(mark(r.id,String(n+1n)+"/"+d).outcome).toBe("incorrect");
  }
  expect(mark("A03-constructed-en","3/6").outcome).toBe("correct");
  expect(mark("A03-constructed-af","0 4/8").outcome).toBe("correct");
  expect(mark("A03-constructed-af"," 2 / 4 ").outcome).toBe("correct");
 });
 it("uses exact BigInt arithmetic at bounded input sizes",()=>{
  expect(mark("A03-constructed-en","499999999/999999998").outcome).toBe("correct");
  expect(mark("A03-constructed-en","499999999/999999999").outcome).toBe("incorrect");
  expect(parseDraftFraction("999999999 999999998/999999999")).toEqual({n:999999999n*999999999n+999999998n,d:999999999n});
 });
 it("does not classify malformed, unsupported or zero denominator input as academic error",()=>{
  for(const s of [""," ","1/0","0/0","1.5","0,5","50%","-1/2","+1/2","1//2","1/2/3","1e2","1 2/2","1 3/2","1\t/2","1\n/2","1/2\n","1\u0000/2","9999999999/2","1/2+0","<script>","1".repeat(1000)])expect(mark("A03-constructed-en",s)).toMatchObject({outcome:"invalid",reason:"invalid-fraction",matchedPattern:null});
 });
 it("recognises whole and mixed forms within the declared grammar, not as special mastery evidence",()=>{
  expect(parseDraftFraction("3")).toEqual({n:3n,d:1n});
  expect(parseDraftFraction("1\u00a01/2")).toEqual({n:3n,d:2n});
  expect(mark("A03-constructed-en","0").outcome).toBe("incorrect");
 });
 it("checks comparison symbols exactly, separating malformed inputs",()=>{
  for(const r of rows.filter(r=>r.format==="constructed"&&r.skill!=="FR6-ADDSUB")){
   for(const sign of ["<","=",">"])expect(mark(r.id,sign).outcome).toBe(sign===r.answerValue?"correct":"incorrect");
   for(const raw of ["≤","=>","==","less","kleiner","",">="])expect(mark(r.id,raw).outcome).toBe("invalid");
  }
 });
 it("separates explicit uncertainty, unanswered and empty typed response",()=>{
  const r=q("A03-constructed-en");
  for(const kind of ["not-sure","unanswered"] as const)expect(markInvestigativeDraft(r.id,r.fingerprint,{kind}).outcome).toBe(kind);
  expect(mark(r.id,"").outcome).toBe("invalid");
 });
 it("rejects stale fingerprints, unknown IDs and non-opaque choice answers",()=>{
  const r=q("A01-symbolic-en");
  expect(()=>markInvestigativeDraft(r.id,"0".repeat(64),{kind:"not-sure"})).toThrow();
  expect(()=>markInvestigativeDraft("unknown",r.fingerprint,{kind:"unanswered"})).toThrow();
  expect(mark(r.id,r.answerValue).outcome).toBe("invalid");
 });
 it("emits 24 bilingual visual pages without answer metadata or external resources",()=>{
  const items=rows.filter(r=>r.variant==="visual");expect(items).toHaveLength(24);
  for(const r of items){
   const html=renderVisualReview(r.id,r.fingerprint);
   expect(html).toContain('lang="'+r.language+'"');expect(html.match(/role="img"/g)).toHaveLength(2);
   expect(html.match(/viewBox="0 0 360 48"/g)).toHaveLength(2);
   expect(html).not.toMatch(/fingerprint|answerValue|matchedPatterns|<script|checked=|src=/);
   const c=draftCases.find(c=>c.id===r.caseId)!;
   const [an,ad]=c.a.split("/").map(Number),[bn,bd]=c.b.split("/").map(Number);
   expect(html.match(/data-part=/g)).toHaveLength(ad+bd);
   expect(html.match(/data-shaded="true"/g)).toHaveLength(an+bn);
  }
 });
 it("refuses wrong fingerprint or nonvisual item in renderer and retains actual registry blocks",()=>{
  const r=q("E01-visual-en");expect(()=>renderVisualReview(r.id,"0".repeat(64))).toThrow();
  const s=q("E01-symbolic-en");expect(()=>renderVisualReview(s.id,s.fingerprint)).toThrow();
  expect(readStoredOfflineRegistry()).toMatchObject({approvedItems:0,approvedPairs:0,releaseAllowed:false,teachingAllowed:false});
 });
});
