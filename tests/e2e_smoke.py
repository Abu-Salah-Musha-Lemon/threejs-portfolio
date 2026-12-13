"""Real browser smoke test (actual WebGL world, no stubs).

Usage:  npm run build && python3 tests/e2e_smoke.py
Needs:  pip install playwright && playwright install chromium
Env:    URL=http://host:port/ to test a running server, SLOW=1 for machines without a GPU (software WebGL).
"""
import os, subprocess, sys, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
url = os.environ.get('URL')
server = None
if not url:
    server = subprocess.Popen(['npx', 'vite', 'preview', '--port', '4173', '--host', '127.0.0.1'], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    url = 'http://127.0.0.1:4173/'
    for _ in range(40):
        try: urllib.request.urlopen(url); break
        except Exception: time.sleep(.5)
slow = os.environ.get('SLOW') == '1'
size = {'width': 640, 'height': 400} if slow else {'width': 1280, 'height': 720}
throttle = 'window.requestAnimationFrame=(cb)=>setTimeout(()=>cb(performance.now()),700);' if slow else ''
args = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
failures = []
def check(ok, msg):
    print(('PASS ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: failures.append(msg)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=args)
        pg = b.new_context(viewport=size).new_page(); pg.set_default_timeout(120000)
        if throttle: pg.add_init_script(throttle)
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(url + '?debug', wait_until='load'); pg.wait_for_function('window.__devverseReady===true')
        check(pg.evaluate('document.getElementById("fallback").hidden'), 'world starts, fallback hidden')
        pg.evaluate('document.getElementById("start").click()'); pg.wait_for_timeout(1000)
        check(pg.is_visible('#hud'), 'HUD visible after Enter the world')
        pg.keyboard.press('Space'); pg.wait_for_timeout(500)
        check(pg.evaluate('window.__lemonverse.isAirborne()'), 'Space jumps')
        modes = []
        for _ in range(3): pg.keyboard.press('KeyV'); pg.wait_for_timeout(500); modes.append(pg.evaluate('window.__lemonverse.getCameraMode()'))
        check(modes == ['chase', 'first', 'overview'], f'camera cycles {modes}')
        seen = []
        for _ in range(5): pg.keyboard.press('KeyR'); pg.wait_for_timeout(300); seen.append(pg.evaluate('window.__lemonverse.getWeather()'))
        check(seen == ['drizzle', 'rain', 'storm', 'mist', 'clear'], f'R cycles weather {seen}')
        for z, title in [('about', 'Meet the mind'), ('skills', 'Where design'), ('projects', 'Projects with'), ('contact', 'Let')]:
            pg.keyboard.press('KeyM'); pg.wait_for_timeout(300)
            pg.click(f'[data-warp="{z}"]'); pg.wait_for_timeout(400)
            check(title in pg.inner_text('#detail-title'), f'chapter {z} opens')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        check(pg.locator('#details').is_hidden(), 'Escape closes dialogs')
        check(not errors, f'no JavaScript errors {errors}')
        b.close()
finally:
    if server: server.terminate()
sys.exit(1 if failures else 0)
