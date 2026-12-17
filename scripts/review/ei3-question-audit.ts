import {createHash} from "node:crypto";
import {mkdirSync,writeFileSync} from "node:fs";
import diagnostics from "../../data/diagnostics/grade6_fractions.json";
import {generateDx,markDx,isGeneratorKey,type DxQuestion} from "@/diagnosis/generators";
import {RETIRED_FORMS} from "@/diagnosis/retired-forms";
import {messagesFor} from "@/i18n";
import {seededRng} from "@/practice/numbers";
import {SKILLS} from "@/learning/first-day/ei3-cognitive-evidence";
const seedCount=128;
const forms=diagnostics.items.filter(i=>SKILLS.some(s=>s===i.skill));
const active=forms.filter(i=>!(i.generator in RETIRED_FORMS));
const digest=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const numbers=(q:DxQuestion)=>[...(q.prompt.match(/\d+/g)??[]),...(q.type==="multiple_choice"?q.choices.flatMap(c=>c.label.match(/\d+/g)??[]):[])];
const wrongMap=(q:DxQuestion)=>Object.entries(q.wrong).filter(([,code])=>!!code).sort(([a],[b])=>a.localeCompare(b));
const projection=(q:DxQuestion)=>({type:q.type,answer:q.answer,wrong:wrongMap(q),numbers:numbers(q),choiceKeys:q.type==="multiple_choice"?q.choices.map(c=>c.key):[],visual:q.visual??null});
const corpus=[];
const summary=[];
for(const item of active){
 if(!isGeneratorKey(item.generator))throw Error("Missing generator "+item.generator);
 const rows=[];
 for(let seed=1;seed<=seedCount;seed++){
  const en=generateDx(item.generator,item.params,seededRng(seed),messagesFor("en"));
  const af=generateDx(item.generator,item.params,seededRng(seed),messagesFor("af"));
  const parity=JSON.stringify(projection(en))===JSON.stringify(projection(af));
  for(const [language,q] of [["en",en],["af",af]] as const){
   const right=markDx(q,q.answer);
   const correctKeyOK=right.ok&&right.correct&&right.misconception===null;
   const predictions=wrongMap(q);
   const wrongKeysOK=predictions.every(([raw,code])=>{const result=markDx(q,raw);return result.ok&&!result.correct&&result.misconception===code;});
   const uniqueChoiceKeys=q.type!=="multiple_choice"||new Set(q.choices.map(c=>c.key)).size===q.choices.length;
   const choiceAnswersOK=q.type!=="multiple_choice"||q.choices.every(c=>{const x=markDx(q,c.key);return x.ok&&x.correct===(c.key===q.answer);});
   const row={skill:item.skill,form:item.generator,bankCategory:item.category,language,seed,
    fingerprint:digest([item.skill,item.generator,language,q]),question:q,parity,correctKeyOK,wrongKeysOK,uniqueChoiceKeys,choiceAnswersOK,
    actualCodes:[...new Set(predictions.map(([,code])=>code))].sort(),reviewStatus:"unreviewed"};
   rows.push(row);corpus.push(row);
  }
 }
 const enRows=rows.filter(r=>r.language==="en");
 const freq=(xs:string[])=>Object.fromEntries([...new Set(xs)].sort().map(x=>[x,xs.filter(y=>y===x).length]));
 const fixedChoiceKey=enRows.every(r=>r.question.type==="multiple_choice")&&new Set(enRows.map(r=>r.question.answer)).size===1;
 const signatures=new Map<string,typeof rows[number]>();
 for(const r of rows){
  const key=JSON.stringify([r.language,r.question.type,r.question.type==="multiple_choice"?r.question.choices.length:0,r.question.type==="multiple_choice"?r.question.answer:"constructed",r.actualCodes,!!r.question.visual]);
  if(!signatures.has(key))signatures.set(key,r);
 }
 summary.push({skill:item.skill,form:item.generator,bankCategory:item.category,sampled:rows.length,
  uniqueItems:new Set(rows.map(r=>r.fingerprint)).size,pairedParityFailures:enRows.filter(r=>!r.parity).length,
  keyOrMarkingFailures:rows.filter(r=>!r.correctKeyOK||!r.wrongKeysOK||!r.uniqueChoiceKeys||!r.choiceAnswersOK).length,
  fixedChoiceKey,answerKeys:freq(enRows.filter(r=>r.question.type==="multiple_choice").map(r=>r.question.answer)),
  noActualCode:enRows.filter(r=>!r.actualCodes.length).length,visualItems:enRows.filter(r=>!!r.question.visual).length,
  codeCounts:freq(enRows.flatMap(r=>r.actualCodes)),exampleFingerprints:[...signatures.values()].map(r=>r.fingerprint),reviewStatus:"unreviewed"});
}
const result={source:"5449cceacf1a6dc816aec8bb1fd88863b1617506",forms:forms.length,activeForms:active.length,retiredForms:forms.filter(i=>i.generator in RETIRED_FORMS).map(i=>({skill:i.skill,form:i.generator,reason:RETIRED_FORMS[i.generator]})),
 seedsPerForm:seedCount,pairedSamples:active.length*seedCount,languageSamples:corpus.length,
 distinctFingerprints:new Set(corpus.map(r=>r.fingerprint)).size,
 parityFailures:summary.reduce((s,r)=>s+r.pairedParityFailures,0),keyOrMarkingFailures:summary.reduce((s,r)=>s+r.keyOrMarkingFailures,0),reviewedItems:0,approvedPairs:0,releaseAllowed:false,summary};
mkdirSync("artifacts/ei3-question-audit",{recursive:true});
writeFileSync("artifacts/ei3-question-audit/corpus.json",JSON.stringify(corpus,null,2)+"\n");
writeFileSync("artifacts/ei3-question-audit/summary.json",JSON.stringify(result,null,2)+"\n");
console.log("QUESTION_AUDIT "+JSON.stringify(result));
