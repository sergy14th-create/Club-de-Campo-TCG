import json, sys, time
from playwright.sync_api import sync_playwright
from harness import open_page
LIB = open('t6_lib.js').read()
CASOS = {}
def caso(nombre, js): CASOS[nombre] = js
# ─── combate ───
caso('nair', """let out=[]; for(let k=0;k<6;k++){ await T.nueva(); reseedGame(300+k); T.poner(0,'nair'); T.poner(1,'valle_gogh');
 let add=0; await T.combate(0,1, async C=>{ await usarHabCombate('a'); add=C.efectos.filter(e=>e.kind==='add').reduce((a,e)=>a+e.v,0); }); out.push(add); } return {adds:out};""")
caso('mirada', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'mirada'); T.reglas([/Parpadeó J1/]);
 await T.combate(0,1, async C=>{ await usarHabCombate('b'); }); return {atacanteMuere: !G.players[0].puesto, defensorVive: !!G.players[1].puesto};""")
caso('romancero', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'romancero'); const t0=G.turn;
 await T.combate(0,1, async C=>{ await usarHabCombate('b'); }); return {ambosVivos: !!G.players[0].puesto && !!G.players[1].puesto, turnoPasa: G.turn!==0};""")
caso('guerrera_inmune', """await T.nueva(); T.poner(0,'pide_piti'); T.poner(1,'guerrera');
 await T.combate(0,1); return {guerreraViva: !!G.players[1].puesto, atacanteVivo: !!G.players[0].puesto};""")
caso('futuro_suegro_anula_inmunidad', """await T.nueva(); T.poner(0,'futuro_suegro'); T.poner(1,'guerrera'); T.reglas([/^Sí$/]);
 await T.combate(0,1, async C=>{ await usarHabCombate('a'); }); return {guerreraMuere: !G.players[1].puesto};""")
caso('patron_inmune', """await T.nueva(); T.poner(0,'valle_gogh'); T.poner(1,'leg_patron'); G.players[0].puesto.mod=10;
 await T.combate(0,1); return {patronVivo: !!G.players[1].puesto, atk: !!G.players[0].puesto};""")
caso('hibrido_ghost', """await T.nueva(); const g=T.poner(0,'ghost_driver'); const luz=T.carta('ignacio'); const osc=T.carta('pide_piti');
 return {vsLuz: fzEf(0, luz), vsOscuridad: fzEf(0, osc), base: g.fuerza};""")
caso('beto_empate', """await T.nueva(); T.poner(0,'beto_ss3'); const d=T.poner(1,'leg_cid'); d._fijo=3; d.tipo='Agua';
 await T.combate(0,1); return {defensorMuere: !G.players[1].puesto, betoVivo: !!G.players[0].puesto};""")
caso('quebrant_x2', """await T.nueva(); T.poner(0,'quebrant'); T.poner(1,'leg_padre'); T.reglas([/La reconoce/]); let f=0;
 await T.combate(0,1, async C=>{ await usarHabCombate('a'); f=evaluarCombate(C).fa; }); return {fuerza:f};""")
caso('vidente_5', """await T.nueva(); T.poner(0,'vidente'); T.poner(1,'leg_padre'); T.reglas([/adivinado/]); let f=0;
 await T.combate(0,1, async C=>{ await usarHabCombate('a'); f=evaluarCombate(C).fa; }); return {fuerza:f};""")
caso('sabor_vida', """await T.nueva(); T.poner(0,'sabor_vida'); T.poner(1,'pide_piti'); T.mano(1,'valle_gogh'); const f0=G.players[1].ferlaner;
 await T.combate(0,1, async C=>{ await usarHabCombate('a'); }); return {piti_en_mano: G.players[1].hand.some(c=>c.id==='pide_piti'), defiende: G.players[1].puesto?G.players[1].puesto.id:null};""")
caso('malote_directo', """await T.nueva(); T.poner(0,'malote'); T.poner(1,'leg_padre'); T.reglas([/Gana J1/]); const f0=G.players[1].ferlaner;
 await T.combate(0,1, async C=>{ await usarHabCombate('a'); }); return {padreEnMano: G.players[1].hand.some(c=>c.id==='leg_padre'), fichaRobada: f0-G.players[1].ferlaner};""")
caso('chica_fuego', """await T.nueva(); T.poner(0,'chica_fuego'); T.poner(1,'leg_padre'); T.mano(0,'valle_gogh'); T.mano(0,'ignacio'); let f=0;
 await T.combate(0,1, async C=>{ await usarHabCombate('a'); f=evaluarCombate(C).fa; }); return {fuerza:f, mano:G.players[0].hand.length};""")
caso('fanso', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'fanso'); T.reglas([/^Sí$/]);
 await T.combate(0,1, async C=>{ await usarHabCombate('b'); }); return {fansoVivo: !!G.players[1].puesto};""")
caso('mesuten', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'mesuten'); T.reglas([/Gana J2/]);
 await T.combate(0,1, async C=>{ await usarHabCombate('b'); }); return {vivo: !!G.players[1].puesto};""")
caso('mig_mola', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'mig_mola'); T.reglas([/No ha podido/]); let f=0;
 await T.combate(0,1, async C=>{ await usarHabCombate('b'); f=evaluarCombate(C).fa; }); return {fuerzaAtacante:f};""")
caso('regidor', """await T.nueva(); T.poner(0,'regidor'); T.poner(1,'leg_padre'); T.reglas([/Pierde J2/]); let fb=0;
 await T.combate(0,1, async C=>{ const b0=evaluarCombate(C).fb; await usarHabCombate('a'); fb=b0-evaluarCombate(C).fb; }); return {restaDefensor:fb};""")
caso('ahijado_chiste', """await T.nueva(); T.poner(0,'valle_gogh'); T.poner(1,'ahijado'); T.reglas([/Se ha reído/]); let fb=0;
 await T.combate(0,1, async C=>{ await chisteAhijado('a'); fb=evaluarCombate(C).fb; }); return {ahijado:fb, muere: !G.players[1].puesto};""")
caso('policia_anula', """await T.nueva(); T.poner(0,'quebrant'); T.poner(1,'leg_padre'); T.mano(1,'i_policia'); T.reglas([/La reconoce/]); let f1=0,f2=0;
 await T.combate(0,1, async C=>{ await usarHabCombate('a'); f1=evaluarCombate(C).fa; const pol=G.players[1].hand.find(c=>c.effect==='cancel_hab'); await instEnCombate(1,pol.uid); f2=evaluarCombate(C).fa; }); return {conHab:f1, trasPolicia:f2};""")
caso('va_a_ser_que_no_ataque', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'valle_gogh'); T.mano(1,'i_vasqno'); T.reglas([/Va a ser que no/]);
 G.turn=0; await declararAtaque(1); await T.quieto(); return {defensorVivo: !!G.players[1].puesto, turnoPasa: G.turn!==0, cartaGastada: !G.players[1].hand.length};""")
caso('toreando', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'valle_gogh'); T.mano(1,'i_toreando'); T.reglas([/Toreando/]);
 G.turn=0; await declararAtaque(1); await T.quieto(); return {vivo: !!G.players[1].puesto};""")
caso('mutxamel_empate', """await T.nueva(); T.poner(0,'valle_gogh'); const d=T.poner(1,'leg_cid'); d._fijo=2; d.tipo='Agua'; G.players[0].puesto.tipo='Planta';
 G.players[0].objetos=[T.carta('obj_mutxa')]; await T.combate(0,1); return {defMuere: !G.players[1].puesto};""")
# turno
caso('osmane', """await T.nueva(); T.poner(0,'osmane'); G.turn=0; await usarHabTurno(); return {fijo: G.players[0].puesto? G.players[0].puesto._fijo : 'muerto', usada: G.players[0].puesto?G.players[0].puesto.habUsada:true};""")
caso('guti_hulk', """await T.nueva(); T.poner(0,'guti_hulk'); T.poner(1,'nair'); T.poner(2,'leg_cid'); G.turn=0; await usarHabTurno();
 return {nairMuere: !G.players[1].puesto, cidVivo: !!G.players[2].puesto};""")
caso('dupla_escudo', """await T.nueva(); T.poner(0,'dupla'); T.poner(1,'leg_cid'); G.turn=0; await usarHabTurno(); G.turn=1; await declararAtaque(0); await T.quieto();
 return {protegido: !!G.players[0].puesto, combate: !!G.combate};""")
caso('ferfeccion', """await T.nueva(); T.poner(0,'ferfeccion'); T.poner(1,'leg_cid'); G.turn=0; await usarHabTurno(); const a=fzEf(1); G.turn=0; await declararAtaque(1); G.combate&&closePoster(); const b=fzEf(1); G.combate=null; G.combatePendiente=null; G._flujo=false; return {cidDurante:a, cidTrasAtacar:b};""")
caso('sddt_turno_extra', """await T.nueva(); T.poner(0,'leg_sddt'); G.turn=0; await usarHabTurno(); nextTurn(); const t1=G.turn; nextTurn(); return {extra:t1===0, luego:G.turn};""")
caso('pluton', """await T.nueva(); T.poner(0,'leg_pluton'); G.cementerio.push(T.carta('nair')); const m0=G.players[0].hand.length; G.turn=0; await usarHabTurno(); return {recupera: G.players[0].hand.length-m0};""")
caso('cid', """await T.nueva(); T.poner(0,'leg_cid'); const pp=PERSONAJES_CARTAS[3]; G.players[1].banca.lugar={...pp,uid:uid(),tipo_carta:'lugar',personaje:pp.name,red:true}; const l=G.players[1].banca.lugar; G.turn=0; await usarHabTurno(); await T.quieto(); return {conquistado: !!(G.players[0].banca.lugar&&G.players[0].banca.lugar.uid===l.uid), rivalSin: !G.players[1].banca.lugar};""")
caso('mario_atom', """await T.nueva(); T.poner(0,'leg_mario_at'); T.poner(1,'nair'); const m=G.players[0].hand.length; G.turn=0; await declararAtaque(1); const robo=G.players[0].hand.length-m; if(G.combate){closePoster(); await confirmarCombate();} await T.quieto(); return {robo};""")
caso('zurdo', """await T.nueva(); T.poner(0,'leg_zurdo'); G.turn=0; await usarHabTurno(); return {mod:G.players[0].puesto.mod, escudo:(G._escudos||[]).length};""")
caso('payo', """await T.nueva(); T.poner(0,'leg_payo'); [1,2,3].forEach(i=>T.mano(i,'nair')); G.turn=0; const f0=fzEf(0); await usarHabTurno(); return {robadas:G.players[0].hand.length, f0, f:fzEf(0)};""")
caso('supernenas', """await T.nueva(); T.poner(0,'leg_supernenas'); G.turn=0; await usarHabTurno(); return {X:G.players[0].puesto._fijo};""")
caso('dona_najera_entrada', """await T.nueva(); T.poner(1,'pide_piti'); T.poner(2,'valle_gogh'); T.mano(0,'dona_najera'); G.turn=0; G.selected=G.players[0].hand[0].uid; await playCardBanca(); await T.quieto();
 return {oscuraMuere: !G.players[1].puesto, fuegoVive: !!G.players[2].puesto, najeraUsada: G.players[0].puesto.habUsada};""")
caso('barvel', """await T.nueva(); T.poner(0,'barvel'); T.reglas([/Una cerveza/]); G.turn=0; await usarHabTurno(); return {mod:G.players[0].puesto.mod};""")
# muerte
caso('betotub', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'betotub'); const m0=G.players[1].hand.length; await T.combate(0,1); return {roba:G.players[1].hand.length-m0};""")
caso('majquitos', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'maiqui'); T.personaje(1,'Fer'); await T.combate(0,1); const v1=!!G.players[1].puesto; G.round++; await T.combate(0,1); return {sobrevivePrimera:v1, muereSegunda: !G.players[1].puesto};""")
caso('hombre_bursatil', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'hombre_burs'); G.players[0].objetos=[T.carta('obj_yunque')]; await T.combate(0,1); return {seQuedaObjeto: G.players[1].hand.some(c=>c.id==='obj_yunque')};""")
caso('desokup', """await T.nueva(); T.poner(0,'desokup'); T.poner(1,'nair'); await T.combate(0,1); return {lugarFuera: !G.players[1].banca.lugar};""")
# pasivas
caso('pasivas', """await T.nueva(); const r={};
 T.poner(0,'lela'); T.personaje(0,'Lele'); r.lela=fzEf(0);
 T.poner(0,'plaza_mayor'); T.personaje(0,'Plaza'); r.plazaX2=fzEf(0); T.poner(1,'plaza_menor'); r.plazaX3=fzEf(0); G.players[1].puesto=null;
 T.poner(0,'javihg'); G.phase=2; r.javF2=fzEf(0); G.phase=3; r.javF3=fzEf(0);
 T.poner(0,'pacense'); T.poner(1,'locomotora'); T.poner(2,'vidente'); r.pacense=fzEf(0);
 T.poner(0,'leg_padre'); G.players[0].ferlaner=4; r.padre=fzEf(0);
 T.poner(0,'columbus'); G.players[0].tratos=3; r.columbus=fzEf(0);
 T.poner(0,'leg_perlita'); T.personaje(0,'Alex'); r.perlitaVsLeg=fzEf(0, T.carta('leg_cid')); return r;""")
caso('viryenia_trato', """await T.nueva(); T.poner(0,'viryenia'); G.turn=0; G.tratoTarget=1; await closeTrato(true); return {cuenta:G.players[0].puesto._cuentaTratos, f:fzEf(0), tratos:G.players[0].tratos};""")
caso('neo_descartes', """await T.nueva(); T.poner(0,'leg_neo'); G.turn=0; for(let i=0;i<8;i++) T.mano(0,'nair'); G.discardMode=true; doDiscard(G.players[0].hand[0].uid); doDiscard(G.players[0].hand[0].uid); return {cuenta:G.players[0].puesto._cuentaDescartes, f:fzEf(0)};""")
caso('santos', """await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'leg_santos'); T.reglas([new RegExp(G.players[1].banca.personaje.name)]); await T.combate(0,1); return {santoVivo: !!G.players[1].puesto};""")

caso('dofla_desvia', """let hecho=[]; for(let s=0;s<14;s++){ await T.nueva(); reseedGame(1000+s); T.poner(0,'leg_cid'); T.poner(1,'leg_dofla'); T.poner(2,'nair'); T.reglas([/J3/]); G.turn=0; await declararAtaque(1); await T.hasta(()=>G.combate||!G._flujo); hecho.push(G.combate?G.combate.def:'-'); if(G.combate){ closePoster(); G.combate=null; G._flujo=false; } } return {defensores:hecho.join(',')};""")

if __name__ == '__main__':
    sel = sys.argv[1:] or list(CASOS)
    out = {}
    with sync_playwright() as p:
        b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=60&seed=777', 900, 600)
        page.wait_for_function("!document.getElementById('loader')", timeout=240000)
        page.add_script_tag(content=LIB)
        page.evaluate("()=>{ renderer.render=function(){}; localStorage.clear(); }")
        for k in sel:
            n0 = len(logs)
            try:
                r = page.evaluate("async()=>{ try { return await (async()=>{" + CASOS[k] + "})(); } catch(e){ return {EXC:String(e), log:T.log()}; } }")
            except Exception as e:
                r = {'PYEXC': str(e)[:200]}
            errs = [l[:220] for l in logs[n0:] if 'PAGEERROR' in l or '[error]' in l]
            out[k] = r if not errs else {'r': r, 'ERR': errs[:3]}
            print(k, json.dumps(out[k], ensure_ascii=False)[:400], flush=True)
        b.close()
