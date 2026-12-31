from playwright.sync_api import sync_playwright
from pathlib import Path
import time
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",args=['--mute-audio'])
 page=b.new_page(viewport={"width":390,"height":844},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((Path(__file__).resolve().parents[1]/'assets/index.html').as_uri())
 def press(a):page.locator('[data-act="'+a+'"]').tap(timeout=3000)
 press('cpu');press('mode1');press('chooserNext');press('color0');press('play')
 page.wait_for_timeout(1080)
 def tap():
  bb=page.locator('#die1').bounding_box()
  page.touchscreen.tap(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
 for i in range(5):tap()
 deadline=time.time()+240
 while time.time()<deadline:
  page.wait_for_timeout(110)
  state,c,best,L=page.evaluate('[stage,g.turn,R.available(g)[0]?.t,g.lucky]')
  assert L==1
  if state=='winner':break
  if state=='ready' and c==1:tap()
  if state=='pick' and c==1:page.locator('#p1_'+str(best)).tap()
 assert state=='winner' and page.evaluate('g.winner===1') and not errors,(errors,page.evaluate('g'))
 print('PASS: completed real-time Quick game vs bot, green lock. Rolls:',page.evaluate('g.rolls'))
 page.wait_for_timeout(800);page.screenshot(path='botWin.png')
 press('again');assert page.evaluate('g.lucky===-1')
 b.close()

