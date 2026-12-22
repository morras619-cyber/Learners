/* global document */ // Copied unchanged from docs/design/intelligent-teaching/A1.15/adapters.js (Astra). Web only.
const LivingTeacher = require("./controller.js");
const library={"version":"A1.15","poses":["welcoming","explaining","pointing","thinking","encouraging","celebrating"],"teachers":{"rhino":{"poses":{"welcoming":"mobile/assets/mascots/poses/rhino/welcoming.webp","explaining":"mobile/assets/mascots/poses/rhino/explaining.webp","pointing":"mobile/assets/mascots/poses/rhino/pointing.webp","thinking":"mobile/assets/mascots/poses/rhino/thinking.webp","encouraging":"mobile/assets/mascots/poses/rhino/encouraging.webp","celebrating":"mobile/assets/mascots/poses/rhino/celebrating.webp"}},"elephant":{"poses":{"welcoming":"mobile/assets/mascots/poses/elephant/welcoming.webp","explaining":"mobile/assets/mascots/poses/elephant/explaining.webp","pointing":"mobile/assets/mascots/poses/elephant/pointing.webp","thinking":"mobile/assets/mascots/poses/elephant/thinking.webp","encouraging":"mobile/assets/mascots/poses/elephant/encouraging.webp","celebrating":"mobile/assets/mascots/poses/elephant/celebrating.webp"}},"zebra":{"poses":{"welcoming":"mobile/assets/mascots/poses/zebra/welcoming.webp","explaining":"mobile/assets/mascots/poses/zebra/explaining.webp","pointing":"mobile/assets/mascots/poses/zebra/pointing.webp","thinking":"mobile/assets/mascots/poses/zebra/thinking.webp","encouraging":"mobile/assets/mascots/poses/zebra/encouraging.webp","celebrating":"mobile/assets/mascots/poses/zebra/celebrating.webp"}},"panda":{"poses":{"welcoming":"mobile/assets/mascots/poses/panda/welcoming.webp","explaining":"mobile/assets/mascots/poses/panda/explaining.webp","pointing":"mobile/assets/mascots/poses/panda/pointing.webp","thinking":"mobile/assets/mascots/poses/panda/thinking.webp","encouraging":"mobile/assets/mascots/poses/panda/encouraging.webp","celebrating":"mobile/assets/mascots/poses/panda/celebrating.webp"}},"owl":{"poses":{"welcoming":"mobile/assets/mascots/poses/owl/welcoming.webp","explaining":"mobile/assets/mascots/poses/owl/explaining.webp","pointing":"mobile/assets/mascots/poses/owl/pointing.webp","thinking":"mobile/assets/mascots/poses/owl/thinking.webp","encouraging":"mobile/assets/mascots/poses/owl/encouraging.webp","celebrating":"mobile/assets/mascots/poses/owl/celebrating.webp"}},"giraffe":{"poses":{"welcoming":"mobile/assets/mascots/poses/giraffe/welcoming.webp","explaining":"mobile/assets/mascots/poses/giraffe/explaining.webp","pointing":"mobile/assets/mascots/poses/giraffe/pointing.webp","thinking":"mobile/assets/mascots/poses/giraffe/thinking.webp","encouraging":"mobile/assets/mascots/poses/giraffe/encouraging.webp","celebrating":"mobile/assets/mascots/poses/giraffe/celebrating.webp"}},"fox":{"poses":{"welcoming":"mobile/assets/mascots/poses/fox/welcoming.webp","explaining":"mobile/assets/mascots/poses/fox/explaining.webp","pointing":"mobile/assets/mascots/poses/fox/pointing.webp","thinking":"mobile/assets/mascots/poses/fox/thinking.webp","encouraging":"mobile/assets/mascots/poses/fox/encouraging.webp","celebrating":"mobile/assets/mascots/poses/fox/celebrating.webp"}},"rabbit":{"poses":{"welcoming":"mobile/assets/mascots/poses/rabbit/welcoming.webp","explaining":"mobile/assets/mascots/poses/rabbit/explaining.webp","pointing":"mobile/assets/mascots/poses/rabbit/pointing.webp","thinking":"mobile/assets/mascots/poses/rabbit/thinking.webp","encouraging":"mobile/assets/mascots/poses/rabbit/encouraging.webp","celebrating":"mobile/assets/mascots/poses/rabbit/celebrating.webp"}},"penguin":{"poses":{"welcoming":"mobile/assets/mascots/poses/penguin/welcoming.webp","explaining":"mobile/assets/mascots/poses/penguin/explaining.webp","pointing":"mobile/assets/mascots/poses/penguin/pointing.webp","thinking":"mobile/assets/mascots/poses/penguin/thinking.webp","encouraging":"mobile/assets/mascots/poses/penguin/encouraging.webp","celebrating":"mobile/assets/mascots/poses/penguin/celebrating.webp"}},"lion":{"poses":{"welcoming":"mobile/assets/mascots/poses/lion/welcoming.webp","explaining":"mobile/assets/mascots/poses/lion/explaining.webp","pointing":"mobile/assets/mascots/poses/lion/pointing.webp","thinking":"mobile/assets/mascots/poses/lion/thinking.webp","encouraging":"mobile/assets/mascots/poses/lion/encouraging.webp","celebrating":"mobile/assets/mascots/poses/lion/celebrating.webp"}}}}
const names=library.poses
// x, fixed upper contour and lower contour, relative to (220,260).
// Welcoming, pointing and the smile seam of encouraging. Eye centres
// use the 200 x 120 registration window on (140,120), at 1.8 source px/unit.
// Hand landmarks are in 640px source coordinates, wrist then raised hand.
const landmarks={
 rhino:[
 [[30,93,93],[46,106,123],[66,115,148],[89,121,162],[112,123,165],[135,122,159],[155,117,141],[182,107,107]],
 [[19,97,97],[45,112,132],[65,120,151],[90,126,163],[115,127,157],[138,123,137],[155,117,117]],
 [[33,114],[52,121],[80,126],[105,127],[128,124],[153,117],[172,103]],
 [[55,70,152,63],[46,71,145,63]],[102,435,94,376]],
 elephant:[
 [[40,60,60],[55,78,92],[73,92,123],[92,104,141],[111,113,148],[128,118,145],[145,123,123]],
 [[47,65,65],[59,81,95],[76,96,122],[94,106,140],[113,115,148],[134,121,144],[149,124,124]],
 [[48,81],[67,100],[87,112],[107,119],[124,123],[142,125]],
 [[60,64,147,61],[64,65,149,60]],[107,430,104,369]],
 zebra:[
 [[46,93,93],[66,106,124],[84,113,146],[107,116,155],[125,114,149],[144,108,127],[168,96,96]],
 [[54,98,98],[72,111,126],[89,117,141],[109,120,147],[128,118,138],[145,114,114]],
 [[58,105],[76,118],[94,125],[112,127],[134,123],[153,113]],
 [[60,81,145,77],[60,81,145,77]],[517,442,533,384]],
 panda:[
 [[54,79,79],[73,91,115],[89,97,132],[106,99,140],[123,98,136],[142,94,116],[162,78,78]],
 [[68,89,89],[86,99,113],[103,102,128],[119,102,128],[136,99,114],[154,90,90]],
 [[62,90],[78,101],[100,106],[117,107],[136,102],[154,92]],
 [[56,74,152,73],[55,73,152,73]],[511,439,522,382]],
 owl:[
 [[51,24,24],[61,30,46],[73,34,66],[86,43,77],[97,40,73],[107,32,55],[119,25,25]],
 [[56,29,29],[68,36,52],[80,44,68],[92,52,73],[103,45,66],[117,34,34]],
 [[55,29],[72,42],[92,50],[106,43],[124,29]],
 [[39,60,145,61],[41,60,147,60]],[485,400,546,323]],
 giraffe:[
 [[48,41,41],[63,55,74],[79,65,99],[96,68,106],[114,68,100],[129,65,81],[148,59,59]],
 [[54,43,43],[67,57,74],[82,66,97],[99,70,105],[115,70,99],[128,68,84],[141,65,65]],
 [[55,47],[69,63],[89,73],[108,75],[129,70],[148,55]],
 [[61,62,140,63],[62,62,141,63]],[478,426,476,364]],
 fox:[
 [[34,75,75],[55,89,107],[78,96,135],[97,96,142],[115,94,137],[135,90,116],[155,75,75]],
 [[42,79,79],[62,93,111],[82,99,134],[102,96,140],[119,98,133],[134,94,114],[151,86,86]],
 [[45,82],[62,95],[83,101],[102,101],[122,100],[142,91],[155,80]],
 [[53,79,138,76],[55,79,139,76]],[512,445,535,380]],
 rabbit:[
 [[46,103,103],[64,116,132],[86,119,157],[94,133,163],[116,133,165],[127,117,159],[141,113,137],[160,100,100]],
 [[57,109,109],[74,118,135],[92,119,157],[99,134,162],[119,133,163],[128,119,156],[141,114,136],[158,105,105]],
 [[57,111],[76,120],[90,122],[99,137],[119,137],[129,121],[142,117],[155,108]],
 [[62,93,144,91],[63,93,144,91]],[493,461,524,403]],
 penguin:[
 [[35,52,52],[54,59,74],[72,62,94],[91,63,102],[103,62,97],[118,60,76],[141,51,51]],
 [[38,57,57],[59,65,74],[80,69,93],[97,70,97],[112,69,91],[128,63,75],[145,55,55]],
 [[39,55],[61,67],[86,72],[103,71],[124,64],[142,51]],
 [[47,71,138,70],[48,72,139,69]],[504,424,544,346]],
 lion:[
 [[41,76,76],[63,87,112],[84,89,136],[104,83,142],[125,87,136],[142,87,112],[164,75,75]],
 [[49,72,72],[67,89,107],[90,94,131],[111,94,138],[128,87,136],[142,90,124],[163,89,89]],
 [[47,80],[64,96],[86,101],[103,100],[116,94],[133,99],[149,98],[168,87]],
 [[59,75,144,70],[65,76,150,70]],[494,416,526,347]]
}

// A1.14 profiles. Coordinates on 640px WebPs relative to jaw (220,260)
// and eye (160,180). Lip knots are [x,hinge,lower edge].
// Eyes are [centre x,y, radius x,y, closed donor centre x,y, donor half width].
const profiles={
 rhino:[.97,[[49,114,114],[63,119,135],[77,122,148],[97,122,155],[113,120,154],[129,118,146],[142,116,129],[150,113,113]],[[63,69,59,54,69,67,46],[241,54,55,49,242,55,42]]],
 elephant:[.86,[[47,69,69],[58,84,97],[73,96,121],[90,106,139],[106,114,147],[122,119,149],[137,123,143],[148,125,125]],[[94,59,53,50,104,60,41],[245,53,48,46,245,58,38]]],
 zebra:[1,[[73,110,110],[86,116,122],[99,120,136],[115,121,145],[128,121,146],[139,119,137],[150,112,112]],[[89,85,53,51,95,85,41],[241,80,47,47,236,81,36]]],
 panda:[1,[[78,93,93],[91,100,115],[102,105,127],[120,107,134],[135,106,130],[146,102,116],[158,94,94]],[[85,241,60,59,82,244,47],[260,235,59,57,252,242,44]]],
 owl:[.76,[[60,28,28],[71,33,48],[82,37,63],[94,40,71],[104,45,70],[111,48,61],[118,37,37]],[[62,214,62,61,62,209,53],[246,219,63,62,242,214,53]]],
 giraffe:[.95,[[71,51,51],[82,58,66],[96,63,82],[111,66,90],[122,67,90],[132,66,80],[143,61,61]],[[95,215,45,44,96,216,37],[236,215,44,43,231,217,36]]],
 fox:[1,[[49,79,79],[67,91,104],[83,98,122],[103,100,131],[118,99,127],[132,96,111],[146,90,90]],[[83,411,53,53,76,414,44],[234,405,50,51,233,409,41]]],
 rabbit:[1,[[78,116,116],[94,120,133],[106,121,146],[112,131,151],[126,132,154],[139,131,149],[144,119,144],[156,115,115]],[[101,438,53,51,95,440,40],[245,433,49,49,238,437,39]]],
 penguin:[.8,[[47,64,64],[65,68,77],[84,69,92],[100,69,100],[111,68,99],[123,65,89],[139,56,56]],[[75,404,53,51,70,402,46],[233,397,50,52,232,402,43]]],
 lion:[1,[],[[90,76,48,48,98,74,38],[235,65,48,48,244,66,38]]]
}
// Eye coordinates in review strip rows 164px high.
function makeFace(id,imgs,pose){
 const [strength,original,eyes]=profiles[id]
 const [welcome,point,closed,centres]=landmarks[id]
 const curve=pose===0?welcome:pose===2?point:original
 const row=id==="lion"?0:Math.floor(Object.keys(profiles).indexOf(id)/3)*164
 const tile=surface(200,200),g=tile.getContext('2d',{willReadFrequently:true})
 g.drawImage(imgs[pose],220,260,200,200,0,0,200,200)
 const src=g.getImageData(0,0,200,200).data,out=g.createImageData(200,200)
 const cols=[]
 for(let j=1;j<curve.length;j++){
  const a=curve[j-1],b=curve[j]
  for(let x=a[0];x<b[0];x++){
   const interp=k=>a[k]+(b[k]-a[k])*(x-a[0])/(b[0]-a[0])
   cols.push([x,interp(1),interp(2)])
  }
 }
 function jaw(c,amount){
  if(!amount)return
  for(const [x,top,low] of cols){
   const beak=id==="owl"||id==="penguin",stop=low+(beak?22:14),shift=(low-top)*strength*amount,edge=low-shift
   for(let y=Math.ceil(top);y<stop;y++){
    const sy=y<edge?top+(y-top)/(1-amount*strength):y+shift*Math.min(1,(stop-y)/(stop-edge-(beak?13:6)))
    const dest=4*(y*200+x),i=4*(Math.floor(sy)*200+x),f=sy%1
    for(let k=0;k<3;k++)out.data[dest+k]=src[i+k]*(1-f)+src[i+800+k]*f
    out.data[dest+3]=255*Math.min(1,(y-top)/2,(stop-y)/4,(x-curve[0][0])/6,(curve.at(-1)[0]-x)/6)
   }
  }
  g.putImageData(out,0,0)
  c.drawImage(tile,220,260)
 }
 function blink(c,v){
  if(v<=0)return
  for(const [k,[x,y,w,h,a,b,l]] of eyes.entries()){
   const pair=centres[pose===0||pose===4?0:1]
   const ex=pose===1?160+x:140+pair[k*2]*1.8
   const ey=pose===1?180+y-row:120+pair[k*2+1]*1.8
   const cx=160+a,cy=180+b-row,r=1.32*(1-Math.min(1,1.1*v))
   c.save();c.translate(ex,ey);c.scale(w,h)
   c.beginPath();c.ellipse(0,0,1,1,0,0,2*Math.PI);c.clip()
   for(const d of [-1,1]){
    c.save();c.beginPath();c.moveTo(-1.1,d*1.1);c.lineTo(1.1,d*1.1)
    c.lineTo(1.1,.63+d*r*(d<0?.87:1));c.quadraticCurveTo(0,-.79+d*r*(d<0?.87:1),-1.1,.63+d*r*(d<0?.87:1));c.closePath();c.clip()
    // The painted lid follows the upper edge. Fill its far edge by
    // sampling neighbouring fur inside the glasses, away from the lash.
    if(d===1&&(id==="fox"||id==="penguin")){c.beginPath();c.moveTo(-1,.52);c.quadraticCurveTo(0,1.36,1,.52);c.lineTo(1,-1);c.lineTo(-1,-1);c.closePath();c.clip()}
    const drift=d<0?r*.87:0
    c.drawImage(imgs[5],cx-l*.38,cy+l*.29,l*.76,l*.22,-1,-1,2,2)
    c.save()
    c.translate(0,-drift)
    c.beginPath();c.ellipse(0,0,.995,.995,0,0,Math.PI*2);c.clip()
    if(d<0)c.drawImage(imgs[5],cx-l*1.06,cy-l*1.04,l*2.12,l*2.08,-1,-1,2,2)
    else c.drawImage(imgs[5],cx-l*.58,cy+l*.25,l*1.16,l*.35,-1,-.1,2,1.1)
    c.restore()
    c.restore()
   }
   c.restore()
  }
 }
 // Open a closed smile from the seam. Use only painted inner-mouth pixels
 // from welcoming. The lower lip carries its own chin texture back to rest.
 if(pose===4){
  g.drawImage(imgs[0],220,260,200,200,0,0,200,200)
  const donor=g.getImageData(0,0,200,200).data
  const at=(path,u,n)=>{
   const x=path[0][0]+u*(path.at(-1)[0]-path[0][0])
   let j=1
   while(j<path.length-1&&x>path[j][0])j++
   const a=path[j-1],b=path[j]
   return a[n]+(x-a[0])/(b[0]-a[0])*(b[n]-a[n])
  }
  const left=closed[0][0],width=closed.at(-1)[0]-left
  const lip=[]
  for(let x=left;x<left+width;x++){
   const u=(x-left)/width,v=.12+.76*u
   const top=at(closed,u,1)
   const sx=Math.round(welcome[0][0]+v*(welcome.at(-1)[0]-welcome[0][0]))
   lip.push([x,top,sx,at(welcome,v,1)+2,at(welcome,v,2)-1,Math.sin(Math.PI*u)**1.25])
  }
  return {blink,jaw(c,amount){
   if(!amount)return
   for(const [x,top,sx,start,end,weight] of lip){
    const gap=amount*weight*Math.min(30,(end-start)*.63)
    for(let y=Math.floor(top);y<top+39;y++){
     const dy=y-top
     const a=dy>=0&&dy<gap
     const sample=a?start+(end-start)*dy/gap:y-gap*Math.max(0,(39-dy)/(39-gap))
     const p=4*(Math.floor(sample)*200+(a?sx:x)),f=sample%1,q=4*(y*200+x)
     const data=a?donor:src
     for(let k=0;k<3;k++)out.data[q+k]=data[p+k]*(1-f)+data[p+800+k]*f
     out.data[q+3]=255*Math.min(1,gap/2,Math.max(0,dy+1),(39-dy)/7)
    }
   }
   g.putImageData(out,0,0);c.drawImage(tile,220,260)
  }}
 }
 return {blink,jaw}
}

// A1.4 Lion. G3 artwork coordinates at 400 square.
// Review only. Measurements in the original 640px explaining pose.
// Each column has a fixed upper lip and a lower lip that follows a common jaw.
function lionDetail(imgs){
 const tile=document.createElement('canvas')
 tile.width=144;tile.height=86
 const g=tile.getContext('2d',{willReadFrequently:true})
 g.drawImage(imgs[1],230,318,144,86,0,0,144,86)
 const original=g.getImageData(0,0,144,86).data
 const result=g.createImageData(144,86)
 const curve=[[244,326,326],[251,337,341],[263,345,360],[278,351,378],[292,353,389],[308,354,396],[324,352,399],[336,348,397],[343,345,394],[352,348,386],[362,349,371],[372,347,348]]
 const columns=[]
 for(let x=0;x<144;x++){
  const px=x+230
  const j=curve.findIndex(p=>p[0]>px)
  if(j<=0)continue
  const a=curve[j-1],b=curve[j]
  const at=k=>a[k]+(b[k]-a[k])*(px-a[0])/(b[0]-a[0])-318
  columns.push([x,at(1),at(2)])
 }
 function jaw(c,amount){
  if(!amount)return
  for(const [x,top,bottom] of columns){
   const travel=amount*(bottom-top)
   const lip=bottom-travel
   for(let y=0;y<86;y++){
    const dst=(144*y+x)*4
    if(y<=top){result.data[dst+3]=0;continue}
    const tail=Math.min(8,(85-bottom)*.7)
    const row=y<lip?top+(y-top)/(1-amount):y+travel*Math.min(1,(85-y)/(85-lip-tail))
    const idx=(144*Math.floor(row)+x)*4, f=row%1
    for(let k=0;k<3;k++)result.data[dst+k]=original[idx+k]*(1-f)+original[(Math.floor(row)<85?idx+576:idx)+k]*f
    result.data[dst+3]=255*Math.min(1,(y-top)/2,(85-y)/3,(x-14)/8,(142-x)/7)
   }
  }
  g.putImageData(result,0,0)
  c.drawImage(tile,230/1.6,318/1.6,90,86/1.6)
 }
 function blink(c,v){
  if(!v)return
  for(const [x,y] of [[155,161],[248,153]]){
   c.save()
   c.translate(x,y)
   const u=Math.min(1,v*1.1),r=39*(1-u)
   const cx=x===155?258:404,cy=x===155?254:246
   c.translate(x===155?1:-1,-1)
   c.beginPath();c.ellipse(0,0,30,30,0,0,Math.PI*2);c.clip()
   for(const dir of [-1,1]){
    c.save()
    c.beginPath();c.moveTo(-34,dir*34);c.lineTo(34,dir*34)
    c.lineTo(34,21+dir*r)
    c.quadraticCurveTo(0,-24+dir*r,-34,21+dir*r);c.closePath();c.clip()
    c.drawImage(imgs[5],cx-29,cy-30,58,12,-31,-31,62,62)
    if(dir===-1)c.drawImage(imgs[5],cx-44,cy-19,88,43,-30,-12-r,60,27)
    c.restore()
   }
   c.restore()
  }
 }
 return {jaw,blink}
}

// A single shared, premultiplied texture. Bind weights are in native artwork units.
function skeleton(){
 const plane=surface(704,672)
 const gl=plane.getContext('webgl2',{premultipliedAlpha:true,depth:false,antialias:false})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,body){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+body)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 uniform vec4 hand,head,moves;
 out vec2 uv;
 vec2 rotateAt(vec2 p,vec2 o,float a){
   float c=cos(a),s=sin(a);
   return mat2(c,s,-s,c)*(p-o)+o;
 }
 void main(){
   int cell=gl_VertexID/6, k=gl_VertexID%6;
   vec2 p=8.*(vec2(cell%80,cell/80)+vec2(k==1||k==3||k==4?1.:0.,k==2||k==4||k==5?1.:0.));
   uv=p/640.;
   float anchor=1.-smoothstep(493.,595.,p.y);
   float face=(1.-smoothstep(385.,524.,p.y))*(1.-smoothstep(175.,315.,abs(p.x-320.)));
   vec2 q=mix(p,rotateAt(p,vec2(320.,422.),head.x)+head.yz,face);
   float w=1.-smoothstep(.48,1.,length((p-hand.zw)/vec2(135.,166.)));
   q=mix(q,rotateAt(p,hand.xy,moves.x)+vec2(moves.y,moves.z),w);
   vec2 o=vec2(p.x<320.?100.:540.,417.);
   float fist=1.-smoothstep(65.,178.,length(p-o));
   q+=moves.w*vec2((p.x-320.)*.026*fist,-9.-16.*fist);
   q=mix(p,q,anchor);
   gl_Position=vec4((q+vec2(32.,19.))/vec2(352.,-336.)+vec2(-1.,1.),0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`uniform sampler2D paint; in vec2 uv;out vec4 color;
 void main(){color=texture(paint,uv);}`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
 const loc=['head','hand','moves'].map(n=>gl.getUniformLocation(program,n))
 return (texture,id,i,s)=>{
  if(gl.isContextLost())return null
  const hand=i===0?landmarks[id][4]:i===2?[453,482,548,541]:i===4?[492,497,524,431]:[-500,-500,-500,-500]
  const point=i===2?s.nod:0,nod=i===4?s.nod:0
  const angle=s.tilt*(i===3?1.85:.94)+s.nod*.023+s.cheer*.011
  gl.uniform4f(loc[0],angle,i===3?-3*s.tilt:0,s.breath*1.4+s.nod*8,0)
  gl.uniform4fv(loc[1],hand)
  gl.uniform4f(loc[2],s.wave*.83+point*.065-.06*nod,point*5,point*5-nod*9,s.cheer)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture)
  gl.drawArrays(gl.TRIANGLES,0,80*80*6)
  return plane
 }
}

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
