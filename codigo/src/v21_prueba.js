// ══════════════ v21 · EL MODO PRUEBA, CON CÓDIGO ══════════════
// Para entrar en el modo prueba (y en sus herramientas, como «+1.000 🏅») hay que escribir el código.
// En el juego no se guarda el código, solo su huella (SHA-256 encadenado 30.000 veces): mirando el código fuente no se
// puede leer, y probar códigos a lo bruto sale carísimo.
// Una vez puesto bien, vale mientras la app siga abierta (sessionStorage); al volver a abrirla se pide otra vez.

const HUELLA21 = '452b99cace73523b149b6bddfef6009894b2ec20b86c025438960d14fa3baa51';   // sha256('cdc-prueba|' + código), y 30.000 veces más sha256 de la huella en hexadecimal
const VUELTAS21 = 30000;
function huella21(v) { let h = _sha256_21('cdc-prueba|' + v); for (let i = 0; i < VUELTAS21; i++) h = _sha256_21(h); return h; }
function _sha256_21(txt) {   // SHA-256 en JS puro (funciona también sin crypto.subtle, p. ej. abriendo el archivo a pelo)
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const b = Array.from(new TextEncoder().encode(txt)), l = b.length * 8;
  b.push(0x80); while (b.length % 64 !== 56) b.push(0);
  for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 0xff);
  let h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const r = (x, n) => (x >>> n) | (x << (32 - n)), w = new Array(64);
  for (let o = 0; o < b.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
    for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    let [a, bb, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    h = h.map((v, i) => (v + [a, bb, c, d, e, f, g, hh][i]) | 0);
  }
  return h.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
const PRUEBA21 = {
  abierto() { try { return sessionStorage.getItem('cdc_prueba21') === HUELLA21.slice(0, 16); } catch (e) { return !!this._ok; } },
  abre() { this._ok = true; try { sessionStorage.setItem('cdc_prueba21', HUELLA21.slice(0, 16)); } catch (e) { } },
  // pide el código y, si está bien, sigue con lo que iba a hacer
  pide(sigue) {
    this._sigue = sigue;
    openPoster(`<div class="pk">🧪 Modo prueba</div><h2>Código de acceso</h2>
      <p>El modo prueba y sus herramientas necesitan un código.</p>
      <div class="m21-cod"><input id="m21c" type="password" inputmode="numeric" autocomplete="off" maxlength="40" placeholder="Código" onkeydown="if(event.key==='Enter')PRUEBA21.compruebo()"></div>
      <p class="m21-err" id="m21e"></p>
      <button class="btn" onclick="closePoster()">Cancelar</button> <button class="btn primary" onclick="PRUEBA21.compruebo()">Entrar</button>`);
    setTimeout(() => { const i = document.getElementById('m21c'); if (i) i.focus(); }, 60);
  },
  compruebo() { const e = document.getElementById('m21e'); if (e) e.textContent = 'Comprobando…'; setTimeout(() => this.prueba(), 30); },
  prueba() {
    const i = document.getElementById('m21c'), v = (i && i.value || '').replace(/\s+/g, ''), e0 = document.getElementById('m21e');
    if (e0) e0.textContent = 'Comprobando…';
    if (v && huella21(v) === HUELLA21) { this.abre(); closePoster(); const f = this._sigue; this._sigue = null; if (f) f(); return; }
    const e = document.getElementById('m21e'); if (e) e.textContent = v ? 'Código incorrecto.' : 'Escribe el código.';
    if (i) { i.value = ''; i.focus(); i.classList.remove('mal'); void i.offsetWidth; i.classList.add('mal'); }
    try { vibe && vibe(60); } catch (er) { }
  },
};
window.PRUEBA21 = PRUEBA21;
M7.ir = (o => function (p) {
  if (p === 'prueba' && !PRUEBA21.abierto()) { const self = this, args = arguments; PRUEBA21.pide(() => o.apply(self, args)); return; }
  return o.apply(this, arguments);
})(M7.ir);
// seguir una partida de prueba guardada también lo pide (las de la IA y el modo historia, no)
M7.continuar = (o => function () {
  let sv = null; try { sv = readSave(); } catch (e) { }
  if (sv && sv.G && sv.G.modo !== 'ia' && !PRUEBA21.abierto()) { const self = this, args = arguments; PRUEBA21.pide(() => o.apply(self, args)); return; }
  return o.apply(this, arguments);
})(M7.continuar);
