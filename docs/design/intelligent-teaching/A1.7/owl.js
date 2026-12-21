// A1.7 Owl. Coordinates in 400-square G3 artwork space.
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
 const head='M0 -6H400V205L280 235Q250 227 227 241Q189 257 145 240Q103 228 80 232L0 201Z'
 const wing='M271 286Q270 253 291 231Q313 202 327 177L341 126H402V345H279Z'
 const left='M3 179H39Q100 214 105 262Q92 298 59 319H3Z'
 const right='M277 263Q290 224 348 182H390V320H316Q281 294 277 263Z'
 function eyes(i,v){
  for(const x of [134,250]){
   c.save();c.beginPath();c.ellipse(x,142,44,43,0,0,7);c.clip()
   if(i!==2&&i!==3)src(i)
   if(v>0){
    c.beginPath();c.rect(x-48,96,96,92*v);c.clip();src(5)
   }
   c.restore()
  }
 }
 function beak(v){
  // Slide the lower mandible behind the stationary upper bill.
  clip('M167 180Q186 169 218 181L209 208Q194 229 176 205Z',()=>src(4))
  clip('M173 181L215 182Q195 242 173 181Z',()=>src(5,0,-15*(1-v)))
  clip('M170 178Q191 128 217 178L195 196Z',()=>src(2))
 }
 function draw(i,s){
  c.clearRect(-20,-12,440,430)
  if(s.static){src(i);return}
  const {t,breath,nod,cheer,blink:lid,mouth,tilt,wave}=s
  if(i===3){
   at(153,377,tilt*2.3,()=>{src(3);eyes(i,lid)})
   return
  }
  // Always keep the torso and the resting wing locked to the desk.
  clip('M0 260L84 225Q196 249 282 225L400 260V401H0Z',()=>src(i))
  if(i===0)c.clearRect(276,226,126,110)
  if(i===5){c.clearRect(0,222,88,69);c.clearRect(292,222,108,69)}
  c.save();c.translate(0,(i===5?1.2*cheer:breath+4*nod))
  const incline=i===4?.052*Math.sin(Math.PI*Math.min(1,t/2))**2:0
  at(193,241,tilt+.017*nod-.01*cheer+incline,()=>{
   clip(head,()=>src(2))
   eyes(i,lid)
   if(i===5||i===4)clip('M170 167L194 145L217 168V222H170Z',()=>src(i))
   else beak((i===0?.58:.1)+(i===0?.42:.9)*mouth)
  })
  c.restore()
  if(i===0)at(277,283,wave*.78,()=>clip(wing,()=>src(0)))
  if(i===1)clip('M264 277L307 225L400 190V329H271Z',()=>src(1))
  if(i===5){
   at(85,280,-.095*cheer,()=>clip(left,()=>src(5)))
   at(297,280,.095*cheer,()=>clip(right,()=>src(5)))
  }
 }
 return state=>{
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(!state||state.ticket.teacher!=='owl')return
  draw(names.indexOf(state.ticket.pose),state)
  ctx.drawImage(layer,0,0)
 }
}
