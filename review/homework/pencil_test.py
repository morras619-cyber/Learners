"""Local synthetic strokes, deliberately separate from the classifier."""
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
    t.on('request',lambda r:requests.append(r.url[:32]))
    t.on('pageerror',lambda e:print(str(e)[:150]))
    def photo(text,angle,edge=False):
        data=t.evaluate("""([s,angle,edge])=>{
          const c=document.createElement('canvas'),g=c.getContext('2d')
          c.width=900;c.height=1200
          const bg=g.createLinearGradient(300,0,0,1200)
          bg.addColorStop(0,'#f1e9df');bg.addColorStop(.46,'#d4c9ba');bg.addColorStop(.7,'#8c7452')
          g.fillStyle=bg;g.fillRect(0,0,900,1200)
          const lines={
           '3':'M4 15 Q135 -27 30 54 Q150 70 32 134',
           '0':'M33 6 C-26 51 13 97 54 80 Q79 67 48 5',
           '×':'M0 1 L61 91 M55 0 L-1 90',
           '1':'M15 2 L30 106',
           '+':'M0 42 L69 39 M34 0 L42 96',
           '5':'M64 0 Q-7 -5 18 64 C56 20 82 148 3 85',
           '=':'M2 14 L60 19 M7 46 L55 52',
           '−':'M3 33 L70 30',
           '7':'M4 3 L74 0 L21 110',
           '2':'M6 24 Q24 -20 61 11 Q80 40 2 104 L70 99',
           '4':'M21 2 L4 74 L73 65 M54 17 L52 103',
           '8':'M40 47 C-64 0 126 -20 40 47 C-69 116 140 116 40 47',
          }
          if(edge){
            // A broken vertical paper edge and an open, curved five.
            g.fillStyle='#705943';g.fillRect(0,0,900,127)
            g.fillRect(11,212,4,151);g.fillRect(11,132,4,74);g.fillRect(11,371,4,350)
            lines['5']='M79 4 Q14 -4 45 63 C95 31 91 143 3 75'
          }
          g.translate(edge?70:18,242);g.rotate(angle);g.strokeStyle='#493f4f';g.lineWidth=4
          for(let i=0;i<s.length;i++){
            g.save();g.translate(0,Math.sin(i*2)*8);g.scale(1,.94+Math.sin(i)*.09)
            g.stroke(new Path2D(lines[s[i]]));g.restore()
            g.translate(s[i]==='1'?47:99,0)
          }
          return c.toDataURL('image/jpeg',.88).split(',')[1]
        }""",[text,angle,edge])
        return base64.b64decode(data)
    for i,s in enumerate(['30×10+5=','7+2=','42−10=','8×4+2=','15+30=','50×2=','30×10+5=','15+8=','8+5=','130×5=']):
        t.evaluate('reset()')
        t.set_input_files('#file',dict(name='test.jpg',mimeType='image/jpeg',buffer=photo(s,[-.044,0,.035][i%3],i>=6)))
        t.locator('#photo').wait_for()
        t.get_by_text('Read handwriting',exact=True).click()
        t.wait_for_timeout(480)
        got=t.evaluate("edit.value.replaceAll(' ','')")
        print(s,got,t.evaluate('stage'))
        assert got==s, (s,got)
        if i==0:
            t.screenshot(path='dist/pencil.jpg',full_page=True)
            t.get_by_text('Crop again',exact=True).click()
            t.evaluate('crop=[0,120,1600,680];draw()')
            t.get_by_text('Read handwriting',exact=True).click()
            t.locator('.digits').wait_for()
            assert t.evaluate("edit.value.replaceAll(' ','')")==s
            t.click('#actions .gold')
            assert t.inner_text('#title')=='Several operations'
            assert t.inner_text('#paper').replace(' ','')==s
        if i==6:
            # Simulate the two transcription errors independently of recognition.
            t.evaluate("edit.value='130 × 10 + 8 =';openEdit(0,true)")
            t.locator('.digits button').first.click()
            t.locator('.remove').click()
            t.locator('.digits button').nth(6).click()
            t.locator('.symbols:visible').get_by_text('5',exact=True).click()
            assert t.evaluate("edit.value.replaceAll(' ','')")==s
            t.click('#actions .gold')
            assert t.inner_text('#paper').replace(' ','')==s
        if i==1:
            t.get_by_text('Use keyboard',exact=True).click()
            t.fill('#edit','7 + □ =')
            t.click('#actions .gold')
            assert t.evaluate("stage==='edit'")
    assert not requests
