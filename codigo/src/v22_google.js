// ══════════════ v22 · ENTRAR CON GOOGLE DE SERIE ══════════════
// · Si el juego trae su ID de cliente de Google (codigo/google_client_id.txt), se usa siempre ese:
//   nadie tiene que pegar nada, y un ID viejo o mal pegado en este dispositivo ya no estorba.
// · Por eso desaparece el apartado «Configurar el acceso con Google». Sin ID de serie, todo sigue como antes.
const GOOGLE_DE_SERIE22 = !/^__/.test(GOOGLE_CLIENT_ID17) && /\.apps\.googleusercontent\.com$/.test(GOOGLE_CLIENT_ID17);
if (GOOGLE_DE_SERIE22) {
  googleClientId = function () { return GOOGLE_CLIENT_ID17; };
  window.googleClientId = googleClientId;
  M7.ajusteGoogle = function () { return ''; };
}
