"""Draws the preview cards in cards/, one for each address, 1200 by 630.
   python3 tools/cards.py            all of them
   python3 tools/cards.py home goal  only the ones named
Needs Python with playwright and Pillow, and Chrome. Run node tools/build.js before and after."""
import asyncio, functools, http.server, io, os, re, sys, threading
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
KEEP = ["#12324A", "#456279", "#7DADCD", "#B4D1E5", "#C5DAE8", "#D9E8F3", "#E9F3FA", "#EEF6FB", "#FFFFFF", "#1C6DB5", "#B87400", "#A80F3C", "#6FB7EA", "#F2B33D", "#F2557F"]
def small(im):
    """few colours for a small file, with the site's own colours always kept as they are"""
    own = [int(c[i:i + 2], 16) for c in KEEP for i in (1, 3, 5)]; rest = im.quantize(36, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).getpalette()[:108]
    pal = Image.new("P", (1, 1)); q = own + rest; pal.putpalette(q + q[-3:] * (256 - len(q) // 3)); return im.quantize(palette=pal, dither=Image.Dither.NONE)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_port}"; locs = re.findall(r"<loc>https://metriqs\.io(/[^<]*)</loc>", open(os.path.join(ROOT, "sitemap.xml"), encoding="utf8").read())
    todo = [("-".join(q for q in u.split("/") if q) or "home", u) for u in locs]; want = sys.argv[1:]; todo = [t for t in todo if not want or t[0] in want]
    os.makedirs(os.path.join(ROOT, "cards"), exist_ok=True); bad = []; size = 0
    async with async_playwright() as p:
        exe = next((e for e in ("/usr/bin/google-chrome", "/usr/bin/chromium") if os.path.exists(e)), None); b = await p.chromium.launch(executable_path=exe, args=["--no-sandbox"]); lanes = [todo[i::2] for i in range(2)]
        async def lane(items):
            nonlocal size
            c = await b.new_context(viewport={"width": 600, "height": 315}, device_scale_factor=2); pg = await c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            for name, path in items:
                await pg.goto(base + path + "?card"); await pg.wait_for_selector(".cv"); await pg.wait_for_timeout(120); png = await pg.screenshot()
                if errs: bad.append((name, errs[:2])); errs.clear()
                im = small(Image.open(io.BytesIO(png)).convert("RGB")); f = os.path.join(ROOT, "cards", name + ".png"); im.save(f, compress_level=9); size += os.path.getsize(f)
            await c.close()
        await asyncio.gather(*[lane(l) for l in lanes]); await b.close()
    if not want:
        keep = {t[0] + ".png" for t in todo}; [os.remove(os.path.join(ROOT, "cards", f)) for f in os.listdir(os.path.join(ROOT, "cards")) if f not in keep]
    print(f"{len(todo)} cards, {size / 1024:.0f}KB, {len(bad)} with errors", bad[:5]); return 1 if bad else 0
sys.exit(asyncio.run(main()))
