// Authoring review only. No server, runtime auth, learner records or delivery API.
const {test}=require("node:test");
const assert=require("node:assert/strict");
const source=require("./fr-006.scissors-review-2.json");
const langs=["en","af"];
const bilingual=v=>{assert.deepEqual(Object.keys(v).sort(),["af","en"]);for(const l of langs)assert(typeof v[l]==="string"&&v[l].trim().length>0);};
const unique=xs=>assert.equal(new Set(xs).size,xs.length,"duplicate identity");
const eq=(a,b)=>assert.deepEqual(a,b);
const fraction=s=>{const m=/^([0-9]+)\/([1-9][0-9]*)$/.exec(s);assert(m,"invalid fraction");return m.slice(1).map(BigInt);};
function validate(d){
 assert.equal(d.schema,"mtl.authoring/0.1");assert.equal(d.releaseAllowed,false);
 assert.equal(d.struggleId,"FR-006");assert.equal(d.skillId,"FR6-ADDSUB");
 unique(d.tasks.map(t=>t.id));unique(d.frames.map(f=>f.id));
 unique(d.tasks.map(t=>JSON.stringify([t.operation,t.operands,t.demand,t.responseFormat])));
 const tasks=new Map(d.tasks.map(t=>[t.id,t])),frames=new Map(d.frames.map(f=>[f.id,f]));
 for(const t of d.tasks){
  bilingual(t.prompt);assert.equal(t.responseFormat,"fraction-equivalent");
  const [[a,b],[c,e]]=t.operands.map(fraction),[n,den]=fraction(t.answer);
  assert(["add","subtract"].includes(t.operation));
  assert.equal((a*e+(t.operation==="add"?1n:-1n)*c*b)*den,n*b*e,"incorrect answer key");
 }
 eq(d.independentTasks,d.tasks.filter(t=>t.role==="independent").map(t=>t.id));
 eq(d.historicalTasks,d.tasks.filter(t=>t.role==="historical").map(t=>t.id));
 const destinations=f=>f.action.kind==="choose"?[f.action.onCorrect,f.action.onOther]:f.action.kind==="finishTeaching"?[]:[f.action.kind==="moveOne"?f.action.nextFrame:f.action.to];
 const expectedScene=f=>Object.fromEntries(f.objects.map(o=>[o.id,o]));
 const address=(s,k)=>{const m=/^([a-z]+)\.part\.(\d+)$/.exec(k);assert(m);const o=s[m[1]],i=Number(m[2]);assert(o&&i<o.parts);return [o,i];};
 for(const f of d.frames){
  assert(["teaching","guided"].includes(f.mode));assert(["look","why","do","check"].includes(f.moment));
  assert(["none","prediction","guided-question"].includes(f.questionKind));assert.equal(f.chalkPolicy,"manual");
  assert(tasks.has(f.task));assert(["worked","guided"].includes(tasks.get(f.task).role));bilingual(f.look);
  const targets=[];
  for(const p of f.prompt){bilingual(p.text);targets.push(p.id);}
  for(const m of f.math){if(m.symbol!==undefined)targets.push(m.id);else{assert(typeof m.n==="string"&&typeof m.d==="string");targets.push(m.id+".n",m.id+".d");for(const c of m.components??[])targets.push(c.id);}}
  const s=expectedScene(f);eq(Object.keys(s).sort(),["reference","remaining","tray"]);
  for(const o of f.objects){
   assert.equal(o.kind,"bar");assert.equal(o.whole,"metre");assert(Number.isInteger(o.parts)&&o.parts>0);unique(o.occupied);
   assert(o.occupied.every(i=>Number.isInteger(i)&&i>=0&&i<o.parts));
   for(let i=0;i<o.parts;i++)targets.push(o.id+".part."+i);
  }
  unique(targets);const attention=[];
  for(const a of f.attention){assert(["focus","hold","clue"].includes(a.role));bilingual(a.why);assert(a.targets.length);for(const k of a.targets){assert(targets.includes(k),"dangling target "+k);attention.push(k);}}
  unique(attention);
  const [[a,b],[c,e]]=tasks.get(f.task).operands.map(fraction);
  assert.equal(s.remaining.parts,s.tray.parts);
  assert.equal(BigInt(s.remaining.occupied.length+s.tray.occupied.length)*b,a*BigInt(s.remaining.parts),"stock not conserved");
  assert.equal(BigInt(s.reference.occupied.length)*e,c*BigInt(s.reference.parts),"reference amount changed");
  bilingual(f.action.label);
  const act=f.action;assert(["continue","choose","split","moveOne","finishTeaching"].includes(act.kind));
  for(const to of destinations(f))assert(frames.has(to),"missing destination");
  if(act.kind==="choose"){unique(act.choices.map(x=>x.id));assert(act.choices.some(x=>x.id===act.correct));for(const x of act.choices)bilingual(x.label);}
  if(f.questionKind==="prediction"){assert.equal(act.kind,"choose");assert.equal(f.attention.length,0);assert.equal(f.math.some(m=>m.components||m.symbol==="×"||m.symbol==="="),false);}
  if(act.kind==="moveOne"){
   const [from,i]=address(s,act.from),[to,j]=address(s,act.to);
   assert(from.occupied.includes(i)&&!to.occupied.includes(j));assert.equal(from.parts,to.parts);assert.notEqual(from.id,to.id);
   assert([from.id,to.id].every(id=>id==="remaining"||id==="tray"));
   assert(f.attention.some(a=>a.role==="focus"&&a.targets.includes(act.from)));
   const dest=expectedScene(frames.get(act.nextFrame));
   for(const id of Object.keys(s)){
    const o=structuredClone(s[id]);if(id===from.id)o.occupied=o.occupied.filter(x=>x!==i);
    if(id===to.id)o.occupied.push(j);o.occupied.sort((a,b)=>a-b);
    eq(dest[id],o);
   }
  }
  if(act.kind==="split"){
   assert.equal(act.object,"reference");assert.equal(act.factor,2);
   const dest=expectedScene(frames.get(act.to));eq(dest.remaining,s.remaining);eq(dest.tray,s.tray);
   assert.equal(dest.reference.parts,s.reference.parts*2);
   eq(dest.reference.occupied,s.reference.occupied.flatMap(i=>[i*2,i*2+1]));
  }
  if(["continue","choose"].includes(act.kind)){
   for(const to of destinations(f)){const dest=frames.get(to);if(f.task===dest.task)eq(dest.objects,f.objects);}
  }
 }
 const reached=new Set();let completedPaths=0;
 function walk(id,trail=[]){assert(!trail.includes(id),"cycle");reached.add(id);const f=frames.get(id);const ds=destinations(f);if(!ds.length){assert.equal(f.action.kind,"finishTeaching");completedPaths++;return;}for(const n of ds)walk(n,[...trail,id]);}
 walk(d.entryFrame);assert.equal(reached.size,d.frames.length,"unreachable frame");
 return completedPaths;
}
// Projection illustrates the boundary, not a wire serializer or real access control.
// Explicit allowlist: only current localized display material; no private transitions or answer keys.
function reviewFrame(d,id,locale){
 assert(langs.includes(locale));const f=d.frames.find(x=>x.id===id);assert(f);
 const a=f.action;
 return {authoringReviewOnly:true,lessonRevision:d.lessonRevision,frameId:f.id,stepId:f.stepId,mode:f.mode,moment:f.moment,questionKind:f.questionKind,chalkPolicy:f.chalkPolicy,locale,
  look:f.look[locale],prompt:f.prompt.map(p=>({id:p.id,text:p.text[locale]})),math:structuredClone(f.math),objects:structuredClone(f.objects),
  attention:f.attention.map(p=>({role:p.role,targets:[...p.targets],why:p.why[locale]})),
  action:{id:a.id,kind:a.kind,label:a.label[locale],...(a.kind==="choose"?{choices:a.choices.map(x=>({id:x.id,label:x.label[locale]}))}:{}),...(a.kind==="moveOne"?{from:a.from,to:a.to}:{}),...(a.kind==="split"?{object:a.object,factor:a.factor}:{})}};
}
test("all frames, answers, transitions and eight choice routes validate",()=>assert.equal(validate(source),8));
test("both locales have identical semantics and distinct current-frame copy",()=>{
 for(const f of source.frames){const en=reviewFrame(source,f.id,"en"),af=reviewFrame(source,f.id,"af");
  eq(en.math,af.math);eq(en.objects,af.objects);eq(en.attention.map(a=>[a.role,a.targets]),af.attention.map(a=>[a.role,a.targets]));assert.notEqual(en.look,af.look);
 }
});
test("review projections omit private correct choices and future transitions",()=>{
 for(const f of source.frames)for(const l of langs){const v=reviewFrame(source,f.id,l);for(const k of ["correct","onCorrect","onOther","nextFrame"])assert(!(k in v.action));assert(!("tasks" in v)&&!("frames" in v));if(v.action.kind!=="moveOne")assert(!("to" in v.action));}
});
test("historical addition and second independent subtraction are distinct despite legacy version drift",()=>{
 assert(source.historicalTasks.includes("fr6.symbolic.add.1-4.3-8"));assert(source.independentTasks.includes("fr6.symbolic.subtract.9-10.2-5"));
});
test("prediction precedes the multiplication explanation, and no solution factor is displayed",()=>{
 const f=reviewFrame(source,"predict","en");eq(f.attention,[]);assert(!f.prompt.some(p=>p.text.includes("twice")||p.text.includes("two sixths")));assert(!f.math.some(x=>x.components));
 eq(source.frames.find(x=>x.id==="goal").action.to,"predict");
});
test("restoration returns original five occupied slots and empties tray",()=>{
 const f=source.frames.find(x=>x.id==="restored");eq(f.objects.find(x=>x.id==="remaining").occupied,[0,1,2,3,4]);eq(f.objects.find(x=>x.id==="tray").occupied,[]);
});
for(const [name,mutate] of [
 ["dangling target",d=>d.frames[0].attention[0].targets.push("missing.n")],
 ["duplicate attention",d=>d.frames[0].attention[0].targets.push("operator")],
 ["bad answer",d=>d.tasks[0].answer="1/3"],
 ["invalid destination",d=>d.frames[0].action.to="missing"],
 ["illegal move",d=>d.frames.find(f=>f.id==="remove-0").action.from="remaining.part.5"],
 ["changed reference",d=>d.frames.find(f=>f.id==="renamed").objects.find(o=>o.id==="reference").occupied=[0]],
 ["duplicate task",d=>d.tasks.push(d.tasks[0])],
 ["missing translation",d=>delete d.frames[0].look.af],
 ["prediction with released factor",d=>d.frames.find(f=>f.id==="predict").math.push({id:"factor",symbol:"×"})],
 ["unreachable state",d=>d.frames.push({...d.frames[0],id:"unreachable"})]
])test("reject "+name,()=>{const d=structuredClone(source);mutate(d);assert.throws(()=>validate(d));});
