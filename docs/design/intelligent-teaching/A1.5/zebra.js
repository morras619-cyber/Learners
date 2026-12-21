// A1.5 Zebra. Coordinates in 400-square G3 artwork space.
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
 const head='M0 -7H400V195L302 222Q285 245 257 251Q199 292 128 250L86 238Z'
 const ear='M238 43L246 24L275 -5H326V109L268 116L242 88Z'
 const hand='M276 239Q274 215 301 222L305 187H376V257L335 279Q313 289 288 275Z'
 function blink(v){
  if(!v)return
  for(const [x,y] of [[156,166],[250,161]]){
   c.save();c.beginPath();c.ellipse(x,y,34,32,0,0,7);c.clip()
   c.beginPath();c.rect(x-35,y-33,70,67*v);c.clip();src(5);c.restore()
  }
 }
 function talk(v){
  if(v<=0)return
  const depth=242+18*v
  clip(`M165 219Q204 250 245 218Q227 ${depth+3} 204 ${depth}Q183 ${depth+3} 165 219Z`,()=>{
   c.fillStyle='#350909';c.fillRect(162,218,85,48)
   clip(`M174 ${depth-13*v}Q203 ${depth-26*v} 234 ${depth-13*v}V262H174Z`,()=>src(0,0,depth-260))
  })
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {t,breath,nod,cheer,blink:lid,mouth,tilt,wave}=s
  if(i===3){
   at(184,394,tilt,()=>{src(3);blink(lid)})
   return
  }
  clip('M0 254L106 241L258 238L284 253L400 208V401H0Z',()=>src(i))
  if(i===5){c.clearRect(111,216,164,30);clip('M126 234L194 222L265 238L251 257L200 282L149 261Z',()=>src(4,0,-12))}
  if(i===0)c.clearRect(280,188,110,82)
  c.save();c.translate(0,breath+4*nod-4.5*cheer)
  at(199,265,tilt+.021*nod-.018*cheer,()=>{
   // One head silhouette. Keep the glasses, mane and stripes registered.
   clip(head,()=>src(4))
   const flick=i===0?.078*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.45)/.42)))**2:0
   if(flick){
    clip(ear,()=>c.clearRect(243,-6,100,125))
    at(253,89,flick,()=>clip(ear,()=>src(4)))
   }
   if(i===1||i===2||i===5)clip('M111 137Q155 110 193 146H216Q251 104 288 144L281 190L218 199L197 197L119 202Z',()=>src(i))
   if(i===5)clip('M163 215Q204 236 246 215L238 249Q206 281 173 249Z',()=>src(5))
   else {blink(lid);if(i<3)talk((i===0?.43:.08)+(i===0?.57:.92)*mouth)}
  })
  c.restore()
  if(i===0){
   at(312,279,wave,()=>clip(hand,()=>src(0)))
   clip('M281 268Q309 290 338 274L338 303H275Z',()=>src(0))
  }
  if(i===1)clip('M296 263L321 224H400V313H294Z',()=>src(i))
  if(i===4)clip('M284 254L301 210H357V321H288Z',()=>src(i))
  if(i===5)clip('M47 232H99L108 267L98 311H47ZM276 261L297 230H342V314H278Z',()=>src(i))
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='zebra')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
