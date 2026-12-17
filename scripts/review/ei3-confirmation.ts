/**
 * EI1 frozen first-day diagnostic baseline. Evaluator sees truth; system sees answers only;
 * simulated learner sees public question text/choices, never answer key or wrong predictions.
 * English only: existing independent learner reads English, not Afrikaans.
 * Previously seen hidden set is DEVELOPMENT evidence, not fresh independent validation.
 */
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import rawHidden from "../../data/simulation/hidden/set-1.json";
import diagnostics from "../../data/diagnostics/grade6_fractions.json";
import { hiddenSetSchema, toMember } from "@/simulation/hidden/schema";
import { DxLearner, dxTraitsSchema, type DxTraits } from "@/simulation/dx/learner/dx-learner";
import { DIMENSIONS, BELIEF_SKILL, profileSchema, skillTruth, type Profile } from "@/simulation/learner/profile";
import { readTask, type QuestionView } from "@/simulation/learner/reader";
import { createAblationDiagnostic, FD_SKILLS, type Skill } from "@/learning/first-day/ei3-ablation";
import { createInvestigationDiagnostic } from "@/learning/first-day/ei3-investigation";
import { createRefinedDiagnostic } from "@/learning/first-day/ei3-refinement";
import { createConfirmationDiagnostic } from "@/learning/first-day/ei3-confirmation";
import { markDx } from "@/diagnosis/generators";
const FROZEN = "5389ea5b072cabf5bac383090358638546899d59";
const seeds = [17411, 28627, 39839, 51203, 64709, 75307, 86423, 97547];
const hidden=hiddenSetSchema.parse(rawHidden);
type Member={profile:Profile;traits:DxTraits;group:string;cohort:string};
const members:Member[]=hidden.learners.map(l=>({...toMember(l),group:l.group,cohort:"seen-independent-set-1"}));
const high=Object.fromEntries(DIMENSIONS.map(d=>[d,"high"]));
function add(id:string,group:string,overrides:Record<string,unknown>={},dims:Record<string,string>={},traits:Record<string,unknown>={}){
  members.push({profile:profileSchema.parse({id:"EI1-"+id,grade:6,dims:{...high,...dims},...overrides}),
    traits:dxTraitsSchema.parse(traits),group,cohort:"new-development-controls"});
}
add("01","understands");
add("02","understands-careless",{careless:true});
add("03","understands-alt-forms",{altForms:true});
add("04","addition-belief",{beliefs:["ADDS_TOPS_AND_BOTTOMS"]});
add("05","equivalence-belief",{beliefs:["EQUIV_ADDS_SAME_NUMBER"]});
add("06","comparison-belief",{beliefs:["WHOLE_NUMBER_THINKING"]});
add("07","multiple-beliefs",{beliefs:["ADDS_TOPS_AND_BOTTOMS","EQUIV_ADDS_SAME_NUMBER","WHOLE_NUMBER_THINKING"]});
add("08","prerequisite-gap",{notTaught:["FR6-EQUIV"]});
add("09","addition-gap",{notTaught:["FR6-ADDSUB"]});
add("10","comparison-gap",{notTaught:["FR6-COMPARE"]});
add("11","broad-gap",{notTaught:FD_SKILLS});
add("12","procedure-only",{}, {conceptual:"low"});
add("13","memoriser",{memoriser:true});
add("14","reading",{}, {reading:"low",vocabulary:"low"},{wordingTrouble:true});
add("15","notation",{}, {abstract:"low",writtenExpression:"low"});
add("16","uncertainty",{}, {independence:"low"});
add("17","transfer",{}, {transfer:"low"});
add("18","help-dependent",{}, {},{needsHelp:true});
add("19","random-guesser",{guesser:true,notTaught:FD_SKILLS});
add("20","plausible-guesser",{guesser:true,notTaught:FD_SKILLS},{},{tapGuess:"plausible",typedGuess:"copy"});
add("21","repeat-guesser",{guesser:true,notTaught:FD_SKILLS},{},{tapGuess:"repeat",typedGuess:"sum"});
add("22","belief-with-slips",{beliefs:["ADDS_TOPS_AND_BOTTOMS"],careless:true});
add("23","belief-with-reading",{beliefs:["EQUIV_ADDS_SAME_NUMBER"]},{reading:"low"},{wordingTrouble:true});
add("24","belief-with-guessing",{beliefs:["WHOLE_NUMBER_THINKING"],guesser:true},{independence:"low"},{tapGuess:"repeat"});
const modes=["original-all","combined-8","combined-12","investigation-8","investigation-12","refinement-evidence-12","refinement-balanced-12","refinement-confirmation-12"] as const;
type Mode=typeof modes[number];
function run(member:Member,seed:number,mode:Mode){
  const profile={...member.profile,id:member.profile.id+":"+seed};
  const learner=new DxLearner(profile,member.traits);
  const budget=mode.endsWith("-12")?12:8;
  const combined=mode!=="original-all";
  const factory=mode==="refinement-confirmation-12"?createConfirmationDiagnostic:mode.startsWith("refinement")?createRefinedDiagnostic:mode.startsWith("investigation")?createInvestigationDiagnostic:createAblationDiagnostic;
  const scope={purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:FD_SKILLS,seed,budget,
    selectionRule:combined?"informative":"original",
    evidenceRule:combined?"strict":"original",
    stoppingRule:combined?"extended":"original", refinement:mode==="refinement-balanced-12"?"balanced":"evidence"} as const;
  const engine=factory(scope);
  const answers=[];
  for(let n=0;n<budget;n++){
    const q=engine.nextForServer();
    if(!q)break;
    const visible=engine.next()!;
    if(visible.id!==q.id)throw Error("public question mismatch");
    const view:QuestionView={prompt:visible.prompt,kind:visible.type==="multiple_choice"?"choice":visible.type==="numeric"?"number":"fraction",
      ...("choices" in visible&&visible.choices?{choices:visible.choices.map(c=>({key:c.key,label:c.label}))}:{})};
    const item=diagnostics.items.find(x=>x.skill===q.skill&&x.generator===q.form);
    if(!item)throw Error("Unknown form");
    const modeled=readTask(view)!==null;
    const response=learner.answer({...view,picture:!!visible.visual},{skill:q.skill,category:item.category as "conceptual"|"procedural"|"application"|"misconception_check",day:0,activity:"checkup",hint:false,attempt:1});
    const marked=response.raw===null?null:markDx(q.content,response.raw);
    // A real learner could correct a format error. The simulator cannot. Log it explicitly,
    // stop this run rather than converting an invalid answer into a wrong/uncertain response.
    const result=engine.submit(q.id,response.raw);
    answers.push({id:q.id,skill:q.skill,form:q.form,modeled,accepted:result.accepted,raw:response.raw,why:response.why,usedBelief:response.belief,correct:marked?.ok?marked.correct:false,matched:marked?.ok?marked.misconception:null,notSure:response.raw===null,
      typed:q.content.type!=="multiple_choice",couldShow:Object.values(q.content.wrong),prompt:q.content.prompt});
    if(!result.accepted)break;
    // Same-session help remains available; full-budget policy comparison only.
  }
  engine.stop();
  const report=engine.report();
  const bySkill=report.findings.map(f=>{
    const truth=skillTruth(profile,f.skill);
    // A named code is credited only if exactly the independent model's code for that skill.
    const held=truth.state==="belief"?truth.belief:null;
    const named=f.possibleMixUp;
    const actual=answers.filter(a=>a.skill===f.skill&&a.accepted&&a.modeled);
    const showed=held!==null&&actual.some(a=>a.usedBelief===held&&!a.correct);
    const support=f.status==="support-suggested"||f.status==="check-further";
    const need=truth.state!=="understands"||profile.memoriser;
    const observedTrouble=actual.some(a=>!a.correct);
    // Support fit here is defined narrowly as an academic skill gap/procedure/belief/memoriser,
    // not the true cause of a reading issue or a slip. A separate observation metric covers that.
    const action=report.actions.find(a=>a.skill===f.skill)!;
    const reasons=[...new Set(actual.filter(a=>!a.correct).flatMap(a=>a.why))];
    return {skill:f.skill,truth:truth.state,held,named,showed,support,need,observedTrouble,action:action.action,contrasts:action.contrasts,reasons,
      answered:f.answered,right:f.right,wrong:f.wrong,notSure:f.notSure,status:f.status};
  });
  const selected=report.next.action==="offer-support"?report.next.skill:null;
  const proposedLesson=bySkill.filter(f=>f.action==="teach").sort((a,b)=>Number(!!b.named)-Number(!!a.named)||b.wrong-a.wrong)[0]?.skill??null;
  const anyHelp=bySkill.some(f=>f.action!=="observe");
  return {id:member.profile.id,cohort:member.cohort,group:member.group,seed,mode,answers,bySkill,selected,
    proposedLesson,anyHelp,
    selectedAcademicNeed:selected!==null&&bySkill.some(x=>x.skill===selected&&x.need),
    selectedObservedTrouble:selected!==null&&bySkill.some(x=>x.skill===selected&&x.observedTrouble),
    invalid:answers.some(a=>!a.accepted),unmodeled:answers.some(a=>!a.modeled)};
}
type Run=ReturnType<typeof run>;
function summarize(runs:Run[]){
  const skills=runs.flatMap(r=>r.bySkill);
  const named=skills.filter(x=>x.named!==null);
  const held=skills.filter(x=>x.held!==null);
  const showed=held.filter(x=>x.showed);
  const selected=runs.filter(r=>r.selected!==null);
  const noNeed=runs.filter(r=>r.bySkill.every(x=>!x.need));
  const clean=runs.filter(r=>r.cohort==="new-development-controls"&&["understands","understands-alt-forms"].includes(r.group));
  const questions=runs.flatMap(r=>r.answers);
  const count=(p:(x:typeof skills[number])=>boolean)=>skills.filter(p).length;
  return {
    runs:runs.length, profiles:new Set(runs.map(r=>r.id)).size,
    questions:questions.length, meanQuestions:runs.length?questions.length/runs.length:null,
    maxQuestions:Math.max(0,...runs.map(r=>r.answers.length)),
    unmodeledQuestions:questions.filter(q=>!q.modeled).length,
    unmodeledRuns:runs.filter(r=>r.unmodeled).length,
    invalidRuns:runs.filter(r=>r.invalid).length,
    named:{correct:named.filter(x=>x.named===x.held).length,total:named.length,false:named.filter(x=>x.named!==x.held).length},
    held:{identified:held.filter(x=>x.named===x.held).length,total:held.length},
    showed:{identified:showed.filter(x=>x.named===x.held).length,total:showed.length},
    support:{truePositive:count(x=>x.need&&x.support),falsePositive:count(x=>!x.need&&x.support),
      falseNegative:count(x=>x.need&&!x.support),trueNegative:count(x=>!x.need&&!x.support),
      academicNeeds:count(x=>x.need),unassessedAcademicNeeds:count(x=>x.need&&x.answered===0)},
    teaching:{selected:selected.length,academicNeed:selected.filter(r=>r.selectedAcademicNeed).length,
      observedTrouble:selected.filter(r=>r.selectedObservedTrouble).length,
      noAcademicNeedRuns:noNeed.length,noAcademicNeedSelected:noNeed.filter(r=>r.selected!==null).length,
      cleanRuns:clean.length,cleanSelected:clean.filter(r=>r.selected!==null).length},
    actionPolicy:{
      teachNeed:count(x=>x.need&&x.action==="teach"),teachNoNeed:count(x=>!x.need&&x.action==="teach"),
      deferNeed:count(x=>x.need&&x.action!=="teach"),noTeachNoNeed:count(x=>!x.need&&x.action!=="teach"),
      actions:Object.fromEntries(["observe","investigate","reassure","contrast-formats","teach"].map(action=>[action,{needs:count(x=>x.need&&x.action===action),noNeed:count(x=>!x.need&&x.action===action)}])),
      lessonSelected:runs.filter(r=>r.proposedLesson!==null).length,
      lessonAligned:runs.filter(r=>r.proposedLesson!==null&&r.bySkill.some(f=>f.skill===r.proposedLesson&&f.need)).length,
      noNeedLesson:noNeed.filter(r=>r.proposedLesson!==null).length,
      needSessions:runs.filter(r=>r.bySkill.some(f=>f.need)).length,
      needSessionsLesson:runs.filter(r=>r.bySkill.some(f=>f.need)&&r.proposedLesson!==null).length,
      needSessionsHelp:runs.filter(r=>r.bySkill.some(f=>f.need)&&r.anyHelp).length,
      contrastCount:count(x=>x.action==="contrast-formats"),
      contrastReasons:skills.filter(x=>x.action==="contrast-formats").flatMap(x=>x.reasons)
    },
    bySkill:Object.fromEntries(FD_SKILLS.map(skill=>{const xs=skills.filter(x=>x.skill===skill);return [skill,{
      held:xs.filter(x=>x.held!==null).length,identified:xs.filter(x=>x.held!==null&&x.held===x.named).length,
      named:xs.filter(x=>x.named!==null).length,falseNamed:xs.filter(x=>x.named!==null&&x.named!==x.held).length,
      notAssessed:xs.filter(x=>!x.answered).length
    }]})),
    questionForms:Object.fromEntries([...new Set(questions.map(q=>q.form))].sort().map(form=>{const qs=questions.filter(q=>q.form===form);return [form,{total:qs.length,unmodeled:qs.filter(q=>!q.modeled).length,invalid:qs.filter(q=>!q.accepted).length}]})),
  };
}
const runs=members.flatMap(m=>seeds.flatMap(seed=>modes.map(mode=>run(m,seed,mode))));
const summary=Object.fromEntries(modes.map(mode=>{
  const rows=runs.filter(r=>r.mode===mode);
  const cohorts=Object.fromEntries([...new Set(rows.map(r=>r.cohort))].map(c=>[c,summarize(rows.filter(r=>r.cohort===c))]));
  const groups=Object.fromEntries([...new Set(rows.map(r=>r.group))].sort().map(g=>[g,summarize(rows.filter(r=>r.group===g))]));
  return [mode,{all:summarize(rows),cohorts,groups,
    modelCoveredOnly:summarize(rows.filter(r=>!r.unmodeled&&!r.invalid))}];
}));
const result={baselineCommit:FROZEN,candidateVersion:"ei3-experimental-3.1-confirmation",language:"en",seeds,profiles:members.length,seenProfiles:hidden.learners.length,controlProfiles:members.length-hidden.learners.length,scope:FD_SKILLS,summary,runs};
mkdirSync("artifacts/ei3-3-1-confirmation",{recursive:true});
const json=JSON.stringify(result,null,2);
writeFileSync("artifacts/ei3-3-1-confirmation/candidate.json",json+"\n");
const hash=createHash("sha256").update(json+"\n").digest("hex");
const fmt=(a:number,b:number)=>b?a+"/"+b+" ("+(100*a/b).toFixed(1)+"%)":"0/0 (not defined)";
const lines=["EI3.3.1 CONTROLLED REFINEMENT — development simulations, not real children", "Frozen engine: "+FROZEN,"Profiles: "+members.length+"; seeds: "+seeds.length+"; modes: "+modes.length,"Result SHA-256: "+hash];
for(const mode of modes){
  const s=summary[mode].all;
  lines.push("",mode,"runs "+s.runs+"; questions "+s.questions+"; mean "+s.meanQuestions?.toFixed(2)+"; max "+s.maxQuestions,
    "named precision "+fmt(s.named.correct,s.named.total)+"; false named "+s.named.false,
    "held belief recall "+fmt(s.held.identified,s.held.total),
    "observed belief recall "+fmt(s.showed.identified,s.showed.total),
    "academic support sensitivity "+fmt(s.support.truePositive,s.support.academicNeeds),
    "academic support specificity "+fmt(s.support.trueNegative,s.support.trueNegative+s.support.falsePositive),
    "academic support precision "+fmt(s.support.truePositive,s.support.truePositive+s.support.falsePositive),
    "academic need among chosen teaching skills "+fmt(s.teaching.academicNeed,s.teaching.selected),
    "observed trouble among chosen teaching skills "+fmt(s.teaching.observedTrouble,s.teaching.selected),
    "selected teaching with no academic need "+fmt(s.teaching.noAcademicNeedSelected,s.teaching.noAcademicNeedRuns),
    "clean controls selected for teaching "+fmt(s.teaching.cleanSelected,s.teaching.cleanRuns),
    "unassessed academic needs "+fmt(s.support.unassessedAcademicNeeds,s.support.academicNeeds),
    "unmodelled questions "+fmt(s.unmodeledQuestions,s.questions)+"; affected runs "+s.unmodeledRuns+"; invalid runs "+s.invalidRuns,
    "by skill "+JSON.stringify(s.bySkill),"by form "+JSON.stringify(s.questionForms),
    "action policy "+JSON.stringify(s.actionPolicy));
  for(const [c,x] of Object.entries(summary[mode].cohorts))lines.push("cohort "+c+" "+JSON.stringify({runs:x.runs,named:x.named,held:x.held,showed:x.showed,support:x.support,teaching:x.teaching}));
  lines.push("covered-only (selection-biased sensitivity analysis, not primary) "+JSON.stringify(summary[mode].modelCoveredOnly));
  for(const [g,x] of Object.entries(summary[mode].groups))lines.push("group "+g+" "+JSON.stringify({runs:x.runs,named:x.named,held:x.held,support:x.support,teaching:x.teaching,unmodeled:x.unmodeledQuestions}));
}
const report=lines.join("\n")+"\n";
writeFileSync("artifacts/ei3-3-1-confirmation/summary.txt",report);console.log(report);

const baselineBytes=readFileSync("artifacts/ei1/baseline.json");
if(createHash("sha256").update(baselineBytes).digest("hex")!=="f2a480a919a55f978e126b9afff049e9f0f8d070da8458a541e7afd508132ad8")throw Error("Baseline hash mismatch");
const baseline=JSON.parse(baselineBytes.toString("utf8"));
const old=baseline.runs.filter((r: {mode:string})=>r.mode==="full-budget");
const control=runs.filter(r=>r.mode==="original-all");
if(old.length!==640||control.length!==640)throw Error("Control count mismatch");
for(let i=0;i<old.length;i++){
  const x=old[i],y=control[i];
  if(x.id!==y.id||x.seed!==y.seed||x.answers.length!==y.answers.length)throw Error("Control run mismatch");
  for(let j=0;j<x.answers.length;j++){
    const a=x.answers[j],b=y.answers[j];
    for(const k of ["id","skill","form","raw","correct","matched","accepted"] as const)
      if(a[k]!==b[k])throw Error("Control response mismatch "+x.id+" "+k);
  }
  for(let j=0;j<x.bySkill.length;j++){
    const a=x.bySkill[j],b=y.bySkill[j];
    if(a.named!==b.named||a.status!==b.status||a.answered!==b.answered)throw Error("Control finding mismatch");
  }
}
const falseCases=runs.filter(r=>r.mode!=="original-all").flatMap(r=>r.bySkill.filter(f=>f.named&&f.named!==f.held).map(f=>({id:r.id,seed:r.seed,mode:r.mode,skill:f.skill,held:f.held,named:f.named,group:r.group,answers:r.answers.filter(a=>a.skill===f.skill)})));
writeFileSync("artifacts/ei3-3-1-confirmation/false-named.json",JSON.stringify(falseCases,null,2)+"\n");
console.log("CONTROL_MATCH "+control.length+" sessions");
console.log("FALSE_CASES "+JSON.stringify(falseCases.map(x=>({id:x.id,seed:x.seed,mode:x.mode,skill:x.skill,named:x.named,held:x.held,group:x.group,reasons:[...new Set(x.answers.filter(a=>a.matched===x.named).flatMap(a=>a.why))]}))));


const frozen=JSON.parse(readFileSync("artifacts/ei3-3-frozen/candidate.json","utf8"));
const previousRuns=frozen.runs as Run[];
const controlModes=modes.filter(m=>!m.startsWith("refinement"));
for(const mode of controlModes){
 const a=previousRuns.filter(r=>r.mode===mode),b=runs.filter(r=>r.mode===mode);
 if(a.length!==640||JSON.stringify(a)!==JSON.stringify(b))throw Error("Frozen EI3.3 control mismatch: "+mode);
}
const priorRefinement=JSON.parse(readFileSync("artifacts/ei3-3-1-frozen/candidate.json","utf8")).runs as Run[];
for(const mode of modes.filter(m=>m!=="refinement-confirmation-12")){
 const a=priorRefinement.filter(r=>r.mode===mode),b=runs.filter(r=>r.mode===mode);
 if(a.length!==640||JSON.stringify(a)!==JSON.stringify(b))throw Error("Frozen refinement control mismatch: "+mode);
}
console.log("FROZEN_REFINEMENT_MATCH 4480 sessions");
const falseLessons=previousRuns.filter(r=>r.mode==="investigation-12"&&r.proposedLesson!==null&&!r.bySkill.some(f=>f.skill===r.proposedLesson&&f.need)).map(r=>({
 id:r.id,seed:r.seed,group:r.group,cohort:r.cohort,skill:r.proposedLesson,
 finding:r.bySkill.find(f=>f.skill===r.proposedLesson),
 answers:r.answers.filter(a=>a.skill===r.proposedLesson)
}));
if(falseLessons.length!==3)throw Error("Expected three prior misaligned selected lessons");
writeFileSync("artifacts/ei3-3-1-confirmation/prior-false-lessons.json",JSON.stringify(falseLessons,null,2)+"\n");
console.log("PRIOR_FALSE_LESSONS "+JSON.stringify(falseLessons));
const baseline12=summary["combined-12"].all, prev=summary["investigation-12"].all;
const rate=(n:number,d:number)=>d?n/d:null;
const align=(r:Run)=>r.proposedLesson!==null&&r.bySkill.some(f=>f.skill===r.proposedLesson&&f.need);
const metrics=modes.filter(m=>m.startsWith("refinement")).map(mode=>{
 const next=summary[mode].all;
 const a=previousRuns.filter(r=>r.mode==="investigation-12"),b=runs.filter(r=>r.mode===mode);
 if(a.length!==b.length||a.some((r,i)=>r.id!==b[i].id||r.seed!==b[i].seed))throw Error("Unpaired refinement");
 const p=next.actionPolicy, precision=rate(p.lessonAligned,p.lessonSelected),coverage=rate(p.needSessionsLesson,p.needSessions),recall=rate(next.held.identified,next.held.total);
 const gates={precision:precision!==null&&precision>=baseline12.actionPolicy.lessonAligned/baseline12.actionPolicy.lessonSelected,
   coverage:coverage!==null&&coverage>=prev.actionPolicy.needSessionsLesson/prev.actionPolicy.needSessions,
   recall:recall!==null&&recall>=baseline12.held.identified/baseline12.held.total,
   falseNamed:next.named.false<=prev.named.false,
   budget:next.maxQuestions<=12,modelCoverage:next.unmodeledQuestions===0,validAnswers:next.invalidRuns===0};
 const falseLessons=b.filter(r=>r.proposedLesson!==null&&!align(r)).map(r=>({id:r.id,seed:r.seed,group:r.group,skill:r.proposedLesson,finding:r.bySkill.find(f=>f.skill===r.proposedLesson),answers:r.answers.filter(a=>a.skill===r.proposedLesson)}));
 writeFileSync("artifacts/ei3-3-1-confirmation/"+mode+"-false-lessons.json",JSON.stringify(falseLessons,null,2)+"\n");
 console.log("REFINEMENT_FALSE_LESSONS "+mode+" "+JSON.stringify(falseLessons));
 return {mode,precision,coverage,recall,lessonAligned:p.lessonAligned,lessonSelected:p.lessonSelected,needs:p.needSessions,heldIdentified:next.held.identified,heldTotal:next.held.total,falseNamed:next.named.false,meanQuestions:next.meanQuestions,gates,developmentGate:Object.values(gates).every(Boolean),
   gainedAligned:b.filter((r,i)=>align(r)&&!align(a[i])).length,lostAligned:a.filter((r,i)=>align(r)&&!align(b[i])).length};
});
writeFileSync("artifacts/ei3-3-1-confirmation/paired.json",JSON.stringify(metrics,null,2)+"\n");
writeFileSync("artifacts/ei3-3-1-confirmation/summary.txt",report+"REFINEMENT GATES\n"+JSON.stringify(metrics,null,2)+"\n");
console.log("FROZEN_EI3_3_MATCH "+controlModes.length*640+" sessions");
console.log("REFINEMENT_GATES "+JSON.stringify(metrics));
