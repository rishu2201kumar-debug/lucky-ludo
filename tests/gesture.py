from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--allow-file-access-from-files','--mute-audio'])
 page=b.new_page(viewport={'width':360,'height':640},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda e:errors.append(e.text[:200]) if e.type=='error' else None)
 page.goto((Path(__file__).resolve().parents[1]/'assets/index.html').as_uri())
 ev=page.evaluate
 def until(q,timeout):
  for _ in range(timeout//100):
   if ev(q):return
   page.wait_for_timeout(100)
  raise AssertionError((q,ev('[g,stage,modal]'),errors))
 def press(a):page.locator('[data-act="'+a+'"]').tap(timeout=2500)
 def dice(c):
  bb=ev("()=>{const r=$('die"+str(c)+"').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
  page.touchscreen.tap(*bb)
 def screenshot(n):page.wait_for_timeout(380);page.screenshot(path=n+'.png')
 press('local');press('chooserNext');press('n4');screenshot('smallSetup');press('play');page.wait_for_timeout(1100);screenshot('smallGame')
 ev('()=>{crypto.getRandomValues=a=>{a.fill(1);return a}}') # deterministic 2, no move
 for j in range(6):dice(2)
 assert ev('g.taps===0&&g.lucky===-1')
 dice(0)
 page.wait_for_timeout(2300)
 assert ev('g.turn===1&&g.face[0]===2')
 for j in range(3):dice(0)
 assert ev('g.lucky===-1&&g.taps===4')
 page.wait_for_timeout(1750);dice(0)
 assert ev('g.lucky===0&&g.rolls===1&&g.face[0]===2')
 for j in range(5):dice(1)
 page.wait_for_timeout(930)
 assert ev('g.lucky===0&&g.rolls===2')
 page.reload();press('resume')
 assert ev('g.lucky===0')
 press('settings');screenshot('smallSettings');press('home');press('quick');press('chooserNext');press('play');press('replace');page.wait_for_timeout(1150)
 assert ev('g.lucky===-1&&g.taps===0')
 ev('()=>{Math.random=()=>0.24}')
 ev('g.p[0]=[54,-1,-1,-1];draw()')
 for j in range(5):dice(0)
 until("modal==='winner'",timeout=6000);screenshot('smallWin')
 assert ev('g.winner===0&&g.face[0]===2')
 press('again');assert ev('g.lucky===-1&&g.taps===0&&g.mode==="Quick"')
 page.wait_for_timeout(1200)
 ev('()=>{Math.random=()=>0.26}')
 ev('g.p[0]=[2,10,-1,-1];g.p[2]=[30,-1,-1,-1];draw()')
 for j in range(5):dice(0)
 until("stage==='pick'",timeout=5000)
 assert ev('g.pending===2')
 page.locator('#p0_0').tap();until("stage==='ready'",timeout=5000)
 assert ev('g.p[2][0]===-1&&g.turn===0')
 assert not errors,errors
 print('PASS: first lock after >4 s, out-of-turn rejection, second attempt, save/reload, start over, win, replay, capture and extra turn')
 b.close()



