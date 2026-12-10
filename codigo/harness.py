"""Arnés de pruebas: abre el HTML en Chromium headless con WebGL (SwiftShader),
sirve three.min.js r128 en local y recoge errores de consola + capturas."""
import sys, json, time, pathlib
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
_tp = HERE / "node_modules/three/build/three.min.js"
THREE = _tp.read_text() if _tp.exists() else ""

def open_page(p, html, w=1280, h=720, mobile=False):
    browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                                      "--ignore-gpu-blocklist", "--enable-webgl"])
    ctx = browser.new_context(viewport={"width": w, "height": h},
                              device_scale_factor=2 if mobile else 1,
                              is_mobile=mobile, has_touch=mobile)
    page = ctx.new_page()
    logs = []
    page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
    page.on("pageerror", lambda e: logs.append(f"[PAGEERROR] {e}"))
    def route(r):
        u = r.request.url
        if "three" in u and u.endswith(".js"):
            return r.fulfill(status=200, content_type="application/javascript", body=THREE)
        if "fonts.googleapis" in u or "fonts.gstatic" in u:
            return r.fulfill(status=200, content_type="text/css", body="")
        return r.continue_()
    page.route("**/*", route)
    path, _, qs = html.partition("?")
    page.goto(pathlib.Path(path).resolve().as_uri() + ("?" + qs if qs else ""), wait_until="load", timeout=240000)
    return browser, page, logs

if __name__ == "__main__":
    html = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else "shot"
    with sync_playwright() as p:
        t0 = time.time()
        b, page, logs = open_page(p, html)
        print("load s:", round(time.time() - t0, 1))
        page.wait_for_timeout(2500)
        page.screenshot(path=f"{out}_0.png")
        print("\n".join(logs[:60]))
        b.close()
