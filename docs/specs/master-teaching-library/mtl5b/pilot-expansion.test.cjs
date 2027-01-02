// Authoring review only; no runtime, credentials or learner records.
const {test}=require("node:test");
const a=require("node:assert/strict");
const pizza=require("./fr-005.pizza-review-1.json");
const word=require("./fr-010.word-problems-review-1.json");
const clone=structuredClone;
const unique=xs=>a.equal(new Set(xs).size,xs.length,"duplicate identity");
const bilingual=x=>{a.deepEqual(Object.keys(x).sort(),["af","en"]);for(const l of ["en","af"])a.ok(typeof x[l]==="string"&&x[l].trim());};
const frac=s=>{const m=/^(\d+)\/([1-9]\d*)$/.exec(s);a.ok(m,"invalid fraction");return m.slice(1).map(BigInt);};
const gcd=(x,y)=>y?gcd(y,x%y):x;
const rational=(x,y)=>{const g=gcd(x<0n?-x:x,y);return [x/g,y/g];};
const sum=(x,y)=>rational(x[0]*y[1]+y[0]*x[1],x[1]*y[1]);
const amount=obs=>obs.reduce((acc,o)=>sum(acc,[BigInt(o.slots.filter(Boolean).length),BigInt(o.parts)]),[0n,1n]);
const map=obs=>new Map(obs.map(o=>[o.id,o]));
const pieceSet=obs=>obs.flatMap(o=>o.slots.filter(Boolean)).sort();
const paths=f=>f.action.kind==="choose"?[f.action.onCorrect,f.action.onOther]:f.action.kind==="finishTeaching"?[]:[f.action.kind==="moveOne"?f.action.nextFrame:f.action.to];
function validate(d){
 a.equal(d.schema,"mtl.authoring/0.2");a.equal(d.releaseAllowed,false);a.equal(d.status,"draft-review-only");
 unique(d.tasks.map(t=>t.id));unique(d.frames.map(f=>f.id));
 unique(d.tasks.map(t=>JSON.stringify([t.operation,t.operands,t.demand,t.responseFormat])));
 const tasks=new Map(d.tasks.map(t=>[t.id,t])),frames=new Map(d.frames.map(f=>[f.id,f]));
 for(const t of d.tasks){bilingual(t.prompt);a.equal(t.responseFormat,"fraction-equivalent");a.ok(["add","subtract"].includes(t.operation));const [x,y]=t.operands.map(frac);a.deepEqual(sum(x,[y[0]*(t.operation==="add"?1n:-1n),y[1]]),rational(...frac(t.answer)));}
 a.deepEqual(d.independentTasks,d.tasks.filter(t=>t.role==="independent").map(t=>t.id));
 for(const f of d.frames){
  const task=tasks.get(f.task);a.ok(task&&["worked","guided"].includes(task.role));
  a.ok(["teaching","guided"].includes(f.mode));a.ok(["look","why","do","check"].includes(f.moment));
  a.ok(["none","prediction","guided-question"].includes(f.questionKind));a.equal(f.chalkPolicy,"manual");bilingual(f.look);
  const ids=[];for(const p of f.prompt){bilingual(p.text);ids.push(p.id);}
  for(const m of f.math){ids.push(m.id);if(m.symbol===undefined){a.ok(typeof m.n==="string"&&typeof m.d==="string");ids.push(m.id+".n",m.id+".d");for(const c of m.components??[])ids.push(c.id);}}
  const all=[...f.objects,...(f.comparisonObjects??[])];
  for(const o of all){a.ok(["sector","bar","liquid"].includes(o.kind));bilingual(o.label);a.ok(Number.isInteger(o.parts)&&o.parts>0);a.equal(o.slots.length,o.parts);ids.push(o.id);for(let i=0;i<o.parts;i++){const p=o.slots[i];a.ok(p===null||typeof p==="string"&&p.length>0);ids.push(o.id+".part."+i);}}
  unique(ids);unique(pieceSet(all));
  if(f.comparisonObjects){a.equal(f.presentation,"comparison-only");a.deepEqual(amount([f.comparisonObjects[0]]),[1n,2n]);a.deepEqual(amount([f.comparisonObjects[1]]),[1n,3n]);}
  const used=[];for(const g of f.attention){a.ok(["focus","hold","clue"].includes(g.role));bilingual(g.why);a.ok(g.targets.length);for(const t of g.targets){a.ok(ids.includes(t),"dangling target "+t);used.push(t);}}
  unique(used);
  if(f.questionKind==="prediction"){a.equal(f.mode,"teaching");a.deepEqual(f.math,[]);a.deepEqual(f.objects,[]);a.deepEqual(f.attention,[]);a.ok(!f.comparisonObjects);a.equal(f.action.kind,"choose");}
  else{
   a.ok(f.objects.length,"missing model");
   const [x,y]=task.operands.map(frac);a.deepEqual(amount(f.objects),task.operation==="add"?sum(x,y):rational(...x),"quantity conservation");
   a.equal(new Set(f.objects.map(o=>o.whole)).size,1,"unequal whole");
  }
  const act=f.action;bilingual(act.label);a.ok(["choose","continue","split","moveOne","finishTeaching"].includes(act.kind));
  for(const dest of paths(f))a.ok(frames.has(dest),"unknown transition "+dest);
  if(act.kind==="choose"){unique(act.choices.map(c=>c.id));a.ok(act.choices.some(c=>c.id===act.correct));for(const c of act.choices)bilingual(c.label);}
  if(act.kind==="moveOne"){
   const dest=frames.get(act.nextFrame),s=map(clone(f.objects));const address=k=>{const m=/^([A-Za-z]+)\.part\.(\d+)$/.exec(k);a.ok(m);const o=s.get(m[1]),i=Number(m[2]);a.ok(o&&i<o.parts);return [o,i];};
   const [from,i]=address(act.from),[to,j]=address(act.to);a.equal(from.slots[i],act.pieceId);a.equal(to.slots[j],null);a.notEqual(from.id,to.id);a.equal(from.parts,to.parts);a.equal(from.whole,to.whole);a.equal(from.kind,to.kind);
   a.ok(f.attention.some(g=>g.role==="focus"&&g.targets.includes(act.from)));
   from.slots[i]=null;to.slots[j]=act.pieceId;
   a.deepEqual(dest.objects,[...s.values()],"move changed unrelated slots or identity");
  }
  if(act.kind==="split"){
   const dest=frames.get(act.to),s=map(clone(f.objects)),o=s.get(act.object);a.ok(o);a.ok(Number.isInteger(act.factor)&&act.factor>1);
   const lineage=new Map(act.lineage.map(p=>[p.parentId,p.childIds]));a.equal(lineage.size,act.lineage.length);a.equal(lineage.size,o.slots.filter(Boolean).length);
   const oldIds=pieceSet(f.objects);const children=act.lineage.flatMap(x=>x.childIds);unique(children);a.ok(children.every(x=>!oldIds.includes(x)));
   o.slots=o.slots.flatMap(p=>{if(p===null)return Array(act.factor).fill(null);const c=lineage.get(p);a.ok(c&&c.length===act.factor);return c;});o.parts*=act.factor;
   a.deepEqual(dest.objects,[...s.values()],"split changed quantity or unrelated object");
  }
  if(["continue","choose"].includes(act.kind))for(const target of paths(f)){const dest=frames.get(target);if(f.task===dest.task&&f.questionKind!=="prediction"&&dest.questionKind!=="prediction")a.deepEqual(dest.objects,f.objects,"nonphysical transition changed model");}
 }
 const reached=new Set();let complete=0;
 function walk(id,trail=[]){a.ok(!trail.includes(id),"cycle");const f=frames.get(id);a.ok(f);reached.add(id);const ds=paths(f);if(!ds.length){a.equal(f.action.kind,"finishTeaching");complete++;}else for(const n of ds)walk(n,[...trail,id]);}
 walk(d.entryFrame);a.equal(reached.size,d.frames.length,"unreachable states");return complete;
}
// This is a local authoring illustration, NOT the agreed rc.2 serializer.
// Neutral predictions omit all explanation, choices' keys, math, model and attention.
function view(f,locale){
 a.ok(["en","af"].includes(locale));const base={frameId:f.id,locale,questionKind:f.questionKind,mode:f.mode,prompt:f.prompt.map(p=>({id:p.id,text:p.text[locale]}))};
 const act=f.action;const action={id:act.id,kind:act.kind,label:act.label[locale],...(act.kind==="choose"?{choices:act.choices.map(c=>({id:c.id,label:c.label[locale]}))}:{}),...(act.kind==="moveOne"?{pieceId:act.pieceId,from:act.from,to:act.to}:{}),...(act.kind==="split"?{object:act.object,factor:act.factor,lineage:clone(act.lineage)}:{})};
 if(f.questionKind==="prediction")return {...base,input:"choice",choices:action.choices};
 return {...base,look:f.look[locale],math:clone(f.math),objects:(f.presentation==="comparison-only"?f.comparisonObjects:f.objects).map(o=>({...clone(o),label:o.label[locale]})),attention:f.attention.map(g=>({role:g.role,targets:g.targets,why:g.why[locale]})),action};
}
test("Pizza: 23 frames, exact answers, all 16 feedback paths",()=>{a.equal(pizza.frames.length,23);a.equal(validate(pizza),16);});
test("Word Problems: 23 frames, exact answers, all 32 feedback paths",()=>{a.equal(word.frames.length,23);a.equal(validate(word),32);});
test("both localizations share semantic identities",()=>{for(const d of [pizza,word])for(const f of d.frames){const en=view(f,"en"),af=view(f,"af");a.deepEqual(en.prompt.map(p=>p.id),af.prompt.map(p=>p.id));a.deepEqual(en.math,af.math);a.deepEqual(en.objects?.map(({label,...x})=>x),af.objects?.map(({label,...x})=>x));a.deepEqual(en.attention?.map(g=>[g.role,g.targets]),af.attention?.map(g=>[g.role,g.targets]));}});
test("prediction payloads carry only question and neutral response options",()=>{for(const d of [pizza,word])for(const f of d.frames.filter(f=>f.questionKind==="prediction"))for(const l of ["en","af"]){const v=view(f,l);a.deepEqual(Object.keys(v).sort(),["choices","frameId","input","locale","mode","prompt","questionKind"]);a.deepEqual(v.choices.map(c=>Object.keys(c).sort()),v.choices.map(()=>["id","label"]));}});
test("no private routing or keys in current frame projection",()=>{for(const d of [pizza,word])for(const f of d.frames)for(const l of ["en","af"]){const v=view(f,l);a.ok(!("tasks" in v)&&!("frames" in v));if(v.action){for(const k of ["correct","onCorrect","onOther","nextFrame"])a.ok(!(k in v.action));if(v.action.kind!=="moveOne")a.ok(!("to" in v.action));}}});
test("pizza split retains other quarter and names children; all pieces reach the same-size outline",()=>{for(const id of ["answer","guided-done"]){const f=pizza.frames.find(x=>x.id===id),p=f.objects.find(o=>o.id==="plate");a.equal(p.slots.filter(Boolean).length,p.parts/2+1);a.ok(p.slots.includes("extra"));a.ok(f.objects.filter(o=>o.id!=="plate").every(o=>o.slots.every(x=>x===null)));}});
test("word story semantic action and requested quantity are separately targetable in both languages",()=>{for(const f of word.frames.filter(f=>f.questionKind==="prediction")){const ids=f.prompt.map(p=>p.id);for(const k of ["startingAmount","changeAmount","actionPhrase","requestedQuantity","unit1","unit2"])a.ok(ids.includes(k));a.equal(f.math.length,0);}});
test("word ribbon restoration returns identical physical piece to original slot",()=>{const f=id=>word.frames.find(x=>x.id===id);a.deepEqual(f("checked").objects,f("cut").objects);a.equal(f("restore").action.pieceId,f("cut").action.pieceId);});
test("only separate task IDs are designated for independent work",()=>{unique([...pizza.tasks,...word.tasks].map(t=>t.id));for(const d of [pizza,word])for(const f of d.frames)a.ok(!d.independentTasks.includes(f.task));});
for(const [name,d,change] of [
 ["wrong key",pizza,x=>x.tasks[0].answer="2/6"],
 ["duplicate task",pizza,x=>x.tasks.push(x.tasks[0])],
 ["missing language",word,x=>delete x.frames[0].prompt[0].text.af],
 ["dangling target",word,x=>x.frames.find(f=>f.id==="cut").attention[0].targets.push("wrong")],
 ["contradictory roles",pizza,x=>x.frames.find(f=>f.id==="answer").attention[1].targets.push("first.n")],
 ["prediction leak",word,x=>x.frames[0].math.push({id:"sign",symbol:"−"})],
 ["invalid split lineage",pizza,x=>x.frames.find(f=>f.id==="cut").action.lineage[0].childIds=["extra","half.1"]],
 ["invalid move identity",pizza,x=>x.frames.find(f=>f.id==="move-0").action.pieceId="extra"],
 ["occupied destination",word,x=>x.frames.find(f=>f.id==="join-1").action.to="combined.part.0"],
 ["quantity loss",pizza,x=>x.frames.find(f=>f.id==="answer").objects[2].slots[2]=null],
 ["unreachable frame",word,x=>x.frames.push({...clone(x.frames[0]),id:"orphan"})],
 ["future routing error",word,x=>x.frames[0].action.onCorrect="missing"]
])test("reject "+name,()=>{const y=clone(d);change(y);a.throws(()=>validate(y));});
