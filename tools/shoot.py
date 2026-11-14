# Δοκιμή από άκρη σε άκρη: TV + ένα κινητό (Νίκος) σε headless Chrome, 4 bots, screenshots ανά φάση.
import asyncio, json, os, subprocess, sys, time, urllib.request
from playwright.async_api import async_playwright
BASE = os.environ.get('KF_BASE', 'http://localhost:3000')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/shots'
MODE = sys.argv[2] if len(sys.argv) > 2 else 'normal'
os.makedirs(OUT, exist_ok=True)
errors = []

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        tvc = await b.new_context(viewport={'width': 1920, 'height': 1080})
        tv = await tvc.new_page()
        tv.on('console', lambda m: errors.append(('tv', m.type, m.text)) if m.type in ('error',) else None)
        tv.on('pageerror', lambda e: errors.append(('tv', 'pageerror', str(e))))
        await tv.goto(BASE + '/tv'); await tv.wait_for_timeout(2500)
        await tv.screenshot(path=f'{OUT}/00-tv-title.png')
        await tv.click('.kf-cta', force=True); await tv.wait_for_timeout(900)
        if MODE == 'hot':
            await tv.click('[data-act="mode"][data-v="hot"]'); await tv.wait_for_timeout(500)
        if MODE == 'finalonly':
            for r in ('paroimies', 'diki', 'koutso'):
                await tv.click(f'[data-act="round"][data-v="{r}"]', force=True); await tv.wait_for_timeout(300)
        await tv.screenshot(path=f'{OUT}/01-tv-setup.png')
        await tv.click('[data-act="lobby"]', force=True); await tv.wait_for_timeout(800)
        code = json.load(urllib.request.urlopen(BASE + '/api/me'))['code']
        to_lat = dict(zip('ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ', 'ABEZHIKMNOPTYX'))
        lat = ''.join(to_lat.get(c, c) for c in code)
        phc = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        ph = await phc.new_page()
        ph.on('console', lambda m: errors.append(('phone', m.type, m.text)) if m.type in ('error',) else None)
        ph.on('pageerror', lambda e: errors.append(('phone', 'pageerror', str(e))))
        await ph.goto(f'{BASE}/?r={lat}'); await ph.wait_for_timeout(1200)
        await ph.screenshot(path=f'{OUT}/02-ph-join.png')
        await ph.fill('#name', os.environ.get('KF_NAME', 'Νίκος')); await ph.click('button[type=submit]'); await ph.wait_for_timeout(1200)
        await ph.click('[data-act="kind"][data-v="briki"]'); await ph.click('[data-act="gender"][data-v="m"]'); await ph.wait_for_timeout(300)
        await ph.screenshot(path=f'{OUT}/03-ph-avatar.png')
        await ph.click('[data-act="sit"]'); await ph.wait_for_timeout(800)
        env = dict(os.environ, KF_CODE=code)
        bots = subprocess.Popen(['node', '/home/claude/kafeneio/tools/bots.js', os.environ.get('KF_BOTS', '6')], env=env, stdout=open(f'{OUT}/bots.log', 'w'), stderr=subprocess.STDOUT)
        await tv.wait_for_timeout(3000)
        await tv.screenshot(path=f'{OUT}/04-tv-lobby.png'); await ph.screenshot(path=f'{OUT}/04-ph-lobby.png')
        await tv.click('[data-act="start"]', force=True)
        seen = set(); n = 5; t0 = time.time(); done_extra = set()
        while time.time() - t0 < float(os.environ.get('KF_T', '400')):
            st = await tv.evaluate("() => { const s = document.querySelector('#screen > div'); return s ? s.getAttribute('data-key') : '' }")
            phase = st.split(':')[0] if st else ''
            if st and st not in seen:
                seen.add(st)
                await tv.wait_for_timeout(1400)
                tag = f'{n:02d}-{phase}'
                if phase == 'fn_reveal':
                    await tv.wait_for_timeout(14000); await tv.screenshot(path=f'{OUT}/{tag}-tv-mid.png')
                    await tv.wait_for_timeout(12000); await tv.screenshot(path=f'{OUT}/{tag}-tv-end.png')
                await tv.screenshot(path=f'{OUT}/{tag}-tv.png'); await ph.screenshot(path=f'{OUT}/{tag}-ph.png')
                n += 1
                if phase == 'xf_reveal' and 'pause' not in done_extra:
                    done_extra.add('pause')
                    await tv.keyboard.press('Escape'); await tv.wait_for_timeout(1500)
                    await tv.screenshot(path=f'{OUT}/{tag}-tv-PAUSED.png'); await ph.screenshot(path=f'{OUT}/{tag}-ph-PAUSED.png')
                    await tv.keyboard.press('Escape'); await tv.wait_for_timeout(500)
                if phase == 'xf_vote' and 'offline' not in done_extra:
                    done_extra.add('offline')
                    await phc.set_offline(True); await ph.wait_for_timeout(9000)
                    await tv.screenshot(path=f'{OUT}/{tag}-tv-OFFLINE.png'); await ph.screenshot(path=f'{OUT}/{tag}-ph-OFFLINE.png')
                    await phc.set_offline(False); await ph.wait_for_timeout(6000)
                    await tv.screenshot(path=f'{OUT}/{tag}-tv-BACK.png'); await ph.screenshot(path=f'{OUT}/{tag}-ph-BACK.png')
                if phase.endswith('_a') and phase != 'lr_a':
                    await tv.wait_for_timeout(2200); await tv.screenshot(path=f'{OUT}/{tag}-tv-later.png')
                if phase == 'lr_a':
                    await tv.wait_for_timeout(3000); await tv.screenshot(path=f'{OUT}/{tag}-tv-mid.png')
                # ο Νίκος παίζει από το κινητό
                try:
                    if await ph.locator('#kfc').count():
                        box = await ph.locator('#kfc').bounding_box()
                        import math
                        for k in range(4):
                            cx, cy, r = box['x'] + box['width'] * (0.3 + 0.13 * k), box['y'] + box['height'] * 0.5, box['height'] * (0.12 + 0.05 * k)
                            await ph.mouse.move(cx + r, cy); await ph.mouse.down()
                            for q in range(1, 25):
                                await ph.mouse.move(cx + r * math.cos(q * 0.27), cy + r * math.sin(q * 0.27)); await ph.wait_for_timeout(15)
                            await ph.mouse.up()
                            if k == 1:
                                await ph.click('[data-act="pcol"][data-v="#D8353B"]'); await ph.click('[data-act="pwid"][data-v="30"]')
                        await ph.click('[data-act="undo"]'); await ph.wait_for_timeout(800)
                        await ph.screenshot(path=f'{OUT}/{tag}-ph-drawn.png'); await tv.screenshot(path=f'{OUT}/{tag}-tv-drawn.png')
                    elif await ph.locator('[data-act="choose"]:not([disabled])').count():
                        await ph.locator('[data-act="choose"]:not([disabled])').nth(n % 4).click(); await ph.wait_for_timeout(600)
                        if await ph.locator('[data-act="karf"]').count():
                            await ph.screenshot(path=f'{OUT}/{tag}-ph-karfpanel.png')
                            await ph.locator('[data-act="karf"]').first.click(); await tv.wait_for_timeout(500)
                            await tv.screenshot(path=f'{OUT}/{tag}-tv-karf.png')
                        if phase == 'pc_q':
                            await tv.wait_for_timeout(4000); await tv.screenshot(path=f'{OUT}/{tag}-tv-later.png')
                    elif await ph.locator('[data-act="poll"]:not([disabled])').count():
                        await ph.locator('[data-act="poll"]').first.click()
                    elif await ph.locator('#num').count():
                        await ph.fill('#num', '150'); await ph.click('[data-act="sendnum"]')
                    elif await ph.locator('[data-act="pickopt"]:not([disabled])').count():
                        await ph.locator('[data-act="pickopt"]:not([disabled])').first.click()
                    elif await ph.locator('#answer').count():
                        await ph.fill('#answer', 'γάτα' if phase == 'dr_draw' else os.environ.get('KF_ANS', 'Ό,τι πει η γιαγιά')); await ph.click('[data-act="send"]')
                        if phase == 'dr_draw':
                            await ph.wait_for_timeout(400); await ph.fill('#answer', 'σκύλος'); await ph.click('[data-act="send"]'); await ph.wait_for_timeout(500)
                            await ph.screenshot(path=f'{OUT}/{tag}-ph-guessing.png'); await tv.wait_for_timeout(3000); await tv.screenshot(path=f'{OUT}/{tag}-tv-guessing.png')
                    elif await ph.locator('[data-act="pick"]:not([disabled])').count():
                        await ph.locator('[data-act="pick"]:not([disabled])').first.click(); await ph.wait_for_timeout(150)
                        await ph.screenshot(path=f'{OUT}/{tag}-ph-picked.png')
                        await ph.click('[data-act="castvote"]')
                    elif await ph.locator('[data-act="plate"]:not([disabled])').count():
                        for _ in range(3):
                            await ph.locator('[data-act="plate"]:not([disabled])').first.click(); await ph.wait_for_timeout(350)
                        await ph.screenshot(path=f'{OUT}/{tag}-ph-thrown.png')
                    elif await ph.locator('[data-act="duel"]:not([disabled])').count():
                        await ph.locator('[data-act="duel"]').first.click()
                    elif await ph.locator('[data-act="linevote"]:not([disabled])').count():
                        await ph.locator('[data-act="linevote"]:not([disabled])').first.click()
                    elif await ph.locator('[data-act="react"]').count() and n % 3 == 0:
                        await ph.locator('[data-act="react"]').nth(n % 4).click()
                        await tv.wait_for_timeout(700); await tv.screenshot(path=f'{OUT}/{tag}-tv-react.png')
                    await ph.wait_for_timeout(500)
                    await ph.screenshot(path=f'{OUT}/{tag}-ph-after.png')
                except Exception as e:
                    errors.append(('script', phase, str(e)[:200]))
            if phase == 'final':
                await tv.wait_for_timeout(3500)
                await tv.screenshot(path=f'{OUT}/99-final-tv.png'); await ph.screenshot(path=f'{OUT}/99-final-ph.png')
                break
            await tv.wait_for_timeout(250)
        # παύση + επανασύνδεση
        bots.kill()
        await b.close()
    print('ERRORS:', json.dumps(errors, ensure_ascii=False, indent=1)[:4000])
    print('shots:', len(os.listdir(OUT)))

asyncio.run(main())
