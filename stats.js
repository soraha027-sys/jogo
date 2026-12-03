/* Contador de visitas e cliques do site MOLDE.
   Os números ficam no Abacus (abacus.jasoncameron.dev), um contador grátis e sem login.
   Painel: abra o site com #admin no fim do link. Quem abre o painel para de ser contado nesse navegador. */
(() => {
  const API = 'https://abacus.jasoncameron.dev';
  const NS = 'molde-edu-site-v1';
  const page = (document.currentScript && document.currentScript.dataset.page) || 'home';
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const isAdmin = () => location.hash === '#admin' || ls.get('molde_admin') === '1';

  const hit = (key) => {
    if (isAdmin()) return;
    try { fetch(API + '/hit/' + NS + '/' + key, { keepalive: true, mode: 'cors' }).catch(() => {}); } catch (e) {}
  };
  const get = (key) => fetch(API + '/get/' + NS + '/' + key, { cache: 'no-store' })
    .then((r) => r.ok ? r.json() : { value: 0 }).then((j) => +j.value || 0).catch(() => null);

  /* ---------- contagem ---------- */
  if (location.hash !== '#admin') {
    if (page === 'home') {
      hit('visitas');
      if (!ls.get('molde_seen')) { ls.set('molde_seen', '1'); hit('visitantes'); }
    } else if (page === 'comprar') hit('comprar_visitas');
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-track]');
    if (el) hit(el.dataset.track);
  }, true);

  /* ---------- painel #admin ---------- */
  const ROWS = [
    ['visitas', 'Visitas no site', 'cada vez que alguém abre a página'],
    ['visitantes', 'Pessoas diferentes', 'contadas uma vez por aparelho'],
    ['clique_preco', 'Cliques no preço', 'botão R$ 25 no topo'],
    ['clique_comprar', 'Cliques em "Quero os 2 moldes"', 'foi pra página de compra'],
    ['comprar_visitas', 'Visitas na página de compra', 'inclui quem abriu o link direto'],
    ['copiou_pix', 'Copiaram o Pix', 'o sinal mais forte de compra'],
    ['clique_discord', 'Cliques no Discord', 'de qualquer página'],
  ];
  function panel() {
    ls.set('molde_admin', '1');
    let box = document.getElementById('molde-admin');
    if (!box) {
      box = document.createElement('div');
      box.id = 'molde-admin';
      box.innerHTML = `<style>
        #molde-admin{position:fixed;inset:0;z-index:99999;background:#000;color:#fff;overflow:auto;font:500 15px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:22px 18px 40px}
        #molde-admin .in{max-width:520px;margin:0 auto}
        #molde-admin *{text-shadow:none;filter:none}
        #molde-admin h1{font:800 26px/1 system-ui;letter-spacing:.02em;margin:6px 0 4px;text-transform:uppercase}
        #molde-admin .sub{color:#999;font-size:13px;margin-bottom:18px}
        #molde-admin .row{display:flex;justify-content:space-between;align-items:center;gap:12px;border-top:1px solid #222;padding:14px 0}
        #molde-admin .row b{display:block;font-weight:600}
        #molde-admin .row small{color:#888;font-size:12px}
        #molde-admin .n{font:800 30px/1 system-ui;font-variant-numeric:tabular-nums;min-width:64px;text-align:right}
        #molde-admin .funil{border:1px solid #333;border-radius:14px;padding:14px;margin:18px 0 6px;color:#ccc;font-size:14px}
        #molde-admin .funil p{margin:4px 0}
        #molde-admin .funil strong{color:#fff}
        #molde-admin .bt{display:flex;gap:10px;margin-top:18px}
        #molde-admin button{flex:1;background:#fff;color:#000;border:0;border-radius:999px;padding:13px;font:700 14px system-ui}
        #molde-admin button.g{background:#1a1a1a;color:#fff}
        #molde-admin .note{color:#777;font-size:12px;margin-top:16px}
      </style><div class="in">
        <h1>Painel do molde</h1><div class="sub" id="ma-time">carregando…</div>
        <div id="ma-rows"></div><div class="funil" id="ma-funil"></div>
        <div class="bt"><button id="ma-ref">Atualizar</button><button class="g" id="ma-close">Fechar</button></div>
        <div class="note">Conta desde 03/12/2026. Neste navegador tuas visitas não entram na conta.</div>
      </div>`;
      document.body.appendChild(box);
      box.querySelector('#ma-ref').onclick = load;
      box.querySelector('#ma-close').onclick = () => { box.remove(); history.replaceState(null, '', location.pathname + location.search); };
    }
    load();
  }
  async function load() {
    const t = document.getElementById('ma-time'), rows = document.getElementById('ma-rows'), f = document.getElementById('ma-funil');
    if (!t) return;
    t.textContent = 'carregando…';
    const vals = await Promise.all(ROWS.map((r) => get(r[0])));
    const v = {}; ROWS.forEach((r, i) => v[r[0]] = vals[i]);
    rows.innerHTML = ROWS.map((r, i) => `<div class="row"><div><b>${r[1]}</b><small>${r[2]}</small></div><div class="n">${vals[i] == null ? '–' : vals[i].toLocaleString('pt-BR')}</div></div>`).join('');
    const pct = (a, b) => (b > 0 && a != null) ? Math.round(a / b * 100) + '%' : '–';
    f.innerHTML = `<p><strong>${pct(v.clique_comprar, v.visitantes)}</strong> das pessoas clicaram pra comprar</p><p><strong>${pct(v.copiou_pix, v.comprar_visitas)}</strong> de quem abriu a página de compra copiou o Pix</p>`;
    const off = vals.some((x) => x == null);
    t.textContent = off ? 'não consegui falar com o contador agora, tenta atualizar' : 'atualizado às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
  const check = () => { if (location.hash === '#admin') panel(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
  window.addEventListener('hashchange', check);
})();
