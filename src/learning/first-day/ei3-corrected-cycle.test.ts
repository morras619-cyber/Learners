import {describe,it,expect} from "vitest";
import {replayCorrectedCycle,type Event,type Fixture} from "../../../scripts/review/ei3-corrected-cycle";
import {interventionBank} from "../../../scripts/review/ei3-teaching-cycle";
import type {Observation,Review} from "./ei3-cognitive-evidence";
const rows:Observation[]=(["conceptual","procedural"] as const).flatMap(d=>[1,2].map(i=>({id:d+i,fingerprint:"fixture-"+d+i,language:"en",skill:"FR6-ADDSUB",form:"fixture",format:"constructed",representation:"symbolic",outcome:d==="conceptual"?"correct":"incorrect",attempt:1,assistance:"none",sensitiveTo:[]})));
const reviews:Review[]=rows.map((r,i)=>({fingerprint:r.fingerprint,skill:r.skill,language:r.language,form:r.form,format:r.format,representation:r.representation,reasoningFamily:"fixture-"+i,dimensions:[i<2?"conceptual":"procedural"],reviewRef:"fixture-only:"+i}));
const f:Fixture={scope:{purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:["FR6-ADDSUB"]},rows,reviews};
const b=interventionBank().find(x=>x.track==="practise-procedure"&&x.language==="en")!;
const ev=(i:number,day:number,raw=b.items[i].answer,assistance:Observation["assistance"]="none"):Event=>({kind:"response",id:"e"+i,day,itemId:b.items[i].id,fingerprint:b.items[i].fingerprint,response:{kind:"answer",raw},assistance,attempt:1});
const base=[ev(0,0,"0"),ev(1,2,"0")];
const start:Event={kind:"lesson-start",id:"start",day:3};
const finish:Event={kind:"lesson-complete",id:"finish",day:5};
const guided=[...base,start,ev(2,3,undefined,"hint"),ev(3,5,undefined,"worked-example"),finish];
const post=[...guided,ev(4,5),ev(5,5)];
describe("EI3.3.4D corrected offline cycle",()=>{
 it("reconsiders a perfect baseline and blocks teaching",()=>{
  const r=replayCorrectedCycle(f,[ev(0,0),ev(1,0)]);expect(r).toMatchObject({stage:"deferred",reason:"baseline-success-reconsider",lessonStartedDay:null});
  expect(()=>replayCorrectedCycle(f,[ev(0,0),ev(1,0),start])).toThrow("terminal");
 });
 it("defers mixed, invalid and aided baselines",()=>{
  for(const a of [[ev(0,0),ev(1,0,"0")],[ev(0,0,"1/0"),ev(1,0,"0")],[ev(0,0,"0","hint"),ev(1,0,"0")]])expect(replayCorrectedCycle(f,a).stage).toBe("deferred");
 });
 it("resumes baseline and guided practice across days",()=>{
  expect(replayCorrectedCycle(f,[base[0]]).stage).toBe("baseline");
  expect(replayCorrectedCycle(f,base).stage).toBe("await-lesson-start");
  expect(replayCorrectedCycle(f,[...base,start,ev(2,3)]).stage).toBe("guided");
  expect(replayCorrectedCycle(f,guided)).toMatchObject({stage:"immediate",lessonStartedDay:3,lessonCompletedDay:5,day7Due:12,day21Due:26});
 });
 it("requires explicit lesson exposure start and completion",()=>{
  expect(()=>replayCorrectedCycle(f,[...base,ev(2,3)])).toThrow();
  expect(()=>replayCorrectedCycle(f,[...base,start,finish])).toThrow();
  expect(()=>replayCorrectedCycle(f,[...base,start,ev(4,5)])).toThrow();
 });
 it("allows day21 after a missed day7 without fabricating a score",()=>{
  const r=replayCorrectedCycle(f,[...post,{kind:"missed-check",id:"skip7",phase:"day7",day:26},ev(8,26),ev(9,26)]);
  expect(r.stage).toBe("complete");expect(r.phaseSummary.find(p=>p.phase==="day7")).toMatchObject({missed:true,observed:0,eligible:0,completeIndependent:false});
  expect(r.phaseSummary.find(p=>p.phase==="day21")?.completeIndependent).toBe(true);expect(r.retentionConfirmed).toBe(false);
 });
 it("records partial missed checks without imputing data",()=>{
  const r=replayCorrectedCycle(f,[...post,ev(6,12),{kind:"missed-check",id:"skip7",phase:"day7",day:26},ev(8,26)]);
  expect(r.missed).toEqual([{phase:"day7",day:26,observed:1}]);expect(r.phaseSummary[3]).toMatchObject({eligible:1,completeIndependent:false});
 });
 it("permits missed immediate assessment and keeps later due dates fixed",()=>{
  const r=replayCorrectedCycle(f,[...guided,{kind:"missed-check",id:"skip",phase:"immediate",day:6},ev(6,12),ev(7,12),ev(8,26),ev(9,26)]);
  expect(r).toMatchObject({stage:"complete",descriptiveChange:null,day7Due:12,day21Due:26});expect(r.phaseSummary[2].missed).toBe(true);
 });
 it("does not compress checks or allow an early miss",()=>{
  expect(()=>replayCorrectedCycle(f,[...post,ev(6,11)])).toThrow("too early");
  expect(()=>replayCorrectedCycle(f,[...post,{kind:"missed-check",id:"skip7",phase:"day7",day:25}])).toThrow("still open");
  expect(()=>replayCorrectedCycle(f,[...post,ev(6,26)])).toThrow("missed");
 });
 it("records late checks but never resets retention dates",()=>{
  const r=replayCorrectedCycle(f,[...post,ev(6,14),ev(7,15),ev(8,30),ev(9,30)]);
  expect(r).toMatchObject({stage:"complete",day7Due:12,day21Due:26,retentionConfirmed:false,releaseAllowed:false});
  expect(r.records.slice(-4).every(x=>x.timing==="late")).toBe(true);
 });
 it("excludes all guided and subsequent same-phase aided assessment evidence",()=>{
  const r=replayCorrectedCycle(f,[...guided,ev(4,5,undefined,"hint"),ev(5,5)]);
  expect(r.phaseSummary[1].eligible).toBe(0);expect(r.phaseSummary[2].eligible).toBe(0);expect(r.descriptiveChange).toBeNull();
 });
 it("withdrawal ends without claiming completion or failure",()=>{
  const r=replayCorrectedCycle(f,[base[0],{kind:"withdraw",id:"stop",day:1}]);
  expect(r).toMatchObject({stage:"withdrawn",learningProven:false,masteryConfirmed:false,teachingAllowed:false});
 });
 it("rejects replayed responses and nonmonotonic dates",()=>{
  expect(()=>replayCorrectedCycle(f,[base[0],base[0]])).toThrow();
  expect(()=>replayCorrectedCycle(f,[ev(0,2,"0"),ev(1,1,"0")])).toThrow();
 });
 it("has no live release, progress, or scheduling authority even after a complete trace",()=>{
  const r=replayCorrectedCycle(f,[...post,ev(6,12),ev(7,12),ev(8,26),ev(9,26)]);
  expect(r).toMatchObject({stage:"complete",descriptiveChange:2,learningProven:false,masteryConfirmed:false,retentionConfirmed:false,productionScheduleCreated:false,teachingAllowed:false,releaseAllowed:false});
 });
});
