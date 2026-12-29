# w2.py ordner skript.js BxH[:maus] ...   echte Finger (touchscreen) und Drehen
import asyncio,sys,json
from playwright.async_api import async_playwright
ROOT=sys.argv[1]; code=open(sys.argv[2]).read(); H='/tmp/claude-0/s/377240241359/scratchpad/w27/mg/'
HELFER=open(ROOT+'/tools/schnelltest.py').read().split('HELFER = r"""')[1].split('"""')[0]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--no-first-run','--allow-file-access-from-files'])
    for a in sys.argv[3:]:
      m=a.endswith(':maus'); w,h=map(int,a.split(':')[0].split('x'))
      c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=not m,is_mobile=not m); pg=await c.new_page()
      pg.on('pageerror',lambda e:print('SEITENFEHLER',str(e.stack)[:500]))
      await pg.expose_function('foto',lambda n:pg.screenshot(path=H+n)); await pg.expose_function('tap',lambda x,y:(pg.mouse.click(x,y) if m else pg.touchscreen.tap(x,y)))
      async def dreh(x,y): await pg.set_viewport_size({'width':x,'height':y})
      await pg.expose_function('dreh',dreh)
      async def rad(x,y,d): await pg.mouse.move(x,y); await pg.mouse.wheel(0,d)
      await pg.expose_function('rad',rad)
      await pg.add_init_script("window.__ohneSchleife = true;"); await pg.goto('file://'+ROOT+'/index.html'); await pg.wait_for_timeout(300); await pg.evaluate(HELFER)
      r=await asyncio.wait_for(pg.evaluate(code),100); print(a,json.dumps(r,ensure_ascii=False)[:20000]); f=await pg.evaluate('T.fehler.splice(0)'); print('FEHLER',f[:3]) if f else None
      await c.close()
    await b.close()
asyncio.run(main())
