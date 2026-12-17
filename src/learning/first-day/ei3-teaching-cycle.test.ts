import {describe,it,expect} from "vitest";
import {interventionBank,rehearseTeachingCycle,tracks} from "../../../scripts/review/ei3-teaching-cycle";
import {parseDraftFraction} from "../../../scripts/review/ei3-investigative-marking";
import type {AcademicDimension,Observation,Review,EvidenceScope} from "./ei3-cognitive-evidence";
const scope:EvidenceScope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:["FR6-ADDSUB"]};
function group(d:AcademicDimension,outcome:Observation["outcome"]){
 return [1,2].map(i=>{
  const id=d+"-"+i,row:Observation={id,fingerprint:"fixture-"+id,skill:"FR6-ADDSUB",language:"en",form:"fixture",format:"constructed",representation:"symbolic",outcome,attempt:1,assistance:"none",sensitiveTo:[]};
  const review:Review={skill:row.skill,language:row.language,form:row.form,fingerprint:row.fingerprint,format:row.format,representation:row.representation,dimensions:[d],reasoningFamily:"fixture-family-"+id,reviewRef:"fixture-only:"+id};
  return {row,review};
 });
}
const x=[...group("conceptual","correct"),...group("procedural","incorrect")];
const fixture={scope,rows:x.map(y=>y.row),reviews:x.map(y=>y.review)};
const bank=interventionBank().find(b=>b.track==="practise-procedure"&&b.language==="en")!;
const ev=(i:number,day:number,raw?:string,assistance:Observation["assistance"]="none")=>({kind:"response" as const,id:"e"+i,day,itemId:bank.items[i].id,fingerprint:bank.items[i].fingerprint,response:{kind:"answer" as const,raw:raw??bank.items[i].answer},attempt:1,assistance});
const done={kind:"lesson-complete" as const,id:"lesson",day:0};
const first=[ev(0,0,"0"),ev(1,0,"0"),ev(2,0,undefined,"hint"),ev(3,0,undefined,"worked-example"),done];
const prefix=[...first,ev(4,0),ev(5,0)];
describe("EI3.3.4B offline controlled intervention rehearsal",()=>{
 it("has three bilingual intervention tracks with 10 unique items each",()=>{
  const banks=interventionBank(),items=banks.flatMap(b=>b.items);
  expect(banks).toHaveLength(6);expect(items).toHaveLength(60);
  expect(new Set(items.map(i=>i.fingerprint)).size).toBe(60);
  for(const b of banks){expect(new Set(b.items.map(i=>i.operands.join(i.operation))).size).toBe(10);expect(b.lesson.reviewStatus).toBe("unapproved-draft");}
 });
 it("verifies arithmetic keys and the exact converted operands with integer cross-products",()=>{
  for(const b of interventionBank())for(const i of b.items){
   const [a,c]=i.operands.map(s=>parseDraftFraction(s)!);
   if(b.track==="teach-concept"){
    const [l,r]=i.answerValue.split(i.operation).map(s=>parseDraftFraction(s.trim())!);
    expect(l.n*a.d).toBe(a.n*l.d);expect(r.n*c.d).toBe(c.n*r.d);expect(l.d).toBe(r.d);
    expect(new Set(i.choices.map(x=>x.label)).size).toBe(3);
    let valid=0;for(const ch of i.choices){const [u,v]=ch.label.split(i.operation).map(s=>parseDraftFraction(s.trim())!);if(u.n*a.d===a.n*u.d&&v.n*c.d===c.n*v.d&&u.d===v.d)valid++;}
    expect(valid).toBe(1);
   }else{
    const y=parseDraftFraction(i.answer)!;
    expect(y.n*a.d*c.d).toBe((a.n*c.d+(i.operation==="+"?1n:-1n)*c.n*a.d)*y.d);
   }
  }
 });
 it("checks bilingual key parity for each track and case",()=>{
  for(const t of tracks){const [en,af]=interventionBank().filter(b=>b.track===t);expect(en.items.map(i=>i.answer)).toEqual(af.items.map(i=>i.answer));}
 });
 it("requires fixture policy justification before any intervention trace",()=>{
  const f={scope,rows:[],reviews:[]};expect(rehearseTeachingCycle(f,[])).toMatchObject({status:"deferred",releaseAllowed:false,teachingAllowed:false});
 });
 it("separates baseline, guided support, independent checks and delayed checks",()=>{
  const r=rehearseTeachingCycle(fixture,[...prefix,ev(6,7),ev(7,7),ev(8,21),ev(9,21)]);
  expect(r).toMatchObject({status:"trace-complete",descriptiveChange:2,learningProven:false,retentionConfirmed:false,masteryConfirmed:false,releaseAllowed:false,teachingAllowed:false});
  expect(r.records.filter(x=>x.phase==="guided").every(x=>!x.eligible)).toBe(true);
  expect(r.phaseSummary?.map(p=>p.eligible)).toEqual([2,0,2,2,2]);
 });
 it("never counts aided immediate responses as independent or computes complete change",()=>{
  const r=rehearseTeachingCycle(fixture,[...first,ev(4,0,undefined,"hint"),ev(5,0)]);
  expect(r.descriptiveChange).toBeNull();expect(r.phaseSummary?.find(p=>p.phase==="immediate")?.eligible).toBe(1);
 });
 it("rejects post assessment before lesson completion, wrong phase, repeat and stale item",()=>{
  expect(()=>rehearseTeachingCycle(fixture,[ev(4,0)])).toThrow();
  expect(()=>rehearseTeachingCycle(fixture,[ev(0,0),ev(0,0)])).toThrow();
  expect(()=>rehearseTeachingCycle(fixture,[{...ev(0,0),fingerprint:"0"}])).toThrow();
  expect(()=>rehearseTeachingCycle(fixture,[done])).toThrow();
 });
 it("rejects early delayed assessments and compression of missed day7 checks",()=>{
  expect(()=>rehearseTeachingCycle(fixture,[...prefix,ev(6,6)])).toThrow("too early");
  expect(()=>rehearseTeachingCycle(fixture,[...prefix,ev(6,21)])).toThrow("window missed");
  expect(()=>rehearseTeachingCycle(fixture,[...prefix,ev(6,7),ev(7,7),ev(8,20)])).toThrow("too early");
 });
 it("records late day7 and day21 distinctly without changing the schedule",()=>{
  const r=rehearseTeachingCycle(fixture,[...prefix,ev(6,9),ev(7,9),ev(8,24),ev(9,24)]);
  expect(r.records.slice(-4).every(x=>x.timing==="late")).toBe(true);
  expect(r).toMatchObject({lessonDay:0,productionScheduleCreated:false,retentionConfirmed:false});
 });
 it("does not treat invalid and uncertain responses as mathematical difficulty",()=>{
  const r=rehearseTeachingCycle(fixture,[ev(0,0,"1/0"),{...ev(1,0),response:{kind:"not-sure"}}]);
  expect(r.records.map(x=>x.outcome)).toEqual(["invalid","not-sure"]);expect(r.records.every(x=>!x.eligible)).toBe(true);
 });
 it("refuses reuse of a prior diagnostic fingerprint in the new cycle",()=>{
  const r={...fixture,rows:[{...fixture.rows[0],fingerprint:bank.items[0].fingerprint},...fixture.rows.slice(1)],reviews:[{...fixture.reviews[0],fingerprint:bank.items[0].fingerprint},...fixture.reviews.slice(1)]};
  expect(()=>rehearseTeachingCycle(r,[])).toThrow("reused");
 });
});
