import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
from t7r_habs import LIB
CASOS = {}
def caso(n, js): CASOS[n] = js
H = "const h=(pid,id)=>{ const c=T.mano(pid,id); G.turn=pid; G.robado=true; G.hechizoCount=0; return jugarHechizo(c.uid); }; const I=(pid,id)=>{ const c=T.mano(pid,id); return jugarInstantanea(pid,c.uid); };"
caso('bomba_humo', H+"await T.nueva(); T.poner(1,'leg_cid'); await h(0,'h_bomba'); return {cidEnMano: G.players[1].hand.some(c=>c.id==='leg_cid'), puesto: !!G.players[1].puesto, enCem: G.cementerio.some(c=>c.id==='h_bomba')};")
caso('vendemotos', H+"await T.nueva(); T.poner(0,'leg_cid'); await h(0,'h_vendemotos'); return {f:fzEf(0)};")
caso('espero', H+"await T.nueva(); ['nair','ignacio','harry'].forEach(i=>T.mano(1,i)); await h(0,'h_espero'); return {mia:G.players[0].hand.length, suya:G.players[1].hand.length};")
caso('penultima_cementerio', H+"await T.nueva(); const c0=G.cementerio.length; await h(0,'h_penultima'); return {mano:G.players[0].hand.length, cemDelta:G.cementerio.length-c0, total:zoneAudit().dup.length};")
caso('juicio_final', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'nair'); await h(0,'h_juicio'); return {puestos:G.players.filter(p=>p.puesto).length, bancas:G.players.filter(p=>Object.values(p.banca).some(Boolean)).length, dups:zoneAudit().dup.length};")
caso('fantasmikos', H+"await T.nueva(); G.players[1].tratos=2; await h(0,'h_fantasmikos'); return {tratos0:G.players[0].tratos, tratos1:G.players[1].tratos, per1:!!G.players[1].banca.personaje, per0:!!G.players[0].banca.personaje};")
caso('charry', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); await h(0,'h_charry'); const bloq=puedeAtacar(1); T.reglas([/^No$/]); G.turn=0; const f0=G.players[1].ferlaner; await declararAtaque(1); await T.quieto(); const robada=f0-G.players[1].ferlaner; G.turn=1; const f1=G.players[1].ferlaner, fc=G.players[0].ferlaner; await librarseCharry(); return {bloq, robada, libre: G.players[1].puesto._charry===undefined, pagado: f1-G.players[1].ferlaner, cobrado: G.players[0].ferlaner-fc};")
caso('recaida', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); await h(0,'h_recaida'); await T.combate(0,1); return {cidMuere: !G.players[1].puesto};")
caso('llamas', H+"await T.nueva(); await h(0,'h_llamas'); G.turn=0; nextTurn(); const m0=G.players[1].hand.length; doRobar(); return {turno:G.turn, robo:G.players[1].hand.length-m0, robado:G.robado};")
caso('opio', H+"await T.nueva(); T.poner(1,'leg_zurdo'); await h(0,'h_opio'); return {usable: habUsable(G.players[1].puesto)};")
caso('liada', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); await h(0,'h_liada'); G.turn=1; await declararAtaque(0); await T.quieto(); return {nairViva: !!G.players[0].puesto};")
caso('teletrans', H+"await T.nueva(); await h(0,'h_teletrans'); return {orden:G.orden, ang:slots.map(s=>+s.angle.toFixed(2))};")
caso('catapulta', H+"await T.nueva(); await h(0,'h_catapulta'); G.turn=0; nextTurn(); return {sentido:G.sentido, sig:G.turn};")
caso('salamanca', H+"await T.nueva(); for(let i=0;i<5;i++) T.mano(0,'nair'); await h(0,'h_fiestas_sala'); return {mano:G.players[0].hand.length, limite:handLimit(0), descarte:G.discardMode};")
caso('lunes_aguas', H+"await T.nueva(); await h(0,'h_lunes_aguas'); const per=PERSONAJES_CARTAS[5]; const c={...per,uid:uid(),tipo_carta:'personaje',personaje:per.name,red:true}; G.players[0].hand.push(c); G.turn=0; G.prepCerrada=false; G.selected=c.uid; await playCardBanca(); await T.quieto(); return {p1:!!G.players[0].banca.personaje, p2:G.players[0].banca.personaje2&&G.players[0].banca.personaje2.name};")
caso('informe', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); await h(0,'h_informe'); T.reglas([/^Sí$/]); await T.combate(0,1); return {cidMuere: !G.players[1].puesto, nairViva: !!G.players[0].puesto};")
caso('pacto', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); await h(0,'h_pacto'); G.turn=1; await declararAtaque(0); await T.quieto(); return {nairViva: !!G.players[0].puesto, pactos:G._pactos};")
caso('necroporra', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'nair'); await h(0,'h_necroporra'); const f=G.players[0].ferlaner; await T.combate(0,1); return {gana:G.players[0].ferlaner-f};")
caso('iman', H+"await T.nueva(); await h(0,'h_iman'); T.reglas([/Ha fallado/]); G.turn=0; nextTurn(); await T.sleep(600); await T.quieto(); return {vacaciones: G.players[1]._vacaciones, turno:G.turn};")
caso('irresponsabilidad', H+"await T.nueva(); T.poner(0,'osmane'); await h(0,'h_irrespons'); return {inf:G.players[0].puesto._hab_infinita, usable:habUsable(G.players[0].puesto)};")
caso('prestidigitador', H+"await T.nueva(); const top=G.deck.slice(-5).map(c=>c.uid); await h(0,'h_prestidig'); return {mismas:G.deck.slice(-5).map(c=>c.uid).sort().join()===top.slice().sort().join()};")
caso('limosna_68', H+"await T.nueva(); T.mano(1,'nair'); T.mano(1,'ignacio'); T.mano(0,'harry'); await h(0,'h_limosna4'); return {mia:G.players[0].hand.length, suya:G.players[1].hand.length};")
caso('a_sus_ordenes', H+"await T.nueva(); T.mano(1,'nair'); await h(0,'h_humor_negro'); return {mia:G.players[0].hand.length};")
caso('cambio_aires', H+"await T.nueva(); G.players.forEach((p,i)=>p.banca.lugar={id:'lu'+i,name:'L'+i,tipo_carta:'lugar',uid:uid(),red:true}); await h(0,'h_cambio_aires'); return {mio:!!G.players[0].banca.lugar, rivales:G.players.slice(1).filter(p=>p.banca.lugar).length};")
# instantáneas
caso('covid', H+"await T.nueva(); T.mano(1,'nair'); T.mano(0,'ignacio'); await I(0,'i_covid'); return {m0:G.players[0].hand.length, m1:G.players[1].hand.length};")
caso('convenio', H+"await T.nueva(); T.mano(1,'nair'); T.mano(0,'ignacio'); await I(0,'i_convenio'); return {mia:G.players[0].hand.map(c=>c.id), suya:G.players[1].hand.map(c=>c.id)};")
caso('pokeball_reintento', H+"let r=null; for(let s=0;s<10&&!r;s++){ await T.nueva(); reseedGame(500+s); T.poner(0,'ruben_pesca'); T.poner(1,'leg_cid'); T.poner(1,'locomotora'); await I(0,'i_pokeball'); if(G.players[0].hand.some(c=>c.id==='locomotora')) r={capturada:true,semilla:500+s, log:G.logs.slice(0,4).map(l=>l.msg)}; } return r;")
caso('tinin', H+"await T.nueva(); T.poner(1,'leg_cid'); await I(0,'i_tinín'); return {exilio:(G.exilio||[]).map(c=>c.name), dups:zoneAudit().dup.length};")
caso('escudo_rebote', H+"await T.nueva(); T.mano(1,'i_escudo'); T.mano(0,'nair'); T.mano(0,'ignacio'); T.reglas([/Escudo para siempre/]); await h(0,'h_espero'); return {mia:G.players[0].hand.length, suya:G.players[1].hand.length};")
caso('intercambio_total', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); await I(0,'i_intercambio'); return {p0:G.players[0].puesto&&G.players[0].puesto.id, p1:G.players[1].puesto&&G.players[1].puesto.id, orden:G.orden};")
caso('tuna', H+"await T.nueva(); await I(0,'i_tuna'); return {skips:G._skip_turns};")
caso('alcoholemia', H+"await T.nueva(); await I(0,'i_control_alco'); return {mano0:G.players[0].hand.map(c=>c.tipo_carta)};")
caso('traicion_trato', H+"await T.nueva(); T.mano(0,'i_ataque'); T.reglas([/^Sí$/]); G.turn=0; G.tratoTarget=1; await closeTrato(true); return {t0:G.players[0].tratos, t1:G.players[1].tratos};")
caso('lunes_imprenta', H+"await T.nueva(); T.reglas([/Gana J1/, /Me planto/]); await I(0,'i_lunes_imp'); return {f0:G.players[0].ferlaner, f1:G.players[1].ferlaner};")
caso('movida', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'nair'); T.poner(2,'ignacio'); T.mano(1,'i_movida'); T.reglas([/J3/]); G.turn=0; await declararAtaque(1); const def=G.combate&&G.combate.def; if(G.combate){closePoster(); await confirmarCombate(); await T.quieto();} return {defensor:def, nairViva:!!G.players[1].puesto, ignacioMuere:!G.players[2].puesto};")
# objetos
caso('obj_puma_tinta_prensa', H+"await T.nueva(); T.poner(1,'leg_cid'); const r={base:fzEf(1)}; G.turn=0; G.prepCerrada=false; G.objEquipThisTurn=false; T.reglas([/J2/,/^Sí$/]); let o=T.mano(0,'obj_quien_puma'); G.selected=o.uid; await playCardBanca(); await T.quieto(); r.puma=fzEf(1); G.objEquipThisTurn=false; T.reglas([/J2/,/^6$/]); o=T.mano(0,'obj_tinta'); G.selected=o.uid; await playCardBanca(); await T.quieto(); r.tinta=fzEf(1); G.objEquipThisTurn=false; T.reglas([/J2/]); o=T.mano(0,'obj_prensa'); G.selected=o.uid; await playCardBanca(); await T.quieto(); r.prensa=fzEf(1); return r;")
caso('obj_cambio_elemento', H+"await T.nueva(); T.poner(1,'leg_cid'); G.turn=0; G.prepCerrada=false; G.objEquipThisTurn=false; T.reglas([/J2/]); const o=T.mano(0,'obj_cambio_osc'); G.selected=o.uid; await playCardBanca(); await T.quieto(); return {tipos:tiposDe(G.players[1].puesto)};")
caso('obj_doflamingo_agua', H+"await T.nueva(); G.turn=0; G.prepCerrada=false; G.objEquipThisTurn=false; T.reglas([/J2/]); let o=T.mano(0,'obj_doflamingo'); G.selected=o.uid; await playCardBanca(); await T.quieto(); const maldito=(G.players[1].malditos||[]).length; const sp=T.mano(1,'h_premios'); G.turn=1; G.robado=true; G.hechizoCount=0; await jugarHechizo(sp.uid); const ferl=G.players[1].ferlaner; G.turn=0; G.objEquipThisTurn=false; o=T.mano(0,'obj_agua_charra'); G.selected=o.uid; await playCardBanca(); await T.quieto(); return {maldito, hechizoBloqueado: G.players[1].hand.some(c=>c.uid===sp.uid), libre:!(G.players[1].malditos||[]).length};")
caso('obj_patata', H+"await T.nueva(); T.poner(1,'leg_cid'); G.turn=0; G.prepCerrada=false; G.objEquipThisTurn=false; T.reglas([/J2/,/^Sí$/]); const o=T.mano(0,'obj_patata'); G.selected=o.uid; await playCardBanca(); await T.quieto(); const tiene=G.patata&&G.patata.pid; G.patata.rest=0; await explotaPatata23(); return {tiene, cidMuere:!G.players[1].puesto, patata:G.patata, dups:zoneAudit().dup.length};")
caso('obj_digineta_trueque', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); G.players[1].objetos=[T.carta('obj_yunque')]; const f0=fzEf(1); G.turn=0; G.prepCerrada=false; G.objEquipThisTurn=false; let o=T.mano(0,'obj_digineta'); G.selected=o.uid; await playCardBanca(); await T.quieto(); const f1=fzEf(1); G.players[0].objetos=[T.carta('obj_mafia')]; G.objEquipThisTurn=false; T.reglas([/J2/]); o=T.mano(0,'obj_trueque'); G.selected=o.uid; await playCardBanca(); await T.quieto(); return {f0,f1, objs0:G.players[0].objetos.map(x=>x.id), objs1:G.players[1].objetos.map(x=>x.id)};")
caso('obj_leche', H+"await T.nueva(); T.poner(1,'leg_cid'); G.turn=0; G.prepCerrada=false; G.objEquipThisTurn=false; T.reglas([/J2/]); const o=T.mano(0,'obj_leche_mipalo'); G.selected=o.uid; await playCardBanca(); await T.quieto(); return {noAtaca:puedeAtacar(1)};")
if __name__ == '__main__':
    sel = sys.argv[1:] or list(CASOS)
    with sync_playwright() as p:
        b, page, logs = open_page(p, 'club_de_campo_v66_ligero.html?tweenspeed=60&seed=777', 900, 600)
        page.wait_for_function("!document.getElementById('loader')", timeout=240000)
        page.add_script_tag(content=LIB)
        page.evaluate("()=>{ renderer.render=function(){}; localStorage.clear(); }")
        for k in sel:
            n0 = len(logs)
            try: r = page.evaluate("async()=>{ try { return await (async()=>{" + CASOS[k] + "})(); } catch(e){ return {EXC:String(e), log:T.log()}; } }")
            except Exception as e: r = {'PYEXC': str(e)[:200]}
            errs = [l[:220] for l in logs[n0:] if 'PAGEERROR' in l or '[error]' in l]
            print(k, json.dumps(r if not errs else {'r': r, 'ERR': errs[:3]}, ensure_ascii=False)[:420], flush=True)
        b.close()
