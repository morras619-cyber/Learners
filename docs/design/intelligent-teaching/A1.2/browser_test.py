from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
standalone=Path(sys.argv[1]).resolve()
os.chdir(Path(__file__).resolve().parent.parent)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport=dict(width=1100,height=900))
 errs=[]
 t.on("pageerror",lambda e:errs.append(str(e)))
 t.route('https://preview.invalid/**',lambda r:r.fulfill(path=Path(r.request.url.split('.invalid/')[1])))
 t.goto('https://preview.invalid/A1.2/Review.html')
 t.wait_for_selector('canvas:not(.hidden)',timeout=6000)
 for name in ['pointing','thinking','encouraging','celebrating','explaining']:
  t.click('[data-pose='+name+']')
  t.wait_for_timeout(130)
  assert name in t.inner_text('output'),errs
 assert not errs,errs
 t.select_option('#teacher','elephant')
 t.select_option('#mode','independent')
 t.wait_for_timeout(500)
 assert t.is_visible('.hidden') and t.is_disabled('#speak')
 t.select_option('#mode','teaching')
 t.wait_for_selector('canvas:not(.hidden)')
 assert 'Static' in t.inner_text('output')
 t.select_option('#teacher','rhino')
 t.emulate_media(reduced_motion='reduce')
 t.wait_for_timeout(250)
 assert 'Reduced' in t.inner_text('output')
 assert not errs,errs
 t=b.new_page()
 t.on("pageerror",lambda e:errs.append(str(e)))
 t.set_content(standalone.read_text())
 t.wait_for_selector('canvas:not(.hidden)',timeout=6000)
 t.click('[data-pose=celebrating]')
 t.wait_for_timeout(2000)
 print(t.inner_text('output'),errs)
 assert t.get_attribute('[data-pose=encouraging]', 'aria-pressed')=='true' and not errs
