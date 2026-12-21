from pathlib import Path
import base64,sys,subprocess
from playwright.sync_api import sync_playwright
def url(f):
 return 'data:image/png;base64,'+base64.b64encode(Path(f).read_bytes()).decode()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 html='<body style="margin:0"><canvas width=1280 height=720></canvas><script>'+Path('controller.js').read_text()+'\n'+Path('giraffe.js').read_text()+'''
 const board=new Image();board.src="'''+url('../A1.1/stage.png')+'''"
 const list='''+str({f.stem:url(f) for f in Path('../teachers/giraffe').glob('*.png') if f.stem in 'welcoming explaining pointing thinking encouraging celebrating'.split()})+'''
 const images=names.map(n=>{let im=new Image();im.src=list[n];return im})
 const hero=document.createElement('canvas');hero.width=880;hero.height=840
 const play=makeRig(hero,images),out=document.querySelector('canvas'),g=out.getContext('2d')
 const engine=LivingTeacher.create('''+Path('../teachers/manifest.json').read_text()+''',()=>play(null))
 const hold=document.createElement("canvas");hold.width=880;hold.height=840;const h=hold.getContext("2d")
 function frame(t){
  const starts=[0,2.3,4.65,6.6,9.35,11.6,13.25]
  const i=starts.findLastIndex(x=>x<=t),pose=names[i]||'encouraging'
  const ticket=engine.begin({pose,teacher:'giraffe',mode:'teaching',authorised:true,id:'demo',narration:true})
  const beats=[.21,.49,.82,1.25,1.55,2.51,2.81,3.12,3.68,4.03,4.37,4.95,5.27,5.65]
  const openness=Math.max(...beats.map(b=>Math.max(0,1-((t-b)/.16)**2)))
  play(engine.sample(ticket,i===6?2250:1000*(t-starts[i]),{reducedMotion:false,systemReduced:false,muted:false},{ticket,playing:true,openness}))
  if(i>0&&t-starts[i]<.12){
   const mix=(t-starts[i])/.12
   h.clearRect(0,0,880,840);h.globalAlpha=mix;h.drawImage(hero,0,0)
   const prev=names[i-1],old=engine.begin({pose:prev,teacher:"giraffe",mode:"teaching",authorised:true,id:"previous"})
   play(engine.sample(old,LivingTeacher.duration[prev]-1,{reducedMotion:false,systemReduced:false,muted:true}))
   h.globalCompositeOperation="lighter";h.globalAlpha=1-mix;h.drawImage(hero,0,0)
   h.globalAlpha=1;h.globalCompositeOperation="source-over"
   const c=hero.getContext("2d");c.clearRect(0,0,880,840);c.drawImage(hold,0,0)
  }
  g.drawImage(board,0,0);g.save();g.shadowColor='#38180066';g.shadowOffsetY=5;g.shadowBlur=6
  g.drawImage(hero,72,234,371.8,354.9);g.restore()
 }
 </script>'''
 t=b.new_page(viewport=dict(width=1280,height=720)); t.on("pageerror",lambda e:print(str(e)[:100]))
 t.set_content(html)
 t.evaluate('Promise.all([...images,board].map(i=>i.decode()))')
 for k,s in enumerate([.31,1.85,2.81,5.3,7.6,10,12,.66,1.04]):
  t.evaluate('frame('+str(s)+')')
  t.screenshot(path='/tmp/pose'+str(k)+'.png',clip=dict(x=65,y=225,width=390,height=385))
 if 'export' in sys.argv:
  import subprocess
  def encode(name,size,fn):
   proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','25','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',name+'.mp4'],stdin=subprocess.PIPE)
   for j in range(360):
    data=t.evaluate('s=>{frame(s);return out.toDataURL("image/jpeg",.97).split(",")[1]}',j/25)
    proc.stdin.write(base64.b64decode(data))
   proc.stdin.close()
   assert proc.wait()==0
  encode('../Giraffe',1280,None)
