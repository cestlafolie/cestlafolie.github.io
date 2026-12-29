// ===== Outils partagés par tous les modules =====
const $ = id => document.getElementById(id);

let toastTimer = null;
function toast(msg, ms = 2000) {
  const t = $('toast');
  t.textContent = msg;
  // sur iPhone le clavier recouvre le bas de la page : le message se pose au-dessus
  const v = window.visualViewport; t.style.setProperty('--clavier', (v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0) + 'px');
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), Math.max(ms, 1200 + 50 * msg.length));   // le temps de le lire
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

// ===== Navigation : l'accueil ouvre un jeu, la flèche ou le geste Retour du téléphone en ramène =====
(() => {
  const root = document.documentElement, home = $('mod-accueil'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  // Dernier jeu ouvert : relancé depuis l'écran d'accueil du téléphone, le site revient sur la partie en cours
  function remember() { try { localStorage.setItem('last_tab', JSON.stringify({ t: document.body.dataset.tab, at: Date.now() })); } catch {} }
  function recall() { const l = lire('last_tab'); return l && Date.now() - l.at < 3 * 3600e3 && document.getElementById('mod-' + l.t) ? l.t : ''; }
  addEventListener('pagehide', remember);
  document.addEventListener('visibilitychange', () => { if (document.hidden) remember(); });

  // Boîtes entrouvertes : seulement les parties que le jeu rouvrira vraiment (mêmes règles que son propre démarrage)
  const reprise = {
    quiz() { const s = lire('qz_v1'); return s && s.me && !deadRoom(s.me.code, s.at) && salon(s.me.code); },
    mw: () => undercover('mw'),
    anime() {
      const q = lire('anime_quiz'), quiz = q && Array.isArray(q.qs) && q.qs[q.i] && Date.now() - q.at < 3 * 3600e3 && 'Reprendre le quiz';
      return lire('anime_sub') === 'uc' ? undercover('an') : quiz;
    },
    lg() { const s = lire('lg_v1'); return s && (s.mode === 'local' ? s.g && s.g.phase !== 'end' && 'Reprendre la partie' : s.mode && s.online && !deadRoom(s.online.code, s.at) && salon(s.online.code)); },
  };
  const salon = code => 'Reprendre la partie ' + code;
  function undercover(k) {
    const m = lire(k + '_mode'), c = lire(k + '_cur'), r = c && lire(k + '_room_' + c), l = lire(k + '_local');
    return m === 'local' ? l && l.game && l.game.step !== 'end' && 'Reprendre la partie' : m === 'online' && r && r.name && !deadRoom(c, r.at) && salon(c);
  }
  function entrouvrir() {
    for (const k in reprise) {
      const b = home.querySelector(`[data-go=${k}]`); let t = ''; try { t = reprise[k]() || ''; } catch {}
      let e = b.querySelector('.m-reste'); b.classList.toggle('encours', !!t);
      if (!t) { if (e) e.remove(); continue; }
      if (!e) { e = document.createElement('span'); e.className = 'm-reste'; b.append(' ', e); }
      e.textContent = t;
    }
  }

  function show(name, push) {
    const mod = document.getElementById('mod-' + name) || document.querySelector('.module');
    name = mod.id.slice(4);
    if (name === 'accueil') entrouvrir();
    document.querySelectorAll('.module').forEach(m => m.classList.toggle('active', m === mod));
    const title = mod.dataset.title || name;
    $('topTitle').textContent = title; document.title = title === 'Accueil' ? 'C’est la folie' : title + ' – C’est la folie';
    const moved = document.body.dataset.tab !== name;
    document.body.dataset.tab = root.dataset.tab = name; remember();   // data-tab choisit l'ambiance (voir styles.css)
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--fond').trim();
    if (push) window.scrollTo(0, 0);
    if (moved) dispatchEvent(new Event('tabchange'));   // les jeux ouvrent ou ferment leur connexion
  }

  // ----- la boîte s'ouvre -----
  // Deux copies de la pile, coupées sous le couvercle, glissent hors de l'écran ; le jeu est déjà affiché derrière.
  // Rien que des déplacements (transform) : la carte graphique s'en charge, même si le jeu se prépare en même temps.
  let menage = null;
  function coupe(b) {
    const q = b.getBoundingClientRect(), h = home.getBoundingClientRect(), H = innerHeight;
    const y = Math.round(Math.min(H, Math.max(0, q.bottom - (b.classList.contains('encours') ? 36 : b.dataset.go === 'vote' ? q.height * .7 : 6))));
    return { y, H, parts: [`inset(0 0 ${H - y}px)`, `inset(${y}px 0 0)`].map(clip => {
      const d = document.createElement('div'), c = home.cloneNode(true);
      d.className = 'm-moitie'; d.style.clipPath = clip; d.setAttribute('aria-hidden', 'true'); d.inert = true;
      c.removeAttribute('id'); c.className = 'home m-copie'; c.style.cssText = `left:${h.left}px;top:${h.top}px;width:${h.width}px;height:${h.height}px`;
      d.append(c); return d;
    }) };
  }
  function glisse({ y, H, parts }, ouvre, fin, dejaPris = 0) {   // téléphone lent : le temps de préparation est pris sur l'animation
    const ms = Math.max(160, (ouvre ? 280 : 210) - dejaPris), out = [-y - 8, H - y + 8];
    root.classList.add('m-anim');
    document.body.append(...parts);
    parts.forEach((d, i) => {
      const k = [{ transform: 'none' }, { transform: `translateY(${out[i]}px)` }];
      d.animate(ouvre ? k : k.reverse(), { duration: ms, easing: ouvre ? 'cubic-bezier(.4,0,.15,1)' : 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
    });
    const t = setTimeout(() => menage && menage(), ms + 20);
    menage = () => { menage = null; clearTimeout(t); parts.forEach(d => d.remove()); if (fin) fin(); root.classList.remove('m-anim'); };
  }
  const bouge = () => !calm.matches && !document.hidden && !!document.body.animate;

  let retour = 0;   // la flèche a demandé un retour en arrière, le navigateur ne l'a pas encore fait
  function ouvrir(b) {
    if (menage || Date.now() < retour) return;
    const t = performance.now();
    root.classList.remove('pose');
    const c = bouge() && coupe(b);
    history.pushState({ jeu: 1 }, '', '#' + b.dataset.go);   // le geste Retour ramène au menu
    show(b.dataset.go, true);
    if (c) glisse(c, true, null, performance.now() - t);
    const mod = document.querySelector('.module.active'); mod.tabIndex = -1; mod.focus({ preventScroll: true });   // le lecteur d'écran repart du jeu
  }
  function fermer() {
    if (menage) menage();
    const de = document.body.dataset.tab, b = home.querySelector(`[data-go="${de}"]`), fond = getComputedStyle(root).getPropertyValue('--fond');
    show('accueil', true);
    if (b && bouge()) {
      const v = document.createElement('div'); v.className = 'm-vide'; v.style.background = fond; document.body.append(v);
      glisse(coupe(b), false, () => v.remove());
    }
    if (b) b.focus({ preventScroll: true });
    if (history.state && history.state.jeu) { retour = Date.now() + 500; history.back(); }
    else history.replaceState(null, '', '#accueil');
  }
  // les jeux réécrivent l'adresse (code de la partie) sans connaître cette marque : elle est gardée
  const replace = history.replaceState.bind(history);
  history.replaceState = (s, t, u) => replace(s || history.state, t, u);

  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => ouvrir(b));
  // la flèche remonte d'un cran dans les réglages, sinon elle revient aux jeux (la partie en cours reste ouverte)
  $('homeB').onclick = () => { const up = document.querySelector('.module.active .lg-back.up, #mod-mw.active .mw-back, #mod-anime.active[data-sub="uc"] .mw-back'); up ? up.click() : fermer(); };
  // l'adresse peut contenir une précision après « / » (ex. #mw/ABCD = rejoindre la partie ABCD)
  const tabOf = () => { try { return decodeURIComponent(location.hash.slice(1)).split('/')[0]; } catch { return ''; } };
  // geste Retour, lien : sans animation, le téléphone joue déjà la sienne
  addEventListener('popstate', () => { retour = 0; });
  addEventListener('hashchange', () => { retour = 0; const t = tabOf() || 'accueil'; if (t === document.body.dataset.tab) return; if (menage) menage(); show(t, true); });
  addEventListener('pageshow', e => { if (e.persisted && onTabNow('accueil')) entrouvrir(); });
  const t0 = tabOf() || recall() || 'accueil';
  show(t0);
  if (document.body.dataset.tab === 'accueil') setTimeout(() => root.classList.remove('pose'), 1300);
  else {
    root.classList.remove('pose');
    // arrivée directe dans un jeu (invitation, reprise) : on glisse le menu dessous, pour que Retour n'éjecte pas du site
    if (!(history.state && history.state.jeu)) { const ici = tabOf() ? location.hash : '#' + t0; replace(null, '', '#accueil'); history.pushState({ jeu: 1 }, '', ici); }
  }
  // les polices des jeux arrivent pendant qu'on lit le menu
  addEventListener('load', () => setTimeout(() => { if (document.fonts) ['Lilita One', 'Archivo Black', 'Bangers', 'Almendra', 'Alfa Slab One', 'Nunito'].forEach(f => document.fonts.load('700 1em "' + f + '"').catch(() => {})); }, 400));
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
function deadRoom(code, at) { return !/^\d{4}$/.test(code || '') || (at > 0 && Date.now() - at > 12 * 3600e3); }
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

// Images d'un jeu gardées d'avance dans le téléphone dès qu'on l'ouvre (voir sw.js) : aucune ne manque en pleine partie
function precharge(tab, images) {
  let fait = !('serviceWorker' in navigator) || !!(navigator.connection && navigator.connection.saveData);
  const go = () => { if (fait || document.body.dataset.tab !== tab) return; fait = true; navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage({ images })).catch(() => {}); };
  addEventListener('tabchange', go); setTimeout(go, 1500);
}
