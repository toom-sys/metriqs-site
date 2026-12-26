"""Opens every address on a local copy and looks for faults.
   python3 tools/test_site.py            direct loads, then every view at five screen sizes
   python3 tools/test_site.py 390x664    direct loads, then one size
Needs Python with playwright and Pillow, and Chrome."""
import asyncio, http.server, os, re, sys, threading
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
class Host(http.server.SimpleHTTPRequestHandler):
    """behaves like GitHub Pages: a folder is its index.html, anything else is 404.html"""
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
    def send_error(s, code, *a, **k):
        if code != 404: return super().send_error(code, *a, **k)
        b = open(os.path.join(ROOT, "404.html"), "rb").read(); s.send_response(404); s.send_header("Content-Type", "text/html; charset=utf-8"); s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b)
def start():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Host); threading.Thread(target=srv.serve_forever, daemon=True).start(); return f"http://127.0.0.1:{srv.server_port}"
def addresses(): return [u for u in re.findall(r"<loc>https://metriqs\.io(/[^<]*)</loc>", open(os.path.join(ROOT, "sitemap.xml"), encoding="utf8").read())]
name = lambda u: "-".join(q for q in u.split("/") if q) or "home"
exe = lambda: next((e for e in ("/usr/bin/google-chrome", "/usr/bin/chromium") if os.path.exists(e)), None)
OVER = """()=>{const o=[];const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>1&&r.height>1&&c.display!=='none'&&c.visibility!=='hidden'};
 const R=[...document.querySelectorAll(document.body.dataset.view==='money'?'#lab .nd:not(.s-off) .nm,#lab .gt':'.plot .pt,.plot .yl,.plot .vn,.plot .vl,.dch text,.smap text')].filter(e=>vis(e)&&(!e.closest('.nd')||e.closest('.nd').style.display!=='none')).map(e=>[e.textContent,e.getBoundingClientRect()]);
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i][1],b=R[j][1],w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>3&&h>3)o.push(R[i][0]+' x '+R[j][0]+' '+Math.round(w)+'x'+Math.round(h))}return o}"""
WIDE = """()=>{const o=[];if(document.scrollingElement.scrollWidth>innerWidth+1)o.push('page '+document.scrollingElement.scrollWidth);for(const s of ['#page','#card','#body']){const e=document.querySelector(s);if(e&&(e.offsetParent!==null||s==='#card'&&e.classList.contains('on'))&&e.scrollWidth>e.clientWidth+1)o.push(s+' '+e.scrollWidth+'>'+e.clientWidth)}
 document.querySelectorAll('button,h1,h2,h3,.tiles b,.sc,.nextl b,.num,.big3 b,.qd p,.hb span,.sg4 i,.stp b,.due b,header a').forEach(e=>{if(e.offsetParent===null||e.closest('#lab')||e.classList.contains('ln'))return;const r=e.getBoundingClientRect();if(!r.width)return;if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')o.push('clip '+e.textContent.slice(0,40));if(r.right>innerWidth+1&&!e.closest('.pre')&&!e.closest('.sx'))o.push('off '+e.textContent.slice(0,40))});
 const H=[...document.querySelectorAll('header a,header .asof,.zoom button')].filter(e=>e.offsetParent&&getComputedStyle(e).display!=='none').map(e=>[e.textContent||e.getAttribute('aria-label'),e.getBoundingClientRect()]);for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++){const a=H[i][1],b=H[j][1];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)o.push('head '+H[i][0]+' x '+H[j][0])}
 document.querySelectorAll('.qd').forEach(q=>{const p=q.querySelector('.qw p'),n=q.querySelector('.num'),a=q.querySelector('.stp,.sg4,.smap,.plot');if(!p||!a)return;for(const t of [p,n]){const x=t.getBoundingClientRect();const kids=a.matches('.stp')?[...a.children]:[a];kids.forEach(k=>{const y=k.getBoundingClientRect();if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>4&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>4&&t===p)o.push('panel text on picture: '+t.textContent.slice(0,30))})}});return o}"""
BAD = r"""()=>{const m=document.body.innerText.match(/undefined|\bNaN\b|\[object|\{[a-z]+[:}]|null|\u2014/g);return m?m.join(','):''}"""
GO = "x=>{const a=document.createElement('a');a.href='#';a.dataset.go=x;document.body.append(a);a.click();a.remove()}"
async def main():
    base, A, fails = start(), addresses(), []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=exe(), args=["--no-sandbox"])
        # 1. every address, opened directly
        async def lane(items):
            c = await b.new_context(viewport={"width": 390, "height": 664}); pg = await c.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
            for u in items:
                r = await pg.goto(base + u + "?still"); await pg.wait_for_function("()=>!document.querySelector('#wait')"); await pg.wait_for_timeout(60); n = name(u)
                q = await pg.evaluate("""()=>{const g=s=>{const e=document.querySelector(s);return e&&(e.content||e.href)};return {t:document.title,h:document.querySelector('title').textContent,c:g('link[rel=canonical]'),i:g('meta[property="og:image"]'),d:g('meta[name=description]'),ot:g('meta[property="og:title"]'),v:document.body.dataset.view,x:(document.body.dataset.view==='money'?document.querySelector('#body'):document.querySelector('#page')).innerText.trim().length,cur:(document.querySelector('header a[aria-current]')||{}).textContent||''}}""")
                if r.status != 200: fails.append((n, "status", r.status))
                if q["c"] != "https://metriqs.io" + u: fails.append((n, "canonical", q["c"]))
                if not q["i"] or not re.search(rf"/cards/{re.escape(n)}\.png\?v=", q["i"]): fails.append((n, "card", q["i"]))
                if not q["d"] or len(q["d"]) < 20 or not q["ot"]: fails.append((n, "words", q["d"]))
                if q["x"] < 60: fails.append((n, "empty page", q["x"]))
                if (n == "home") != (q["cur"] == ""): fails.append((n, "menu", q["cur"]))
                if er: fails.append((n, "script error", er[:2])); er.clear()
                raw = open(os.path.join(ROOT, u.strip("/"), "index.html"), encoding="utf8").read(); t0 = re.search(r"<title>(.*?)</title>", raw).group(1).replace("&amp;", "&").replace("&quot;", '"')
                if q["t"] != t0: fails.append((n, "title changes on load", (t0, q["t"])))
                f = os.path.join(ROOT, "cards", n + ".png")
                if not os.path.exists(f) or Image.open(f).size != (1200, 630): fails.append((n, "card file", f))
            await c.close()
        await asyncio.gather(*[lane(A[i::2]) for i in range(2)]); print(len(A), "addresses opened directly,", len(fails), "faults")
        # 2. every view, reached by a link, at each size
        for w, h in ([(390, 664), (360, 640), (1440, 900), (844, 390), (768, 1024), (1024, 768), (1920, 1080)] if len(sys.argv) < 2 else [tuple(map(int, sys.argv[1].split("x")))]):
            mob = w < 900; c = await b.new_context(viewport={"width": w, "height": h}, has_touch=mob, is_mobile=mob); pg = await c.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); tag = f"{w}x{h}"; k = len(fails)
            await pg.goto(base + "/?still"); await pg.wait_for_timeout(500)
            for u in A:
                n = name(u); await pg.evaluate(GO, n); await pg.wait_for_timeout(620 if n.startswith(("company", "link", "group", "level", "story", "money")) else 150)
                if await pg.evaluate("location.pathname") != u: fails.append((tag, n, "address", await pg.evaluate("location.pathname")))
                for what, js in (("overlap", OVER), ("width", WIDE), ("words", BAD)):
                    x = await pg.evaluate(js)
                    if x: fails.append((tag, n, what, x if isinstance(x, str) else x[:4]))
            if er: fails.append((tag, "script error", er[:3]))
            print(tag, len(A), "views,", len(fails) - k, "faults"); await c.close()
        await b.close()
    [print("  ", f) for f in fails[:60]]; print("TOTAL", len(fails), "faults"); sys.exit(1 if fails else 0)
if __name__ == "__main__": asyncio.run(main())
