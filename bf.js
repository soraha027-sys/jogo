/* Black Friday do MOLDE: R$ 17,90 de 06/12 até o fim de 16/12 (11 dias).
   Depois disso o site volta sozinho pro preço de R$ 25, com o Pix e o QR de R$ 25. */
(() => {
  const FIM = new Date('2026-12-17T00:00:00-03:00').getTime();
  const agora = Date.now();
  if (agora >= FIM) {
    document.querySelectorAll('[data-depois]').forEach((el) => { el.innerHTML = el.dataset.depois; });
    document.querySelectorAll('[data-depois-src]').forEach((el) => { el.src = el.dataset.depoisSrc; });
    document.querySelectorAll('[data-depois-label]').forEach((el) => { el.setAttribute('aria-label', el.dataset.depoisLabel); });
    document.querySelectorAll('[data-depois-alt]').forEach((el) => { el.alt = el.dataset.depoisAlt; });
    document.querySelectorAll('.bf-only').forEach((el) => el.remove());
    return;
  }
  const dias = Math.ceil((FIM - agora) / 86400000);
  const txt = dias <= 1 ? 'último dia' : 'acaba em ' + dias + ' dias';
  document.querySelectorAll('.bf-left').forEach((el) => { el.textContent = txt; });
})();
