import sys, json, asyncio
from playwright.async_api import async_playwright
from PIL import Image
import io, os
ids = sys.argv[1].split(',')
out = sys.argv[2] if len(sys.argv) > 2 else 'out'
os.makedirs(out, exist_ok=True)
HTML = "<html><body style='margin:0;background:transparent'><div id=k></div><script src='ressam.js'></script><script src='sahne1.js'></script><script src='sahne2.js'></script></body></html>"
open('sayfa.html','w').write(HTML)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    pg = await b.new_page(viewport={'width':900,'height':1200})
    await pg.goto('file://' + os.path.abspath('sayfa.html'))
    meta = {}
    for id in ids:
      m = await pg.evaluate("""id => { const s = SAHNE[id](); const R=RESSAM;
         window._s = s; return {isik:s.isik, parca:s.parca, odak:s.odak, damla:s.damla||null, parilti:s.parilti||null}; }""", id)
      meta[id] = m
      for kat in ['tam','arka','on']:
        await pg.evaluate("""kat => { const s=_s, R=RESSAM; const ic = kat==='tam' ? s.arka + s.on + R.vinyet(0.45) + R.gren(0.08) : kat==='arka' ? s.arka + R.gren(0.08) : s.on;
            document.getElementById('k').innerHTML = R.svg(ic); }""", kat)
        await pg.wait_for_timeout(150)
        png = await pg.screenshot(omit_background=(kat=='on'), clip={'x':0,'y':0,'width':900,'height':1200})
        im = Image.open(io.BytesIO(png))
        if kat == 'tam':
          im.convert('RGB').save(f'{out}/{id}.png')
          im.convert('RGB').resize((480,640), Image.LANCZOS).save(f'{out}/{id}.webp', quality=80, method=6)
        elif kat == 'arka':
          im.convert('RGB').save(f'{out}/{id}-arka.webp', quality=78, method=6)
        else:
          im.save(f'{out}/{id}-on.webp', quality=82, method=6)
    json.dump(meta, open(f'{out}/meta-{ids[0]}.json','w'))
    await b.close()
asyncio.run(main())
