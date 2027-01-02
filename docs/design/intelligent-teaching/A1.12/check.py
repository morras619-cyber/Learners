from pathlib import Path
from playwright.sync_api import sync_playwright
import os
os.chdir(Path(__file__).resolve().parent.parent)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('https://review.invalid/**',lambda r:r.fulfill(path=Path(r.request.url.split('.invalid/')[1])))
 t.goto('https://review.invalid/A1.12/Review.html')
 t.wait_for_selector('canvas:not(.hidden)',timeout=20000)
 ids=t.evaluate('Object.keys(adapters)')
 assert len(ids)==10
 for teacher in ids:
  t.evaluate("""async id=>{
    teacher.value=id
    for(const pose of names){
      await show(pose)
      if(activeTeacher!==id||canvas.classList.contains('hidden'))throw Error(id+pose)
      const e=LivingTeacher.create(roster,()=>{},adapters)
      const key=e.begin({teacher:id,pose,id:'test',mode:'teaching',authorised:true})
      const frames=[0,360,760].map(ms=>{
        rig(e.sample(key,ms,{reducedMotion:false,systemReduced:false}))
        return hero.getContext('2d').getImageData(0,0,880,840).data
      })
      if(!frames[0].some(x=>x)||!frames[0].some((x,i)=>x!==frames[1][i]||x!==frames[2][i]))throw Error('No motion '+id+pose)
    }
  }""",teacher)
  print(teacher,'six animated poses',flush=True)
 t.evaluate("""async()=>{teacher.value='rhino';const pending=show('welcoming')
    mode.value='independent';await show('celebrating');await pending}""")
 for mode in ['independent','unrevealed']:
  t.select_option('#mode',mode)
  assert t.is_visible('.hidden') and t.is_disabled('#speak')
  assert t.evaluate('ctx.getImageData(0,0,1280,720).data.every(v=>v===0)')
 t.emulate_media(reduced_motion='reduce')
 t.select_option('#mode','teaching')
 t.wait_for_function("document.querySelector('output').textContent.includes('Reduced')")
 assert not errors,errors
 print('Late loading, assessment clearing and reduced motion passed')
