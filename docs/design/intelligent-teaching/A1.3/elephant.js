// A1.3 Elephant review adapter. Coordinates in 400px G3 artwork space.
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
 const head='M-1 -4H402V245H303L291 229Q205 312 110 233L76 254H-1Z'
 const trunk='M225 176Q241 179 253 188Q271 202 290 166C325 134 342 185 319 207Q314 211 305 214Q264 252 224 235Z'
 function eyelids(lid){
  if(!lid)return
  for(const [x,y] of [[157,148],[253,145]]){
   c.save();c.beginPath();c.ellipse(x,y,34,33,0,0,7);c.clip()
   c.beginPath();c.rect(x-36,y-34,72,69*lid);c.clip();src(5);c.restore()
  }
 }
 function mouth(v){
  clip('M151 196Q183 238 234 239L227 253Q195 274 159 224Z',()=>src(4))
  if(v>.01)clip(`M158 197Q184 236 230 239Q${193+v*8} ${247+46*v} 158 197Z`,()=>src(1))
 }
 function nose(i,a){
  if(Math.abs(a)<.0001)return
  // Extend the backing by a few pixels under the rotating distal trunk.
  clip('M262 196Q276 197 291 164C325 134 344 186 320 208L306 214Q287 231 265 237Z',()=>{
   c.drawImage(imgs[i],imgs[i].width*.825,imgs[i].height*.32,imgs[i].width*.083,imgs[i].height*.145,258,145,80,94)
  })
  at(219,208,a,()=>clip(trunk,()=>src(i)))
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {t,breath,nod,cheer,blink,mouth:v,tilt,wave}=s
  const fade=Math.min(1,t/.25,Math.max(0,(LivingTeacher.duration[names[i]]/1000-t)/.35))
  const a=fade*([.072,.044,.033,.014,.041,.016][i])*Math.sin(4*t-.48)
  if(i===3||i===5){
   at(197,387,i===3?tilt:.017*cheer,()=>{
    src(i);eyelids(blink);nose(i,a)
   });return
  }
  const dy=breath+4.4*nod
  const base=i===0?4:i
  clip('M0 264L83 217L294 207L400 259V400H0Z',()=>src(i))
  if(i===0){
   c.clearRect(0,200,95,60)
   clip('M0 212H93V255L34 268H0Z',()=>src(4))
  }
  c.save();c.translate(0,dy)
  at(197,262,tilt+.025*nod,()=>{
   clip(head,()=>src(base))
   eyelids(blink)
   if(i!==4)mouth((i===0?.56:.18)+v*(i===0?.44:.82))
   nose(base,a)
  })
  c.restore()
  if(i===0){
   at(68,265,wave,()=>clip('M32 210Q31 195 49 202Q45 182 68 189Q88 179 89 223Q111 203 114 224L97 250L97 270Q60 300 30 268L39 244Z',()=>src(0)))
  }
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='elephant')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
