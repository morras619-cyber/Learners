// A1.8 Giraffe. Coordinates in 400-square G3 artwork space.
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
 const head='M0 -6H400V226L236 224Q201 254 150 225L117 217H0Z'
 const neck='M116 192H233V264L225 286L196 308L153 282L116 254Z'
 const waveHand='M254 211L276 213L287 175H346V233L309 263Q286 268 269 255Z'
 function eyes(i,v){
  for(const x of [158,247]){
   c.save();c.beginPath();c.ellipse(x,144,30,30,0,0,7);c.clip()
   if(i===1||i===2)src(i)
   if(v>0||i===5){
    c.beginPath();c.rect(x-32,112,64,i===5?64:v*64);c.clip();src(5)
   }
   c.restore()
  }
 }
 function smile(v){
  const d=209+20*v
  clip(`M168 188Q198 218 237 191Q217 ${d+2} 199 ${d}Q182 ${d+2} 168 188Z`,()=>{
   c.fillStyle="#370807";c.fillRect(165,187,75,53)
   const g=c.createRadialGradient(199,d,0,199,d,19)
   g.addColorStop(0,"#ff9285");g.addColorStop(1,"#b22d35")
   c.fillStyle=g;c.beginPath();c.ellipse(199,d+2,18,4+14*v,0,0,7);c.fill()
  })
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {t,breath,nod,cheer,blink:lid,mouth,tilt,wave}=s
  clip('M0 231H115L138 266L151 275H230L231 226H400V400H0Z',()=>src(i))
  if(i===0)c.clearRect(248,217,102,32)
  const thinking=i===3
  const arc=i===4?.031*Math.sin(Math.PI*Math.min(1,t/2))**2:0
  at(190,288,thinking?0:tilt+.011*nod+arc-.012*cheer,()=>{
   clip(neck,()=>src(thinking?3:4))
   c.save()
   c.translate(0,thinking?0:breath+3.3*nod-3*cheer)
   at(thinking?149:196,thinking?207:222,thinking?tilt*2:.019*nod+arc-.017*cheer,()=>{
    clip(head,()=>src(thinking?3:4))
    eyes(i,lid)
    if(i===5)clip('M153 188H245L236 222Q198 260 156 221Z',()=>src(5))
    if(i<3)smile((i===0?.42:.08)+(i===0?.58:.92)*mouth)
   })
   c.restore()
  })
  if(i===0){
   at(291,260,wave,()=>clip(waveHand,()=>src(0)))
   clip('M264 253Q287 266 315 258L319 281H261Z',()=>src(0))
  }
  if(thinking)clip('M99 250L143 205Q163 193 156 215L143 232Q163 241 149 264L138 274H98Z',()=>src(3))
  if(i===5){
   for(const [x,dir] of [[99,-1],[281,1]]){
    c.save();c.translate(0,-4*cheer)
    at(x,303,dir*.10*cheer,()=>clip(`M${x-25} 236h50v74h-50Z`,()=>src(5)))
    c.restore()
   }
  }
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='giraffe')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
