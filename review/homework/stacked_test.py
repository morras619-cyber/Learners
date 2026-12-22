"""Synthetic ink on ruled and plain paper. No learner photo fixtures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium')
    t=b.new_page(viewport={'width':390,'height':844})
    t.context.set_offline(True)
    t.route('https://offline.invalid/',lambda r:r.fulfill(path=Path('dist/Homework.html').resolve()))
    t.goto('https://offline.invalid/')
    requests=[]
    t.on('request',lambda r:requests.append(r.url[:80]))
    t.on('pageerror',lambda e:print(str(e)[:150]))
    cases=[('24+36',0,True),('13+24',.035,True),('34−12',0,False),('26+14',-.04,True),('12+13',0,False)]
    for i,case in enumerate(cases):
        t.evaluate('reset()')
        if t.evaluate('af')!=bool(i%2): t.click('#lang')
        data=t.evaluate("""([s,angle,ruled])=>{
          const c=document.createElement('canvas'),g=c.getContext('2d')
          c.width=900;c.height=1200
          const bg=g.createLinearGradient(300,0,0,1200)
          bg.addColorStop(0,'#b6c4dd');bg.addColorStop(.46,'#a2b5c9');bg.addColorStop(1,'#54423a')
          g.fillStyle=bg;g.fillRect(0,0,900,1200)
          g.translate(0,390);g.rotate(angle)
          if(ruled){
            g.strokeStyle='#93475c';g.lineWidth=3
            for(let y=-300;y<800;y+=150)g.stroke(new Path2D('M-50 '+y+' h1050'))
          }
          const paths={
           '1':'M14 2 L27 105',
           '2':'M7 10 C63 -22 93 17 9 101 Q20 92 107 110',
           '3':'M1 14 Q84 -35 26 42 Q119 47 9 92',
           '4':'M23 0 L7 90 L96 96 M53 58 L57 126',
           '6':'M49 0 Q-32 126 43 99 C85 65 40 37 13 65',
           '+':'M0 48 L90 46 M46 1 L50 96',
           '−':'M0 45 L80 43'}
          g.strokeStyle='#171324';g.lineWidth=7;g.lineCap='round'
          function draw(key,x,y){g.save();g.translate(x,y);g.stroke(new Path2D(paths[key]));g.restore()}
          draw(s[0],174,-125);draw(s[1],194,23);draw(s[2],376,-46);
          draw(s[3],535,-118);draw(s[4],535,23)
          g.stroke(new Path2D('M135 5 Q206 10 315 1 M508 1 Q562 7 665 -2'))
          return c.toDataURL('image/jpeg',.85).split(',')[1]
        }""",case)
        t.set_input_files('#file',dict(name='test.jpg',mimeType='image/jpeg',buffer=base64.b64decode(data)))
        t.locator('#photo').wait_for()
        t.get_by_text('Lees handskrif' if i%2 else 'Read handwriting',exact=True).click()
        t.wait_for_timeout(650)
        s=case[0]
        want=f'{s[0]}/{s[1]} {s[2]} {s[3]}/{s[4]}'
        got=t.evaluate('edit.value')
        print(want,got,t.evaluate('stage'))
        assert got==want
        assert t.locator('.pair button').count()==5
        if i==0:
            t.screenshot(path='dist/stacked.jpg',full_page=True)
            t.locator('.pair button').last.click()
            t.locator('.symbols:visible').get_by_text('8',exact=True).click()
            assert t.evaluate('edit.value')=='2/4 + 3/8'
            t.locator('.pair button').last.click()
            t.locator('.symbols:visible').get_by_text('6',exact=True).click()
        t.click('#actions .gold')
        assert t.inner_text('#paper')==want
        assert t.inner_text('#title')==('Aftrek van breuke' if i%2 else 'Subtracting fractions') if s[2]=='−' else t.inner_text('#title')==('Optel van breuke' if i%2 else 'Adding fractions')
    t.evaluate("reset(); items=[{text:'□/3 + 1/4',pencil:true}];openEdit(0)")
    t.click('#actions .gold')
    assert t.evaluate('stage')=='edit'
    assert not requests
