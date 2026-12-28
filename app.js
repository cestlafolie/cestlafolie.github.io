// ===== Outils partagés par tous les modules =====
const $ = id => document.getElementById(id);

let toastTimer = null;
function toast(msg, ms = 2000) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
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
  // Dernier jeu ouvert : relancé depuis l'écran d'accueil du téléphone, le site revient sur la partie en cours
  function remember() { try { localStorage.setItem('last_tab', JSON.stringify({ t: document.body.dataset.tab, at: Date.now() })); } catch {} }
  function recall() { try { const l = JSON.parse(localStorage.getItem('last_tab')); return l && Date.now() - l.at < 3 * 3600e3 && document.getElementById('mod-' + l.t) ? l.t : ''; } catch { return ''; } }
  addEventListener('pagehide', remember);
  document.addEventListener('visibilitychange', () => { if (document.hidden) remember(); });
  function show(name, push) {
    const mod = document.getElementById('mod-' + name) || document.querySelector('.module');
    name = mod.id.slice(4);
    document.querySelectorAll('.module').forEach(m => m.classList.toggle('active', m === mod));
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    const title = mod.dataset.title || name;
    $('topTitle').textContent = title; document.title = title === 'Accueil' ? 'C’est la folie' : title + ' – C’est la folie';
    const moved = document.body.dataset.tab !== name;
    document.body.dataset.tab = name; remember();
    if (push) window.scrollTo(0, 0);
    if (push && location.hash.slice(1).split('/')[0] !== name) history.replaceState(null, '', '#' + name);
    close();
    if (moved) dispatchEvent(new Event('tabchange'));   // les jeux ouvrent ou ferment leur connexion
  }
  tabs.forEach(t => t.onclick = () => show(t.dataset.tab, true));
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go, true));
  $('burger').onclick = () => { side.classList.add('open'); scrim.classList.add('show'); };
  scrim.onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // l'adresse peut contenir une précision après « / » (ex. #mw/ABCD = rejoindre la partie ABCD)
  const tabOf = () => decodeURIComponent(location.hash.slice(1)).split('/')[0];
  addEventListener('hashchange', () => show(tabOf()));
  if (!tabOf() && recall()) history.replaceState(null, '', '#' + recall());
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

// ===== Écran allumé : pour celui qui mène la partie (hôte, narrateur) =====
// Sans ça, son téléphone se verrouille tout seul et toute la partie l'attend.
const keepAwake = (() => {
  const wants = new Set(); let lock = null, asking = false;
  async function sync() {
    if (!navigator.wakeLock || document.hidden || asking) return;
    if (!wants.size) { if (lock) { const l = lock; lock = null; l.release().catch(() => {}); } return; }
    if (lock) return;
    asking = true;
    try { const l = await navigator.wakeLock.request('screen'); lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); } catch {}
    asking = false;
    if (!wants.size) sync();
  }
  document.addEventListener('visibilitychange', sync);
  return (who, on) => { if (wants.has(who) === !!on) return; on ? wants.add(who) : wants.delete(who); sync(); };
})();

// ===== Canal temps réel partagé (serveurs ntfy publics) =====
// Le serveur officiel ntfy.sh refuse depuis décembre 2026 les messages envoyés par un site web. On utilise des serveurs
// ntfy ouverts à tous, tenus par des bénévoles : Hostux, TeDomum en secours, et adminForge en Allemagne.
// Le premier chiffre du code dit sur quel serveur est la partie (8 ou 9 = secours) : tout le monde va au même endroit.
// Le Grand Quiz se sert des trois en même temps (voir quiz.js).
const RELAYS = ['https://ntfy.hostux.net/', 'https://ntfy.tedomum.fr/', 'https://ntfy.adminforge.de/'];
const relayOf = code => /^[89]/.test(code) ? 1 : 0;
async function relayUp(i) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 4000);
  try { const r = await fetch(RELAYS[i] + 'v1/health', { signal: c.signal, cache: 'no-store' }); return r.ok; } catch { return false; } finally { clearTimeout(t); }
}
// Un serveur ntfy limite chaque adresse internet, donc chaque Wi-Fi : connexions ouvertes (30 en général) et requêtes
// d'affilée. D'où : une seule connexion par téléphone, seulement pour le jeu affiché (option active), et des relances
// de plus en plus espacées.
// Téléphone verrouillé ou Safari quitté : la connexion est morte mais paraît ouverte. Au retour on la rouvre
// toujours, et le serveur renvoie tout l'historique ; chaque message n'est traité qu'une fois (identifiant unique).
// spare : il y a d'autres serveurs, inutile d'insister sur celui-ci s'il est plein ou en panne.
// relay : numéro du serveur. Sans précision (vote, tirage), le premier, ou le secours s'il ne répond jamais.
function liveTopic(topic, { onMessage, onStatus, onReady, active, relay, spare }) {
  let srv = relay || 0, opened = false;
  const url = () => RELAYS[srv] + topic;
  const seen = new Set(), wakers = new Set();
  let es = null, last = 0, openedAt = 0, fails = 0, retryAt = 0;
  let ready = false, readyT = null, closed = false, lastTick = Date.now(), tail = Promise.resolve();
  const wanted = () => !closed && (!active || active());
  const isOpen = () => !!es && es.readyState === 1;
  const status = () => onStatus && onStatus(isOpen() ? 'on' : navigator.onLine === false ? 'offline' : 'wait');
  // « prêt » = l'historique a fini d'arriver (plus de message depuis 1,2 s)
  const settle = () => { if (ready) return; clearTimeout(readyT); readyT = setTimeout(() => { ready = true; onReady && onReady(); }, 1200); };
  function drop() { if (es) { es.close(); es = null; } }
  function open() {
    drop();
    if (!wanted()) return;
    last = openedAt = Date.now();
    const s = es = new EventSource(url() + '/sse?since=all');
    const alive = () => { if (es === s) last = Date.now(); };
    s.onopen = () => { if (es !== s) return; fails = 0; opened = true; alive(); status(); settle(); };
    s.addEventListener('keepalive', alive);
    s.onmessage = ev => {
      alive();
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (!m.id || seen.has(m.id)) return; seen.add(m.id);
      settle();
      let d; try { d = JSON.parse(m.message); } catch { return; }
      onMessage(d, m, ready);
    };
    s.onerror = () => {
      if (es !== s) return;
      drop(); fails++;
      if (relay === undefined && !opened && fails % 3 === 0) srv = 1 - srv;
      if (!ready) clearTimeout(readyT);
      retryAt = Date.now() + Math.min(300 * 2 ** (fails - 1), spare ? 60000 : 15000) * (1 + Math.random() * .3);
      status();
    };
  }
  function wake(force) {   // retour sur la page : on repart d'une connexion neuve
    if (closed) return;
    wakers.forEach(f => f()); wakers.clear();
    if (!wanted()) return;
    if (force || !isOpen()) { fails = 0; open(); }
  }
  const watch = setInterval(() => {
    const now = Date.now(), gap = now - lastTick; lastTick = now;
    if (document.hidden || closed) return;
    if (!wanted()) { if (es) { drop(); status(); } return; }
    if (gap > 5000) return wake(true);                                      // le téléphone dormait
    if (!es) { if (now >= retryAt) open(); }
    else if (es.readyState === 1 ? now - last > 60000 : now - openedAt > 12000) { if (relay === undefined && !opened) srv = 1 - srv; open(); }   // muette, ou n'aboutit pas
  }, 500);
  const onVis = () => { if (!document.hidden) wake(true); };   // même après une seconde : rien ne dit que la connexion a survécu
  const onShow = e => { if (e.persisted) wake(true); };
  const onNet = () => wake(true), onTab = () => { if (!wanted()) { if (es) { drop(); status(); } } else if (!es) { fails = 0; open(); } };
  document.addEventListener('visibilitychange', onVis);
  addEventListener('pageshow', onShow); addEventListener('online', onNet); addEventListener('offline', status); addEventListener('tabchange', onTab);
  // Envoi : dans l'ordre, et réessayé tant que ça ne passe pas (verrouillage pendant l'envoi, réseau coupé, serveur saturé)
  const pause = ms => new Promise(r => { const t = setTimeout(r, ms); wakers.add(() => { clearTimeout(t); r(); }); });
  // quick : ne pas insister, l'appelant a un autre serveur sous la main (Le Grand Quiz)
  async function post(body, quick) {
    for (let i = 0; ; i++) {
      let r = null, info = null;
      // keepalive : l'envoi se termine même si on verrouille juste après ; si le navigateur le refuse, envoi classique
      try { r = await fetch(url(), { method: 'POST', body, keepalive: true }); }
      catch { if (!document.hidden) try { r = await fetch(url(), { method: 'POST', body }); } catch {} }
      if (r && r.ok) return;
      if (r) try { info = await r.json(); } catch {}
      if (r && r.status === 429 && info && info.code === 42908) throw Object.assign(new Error('quota'), { quota: true, busy: true });
      if (quick && r && r.status === 429) throw Object.assign(new Error('saturé'), { busy: true });
      if ((r && r.status !== 429 && r.status < 500) || i >= (quick ? 2 : 7)) throw new Error(r ? r.status : 'réseau');
      await pause(r && r.status === 429 ? 6000 : Math.min(500 * 2 ** i, 8000));
    }
  }
  open();
  return {
    publish: (obj, quick) => { const body = JSON.stringify(obj), p = tail.then(() => post(body, quick)); tail = p.catch(() => {}); return p; },
    isReady: () => ready,
    close: () => {
      closed = true; clearInterval(watch); clearTimeout(readyT); drop();
      document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pageshow', onShow); removeEventListener('online', onNet); removeEventListener('offline', status); removeEventListener('tabchange', onTab);
    },
  };
}
// ===== Codes de partie : 4 chiffres, tapés au clavier numérique =====
// partie finie depuis longtemps (le serveur oublie tout après 12 h) ou code de l'ancienne version, en lettres : on ne la rouvre pas
const deadRoom = (code, at) => !/^\d{4}$/.test(code || '') || (at > 0 && Date.now() - at > 12 * 3600e3);
const newCode = async () => {
  const r = crypto.getRandomValues(new Uint32Array(1))[0], back = !(await relayUp(0)) && await relayUp(1);
  return String(back ? 8000 + r % 2000 : 1000 + r % 7000);
};
let making = false;
function createRoom(name, go) {   // go(code) ; un double appui ne crée pas deux parties
  if (!name.trim()) return toast('Indique ton prénom');
  if (making) return; making = true;
  const t = setTimeout(() => toast('Création de la partie…', 6000), 600);
  newCode().then(go).finally(() => { making = false; clearTimeout(t); });
}
const codeInput = (cls, value) => `<input name="code" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="Code" value="${value}" class="${cls}" aria-label="Code de la partie, 4 chiffres">`;
document.addEventListener('input', e => {
  const t = e.target; if (t.name !== 'code') return;
  const v = t.value.replace(/\D/g, '').slice(0, 4); if (v !== t.value) t.value = v;
  // le clavier numérique n'a pas de touche « suivant » : code complet, on passe au prénom s'il est vide
  const n = t.form && t.form.elements.name; if (v.length === 4 && n && n.value === '') n.focus();
});
const onTabNow = name => document.body.dataset.tab === name;
// message à afficher quand un envoi a définitivement échoué
function netFail(e) {
  if (e && e.quota) toast('Trop de messages envoyés aujourd’hui depuis cette connexion. Essaie avec une autre : 4G ou 5G, ou un autre Wi-Fi.', 6000);
  else toast('Pas de connexion, réessaie');
}
