const assert=require('node:assert/strict')
const {create,duration}=require('./controller')
const manifest=require('../teachers/manifest.json')
const registry=require('./library.json').teachers
const ids=Object.keys(registry)
assert.equal(ids.length,10)
assert.deepEqual(Object.keys(manifest.teachers).sort(),[...ids].sort())
let clears=0
const engine=create(manifest,()=>clears++,registry)
const prefs={systemReduced:false,reducedMotion:false,muted:false}
const frame={id:'demo',teacher:'rhino',mode:'teaching',authorised:true,pose:'explaining',narration:true}
for(const teacher of ids)for(const pose of Object.keys(duration)){
 const ticket=engine.begin({...frame,teacher,pose})
 assert.equal(ticket.path,manifest.teachers[teacher].poses[pose])
 for(const key of ['systemReduced','reducedMotion']){
  const still=engine.sample(ticket,450,{...prefs,[key]:true})
  assert.ok(still.static)
  for(const param of ['breath','blink','mouth','nod','wave','tilt','cheer'])assert.equal(still[param],0)
 }
 for(let t=0;t<duration[pose];t+=16){
  const s=engine.sample(ticket,t,prefs)
  assert.equal(s.static,false)
  assert.ok(Object.values(s).every(v=>typeof v!=='number'||Number.isFinite(v)))
 }
 const end=engine.sample(ticket,duration[pose],prefs)
 if(pose==='celebrating')assert.equal(end,null)
 else assert.equal(end.settled,true)
}
const ticket=engine.begin(frame)
const audio={ticket,playing:true,openness:.7}
assert.equal(engine.sample(ticket,250,prefs,audio).mouth,.7)
assert.equal(engine.sample(ticket,250,{...prefs,muted:true},audio).mouth,0)
const fresh=engine.begin(frame)
assert.equal(engine.sample(ticket,250,prefs),null)
assert.equal(engine.sample(fresh,250,prefs,audio).mouth,0)
for(const change of [{mode:'independent'},{mode:'unrevealed'},{mode:'guided-prediction'},
 {mode:'unknown'},{authorised:false},{teacher:'alien'},{pose:'unknown'},{id:''}]){
 const old=engine.begin(frame)
 const before=clears
 assert.equal(engine.begin({...frame,...change}),null)
 assert.equal(clears,before+1)
 assert.equal(engine.sample(old,300,prefs),null)
}
const guided={...frame,mode:'guided-prediction',visualCue:true,target:'fixture-1'}
const allowed=engine.begin(guided)
assert.equal(engine.sample(allowed,200,prefs).static,true)
assert.equal(engine.begin({...guided,pose:'celebrating'}),null)
engine.cancel()
assert.equal(engine.current(allowed),false)
console.log('60 pose mappings, motion bounds, mute, mode switches, stale tickets and cancellation passed')
