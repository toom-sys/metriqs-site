"""Uses the site the way a person would: menus, explainers, taps, the back button, sharing, reduced motion, a failed download.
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
    base = start(); CO = J("companies"); LN = J("links"); GOAL = J("goal"); NEWS = J("news"); GL = J("glossary"); META = J("meta"); lead = max(J("board-puzzles")["rows"], key=lambda r: r["v"])["v"]; top = f"{lead:.1f}"; first = [n for n in NEWS if n["id"] == META["lead"]][0]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=exe(), args=["--no-sandbox"])
        for w, h in ([(390, 664), (1440, 900)] if len(sys.argv) < 2 else [tuple(map(int, sys.argv[1].split("x")))]):
            mob = w < 900; c = await b.new_context(viewport={"width": w, "height": h}, has_touch=mob, is_mobile=mob); pg = await c.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); out = []; pg.on("request", lambda r: out.append(r.url) if not r.url.startswith((base, "data:", "blob:")) else None); T = f"{w} "
            tap = pg.tap if mob else pg.click; pt = (lambda x, y: pg.touchscreen.tap(x, y)) if mob else (lambda x, y: pg.mouse.click(x, y))
            P = lambda: pg.evaluate("location.pathname"); tx = lambda s: pg.evaluate("s=>{const e=document.querySelector(s);return e?e.innerText:null}", s); W = pg.wait_for_timeout; js = pg.evaluate; Y = lambda: js("document.scrollingElement.scrollTop")
            async def at(u): await pg.goto(base + u + "?still"); await W(450)
            # the front page: the headline rises, the week plays, and both end where they should
            await pg.goto(base + "/"); await W(120); moving = await js("document.getAnimations().length"); await W(4200)
            ck(T + "headline reveals itself", moving > 0, moving); ck(T + "and ends in full", " ".join((await tx("h1")).split()) == first["title"], await tx("h1")); ck(T + "every word of it is where it belongs", await js("[...document.querySelectorAll('.hero .w>span')].every(e=>['none','matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(e).transform))")); ck(T + "the week ends with every mark showing", await js("document.querySelectorAll('.lead .off').length===0&&document.querySelectorAll('.lead .mk').length") == sum(len(r["ev"]) for r in first["lanes"]["rows"]))
            ck(T + "headline and button are on the first screen", await js("document.querySelector('.lead .btn').getBoundingClientRect().bottom<=innerHeight"))
            ck(T + "nothing jumps while the page loads", await js("new Promise(r=>{let s=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)s+=e.value})).observe({type:'layout-shift',buffered:true});setTimeout(()=>r(s),200)})") < .1, await js("new Promise(r=>{let s=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{s+=e.value})).observe({type:'layout-shift',buffered:true});setTimeout(()=>r(s),200)})"))
            # a story and back again
            await js("document.querySelector('.cards .card').scrollIntoView({block:'center'})"); await W(300); y = await Y(); await tap(".cards .card h3"); await W(600); u = await P(); ck(T + "a card opens its story", u.startswith("/news/") and u != "/news/", u); ck(T + "the story starts at the top", await Y() == 0); t = await tx("#page"); ck(T + "with all three parts", all(q in t for q in ("What happened", "The big picture", "The game", "Sources"))); await pg.go_back(); await W(700); ck(T + "back to the same place", await P() == "/" and abs(await Y() - y) < 4, (await P(), y, await Y()))
            await js("scrollTo(0,0)"); await tap(".lead .btn"); await W(500); ck(T + "the button opens the lead story", await P() == f"/news/{META['lead']}/", await P()); await tap(".brand"); await W(500); ck(T + "the name leads home", await P() == "/")
            # the menu
            items = await js("[...document.querySelectorAll('#menu li[data-menu]')].map(e=>e.dataset.menu)")
            if mob:
                ck(T + "menu is closed to start with", not await js("!!document.querySelector('#menu').offsetParent")); await tap("#burger"); await W(350); ck(T + "menu opens, with a picture for each part", await js("[...document.querySelectorAll('#menu .pvf svg')].filter(e=>e.getBoundingClientRect().width>80).length") == len(items)); ck(T + "it says it is open", await js("document.querySelector('#burger').getAttribute('aria-expanded')") == "true" and "Close" in await tx("#burger")); await tap("#burger"); await W(250); ck(T + "and closes", not await js("!!document.querySelector('#menu').offsetParent"))
                for m, path in (("goal", "/goal/"), ("money", "/money/"), ("home", "/")): await tap("#burger"); await W(250); await tap(f"#menu [data-menu={m}] .ml"); await W(600); ck(T + "menu to " + path, await P() == path and not await js("document.documentElement.classList.contains('nav')"), await P())
            else:
                for m in items:
                    await pg.hover(f"#menu [data-menu={m}] .ml"); await W(420); q = await js("m=>{const d=document.querySelector('#menu [data-menu='+m+'] .drop'),r=d.getBoundingClientRect();return {o:getComputedStyle(d).opacity,v:getComputedStyle(d).visibility,pic:!!d.querySelector('.pvf svg'),n:d.querySelectorAll('.dl a').length,x:r.right<=innerWidth&&r.left>=0,only:document.querySelectorAll('#menu li.open').length}}", m); ck(T + f"menu {m} drops down with a preview", q["o"] == "1" and q["v"] == "visible" and q["pic"] and q["n"] >= 3 and q["x"] and q["only"] == 1, q)
                await pg.mouse.move(300, h - 40); await W(500); ck(T + "menus fold away", await js("document.querySelectorAll('#menu li.open').length") == 0)
                await pg.hover("#menu [data-menu=money] .ml"); await W(400); await pg.click("#m-money .dl a:nth-child(2)"); await W(700); ck(T + "a menu link opens its page", await P() == "/worth/", await P()); ck(T + "and the menu closes", await js("document.querySelectorAll('#menu li.open').length") == 0)
                await at("/"); await pg.focus("#menu [data-menu=game] .dd"); await pg.keyboard.press("Enter"); await W(300); ck(T + "a keyboard opens the menu", await js("document.querySelector('#menu [data-menu=game]').classList.contains('open')")); await pg.keyboard.press("Escape"); await W(250); ck(T + "Escape closes it and keeps your place", not await js("!!document.querySelector('#menu li.open')") and await js("document.activeElement.closest('li').dataset.menu") == "game")
            # a word with an explainer: it comes, it can be read, it goes
            await at("/"); await js("document.querySelector('.three .term').scrollIntoView({block:'center'})"); await W(200); t = pg.locator(".three .term").first; op = lambda: js("(()=>{const c=getComputedStyle(document.querySelector('#tip'));return c.visibility==='hidden'?0:+c.opacity})()")
            await (t.tap() if mob else t.hover()); await W(450); r = await js("(()=>{const e=document.querySelector('#tip').getBoundingClientRect();return [e.left,e.right,e.top,e.bottom,innerWidth,innerHeight]})()"); key = await t.get_attribute("data-term"); ck(T + "explainer appears", await op() == 1 and GL[key]["x"] in await tx("#tip"), await tx("#tip")); ck(T + "with a drawing, inside the screen", await js("!!document.querySelector('#tip i svg').childElementCount") and r[0] >= 0 and r[1] <= r[4] and r[3] <= r[5] + 1 and r[2] >= 0, r); ck(T + "a tap on the word does not leave the page", await P() == "/")
            if not mob: await pg.hover("#tip b"); await W(500); ck(T + "it stays while you read it", await op() == 1)
            await (pg.touchscreen.tap(60, 120) if mob else pg.mouse.move(200, 120)); await W(260); mid = await op(); await W(600); ck(T + "then dissolves", await op() == 0 and mid < 1, (mid, await op()))
            await at("/words/"); ck(T + "every term is listed", await js("document.querySelectorAll('.gloss article').length") == len(GL)); ck(T + "each with a drawing", await js("[...document.querySelectorAll('.gloss .tf')].every(e=>e.querySelector('svg').childElementCount)"))
            # money in, money out
            await at("/flows/"); q = lambda: js("(()=>{const v=[...document.querySelectorAll('.fb')];return {all:v.length,lit:v.filter(e=>!e.classList.contains('dim')).length,kinds:[...new Set(v.filter(e=>!e.classList.contains('dim')).map(e=>e.dataset.k))].sort().join(),say:document.querySelector('.fsay').innerText,on:document.querySelector('.fk [aria-pressed=true]')?.dataset.fk}})()"); z = await q(); n0 = z["all"]; ck(T + "money chart shows equity, compute and cloud credits apart", z["kinds"] == "compute,credits,equity" and z["lit"] == n0, z)
            for k, want in (("equity", "credits,equity"), ("compute", "compute"), ("credits", "credits")): await tap(f"[data-fk={k}]"); await W(300); z = await q(); ck(T + f"button {k} shows only that", z["kinds"] == want and z["on"] == k and len(z["say"]) > 40, z)
            await tap("[data-fk=all]"); await js("document.querySelector('.fn[data-who=microsoft]').scrollIntoView({block:'center'})"); await W(250); s = pg.locator(".fn[data-who=microsoft]").first; await (s.tap() if mob else s.hover()); await W(300); z = await q(); ck(T + "pointing at a company follows its money", 0 < z["lit"] < n0 and "Microsoft" in z["say"] and "$250bn" in z["say"], z)
            # models
            await pg.goto(base + "/frontier/"); await W(2800); ck(T + "models page gives the figure", top + "%" in await tx(".sum"), await tx(".sum"))
            for i, path in ((2, "/frontier/overall/"), (3, "/frontier/tasks/"), (4, "/frontier/votes/"), (1, "/frontier/")): await tap(f".tiles button:nth-child({i})"); await W(2500); ck(T + "board " + path, await P() == path, await P())
            await tap(".more"); ck(T + "show all rows", await js("document.querySelectorAll('.lb li').length") == len(J("board-puzzles")["rows"])); await tap(".seg button:nth-child(2)"); await tap(".lb li:nth-child(2) button"); await W(300); ck(T + "lab card opens", await P() == "/lab/openai/" and "OpenAI" in await tx("#card"), await P())
            await tap("#card .cta"); await W(900); ck(T + "card to map", await P() == "/company/openai/" and await js("document.body.dataset.view") == "money", await P()); await pg.go_back(); await W(600); ck(T + "back to the card", await P() == "/lab/openai/" and await js("document.querySelector('#card').classList.contains('on')"), await P())
            await tap("#cx"); await W(300); ck(T + "card closes", await P() == "/frontier/" and not await js("document.querySelector('#card').classList.contains('on')"), await P()); await pg.go_forward(); await W(400)
            # the map: every company at its own circle, levels, lines, zoom, time
            await at("/money/"); ids = await js("[...document.querySelectorAll('#lab .nd[data-node]')].map(e=>e.dataset.node)"); miss = []
            cn = await js("""()=>{const o={};const g=[...document.querySelectorAll('#svg g g')];document.querySelectorAll('#lab .nd[data-node]').forEach((e,i)=>{const cs=[...g[i].querySelectorAll('circle')].filter(c=>c.style.display!=='none'&&+c.getAttribute('r')>0);const m=cs.find(c=>c.style.fill===''&&c.getAttribute('fill')!=='rgba(23,63,92,.09)')||cs[0];const s=document.querySelector('#stage').getBoundingClientRect();if(m)o[e.dataset.node]=[+m.getAttribute('cx')+s.left,+m.getAttribute('cy')+s.top]});return o}""")
            for i in ids:
                if i not in cn: continue
                await pt(*cn[i]); await W(90); u = await P(); g = [x for x in CO if x["id"] == i][0]["group"]
                if u not in (f"/company/{i}/", f"/group/{g}/"): miss.append((i, u))
                await js("history.back()"); await W(640)
            ck(T + f"{len(ids)} companies answer a tap", not miss, miss)
            for l in ("models", "cloud", "chips", "power", "money"): bx = await js("t=>{const r=document.querySelector('[data-level='+t+'] b').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", l); await pt(*bx); await W(120); ck(T + "level " + l, await P() == f"/level/{l}/", await P()); await js("history.back()"); await W(640)
            wd = lambda: js("+document.querySelector('#svg rect').getAttribute('width')"); k0 = await wd()
            if mob and not await js("getComputedStyle(document.querySelector('.zoom')).display!=='none'"): await js("document.querySelector('#stage').dispatchEvent(new WheelEvent('wheel',{deltaY:-300,clientX:190,clientY:300,bubbles:true,cancelable:true}))"); await W(400); ck(T + "zoom buttons come once there is something to zoom back from", await js("getComputedStyle(document.querySelector('.zoom')).display!=='none'")); k0 = await wd()
            await tap("#zi"); await W(650); ck(T + "zoom in", await wd() > k0); await tap("#zf"); await W(700)
            lines = lambda: js("[...new Set([...document.querySelectorAll('#svg path')].filter(e=>e.style.display!=='none'&&e.getAttribute('stroke')!=='#fff'&&e.isConnected).map(e=>e.getAttribute('stroke')))].sort().join()")
            for k, want in (("equity", "#B87400"), ("compute", "#1C6DB5"), ("credits", "#1C6DB5,#B87400"), ("backing", "#12324A")): await js("k=>document.querySelector('#kinds [data-kind='+k+']').click()", k); await W(250); z = await lines(); ck(T + f"map shows only {k} lines", z == want or (k == "equity" and set(z.split(",")) <= {"#1C6DB5", "#B87400"}), z)
            await js("document.querySelector('#kinds [data-kind=all]').click()"); await W(200)
            await pg.goto(base + "/money/"); await W(900); a0 = await tx(".tot b"); await W(6600); ck(T + "map ends on today's total", await tx(".tot b") == "$23.9tn", (a0, await tx(".tot b")))
            # company, contract, story, share
            await at("/company/nvidia/"); ck(T + "hard words on the map have explainers too", await js("document.querySelectorAll('#body .term').length") > 0); await js("document.querySelector('#body .sub').click()"); await W(500); ck(T + "contract opens", (await P()).startswith("/link/"), await P()); await js("document.querySelector('#body .acts .x:last-child').click()"); await W(500); ck(T + "and returns", await P() == "/company/nvidia/", await P())
            if not mob:
                await c.grant_permissions(["clipboard-read", "clipboard-write"]); await tap("#body .acts .x:first-child"); await W(200); ck(T + "share copies the address", await js("navigator.clipboard.readText()") == base + "/company/nvidia/" and await tx("#body .acts .x:first-child") == "Address copied", await js("navigator.clipboard.readText()"))
                await at(f"/news/{META['lead']}/"); await tap("[data-share]"); await W(200); ck(T + "a story can be shared", await js("navigator.clipboard.readText()") == base + f"/news/{META['lead']}/")
            else: await js("navigator.share=o=>{window.__s=o;return Promise.resolve()}"); await tap("#body .acts .x:first-child"); await W(200); s = await js("window.__s"); ck(T + "share sends the address", s and s["url"] == base + "/company/nvidia/" and "Nvidia" in s["title"], s)
            await at("/story/value/"); await tap("#nx"); await W(600); ck(T + "next story", await P() == "/story/bigger/", await P()); await tap("#pv"); await W(500); ck(T + "previous story", await P() == "/story/value/", await P())
            # game
            await at("/game/")
            for i, x in enumerate(["Both race.", "It comes down to trust.", "It comes down to trust.", "Both slow.", "Both race."]): await js("i=>document.querySelectorAll('.pre button')[i].click()", i); v = await tx(".vd h3"); ck(T + f"game setting {i + 1}", v == x, v)
            await js("()=>{const e=document.querySelector('#gV');e.value=10;e.dispatchEvent(new Event('input'))}"); ck(T + "lever moves the verdict", await tx(".vd h3") != "Both race.")
            # goal
            await at("/goal/"); ck(T + "all dates listed", await js("document.querySelectorAll('.due li').length") == len(GOAL["dates"])); ck(T + "every date has a source link", await js("[...document.querySelectorAll('.due li')].every(l=>l.querySelector('.src a[href^=https]'))")); await js("document.querySelector('.due .by').click()"); await W(500); ck(T + "a name opens its company", (await P()).startswith("/company/"), await P())
            # sources
            await at("/sources/"); ck(T + "deals listed", await js("document.querySelectorAll('table.t tbody tr').length") == len(LN)); await js("document.querySelectorAll('.flt button')[4].click()"); q = await js("document.querySelectorAll('table.t tbody tr').length"); ck(T + "filter works", 0 < q < len(LN), q)
            # small things
            await at("/lab/openai/"); await pg.keyboard.press("Escape"); ck(T + "Escape closes the card", not await js("document.querySelector('#card').classList.contains('on')")); r = await pg.goto(base + "/nothing/here/"); ck(T + "unknown address gives the lost page", r.status == 404 and "Page not found" in await tx("main")); await tap(".lost .cta"); await W(500); ck(T + "and a way back", await P() == "/")
            await pg.goto(base + "/#projects"); await W(500); ck(T + "the old #projects address opens home", " ".join((await tx("h1")).split()) == first["title"])
            small = await js("()=>[...document.querySelectorAll('.top .brand,.follow,#burger,.dd,.sf nav a,.btn,.fk button,.arw')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.textContent.slice(0,20),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<24)"); ck(T + "links big enough to tap", not small, small)
            ck(T + "no requests to other sites", not out, out[:4]); ck(T + "no script errors", not er, er[:3]); await c.close()
        # dates that have passed: the clock is moved, not the data
        for day, gone in (("2026-12-31T12:00:00", 0), ("2027-01-19T09:00:00", 1), ("2027-12-30T09:00:00", 2), ("2050-01-01T09:00:00", 8)):
            c = await b.new_context(viewport={"width": 390, "height": 664}, reduced_motion="reduce"); pg = await c.new_page(); await pg.clock.set_fixed_time(day); await pg.goto(base + "/goal/"); await pg.wait_for_selector(".due li"); g = await pg.evaluate("document.querySelectorAll('.due .gone').length"); t = await pg.evaluate("[...document.querySelectorAll('.due em')].map(e=>e.textContent).join(' | ')"); ck(f"on {day[:10]} {gone} dates have passed", g == gone, (g, t)); print("   ", day[:10], "|", t); await c.close()
        c = await b.new_context(viewport={"width": 390, "height": 664}, reduced_motion="reduce"); pg = await c.new_page(); await pg.goto(base + "/"); await pg.wait_for_timeout(500); ck("reduced motion: nothing moves, everything shows", await pg.evaluate("document.getAnimations().filter(a=>a.playState==='running').length") == 0 and await pg.evaluate("document.querySelectorAll('.off').length") == 0); await c.close()
        c = await b.new_context(viewport={"width": 390, "height": 664}); pg = await c.new_page(); await pg.route("**/assets/data.json*", lambda r: r.abort()); await pg.goto(base + "/money/"); await pg.wait_for_timeout(500); ck("a failed download gives a plain message", "did not load" in await pg.evaluate("document.body.innerText")); await c.close()
        c = await b.new_context(viewport={"width": 390, "height": 664}, java_script_enabled=False); pg = await c.new_page()
        for u, want in (("/", first["title"].split()[0]), (f"/news/{META['lead']}/", "The game"), ("/words/", "Prisoner's dilemma"), ("/company/nvidia/", "Who depends on Nvidia")): await pg.goto(base + u); t = await pg.inner_text("main"); ck("reads without scripts: " + u, want in t, t[:80])
        await c.close(); await b.close(); print(len(ok), "passed,", len(bad), "failed"); sys.exit(1 if bad else 0)
asyncio.run(main())
