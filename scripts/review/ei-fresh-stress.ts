/**
 * Prospective fresh synthetic stress test. Evaluator sees truth; system sees answers only;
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
import { markDx } from "@/diagnosis/generators";
const FROZEN = "29c8a9eacfaabcd91c1866b7c1eba0dff6955b74";
const seeds = [112039, 243619, 586731, 894173] as const;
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
// The development population above is used ONLY to exclude identical configurations.
const fingerprint=(m:Member)=>JSON.stringify([
 DIMENSIONS.map(d=>m.profile.dims[d]),[...m.profile.beliefs].sort(),[...m.profile.notTaught].sort(),
 m.profile.memoriser,m.profile.guesser,m.profile.altForms,m.profile.careless,m.profile.forgetsAfterDays,m.profile.learnsFromHelp,
 m.traits.tapGuess,m.traits.typedGuess,m.traits.needsHelp,m.traits.wordingTrouble
]);
const excluded=new Set(members.map(fingerprint));
members.length=0;
// Predeclared generator, independent of candidate output. Same behavioural simulator,
// fresh configurations and item/response seeds; NOT a sealed external holdout.
function rng(initial:number){let x=initial>>>0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
const rand=rng(0x4fa293c1);
const pick=<T>(xs:readonly T[]):T=>xs[Math.floor(rand()*xs.length)]!;
const bool=(p:number)=>rand()<p;
const groups=["clean","access-and-slips","belief","gap","procedure","mixed"] as const;
const beliefCodes=["ADDS_TOPS_AND_BOTTOMS","EQUIV_ADDS_SAME_NUMBER","WHOLE_NUMBER_THINKING"] as const;
for(const group of groups){
 let count=0,attempts=0;
 while(count<40){
  if(++attempts>10000)throw Error("Could not generate distinct profile configurations");
  const dims=Object.fromEntries(DIMENSIONS.map(d=>[d,pick(group==="clean"?["mid","high"] as const:["low","mid","high"] as const)]));
  if(group!=="mixed"){dims.conceptual=group==="procedure"?"low":pick(["mid","high"] as const);dims.procedural=pick(["mid","high"] as const);}
  const beliefs: string[]=group==="belief"||group==="mixed"?[pick(beliefCodes)]:[];
  if(group==="mixed"&&bool(.35)){const b=pick(beliefCodes);if(!beliefs.includes(b))beliefs.push(b);}
  const gaps=group==="gap"||group==="mixed"?[pick(FD_SKILLS.filter(k=>!beliefs.some(b=>BELIEF_SKILL[b as keyof typeof BELIEF_SKILL]===k)))]:[];
  const profile=profileSchema.parse({id:"STRESS1-"+group+"-"+String(count+1).padStart(2,"0"),grade:6,dims,beliefs,notTaught:gaps,
   careless:group!=="clean"&&bool(.5),guesser:group!=="clean"&&bool(.5),altForms:bool(.5),memoriser:group==="mixed"&&bool(.25)});
  const traits=dxTraitsSchema.parse(group==="clean"?{}:{tapGuess:pick(["random","plausible","repeat"] as const),typedGuess:pick(["sum","copy","seen"] as const),needsHelp:bool(.25),wordingTrouble:bool(.35)});
  if(group==="access-and-slips"&&!profile.careless&&!traits.wordingTrouble&&!traits.needsHelp&&!DIMENSIONS.some(d=>profile.dims[d]==="low"))continue;
  const member={profile,traits,group,cohort:"fresh-synthetic-stress-1"};
  const key=fingerprint(member);if(excluded.has(key))continue;excluded.add(key);members.push(member);count++;
 }
}
if(members.length!==240)throw Error("Population size mismatch");
const modes=["original-all","combined-8","investigation-8"] as const;
type Mode=typeof modes[number];
function run(member:Member,seed:number,mode:Mode){
  const profile={...member.profile,id:member.profile.id+":"+seed};
  const learner=new DxLearner(profile,member.traits);
  const budget=8 as const;
  const combined=mode!=="original-all";
  const factory=mode==="investigation-8"?createInvestigationDiagnostic:createAblationDiagnostic;
  const engine=factory({purpose:"isolated-preview",grade:6,language:"en",eligibleSkills:FD_SKILLS,seed,budget,
    selectionRule:combined?"informative":"original",
    evidenceRule:combined?"strict":"original",
    stoppingRule:combined?"extended":"original"});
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

const aligned=(r:Run)=>r.proposedLesson!==null&&r.bySkill.some(f=>f.skill===r.proposedLesson&&f.need);
const need=(r:Run)=>r.bySkill.some(f=>f.need);
const ratio=(n:number,d:number)=>d?n/d:null;
function counts(rows:Run[]){
 const skills=rows.flatMap(r=>r.bySkill),named=skills.filter(f=>f.named!==null),held=skills.filter(f=>f.held!==null);
 const lessons=rows.filter(r=>r.proposedLesson!==null).length,correct=rows.filter(aligned).length,needs=rows.filter(need).length;
 const falseNamed=named.filter(f=>f.named!==f.held).length,correctNamed=named.length-falseNamed;
 return {sessions:rows.length,profiles:new Set(rows.map(r=>r.id)).size,lessons,correct,falseLessons:lessons-correct,needs,
  precision:ratio(correct,lessons),alignedCoverage:ratio(correct,needs),falseNamed,correctNamed,named:named.length,
  misconceptionPrecision:ratio(correctNamed,named.length),held:held.length,recall:ratio(correctNamed,held.length),
  noNeedSessions:rows.length-needs,noNeedLessons:rows.filter(r=>!need(r)&&r.proposedLesson!==null).length,
  wrongSkillLessons:rows.filter(r=>need(r)&&r.proposedLesson!==null&&!aligned(r)).length,
  questions:rows.reduce((sum,r)=>sum+r.answers.length,0),maxQuestions:Math.max(0,...rows.map(r=>r.answers.length)),
  invalid:rows.filter(r=>r.invalid).length,unmodeled:rows.filter(r=>r.unmodeled).length,
  allSkillFalseTeach:skills.filter(f=>f.action==="teach"&&!f.need).length,
  allSkillTrueTeach:skills.filter(f=>f.action==="teach"&&f.need).length};
}
const runs=members.flatMap(m=>seeds.flatMap(seed=>modes.map(mode=>run(m,seed,mode))));
const byMode=Object.fromEntries(modes.map(mode=>{
 const rows=runs.filter(r=>r.mode===mode);
 return [mode,{all:counts(rows),groups:Object.fromEntries(groups.map(g=>[g,counts(rows.filter(r=>r.group===g))])),
  skills:Object.fromEntries(FD_SKILLS.map(skill=>{const fs=rows.flatMap(r=>r.bySkill.filter(f=>f.skill===skill));return [skill,{held:fs.filter(f=>f.held!==null).length,correctNamed:fs.filter(f=>f.held!==null&&f.named===f.held).length,falseNamed:fs.filter(f=>f.named!==null&&f.named!==f.held).length,falseTeach:fs.filter(f=>f.action==="teach"&&!f.need).length}];}))}];
}));
// Paired profile-cluster bootstrap: all four repeated sessions for a profile stay together.
// Stratified resampling preserves the intentionally balanced stress population.
const bootstrapRng=rng(0x935e24f1);
const pairedProfiles=members.map(m=>({group:m.group,a:counts(runs.filter(r=>r.id===m.profile.id&&r.mode==="combined-8")),b:counts(runs.filter(r=>r.id===m.profile.id&&r.mode==="investigation-8"))}));
const strata=groups.map(g=>pairedProfiles.filter(p=>p.group===g));
const deltas={precision:[] as number[],alignedCoverage:[] as number[],recall:[] as number[]};
for(let k=0;k<2000;k++){
 const totals={a:{correct:0,lessons:0,needs:0,correctNamed:0,held:0},b:{correct:0,lessons:0,needs:0,correctNamed:0,held:0}};
 for(const group of strata)for(let j=0;j<group.length;j++){
  const pair=group[Math.floor(bootstrapRng()*group.length)]!;
  for(const side of ["a","b"] as const)for(const key of ["correct","lessons","needs","correctNamed","held"] as const)totals[side][key]+=pair[side][key];
 }
 const {a,b}=totals;
 if(a.lessons&&b.lessons)deltas.precision.push(b.correct/b.lessons-a.correct/a.lessons);
 if(a.needs&&b.needs)deltas.alignedCoverage.push(b.correct/b.needs-a.correct/a.needs);
 if(a.held&&b.held)deltas.recall.push(b.correctNamed/b.held-a.correctNamed/a.held);
}
const intervals=Object.fromEntries(Object.entries(deltas).map(([k,x])=>{x.sort((a,b)=>a-b);return [k,{lower:x[Math.floor(.025*(x.length-1))]??null,upper:x[Math.floor(.975*(x.length-1))]??null,samples:x.length}];}));
const control=byMode["combined-8"].all,candidate=byMode["investigation-8"].all;
const gates={precision: candidate.precision!==null&&control.precision!==null&&candidate.precision>=control.precision,
 alignedCoverage:candidate.alignedCoverage!==null&&control.alignedCoverage!==null&&candidate.alignedCoverage>control.alignedCoverage,
 falseNamed:candidate.falseNamed<=control.falseNamed,recall:candidate.recall!==null&&control.recall!==null&&candidate.recall>=control.recall,
 valid:candidate.invalid===0&&candidate.unmodeled===0&&candidate.maxQuestions<=8};
const population=JSON.stringify(members);
mkdirSync("artifacts/ei-fresh-stress",{recursive:true});
writeFileSync("artifacts/ei-fresh-stress/population.json",population+"\n");
const result={status:"fresh synthetic stress only; not independent external validation or release approval",frozen:FROZEN,profiles:members.length,seeds,populationHash:createHash("sha256").update(population).digest("hex"),byMode,intervals,gates,pointGate:Object.values(gates).every(Boolean),releaseAllowed:false};
writeFileSync("artifacts/ei-fresh-stress/summary.json",JSON.stringify(result,null,2)+"\n");
writeFileSync("artifacts/ei-fresh-stress/runs.json",JSON.stringify(runs,null,2)+"\n");
console.log("FRESH_STRESS_RESULT "+JSON.stringify(result));
