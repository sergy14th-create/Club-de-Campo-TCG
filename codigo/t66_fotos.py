"""v30 · Todas las cartas con su foto: las corregidas en v29 usan la suya, las 13 que faltaban llevan la que mandó Ser
(assets30/cartas) y los tres «Recurso de últimas» se llaman como en la carta.  Uso: python3 t30_fotos.py"""
import json, sys, base64, pathlib
from playwright.sync_api import sync_playwright
from harness import open_page
FIX = json.load(open('imagenes_v29.json', encoding='utf-8'))
NUEVAS = {f.stem: 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode() for f in sorted(pathlib.Path('assets30/cartas').glob('*.webp'))}
with sync_playwright() as p:
    b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html', 412, 900, mobile=True)
    page.wait_for_function("typeof M7 !== 'undefined' && typeof POOL !== 'undefined' && typeof CARD_IMG_CACHE !== 'undefined'", timeout=240000)
    page.wait_for_function("Object.values(CARD_IMG_CACHE).every(i => i.complete)", timeout=120000, polling=500)
    r = page.evaluate("""([fix, nuevas]) => {
      const res = {};
      res.usar = Object.entries(fix.usar).map(([k, de]) => [k, CARD_IMG_CACHE[k] && CARD_IMG_CACHE[k].naturalWidth > 0 && !!CARD_IMAGES[k]]);
      res.nuevas = Object.keys(nuevas).map(k => [k, CARD_IMAGES[k] === nuevas[k], CARD_IMG_CACHE[k] ? CARD_IMG_CACHE[k].naturalWidth : 0]);
      res.sin_foto_pool = POOL.filter(t => !(CARD_IMG_CACHE[t.id] && CARD_IMG_CACHE[t.id].naturalWidth > 0)).map(t => t.id).sort();
      res.esperadas = Object.keys(SIN_FOTO29).sort();
      res.caras = res.esperadas.map(id => { const t = POOL.find(x => x.id === id); const c = _makeFaceRaw(cartaDeTpl(t)); return [id, c.width, c.height, !!(CARD_IMG_CACHE[id] && c !== undefined)]; });
      res.recursos = OBJETOS_TPL.filter(t => /Recurso de últimas/.test(t.name)).map(t => [t.n, t.name, t.emoji, t.mod]).sort((a, b) => a[0] - b[0]);
      res.repetidas_por_error = [['viryenia', 'funko_joseangel'], ['h_humor_negro', 'i_humor_neg'], ['i_tuna', 'i_obra_arte'], ['h_aqui', 'h_humor_negro'], ['funko_vir', 'funko_joseangel'], ['von_hof', 'valle_gogh'], ['h_penultima', 'h_recaida'], ['manueclin', 'mesuten']].filter(([a, b]) => CARD_IMAGES[a] === CARD_IMAGES[b]);
      return res;
    }""", [FIX, NUEVAS])
    ok = {
        'usar': all(v for _, v in r['usar']),
        'nuevas_13': len(r['nuevas']) == 13 and sorted(k for k, _, _ in r['nuevas']) == r['esperadas'] and all(ig and w == 512 for _, ig, w in r['nuevas']),
        'todas_con_foto': r['sin_foto_pool'] == [],
        'caras_dibujadas': all(w == 512 and h == 716 for _, w, h, *_ in r['caras']),
        'recursos': r['recursos'] == [[78, 'Recurso de últimas', '🥡', 2], [79, 'Recurso de últimas', '🍔', 3], [80, 'Recurso de últimas', '🍕', 1]],
        'sin_cruces': r['repetidas_por_error'] == [],
    }
    # la colección pinta la miniatura de una carta sin foto sin errores
    url = page.evaluate("() => new Promise(res => miniCara(POOL.find(t => t.id === 'h_llamas'), res))")
    ok['miniatura'] = bool(url) and url.startswith('data:image')
    page.evaluate("() => { COL.cartas.h_llamas = 1; M7.carta('h_llamas'); }"); page.wait_for_timeout(800)
    page.screenshot(path='/tmp/v30_llamas.png')
    errs = [l for l in logs if 'PAGEERROR' in l]
    ok['sin_errores'] = not errs
    for k, v in ok.items(): print('OK ' if v else 'MAL', k)
    if not all(ok.values()): print(json.dumps(r, ensure_ascii=False, indent=1)[:3000], errs[:5])
    print('MALOS', [k for k, v in ok.items() if not v])
    b.close()
