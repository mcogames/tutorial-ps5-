/* MCO GAMES — Termos da vaga + aceite (Central de Instalação v1.1.0 · NEXUS 2M.3.31)
 * O cliente escolhe Primária/Secundária, lê os termos daquela vaga, informa o WhatsApp e aceita.
 * O aceite é gravado pelo MCO PAGAMENTOS (acao=aceite) na aba ACEITES da planilha privada.
 * Neste aparelho, o aceite fica lembrado: não pede de novo para a mesma vaga e versão dos termos.
 * Nunca pede senha, e-mail da conta ou código. O Cadeado no jogo não passa por aqui (ajuda livre). */
(function () {
  'use strict';
  var API = 'https://script.google.com/macros/s/AKfycbx3pGnkWH4o00lW3gR8poQbHtSTkjqAXt7h8DTfaHUhkuQ3guZNmqenk9wUCdORn__E/exec';
  var VERSAO = '2026-11-v1';
  var KEY = 'mco_termos_aceites_v1', KEY_PEND = 'mco_termos_pendentes_v1';

  var REGRAS_COMUNS = [
    'Não altere <b>nenhum dado</b> da conta: e-mail, senha, nome, data de nascimento ou qualquer outro.',
    'Não ative a <b>verificação em duas etapas</b>.',
    'Não passe os dados de acesso para <b>ninguém</b>.'
  ];
  var GARANTIA = [
    'Garantia de <b>1 ano</b> para recuperação de login e senha.',
    'O jogo é <b>vitalício</b> enquanto estes termos forem respeitados.',
    'Qualquer alteração na conta faz você <b>perder a garantia</b>, sem direito a reembolso.',
    'Vender ou trocar o jogo sem avisar o ADM <b>cancela a garantia</b>.',
    'A MCO GAMES não se responsabiliza por punições aplicadas pela Sony.'
  ];
  var TEXTOS = {
    ps5: {
      primaria: {
        como: ['Você cria um <b>usuário novo</b> no seu PS5 e entra com a conta enviada pela MCO GAMES.',
          'Nessa conta, você <b>HABILITA</b> o Compartilhamento do console e jogo offline.',
          'Depois de baixar, o jogo funciona no <b>seu usuário pessoal</b>.'],
        regra: 'Use a conta <b>somente</b> para baixar o jogo e jogar no seu usuário pessoal.'
      },
      secundaria: {
        como: ['Você cria um <b>usuário novo</b> no seu PS5 e entra com a conta enviada pela MCO GAMES.',
          'Nessa conta, você <b>NÃO HABILITA</b> o Compartilhamento do console e jogo offline.',
          'O jogo só abre <b>logado nessa conta</b> e com o PS5 conectado à internet.'],
        regra: 'Jogue <b>sempre logado nesta conta</b>: em outro usuário o jogo não abre.'
      }
    },
    ps4: {
      primaria: {
        como: ['Você cria um <b>usuário novo</b> no seu PS4 e entra com a conta enviada pela MCO GAMES.',
          'Nessa conta, você <b>ATIVA</b> este console como seu PS4 principal.',
          'Depois de baixar, o jogo funciona no <b>seu usuário pessoal</b>.'],
        regra: 'Use a conta <b>somente</b> para baixar o jogo e jogar no seu usuário pessoal.'
      },
      secundaria: {
        como: ['Você cria um <b>usuário novo</b> no seu PS4 e entra com a conta enviada pela MCO GAMES.',
          'Nessa conta, você <b>NÃO ATIVA</b> este console como PS4 principal (não altere o PS4 principal).',
          'O jogo só abre <b>logado nessa conta</b> e com o PS4 conectado à internet.'],
        regra: 'Jogue <b>sempre logado nesta conta</b>: em outro usuário o jogo não abre.'
      }
    }
  };

  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (_) { return {}; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function jogo() {
    try { var p = new URLSearchParams(location.search); return (p.get('jogo') || p.get('game') || '').trim().slice(0, 90); } catch (_) { return ''; }
  }
  function novoId() {
    var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '', a = new Uint32Array(8);
    try { crypto.getRandomValues(a); } catch (_) { for (var i = 0; i < 8; i++) a[i] = Math.floor(Math.random() * 1e9); }
    for (var j = 0; j < 8; j++) s += c[a[j] % c.length];
    return 'ACE-' + s;
  }
  function soDigitos(v) { return String(v || '').replace(/\D/g, ''); }
  function whatsValido(v) { var d = soDigitos(v); if (d.length === 12 || d.length === 13) d = d.replace(/^55/, ''); return /^[1-9]{2}9?\d{8}$/.test(d) ? d : ''; }
  function mascara(v) {
    var d = soDigitos(v).slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 7) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
  }

  /* Envia um aceite. Resolve true/false; nunca lança. */
  function enviar(a) {
    var q = new URLSearchParams({ acao: 'aceite', id: a.id, whatsapp: a.whatsapp, console: a.console, vaga: a.vaga,
      jogo: a.jogo || '', versao: a.versao, ua: String(navigator.userAgent || '').slice(0, 180) });
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    return fetch(API + '?' + q.toString(), { credentials: 'omit', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(t); return !!(j && j.ok); })
      .catch(function () { clearTimeout(t); return false; });
  }
  /* Aceites que não chegaram (sem internet, Google fora): reenvia em silêncio. O id evita linha duplicada. */
  function reenviarPendentes() {
    var pend = ler(KEY_PEND), ids = Object.keys(pend);
    ids.forEach(function (id) {
      enviar(pend[id]).then(function (ok) { if (ok) { var p2 = ler(KEY_PEND); delete p2[id]; gravar(KEY_PEND, p2); } });
    });
  }

  var CSS = '#mcoTermos{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(2,9,18,.82);backdrop-filter:blur(4px);font-family:Inter,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#eef8ff}' +
    '#mcoTermos .mt-box{width:min(640px,100%);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;background:linear-gradient(160deg,#0d2a40,#081a2b 60%,#061321);border:1px solid #2a6a8c;border-radius:18px;box-shadow:0 24px 70px #000a,0 0 40px #19cdf61a;overflow:hidden}' +
    '#mcoTermos .mt-head{padding:18px 22px 12px;border-bottom:1px solid #1c4660}' +
    '#mcoTermos .mt-kicker{font-size:11px;font-weight:850;letter-spacing:.14em;color:#6fe6ff}' +
    '#mcoTermos h2{margin:6px 0 4px;font-size:22px;line-height:1.2;letter-spacing:-.02em}' +
    '#mcoTermos .mt-sub{margin:0;color:#a9c6d8;font-size:13px;line-height:1.45}' +
    '#mcoTermos .mt-body{padding:6px 22px 4px;overflow:auto;flex:1;overscroll-behavior:contain}' +
    '#mcoTermos h3{margin:14px 0 6px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#7fe9ff}' +
    '#mcoTermos ul,#mcoTermos ol{margin:0;padding-left:20px;font-size:14px;line-height:1.5;color:#dcebf5}' +
    '#mcoTermos li{margin:3px 0}#mcoTermos li b{color:#fff}' +
    '#mcoTermos .mt-alerta{margin-top:12px;padding:10px 12px;border:1px solid #6b5a1e;background:#2a240b;border-radius:10px;font-size:13px;color:#ffe9a8;line-height:1.45}' +
    '#mcoTermos .mt-foot{padding:12px 22px 16px;border-top:1px solid #1c4660;background:#06121f}' +
    '#mcoTermos label.mt-l{display:block;font-size:12px;font-weight:800;color:#b5d4e5;margin-bottom:5px}' +
    '#mcoTermos input[type=tel]{width:100%;font:inherit;font-size:16px;padding:11px 12px;border-radius:10px;border:1px solid #2f6f90;background:#04101c;color:#fff;outline:none}' +
    '#mcoTermos input[type=tel]:focus{border-color:#45e7ff;box-shadow:0 0 0 3px #45e7ff2a}' +
    '#mcoTermos .mt-check{display:flex;gap:10px;align-items:flex-start;margin:11px 0 12px;font-size:14px;line-height:1.4;cursor:pointer}' +
    '#mcoTermos .mt-check input{width:20px;height:20px;margin:0;flex-shrink:0;accent-color:#27def6}' +
    '#mcoTermos .mt-acoes{display:flex;gap:10px}' +
    '#mcoTermos button{font:inherit;font-weight:850;border-radius:11px;padding:12px 16px;cursor:pointer;border:1px solid #2a6a8c;background:#0b2a3e;color:#cfeeff}' +
    '#mcoTermos button.mt-ok{flex:1;background:linear-gradient(90deg,#20d3f0,#14a8e0);border-color:#5feaff;color:#02202e}' +
    '#mcoTermos button:disabled{opacity:.45;cursor:not-allowed}' +
    '#mcoTermos .mt-erro{min-height:16px;margin-top:6px;font-size:12px;color:#ffb3b3}' +
    '#mcoTermos .mt-priv{margin:8px 0 0;font-size:11px;color:#7d9bb0;line-height:1.4}' +
    '@media(max-width:520px){#mcoTermos{padding:0;align-items:stretch}#mcoTermos .mt-box{max-height:100dvh;height:100dvh;border-radius:0;border:0}#mcoTermos h2{font-size:19px}#mcoTermos .mt-head,#mcoTermos .mt-body,#mcoTermos .mt-foot{padding-left:16px;padding-right:16px}}';

  function lista(itens, tag) { return '<' + tag + '>' + itens.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</' + tag + '>'; }

  function abrir(consoleTipo, vaga, cb) {
    var t = TEXTOS[consoleTipo][vaga], nomeVaga = vaga === 'primaria' ? 'PRIMÁRIA' : 'SECUNDÁRIA';
    var j = jogo();
    if (!document.getElementById('mcoTermosCss')) {
      var st = document.createElement('style'); st.id = 'mcoTermosCss'; st.textContent = CSS; document.head.appendChild(st);
    }
    var foco = document.activeElement;
    var el = document.createElement('div');
    el.id = 'mcoTermos';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'mtTitulo');
    el.innerHTML = '<div class="mt-box">' +
      '<div class="mt-head"><div class="mt-kicker">TERMOS DA VAGA · ' + consoleTipo.toUpperCase() + '</div>' +
      '<h2 id="mtTitulo">Vaga ' + nomeVaga + (j ? ' — ' + j.replace(/[<>&"]/g, '') : '') + '</h2>' +
      '<p class="mt-sub">Antes do passo a passo, leia as regras da sua vaga. São elas que garantem o seu jogo.</p></div>' +
      '<div class="mt-body">' +
      '<h3>Como funciona</h3>' + lista(t.como, 'ul') +
      '<h3>Regras de uso</h3>' + lista(REGRAS_COMUNS.concat([t.regra]), 'ol') +
      '<h3>Garantia</h3>' + lista(GARANTIA, 'ul') +
      '<div class="mt-alerta">⚠️ Ao concordar, você aceita <b>todos</b> os termos acima. O descumprimento cancela a garantia, sem reembolso.</div>' +
      '</div>' +
      '<div class="mt-foot">' +
      '<label class="mt-l" for="mtWhats">Seu WhatsApp (com DDD)</label>' +
      '<input id="mtWhats" type="tel" inputmode="numeric" autocomplete="tel" placeholder="(99) 99999-9999" maxlength="16">' +
      '<label class="mt-check"><input id="mtLi" type="checkbox"><span>Li e concordo com todos os termos da vaga <b>' + nomeVaga + '</b>.</span></label>' +
      '<div class="mt-acoes"><button type="button" id="mtVoltar">Voltar</button><button type="button" class="mt-ok" id="mtOk" disabled>Aceitar e começar →</button></div>' +
      '<div class="mt-erro" id="mtErro" role="alert"></div>' +
      '<p class="mt-priv">Guardamos só o seu WhatsApp, a data e a vaga, como registro do aceite. Nunca peça nem informe senha ou código aqui.</p>' +
      '</div></div>';
    document.body.appendChild(el);
    var wa = el.querySelector('#mtWhats'), li = el.querySelector('#mtLi'), ok = el.querySelector('#mtOk'), erro = el.querySelector('#mtErro');
    function atualizar() { ok.disabled = !(li.checked && whatsValido(wa.value)); }
    function fechar() { document.removeEventListener('keydown', tecla, true); el.remove(); try { foco && foco.focus(); } catch (_) {} }
    function tecla(e) { if (e.key === 'Escape') { e.stopPropagation(); fechar(); } }
    document.addEventListener('keydown', tecla, true);
    wa.addEventListener('input', function () { var p = wa.selectionStart === wa.value.length; wa.value = mascara(wa.value); if (p) wa.selectionStart = wa.selectionEnd = wa.value.length; erro.textContent = ''; atualizar(); });
    wa.addEventListener('blur', function () { if (wa.value && !whatsValido(wa.value)) erro.textContent = 'Confira o WhatsApp: DDD + número.'; });
    li.addEventListener('change', atualizar);
    el.querySelector('#mtVoltar').onclick = fechar;
    ok.onclick = function () {
      var d = whatsValido(wa.value);
      if (!d || !li.checked) return;
      ok.disabled = true; ok.textContent = 'Registrando aceite…';
      var a = { id: novoId(), whatsapp: '55' + d, console: consoleTipo, vaga: vaga, jogo: j, versao: VERSAO, quando: new Date().toISOString() };
      var pend = ler(KEY_PEND); pend[a.id] = a; gravar(KEY_PEND, pend);
      var aceites = ler(KEY);
      aceites[consoleTipo + '_' + vaga] = { id: a.id, versao: VERSAO, quando: a.quando, final: d.slice(-4) };
      gravar(KEY, aceites);
      enviar(a).then(function (foi) {
        if (foi) { var p2 = ler(KEY_PEND); delete p2[a.id]; gravar(KEY_PEND, p2); }
        // Sem conexão com o registro, o aceite fica guardado aqui e é reenviado na próxima visita: o cliente não fica travado.
        fechar(); cb();
      });
    };
    setTimeout(function () { try { wa.focus(); } catch (_) {} }, 50);
  }

  window.mcoTermosGate = function (consoleTipo, vaga, cb) {
    consoleTipo = consoleTipo === 'ps4' ? 'ps4' : 'ps5';
    if (vaga !== 'primaria' && vaga !== 'secundaria') { cb(); return; }
    var a = ler(KEY)[consoleTipo + '_' + vaga];
    if (a && a.versao === VERSAO) { cb(); return; }
    if (document.getElementById('mcoTermos')) return;
    abrir(consoleTipo, vaga, cb);
  };
  window.mcoTermosVersao = VERSAO;
  try { reenviarPendentes(); } catch (_) {}
})();
