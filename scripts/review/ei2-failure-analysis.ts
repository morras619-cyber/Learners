/**
 * EI2: replay the original immutable EI1 traces. No rule changes or simulated truth
 * passed to the engine. This is a retrospective development audit, not a new blind test.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { createFirstDayDiagnostic, FD_SKILLS, type Skill } from "@/learning/first-day/diagnostic";
import { markDx } from "@/diagnosis/generators";

const EXPECTED="f2a480a919a55f978e126b9afff049e9f0f8d070da8458a541e7afd508132ad8";
const bytes=readFileSync("artifacts/ei1/baseline.json");
const hash=createHash("sha256").update(bytes).digest("hex");
if(hash!==EXPECTED) throw Error("EI1 original trace hash mismatch: "+hash);
type Answer={id:string;skill:Skill;form:string;modeled:boolean;accepted:boolean;raw:string|null;why:string[];usedBelief:string|null;correct:boolean;matched:string|null;notSure:boolean};
type Finding={skill:Skill;truth:string;held:string|null;named:string|null;showed:boolean;support:boolean;need:boolean;observedTrouble:boolean;answered:number;right:number;wrong:number;notSure:number;status:string};
type Run={id:string;cohort:string;group:string;seed:number;mode:"full-budget"|"first-offer";answers:Answer[];bySkill:Finding[];selected:Skill|null;selectedAcademicNeed:boolean;selectedObservedTrouble:boolean};
const original=JSON.parse(bytes.toString("utf8")) as {frozenCommit:string;runs:Run[]};
if(original.frozenCommit!=="5389ea5b072cabf5bac383090358638546899d59"||original.runs.length!==1280)throw Error("Wrong baseline");
type Row=Answer & {typed:boolean;couldShow:string[];prompt:string;answer:string};
const tally=(xs:readonly string[])=>Object.fromEntries([...new Set(xs)].sort().map(k=>[k,xs.filter(x=>x===k).length]));
const uniq=(xs:string[])=>[...new Set(xs)];
function replay(run:Run){
  const engine=createFirstDayDiagnostic({purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:FD_SKILLS,seed:run.seed});
  const rows:Row[]=[];
  for(const a of run.answers){
    const q=engine.nextForServer();
    if(!q||q.id!==a.id||q.form!==a.form||q.skill!==a.skill)throw Error("Replay route diverged "+run.id);
    const marked=a.raw===null?null:markDx(q.content,a.raw);
    if((marked?.ok?marked.correct:false)!==a.correct||(marked?.ok?marked.misconception:null)!==a.matched)throw Error("Replay marking diverged");
    rows.push({...a,typed:q.content.type!=="multiple_choice",couldShow:Object.values(q.content.wrong).filter((v):v is NonNullable<typeof v>=>!!v),prompt:q.content.prompt,answer:q.content.answer});
    if(engine.submit(a.id,a.raw).accepted!==a.accepted)throw Error("Replay acceptance diverged");
  }
  const next=engine.report().next;
  if((next.action==="offer-support"?next.skill:null)!==run.selected)throw Error("Replay selection diverged");
  const naturalEnd=run.mode==="full-budget"&&engine.nextForServer()===null;
  engine.stop();
  const report=engine.report();
  for(const f of run.bySkill){
    const r=report.findings.find(x=>x.skill===f.skill)!;
    if(r.possibleMixUp!==f.named||r.status!==f.status||r.answered!==f.answered||r.right!==f.right||r.wrong!==f.wrong||r.notSure!==f.notSure)throw Error("Replay report diverged");
  }
  return {run,rows,naturalEnd};
}
const all=original.runs.map(replay);
const full=all.filter(x=>x.run.mode==="full-budget");
if(full.length!==640||full.some(x=>!x.naturalEnd))throw Error("Unexpected full-budget termination");
const misses=[];const falseNamed=[];const supportFalsePositive=[];const missedNeeds=[];const selectionMismatch=[];
for(const {run,rows} of full){
  const context={id:run.id,group:run.group,cohort:run.cohort,seed:run.seed};
  for(const f of run.bySkill){
    const rs=rows.filter(r=>r.skill===f.skill&&r.accepted);
    const wrong=rs.filter(r=>!r.correct&&!r.notSure);
    const trouble=rs.filter(r=>!r.correct);
    const codes=uniq(wrong.flatMap(r=>r.matched?[r.matched]:[]));
    const reasons=uniq(trouble.flatMap(r=>r.why));
    const base={...context,skill:f.skill,held:f.held,named:f.named,truth:f.truth,status:f.status,rows:rs};
    if(f.held&&f.held!==f.named){
      const h=f.held;
      const hits=wrong.filter(r=>r.matched===h);
      const opportunities=rs.filter(r=>r.couldShow.includes(h));
      const actualUse=wrong.filter(r=>r.usedBelief===h);
      const sensitiveRight=rs.filter(r=>r.correct&&r.couldShow.includes(h));
      const flags={
        noOpportunity:opportunities.length===0,
        noObservableWrongBelief:actualUse.length===0,
        noMatchedHit:hits.length===0,
        fewerThanTwoForms:uniq(hits.map(r=>r.form)).length<2,
        insufficientHitCount:hits.length<(hits.some(r=>r.typed)?2:3),
        contradictorySensitiveCorrect:sensitiveRight.length>0,
        competingWrongCode:codes.some(c=>c!==h),
        budgetReached:rows.length>=8,
        stoppedForUncertainty:rows.length>=3&&rows.slice(-3).every(r=>r.notSure),
        supportStillSuggested:f.support,
      };
      // Exclusive descriptive order, not a causal experiment. Keep overlapping flags too.
      const primary=flags.noOpportunity?"no-coded-opportunity":flags.noObservableWrongBelief?"belief-not-expressed-as-wrong":
        flags.noMatchedHit?"expressed-but-no-matching-code":flags.fewerThanTwoForms?"fewer-than-two-matched-forms":
        flags.insufficientHitCount?"insufficient-matched-count":flags.contradictorySensitiveCorrect?"sensitive-correct-veto":
        flags.competingWrongCode?"competing-code-veto":"unexplained";
      misses.push({...base,primary,flags,opportunities:opportunities.length,hits:hits.length,actualUse:actualUse.length,
        matchedForms:uniq(hits.map(r=>r.form)),reasons});
    }
    if(f.named&&f.named!==f.held){
      const hits=wrong.filter(r=>r.matched===f.named);
      falseNamed.push({...base,hits:hits.map(r=>({form:r.form,prompt:r.prompt,raw:r.raw,correctAnswer:r.answer,typed:r.typed,why:r.why,usedBelief:r.usedBelief}))});
    }
    if(f.support&&!f.need)supportFalsePositive.push({...base,reasons});
    if(!f.support&&f.need)missedNeeds.push({...base,reasons});
  }
  if(run.selected&&!run.selectedAcademicNeed){
    const trouble=rows.filter(r=>r.skill===run.selected&&!r.correct&&r.accepted);
    selectionMismatch.push({...context,selected:run.selected,otherAcademicNeed:run.bySkill.some(f=>f.need&&f.skill!==run.selected),
      otherObservedAcademicNeed:run.bySkill.some(f=>f.need&&f.skill!==run.selected&&f.observedTrouble),
      otherFlaggedAcademicNeed:run.bySkill.some(f=>f.need&&f.skill!==run.selected&&f.support),
      reasons:uniq(trouble.flatMap(r=>r.why)),rows:trouble});
  }
}
if(misses.length!==139||falseNamed.length!==5||supportFalsePositive.length!==404||missedNeeds.length!==49||selectionMismatch.length!==208)throw Error("Counts do not reconcile with EI1");
if(misses.some(m=>m.primary==="unexplained"))throw Error("Miss without an accounted-for evidence gate");
const primary=tally(misses.map(m=>m.primary));
const flags=Object.fromEntries(Object.keys(misses[0].flags).map(k=>[k,misses.filter(m=>m.flags[k as keyof typeof m.flags]).length]));
const bySkill=Object.fromEntries(FD_SKILLS.map(skill=>{const xs=misses.filter(m=>m.skill===skill);return [skill,{missed:xs.length,primary:tally(xs.map(m=>m.primary)),flaggedForSupport:xs.filter(m=>m.flags.supportStillSuggested).length}]}));
const summary={baselineHash:hash,replayed:all.length,replayedAnswers:all.reduce((n,x)=>n+x.rows.length,0),
  missed:misses.length,primary,flags,bySkill,
  falseNamed:falseNamed.map(m=>({id:m.id,seed:m.seed,group:m.group,skill:m.skill,named:m.named,held:m.held,hits:m.hits})),
  supportWithoutAcademicNeed:{total:supportFalsePositive.length,reasonsOverlapping:tally(supportFalsePositive.flatMap(x=>x.reasons)),byStatus:tally(supportFalsePositive.map(x=>x.status))},
  missedAcademicNeeds:{total:missedNeeds.length,byTruth:tally(missedNeeds.map(x=>x.truth)),byStatus:tally(missedNeeds.map(x=>x.status))},
  teachingSelectionMismatch:{total:selectionMismatch.length,anotherAcademicNeed:selectionMismatch.filter(x=>x.otherAcademicNeed).length,
    anotherObservedAcademicNeed:selectionMismatch.filter(x=>x.otherObservedAcademicNeed).length,anotherFlaggedAcademicNeed:selectionMismatch.filter(x=>x.otherFlaggedAcademicNeed).length,
    reasonsOverlapping:tally(selectionMismatch.flatMap(x=>x.reasons))}};
mkdirSync("artifacts/ei2",{recursive:true});
writeFileSync("artifacts/ei2/failure-analysis.json",JSON.stringify({summary,misses,falseNamed,supportFalsePositive,missedNeeds,selectionMismatch},null,2)+"\n");
writeFileSync("artifacts/ei2/summary.json",JSON.stringify(summary,null,2)+"\n");
console.log("EI2 SUMMARY "+JSON.stringify(summary));
