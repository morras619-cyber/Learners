import {describe,it,expect} from "vitest";
import {draftBank,draftCases,draftMetadata,publicDraftItem} from "../../../scripts/review/ei3-investigative-draft";
const rows=draftBank();
const parse=(s:string)=>{const [n,d=1]=s.split("/").map(Number);return {n,d};};
const equivalent=(a:string,b:string)=>{const x=parse(a),y=parse(b);return x.n*y.d===y.n*x.d;};
const value=(c:typeof draftCases[number])=>{const a=parse(c.a),b=parse(c.b);const n=a.n*b.d+(c.op==="-"?-1:1)*b.n*a.d;return n+"/"+(a.d*b.d);};
const relation=(c:typeof draftCases[number])=>{const a=parse(c.a),b=parse(c.b),delta=a.n*b.d-b.n*a.d;return delta<0?"<":delta>0?">":"=";};
describe("EI3.3.3A draft bank invariants",()=>{
 it("covers exactly 12 situations in 5 forms and 2 languages with unique IDs and fingerprints",()=>{
  expect(draftCases).toHaveLength(12);expect(rows).toHaveLength(120);expect(new Set(rows.map(r=>r.id)).size).toBe(120);expect(new Set(rows.map(r=>r.fingerprint)).size).toBe(120);
  for(const c of draftCases)expect(rows.filter(r=>r.caseId===c.id)).toHaveLength(10);
 });
 it("checks every numeric answer with independent integer cross-products",()=>{
  for(const c of draftCases){if(c.op==="rel")expect(c.answer).toBe(relation(c));else expect(equivalent(c.answer,value(c))).toBe(true);}
  for(const q of rows.filter(q=>q.variant!=="reason")){
   const c=draftCases.find(c=>c.id===q.caseId)!;
   if(c.op==="rel")expect(q.answerValue).toBe(relation(c));else expect(equivalent(q.answerValue,value(c))).toBe(true);
   if(q.format==="choice"){
    expect(q.choices.find(o=>o.key===q.answer)?.label).toBe(q.answerValue);
    const correct=q.choices.filter(o=>c.op==="rel"?o.label===relation(c):equivalent(o.label,value(c)));
    expect(correct).toHaveLength(1);
    if(c.op!=="rel")for(let i=0;i<q.choices.length;i++)for(let j=i+1;j<q.choices.length;j++)expect(equivalent(q.choices[i].label,q.choices[j].label)).toBe(false);
   }else expect(q.choices).toHaveLength(0);
  }
 });
 it("contains both equal and unequal equivalence cases and no invariant answer key",()=>{
  const e=draftCases.filter(c=>c.skill==="FR6-EQUIV");expect(e.filter(c=>c.answer==="=")).toHaveLength(2);expect(e.filter(c=>c.answer!=="=")).toHaveLength(2);
  for(const skill of new Set(rows.map(r=>r.skill)))expect(new Set(rows.filter(r=>r.skill===skill&&r.language==="en"&&r.variant==="symbolic").map(r=>r.answer)).size).toBeGreaterThan(1);
 });
 it("holds operands and answer choice order fixed across intended contrast variants",()=>{
  for(const c of draftCases)for(const l of ["en","af"]){
   const a=rows.find(r=>r.caseId===c.id&&r.language===l&&r.variant==="symbolic")!;
   for(const variant of ["context","visual"]){const b=rows.find(r=>r.caseId===c.id&&r.language===l&&r.variant===variant)!;expect(b.choices).toEqual(a.choices);expect(b.answer).toBe(a.answer);expect(b.reasoningFamily).toBe(a.reasoningFamily);}
  }
 });
 it("checks actual visual numerators and denominators and preserves whole size semantics",()=>{
  const visuals=rows.filter(r=>r.variant==="visual");expect(visuals).toHaveLength(24);
  for(const q of visuals){const c=draftCases.find(c=>c.id===q.caseId)!;expect(q.visual?.kind).toBe("equal-length-fraction-bars");expect(q.visual?.bars.map(({n,d})=>({n,d}))).toEqual([parse(c.a),parse(c.b)]);for(const b of q.visual!.bars)expect(b.n>0&&b.n<b.d).toBe(true);}
  expect(rows.filter(r=>r.variant!=="visual").every(r=>r.visual===null)).toBe(true);
 });
 it("maintains bilingual mathematical answers and option positions",()=>{
  for(const q of rows.filter(r=>r.language==="en")){const af=rows.find(r=>r.caseId===q.caseId&&r.variant===q.variant&&r.language==="af")!;expect(af.answer).toBe(q.answer);expect(af.choices.map(c=>c.key)).toEqual(q.choices.map(c=>c.key));if(q.variant!=="reason")expect(af.answerValue).toBe(q.answerValue);}
 });
 it("does not turn reason selection into a confirmed misconception or review approval",()=>{
  for(const q of rows){expect(q.reviewStatus).toBe("unapproved-draft");expect(q.sensitiveTo).toEqual([]);expect(q.matchedPatterns).toEqual({});}
  expect(draftMetadata).toMatchObject({releaseAllowed:false,approvedItems:0,approvedPairs:0});
 });
 it("does not expose the key or evidence metadata in the public draft projection",()=>{
  for(const q of rows)expect(Object.keys(publicDraftItem(q)).sort()).toEqual(["choices","format","id","language","prompt","visual"]);
 });
 it("groups numeric variations in the same reasoning family",()=>{
  expect(new Set(rows.filter(r=>r.skill==="FR6-EQUIV").map(r=>r.reasoningFamily)).size).toBe(1);
  expect(new Set(rows.map(r=>r.reasoningFamily)).size).toBe(5);
 });
});
