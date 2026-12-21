from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_content(Path('../Elephant.html').read_text())
 t.wait_for_selector('canvas:not(.hidden)',timeout=15000)
 for name in ['welcoming','explaining','pointing','thinking','encouraging','celebrating']:
  t.click('[data-pose='+name+']')
  assert 'Elephant motion' in t.inner_text('output') and name in t.inner_text('output')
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
