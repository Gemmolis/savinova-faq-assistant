from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 for w in [1280,375]:
  p=b.new_page(viewport={'width':w,'height':820})
  p.set_default_timeout(3500)
  p.on('pageerror',lambda e: print(e))
  for f in Path('public').glob('*.html'):
   p.goto('http://127.0.0.1:8137/'+f.name)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),f
   p.locator('#open').click()
   p.locator('#close').click()
  p.goto('http://127.0.0.1:8137/')
  p.locator('#open').click()
  def send(q,ans):
   p.locator('input').fill(q);p.locator('input').press('Enter')
   p.get_by_text(ans,exact=False).last.wait_for()
  send('Расскажите о поиске по документам','Telegram-ассистент ищет')
  p.get_by_text('Серверный справочник.').wait_for()
  send('А подробнее?','В тестах проверяли')
  p.screenshot(path='checks/web'+str(w)+'.png')
  p.locator('#reset').click()
  send('А подробнее?','В справочнике нет')
  p.route('**/chat',lambda r:r.abort())
  send('Сколько стоит проект?','Фиксированного прайса')
  p.get_by_text('Встроенный справочник.').wait_for()
  p.goto(Path('public/index.html').resolve().as_uri())
  p.locator('#open').click()
  send('Как связаться?','Напишите Анастасии')
  print(w,'OK')
  p.close()
 b.close()
