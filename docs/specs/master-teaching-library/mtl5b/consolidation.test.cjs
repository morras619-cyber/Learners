// Cross-version validation of the private review compiler. No live systems.
const {test}=require("node:test"),a=require("node:assert/strict");
const {compile,sources,normalize,projectFrame,projectIndependent}=require("./consolidate.cjs");
const library=compile(),C=structuredClone;
const seq=n=>Array.from({length:n},(_,i)=>i);
const unique=xs=>a.equal(new Set(xs).size,xs.length,"duplicate identity");
const bi=x=>{a.deepEqual(Object.keys(x).sort(),["af","en"]);for(const l of ["en","af"])a.ok(typeof x[l]==="string"&&x[l].trim());};
const subset=(a1,b)=>{unique(a1);a.ok(a1.every(i=>b.includes(i)),"invalid subset");};
const endpoints=f=>f.route.kind==="next"?[f.route.frameId]:f.route.kind==="choice"?[f.route.onCorrect,f.route.onOther]:[];
const members=o=>o.groups.flatMap(g=>g.members);
const weights=o=>o.weights.reduce((a,b)=>a+b,0);
const gcd=(a,b)=>b?gcd(b,a%b):a;
const reduce=(n,d)=>{const g=gcd(n<0?-n:n,d);return [n/g,d/g];};
const qty=(o,selected=false)=>reduce(o.weights.reduce((n,w,i)=>n+(selected?o.selectedIndices.includes(i):o.slots[i]!==null?true:false)*w,0),weights(o));
const parse=s=>{const m=/^(?:(\d+) )?(\d+)\/([1-9]\d*)$/.exec(s);if(m)return reduce(Number(m[1]??0)*Number(m[3])+Number(m[2]),Number(m[3]));a.ok(/^\d+$/.test(s));return [Number(s),1];};
const add=(x,y)=>reduce(x[0]*y[1]+y[0]*x[1],x[1]*y[1]);
function mathAnswer(t){
 const f=t.facts,ans=t.response.answer;
 if(t.demand==="part-of-whole")a.deepEqual(parse(ans),reduce(f.selected,f.total));
 else if(t.demand==="part-of-set")a.deepEqual(parse(ans),reduce(f.selected,f.selected+f.other));
 else if(t.demand==="equal-share-check")a.equal(ans,f.equal?"yes":"no");
 else if(t.demand==="equivalent-numerator")a.equal(Number(ans)*f.denominator,f.numerator*f.targetDenominator);
 else if(t.demand==="fraction-of-quantity"){const [n,d]=parse(f.fraction);a.deepEqual(parse(ans),reduce(n*f.whole,d));}
 else if(t.demand==="percentage-of-quantity")a.deepEqual(parse(ans),reduce(f.percent*f.whole,100));
 else if(t.demand==="compare-greater"||t.demand==="compare-smaller"){const [x,y]=f.operands.map(parse),delta=x[0]*y[1]-y[0]*x[1];a.notEqual(delta,0);a.deepEqual(parse(ans),(delta>0)===(t.demand==="compare-greater")?x:y);}
 else {a.ok(["add","subtract"].includes(f.operation));const [x,y]=f.operands.map(parse);a.deepEqual(parse(ans),add(x,[y[0]*(f.operation==="add"?1:-1),y[1]]));}
}
function targetsAndPieces(os){
 const targets=[],pieces=[];
 for(const o of os){
  bi(o.label);targets.push(o.id);
  a.ok(["inventory","selection","reference","comparison","coordinate"].includes(o.usage));
  if(o.kind==="pieces"){
   a.ok(["strip","sector","liquid"].includes(o.geometry));a.ok(o.whole);a.ok(o.weights.length&&o.weights.every(w=>Number.isInteger(w)&&w>0));
   a.equal(o.slots.length,o.weights.length);a.ok(o.slots.every(p=>p===null||typeof p==="string"&&p));
   subset(o.selectedIndices,seq(o.slots.length).filter(i=>o.slots[i]!==null));pieces.push(...o.slots.filter(Boolean));targets.push(...seq(o.slots.length).map(i=>o.id+".part."+i));
  }else if(o.kind==="groups"){
   a.ok(o.groups.length>0&&o.groups.every(g=>g.members.length===o.groups[0].members.length&&g.members.length));
   a.ok(o.unit==="counter"&&o.unitValue===1||o.unit==="ZAR"&&o.unitValue===10);const gs=o.groups.map(g=>g.id);subset(o.selectedGroupIds,gs);unique(gs);pieces.push(...members(o));targets.push(...gs,...members(o));
  }else if(o.kind==="counters"){
   const ids=o.items.map(i=>i.id);subset(o.selectedIds,ids);pieces.push(...ids);targets.push(...ids);
  }else if(o.kind==="grid"){
   a.equal(o.rows,10);a.equal(o.columns,10);a.equal(o.cells.length,100);subset(o.selectedIds,o.cells);pieces.push(...o.cells);targets.push(...o.cells);
  }else if(o.kind==="numberLine"){
   a.equal(o.start,"0");a.equal(o.end,"1");a.ok(Number.isInteger(o.intervals)&&o.intervals>0);unique(o.marks.map(m=>reduce(m.n,m.den).join("/")));
   for(const m of o.marks){a.ok(m.den>0&&m.n>=0&&m.n<=m.den);a.equal(m.n*o.intervals%m.den,0);if(m.label!=="?")for(const label of m.label.split(" = "))a.deepEqual(parse(label),reduce(m.n,m.den));targets.push(o.id+".mark."+m.id);}
   targets.push(...seq(o.intervals).map(i=>o.id+".interval."+i));
  }else a.fail("unknown model");
 }
 unique(targets);unique(pieces);return {targets,pieces};
}
function transition(f,dest){
 const x=f.action;
 if(x.kind==="newExample"){a.notEqual(f.taskId,dest.taskId);return;}
 a.equal(f.taskId,dest.taskId,"silent example change");
 // Neutral predictions deliberately omit all models; next frame starts/resumes the model.
 if(f.elicitation==="neutral-prediction"||dest.elicitation==="neutral-prediction")return;
 const os=C(f.models),get=id=>{const o=os.find(o=>o.id===id);a.ok(o,"missing object "+id);return o;};
 if(x.kind==="movePiece"){
  const from=get(x.source.objectId),to=get(x.destination.objectId),i=x.source.index,j=x.destination.index;
  a.equal(from.kind,"pieces");a.equal(to.kind,"pieces");a.equal(from.geometry,to.geometry);a.equal(from.whole,to.whole);a.notEqual(from.id,to.id);
  a.equal(from.weights[i]*weights(to),to.weights[j]*weights(from));a.equal(from.slots[i],x.pieceId);a.equal(to.slots[j],null);
  a.ok(!from.selectedIndices.includes(i)&&!to.selectedIndices.includes(j));from.slots[i]=null;to.slots[j]=x.pieceId;
 }else if(x.kind==="splitParts"){
  unique(x.splits.map(s=>s.objectId));
  const prev=targetsAndPieces(os).pieces;
  for(const s of x.splits){
   const o=get(s.objectId);a.equal(o.kind,"pieces");a.ok(Number.isInteger(s.factor)&&s.factor>1);
   a.ok(o.weights.every(w=>w===1),"split of unequal partition needs explicit rule");
   a.deepEqual(s.lineage.map(l=>l.parentId),o.slots.filter(Boolean));
   const children=s.lineage.flatMap(l=>{a.equal(l.childIds.length,s.factor);return l.childIds;});unique(children);a.ok(children.every(id=>!prev.includes(id)));
   const before=qty(o),selectedBefore=qty(o,true);
   o.slots=o.slots.flatMap(p=>p===null?seq(s.factor).map(()=>null):s.lineage.find(l=>l.parentId===p).childIds);o.weights=seq(o.slots.length).map(()=>1);
   o.selectedIndices=o.selectedIndices.flatMap(i=>seq(s.factor).map(j=>i*s.factor+j));a.deepEqual(qty(o),before);a.deepEqual(qty(o,true),selectedBefore);
  }
  for(const s of x.selectionAfter){const o=get(s.objectId);subset(s.indices,seq(o.slots.length).filter(i=>o.slots[i]!==null));o.selectedIndices=s.indices;}
 }else if(x.kind==="select"){
  const o=get(x.objectId);const map={positions:["pieces","selectedIndices",seq(o.slots?.length??0).filter(i=>o.slots[i]!==null)],cells:["grid","selectedIds",o.cells],counters:["counters","selectedIds",o.items?.map(i=>i.id)],groups:["groups","selectedGroupIds",o.groups?.map(g=>g.id)]};const [kind,key,valid]=map[x.selectionType];a.equal(o.kind,kind);subset(x.values,valid);
  o[key]=x.selectionMode==="add"?[...o[key],...x.values]:x.values;subset(o[key],valid);
 }else if(x.kind==="repartition"){
  const o=get(x.objectId);a.equal(o.kind,"pieces");a.equal(x.weights.length,o.weights.length);a.equal(x.weights.reduce((a,b)=>a+b,0),weights(o));o.weights=x.weights;o.selectedIndices=x.selectedIndices;
 }else if(x.kind==="regroup"){
  const o=get(x.objectId);a.equal(o.kind,"groups");a.deepEqual(o.selectedGroupIds,[]);a.deepEqual(x.groups.flatMap(g=>g.members).sort(),members(o).sort());o.groups=x.groups;
 }else if(x.kind==="refineLine"){
  const o=get(x.objectId);a.equal(o.kind,"numberLine");a.ok(x.intervals>=o.intervals&&x.intervals%o.intervals===0);o.intervals=x.intervals;
  for(const u of x.updateLabels){const m=o.marks.find(m=>m.id===u.id);a.ok(m);m.label=u.label;}
  for(const m of x.addMarks){a.ok(!o.marks.some(z=>z.id===m.id));o.marks.push(m);}
 }else a.ok(["choose","continue"].includes(x.kind));
 a.deepEqual(os,dest.models,"unexplained model change at "+f.id+" -> "+dest.id);
}
function validate(l){
 a.equal(l.schema,"mtl.review-authoring/1");a.equal(l.releaseAllowed,false);a.equal(l.skill.stableKey,null);unique(l.frames.map(f=>f.id));unique(l.tasks.map(t=>t.id));
 const frames=new Map(l.frames.map(f=>[f.id,f])),tasks=new Map(l.tasks.map(t=>[t.id,t]));
 a.deepEqual(l.independentTaskIds,l.tasks.filter(t=>t.role==="independent").map(t=>t.id));a.deepEqual(l.historicalTaskIds,l.tasks.filter(t=>t.role==="historical").map(t=>t.id));
 for(const t of l.tasks){bi(t.prompt);a.equal(t.canonicalStatus,"candidate-only");if(["independent","historical"].includes(t.role)){a.ok(t.response);mathAnswer(t);}}
 for(const f of l.frames){
  a.ok(["worked","guided"].includes(tasks.get(f.taskId)?.role));a.equal(f.assistance,"teaching");a.equal(f.chalkPolicy,"manual");bi(f.look);bi(f.action.label);
  const displayed=f.presentation==="comparison"?f.comparison:f.models;
  targetsAndPieces(f.models);targetsAndPieces(f.comparison);
  const targets=targetsAndPieces(displayed).targets;
  for(const p of f.prompt){bi(p.text);targets.push(p.id);}
  for(const m of f.math){targets.push(m.id);if(m.symbol===undefined){a.ok(typeof m.n==="string"&&typeof m.d==="string");targets.push(m.id+".n",m.id+".d");}for(const c of m.components??[])targets.push(c.id);}
  unique(targets);const marked=[];for(const g of f.attention){bi(g.why);a.ok(["focus","hold","clue"].includes(g.role));a.ok(g.targets.length);for(const t of g.targets){a.ok(targets.includes(t),"hidden or unknown target "+t);marked.push(t);}}unique(marked);
  const x=f.action;
  if(x.kind==="choose"){a.equal(f.route.kind,"choice");a.ok(["scaffolded","visual-prediction","neutral-prediction"].includes(f.elicitation));a.deepEqual(x.choices.map(c=>c.id),seq(x.choices.length).map(i=>"option-"+(i+1)));a.ok(x.choices.some(c=>c.id===f.route.correctOptionId));for(const c of x.choices)bi(c.label);}
  else{a.equal(f.elicitation,"instruction");a.equal(f.route.kind,x.kind==="finishTeaching"?"finish":"next");}
  if(f.elicitation==="neutral-prediction")a.equal(f.models.length+f.comparison.length+f.math.length+f.attention.length,0);
  if(f.elicitation==="visual-prediction"){a.ok(f.models.length>0);a.equal(f.attention.length,0);}
  for(const id of endpoints(f)){a.ok(frames.has(id));transition(f,frames.get(id));}
 }
 const reached=new Set();let count=0;
 function walk(id,trail=[]){a.ok(!trail.includes(id),"cycle");const f=frames.get(id);a.ok(f);reached.add(id);const rs=endpoints(f);if(!rs.length){a.equal(f.route.kind,"finish");count++;}else for(const r of rs)walk(r,[...trail,id]);}
 walk(l.entryFrame);a.equal(reached.size,l.frames.length);return count;
}
for(const l of library.lessons)test(l.struggleId+" unified targets, math and every transition",()=>a.ok(validate(l)>0));
test("all eleven source blobs are pinned; deterministic normalized library",()=>{a.deepEqual(compile(),library);a.equal(library.lessons.length,11);a.equal(library.lessons.reduce((n,l)=>n+l.frames.length,0),188);a.equal(library.lessons.reduce((n,l)=>n+l.independentTaskIds.length,0),22);unique(library.lessons.flatMap(l=>l.tasks.map(t=>t.id)));});
test("preserve every authored frame and choice meaning, answer and route",()=>{
 for(const [i,s] of sources().entries()){const l=library.lessons[i];a.deepEqual(l.frames.map(f=>f.id),s.draft.frames.map(f=>f.id));
  for(const [j,old] of s.draft.frames.entries()){const f=l.frames[j];a.deepEqual(f.prompt,old.prompt);a.deepEqual(f.math,old.math);a.deepEqual(f.attention,old.attention);if(old.action.kind==="choose"){a.deepEqual(f.action.choices.map(c=>c.label),old.action.choices.map(c=>c.label));a.equal(f.route.correctOptionId,"option-"+(old.action.choices.findIndex(c=>c.id===old.action.correct)+1));a.equal(f.route.onCorrect,old.action.onCorrect);a.equal(f.route.onOther,old.action.onOther);}}
  for(const t of s.draft.tasks){const n=l.tasks.find(x=>x.id===t.id);a.deepEqual(n.prompt,t.prompt);a.equal(n.response?.answer,t.answer);}
 }
});
test("Scissors restores the original five identities to exact original positions",()=>{
 const l=library.lessons.find(l=>l.struggleId==="FR-006"),get=id=>l.frames.find(f=>f.id===id),o=(id,key)=>get(id).models.find(o=>o.id===key);
 a.deepEqual(o("goal","remaining").slots,o("restored","remaining").slots);a.ok(o("restored","tray").slots.every(p=>p===null));
 a.equal(get("remove-0").action.pieceId,get("restore-1").action.pieceId);a.equal(get("remove-1").action.pieceId,get("restore-0").action.pieceId);
});
test("neutral predictions contain no released model, explanation or key; Scissors is visual",()=>{
 const list=library.lessons.flatMap(l=>l.frames.filter(f=>f.elicitation.includes("prediction")).map(f=>[l,f]));
 a.equal(list.length,5);a.equal(list.filter(([l,f])=>f.elicitation==="visual-prediction").length,1);
 for(const [l,f] of list)for(const locale of ["en","af"]){const v=projectFrame(l,f.id,locale);if(f.elicitation==="neutral-prediction")for(const k of ["models","math","look","attention","moment"])a.ok(!(k in v));else a.equal(v.struggleId,"FR-006");}
});
test("all 376 localized teaching frames exclude private routing and keys",()=>{
 const forbidden=new Set(["route","correctOptionId","correct","onCorrect","onOther","nextFrame","answer","tasks","frames"]);
 function check(x){if(x&&typeof x==="object")for(const [k,v] of Object.entries(x)){a.ok(!forbidden.has(k),"private field "+k);check(v);}}
 let n=0;for(const l of library.lessons)for(const f of l.frames){
  const en=projectFrame(l,f.id,"en"),af=projectFrame(l,f.id,"af");check(en);check(af);n+=2;
  a.deepEqual(en.math,af.math);a.deepEqual(en.models?.map(({label,...o})=>o),af.models?.map(({label,...o})=>o));a.deepEqual(en.attention?.map(g=>[g.role,g.targets]),af.attention?.map(g=>[g.role,g.targets]));
  if(f.presentation==="comparison")a.ok(en.models.every(o=>o.usage==="comparison"));
 }a.equal(n,376);
});
test("all 44 independent locale projections are neutral, and historical/unknown tasks fail closed",()=>{
 let n=0;for(const l of library.lessons){for(const id of l.independentTaskIds)for(const locale of ["en","af"]){const v=projectIndependent(l,id,locale);a.deepEqual(Object.keys(v).sort(),["input","lessonId","lessonRevision","locale","mode","prompt","reviewOnly","schema","taskId"]);a.equal(v.mode,"independent");a.ok(["fraction","mixed-or-fraction","integer","yes-no"].includes(v.input));n++;}
  for(const id of [...l.historicalTaskIds,"unknown"])a.throws(()=>projectIndependent(l,id,"en"));a.throws(()=>projectFrame(l,"unknown","en"));a.throws(()=>projectFrame(l,l.entryFrame,"xx"));
 }a.equal(n,44);
});
test("no source blob change or accidental approval permitted",()=>{const s=sources()[0];a.throws(()=>normalize({...s,sha:"wrong"}));const l=C(library.lessons[0]);l.releaseAllowed=true;a.throws(()=>projectFrame(l,l.entryFrame,"en"));a.throws(()=>projectIndependent(l,l.independentTaskIds[0],"en"));});
for(const [name,idx,change] of [
 ["bad slot identity",5,l=>l.frames.find(f=>f.id==="restore-0").action.pieceId="other"],
 ["changed quantity",4,l=>l.frames.find(f=>f.id==="answer").models.find(o=>o.id==="plate").slots[2]=null],
 ["ambiguous selection",0,l=>l.frames.find(f=>f.id==="select").action.values=[0,0,2]],
 ["wrong answer",6,l=>l.tasks.find(t=>t.role==="independent").response.answer="2 3/5"],
 ["hidden target",4,l=>l.frames.find(f=>f.id==="sense").attention[0].targets.push("plate.part.0")],
 ["neutral prediction model",9,l=>l.frames.find(f=>f.id==="predict-operation").math.push({id:"leak",symbol:"−"})],
 ["unexpected target frame",2,l=>l.frames[0].route.frameId="missing"],
 ["wrong line label",8,l=>l.frames.find(f=>f.id==="compare").models[0].marks[1].label="7/8"]
])test("reject "+name,()=>{const l=C(library.lessons[idx]);change(l);a.throws(()=>validate(l));});
