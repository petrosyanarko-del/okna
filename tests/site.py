from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e: errors.append(e))
 p.route('http://localhost/**',lambda r:r.fulfill(path='site/'+(r.request.url.split('/')[-1] or 'index.html')))
 p.goto('http://localhost/')
 for width in [320,375,390,768,820,1024,1440]:
  p.set_viewport_size({'width':width,'height':900})
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  p.locator('#next').click()
  p.locator('[data-plan]').first.click()
  assert p.locator('dialog').is_visible()
  p.keyboard.press('Escape')
 p.locator('#demo').scroll_into_view_if_needed()
 p.wait_for_function('Array.from(document.images).every(i=>i.naturalWidth)')
 assert not errors,errors
 print('7 widths OK')
