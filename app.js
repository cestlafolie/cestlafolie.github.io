// ===== Outils partagés par tous les modules =====
const $ = id => document.getElementById(id);

let toastTimer = null;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}

// Petite vibration sur mobile (ignorée si non supportée)
function buzz(ms = 12) { try { navigator.vibrate && navigator.vibrate(ms); } catch {} }

// Regroupe plusieurs demandes d'affichage en un seul rendu par image (fluidité)
function rafBatch(fn) {
  let queued = false;
  return () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; fn(); }); };
}

// Ne remplace le contenu d'un écran que s'il a vraiment changé : en ligne, chaque message reçu
// redessine l'écran, et un bouton remplacé pendant qu'on le touche ne réagit pas.
function stableHTML(el) {
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  let last = null;
  Object.defineProperty(el, 'innerHTML', { configurable: true, get() { return d.get.call(this); },
    set(v) { v = String(v); if (v === last && this.firstChild) return; last = v; d.set.call(this, v); } });
}

// Anime un nombre affiché d'une valeur à une autre
function tweenText(el, to, fmt, ms = 450) {
  const from = +el.dataset.val || 0;
  el.dataset.val = to;
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  cancelAnimationFrame(el._raf);
  const step = now => {
    const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(from + (to - from) * e));
    if (p < 1) el._raf = requestAnimationFrame(step);
  };
  el._raf = requestAnimationFrame(step);
}

// ===== Onglets (menu latéral) =====
(() => {
  const side = $('side'), scrim = $('scrim');
  const tabs = [...document.querySelectorAll('.tab')];
  const close = () => { side.classList.remove('open'); scrim.classList.remove('show'); };
  function show(name, push) {
    const mod = document.getElementById('mod-' + name) || document.querySelector('.module');
    name = mod.id.slice(4);
    document.querySelectorAll('.module').forEach(m => m.classList.toggle('active', m === mod));
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    const title = mod.dataset.title || name;
    $('topTitle').textContent = title; document.title = title === 'Accueil' ? 'C’est la folie' : title + ' – C’est la folie';
    document.body.dataset.tab = name;
    if (push) window.scrollTo(0, 0);
    if (push && location.hash.slice(1).split('/')[0] !== name) history.replaceState(null, '', '#' + name);
    close();
  }
  tabs.forEach(t => t.onclick = () => show(t.dataset.tab, true));
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go, true));
  $('burger').onclick = () => { side.classList.add('open'); scrim.classList.add('show'); };
  scrim.onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // l'adresse peut contenir une précision après « / » (ex. #mw/ABCD = rejoindre la partie ABCD)
  const tabOf = () => decodeURIComponent(location.hash.slice(1)).split('/')[0];
  addEventListener('hashchange', () => show(tabOf()));
  show(tabOf() || tabs[0].dataset.tab);

  // Gestes : glisser depuis le bord gauche pour ouvrir, glisser le menu vers la gauche pour fermer
  let x0 = null, y0 = 0, dx = 0, mode = null;
  const W = () => side.getBoundingClientRect().width;
  addEventListener('touchstart', e => {
    const t = e.touches[0], open = side.classList.contains('open');
    if (!open && t.clientX < 24) mode = 'open';
    else if (open && t.clientX < W() + 20) mode = 'close';
    else return;
    x0 = t.clientX; y0 = t.clientY; dx = 0;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (x0 === null) return;
    const t = e.touches[0]; dx = t.clientX - x0;
    if (Math.abs(t.clientY - y0) > Math.abs(dx) && Math.abs(dx) < 10) { x0 = null; side.classList.remove('drag'); side.style.transform = ''; return; }
    side.classList.add('drag');
    const off = mode === 'open' ? Math.min(0, -W() + dx) : Math.min(0, dx);
    side.style.transform = 'translateX(' + off + 'px)';
  }, { passive: true });
  addEventListener('touchend', () => {
    if (x0 === null) return;
    side.classList.remove('drag'); side.style.transform = '';
    if (mode === 'open' && dx > 60) $('burger').onclick();
    if (mode === 'close' && dx < -60) close();
    x0 = null;
  });
})();


// ===== Canal temps réel partagé (ntfy.sh) =====
// Deux connexions en parallèle (aucune coupure si l'une tombe), relance immédiate,
// surveillance toutes les 0,5 s. Chaque message n'est traité qu'une fois (identifiant unique).
function liveTopic(url, { onMessage, onStatus, onReady }) {
  const seen = new Set(), links = [{}, {}];
  let ready = false, readyT = null, closed = false;
  const isOpen = l => l.es && l.es.readyState === 1;
  const status = () => onStatus && onStatus(links.some(isOpen) ? 'on' : navigator.onLine === false ? 'offline' : 'wait');
  function open(l) {
    if (closed) return;
    if (l.es) l.es.close();
    l.last = Date.now();
    const es = l.es = new EventSource(url + '/sse?since=all');
    const alive = () => { if (l.es === es) l.last = Date.now(); };
    es.onopen = () => {
      if (l.es !== es) return; l.fails = 0; alive(); status();
      // « prêt » = l'historique a fini d'arriver (plus de message depuis 1,2 s)
      if (!ready) { clearTimeout(readyT); readyT = setTimeout(() => { ready = true; onReady && onReady(); }, 1200); }
    };
    es.addEventListener('keepalive', alive);
    es.onmessage = ev => {
      alive();
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (!m.id || seen.has(m.id)) return; seen.add(m.id);
      if (!ready) { clearTimeout(readyT); readyT = setTimeout(() => { ready = true; onReady && onReady(); }, 1200); }
      let d; try { d = JSON.parse(m.message); } catch { return; }
      onMessage(d, m, ready);
    };
    es.onerror = () => {
      if (l.es !== es) return;
      es.close(); l.fails = (l.fails || 0) + 1;
      l.retryAt = Date.now() + (l.fails === 1 ? 0 : Math.min(100 * 2 ** (l.fails - 2), 3000));
      status();
      if (l.fails === 1) open(l);
    };
  }
  const all = force => links.forEach(l => { if (force || !isOpen(l)) { l.fails = 0; open(l); } });
  const watch = setInterval(() => {
    if (document.hidden || closed) return;
    const now = Date.now();
    links.forEach(l => {
      if (!l.es || (l.es.readyState === 2 && now >= (l.retryAt || 0))) open(l);
      else if (l.es.readyState === 1 && now - l.last > 70000) open(l);
    });
  }, 500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !closed) all(false); });
  addEventListener('online', () => { if (!closed) all(true); });
  addEventListener('offline', () => { if (!closed) status(); });
  all(true);
  return {
    publish: obj => fetch(url, { method: 'POST', body: JSON.stringify(obj) }).then(r => { if (!r.ok) throw new Error(r.status); }),
    isReady: () => ready,
    close: () => { closed = true; clearInterval(watch); clearTimeout(readyT); links.forEach(l => l.es && l.es.close()); },
  };
}
