// Review-only authoring validation. No application, server or learner data.
const {test}=require("node:test");
const a=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const files=["fr-001.numerator-denominator-review-1.json","fr-002.equal-parts-review-1.json","fr-003.compare-review-1.json","fr-004.equivalence-review-1.json"];
const drafts=files.map(f=>require("./"+f));
const original=fs.readFileSync(path.join(__dirname,"../mtl4a-foundations.html"),"utf8");
const lessons=JSON.parse(original.slice(original.indexOf("const lessons=")+14,original.indexOf(";\nconst words=")));
const registry=require("../fractions.json");
const unique=xs=>a.equal(new Set(xs).size,xs.length,"duplicate identity");
const bi=x=>{a.deepEqual(Object.keys(x).sort(),["af","en"]);for(const l of ["en","af"])a.ok(typeof x[l]==="string"&&x[l].trim());};
const indices=(v,n)=>{a.ok(Array.isArray(v));unique(v);a.ok(v.every(i=>Number.isInteger(i)&&i>=0&&i<n));};
const routes=f=>f.action.kind==="choose"?[f.action.onCorrect,f.action.onOther]:f.action.kind==="finishTeaching"?[]:[f.action.to];
const fval=s=>{const m=/^(\d+)\/([1-9]\d*)$/.exec(s);a.ok(m);return m.slice(1).map(BigInt);};
const sameFraction=(s,n,d)=>{const [x,y]=fval(s);a.equal(x*BigInt(d),y*BigInt(n));};
function answer(t){
 const f=t.facts;
 if(t.demand==="part-of-whole")sameFraction(t.answer,f.selected,f.total);
 else if(t.demand==="part-of-set")sameFraction(t.answer,f.selected,f.selected+f.other);
 else if(t.demand==="equal-share-check")a.equal(t.answer,f.equal?"yes":"no");
 else if(t.demand==="compare-greater"){
  const [[n,d],[x,y]]=f.operands.map(fval);a.notEqual(n*y,x*d);const v=n*y>x*d?[n,d]:[x,y];sameFraction(t.answer,...v);
 }else if(t.demand==="equivalent-numerator"){a.ok(/^\d+$/.test(t.answer));a.equal(BigInt(t.answer)*BigInt(f.denominator),BigInt(f.numerator)*BigInt(f.targetDenominator));}
 else a.fail("unknown task demand");
}
function validate(d){
 a.equal(d.schema,"mtl.authoring/0.3");a.equal(d.releaseAllowed,false);
 a.ok(registry.entries.find(e=>e.id===d.struggleId).skills.includes(d.skillId));
 unique(d.tasks.map(t=>t.id));unique(d.frames.map(f=>f.id));
 const tasks=new Map(d.tasks.map(t=>[t.id,t])),frames=new Map(d.frames.map(f=>[f.id,f]));
 for(const t of d.tasks){bi(t.prompt);if(["independent","historical"].includes(t.role))answer(t);else a.ok(["worked","guided"].includes(t.role)&&t.demand==="teaching-scenario");}
 a.deepEqual(d.independentTasks,d.tasks.filter(t=>t.role==="independent").map(t=>t.id));
 a.deepEqual(d.historicalTasks,d.tasks.filter(t=>t.role==="historical").map(t=>t.id));
 for(const f of d.frames){
  a.ok(["worked","guided"].includes(tasks.get(f.task)?.role));a.ok(["teaching","guided"].includes(f.mode));
  a.equal(f.questionKind,f.action.kind==="choose"?"guided-question":"none");a.equal(f.chalkPolicy,"manual");bi(f.look);bi(f.action.label);
  const targets=[],pieces=[];for(const p of f.prompt){bi(p.text);targets.push(p.id);}
  for(const m of f.math){targets.push(m.id);if(m.symbol===undefined){a.ok(typeof m.n==="string"&&typeof m.d==="string");targets.push(m.id+".n",m.id+".d");}for(const c of m.components??[])targets.push(c.id);}
  for(const o of f.objects){
   bi(o.label);targets.push(o.id);
   if(o.kind==="partition"){a.equal(o.whole,"equal-length-unit");a.ok(Number.isInteger(o.parts)&&o.parts>0);a.equal(o.slots.length,o.parts);indices(o.selectedIndices,o.parts);}
   else if(o.kind==="unequalPartition"){a.equal(o.whole,"equal-length-unit");a.equal(o.slots.length,2);a.equal(o.widthUnits.length,2);a.ok(o.widthUnits.every(n=>Number.isInteger(n)&&n>0));a.equal(o.widthUnits.reduce((x,y)=>x+y,0),o.totalUnits);if(o.selectedIndices)indices(o.selectedIndices,2);}
   else if(o.kind==="counters"){a.equal(o.whole,"one-tray");unique(o.items.map(i=>i.id));a.ok(o.items.every(i=>i.shape==="circle"&&i.color==="red"||i.shape==="square"&&i.color==="blue"));unique(o.selectedIds);a.ok(o.selectedIds.every(i=>o.items.some(x=>x.id===i)));targets.push(...o.items.map(i=>i.id));pieces.push(...o.items.map(i=>i.id));continue;}
   else a.fail("unsupported object");
   a.ok(o.slots.every(i=>typeof i==="string"&&i));pieces.push(...o.slots);targets.push(...o.slots.map((_,i)=>o.id+".part."+i));
  }
  unique(targets);unique(pieces);
  const used=[];for(const g of f.attention){a.ok(["focus","hold","clue"].includes(g.role));bi(g.why);a.ok(g.targets.length);for(const k of g.targets){a.ok(targets.includes(k),"dangling target "+k);used.push(k);}}unique(used);
  const act=f.action;
  for(const dst of routes(f))a.ok(frames.has(dst));
  if(act.kind==="choose"){unique(act.choices.map(c=>c.id));for(const c of act.choices)bi(c.label);a.ok(act.choices.some(c=>c.id===act.correct));}
  for(const dst of routes(f)){
   const dest=frames.get(dst),obs=structuredClone(f.objects);
   const get=id=>{const o=obs.find(x=>x.id===id);a.ok(o);return o;};
   if(act.kind==="newExample"){a.notEqual(f.task,dest.task);continue;}
   a.equal(f.task,dest.task,"silent scenario change");
   if(act.kind==="splitAll"){
    unique(act.splits.map(s=>s.object));for(const s of act.splits){
     const o=get(s.object);a.equal(o.kind,"partition");a.ok(Number.isInteger(s.factor)&&s.factor>1);
     a.deepEqual(s.lineage.map(x=>x.parentId),o.slots);
     const child=s.lineage.flatMap(x=>{a.equal(x.childIds.length,s.factor);return x.childIds;});unique(child);a.ok(child.every(i=>!pieces.includes(i)));
     const old=o.parts,selected=o.selectedIndices.length;o.parts*=s.factor;o.slots=child;o.selectedIndices=o.selectedIndices.flatMap(i=>Array.from({length:s.factor},(_,j)=>i*s.factor+j));a.equal(o.selectedIndices.length*old,selected*o.parts);
    }
    for(const s of act.selectionAfter??[]){const o=get(s.object);indices(s.indices,o.parts);o.selectedIndices=s.indices;}
   }else if(act.kind==="selectParts"){const o=get(act.object);a.equal(o.kind,"partition");indices(act.indices,o.parts);o.selectedIndices=act.indices;}
   else if(act.kind==="selectCounters"){const o=get(act.object);a.equal(o.kind,"counters");unique(act.ids);a.ok(act.ids.every(i=>o.items.some(x=>x.id===i)));o.selectedIds=act.ids;}
   else if(act.kind==="repartition"){const o=get(act.object);a.equal(o.kind,"unequalPartition");a.equal(o.totalUnits,act.totalUnits);a.ok(act.boundaryUnits>0&&act.boundaryUnits<act.totalUnits);indices(act.selectIndices,2);o.widthUnits=[act.boundaryUnits,act.totalUnits-act.boundaryUnits];o.selectedIndices=act.selectIndices;}
   else a.ok(["choose","continue"].includes(act.kind));
   a.deepEqual(dest.objects,obs,"unauthorised geometry, selection or identity change");
  }
 }
 const reached=new Set();let complete=0;
 function walk(id,trail=[]){a.ok(!trail.includes(id),"cycle");const f=frames.get(id);a.ok(f);reached.add(id);const r=routes(f);if(!r.length){a.equal(f.action.kind,"finishTeaching");complete++;}else for(const to of r)walk(to,[...trail,id]);}
 walk(d.entryFrame);a.equal(reached.size,d.frames.length);return complete;
}
function view(f,l){
 a.ok(["en","af"].includes(l));
 const act=f.action;
 const action={id:act.id,kind:act.kind,label:act.label[l]};
 for(const k of ["splits","selectionAfter","object","indices","ids","boundaryUnits","totalUnits","selectIndices"])if(k in act)action[k]=structuredClone(act[k]);
 if(act.kind==="choose")action.choices=act.choices.map(c=>({id:c.id,label:c.label[l]}));
 return {frameId:f.id,locale:l,mode:f.mode,questionKind:f.questionKind,look:f.look[l],prompt:f.prompt.map(p=>({id:p.id,text:p.text[l]})),math:structuredClone(f.math),objects:f.objects.map(o=>({...structuredClone(o),label:o.label[l]})),attention:f.attention.map(g=>({role:g.role,targets:g.targets,why:g.why[l]})),action};
}
for(const [i,d] of drafts.entries()){
 test(d.struggleId+" all frames and routes",()=>a.equal(validate(d),[16,32,32,16][i]));
 test(d.struggleId+" preserves source independent tasks and guided choices",()=>{
  const orig=lessons[i];a.deepEqual(d.independentTasks.map(id=>{const t=d.tasks.find(t=>t.id===id);return {prompt:t.prompt,answer:t.answer,format:t.responseFormat==="fraction-equivalent"?"fraction":t.responseFormat};}),orig.independent);
  for(const s of orig.steps){const f=d.frames.find(f=>f.id===s.id);a.ok(f);if(s.choices.length>1){a.equal(f.action.kind,"choose");a.equal(f.action.correct,s.correct);a.deepEqual(f.action.choices,s.choices);}}
 });
}
test("localised views keep identical geometry and target identities without private keys",()=>{for(const d of drafts)for(const f of d.frames){
 const en=view(f,"en"),af=view(f,"af");
 a.deepEqual(en.math,af.math);a.deepEqual(en.objects.map(({label,...x})=>x),af.objects.map(({label,...x})=>x));a.deepEqual(en.attention.map(g=>[g.role,g.targets]),af.attention.map(g=>[g.role,g.targets]));
 for(const v of [en,af]){for(const k of ["correct","to","onCorrect","onOther"])a.ok(!(k in v.action));a.ok(!("tasks" in v)&&!("frames" in v));}
}});
test("FR-001 all chocolate pieces exist before selection; three of four selected",()=>{const d=drafts[0];const o=id=>d.frames.find(f=>f.id===id).objects[0];a.equal(o("denominator").slots.length,4);a.equal(o("denominator").selectedIndices.length,0);a.deepEqual(o("numerator").selectedIndices,[0,1,2]);});
test("FR-002 unequal widths remain whole and selection does not remove counters",()=>{const d=drafts[1],o=id=>d.frames.find(f=>f.id===id).objects[0];a.deepEqual(o("unequal").widthUnits,[1,3]);a.deepEqual(o("fair").widthUnits,[2,2]);a.deepEqual(o("total").items,o("part").items);a.equal(o("part").items.length,8);a.equal(o("part").selectedIds.length,3);});
test("FR-003 equal wholes and different-numerator counterexample; two historical tasks kept distinct",()=>{const d=drafts[2],o=id=>d.frames.find(f=>f.id===id).objects;const [x,y]=o("different-top");a.ok(x.parts>y.parts&&x.selectedIndices.length*y.parts>y.selectedIndices.length*x.parts);a.equal(d.historicalTasks.length,2);a.ok(d.historicalTasks.every(id=>!d.independentTasks.includes(id)));});
test("FR-004 every selected AND unselected piece has explicit split lineage",()=>{const d=drafts[3];for(const id of ["half","split-again"]){const f=d.frames.find(f=>f.id===id);a.equal(f.action.splits[0].lineage.length,f.objects[0].parts);a.ok(f.objects[0].selectedIndices.length<f.objects[0].parts);}const o=d.frames.find(f=>f.id==="same").objects[0];a.equal(o.parts,8);a.equal(o.selectedIndices.length,4);});
for(const [name,i,mutate] of [
 ["wrong independent answer",0,d=>d.tasks.find(t=>t.role==="independent").answer="8/3"],
 ["missing language",0,d=>delete d.frames[0].look.af],
 ["unmapped target",1,d=>d.frames[0].attention[0].targets.push("absent")],
 ["changed whole",1,d=>d.frames.find(f=>f.id==="fair").objects[0].widthUnits=[1,2]],
 ["removed counter",1,d=>d.frames.find(f=>f.id==="part").objects[0].items.pop()],
 ["invalid split lineage",3,d=>d.frames[0].action.splits[0].lineage.pop()],
 ["lost selected amount",3,d=>d.frames.find(f=>f.id==="counts").objects[0].selectedIndices=[0]],
 ["unreachable frame",2,d=>d.frames.push({...structuredClone(d.frames[0]),id:"orphan"})],
 ["duplicate task identity",2,d=>d.tasks.push(d.tasks[0])],
 ["silent scenario change",2,d=>d.frames.find(f=>f.id==="check-new-example").action.kind="continue"]
])test("reject "+name,()=>{const d=structuredClone(drafts[i]);mutate(d);a.throws(()=>validate(d));});
