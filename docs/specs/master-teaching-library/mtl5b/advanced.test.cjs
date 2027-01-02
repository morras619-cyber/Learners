// Isolated authoring review; not runtime marking or delivery.
const {test}=require("node:test");
const a=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const files=["fr-007.mixed-numbers-review-1.json","fr-008.fractions-of-quantities-review-1.json","fr-009.number-line-review-1.json","fr-011.percentages-review-1.json"];
const drafts=files.map(f=>require("./"+f));
const src=fs.readFileSync(path.join(__dirname,"../mtl4b-advanced.html"),"utf8");
const lessons=JSON.parse(src.slice(src.indexOf("const lessons=")+14,src.indexOf(";\nconst words="))).filter(x=>x.id!=="FR-010");
const registry=require("../fractions.json");
const unique=xs=>a.equal(new Set(xs).size,xs.length,"duplicate identity");
const bi=x=>{a.deepEqual(Object.keys(x).sort(),["af","en"]);for(const l of ["en","af"])a.ok(typeof x[l]==="string"&&x[l].trim());};
const gcd=(x,y)=>y?gcd(y,x%y):x;
const reduce=(n,d)=>{a.ok(d>0n);const g=gcd(n<0n?-n:n,d);return [n/g,d/g];};
const plus=(x,y)=>reduce(x[0]*y[1]+y[0]*x[1],x[1]*y[1]);
const val=s=>{const m=/^(?:(\d+) )?(\d+)\/([1-9]\d*)$/.exec(s);if(m){const d=BigInt(m[3]);return reduce(BigInt(m[1]??0)*d+BigInt(m[2]),d);}a.ok(/^\d+$/.test(s),"invalid numeric response");return [BigInt(s),1n];};
const routes=f=>f.action.kind==="choose"?[f.action.onCorrect,f.action.onOther]:f.action.kind==="finishTeaching"?[]:[f.action.kind==="moveOne"?f.action.nextFrame:f.action.to];
const idsOf=o=>o.groups.flatMap(g=>g.members).sort();
const countSelected=o=>o.groups.filter(g=>o.selectedGroupIds.includes(g.id)).reduce((sum,g)=>sum+g.members.length*o.unitValue,0);
const stock=os=>os.reduce((total,o)=>plus(total,reduce(BigInt(o.slots.filter(Boolean).length),BigInt(o.parts))),[0n,1n]);
function taskAnswer(t){
 const f=t.facts;
 if(t.demand==="mixed-arithmetic"){const [x,y]=f.operands.map(val);a.deepEqual(val(t.answer),plus(x,[y[0]*(f.operation==="add"?1n:-1n),y[1]]));}
 else if(t.demand==="fraction-of-quantity"){const [n,d]=val(f.fraction);a.deepEqual(val(t.answer),reduce(n*BigInt(f.whole),d));}
 else if(t.demand==="percentage-of-quantity"){a.deepEqual(val(t.answer),reduce(BigInt(f.percent)*BigInt(f.whole),100n));}
 else if(["compare-greater","compare-smaller"].includes(t.demand)){const [x,y]=f.operands.map(val),delta=x[0]*y[1]-y[0]*x[1];a.notEqual(delta,0n);a.deepEqual(val(t.answer),(delta>0n)===(t.demand==="compare-greater")?x:y);}
 else a.fail("unknown demand");
}
function validate(d){
 a.equal(d.schema,"mtl.authoring/0.4");a.equal(d.status,"draft-review-only");a.equal(d.releaseAllowed,false);
 a.ok(registry.entries.find(e=>e.id===d.struggleId).skills.includes(d.skillId));unique(d.tasks.map(t=>t.id));unique(d.frames.map(f=>f.id));
 const tasks=new Map(d.tasks.map(t=>[t.id,t])),frames=new Map(d.frames.map(f=>[f.id,f]));
 for(const t of d.tasks){bi(t.prompt);if(t.role==="independent")taskAnswer(t);else a.ok(["worked","guided"].includes(t.role)&&t.demand==="teaching-scenario");}
 a.deepEqual(d.independentTasks,d.tasks.filter(t=>t.role==="independent").map(t=>t.id));
 for(const f of d.frames){
  const task=tasks.get(f.task);a.ok(task&&["worked","guided"].includes(task.role));a.equal(f.mode,task.role==="guided"?"guided":"teaching");
  a.equal(f.chalkPolicy,"manual");a.equal(f.questionKind,f.action.kind==="choose"?"guided-question":"none");bi(f.look);bi(f.action.label);
  const targets=[],pieces=[];for(const p of f.prompt){bi(p.text);targets.push(p.id);}
  for(const m of f.math){targets.push(m.id);if(m.symbol===undefined){a.ok(typeof m.n==="string"&&typeof m.d==="string");targets.push(m.id+".n",m.id+".d");}for(const c of m.components??[])targets.push(c.id);}
  for(const o of f.objects){
   bi(o.label);targets.push(o.id);
   if(o.kind==="bar"){a.equal(o.whole,"equal-length-unit");a.ok(Number.isInteger(o.parts)&&o.parts>0);a.equal(o.slots.length,o.parts);a.ok(o.slots.every(x=>x===null||typeof x==="string"&&x));pieces.push(...o.slots.filter(Boolean));targets.push(...o.slots.map((_,i)=>o.id+".part."+i));}
   else if(o.kind==="groups"){
    a.ok(o.unit==="counter"&&o.unitValue===1||o.unit==="ZAR"&&o.unitValue===10);a.ok(o.groups.length>0);unique(o.groups.map(g=>g.id));const n=o.groups[0].members.length;a.ok(n>0&&o.groups.every(g=>g.members.length===n));unique(idsOf(o));pieces.push(...idsOf(o));targets.push(...o.groups.map(g=>g.id),...idsOf(o));unique(o.selectedGroupIds);a.ok(o.selectedGroupIds.every(id=>o.groups.some(g=>g.id===id)));
   }else if(o.kind==="numberLine"){
    a.equal(o.start,"0");a.equal(o.end,"1");a.ok(Number.isInteger(o.intervals)&&o.intervals>0);
    unique(o.marks.map(m=>m.id));unique(o.marks.map(m=>reduce(BigInt(m.n),BigInt(m.den)).join("/")));
    for(const m of o.marks){a.ok(Number.isInteger(m.n)&&Number.isInteger(m.den)&&m.den>0&&m.n>=0&&m.n<=m.den);a.equal(m.n*o.intervals%m.den,0,"mark off subdivision");if(m.label!=="?")for(const s of m.label.split(" = "))a.deepEqual(val(s),reduce(BigInt(m.n),BigInt(m.den)),"incorrect position label");targets.push(o.id+".mark."+m.id);}
    targets.push(...Array.from({length:o.intervals},(_,i)=>o.id+".interval."+i));
   }else if(o.kind==="hundredGrid"){
    a.equal(o.rows,10);a.equal(o.columns,10);a.equal(o.cells.length,100);unique(o.cells);unique(o.selectedIds);a.ok(o.selectedIds.every(i=>o.cells.includes(i)));pieces.push(...o.cells);targets.push(...o.cells);
   }else a.fail("unsupported object");
  }
  unique(targets);unique(pieces);
  const used=[];for(const g of f.attention){a.ok(["focus","hold","clue"].includes(g.role));bi(g.why);a.ok(g.targets.length);for(const k of g.targets){a.ok(targets.includes(k),"dangling target "+k);used.push(k);}}unique(used);
  const act=f.action;if(act.kind==="choose"){unique(act.choices.map(c=>c.id));for(const c of act.choices)bi(c.label);a.ok(act.choices.some(c=>c.id===act.correct));}
  for(const id of routes(f)){
   const dest=frames.get(id);a.ok(dest,"unresolved transition");const obs=structuredClone(f.objects),get=id=>{const o=obs.find(o=>o.id===id);a.ok(o);return o;};
   if(act.kind==="newExample"){a.notEqual(f.task,dest.task);continue;}
   a.equal(f.task,dest.task);
   if(act.kind==="split"){
    const o=get(act.object);a.equal(o.kind,"bar");a.ok(Number.isInteger(act.factor)&&act.factor>1);
    a.deepEqual(act.lineage.map(x=>x.parentId),o.slots.filter(Boolean));
    const children=act.lineage.flatMap(x=>{a.equal(x.childIds.length,act.factor);return x.childIds;});unique(children);a.ok(children.every(id=>!pieces.includes(id)));
    o.slots=o.slots.flatMap(p=>p===null?Array(act.factor).fill(null):act.lineage.find(x=>x.parentId===p).childIds);o.parts*=act.factor;
   }else if(act.kind==="moveOne"){
    const addr=k=>{const m=/^([a-zA-Z0-9]+)\.part\.(\d+)$/.exec(k);a.ok(m);const o=get(m[1]),i=Number(m[2]);a.equal(o.kind,"bar");a.ok(i<o.parts);return [o,i];};
    const [from,i]=addr(act.from),[to,j]=addr(act.to);a.notEqual(from.id,to.id);a.equal(from.parts,to.parts);a.equal(from.whole,to.whole);a.equal(from.slots[i],act.pieceId);a.equal(to.slots[j],null);a.ok(f.attention.some(g=>g.targets.includes(act.from)&&g.role==="focus"));from.slots[i]=null;to.slots[j]=act.pieceId;
   }else if(act.kind==="regroup"){
    const o=get(act.object);a.equal(o.kind,"groups");a.deepEqual(o.selectedGroupIds,[]);a.deepEqual(act.groups.flatMap(g=>g.members).sort(),idsOf(o),"regroup lost or duplicated a member");o.groups=act.groups;
   }else if(act.kind==="selectGroup"){const o=get(act.object);a.ok(o.groups.some(g=>g.id===act.groupId));a.ok(!o.selectedGroupIds.includes(act.groupId));o.selectedGroupIds.push(act.groupId);}
   else if(act.kind==="selectCells"){const o=get(act.object);unique(act.ids);a.ok(act.ids.every(id=>o.cells.includes(id)));o.selectedIds=act.ids;}
   else if(act.kind==="refineLine"){
    const o=get(act.object);a.equal(o.kind,"numberLine");a.ok(act.intervals>=o.intervals&&act.intervals%o.intervals===0);o.intervals=act.intervals;
    for(const u of act.updateLabels??[]){const m=o.marks.find(m=>m.id===u.id);a.ok(m);m.label=u.label;}
    for(const m of act.addMarks){a.ok(!o.marks.some(x=>x.id===m.id));o.marks.push(m);}
   }else a.ok(["choose","continue"].includes(act.kind));
   a.deepEqual(dest.objects,obs,"unexpected physical state change");
   if(d.struggleId==="FR-007")a.deepEqual(stock(f.objects),stock(dest.objects),"mixed amount not conserved");
  }
 }
 const reached=new Set();let completed=0;
 function walk(id,trail=[]){a.ok(!trail.includes(id),"cycle");const f=frames.get(id);a.ok(f);reached.add(id);const rs=routes(f);if(!rs.length){a.equal(f.action.kind,"finishTeaching");completed++;}else for(const r of rs)walk(r,[...trail,id]);}
 walk(d.entryFrame);a.equal(reached.size,d.frames.length);return completed;
}
function view(f,l){
 a.ok(["en","af"].includes(l));const act=f.action;
 const action={kind:act.kind,id:act.id,label:act.label[l]};
 for(const k of ["object","factor","lineage","pieceId","from","groups","groupId","ids","intervals","addMarks","updateLabels"])if(k in act)action[k]=structuredClone(act[k]);
 if(act.kind==="moveOne")action.to=act.to;
 if(act.kind==="choose")action.choices=act.choices.map(c=>({id:c.id,label:c.label[l]}));
 return {frameId:f.id,locale:l,mode:f.mode,questionKind:f.questionKind,look:f.look[l],prompt:f.prompt.map(p=>({id:p.id,text:p.text[l]})),math:structuredClone(f.math),objects:f.objects.map(o=>({...structuredClone(o),label:o.label[l]})),attention:f.attention.map(g=>({role:g.role,targets:g.targets,why:g.why[l]})),action};
}
for(const [i,d] of drafts.entries()){
 test(d.struggleId+" all frames and routes",()=>a.equal(validate(d),[16,16,32,8][i]));
 test(d.struggleId+" source independent tasks and guided choices",()=>{
  const orig=lessons[i];a.deepEqual(d.independentTasks.map(id=>{const t=d.tasks.find(t=>t.id===id);return {prompt:t.prompt,answer:t.answer,format:["fraction-equivalent","mixed-or-equivalent-fraction"].includes(t.responseFormat)?"fraction":t.responseFormat};}),orig.independent);
  for(const s of orig.steps.filter(s=>s.choices.length>1)){const f=d.frames.find(f=>f.id===s.id);a.equal(f.action.correct,s.correct);a.deepEqual(f.action.choices,s.choices);}
 });
}
test("FR-007 whole exchange and three physical removals conserve 9/4",()=>{const d=drafts[0],get=id=>d.frames.find(f=>f.id===id);a.deepEqual(stock(get("build").objects),[9n,4n]);a.deepEqual(stock(get("check").objects.filter(o=>o.id!=="tray")),[3n,2n]);a.deepEqual(stock(get("check").objects.filter(o=>o.id==="tray")),[3n,4n]);a.deepEqual(stock(get("guided").objects.filter(o=>o.id!=="tray")),[11n,4n]);a.equal(get("need").action.lineage[0].childIds.length,4);});
test("FR-008 all twenty counters persist; three groups of five selected",()=>{const d=drafts[1],get=id=>d.frames.find(f=>f.id===id).objects[0];a.deepEqual(idsOf(get("whole")),idsOf(get("check")));a.equal(idsOf(get("check")).length,20);a.equal(countSelected(get("check")),15);a.equal(countSelected(get("guided")),12);});
test("FR-009 three quarters and six eighths occupy one position",()=>{const d=drafts[2],get=id=>d.frames.find(f=>f.id===id).objects[0];const o=get("compare"),m=o.marks.find(m=>m.id==="threequarters");a.equal(m.n*o.intervals/m.den,6);a.equal(m.label,"3/4 = 6/8");a.equal(o.marks.filter(x=>x.n*m.den===m.n*x.den).length,1);});
test("FR-011 contiguous five-by-five grid and conserved forty rand",()=>{const d=drafts[3],get=id=>d.frames.find(f=>f.id===id).objects[0];const grid=get("count");a.equal(grid.selectedIds.length,25);a.deepEqual(grid.selectedIds,Array.from({length:25},(_,i)=>"grid.cell."+(Math.floor(i/5)*10+i%5)));a.equal(idsOf(get("check")).length*get("check").unitValue,40);a.equal(countSelected(get("check")),10);a.equal(countSelected(get("guided")),15);});
test("both locale projections preserve geometry and exclude private keys",()=>{for(const d of drafts)for(const f of d.frames){const en=view(f,"en"),af=view(f,"af");a.deepEqual(en.math,af.math);a.deepEqual(en.objects.map(({label,...o})=>o),af.objects.map(({label,...o})=>o));a.deepEqual(en.attention.map(g=>[g.role,g.targets]),af.attention.map(g=>[g.role,g.targets]));for(const v of [en,af]){for(const k of ["correct","onCorrect","onOther","nextFrame"])a.ok(!(k in v.action));if(v.action.kind!=="moveOne")a.ok(!("to" in v.action));a.ok(!("tasks" in v)&&!("frames" in v));}}});
test("all eleven pinned authoring drafts have distinct task identities and two independent tasks each",()=>{const all=fs.readdirSync(__dirname).filter(f=>/^fr-\d+.*\.json$/.test(f)).map(f=>require("./"+f));a.equal(all.length,11);unique(all.map(d=>d.struggleId));unique(all.flatMap(d=>d.tasks.map(t=>t.id)));a.ok(all.every(d=>d.independentTasks.length===2&&d.releaseAllowed===false));});
for(const [name,i,change] of [
 ["wrong mixed key",0,d=>d.tasks.find(t=>t.role==="independent").answer="2 3/5"],
 ["lost exchange piece",0,d=>d.frames.find(f=>f.id==="rename").objects.find(o=>o.id==="exchange").slots[0]=null],
 ["invalid move destination",0,d=>d.frames.find(f=>f.id==="remove").action.to="loose.part.0"],
 ["duplicate counter",1,d=>d.frames.find(f=>f.id==="whole").action.groups[0].members[0]="counters.token.1"],
 ["changed selected groups",1,d=>d.frames.find(f=>f.id==="multiply").objects[0].selectedGroupIds.pop()],
 ["moved marked point",2,d=>d.frames.find(f=>f.id==="compare").objects[0].marks[1].n=2],
 ["off-grid mark",2,d=>d.frames.find(f=>f.id==="compare").objects[0].marks[1].den=7],
 ["wrong position label",2,d=>d.frames.find(f=>f.id==="compare").objects[0].marks[1].label="7/8"],
 ["lost grid square",3,d=>d.frames.find(f=>f.id==="count").objects[0].cells.pop()],
 ["wrong money token value",3,d=>d.frames.find(f=>f.id==="check").objects[0].unitValue=1],
 ["missing translation",3,d=>delete d.frames[0].look.af],
 ["unreachable frame",3,d=>d.frames.push({...structuredClone(d.frames[0]),id:"unreachable"})]
])test("reject "+name,()=>{const d=structuredClone(drafts[i]);change(d);a.throws(()=>validate(d));});
