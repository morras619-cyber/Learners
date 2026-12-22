from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path('dist').resolve()
bank=Path('fixtures')
bank.mkdir(exist_ok=True)
cases=[
 ('EN','Arial',0,1,['1. Calculate 24 + 17','2. 82 - 39','3. 12 × 4','4. 64 ÷ 8']),
 ('AF','Georgia',0,1,['1) Bereken 36 + 42','2) 5,2 + 3,7','3) 1/4 van 24']),
 ('EN','Times New Roman',-3,.75,['1. What is 7.5 + 2.3?','2. 1/3 + 1/6','3. 2/5 of 30']),
 ('AF','Arial',2,.52,['1. 4 sakke met 6 appels elk. Hoeveel appels altesaam?','2. 42 + 36']),
 ('EN','Arial',0,.9,['1. 3 bags with 5 apples each. How many apples altogether?','2. 1/8 + 3/8']),
 ('AF','Arial',0,1,['1. 46 - 19','2. 35 ÷ 5','3. 3 × 8','4. 0,25 + 0,5']),
 ('EN','Verdana',4,.62,['1) 238 + 159','2) 75 ÷ 3','3) 5/8 - 1/8','4) 26.4 + 0.9']),
 ('AF','Times New Roman',-4,.8,['1. Bereken 8 × 9','2. 3/4 van 16','3. 14,7 - 8,9']),
 ('EN','Arial',0,1,['1. 6 + 2             2. 75 - 4','3. 4 × 6             4. 42 ÷ 7']),
 ('AF','Arial',0,.85,['1) 2 bokse met 6 appels elk.','Hoeveel appels altesaam?','2) Teken ’n driehoek.'])]
def distance(a,b):
 d=list(range(len(b)+1))
 for i,x in enumerate(a):
  n=[i+1]
  for j,y in enumerate(b):n.append(min(n[-1]+1,d[j+1]+1,d[j]+int(x!=y)))
  d=n
 return d[-1]
def norm(s):return ''.join(s.split()).replace('×','x').replace('−','-')
def expression(s):
 import re
 return norm(re.sub(r'^(?:\d+\.\s+|\d+\)\s*)','',s))
scores=[]

with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=[])
 t=b.new_page(viewport={'width':390,'height':844})
 req=[]
 t.on('request',lambda r:req.append(r.url[:80]))
 t.on('pageerror',lambda e:print('error',str(e)[:180]))
 t.on('console',lambda m:print('Browser error') if m.type=='error' else None)
 t.context.set_offline(True)
 t.route('https://offline.invalid/',lambda r:r.fulfill(path=root/'Homework.html'))
 t.goto('https://offline.invalid/')
 t.evaluate('document.fonts.ready')
 # Observe raw segmentation in this synthetic harness only.
 t.evaluate("window.raw=[];const keep=reviewable;reviewable=lines=>{window.raw=lines.map(x=>x.text);return keep(lines)};void 0")
 t.screenshot(path='dist/start.jpg')
 print(req)
 req.clear()
 for i,case in enumerate(cases):
  lang,font,ang,light,lines=case
  path=bank/f'{lang}-{i}.jpg'
  if not path.exists():
   data=t.evaluate("""([lang,font,ang,light,lines])=>{
    let c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=1500;c.height=180+lines.length*105
    let gradient=g.createLinearGradient(0,0,c.width,c.height)
    gradient.addColorStop(0,'white');gradient.addColorStop(1,'rgb('+[1,1,1].map(()=>255*light).join(',')+')')
    g.fillStyle=gradient;g.fillRect(0,0,c.width,c.height)
    g.translate(60,115);g.rotate(ang*Math.PI/180);g.fillStyle='#222';g.font='46px '+font
    lines.forEach((s,j)=>g.fillText(s,0,j*105,1370))
    return c.toDataURL('image/jpeg',0.91).split(',')[1]}""",case)
   import base64
   path.write_bytes(base64.b64decode(data))
  if t.evaluate('af')!=(lang=='AF'):t.click('#lang')
  t.set_input_files('#file',path)
  t.locator("#photo").wait_for(timeout=5000)
  t.click('#actions .gold')
  for _ in range(200):
   if t.evaluate("stage")!="busy":break
   t.wait_for_timeout(70)
  assert t.evaluate("stage==='choose'"), i
  rows=t.evaluate('window.raw')
  visible=t.evaluate('items.map(x=>x.text)')
  assert len(visible)==len(rows)-(i in [5,8,9]),(i,visible)
  expected=lines
  if i==8:expected=['1. 6 + 2','2. 75 - 4','3. 4 × 6','4. 42 ÷ 7']
  if i==9:expected=[lines[0]+' '+lines[1],lines[2]]
  a=norm(''.join(expected));z=norm(''.join(rows))
  tasks=t.evaluate('lines=>lines.map(q=>interpret(q)?.type||null)',expected)
  predictions=t.evaluate('lines=>lines.map(q=>interpret(q)?.type||null)',rows)
  expressions=[j for j,k in enumerate(tasks) if k and k!='groups']
  record=dict(page=str(path),expected=expected,actual=rows,chars=len(a),edits=distance(a,z),count=int(len(rows)==len(expected)),expressions=len(expressions),exact=sum(j<len(rows) and expression(expected[j])==expression(rows[j]) for j in expressions),tasks=tasks,detected=predictions)
  scores.append(record)
  print(i,rows,flush=True)
  if i==0:
   t.screenshot(path='dist/questions.jpg',full_page=True)
   t.click('#list button:first-child');t.fill('#edit','1. Calculate 81 + 13')
   t.click('#actions .gold')
   assert t.inner_text('#paper')=='1. Calculate 81 + 13'
   assert '94' not in t.inner_text('main')
  if i==1:
   t.click('#list button:nth-child(3)')
   t.click('#actions .gold')
   assert 'Breuk' in t.inner_text('#title') and '6' not in t.inner_text('#paper')
  t.evaluate('reset()')
  assert t.evaluate("items.length===0&&!canvas.width&&!original&&!edit.value&&!worker")
 for lang,words in [('EN',['2 cups of rice','4 eggs','Mix in a bowl']),('AF',['2 koppies rys','4 eiers','Meng in ’n bak'])]:
  if t.evaluate('af')!=(lang=='AF'):t.click('#lang')
  t.evaluate('''words=>{
    let c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=920;c.height=420;g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
    g.fillStyle='#222';g.font='42px Arial'
    words.forEach((s,j)=>g.fillText(s,50,100+j*100))
    original=c;preview();scan()
  }''',words)
  for _ in range(200):
   if t.evaluate('stage')!='busy':break
   t.wait_for_timeout(70)
  assert t.evaluate("raw.length>0 && stage==='unclear' && !items.length && !list.childElementCount && !canvas.hidden")
  t.screenshot(path='dist/recovery-'+lang+'.jpg',full_page=True)
  t.click('#actions .gold')
  assert t.evaluate("!edit.value && !canvas.hidden")
  t.fill('#edit','4 + 8')
  t.click('#actions .gold')
  assert t.evaluate("stage==='task' && $('paper').textContent==='4 + 8'")
  t.evaluate('reset()')
 print('English and Afrikaans recipe recovery passed')
 t.set_input_files('#camera',bank/'EN-0.jpg')
 t.locator("#photo").wait_for()
 t.evaluate("crop=[40,50,980,180];scan();reset()")
 assert t.evaluate("!worker&&!original&&!canvas.width")
 assert not req, req
 print('No network requests during recognition and review')
 print({k:sum(r[k] for r in scores) for k in ['chars','edits','count','expressions','exact']})
 Path('results.json').write_text(json.dumps(scores,ensure_ascii=False,indent=2)+'\n')
 for w,h in [(320,568),(390,844),(844,390),(768,1024),(1024,768),(1440,900)]:
  t.set_viewport_size(dict(width=w,height=h))
  for lang in [False,True]:
   if t.evaluate('af')!=lang:t.click('#lang')
   for action in ['reset()','pickTeacher()','openEdit(-1)','reset()']:
    t.evaluate(action)
    assert t.evaluate('document.body.scrollWidth<=innerWidth && [...document.querySelectorAll("button")].filter(b=>b.offsetWidth).every(b=>b.offsetWidth>=48&&b.offsetHeight>=48)'),(w,lang,action)
 print('Layout checks passed')
 assert sum(r['count'] for r in scores)==10
 assert sum(r['exact'] for r in scores)>=24
 assert sum(r['edits'] for r in scores)<=4
