from assets import *
with sync_playwright() as p:
 t=page(p)
 with subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-','-pix_fmt','yuv420p','-crf','15','-preset','veryfast','-movflags','+faststart','Class.mp4'],stdin=subprocess.PIPE) as proc:
  for i,count in enumerate([76,78,67,87,74,50]):
   for j in range(count):
    proc.stdin.write(decode(t.evaluate(f'play({i},{j*1000/30})')))
   print('finished',i,flush=True)
  proc.stdin.close()
  assert proc.wait()==0
