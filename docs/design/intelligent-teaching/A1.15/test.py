from assets import *
with sync_playwright() as p:
 t=page(p)
 print(t.evaluate("""()=>{
 const canvas=surface(704,672),c=canvas.getContext('2d',{willReadFrequently:true})
 const pixels=()=>new Uint32Array(c.getImageData(0,0,704,672).data.buffer)
 const check=(ok,name)=>{if(!ok)throw Error(name)}
 let rest=0,motion=0,talking=0,silent=0
 for(const id of ids){
  const draw=adapters[id](canvas,art[id])
  for(const [i,pose] of names.entries()){
   const key=id+' '+pose,e=createMotion(()=>draw(null))
   const ticket=e.begin({teacher:id,pose,id:key,authorised:true,mode:'teaching',narration:true})
   const prefs={muted:false,systemReduced:false,reducedMotion:false}
   const audio={ticket,playing:true,openness:.8}
   const render=s=>{draw(s);return pixels()}
   const eq=(a,b)=>a.every((v,i)=>v===b[i])
   c.clearRect(0,0,704,672);c.drawImage(art[id][i],32,19.2,640,640)
   const still=pixels()
   check(eq(still,render(e.sample(ticket,0,prefs))),key+' rest');rest++
   const s=e.sample(ticket,400,prefs)
   const mid=render(s)
   check(!eq(still,mid)&&mid.some(v=>v),key+' motion');motion++
   const speak=render(e.sample(ticket,400,prefs,audio))
   if(i===3||i===5){check(eq(mid,speak),key+' silent');silent++}
   else{check(!eq(mid,speak),key+' speech');talking++}
   check(eq(mid,render(e.sample(ticket,400,prefs,{...audio,openness:0}))),key+' paused')
   check(eq(mid,render(e.sample(ticket,400,{...prefs,muted:true},audio))),key+' muted')
   check(eq(still,render(e.sample(ticket,400,{...prefs,systemReduced:true},audio))),key+' reduced')
   if(i!==5){
    check(!eq(still,render(e.sample(ticket,timing[i],prefs))),key+' blink')
    check(eq(still,render(e.sample(ticket,3600,prefs))),key+' settled')
   }else check(!render(e.sample(ticket,1700,prefs)).some(v=>v),key+' cheer end')
   e.cancel()
   check(!pixels().some(v=>v)&&!e.sample(ticket,550,prefs,audio),key+' cancel')
  }
 }
 return {rest,motion,talking,silent}
}"""))
