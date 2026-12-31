from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--allow-file-access-from-files','--mute-audio'])
 page=b.new_page(viewport={'width':380,'height':824},has_touch=True)
 page.on('pageerror',lambda e:print('error',e))
 page.on('console',lambda e:print(e.text[:200]) if e.type=='error' else None)
 page.goto((Path(__file__).resolve().parents[1]/'assets/index.html').as_uri())
 def show(name):
  page.wait_for_timeout(340);page.screenshot(path=name+'.png')
 def press(a):page.locator('[data-act="'+a+'"]').tap(timeout=1500)
 show('lobby');press('local');press('chooserNext');press('n4');show('setup');press('play');page.wait_for_timeout(900);show('board')
 pad=page.locator('#die0');bb=pad.bounding_box()
 for i in range(5):page.touchscreen.tap(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
 page.wait_for_timeout(1600)
 print(page.evaluate('[g.lucky,g.face,g.p,stage,g.rolls]'));show('after')
 b.close()
