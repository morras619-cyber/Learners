// Local Canvas adapter derived from the approved A1.1 masks. Rhino only.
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
 const face='M0 -5H400V190H324Q321 225 277 253Q225 284 191 283Q149 284 86 239Q63 218 65 190H0Z'
 const torso='M0 243L50 235L51 212L123 192H310L317 222H400V400H0Z'
 function eyes(i,lid){
  for(const [x,y] of [[145,154],[245,144]]){
   c.save();c.translate(x,y);c.rotate(-.095)
   c.beginPath();c.ellipse(0,0,35,32,0,0,7);c.clip()
   c.rotate(.095);c.translate(-x,-y)
   if(i===1||i===2||i===3)src(i)
   if(lid>0){
    c.save();c.beginPath();c.rect(x-42,y-42,84,10+70*lid);c.clip()
    src(5);c.restore()
   }
   c.restore()
  }
 }
 function mouth(v){
  if(v<.012)return
  const y=242+v*29
  const d=new Path2D(`M136 211 C156 254 252 255 265 199 C250 ${222+v*11} 238 ${y-2} 203 ${y} C169 ${y+1} 153 ${234+v*4} 136 211`)
  c.save();c.clip(d)
  const g=c.createLinearGradient(0,224,0,y)
  g.addColorStop(0,'#2d0707');g.addColorStop(.62,'#57110e');g.addColorStop(1,'#991f20')
  c.fillStyle=g;c.fillRect(130,190,145,94)
  const tongue=c.createRadialGradient(202,y,0,202,y,34)
  tongue.addColorStop(0,'#ff9994');tongue.addColorStop(1,'#af3538')
  c.fillStyle=tongue;c.beginPath();c.ellipse(198,y+4,33,22*v,-.04,0,7);c.fill()
  c.restore()
 }
 function draw(i,state){
  c.clearRect(-20,-12,440,430)
  if(state.static){src(i);return}
  const {breath,nod,cheer:joy,blink:lid,mouth:speak,tilt,wave}=state
  const dy=1.6+breath+3.4*nod
  const smile=i===0?.32:0
  if(i===3||i===5){
   // Keep original cheek contact and sleeve silhouettes through the held gesture.
   const roll=i===3?tilt:.016*joy
   at(193,382,roll,()=>{
    src(i)
    if(i===3 && lid>0)eyes(i,lid)
   })
   return
  }
  // The original torso and desk edge stay fixed.
  clip(torso,()=>src(i))
  // Back the moving jaw with a continuous neck, above the hood.
  clip('M101 220Q199 262 292 218L265 263L181 303L118 263Z',()=>src(4))
  if(i===0) c.clearRect(0,185,84,70)
  c.save()
  c.translate(0,dy)
  at(196,268,tilt+.019*nod,()=>{
   clip(face,()=>src(4))
   eyes(i,lid)
    mouth(smile+(1-smile)*speak*.9)
  })
  c.restore()
  if(i===0){
   // Cover the original raised hand with the clean opposite side of a resting pose.
   clip('M0 175H69L79 230L97 245L91 266L0 253Z',()=>{c.clearRect(0,190,110,100);src(1)})
   c.save();c.translate(0,dy)
   clip('M0 129H105V252Q62 229 65 181H0Z',()=>src(4));c.restore()
   at(61,272,wave,()=>clip('M0 160H76L81 214Q91 196 104 205Q111 211 105 222L92 246L96 270Q61 298 19 265Z',()=>src(0)))
  }
  if(i===4)clip('M325 210H360V251H317Z',()=>src(4))
 }
 return function render(state){
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state || state.ticket.teacher!=='rhino')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
