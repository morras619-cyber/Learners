const surface=(width,height)=>Object.assign(document.createElement('canvas'),{width,height})
let mesh
// The host calls sample once per ticket time. No playback starts here.
function createMotion(clear){
 const controller=(typeof LivingTeacher!=="undefined"?LivingTeacher:require("./controller")).create(library,clear,library.teachers)
 let last=0,amount=0,speed=0,started=false,release=null
 function reset(){last=amount=speed=0;started=false;release=null}
 function begin(frame){reset();return controller.begin(frame)}
 function cancel(){reset();controller.cancel()}
 function sample(ticket,ms,prefs,audio){
  const s=controller.sample(ticket,ms,prefs,audio)
  if(!s)return null
  const valid=audio?.ticket===ticket&&audio?.playing===true&&Number.isFinite(audio.openness)
  if(!valid||s.static||(!s.mouth&&!audio.ending)||prefs.muted!==false||ms<last){reset();return s}
  if(!started&&s.mouth<=0)return s
  if(!started){last=ms-20;started=true}
  let dt=Math.min(100,ms-last);last=ms
  const target=audio.ending?0:ticket.pose==="encouraging"?.85*s.mouth:.67-.57*s.mouth
  if(audio.ending)release??=ms
  else release=null
  while(dt>0){
   const h=Math.min(5,dt)/5
   speed+=((target-amount)*.032-speed*.31)*h
   amount+=speed*h;dt-=5
  }
  const gain=release===null?1:Math.max(0,1-(ms-release)/160)
  s.jaw=amount*gain
  return s
 }
 return {begin,cancel,current:controller.current,sample}
}
function makeRig(id,canvas,imgs){
 const ctx=canvas.getContext('2d')
 const layer=surface(640,640),c=layer.getContext('2d'),faces=[]
 const base=(g,img)=>g.drawImage(img,32,19.2,640,640)
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!==id)return
  const i=names.indexOf(state.ticket.pose)
  if(i<0)return
  const s=state,src=imgs[i]
  ctx.save();ctx.scale(canvas.width/704,canvas.height/672)
  const active=!s.static&&(s.tilt||s.nod||s.wave||s.breath||s.blink||s.cheer||s.jaw||s.mouth)
  if(!active){base(ctx,src);ctx.restore();return}
  const lion=id==='lion'&&i===1
  c.clearRect(0,0,640,640);c.drawImage(src,0,0)
  if(i!==5){
   const f=faces[i]??=(lion?lionDetail(imgs):makeFace(id,imgs,i))
   const jaw=Math.max(0,Math.min(.92,s.jaw??(i===4?s.mouth:s.mouth*.55)))
   c.save()
   if(lion)c.scale(1.6,1.6)
   if(i!==3)f.jaw(c,jaw)
   f.blink(c,s.blink);c.restore()
  }
  if(i===1){
   ctx.translate(32,19.2)
   if(lion){
    ctx.translate(313.6,420.8+s.breath*1.6);ctx.rotate(s.tilt);ctx.translate(-313.6,-420.8)
   }else{
    ctx.translate(320,604);ctx.rotate(s.tilt*.6);ctx.scale(1,1-s.breath/300);ctx.translate(-320,-604)
   }
   ctx.drawImage(layer,0,0)
  }else{
   if(mesh===undefined)mesh=skeleton()
   const plane=mesh?.(layer,id,i,s)
   if(plane)ctx.drawImage(plane,0,.2)
   else base(ctx,src)
  }
  ctx.restore()
 }
}
const adapters=Object.fromEntries(Object.keys(landmarks).map(id=>[id,(canvas,imgs)=>makeRig(id,canvas,imgs)]))
if(typeof module!=='undefined')module.exports={library,names,adapters,createMotion}
