// A1.6 Panda. Coordinates in 400-square G3 artwork space.
const names=['welcoming','explaining','pointing','thinking','encouraging','celebrating']
function makeRig(canvas,imgs){
 const ctx=canvas.getContext('2d')
 const layer=document.createElement('canvas')
 layer.width=canvas.width;layer.height=canvas.height
 const c=layer.getContext('2d'),scale=canvas.width/440
 c.scale(scale,scale);c.translate(20,12)
 function clip(d,fn){
  c.save();c.clip(new Path2D(d));fn();c.restore()
 }
 function at(x,y,angle,fn){
  c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);fn();c.restore()
 }
 function src(k,x=0,y=0){c.drawImage(imgs[k],x,y,400,400)}
 const head='M0 -6H400V220L296 254Q199 298 91 252L0 225Z'
 const paw='M297 233Q295 197 319 217L329 192L341 174H393V234L354 265Q329 283 301 261Z'
 function blink(v){
  if(!v)return
  for(const [x,y] of [[150,160],[259,158]]){
   c.save();c.beginPath();c.ellipse(x,y,38,37,0,0,7);c.clip()
   c.beginPath();c.rect(x-40,y-39,80,79*v);c.clip();src(5);c.restore()
  }
 }
 function smile(v){
  if(v<.01)return
  const d=230+20*v
  clip(`M168 209Q204 239 241 209Q224 ${d+1} 205 ${d}Q186 ${d+2} 168 209Z`,()=>{
   c.fillStyle='#410c0c';c.fillRect(165,208,80,48)
   clip(`M178 ${d-12*v}Q204 ${d-31*v} 232 ${d-12*v}V255H178Z`,()=>src(0,0,d-250))
  })
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {t,breath,nod,cheer,blink:lid,mouth,tilt,wave}=s
  if(i===3){
   // Lean with the paw on the cheek, around the planted elbow.
   at(103,382,tilt*.82,()=>{src(3);blink(lid)})
   return
  }
  clip('M0 234L96 250Q185 282 297 249L400 227V401H0Z',()=>src(i))
  if(i===0)c.clearRect(294,207,100,56)
  // The collar stays fixed behind a shallow arc of fur.
  c.save();c.translate(0,breath+4*nod-3*cheer)
  const listen=i===4?.039*Math.sin(Math.PI*Math.min(1,t/1.85))**2:0
  at(196,268,tilt+.018*nod-.026*cheer+listen,()=>{
   clip(head,()=>src(2))
   if(i!==2)clip('M86 69H308V182L281 214L241 210L218 180H192L170 205H108L86 174Z',()=>src(i===0?4:i))
   clip("M164 205L188 182H226L246 205V252H164Z",()=>src(4))
   if(i===5)clip('M162 208Q209 219 246 208L238 242Q209 274 170 243Z',()=>src(5))
   else {blink(lid);if(i<3)smile((i===0?.46:.04)+(i===0?.54:.96)*mouth)}
  })
  c.restore()
  if(i===0){
   at(325,269,wave,()=>clip(paw,()=>src(0)))
   clip('M294 255Q317 278 358 269L356 296H285Z',()=>src(0))
  }
  if(i===1)clip('M299 269L335 228H400V329H303Z',()=>src(1))
  if(i===4)clip('M306 258L332 211H383V325H307Z',()=>src(4))
  if(i===5)clip('M39 238L79 244Q110 247 97 301L40 309ZM294 265Q315 230 359 244V307H299Z',()=>src(5))
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='panda')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
