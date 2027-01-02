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
