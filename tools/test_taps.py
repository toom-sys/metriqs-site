"""Uses the site the way a person would: taps, the back button, sharing, reduced motion, a failed download.
   python3 tools/test_taps.py [390x664]"""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from test_site import start, exe, ROOT
from playwright.async_api import async_playwright
ok, bad = [], []
def ck(n, c, x=""):
    (ok if c else bad).append(n)
    if not c: print("  FAIL", n, x)
J = lambda f: json.load(open(os.path.join(ROOT, "data", f + ".json"), encoding="utf8"))
async def main():
    base = start(); CO = J("companies"); LN = J("links"); GOAL = J("goal"); lead = max(J("board-puzzles")["rows"], key=lambda r: r["v"])["v"]; top = f"{lead:.1f}"
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=exe(), args=["--no-sandbox"])
        for w, h in ([(390, 664), (1440, 900)] if len(sys.argv) < 2 else [tuple(map(int, sys.argv[1].split("x")))]):
            mob = w < 900; c = await b.new_context(viewport={"width": w, "height": h}, has_touch=mob, is_mobile=mob); pg = await c.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); out = []; pg.on("request", lambda r: out.append(r.url) if not r.url.startswith((base, "data:", "blob:")) else None); T = f"{w} "
            tap = pg.tap if mob else pg.click; pt = (lambda x, y: pg.touchscreen.tap(x, y)) if mob else (lambda x, y: pg.mouse.click(x, y))
            P = lambda: pg.evaluate("location.pathname"); tx = lambda s: pg.evaluate("s=>{const e=document.querySelector(s);return e?e.innerText:null}", s); W = pg.wait_for_timeout; js = pg.evaluate
            async def at(u): await pg.goto(base + u + "?still"); await W(450)
            # home: figures, movement, panels, back
            await pg.goto(base + "/"); await pg.wait_for_selector(".qa .num"); await W(300); n0 = await tx(".qa .num"); await W(2900); n1 = await tx(".qa .num"); ck(T + "home figure climbs, then lands", n0.replace("\n", "") != top + "%" and n1.replace("\n", "") == top + "%", (n0, n1))
            if mob: ck(T + "money figure is today's before it moves", (await tx(".qb .num")).strip() == "$23.9tn", await tx(".qb .num"))
            await js("document.querySelector('.qb .smap').scrollIntoView({block:'center'})"); await W(700); m0 = await tx(".qb .num"); await W(4200); m1 = await tx(".qb .num"); ck(T + "home map grows to today's total", m1.strip() == "$23.9tn", (m0, m1))
            for q, path, want in ((".qa", "/frontier/", "Leaderboard"), (".qb", "/money/", None), (".qg", "/game/", "Race or slow"), (".qo", "/goal/", "No agreed finish line")):
                await js("q=>document.querySelector(q+' h2').scrollIntoView({block:'center'})", q); await W(250); y = await js("document.scrollingElement.scrollTop"); await tap(q + " h2"); await W(800); ck(T + "panel opens " + path, await P() == path and (want is None or want in await tx("#page")), await P())
                if want: ck(T + path + " starts at the top", await js("document.scrollingElement.scrollTop") == 0)
                await pg.go_back(); await W(700); ck(T + "back returns home, same place", await P() == "/" and abs(await js("document.scrollingElement.scrollTop") - y) < 4, (await P(), y, await js("document.scrollingElement.scrollTop")))
            await tap("header nav a:nth-child(2)"); await W(500); await tap(".brand"); await W(600); ck(T + "the name leads home", await P() == "/")
            t = await js("(()=>{const e=document.querySelector('.hb a');const r=[e.dataset.go,e.innerText];e.click();return r})()"); await W(700); ck(T + "home list opens a company", await P() == "/" + t[0].replace("-", "/", 1) + "/", (t, await P()))
            # frontier
            await pg.goto(base + "/frontier/"); await W(2800); ck(T + "frontier figure", (await tx(".num")).replace("\n", "") == top + "%")
            for i, path in ((2, "/frontier/overall/"), (3, "/frontier/tasks/"), (4, "/frontier/votes/"), (1, "/frontier/")): await tap(f".tiles button:nth-child({i})"); await W(2500); ck(T + "board " + path, await P() == path, await P())
            await tap(".more"); ck(T + "show all rows", await js("document.querySelectorAll('.lb li').length") == len(J("board-puzzles")["rows"])); await tap(".seg button:nth-child(2)"); await tap(".lb li:nth-child(2) button"); await W(300); ck(T + "lab card opens", await P() == "/lab/openai/" and "OpenAI" in await tx("#card"), await P())
            await tap("#card .cta"); await W(900); ck(T + "card to map", await P() == "/company/openai/" and await js("document.body.dataset.view") == "money", await P()); await pg.go_back(); await W(600); ck(T + "back to the card", await P() == "/lab/openai/" and await js("document.querySelector('#card').classList.contains('on')"), await P())
            await tap("#cx"); await W(300); ck(T + "card closes", await P() == "/frontier/" and not await js("document.querySelector('#card').classList.contains('on')"), await P()); await pg.go_forward(); await W(400)
            # the map: every company at its own circle, levels, zoom, time
            await at("/money/"); ids = await js("[...document.querySelectorAll('#lab .nd[data-node]')].map(e=>e.dataset.node)"); miss = []
            cn = await js("""()=>{const o={};const g=[...document.querySelectorAll('#svg g g')];document.querySelectorAll('#lab .nd[data-node]').forEach((e,i)=>{const cs=[...g[i].querySelectorAll('circle')].filter(c=>c.style.display!=='none'&&+c.getAttribute('r')>0);const m=cs.find(c=>c.style.fill===''&&c.getAttribute('fill')!=='rgba(23,63,92,.09)')||cs[0];const s=document.querySelector('#stage').getBoundingClientRect();if(m)o[e.dataset.node]=[+m.getAttribute('cx')+s.left,+m.getAttribute('cy')+s.top]});return o}""")
            for i in ids:
                if i not in cn: continue
                await pt(*cn[i]); await W(90); u = await P(); g = [x for x in CO if x["id"] == i][0]["group"]
                if u not in (f"/company/{i}/", f"/group/{g}/"): miss.append((i, u))
                await js("history.back()"); await W(640)
            ck(T + f"{len(ids)} companies answer a tap", not miss, miss)
            for l in ("models", "cloud", "chips", "power", "money"): bx = await js("t=>{const r=document.querySelector('[data-level='+t+'] b').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", l); await pt(*bx); await W(120); ck(T + "level " + l, await P() == f"/level/{l}/", await P()); await js("history.back()"); await W(640)
            k0 = await js("+document.querySelector('#svg rect').getAttribute('width')"); await tap("#zi"); await W(650); ck(T + "zoom in", await js("+document.querySelector('#svg rect').getAttribute('width')") > k0); await tap("#zf"); await W(600)
            await pg.goto(base + "/money/"); await W(900); a0 = await tx(".tot b"); await W(6600); ck(T + "map plays once and ends on now", await tx(".tot b") == "$23.9tn", (a0, await tx(".tot b")))
            # company, contract, story, share
            await at("/company/nvidia/"); await js("document.querySelector('#body .sub').click()"); await W(500); ck(T + "contract opens", (await P()).startswith("/link/"), await P()); await js("document.querySelector('#body .acts .x:last-child').click()"); await W(500); ck(T + "and returns", await P() == "/company/nvidia/", await P())
            if not mob:
                await c.grant_permissions(["clipboard-read", "clipboard-write"]); await tap("#body .sh"); await W(200); ck(T + "share copies the address", await js("navigator.clipboard.readText()") == base + "/company/nvidia/" and await tx("#body .sh") == "Copied", await js("navigator.clipboard.readText()"))
            else: await js("navigator.share=o=>{window.__s=o;return Promise.resolve()}"); await tap("#body .sh"); await W(200); s = await js("window.__s"); ck(T + "share sends the address", s and s["url"] == base + "/company/nvidia/" and "Nvidia" in s["title"], s)
            await at("/story/value/"); await tap("#nx"); await W(600); ck(T + "next story", await P() == "/story/bigger/", await P()); await tap("#pv"); await W(500); ck(T + "previous story", await P() == "/story/value/", await P())
            # game
            await at("/game/")
            for i, x in enumerate(["Both race.", "It comes down to trust.", "It comes down to trust.", "Both slow.", "Both race."]): await js("i=>document.querySelectorAll('.pre button')[i].click()", i); v = await tx(".vd h3"); ck(T + f"game setting {i + 1}", v == x, v)
            await js("()=>{const e=document.querySelector('#gV');e.value=10;e.dispatchEvent(new Event('input'))}"); ck(T + "lever moves the verdict", await tx(".vd h3") != "Both race.")
            # goal: every date, the countdown, and what happens once a date has passed
            await at("/goal/"); ck(T + "all dates listed", await js("document.querySelectorAll('.due li').length") == len(GOAL["dates"])); ck(T + "every date has a source link", await js("[...document.querySelectorAll('.due li')].every(l=>l.querySelector('.src a[href^=https]'))")); await js("document.querySelector('.due .by').click()"); await W(500); ck(T + "a name opens its company", (await P()).startswith("/company/"), await P())
            # sources
            await at("/sources/"); ck(T + "links listed", await js("document.querySelectorAll('table.t tbody tr').length") == len(LN)); await js("document.querySelectorAll('.flt button')[4].click()"); q = await js("document.querySelectorAll('table.t tbody tr').length"); ck(T + "filter works", 0 < q < len(LN), q)
            # small things
            await at("/lab/openai/"); await pg.keyboard.press("Escape"); ck(T + "Escape closes the card", not await js("document.querySelector('#card').classList.contains('on')")); r = await pg.goto(base + "/nothing/here/"); ck(T + "unknown address gives the lost page", r.status == 404 and "Page not found" in await tx("main")); await tap(".lost .cta"); await W(500); ck(T + "and a way back", await P() == "/")
            await pg.goto(base + "/#projects"); await W(500); ck(T + "the old #projects address opens home", "measured" in await tx("h1"))
            small = await js("()=>[...document.querySelectorAll('header a,.qd,.hb a,.st2 a,.sf nav a')].filter(e=>e.offsetParent).map(e=>[e.textContent.slice(0,20),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<(x[0]==='Metriqs'?22:34))"); ck(T + "links big enough to tap", not small, small)
            ck(T + "no requests to other sites", not out, out[:4]); ck(T + "no script errors", not er, er[:3]); await c.close()
        # dates that have passed: the clock is moved, not the data
        for day, want, gone in (("2026-12-31T12:00:00", "Today", 0), ("2027-01-19T09:00:00", "Early 2027", 1), ("2027-12-30T09:00:00", "1 day", 2), ("2050-01-01T09:00:00", "8", 8)):
            for vw, vh in ((1440, 900), (1280, 720), (768, 1024), (360, 640)):
                c = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce"); pg = await c.new_page(); await pg.clock.set_fixed_time(day); await pg.goto(base + "/"); await pg.wait_for_selector(".qo .num")
                z = await pg.evaluate("()=>{const e=document.querySelector('.qo .num b'),r=document.createRange();r.selectNodeContents(e);const t=r.getBoundingClientRect(),p=document.querySelector('.qo').getBoundingClientRect(),s=[...document.querySelectorAll('.qo .stp .s')].map(x=>x.getBoundingClientRect()).filter(x=>Math.min(x.right,t.right)-Math.max(x.left,t.left)>2&&Math.min(x.bottom,t.bottom)-Math.max(x.top,t.top)>2);const q=document.createRange(),pe=document.querySelector('.qo .num+p')||[...document.querySelectorAll('.qo p')].pop();q.selectNodeContents(pe);const hit=[...q.getClientRects()].filter(r=>r.right>p.right-6||r.bottom>p.bottom-2||[...document.querySelectorAll('.qo .stp .s')].some(x=>{const b=x.getBoundingClientRect();return Math.min(b.right,r.right)-Math.max(b.left,r.left)>2&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>2})).length;return [parseFloat(getComputedStyle(e).fontSize),t.right<=p.right-8,s.length,hit,pe.textContent.slice(0,60)]}")
                ck(f"on {day[:10]} the goal figure is big enough and fits at {vw}", z[0] >= 30 and z[1] and not z[2] and not z[3], z); await c.close()
            c = await b.new_context(viewport={"width": 390, "height": 664}, reduced_motion="reduce"); pg = await c.new_page(); await pg.clock.set_fixed_time(day); await pg.goto(base + "/"); await pg.wait_for_selector(".qo .num"); f = await pg.evaluate("document.querySelector('.qo .num').innerText"); s = await pg.evaluate("document.querySelector('.qo p').innerText"); await pg.goto(base + "/goal/"); await pg.wait_for_selector(".due li"); g = await pg.evaluate("document.querySelectorAll('.due .gone').length"); ck(f"on {day[:10]} the goal reads {want}", f.strip() == want and g == gone, (f, g, s)); print("   ", day[:10], "|", f.strip(), "|", s); await c.close()
        c = await b.new_context(viewport={"width": 390, "height": 664}, reduced_motion="reduce"); pg = await c.new_page(); await pg.goto(base + "/"); await pg.wait_for_timeout(500); ck("reduced motion shows final figures at once", top in await pg.evaluate("document.querySelector('.qa .num').innerText") and "$23.9tn" in await pg.evaluate("document.querySelector('.qb .num').innerText")); await c.close()
        c = await b.new_context(viewport={"width": 390, "height": 664}); pg = await c.new_page(); await pg.route("**/assets/data.json*", lambda r: r.abort()); await pg.goto(base + "/money/"); await pg.wait_for_timeout(500); ck("a failed download gives a plain message", "did not load" in await pg.evaluate("document.body.innerText")); await c.close()
        c = await b.new_context(viewport={"width": 390, "height": 664}, java_script_enabled=False); pg = await c.new_page(); await pg.goto(base + "/company/nvidia/"); t = await pg.inner_text("main"); ck("words show without scripts", "Who depends on Nvidia" in t, t[:80]); await c.close()
        await b.close(); print(len(ok), "passed,", len(bad), "failed"); sys.exit(1 if bad else 0)
asyncio.run(main())
