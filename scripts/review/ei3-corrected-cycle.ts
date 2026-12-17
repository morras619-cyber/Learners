/** EI3.3.4D: offline state-machine correction, no delivery or persistence. */
import {interventionBank,tracks} from "./ei3-teaching-cycle";
import {evaluateFixturePolicy} from "./ei3-teaching-policy";
import {parseDraftFraction} from "./ei3-investigative-marking";
import type {EvidenceScope,Observation,Review,ContrastReview} from "../../src/learning/first-day/ei3-cognitive-evidence";
export const VERSION="ei3.3.4d-cycle-2";
type Phase="baseline"|"guided"|"immediate"|"day7"|"day21";
type Stage=Phase|"await-lesson-start"|"await-lesson-complete"|"complete"|"deferred"|"withdrawn";
type Response={kind:"answer";raw:string}|{kind:"not-sure"}|{kind:"unanswered"};
type Outcome="correct"|"incorrect"|"invalid"|"not-sure"|"unanswered";
type Common={id:string;day:number};
export type Event=Common&({kind:"response";itemId:string;fingerprint:string;response:Response;assistance:Observation["assistance"];attempt:number}|{kind:"lesson-start"|"lesson-complete"|"withdraw"}|{kind:"missed-check";phase:"immediate"|"day7"});
export type Fixture={scope:EvidenceScope;rows:readonly Observation[];reviews:readonly Review[];contrasts?:readonly ContrastReview[]};
type Item=ReturnType<typeof interventionBank>[number]["items"][number];
function mark(item:Item,r:Response):Outcome{
 if(r.kind==="not-sure"||r.kind==="unanswered")return r.kind;
 if(r.kind!=="answer"||typeof r.raw!=="string")throw Error("Invalid response");
 if(item.choices.length)return !item.choices.some(c=>c.key===r.raw)?"invalid":r.raw===item.answer?"correct":"incorrect";
 const x=parseDraftFraction(r.raw),y=parseDraftFraction(item.answer);
 if(!y)throw Error("Invalid key");if(!x)return "invalid";
 return x.n*y.d===y.n*x.d?"correct":"incorrect";
}
export function replayCorrectedCycle(fixture:Fixture,events:readonly Event[]){
 const {scope,rows,reviews,contrasts}=fixture;
 if(scope.eligibleSkills.length!==1||scope.eligibleSkills[0]!=="FR6-ADDSUB")throw Error("Single skill fixture only");
 const proposed=evaluateFixturePolicy(scope,rows,reviews,contrasts).findings[0].action;
 const track=tracks.find(t=>t===proposed);
 const bank=interventionBank().find(b=>b.track===track&&b.language===scope.language);
 let stage:Stage=bank?"baseline":"deferred",reason:string|null=bank?null:"policy-deferred";
 const records:{eventId:string;itemId:string;phase:Phase;day:number;outcome:Outcome;eligible:boolean;assistance:Observation["assistance"];timing:"on-day"|"late"|"not-scheduled"}[]=[];
 const missed:{phase:"immediate"|"day7";day:number;observed:number}[]=[];
 let started:number|null=null,completed:number|null=null,lastDay=-1;
 const ids=new Set<string>(),seen=new Set<string>();
 const items=bank?.items??[];
 if(items.some(i=>rows.some(r=>r.fingerprint===i.fingerprint)))throw Error("Prior diagnostic fingerprint reused");
 const phaseItems=(p:Phase)=>items.filter(i=>i.phase===p);
 const finished=(p:Phase)=>phaseItems(p).every(i=>seen.has(i.id));
 const phaseRows=(p:Phase)=>records.filter(r=>r.phase===p);
 const terminal=()=>["complete","deferred","withdrawn"].includes(stage);
 for(const e of events){
  if(terminal())throw Error("Event after terminal state");
  if(!e.id||ids.has(e.id)||!Number.isSafeInteger(e.day)||e.day<0||e.day<lastDay)throw Error("Invalid event order or ID");
  ids.add(e.id);lastDay=e.day;
  if(e.kind==="withdraw"){stage="withdrawn";reason="fixture-withdrawal";continue;}
  if(e.kind==="lesson-start"){
   if(stage!=="await-lesson-start")throw Error("Lesson start out of order");
   started=e.day;stage="guided";continue;
  }
  if(e.kind==="lesson-complete"){
   if(stage!=="await-lesson-complete"||started===null)throw Error("Lesson completion out of order");
   completed=e.day;stage="immediate";continue;
  }
  if(e.kind==="missed-check"){
   if(completed===null||stage!==e.phase)throw Error("Missed check out of order");
   if(e.phase==="immediate"&&e.day<=completed)throw Error("Immediate window still open");
   if(e.phase==="day7"&&e.day<completed+21)throw Error("Day7 window still open");
   missed.push({phase:e.phase,day:e.day,observed:phaseRows(e.phase).length});
   stage=e.phase==="immediate"?"day7":"day21";continue;
  }
  if(e.kind!=="response")throw Error("Unknown event");
  const item=items.find(i=>i.id===e.itemId&&i.fingerprint===e.fingerprint);
  if(!item||item.phase!==stage||seen.has(item.id))throw Error("Wrong phase, stale or repeated item");
  if(e.attempt!==1||!["none","hint","worked-example","answer-shown","unknown"].includes(e.assistance))throw Error("Invalid attempt or assistance");
  const phase=item.phase;
  let timing:"on-day"|"late"|"not-scheduled"="not-scheduled";
  if(phase==="immediate"||phase==="day7"||phase==="day21"){
   if(completed===null)throw Error("No completed lesson");
   const target=completed+(phase==="day7"?7:phase==="day21"?21:0);
   if(e.day<target)throw Error("Assessment too early");
   if(phase==="immediate"&&e.day!==target)throw Error("Immediate window missed; record explicitly");
   if(phase==="day7"&&e.day>=completed+21)throw Error("Day7 window missed; record explicitly");
   timing=e.day===target?"on-day":"late";
  }
  const outcome=mark(item,e.response);
  // Help on an assessment contaminates subsequent answers in the same phase. Earlier
  // independently recorded answers remain descriptive; no completed independent score.
  const priorHelp=phaseRows(phase).some(r=>r.assistance!=="none");
  const eligible=phase!=="guided"&&e.assistance==="none"&&!priorHelp&&(outcome==="correct"||outcome==="incorrect");
  records.push({eventId:e.id,itemId:item.id,phase,day:e.day,outcome,eligible,assistance:e.assistance,timing});
  seen.add(item.id);
  if(!finished(phase))continue;
  if(phase==="baseline"){
   const r=phaseRows(phase);
   // Deliberately conservative feasibility gate: both independent baseline tasks must be
   // incorrect. It is not a validated diagnostic cutoff. Mixed or incomplete evidence defers.
   if(r.length===2&&r.every(x=>x.eligible&&x.outcome==="incorrect"))stage="await-lesson-start";
   else {stage="deferred";reason=r.length===2&&r.every(x=>x.eligible&&x.outcome==="correct")?"baseline-success-reconsider":"baseline-uncertain-or-mixed";}
  }else if(phase==="guided")stage="await-lesson-complete";
  else if(phase==="immediate")stage="day7";
  else if(phase==="day7")stage="day21";
  else stage="complete";
 }
 const phaseSummary=(["baseline","guided","immediate","day7","day21"] as const).map(phase=>{
  const r=phaseRows(phase),eligible=r.filter(x=>x.eligible);
  return {phase,observed:r.length,eligible:eligible.length,correct:eligible.filter(x=>x.outcome==="correct").length,
   wrong:eligible.filter(x=>x.outcome==="incorrect").length,completeIndependent:eligible.length===2,
   missed:missed.some(x=>x.phase===phase)};
 });
 const b=phaseSummary[0],p=phaseSummary[2];
 return {version:VERSION,stage,reason,proposed,track:track??null,records,missed,phaseSummary,
   lessonStartedDay:started,lessonCompletedDay:completed,day7Due:completed===null?null:completed+7,day21Due:completed===null?null:completed+21,
   descriptiveChange:b.completeIndependent&&p.completeIndependent?p.correct-b.correct:null,
   learningProven:false,masteryConfirmed:false,retentionConfirmed:false,productionScheduleCreated:false,teachingAllowed:false,releaseAllowed:false};
}
