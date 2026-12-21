from assets import *
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for w,h in [(390,844),(845,390),(768,1024),(1024,768),(1280,720)]:
  t=b.new_page(viewport=dict(width=w,height=h))
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.route('https://art.invalid/**',lambda r:r.fulfill(path=root/'Review.html'))
  t.goto('https://art.invalid/review')
  t.wait_for_selector('#go:enabled',timeout=6000)
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
  t.select_option('#teacher','lion');t.select_option('#pose','thinking')
  t.wait_for_function("document.querySelector('output').textContent==='Silent gesture'",timeout=5000)
  t.check('#slow')
  t.select_option('#pose','encouraging')
  t.wait_for_function("document.querySelector('output').textContent==='Speaking gesture'",timeout=5000)
  t.emulate_media(reduced_motion='reduce')
  t.wait_for_function("document.querySelector('output').textContent.includes('Reduced')",timeout=5000)
  assert not errors,errors
  print(w,h,'passed')
  t.close()
