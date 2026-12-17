// Private, offline authoring compiler. Not a runtime API or learner bundle.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const a=require("node:assert/strict");
const PIN={
 "fr-001.numerator-denominator-review-1.json":"4e3d4addb9126a42830d97c0e3e8634d63214520",
 "fr-002.equal-parts-review-1.json":"d6c2c385f4a7ae1d95f4732b1908bfc570e0cda0",
 "fr-003.compare-review-1.json":"595d8b879c6752ac30263200c6851aedc61f5354",
 "fr-004.equivalence-review-1.json":"03129e256eb2300d37b1417afea5fc38363ccc03",
 "fr-005.pizza-review-1.json":"a73070581a84cc988b3a0bb8bef1f676dee5c1b1",
 "fr-006.scissors-review-2.json":"b5085bc7b099308a32fb1b73ee00ae36a7dbd54a",
 "fr-007.mixed-numbers-review-1.json":"c6f92256e7d5ad2c8593853b963667cf741e2789",
 "fr-008.fractions-of-quantities-review-1.json":"0d69ada49e60d2ee67b9486713202cac672ad20c",
 "fr-009.number-line-review-1.json":"568172357396b638212aea52e35ceda61177f5d9",
 "fr-010.word-problems-review-1.json":"69a75054db2acc12696e9d2259bc5ec4903722df",
 "fr-011.percentages-review-1.json":"b96b9510d16bcab8ec1c9af8319b943e4ae4b9eb"
};
const C=structuredClone;
const B=(en,af)=>({en,af});
const seq=n=>Array.from({length:n},(_,i)=>i);
const blob=b=>crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
function sources(){
 return Object.entries(PIN).map(([file,sha])=>{
  const b=fs.readFileSync(path.join(__dirname,file));a.equal(blob(b),sha,"source changed "+file);
  return {file,sha,draft:JSON.parse(b)};
 });
}
function scissors(o,f){
 const prefix=f.task.includes("5-6")?"worked":"guided";
 const label={remaining:B("Ribbon remaining","Lint wat oorbly"),reference:B("Measuring reference","Meetstrook"),tray:B("Removed pieces","Weggeneemde dele")}[o.id];
 a.ok(label);
 const start=prefix==="worked"?5:3,base=prefix==="worked"?3:2;
 return {...o,label,slots:seq(o.parts).map(i=>{
  if(!o.occupied.includes(i))return null;
  if(o.id==="remaining")return prefix+".piece."+i;
  if(o.id==="tray")return prefix+".piece."+(start-1-i);
  return prefix+".reference"+(o.parts===base?"":("."+i));
 })};
}
function object(o,f,comparison=false){
 const usage=comparison?"comparison":o.id==="reference"?"reference":o.kind==="partition"||o.kind==="unequalPartition"?"selection":o.kind==="groups"||o.kind==="counters"||o.kind==="hundredGrid"?"selection":o.kind==="numberLine"?"coordinate":"inventory";
 if(o.occupied)o=scissors(o,f);
 const common={id:o.id,label:C(o.label),usage};
 if(["bar","sector","liquid","partition","unequalPartition"].includes(o.kind)){
  const geometry=o.kind==="sector"?"sector":o.kind==="liquid"?"liquid":"strip";
  const widths=o.kind==="unequalPartition"?o.widthUnits:seq(o.parts).map(()=>1);
  return {...common,kind:"pieces",geometry,whole:o.whole,weights:[...widths],slots:[...o.slots],selectedIndices:[...(o.selectedIndices??[])]};
 }
 if(o.kind==="groups")return {...common,kind:"groups",unit:o.unit,unitValue:o.unitValue,groups:C(o.groups),selectedGroupIds:[...o.selectedGroupIds]};
 if(o.kind==="counters")return {...common,kind:"counters",whole:o.whole,items:C(o.items),selectedIds:[...o.selectedIds]};
 if(o.kind==="numberLine")return {...common,kind:"numberLine",start:o.start,end:o.end,intervals:o.intervals,marks:C(o.marks)};
 if(o.kind==="hundredGrid")return {...common,kind:"grid",rows:o.rows,columns:o.columns,cells:[...o.cells],selectedIds:[...o.selectedIds]};
 a.fail("unknown object kind "+o.kind);
}
function slot(objects,address){const m=/^(.+)\.part\.(\d+)$/.exec(address);a.ok(m);const o=objects.find(x=>x.id===m[1]);a.ok(o?.kind==="pieces");const index=Number(m[2]);a.ok(index<o.slots.length);return {objectId:o.id,index,pieceId:o.slots[index]};}
function actionFor(f,objects){
 const x=f.action,kind=x.kind;let op,route;
 if(kind==="choose"){op={kind:"choose",choices:x.choices.map((c,i)=>({id:"option-"+(i+1),label:C(c.label)}))};const correct=x.choices.findIndex(c=>c.id===x.correct);a.ok(correct>=0);route={kind:"choice",correctOptionId:op.choices[correct].id,onCorrect:x.onCorrect,onOther:x.onOther};}
 else if(kind==="finishTeaching"){op={kind:"finishTeaching"};route={kind:"finish"};}
 else {
  route={kind:"next",frameId:kind==="moveOne"?x.nextFrame:x.to};
  if(kind==="moveOne"){
   const from=slot(objects,x.from),to=slot(objects,x.to);a.ok(from.pieceId&&to.pieceId===null);if(x.pieceId!==undefined)a.equal(x.pieceId,from.pieceId);
   op={kind:"movePiece",pieceId:from.pieceId,source:{objectId:from.objectId,index:from.index},destination:{objectId:to.objectId,index:to.index}};
  }else if(kind==="split"||kind==="splitAll"){
   const splits=kind==="splitAll"?x.splits:[{object:x.object,factor:x.factor,lineage:x.lineage}];
   op={kind:"splitParts",splits:splits.map(s=>{
    const o=objects.find(o=>o.id===s.object);a.ok(o?.kind==="pieces");
    const lineage=s.lineage??o.slots.filter(Boolean).map(parentId=>({parentId,childIds:seq(s.factor).map(i=>parentId+"."+i)}));
    return {objectId:s.object,factor:s.factor,lineage:C(lineage)};
   }),selectionAfter:C((x.selectionAfter??[]).map(s=>({objectId:s.object,indices:s.indices})))};
  }else if(kind==="selectParts"||kind==="selectCells"||kind==="selectCounters"||kind==="selectGroup"){
   const type={selectParts:"positions",selectCells:"cells",selectCounters:"counters",selectGroup:"groups"}[kind];
   op={kind:"select",objectId:x.object,selectionType:type,selectionMode:kind==="selectGroup"?"add":"replace",values:C(kind==="selectGroup"?[x.groupId]:x.indices??x.ids)};
  }else if(kind==="regroup")op={kind:"regroup",objectId:x.object,groups:C(x.groups)};
  else if(kind==="repartition")op={kind:"repartition",objectId:x.object,weights:[x.boundaryUnits,x.totalUnits-x.boundaryUnits],selectedIndices:C(x.selectIndices)};
  else if(kind==="refineLine")op={kind:"refineLine",objectId:x.object,intervals:x.intervals,addMarks:C(x.addMarks),updateLabels:C(x.updateLabels??[])};
  else if(kind==="continue"||kind==="newExample")op={kind};
  else a.fail("unknown action "+kind);
 }
 return {action:{id:x.id,label:C(x.label),...op},route};
}
function taskFor(t){
 const facts=C(t.facts??(t.operands?{operation:t.operation,operands:t.operands}:{}));
 const responseFormat=t.responseFormat??null;
 const formats=["fraction-equivalent","mixed-or-equivalent-fraction","integer","yes-no",null];a.ok(formats.includes(responseFormat));
 const input=responseFormat===null?"none":responseFormat==="yes-no"?"yes-no":responseFormat==="integer"?"integer":responseFormat==="mixed-or-equivalent-fraction"?"mixed-or-fraction":"fraction";
 return {id:t.id,role:t.role,demand:t.demand,facts,prompt:C(t.prompt),response:responseFormat===null?null:{input,acceptance:responseFormat,answer:t.answer},canonicalStatus:"candidate-only"};
}
function normalize({file,sha,draft:d}){
 a.ok(Object.hasOwn(PIN,file)&&PIN[file]===sha);
 const frames=d.frames.map(f=>{
  const models=f.objects.map(o=>object(o,f)),comparison=(f.comparisonObjects??[]).map(o=>object(o,f,true));
  const {action,route}=actionFor(f,models);
  // Explicitly name visual elicitation; never present it as an unrevealed prediction.
  const elicitation=f.questionKind==="prediction"?(models.length||f.math.length?"visual-prediction":"neutral-prediction"):f.questionKind==="guided-question"?"scaffolded":"instruction";
  // Neutral question text already asks the prediction. The private look is deliberately not sent.
  const presentation=f.presentation==="comparison-only"?"comparison":"models";
  // A continue to a new teaching task is a scenario transition, not a physical change.
  const target=route.kind==="next"?d.frames.find(x=>x.id===route.frameId):null;
  if(action.kind==="continue"&&target&&target.task!==f.task)action.kind="newExample";
  return {id:f.id,stepId:f.stepId,taskId:f.task,mode:f.mode,moment:f.moment,elicitation,assistance:"teaching",chalkPolicy:"manual",look:C(f.look),prompt:C(f.prompt),math:C(f.math),models,comparison,presentation,attention:C(f.attention),action,route};
 });
 return {schema:"mtl.review-authoring/1",source:{file,blob:sha,schema:d.schema,lessonRevision:d.lessonRevision},struggleId:d.struggleId,lessonId:d.lessonId,revision:d.lessonRevision+"+unified.1",skill:{legacyCode:d.skillId,stableKey:null,status:"CRA-mapping-pending"},releaseAllowed:false,entryFrame:d.entryFrame,tasks:d.tasks.map(taskFor),independentTaskIds:[...d.independentTasks],historicalTaskIds:[...(d.historicalTasks??[])],frames};
}
function compile(){return {schema:"mtl.review-library/1",releaseAllowed:false,lessons:sources().map(normalize)};}
const localized=(v,l)=>{a.ok(v&&typeof v[l]==="string"&&v[l].trim());return v[l];};
// Renderer review envelope; deliberately not the agreed wire schema or an auth boundary.
function projectFrame(lesson,frameId,locale){
 a.ok(["en","af"].includes(locale));a.equal(lesson.releaseAllowed,false);
 const f=lesson.frames.find(f=>f.id===frameId);a.ok(f,"unknown frame");
 const base={schema:"mtl.review-frame/1",reviewOnly:true,lessonId:lesson.lessonId,lessonRevision:lesson.revision,struggleId:lesson.struggleId,frameId:f.id,stepId:f.stepId,locale,mode:f.mode,elicitation:f.elicitation,assistance:"teaching",chalkPolicy:"manual",prompt:f.prompt.map(p=>({id:p.id,text:localized(p.text,locale)}))};
 const x=f.action,action={...C(x),label:localized(x.label,locale)};
 if(x.kind==="choose")action.choices=x.choices.map(c=>({id:c.id,label:localized(c.label,locale)}));
 if(f.elicitation==="neutral-prediction"){a.equal(x.kind,"choose");a.equal(f.models.length+f.comparison.length+f.math.length+f.attention.length,0);return {...base,input:"choice",action};}
 return {...base,moment:f.moment,look:localized(f.look,locale),math:C(f.math),models:(f.presentation==="comparison"?f.comparison:f.models).map(o=>({...C(o),label:localized(o.label,locale)})),attention:f.attention.map(g=>({role:g.role,targets:[...g.targets],why:localized(g.why,locale)})),action};
}
function projectIndependent(lesson,taskId,locale){
 a.ok(["en","af"].includes(locale));a.equal(lesson.releaseAllowed,false);a.ok(lesson.independentTaskIds.includes(taskId));
 const t=lesson.tasks.find(t=>t.id===taskId);a.equal(t.role,"independent");
 return {schema:"mtl.review-independent/1",reviewOnly:true,lessonId:lesson.lessonId,lessonRevision:lesson.revision,taskId:t.id,locale,mode:"independent",input:t.response.input,prompt:localized(t.prompt,locale)};
}
module.exports={sources,normalize,compile,projectFrame,projectIndependent};
if(require.main===module){
 const library=compile();
 if(process.argv[2]==="--summary")console.log(JSON.stringify({schema:library.schema,lessons:library.lessons.length,frames:library.lessons.reduce((n,l)=>n+l.frames.length,0),independentTasks:library.lessons.reduce((n,l)=>n+l.independentTaskIds.length,0)},null,2));
 else if(process.argv[2]==="--private-json")console.log(JSON.stringify(library,null,2));
 else a.fail("use --summary or --private-json (private authoring material; never bundle)");
}
