from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_content(Path('../Penguin.html').read_text())
 t.wait_for_selector('canvas:not(.hidden)',timeout=15000)
 for name in ['welcoming','explaining','pointing','thinking','encouraging','celebrating']:
  t.click('[data-pose='+name+']')
  assert 'Penguin motion' in t.inner_text('output') and name in t.inner_text('output')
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
    const ticket=e.begin({pose,teacher:'penguin',mode:'teaching',authorised:true,id:pose})
    rig(e.sample(ticket,0,{reducedMotion:false,systemReduced:false,muted:true}))
    const g=hero.getContext('2d')
    return [40,80,110,130,150].map(y=>{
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
    const ticket=e.begin({pose,teacher:'penguin',mode:'teaching',authorised:true,id:pose})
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
 bill=t.evaluate("""()=>{
   const e=LivingTeacher.create(roster,()=>{}),g=hero.getContext('2d')
   const ticket=e.begin({pose:'explaining',teacher:'penguin',mode:'teaching',authorised:true,narration:true,id:'bill'})
   function render(openness,muted){
     rig(e.sample(ticket,0,{reducedMotion:false,systemReduced:false,muted},{ticket,playing:true,openness}))
     return g.getImageData(0,0,880,840).data
   }
   const rest=render(0,false),open=render(1,false),silent=render(1,true)
   let changes=0
   for(let k=0;k<rest.length;k++){
     if(silent[k]!==rest[k])return false
     if(open[k]===rest[k])continue
     const x=Math.floor(k/4)%880,y=Math.floor(k/3520)
     // Explaining bill offset (6,1), artwork origin (20,12), double density.
     if(x<2*(155+6+20)||x>=2*(230+6+20)||y<2*(194+1+12)||y>=2*(237+1+12))return false
     changes++
   }
   return changes>100
 }""")
 assert bill
 print('Voice-only movement limited to beak, mute returns to resting frame')
