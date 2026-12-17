/** EI3.3.4B. Offline, fixture-only teaching-cycle rehearsal. Never imported by live routes. */
import {createHash} from "node:crypto";
import {evaluateFixturePolicy,type Action} from "./ei3-teaching-policy";
import {parseDraftFraction} from "./ei3-investigative-marking";
import type {EvidenceScope,Observation,Review,ContrastReview} from "../../src/learning/first-day/ei3-cognitive-evidence";
export const CYCLE_VERSION="ei3.3.4b-draft-1";
type Lang="en"|"af";
type Track="teach-concept"|"practise-procedure"|"strengthen-application";
type Phase="baseline"|"guided"|"immediate"|"day7"|"day21";
type Case={id:string;phase:Phase;a:string;b:string;op:"+"|"-";answer:string;common:number;converted:string};
const cases:Case[]=[
 {id:"B1",phase:"baseline",a:"1/3",b:"1/6",op:"+",answer:"1/2",common:6,converted:"2/6 + 1/6"},
 {id:"B2",phase:"baseline",a:"7/8",b:"1/4",op:"-",answer:"5/8",common:8,converted:"7/8 - 2/8"},
 {id:"G1",phase:"guided",a:"1/2",b:"1/8",op:"+",answer:"5/8",common:8,converted:"4/8 + 1/8"},
 {id:"G2",phase:"guided",a:"5/6",b:"1/2",op:"-",answer:"1/3",common:6,converted:"5/6 - 3/6"},
 {id:"P1",phase:"immediate",a:"2/5",b:"1/10",op:"+",answer:"1/2",common:10,converted:"4/10 + 1/10"},
 {id:"P2",phase:"immediate",a:"7/12",b:"1/3",op:"-",answer:"1/4",common:12,converted:"7/12 - 4/12"},
 {id:"R1",phase:"day7",a:"1/4",b:"3/8",op:"+",answer:"5/8",common:8,converted:"2/8 + 3/8"},
 {id:"R2",phase:"day7",a:"9/10",b:"2/5",op:"-",answer:"1/2",common:10,converted:"9/10 - 4/10"},
 {id:"D1",phase:"day21",a:"1/6",b:"5/12",op:"+",answer:"7/12",common:12,converted:"2/12 + 5/12"},
 {id:"D2",phase:"day21",a:"5/8",b:"1/2",op:"-",answer:"1/8",common:8,converted:"5/8 - 4/8"}
];
export const tracks:Track[]=["teach-concept","practise-procedure","strengthen-application"];
const phases:Phase[]=["baseline","guided","immediate","day7","day21"];
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const texts={
 en:{
  "teach-concept":{title:"Same-sized parts",explain:"Fractions count equal parts of a whole. Before adding or subtracting, rename the fractions so every part has the same size. The amount stays the same when you split each part into smaller equal parts.",worked:"1/4 + 1/2 = 1/4 + 2/4 = 3/4. The quarters are the same size; three quarters are shaded altogether."},
  "practise-procedure":{title:"Choose a common denominator",explain:"Find a denominator that both denominators divide into. Multiply the numerator and denominator by the same factor. Add or subtract the new numerators; keep the common denominator. Check if the result is reasonable.",worked:"3/4 − 1/8 = 6/8 − 1/8 = 5/8. Check: 5/8 + 1/8 = 6/8."},
  "strengthen-application":{title:"From a situation to mathematics",explain:"Identify what the whole or unit is. Decide whether quantities join together or one is taken away. Write an equation, use equal-sized parts, and check that your answer fits the question and unit.",worked:"A rope is 3/4 metre long. Cut off 1/8 metre. The remaining length is 6/8 − 1/8 = 5/8 metre."}
 },
 af:{
  "teach-concept":{title:"Ewe groot dele",explain:"Breuke tel gelyke dele van 'n hele. Skryf die breuke eers met dele wat ewe groot is voordat jy optel of aftrek. Die hoeveelheid bly dieselfde wanneer jy elke deel in kleiner gelyke dele verdeel.",worked:"1/4 + 1/2 = 1/4 + 2/4 = 3/4. Die kwarte is ewe groot; altesaam is drie kwarte ingekleur."},
  "practise-procedure":{title:"Kies 'n gemene noemer",explain:"Kies 'n noemer waarin albei noemers presies kan deel. Vermenigvuldig die teller en noemer met dieselfde faktor. Tel die nuwe tellers bymekaar of trek hulle van mekaar af; behou die gemene noemer. Kyk of jou antwoord sin maak.",worked:"3/4 − 1/8 = 6/8 − 1/8 = 5/8. Kontroleer: 5/8 + 1/8 = 6/8."},
  "strengthen-application":{title:"Van 'n situasie na wiskunde",explain:"Bepaal wat die hele of eenheid is. Besluit of hoeveelhede saamgevoeg word of een weggeneem word. Skryf 'n getalsin, gebruik ewe groot dele en kyk of jou antwoord by die vraag en eenheid pas.",worked:"'n Tou is 3/4 meter lank. Sny 1/8 meter af. Die oorblywende lengte is 6/8 − 1/8 = 5/8 meter."}
 }
};
function story(c:Case,l:Lang){
 const contexts={
  baseline:l==="en"?["A jug contains","litre of water","litre"]:["'n Beker bevat","liter water","liter"],
  guided:l==="en"?["A ribbon measures","metre","metre"]:["'n Lint is","meter lank","meter"],
  immediate:l==="en"?["A container holds","litre of paint","litre"]:["'n Houer bevat","liter verf","liter"],
  day7:l==="en"?["A length of string measures","metre","metre"]:["'n Stuk tou is","meter lank","meter"],
  day21:l==="en"?["A bag contains","kilogram of flour","kilogram"]:["'n Sak bevat","kilogram meel","kilogram"]
 };
 const [start,unit,u]=contexts[c.phase];
 if(l==="en")return start+" "+c.a+" "+unit+". "+(c.op==="+"?"Add ":"Remove ")+c.b+" "+u+". What is the total now, in "+u+"s?";
 return start+" "+c.a+" "+unit+". "+(c.op==="+"?"Voeg ":"Verwyder ")+c.b+" "+u+(c.op==="+"?" by.":".")+" Hoeveel is daar nou, in "+u+"?";
}
export function interventionBank(){
 return tracks.flatMap(track=>(["en","af"] as const).flatMap(language=>{
  const items=cases.map(c=>{
   const concept=track==="teach-concept",symbol=c.op==="-"?"−":"+";
   const expression=c.a+" "+symbol+" "+c.b;
   const prompt=concept?(language==="en"?"Rewrite both fractions with denominator "+c.common+"; choose the equivalent expression.":"Skryf albei breuke met noemer "+c.common+"; kies die ekwivalente getalsin.")+" "+expression:
    track==="practise-procedure"?expression+" = ?":story(c,language);
   // Concept probe asks for unit-preserving conversion, not an explanation of the child's thought.
   // The fixed distractors preserve a wrong transformation; no named misconception mapping.
   const [a,b]=[c.a,c.b].map(s=>s.split("/").map(Number));
   const wrong=a[0]+"/"+c.common+" "+c.op+" "+b[0]+"/"+c.common;
   const wrong2=(a[0]*c.common/a[1]+1)+"/"+c.common+" "+c.op+" "+(b[0]*c.common/b[1])+"/"+c.common;
   const labels=[c.converted,wrong,wrong2];
   const offset=cases.indexOf(c)%3;
   const choices=concept?[...labels.slice(offset),...labels.slice(0,offset)].map((label,i)=>({key:"option-"+(i+1),label})):[];
   const item={id:track+"-"+c.id+"-"+language,caseId:c.id,track,language,phase:c.phase,skill:"FR6-ADDSUB",
    family:c.op==="+"?"add-related":"subtract-related",prompt,choices,answer:concept?choices.find(x=>x.label===c.converted)!.key:c.answer,
    answerValue:concept?c.converted:c.answer,operands:[c.a,c.b],operation:c.op,
    reviewStatus:"unapproved-draft",assessmentConstruct:concept?"unit-conversion-recognition":track==="practise-procedure"?"symbolic-computation":"contextual-computation"};
   return {...item,fingerprint:sha(item)};
  });
  return {track,language,skill:"FR6-ADDSUB",lesson:{...texts[language][track],reviewStatus:"unapproved-draft"},items};
 }));
}
type Item=ReturnType<typeof interventionBank>[number]["items"][number];
type Outcome="correct"|"incorrect"|"invalid"|"not-sure"|"unanswered";
type Response={kind:"answer";raw:string}|{kind:"not-sure"}|{kind:"unanswered"};
type Attempt={kind:"response";id:string;day:number;itemId:string;fingerprint:string;response:Response;assistance:Observation["assistance"];attempt:number};
type Event=Attempt|{kind:"lesson-complete";id:string;day:number};
type Fixture={scope:EvidenceScope;rows:readonly Observation[];reviews:readonly Review[];contrasts?:readonly ContrastReview[]};
function mark(item:Item,r:Response):Outcome{
 if(r.kind==="not-sure"||r.kind==="unanswered")return r.kind;
 if(r.kind!=="answer"||typeof r.raw!=="string")throw Error("Invalid response");
 if(item.choices.length)return !item.choices.some(c=>c.key===r.raw)?"invalid":r.raw===item.answer?"correct":"incorrect";
 const x=parseDraftFraction(r.raw),y=parseDraftFraction(item.answer);
 if(!y)throw Error("Invalid key");if(!x)return "invalid";
 return x.n*y.d===y.n*x.d?"correct":"incorrect";
}
/** Replays an ordered fixture trace, never persists or activates it. Days are explicit integer
 * fixture days, not a production calendar. Baseline and immediate on day 0; delayed windows
 * start at 7/21 days after lesson completion. Late checks remain distinguishable. */
export function rehearseTeachingCycle(fixture:Fixture,events:readonly Event[]){
 const {scope,rows,reviews,contrasts}=fixture;
 if(scope.eligibleSkills.length!==1||scope.eligibleSkills[0]!=="FR6-ADDSUB")throw Error("Single skill fixture only");
 const policy=evaluateFixturePolicy(scope,rows,reviews,contrasts);
 const proposed=policy.findings[0].action as Action;
 const track=tracks.find(t=>t===proposed);
 if(!track)return {status:"deferred",proposed,records:[],nextPhase:null,learningProven:false,retentionConfirmed:false,releaseAllowed:false,teachingAllowed:false};
 const bank=interventionBank().find(b=>b.track===track&&b.language===scope.language)!;
 const baselineFingerprints=new Set(rows.map(r=>r.fingerprint));
 if(bank.items.some(i=>baselineFingerprints.has(i.fingerprint)))throw Error("Prior diagnostic item reused");
 const records:{eventId:string;itemId:string;phase:Phase;day:number;outcome:Outcome;eligible:boolean;assistance:Observation["assistance"];timing:"on-day"|"late"}[]=[];
 const ids=new Set<string>(),seen=new Set<string>();let index=0,lessonDay:number|null=null,lastDay=-1;
 const phaseItems=(p:Phase)=>bank.items.filter(i=>i.phase===p);
 const complete=(p:Phase)=>phaseItems(p).every(i=>seen.has(i.id));
 for(const e of events){
  if(!e.id||ids.has(e.id)||!Number.isSafeInteger(e.day)||e.day<0||e.day<lastDay)throw Error("Invalid event order or ID");
  ids.add(e.id);lastDay=e.day;
  if(e.kind==="lesson-complete"){
   if(index!==1||lessonDay!==null||!complete("guided")||e.day!==0)throw Error("Lesson completion out of order");
   lessonDay=e.day;index=2;continue;
  }
  if(e.kind!=="response")throw Error("Unknown event");
  const item=bank.items.find(i=>i.id===e.itemId&&i.fingerprint===e.fingerprint);
  if(!item||item.phase!==phases[index]||seen.has(item.id))throw Error("Wrong phase, stale or repeated item");
  if(e.attempt!==1||!["none","hint","worked-example","answer-shown","unknown"].includes(e.assistance))throw Error("Invalid attempt or assistance");
  const target=item.phase==="day7"?7:item.phase==="day21"?21:0;
  if(item.phase==="baseline"||item.phase==="guided"||item.phase==="immediate"){
   if(e.day!==0)throw Error("Immediate cycle must be day zero");
  }else{
   if(lessonDay===null||e.day<lessonDay+target)throw Error("Delayed assessment too early");
   if(item.phase==="day7"&&e.day>=lessonDay+21)throw Error("Day7 window missed; no substitution or compressed checks");
  }
  const outcome=mark(item,e.response);
  const eligible=item.phase!=="guided"&&e.assistance==="none"&&(outcome==="correct"||outcome==="incorrect");
  records.push({eventId:e.id,itemId:item.id,phase:item.phase,day:e.day,outcome,eligible,assistance:e.assistance,timing:e.day===target?"on-day":"late"});
  seen.add(item.id);
  if(item.phase==="baseline"&&complete("baseline"))index=1;
  if(item.phase==="immediate"&&complete("immediate"))index=3;
  if(item.phase==="day7"&&complete("day7"))index=4;
  if(item.phase==="day21"&&complete("day21"))index=5;
 }
 const phaseSummary=phases.map(phase=>{
  const r=records.filter(x=>x.phase===phase),usable=r.filter(x=>x.eligible);
  return {phase,expected:2,observed:r.length,eligible:usable.length,correct:usable.filter(x=>x.outcome==="correct").length,
   wrong:usable.filter(x=>x.outcome==="incorrect").length,completeIndependent:usable.length===2,late:r.some(x=>x.timing==="late")};
 });
 const b=phaseSummary[0],p=phaseSummary[2];
 const descriptiveChange=b.completeIndependent&&p.completeIndependent?p.correct-b.correct:null;
 return {status:index===5?"trace-complete":"trace-incomplete",proposed,track,records,phaseSummary,
  nextPhase:phases[index]??null,lessonDay,descriptiveChange,learningProven:false,retentionConfirmed:false,
  masteryConfirmed:false,releaseAllowed:false,teachingAllowed:false,productionScheduleCreated:false};
}
