// ══════════════ v56 · ESCENARIO NUEVO: EL ESTUDIO DE NAIR LEBLANC ══════════════
// El estudio de tatuajes, hecho con la foto de 360° que mandó Ser, con el mismo sistema que el Bar Lucky y la Plaza
// (v19–v21): la foto se pinta en las paredes, cada una a su distancia, y lo que es suelo, en un suelo plano de verdad.
// Se desbloquea ganando contra la máquina una partida en la que esté Vir (de rival o llevándola tú).
// PANOS56 y ESC_FOTOS56 los mete la construcción (imágenes en codigo/assets56, preparadas con tools/pano56.py).

Object.assign(PANOS19, PANOS56);
try { Object.assign(ESC_FOTOS, ESC_FOTOS56); } catch (e) { }
try { Object.assign(ESC_CORTO, { estudio: 'Estudio' }); } catch (e) { }
Object.assign(ESCENARIOS, {
  estudio: { nombre: 'Estudio de Nair Leblanc', emoji: '🖋️', desc: 'El estudio de tatuajes: ladrillo visto, el altillo, el columpio y los dibujos en la pared.',
    luz: { fondo: 0x3a2a20, niebla: [0x5a4434, 0.0012], hemi: [0xffe6c8, 0x5a3626, 0.98], sol: [0xfff2e0, 0.6, [16, 30, 14]], rim: [0xffc890, 0.4], linterna: [0xffdcb0, 1.9], exp: 1.03 },
    son: { grillos: 0, murmullo: 0.35, olas: 0, viento: 0.1, fuego: 0 } },
});
// heroe: lo que se ve detrás de la mesa (el altillo, el espejo y el columpio, un poco a la izquierda del centro de la foto)
// ojo: altura a la que estaba la cámara · techo: altura del techo del local
PANO19.estudio = { heroe: -21 * Math.PI / 180, ojo: 1.2, radio: [30, 30, 1], techo: 26, brillo: 0.98, arriba: [226, 220, 208], abajo: [96, 44, 30], suelo: 'estudio' };
// base: puntos [x, y] de la foto (1408×704) donde el suelo toca cada pared o mueble, de izquierda a derecha
PANO21.estudio = { base: [[0, 566], [40, 560], [120, 540], [200, 520], [270, 495], [330, 470], [400, 442], [445, 437], [480, 440], [505, 432], [530, 412], [560, 402], [600, 400], [650, 404], [700, 412],
  [716, 432], [760, 446], [806, 460], [812, 520], [870, 516], [876, 528], [960, 524], [1055, 516], [1062, 570], [1095, 574], [1150, 588], [1250, 586], [1320, 576], [1380, 568]], sesgo: 1, max: 90 };

SUELO19.estudio = g => {   // tarima rojiza como la del estudio y, bajo la mesa, una alfombra como las suyas
  const tar = canvasTex(1024, 1024, _tablas(1024, 1024, '#6a2a1c', 14, 0.07), { repeat: [3, 3] });
  g.add(_discoSuelo19(18, tar, { borde: 0.6, color: 0xf0d8c8, rugos: 0.55 }));
  const alfTex = canvasTex(1024, 1024, (x, W, H) => {
    const C = W / 2; x.fillStyle = '#b9b0a2'; x.fillRect(0, 0, W, H);
    [[500, '#4a4640', 22], [470, '#d6cdbd', 10], [440, '#6b6258', 26], [404, '#cfc6b6', 8]].forEach(([r, c, w]) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(C, C, r, 0, Math.PI * 2); x.stroke(); });
    for (let k = 0; k < 4; k++) {   // cenefas de rombos, cada vez más pequeñas
      const r = 350 - k * 78, n = 20 - k * 4, t = 26 - k * 3;
      for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) / n * Math.PI * 2; x.save(); x.translate(C + Math.cos(a) * r, C + Math.sin(a) * r); x.rotate(a);
        x.fillStyle = i % 2 ? '#5a5248' : '#7e7468'; x.beginPath(); x.moveTo(0, -t); x.lineTo(t * 0.8, 0); x.lineTo(0, t); x.lineTo(-t * 0.8, 0); x.closePath(); x.fill();
        x.fillStyle = '#d8d0c2'; x.beginPath(); x.moveTo(0, -t * 0.4); x.lineTo(t * 0.32, 0); x.lineTo(0, t * 0.4); x.lineTo(-t * 0.32, 0); x.closePath(); x.fill(); x.restore(); }
      x.strokeStyle = 'rgba(70,64,56,.55)'; x.lineWidth = 4; x.beginPath(); x.arc(C, C, r - 40, 0, Math.PI * 2); x.stroke();
    }
    x.fillStyle = '#6b6258'; x.beginPath(); x.arc(C, C, 70, 0, Math.PI * 2); x.fill(); x.fillStyle = '#cfc6b6'; x.beginPath(); x.arc(C, C, 46, 0, Math.PI * 2); x.fill();
    noiseSpeckle(x, W, H, 140000, 'rgba(255,250,240,A)', 'rgba(30,24,20,A)', 0.05, 0.14, 1);
  });
  const alf = new THREE.Mesh(new THREE.CircleGeometry(10.6, 64), new THREE.MeshStandardMaterial({ map: alfTex, roughness: 1 }));
  alf.rotation.x = -Math.PI / 2; alf.position.y = FLOOR_Y + 0.06; alf.receiveShadow = true; g.add(alf);
  g.add(_sombras19(26));
};
Object.assign(_CONSTRUYE, { estudio: g => _construirPano19(g, 'estudio') });

// ── Cómo se consigue: ganar contra la máquina una partida en la que esté Vir ──
const _vir56 = () => (COL.stats && COL.stats.ganadasVir) || 0;
C9.vir = () => ['Gana contra la máquina una partida en la que esté Vir', () => _vir56() >= 1, () => [_vir56(), 1]];
{
  const x = { id: 'esc_estudio', tipo: 'escenario', ref: 'estudio', cond: [C9.vir()], nombre: ESCENARIOS.estudio.nombre, desc: ESCENARIOS.estudio.desc };
  const i = PREMIOS.map(p => p.tipo).lastIndexOf('escenario'); PREMIOS.splice(i + 1, 0, x); PREMIO[x.id] = x;
}
endGame = (o => function () {
  try {
    if (modoIA() && !G._premiosIA && !G._vir56) {
      G._vir56 = true;
      const sc = G.players.map((p, i) => ({ ...calcPts(p, i), i, corrupta: hasCorrupta(i) })).sort(ordenFinal), win = sc.find(s => !s.corrupta) || sc[0];
      if (win.i === G.humano && (G.personajesAsign || []).some(p => p && p.name === 'Virginia')) COL.stats.ganadasVir = _vir56() + 1;
    }
  } catch (e) { console.warn('v56', e); }
  return o.apply(this, arguments);
})(endGame);
window.endGame = endGame;
