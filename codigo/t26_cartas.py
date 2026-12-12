"""v23 · Cada carta que cambia de regla, con el minijuego forzado (window.__forzar23) para comprobar el cableado.
Cada caso devuelve ok=true si se cumple lo esperado.  Uso: python3 t23_cartas.py [caso ...]"""
import json, sys
from playwright.sync_api import sync_playwright
from harness import open_page
from t7r_habs import LIB
CASOS = {}
def caso(n, js): CASOS[n] = js
H = "const h=(pid,id)=>{ const c=T.mano(pid,id); G.turn=pid; G.robado=true; G.hechizoCount=0; return jugarHechizo(c.uid); }; const I=(pid,id)=>{ const c=T.mano(pid,id); return jugarInstantanea(pid,c.uid); }; const F=o=>{ window.__forzar23=o; }; const ef=(C,n)=>C.efectos.filter(e=>e.nombre===n);"
# ─── criaturas con minijuego ───
caso('mirada', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'mirada'); F({duelo:'b'}); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'La mirada letal'); }); F(null); return {ok: e.length===1 && e[0].kind==='ganador' && e[0].v==='b', nairViva: !!G.players[0].puesto};")
caso('mesuten', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'mesuten'); F({duelo:'b'}); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'El Mesuten'); }); F(null); return {ok: e.length===1 && e[0].kind==='anula', mesutenVivo: !!G.players[1].puesto};")
caso('mesuten_pierde', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'mesuten'); F({duelo:'a'}); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'El Mesuten'); }); F(null); return {ok: e.length===0};")
caso('motumbo', H+"await T.nueva(); T.poner(0,'motumbo'); T.poner(1,'nair'); F({duelo:'a'}); let e; await T.combate(0,1, async C=>{ await usarHabCombate('a'); e=ef(C,'Motumbo'); }); F(null); return {ok: e.length===1 && e[0].kind==='mult' && e[0].v===2};")
caso('mig_mola', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'mig_mola'); F({duelo:'b'}); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'Miguel Mola Mucho'); }); F(null); return {ok: e.length===1 && e[0].side==='a' && e[0].v===-1};")
caso('mig_mola_gana_atk', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'mig_mola'); F({duelo:'a'}); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'Miguel Mola Mucho'); }); F(null); return {ok: e.length===0};")
caso('vidente', H+"await T.nueva(); T.poner(0,'vidente'); T.poner(1,'leg_padre'); F({vidente:true}); let f=0; await T.combate(0,1, async C=>{ await usarHabCombate('a'); f=evaluarCombate(C).fa; }); F(null); return {ok: f===5, f};")
caso('malote', H+"await T.nueva(); T.poner(0,'malote'); T.poner(1,'leg_padre'); F({insultos:[6,2]}); await T.combate(0,1, async C=>{ await usarHabCombate('a'); }); F(null); return {ok: G.players[1].hand.some(c=>c.id==='leg_padre')};")
caso('malote_pierde', H+"await T.nueva(); T.poner(0,'malote'); T.poner(1,'leg_padre'); F({insultos:[3,3]}); await T.combate(0,1, async C=>{ await usarHabCombate('a'); }); F(null); return {ok: !G.players[1].hand.some(c=>c.id==='leg_padre')};")
caso('quebrant', H+"await T.nueva(); T.poner(0,'quebrant'); T.poner(1,'nair'); F({cancion:'a'}); let e; await T.combate(0,1, async C=>{ await usarHabCombate('a'); e=ef(C,'El Quebrantatímpanos'); }); F(null); return {ok: e.length===1 && e[0].v===2};")
caso('mesuten_lunes', H+"await T.nueva(); T.personaje(0,'Plaza'); T.personaje(1,'Nacho'); G.players[0].ferlaner=3; G.players[1].ferlaner=3; F({duelo:'b'}); T.reglas([/Pulso/,/Me planto/]); await I(0,'i_lunes_imp'); await T.quieto(); F(null); return {ok: G.players[1].ferlaner===4 && G.players[0].ferlaner===2, f:[G.players[0].ferlaner,G.players[1].ferlaner], log:T.log().slice(-4)};")
# ─── votos, datos y monedas ───
caso('harry_si', H+"await T.nueva(); T.poner(0,'harry'); T.poner(1,'nair'); T.reglas([/^Sí$/]); let e; await T.combate(0,1, async C=>{ await usarHabCombate('a'); e=ef(C,'Harry Pottix'); }); return {ok: e.length===1 && e[0].v===2, log:T.log().slice(-4)};")
caso('harry_no', H+"await T.nueva(); T.poner(0,'harry'); T.poner(1,'nair'); T.reglas([/^No$/]); let e; await T.combate(0,1, async C=>{ await usarHabCombate('a'); e=ef(C,'Harry Pottix'); }); return {ok: e.length===0};")
caso('locomotora_no', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'locomotora'); T.reglas([/^No$/]); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'La locomotora de España'); }); return {ok: e.length===1 && e[0].kind==='anula', vivo: !!G.players[1].puesto};")
caso('locomotora_si', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'locomotora'); T.reglas([/^Sí$/]); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'La locomotora de España'); }); return {ok: e.length===0};")
caso('ignacio', H+"await T.nueva(); T.poner(0,'ignacio'); T.poner(1,'nair'); let e0, e1, usada0; await T.combate(0,1, async C=>{ await usarHabCombate('a'); e0=ef(C,'Ignacio VI de Extremadura'); usada0=G.players[0].puesto.habUsada; M10.decir(2,'¡Qué crack eres!',{para:0}); await usarHabCombate('a'); e1=ef(C,'Ignacio VI de Extremadura'); }); return {ok: e0.length===0 && !usada0 && e1.length===1 && e1[0].v===2, halagos:G.players[0]._halagos};")
caso('fanso', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'fanso'); T.personaje(0,'Nacho'); T.personaje(1,'Plaza'); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'Mr. Fanso Green'); }); return {ok: e.length===1 && e[0].kind==='noPierde'};")
caso('fanso_joven', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'fanso'); T.personaje(0,'Plaza'); T.personaje(1,'Nacho'); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'Mr. Fanso Green'); }); return {ok: e.length===0};")
caso('imperio', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'leg_imperio'); T.personaje(0,'Mario'); T.personaje(1,'Beto'); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,\"Imperio Bompiani D'Ancora\"); }); return {ok: e.length===1 && e[0].kind==='anula'};")
caso('imperio_menos', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'leg_imperio'); T.personaje(0,'Beto'); T.personaje(1,'Mario'); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,\"Imperio Bompiani D'Ancora\"); }); return {ok: e.length===0};")
caso('gatos_sin', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'loca_gatos'); T.personaje(1,'Sergy'); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'La loca de los gatos'); }); return {ok: e.length===0};")
caso('gatos_mesa', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'loca_gatos'); T.personaje(1,'Elvira'); T.reglas([/No los sabe/]); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'La loca de los gatos'); }); return {ok: e.length===1 && e[0].kind==='noPierde'};")
caso('gatos_nombres', H+"await T.nueva(); const q=n=>{ T.personaje(1,n); return mascotasDe23(1); }; const L=q('Laura'), M=q('Mario'), N=q('Naiara'), Li=q('Lidia'), J=q('Jose Angel'), V=q('Virginia'), E=q('Elvira'), S=q('Sergy'); const t=[sabeMascotas23('pluton, cookie, wilson y dary',L), !sabeMascotas23('Plutón y Cookie',L), sabeMascotas23('jack toby',M), !sabeMascotas23('Toby',M), sabeMascotas23('Maya, Toby y Peligro',N), !sabeMascotas23('maya y toby',N), sabeMascotas23('nike y tuno',Li), Li[0]==='Niké', sabeMascotas23('Bibi',J), sabeMascotas23('rulo',V), !sabeMascotas23('Luna',V), E.length===0, S===null, listaY23(L)==='Plutón, Cookie, Wilson y Daryl']; return {ok: t.every(Boolean), t};")
caso('gatos_laura', H+"await T.nueva(); T.poner(0,'leg_cid'); T.poner(1,'loca_gatos'); T.personaje(1,'Laura'); let e; await T.combate(0,1, async C=>{ await usarHabCombate('b'); e=ef(C,'La loca de los gatos'); }); return {ok: e.length<=1 && (e.length===0 || e[0].kind==='noPierde'), n:e.length};")
caso('barvel', H+"await T.nueva(); reseedGame(4); T.poner(0,'barvel'); G.turn=0; await usarHabTurno(); const m=G.players[0].puesto.mod; return {ok: m>=0 && m<=3 && G.players[0].puesto.habUsada, mod:m, log:G.logs.slice(0,2).map(l=>l.msg)};")
caso('florentino', H+"await T.nueva(); T.poner(0,'florentino'); T.poner(1,'leg_cid'); G.players[0].tratos=3; G.players[1].tratos=0; T.reglas([/^2$/]); let e; await T.combate(0,1, async C=>{ e=ef(C,'Florentino Paniagua'); }); return {ok: e.length===1 && e[0].v===2 && G.players[0].tratos===1 && G.players[1].tratos===2, t:[G.players[0].tratos,G.players[1].tratos]};")
caso('viryenia', H+"await T.nueva(); T.poner(0,'viryenia'); G.players[0]._tratosHechos=4; return {ok: fzEf(0) === T.tpl('viryenia').fuerza + 4, f:fzEf(0)};")
caso('incomb', H+"await T.nueva(); T.poner(0,'leg_incomb'); const b=fzEf(0); FECHA23.mes=7; FECHA23.cuando=Date.now(); const jul=fzEf(0); FECHA23.mes=1; const ene=fzEf(0); FECHA23.mes=null; FECHA23.cuando=Date.now(); const sin=fzEf(0); return {ok: jul===b+2 && ene===b-2 && sin===b && !HABS.incomb.disponible(), b, jul, ene};")
caso('tinta', H+"await T.nueva(); T.poner(1,'leg_cid'); T.personaje(1,'Laura'); G.turn=0; G.prepCerrada=false; G.objEquipThisTurn=false; T.reglas([/J2/]); const f0=fzEf(1); const o=T.mano(0,'obj_tinta'); G.selected=o.uid; await playCardBanca(); await T.quieto(); const con=fzEf(1); T.personaje(1,'Sergy'); const sin=fzEf(1); return {ok: con===f0-2 && sin===f0, f0, con, sin};")
# ─── hechizos e instantáneas ───
caso('malas', H+"await T.nueva(); G.players[1].tratos=5; reseedGame(8); await h(0,'h_malas'); await T.quieto(); const t=G.players[1].tratos; return {ok: t===5 || t===2, t, log:G.logs.slice(0,2).map(l=>l.msg)};")
caso('jugl', H+"await T.nueva(); T.poner(0,'leg_cid'); const f0=fzEf(0); reseedGame(3); await h(0,'h_jugl'); await T.quieto(); const f=fzEf(0); return {ok: [0,1,2,3].some(n=>f===f0*Math.max(1,n)), f0, f, log:G.logs.slice(0,2).map(l=>l.msg)};")
caso('limosna_decide_rival', H+"await T.nueva(); T.mano(1,'nair'); T.mano(1,'leg_cid'); let duenos=[]; const o=ui.cartas; ui.cartas=function(x){ duenos.push(duenoUI()); return o.call(ui,x); }; await h(0,'h_limosna1'); await T.quieto(); ui.cartas=o; return {ok: duenos.includes(1), duenos, mano0:G.players[0].hand.length};")
caso('obra_arte', H+"await T.nueva(); const m=G.players.map(p=>p.hand.length); reseedGame(2); await I(0,'i_obra_arte'); await T.quieto(); const d=G.players.map((p,i)=>p.hand.length-m[i]); return {ok: d.filter(x=>x===3).length===1, d};")
caso('bimbas', H+"await T.nueva(); T.personaje(0,'Sergy'); T.personaje(1,'Laura'); T.personaje(2,'Elvira'); T.personaje(3,'Mario'); T.mano(1,'nair'); T.mano(2,'nair'); const m0=G.players[0].hand.length; await h(0,'h_bimbas'); await T.quieto(); return {ok: G.players[0].hand.length-m0===1, d:G.players[0].hand.length-m0};")
caso('bimbas_ninguna', H+"await T.nueva(); ['Sergy','Mario','Kike','Nacho'].forEach((n,i)=>T.personaje(i,n)); T.mano(1,'nair'); await h(0,'h_bimbas'); await T.quieto(); return {ok: G.players[0].hand.some(c=>c.id==='h_bimbas')};")
caso('informe', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); T.personaje(0,'Alex'); T.personaje(1,'Laura'); await h(0,'h_informe'); await T.combate(0,1); return {ok: !!G.players[0].puesto && !G.players[1].puesto};")
caso('informe_menos', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); T.personaje(0,'Laura'); T.personaje(1,'Alex'); await h(0,'h_informe'); await T.combate(0,1); return {ok: !G.players[0].puesto};")
caso('alcoholemia', H+"await T.nueva(); T.personaje(1,'Zurdo'); T.personaje(2,'Kike'); F({equilibrio:[9.5,4.2]}); T.reglas([/J2/,/J3/]); await I(0,'i_control_alco'); await T.quieto(); F(null); return {ok: !G.players[2].banca.personaje && !!G.players[1].banca.personaje && G.players[0].hand.some(c=>c.tipo_carta==='personaje'), log:G.logs.slice(0,2).map(l=>l.msg)};")
caso('aqui_bar', H+"await T.nueva(); G.escenario='bar'; await h(0,'h_aqui'); await T.quieto(); return {ok: G.players[0].hand.some(c=>c.id==='h_aqui')};")
caso('aqui_plaza', H+"await T.nueva(); G.escenario='plaza'; await h(0,'h_aqui'); await T.quieto(); return {ok: G.players[0].hand.filter(c=>c.red).length===2};")
caso('inspeccion', H+"await T.nueva(); G.phase=2; ['nair','leg_cid','ignacio'].forEach(i=>T.mano(1,i)); for(let k=0;k<3;k++){ T.poner(1,'leg_cid'); T.poner(2,'nair'); await T.combate(1,2); } const r=G._racha&&G._racha[1]; const m1=G.players[1].hand.length; T.reglas([/J2/]); await I(0,'i_inspeccion'); await T.quieto(); return {ok: !!r && r.n>=3 && G.players[1].hand.length===m1-1, r, d:m1-G.players[1].hand.length};")
caso('inspeccion_nadie', H+"await T.nueva(); await I(0,'i_inspeccion'); await T.quieto(); return {ok: G.players[0].hand.some(c=>c.id==='i_inspeccion')};")
caso('caseteo', H+"await T.nueva(); T.reglas([/J3/,/J2/]); await h(0,'h_caseteo'); await T.quieto(); return {ok: !!G._sancion && [1,2,3].includes(G._sancion.pid), s:G._sancion, log:G.logs.slice(0,4).map(l=>l.msg)};")
caso('humor_negro', H+"await T.nueva(); T.personaje(1,'Zurdo'); G.players[1].banca.elemento={...PERSONAJES_CARTAS[0], uid:uid(), tipo_carta:'elemento', name:'Mesa pa pinchar', red:true}; M10.decir(0,'😏'); M10.decir(1,'😂'); await I(0,'i_humor_neg'); await T.quieto(); return {ok: !G.players[1].banca.elemento && G.players[0].hand.some(c=>c.name==='Mesa pa pinchar')};")
caso('humor_negro_nadie', H+"await T.nueva(); G.players[1].banca.elemento={uid:uid(), tipo_carta:'elemento', name:'X', red:true}; await I(0,'i_humor_neg'); await T.quieto(); return {ok: G.players[0].hand.some(c=>c.id==='i_humor_neg') && !!G.players[1].banca.elemento};")
caso('malhablado', H+"await T.nueva(); T.mano(2,'nair'); M10.decir(2,'¡Joder!'); const m=G.players[0].hand.length; await I(0,'i_malha'); await T.quieto(); return {ok: G.players[2].hand.length===0, m0:m, m1:G.players[0].hand.length};")
caso('malhablado_nadie', H+"await T.nueva(); T.mano(2,'nair'); await I(0,'i_malha'); await T.quieto(); return {ok: G.players[0].hand.some(c=>c.id==='i_malha')};")
caso('ahijado_risa', H+"await T.nueva(); T.poner(1,'ahijado'); const f0=fzEf(1); M10.decir(1,'Jajajaja'); const f1=fzEf(1); M10.decir(1,'😂'); M10.decir(1,'¿Qué le dice un pez a otro? Nada'); M10.decir(1,'Me meo 😂'); const f2=fzEf(1); M10.decir(0,'😂'); return {ok: f1===f0-1 && f2===1 && fzEf(1)===1, f0, f1, f2};")
caso('charry_turno', H+"await T.nueva(); T.poner(0,'nair'); T.poner(1,'leg_cid'); await h(0,'h_charry'); G.players[1].tratos=3; T.reglas([/Sí, se las doy/]); G.turn=0; nextTurn(); await T.sleep(120); await T.quieto(); return {ok: G.turn===1 && G.players[1].puesto._charry===undefined && G.players[1].tratos===1, t:G.players[1].tratos, turno:G.turn};")
caso('patata', H+"await T.nueva(); T.poner(1,'leg_cid'); G.turn=0; G.prepCerrada=false; G.objEquipThisTurn=false; T.reglas([/J2/]); const o=T.mano(0,'obj_patata'); G.selected=o.uid; await playCardBanca(); await T.quieto(); await T.sleep(400); const r0=G.patata.rest; const est=estadosDe(1).map(x=>x[1]).join('|'); G.patata.rest=0; await explotaPatata23(); return {ok: (r0===undefined||r0===9*60000) && /explota en 9:00/.test(est) && !G.players[1].puesto && !G.patata, r0, est};")
caso('fichas_viendo', "await T.nueva(); G.modo='ia'; G.humano=0; G.turn=2; const a=ferlanerBase(0), b=ferlanerBase(2); G.modo=undefined; return {ok: a.isOwn && !b.isOwn};")
caso('chat_tipos', "return {ok: tipoFrase23('¡Joder!')==='taco' && tipoFrase23('Jajajaja')==='risa' && tipoFrase23('Hola')==='' && aciertaCancion23('despasito', {t:'Despacito'}) && aciertaCancion23('la bici cleta', {t:'La Bicicleta'}) && !aciertaCancion23('bailando', {t:'Despacito'}) && aciertaCancion23('bzrp 53', CANCIONES23[3])};")
if __name__ == '__main__':
    sel = sys.argv[1:] or list(CASOS)
    out, malos = {}, []
    with sync_playwright() as p:
        b, page, logs = open_page(p, 'club_de_campo_v26.html?tweenspeed=60&seed=777', 900, 600)
        page.wait_for_function("!document.getElementById('loader')", timeout=240000)
        page.add_script_tag(content=LIB)
        page.evaluate("()=>{ renderer.render=function(){}; localStorage.clear(); }")
        for k in sel:
            n0 = len(logs)
            try: r = page.evaluate("async()=>{ try { return await (async()=>{" + CASOS[k] + "})(); } catch(e){ return {EXC:String(e)+' '+(e.stack||'').slice(0,300), log:T.log()}; } }")
            except Exception as e: r = {'PYEXC': str(e)[:300]}
            errs = [l[:240] for l in logs[n0:] if 'PAGEERROR' in l or '[error]' in l]
            if errs: r = {'r': r, 'ERR': errs[:3]}
            out[k] = r
            if not (isinstance(r, dict) and r.get('ok')): malos.append(k)
            print(('OK  ' if k not in malos else 'MAL ') + k, json.dumps(r, ensure_ascii=False)[:380], flush=True)
        b.close()
    print('MALOS', malos)
