import sys, json, time
from playwright.sync_api import sync_playwright
from harness import open_page
BOT = open('bot6.js').read()
def new_game(p, seed, extra=''):
    b, page, logs = open_page(p, f'club_de_campo_v66_ligero.html?tweenspeed=40&seed={seed}&debug=1{extra}', 1000, 640)
    page.wait_for_function("!document.getElementById('loader')", timeout=240000)
    page.add_script_tag(content=BOT)
    page.evaluate("()=>{ renderer.render = function(){}; }")   # solo pruebas: sin dibujar, la lógica va mucho más rápida
    return b, page, logs
if __name__ == '__main__':
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 4242
    turns = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    NP = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    out = {}
    with sync_playwright() as p:
        RUNS = (1,) if (len(sys.argv) > 4 and sys.argv[4] == 'once') else (1, 2)
        for run in RUNS:
            t0 = time.time()
            b, page, logs = new_game(p, seed)
            page.evaluate("()=>{ localStorage.removeItem('cdc_save'); selectNJ(" + str(NP) + "); showNamesSetup(); }"); page.wait_for_timeout(200)
            page.evaluate("()=>beginGame(0)"); page.wait_for_timeout(500)
            st = page.evaluate(f"()=>runBot({turns}, 777, {{spells:true, v6:true, tick:30}})", )
            h = page.evaluate("()=>stateHash()")
            au = page.evaluate("()=>zoneAudit()")
            errs = [l for l in logs if 'PAGEERROR' in l or '[error]' in l]
            warns = page.evaluate('()=>window._auditLog||[]')
            out[run] = dict(hash=h, stats={k: v for k, v in st.items() if k not in ('modalTexts','lastModals','_sig','_rep','_fl','hechizos')}, last=st.get('lastModals'), audit_total=au['total'], dups=len(au['dup']), errors=errs[:6], audit_logs=warns[:8], secs=round(time.time() - t0))
            if run == 1: out['modals'] = st['modalTexts'][:25]
            b.close()
    print(json.dumps(out, ensure_ascii=False, indent=1))
    if 2 in out: print('MISMO HASH:', out[1]['hash'] == out[2]['hash'])
