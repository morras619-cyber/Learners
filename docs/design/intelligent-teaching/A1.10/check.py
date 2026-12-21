from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_content(Path('../Rabbit.html').read_text())
 t.wait_for_selector('canvas:not(.hidden)',timeout=15000)
 for name in ['welcoming','explaining','pointing','thinking','encouraging','celebrating']:
  t.click('[data-pose='+name+']')
  assert 'Rabbit motion' in t.inner_text('output') and name in t.inner_text('output')
 t.wait_for_selector('[data-pose=encouraging][aria-pressed=true]')
 t.emulate_media(reduced_motion='reduce')
 t.wait_for_function("document.querySelector('output').textContent.includes('Reduced')")
 for mode in ['independent','unrevealed']:
  t.select_option('#mode','teaching')
  t.click('[data-pose=pointing]')
  t.select_option('#mode',mode)
  t.wait_for_timeout(300)
  assert t.is_visible('.hidden') and t.is_disabled('#speak')
  assert t.evaluate('ctx.getImageData(0,0,1280,720).data.every(x=>x===0)')
 assert not errors,errors
 print('Six poses, celebration return, system reduced motion and both restricted modes passed')
 # Isolate expressions from movement and compare opaque head spans above the wings.
 widths=t.evaluate("""()=>{
   const e=LivingTeacher.create(roster,()=>{})
   return ['welcoming','celebrating'].map(pose=>{
    const ticket=e.begin({pose,teacher:'rabbit',mode:'teaching',authorised:true,id:pose})
    rig(e.sample(ticket,0,{reducedMotion:false,systemReduced:false,muted:true}))
    const g=hero.getContext('2d')
    return [110,145,174,190,203].map(y=>{
     const row=g.getImageData(0,2*(y+12),880,1).data
     const opaque=Array.from({length:880},(_,x)=>row[4*x+3]>128)
     return [opaque.indexOf(true),opaque.lastIndexOf(true)]
    })
   })
 }""")
 assert widths[0]==widths[1] and all(0<a<b for a,b in widths[0]), widths
 print('Greeting and cheer head spans match at five heights',widths[0])
 stable=t.evaluate("""()=>{
   const e=LivingTeacher.create(roster,()=>{}),g=hero.getContext('2d')
   return names.every(pose=>{
    const ticket=e.begin({pose,teacher:'rabbit',mode:'teaching',authorised:true,id:pose})
    let baseline
    return [0,320,720,1010,1400].every(ms=>{
      rig(e.sample(ticket,ms,{reducedMotion:false,systemReduced:false,muted:true}))
      const strip=g.getImageData(0,778,880,46).data
      baseline ??=strip
      return strip.some(x=>x>0)&&strip.every((x,k)=>x===baseline[k])
    })
   })
 }""")
 assert stable
 print('Desk contact pixels stable in five samples of each gesture')
 ear_changes=t.evaluate("""()=>{
   const e=LivingTeacher.create(roster,()=>{}),g=hero.getContext('2d')
   const ticket=e.begin({pose:'welcoming',teacher:'rabbit',mode:'teaching',authorised:true,id:'ear'})
   const state=e.sample(ticket,0,{reducedMotion:false,systemReduced:false,muted:true})
   function tips(t){
     rig({...state,t})
     return [70,510].map(x=>g.getImageData(x,24,285,118).data)
   }
   const ref=tips(0)
   return [.4,.72,1.1,2.2].map(t=>tips(t).map((tip,i)=>tip.some((v,k)=>v!==ref[i][k])))
 }""")
 assert ear_changes==[[True,False],[True,True],[False,False],[False,False]],ear_changes
 print('Ear movement staggered and settled by 1.10 seconds')
