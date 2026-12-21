from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys,subprocess,json
root=Path(__file__).parent.resolve()
def decode(s):return base64.b64decode(s.split(',')[1])
def page(p):
 t=p.chromium.launch(executable_path='/usr/bin/chromium').new_page()
 t.route('https://art.invalid/**',lambda r:r.fulfill(path=root/r.request.url.split('.invalid/')[1]))
 t.route('https://art.invalid/test',lambda r:r.fulfill(content_type='text/html',body='<body></body>'))
 t.goto('https://art.invalid/test')
 for script in ['controller.js','adapters.js','narration.cjs','review.js']:
  if (root/script).exists(): t.add_script_tag(content=(root/script).read_text().split('module.exports = { WORD_MS')[0])
 t.evaluate("""async()=>{
 window.ids='rhino elephant zebra panda owl giraffe fox rabbit penguin lion'.split(' ')
 window.poses='welcoming explaining pointing thinking encouraging celebrating'.split(' ')
 window.art={}
 for(const id of ids)art[id]=await Promise.all(poses.map(async pose=>{
 const im=new Image();im.src='mobile/assets/mascots/poses/'+id+'/'+pose+'.webp';await im.decode();return im
 }))
 }""")
 return t
