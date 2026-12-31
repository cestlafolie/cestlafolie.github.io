// ===== Module : tirage au sort (grille lumineuse), partagé entre tous les téléphones =====
// - Chaque téléphone envoie ses modifications une par une (« ajouter Ana ») via un serveur public. Tous les appliquent dans
//   l'ordre du serveur : même si plusieurs personnes modifient en même temps, rien ne se perd et tout le monde
//   arrive au même résultat. La liste complète est jointe (s), pour ceux qui arrivent en cours de route.
// - Un tirage envoie la séquence de la lumière + le résultat : l'animation se joue en même temps partout.
// - Chaque téléphone garde une copie locale. Le serveur oublie les messages après 12 h : si le serveur
//   n'a plus rien, la copie locale est renvoyée automatiquement.
// - Deux téléphones tirent en même temps : le dernier reçu par le serveur compte, et la personne tirée par l'autre revient dans la liste.
// - Le hasard vient de crypto.getRandomValues (pas de Math.random).
(() => {
precharge('roue', ['img/tirage/rideau.webp', 'img/tirage/chapeau.webp']);
const TOPIC = 'cestlafolie-tirage-521wwesyqhkkvh4u';
const KEY = 'roue_v1';
const PALETTE = ['#ff4d6d', '#ffb703', '#3a86ff', '#06d6a0', '#a56bff', '#fb5607', '#00bbf9', '#f15bb5'];
const TEAM = ['#ff4d6d', '#06d6a0', '#3a86ff', '#ffb703', '#a56bff', '#ff7a1a', '#ffffff', '#f58fd0'];
const TEAM_N = ['Les Rouges', 'Les Verts', 'Les Bleus', 'Les Jaunes', 'Les Violets', 'Les Oranges', 'Les Blancs', 'Les Roses'];
const MAX = 40, MAX_BYTES = 3800;   // le serveur limite un message à 4 Ko

let st = load(), running = false;     // st : ce qui est affiché
let cur = null;                       // état confirmé par le serveur (null = rien reçu)
const done = new Set();               // modifications déjà appliquées
const waiting = new Map();            // nos envois pas encore revenus du serveur : id → { op, msg, failed }
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- état local
function blank() { return { players: [], mode: 'solo', teams: 2, par: 0, remove: false, last: null }; }
function sanitize(o) {
  const s = blank();
  if (o && Array.isArray(o.players)) s.players = o.players.filter(p => p && typeof p.name === 'string' && p.name.trim()).slice(0, MAX)
    .map(p => ({ name: p.name.slice(0, 24), out: !!p.out }));
  if (o && (o.mode === 'solo' || o.mode === 'teams')) s.mode = o.mode;
  if (o && Number.isInteger(o.teams)) s.teams = Math.max(2, Math.min(8, o.teams));
  if (o && Number.isInteger(o.par)) s.par = Math.max(0, Math.min(MAX, o.par));   // personnes par équipe ; 0 = c'est le nombre d'équipes qui commande
  if (o) s.remove = !!o.remove;
  if (o && o.last && o.last.type === 'solo' && typeof o.last.name === 'string') s.last = { type: 'solo', name: o.last.name, out: !!o.last.out };
  if (o && o.last && o.last.type === 'teams' && Array.isArray(o.last.teams)) s.last = { type: 'teams', teams: o.last.teams.filter(Array.isArray).map(t => t.filter(n => typeof n === 'string')) };
  if (s.last) for (const k of ['id', 'base']) if (typeof o.last[k] === 'string') s.last[k] = o.last[k].slice(0, 20);
  return s;
}
function load() { try { return sanitize(JSON.parse(localStorage.getItem(KEY))); } catch { return blank(); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} }

const rnd = n => { // entier aléatoire uniforme dans [0, n)
  const lim = Math.floor(0x100000000 / n) * n, a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % n;
};
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const active = () => st.players.filter(p => !p.out);
const colorOf = p => PALETTE[Math.max(0, st.players.findIndex(q => q.name === p.name)) % PALETTE.length];
const clone = o => JSON.parse(JSON.stringify(o));

// ---- partage en direct
function setSync(state) {
  const el = $('rSync'); el.className = 'r-sync ' + state;
  el.lastElementChild.textContent = state === 'on' ? '' : state === 'offline' ? 'Hors ligne : la liste reste sur ce téléphone' : 'Connexion…';
}
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const OPS = {
  add: (s, o) => { if (typeof o.name === 'string' && s.players.length < MAX && !s.players.some(p => same(p.name, o.name))) s.players.push({ name: o.name, out: false }); },
  del: (s, o) => { s.players = s.players.filter(p => p.name !== o.name); },
  out: (s, o) => { const p = s.players.find(x => x.name === o.name); if (p) p.out = !!o.v; },
  mode: (s, o) => { s.mode = o.v; }, remove: (s, o) => { s.remove = !!o.v; }, teams: (s, o) => { s.teams = o.v; s.par = 0; }, par: (s, o) => { s.par = o.v; },
  back: s => { s.players.forEach(p => p.out = false); },
  clear: s => { s.players = []; s.last = null; },
  draw: (s, o) => {   // base : le tirage que voyait celui qui a lancé. Deux tirages de même base se sont croisés
    const p = s.last, l = o.last; if (!l) return;
    if (p && p.out && l.base !== undefined && l.base === p.base) OPS.out(s, { name: p.name, v: false });
    s.last = { ...l, out: !!o.out }; if (o.out) OPS.out(s, { name: o.out, v: true });
  },
  set: (s, o) => Object.assign(s, o.s),   // liste entière : seulement sur ce téléphone, le message envoyé est « state »
};
const key = l => l ? l.type + (l.name || JSON.stringify(l.teams)) : '';   // deux résultats identiques ?
function applyOp(s, op) { const n = clone(s); if (op && Object.hasOwn(OPS, op.t)) OPS[op.t](n, op); return sanitize(n); }
// affichage = état confirmé + nos modifications en route
function refresh() {
  if (running) return;                                       // pendant l'animation, rien ne bouge ; on se met à jour à la fin
  const seen = key(st.last); st = latest(); save(); renderAll();
  // deux prénoms échangés ailleurs : les équipes affichées ici suivent
  if (!$('rFlood').hidden && st.last && st.last.type === 'teams' && $('rFlood').dataset.type === 'teams' && key(st.last) !== seen) openFlood(st.last, null, -1, true);
}
function latest() { let s = cur || st; if (cur) waiting.forEach(w => { s = applyOp(s, w.op); }); return s; }
const newId = () => Date.now().toString(36) + rnd(1e6).toString(36);
function post(id) {
  const w = waiting.get(id); w.failed = false;
  live.publish(w.msg).catch(e => { w.failed = true; netFail(e); });
}
// tirage fait pendant que ce téléphone était verrouillé ou fermé : au retour, le résultat s'affiche tout seul, une fois
let rateT = null, vuRes = ''; try { vuRes = localStorage.getItem('roue_vu') || ''; } catch {}
const montrerRate = () => { if (!running && st.last && $('rFlood').hidden && key(st.last) !== vuRes && onTabNow('roue')) openFlood(st.last, null, left(st, st.last)); };
const live = roomTopic(TOPIC, {
  seul3: true,
  active: () => onTabNow('roue'),
  onStatus: s => { setSync(s); if (s === 'on') waiting.forEach((w, id) => { if (w.failed) post(id); }); },
  onReady: () => { if (!cur && st.players.length) live.publish({ k: 'state', r: 1, s: st }).catch(netFail); },   // le serveur a oublié : on renvoie la copie locale (r : un rappel)
  onMessage: (d, m, ready) => {
    if (!d.s || !['op', 'state', 'draw'].includes(d.k)) return;
    if (d.id) { if (done.has(d.id)) return; done.add(d.id); }   // reçu deux fois
    if (d.r && cur) return;   // un rappel arrivé après un vrai ajout n'efface rien : tous les téléphones voient le même ordre, donc la même liste
    const own = waiting.delete(d.id);
    cur = cur && d.op ? applyOp(cur, d.op) : sanitize(d.s);
    if (d.k === 'draw' && !own && ready && !running && Array.isArray(d.seq) && m.time > heure() / 1000 - 20)
      playDraw(d.seq.filter(Number.isInteger), d.op || {});
    else { refresh(); if (d.k === 'draw' && !own && m.time > heure() / 1000 - 180) { clearTimeout(rateT); rateT = setTimeout(montrerRate, 400); } }
  },
});
function send(op, extra) {   // extra : le tirage (séquence de la lumière)
  const id = newId(), msg = Object.assign({ k: 'op', id, op, s: applyOp(st, op) }, extra);
  if (new TextEncoder().encode(JSON.stringify(msg)).length > MAX_BYTES) { toast('Liste trop longue pour être partagée'); return false; }
  waiting.set(id, { op, msg }); post(id);
  return true;
}
function commit(op) { if (!send(op, op.t === 'set' ? { k: 'state', op: undefined } : null)) return; undo = null; st = applyOp(st, op); save(); renderAll(); }
let undo = null;   // ce qu'on vient d'enlever sur ce téléphone : { txt, op }

// ---- grille : la seule liste de joueurs. Les absents du tirage sont à la fin, hors de cells()
const pen = document.createElement('canvas').getContext('2d');
function fit(name, width, max, min) {   // taille qui fait tenir le mot le plus long sur une ligne
  pen.font = '700 100px -apple-system,BlinkMacSystemFont,Inter,"Segoe UI",Roboto,sans-serif';
  return Math.max(min, Math.min(max, width / Math.max(...name.replace(/-/g, '- ').split(/\s+/).map(x => pen.measureText(x).width)) * 100));
}
let known = null;   // prénoms déjà affichés : les nouveaux arrivent en bondissant
function drawGrid() {
  const grid = $('rGrid'), n = st.players.length, small = innerWidth < 350, edit = $('mod-roue').classList.contains('edit');
  grid.innerHTML = '';
  const cols = n <= 4 ? 2 : n <= 9 || (small && n <= 27) ? 3 : n <= 32 ? 4 : 5, inner = ((grid.clientWidth || innerWidth - 32) - 8 * (cols - 1)) / cols - 14;
  grid.style.setProperty('--cols', cols); grid.style.setProperty('--rows', Math.ceil(active().length / cols) || 1);
  grid.style.setProperty('--hmax', n <= 4 ? '120px' : '170px');   // peu de joueurs = clignotement rapide : on garde des cases petites
  grid.dataset.size = n <= 9 ? 'l' : n <= 16 ? 'm' : 's';
  if (!n) {
    const box = document.createElement('div'), e = document.createElement('p'), old = elsewhere(); box.className = 'r-empty';
    e.textContent = 'Écris les prénoms, séparés par des virgules. Chacun peut aussi en ajouter depuis son téléphone.'; box.append(e);
    if (old.length && !undo) {
      const b = document.createElement('button'); b.className = 'r-link'; b.textContent = 'Reprendre ' + (old.length > 4 ? old.slice(0, 3).join(', ') + ' et ' + (old.length - 3) + ' autres' : old.slice(0, -1).join(', ') + ' et ' + old[old.length - 1]);
      b.onclick = () => commit({ t: 'set', s: { ...clone(st), players: old.map(name => ({ name, out: false })) } }); box.append(b);
    }
    grid.append(box);
  }
  // une personne mise de côté garde sa place : on la remet en touchant au même endroit
  st.players.forEach(p => {
    const c = document.createElement('button'); c.className = 'r-cell' + (p.out ? ' out' : '') + (known && !known.has(p.name) ? ' neuf' : ''); c.textContent = p.name;
    if (edit) c.setAttribute('aria-label', 'Supprimer ' + p.name); else c.setAttribute('aria-pressed', !p.out);
    c.style.setProperty('--c', colorOf(p)); c.style.setProperty('--s', fit(p.name, inner, n <= 9 ? 23 : n <= 16 ? 19 : 17, 12) + 'px');
    c.onclick = () => {
      if (running) return; const i = st.players.findIndex(q => q.name === p.name);
      if (!edit) { hinted(); return commit({ t: 'out', name: p.name, v: !p.out }); }
      commit({ t: 'del', name: p.name }); undo = { txt: 'Remettre ' + p.name, op: { t: 'add', name: p.name } }; renderPlayers(); if (!st.players.length) drawGrid();
      const next = $('rGrid').children[Math.min(i, st.players.length - 1)]; if (next && next.focus) next.focus({ preventScroll: true });
    };
    grid.appendChild(c);
  });
  known = new Set(st.players.map(p => p.name));
}
// prénoms déjà tapés sur ce téléphone pour un autre jeu : on propose la plus longue liste
function elsewhere() {
  let best = [];
  for (const k of ['mw_local', 'an_local', 'lg_v1']) try {
    const l = JSON.parse(localStorage.getItem(k)).players.filter(n => typeof n === 'string' && n.trim()).map(n => n.trim().slice(0, 24)).filter((n, i, a) => a.findIndex(x => same(x, n)) === i).slice(0, MAX);
    if (l.length > Math.max(1, best.length)) best = l;
  } catch {}
  return best;
}
let help = true; try { help = !localStorage.getItem('roue_aide'); } catch {}
function hinted() { if (help) { help = false; try { localStorage.setItem('roue_aide', '1'); } catch {} } }
const cells = () => [...$('rGrid').querySelectorAll('.r-cell:not(.out)')];

// ---- séquence de la lumière (calculée par celui qui lance, rejouée par tous)
// La lumière court au hasard, puis repasse une dernière fois sur chaque case : quand elle la quitte pour de bon, la case
// s'éteint. Les deux dernières se la disputent, et le nombre d'allers-retours est tiré au sort aussi.
function makeSeq(target, n) {
  if (n <= 1) return [target];
  const seq = [], go = i => { if (i !== seq[seq.length - 1]) seq.push(i); };
  const others = shuffle([...Array(n).keys()].filter(i => i !== target)), rival = others.pop();
  for (let k = Math.max(6, 22 - n); k > 0; k--) go(rnd(n));
  others.forEach(go);
  for (let k = 3 + rnd(4); k >= 0; k--) go(k % 2 ? rival : target);
  return seq;
}
async function chase(seq, last) {
  const cs = cells(), n = cs.length, names = active().map(p => p.name), teams = last && last.type === 'teams' ? last.teams : null;
  if (!n) return;
  const team = i => { const t = teams.findIndex(x => x.includes(names[i])); if (t >= 0) { cs[i].style.setProperty('--c', TEAM[t % 8]); cs[i].classList.add('lit'); } };
  if (reduce()) { if (!teams && cs[seq[seq.length - 1]]) cs[seq[seq.length - 1]].classList.add('hot'); await wait(400); return; }
  if (teams) cs.forEach(c => c.style.setProperty('--c', '#a9d3ce'));   // sans équipe : pas de couleur
  let prev = -1;
  for (let s = 0; s < seq.length; s++) {
    const i = seq[s] % n;
    if (teams) team(i);                             // équipes : la case touchée prend la couleur de son équipe
    else {
      if (prev >= 0) { cs[prev].classList.remove('hot'); if (seq.indexOf(prev, s) < 0) cs[prev].classList.add('nuit'); }
      cs[i].classList.add('hot'); prev = i;
    }
    if (s % 2 === 0) buzz(4);
    const left = seq.length - s;                    // ralentit sur la fin
    await wait(left > 10 ? 70 : 70 + (10 - left) * (10 - left) * 5.5);
  }
  if (teams) { cs.forEach((c, i) => team(i)); await wait(350); }
}

// ---- jouer un tirage (le sien ou celui reçu d'un autre téléphone)
const left = (s, l) => l.type === 'solo' && s.players.some(p => p.name === l.name && p.out) ? s.players.filter(p => !p.out).length : -1;
async function playDraw(seq, op) {
  let last = op.last; const stage = $('rStage');
  running = true; undo = null; closeFlood(); if (onTabNow('roue') && document.activeElement) document.activeElement.blur();
  $('mod-roue').classList.remove('edit'); renderControls();
  stage.classList.add('running');
  await chase(seq, last);
  // deux téléphones ont lancé en même temps : tout le monde affiche le dernier tirage reçu par le serveur
  let from = null, now = cur ? latest() : applyOp(st, op); if (last && now.last) last = now.last;
  if (last && last.type === 'solo') {
    const cs = cells(), k = active().findIndex(p => p.name === last.name);
    cs.forEach((c, i) => { c.classList.remove('nuit'); c.classList.toggle('hot', i === k); });
    stage.classList.add('end'); from = cs[k];              // tout s'éteint sauf la case tirée
    await wait(reduce() ? 0 : 600);
  }
  buzz([18, 50, 18]);
  if (last) openFlood(last, from, left(now, last));
  await wait(reduce() ? 0 : 600);                          // la couleur couvre l'écran, puis la grille se met à jour dessous
  stage.classList.remove('running', 'end');
  running = false; refresh();
  if (cur && last && st.last && key(st.last) !== key(last) && !$('rFlood').hidden) openFlood(st.last, null, left(st, st.last));
}

// ---- résultat : l'écran entier prend la couleur de la personne tirée, ou se partage entre les équipes
let picked = null, shown = null;   // équipes : le premier des deux prénoms à échanger ; le résultat affiché
function openFlood(last, from, left, still) {   // still : déjà à l'écran, on change sans rejouer l'arrivée
  vuRes = key(last); try { localStorage.setItem('roue_vu', vuRes); } catch {}
  const f = $('rFlood'), box = $('rFloodIn'), solo = last.type === 'solo'; let color = '#03211e';
  box.innerHTML = ''; f.dataset.type = last.type; f.classList.toggle('fixe', !!still); f.hidden = false; picked = null; shown = last; $('rTip').hidden = solo;
  again = solo && left >= 0 && left < 2 ? 'back' : 'draw';
  $('rAgain').textContent = again === 'back' ? 'Tout remettre' : solo ? 'Relancer' : 'Refaire';
  $('rClose').textContent = solo ? 'Voir la liste' : 'Fermer';
  if (solo) {
    const p = st.players.find(x => x.name === last.name), q = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    color = p ? colorOf(p) : '#ffd21f';
    f.style.setProperty('--wc', color); f.style.setProperty('--x', q.left + q.width / 2 + 'px'); f.style.setProperty('--y', q.top + q.height / 2 + 'px');
    const b = document.createElement('b'); b.textContent = last.name; b.style.setProperty('--s', fit(last.name, innerWidth - 84, innerHeight * .2, 28) + 'px'); box.append(b);
    const rest = left === 1 && active().find(x => x.name !== last.name);
    if (left >= 0) { const s = document.createElement('p'); s.textContent = left > 1 ? 'Encore ' + left + ' personnes à tirer' : rest ? 'Il ne reste que ' + rest.name : 'Tout le monde est passé'; box.append(s); }
  } else {
    const n = last.teams.length; f.style.setProperty('--n', n); f.style.setProperty('--tc', n > 4 ? 2 : 1);
    $('rTip').textContent = TIP;
    last.teams.forEach((team, i) => {
      const d = document.createElement('div'), h = document.createElement('small'), l = document.createElement('span'); d.className = 'r-band';
      d.style.setProperty('--c', TEAM[i % 8]); d.style.setProperty('--i', i); h.textContent = TEAM_N[i % 8];
      team.forEach((name, j) => { const e = document.createElement('button'); e.textContent = name; e.onclick = () => pick(e, i, j); l.append(e); });
      d.append(h, l); box.append(d);
    });
    for (let s = 46; s >= 12; s--) { box.style.setProperty('--s', s + 'px'); if ([...box.children].every(d => d.scrollHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth)) break; }
  }
  if (onTabNow('roue')) document.querySelector('meta[name=theme-color]').content = color;
}
// échanger deux prénoms d'équipes différentes, pour tout le monde
const TIP = 'Pour échanger, touche deux prénoms';
function pick(el, t, i) {
  if (key(st.last) !== key(shown)) {   // un autre téléphone a changé ou effacé ce résultat pendant qu'on le regardait
    const l = st.last; toast('Les équipes viennent de changer'); return l && l.type === 'teams' ? openFlood(l, null, -1, true) : closeFlood();
  }
  if (picked) picked.el.classList.remove('pris');
  if (!picked || picked.t === t) {
    const off = picked && picked.i === i; picked = off ? null : { el, t, i }; if (!off) el.classList.add('pris');
    $('rTip').textContent = off ? TIP : 'Échanger ' + el.textContent + ' avec…'; return;
  }
  const teams = clone(st.last.teams), a = picked; [teams[a.t][a.i], teams[t][i]] = [teams[t][i], teams[a.t][a.i]];
  buzz(12); commit({ t: 'draw', last: { type: 'teams', teams, id: newId(), base: st.last.id || '' } }); openFlood(st.last, null, -1, true);
}
let again = 'draw';
function closeFlood() { $('rFlood').hidden = true; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--fond').trim(); }

function renderPlayers() {
  const l = st.last, n = st.players.length, edit = $('mod-roue').classList.contains('edit') && n > 0, out = st.players.some(p => p.out);
  $('mod-roue').classList.toggle('edit', edit);
  $('rLast').textContent = undo ? undo.txt : edit || !l || (l.type === 'solo') !== (st.mode === 'solo') ? '' : 'Revoir ' + (l.type === 'solo' ? l.name : 'les équipes');
  $('rHelp').hidden = !help || edit || out || n < 3 || !!$('rLast').textContent;
  $('rBack').hidden = edit || !out || active().length < 2;   // à moins de 2, c'est le gros bouton qui le propose
  $('rClear').hidden = !edit;
  $('rEdit').hidden = !n; $('rEdit').textContent = edit ? 'Terminé' : 'Modifier';
}

// combien d'équipes ? Soit on l'a choisi, soit on a choisi le nombre de personnes : on prend alors le nombre d'équipes qui s'en
// approche le plus, sans laisser quelqu'un tout seul. Les équipes ont toujours la même taille, à une personne près
function nbEquipes(n, par) {
  const borne = k => Math.max(2, Math.min(k, 8, Math.max(2, n)));
  if (!par) return borne(st.teams);
  const k = borne(Math.round(n / par)); return k > 2 && par > 1 && Math.floor(n / k) < 2 ? k - 1 : k;
}
const parMin = n => { let p = 1; while (p < n && Math.round(n / p) > 8) p++; return n > 3 ? Math.max(2, p) : 1; }, parMax = n => Math.max(1, Math.ceil(n / 2));
const parEquipe = n => st.par ? Math.max(parMin(n), Math.min(st.par, parMax(n))) : Math.max(1, Math.round(n / nbEquipes(n)));
function renderControls() {
  document.querySelectorAll('.r-mode-b').forEach(b => { const on = b.dataset.mode === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('mod-roue').dataset.mode = st.mode;
  $('rRemove').checked = st.remove;
  const n = active().length, p = parEquipe(n), k = nbEquipes(n, st.par && p), each = Math.floor(n / k), plus = n % k;
  $('rTeamN').textContent = k;
  $('rParN').textContent = p; $('rParMinus').disabled = p <= parMin(n); $('rParPlus').disabled = p >= parMax(n);
  const de = (q, t) => q + (q > 1 ? ' équipes de ' : ' équipe de ') + t;   // ce que ça donnera vraiment
  $('rTeamRes').textContent = n < k ? '' : plus ? de(plus, each + 1) + ' et ' + de(k - plus, each) : de(k, each);
  $('rTeamMinus').disabled = k <= 2; $('rTeamPlus').disabled = k >= Math.min(8, n);
  const stuck = n < 2 && st.players.length >= 2;   // assez de prénoms, mais trop de gens de côté
  $('rFoot').hidden = !st.players.length; $('mod-roue').classList.toggle('court', n < 2);
  $('rSpin').textContent = stuck ? 'Remettre tout le monde' : n < 2 ? 'Encore un prénom' : st.mode === 'solo' ? 'Tirer une personne' : 'Former les équipes';
  $('rSpin').disabled = running || (n < 2 && !stuck);
}
function renderAll() { if (!running) drawGrid(); renderPlayers(); renderControls(); }

// ---- actions
$('rAdd').onsubmit = e => {
  e.preventDefault(); if (running) return;
  const inp = $('rName'), names = inp.value.split(/[,;\n]/).map(x => x.trim().replace(/\s+/g, ' ').slice(0, 24)).filter(Boolean), twice = [];
  inp.focus({ preventScroll: true });   // le clavier reste ouvert pour le prénom suivant
  if (!names.length) return;
  inp.value = ''; buzz(8);
  for (const name of names) {
    if (st.players.length >= MAX) { toast('Maximum ' + MAX + ' joueurs'); break; }
    if (st.players.some(p => same(p.name, name))) twice.push(name); else commit({ t: 'add', name });
  }
  if (twice.length) toast(twice.length > 1 ? twice.join(', ') + ' : déjà dans la liste' : twice[0] + ' est déjà dans la liste');
};
document.querySelectorAll('.r-mode-b').forEach(b => b.onclick = () => { if (running || st.mode === b.dataset.mode) return; commit({ t: 'mode', v: b.dataset.mode }); });
$('rRemove').onchange = e => { if (running) { e.target.checked = st.remove; return; } commit({ t: 'remove', v: e.target.checked }); };
$('rTeamMinus').onclick = () => { if (running) return; const n = active().length; commit({ t: 'teams', v: Math.max(2, nbEquipes(n, st.par && parEquipe(n)) - 1) }); };
$('rTeamPlus').onclick = () => { if (running) return; const n = active().length; commit({ t: 'teams', v: Math.min(8, Math.max(2, n), nbEquipes(n, st.par && parEquipe(n)) + 1) }); };
$('rParMinus').onclick = () => { if (running) return; const n = active().length; commit({ t: 'par', v: Math.max(parMin(n), parEquipe(n) - 1) }); };
$('rParPlus').onclick = () => { if (running) return; const n = active().length; commit({ t: 'par', v: Math.min(parMax(n), parEquipe(n) + 1) }); };
$('rBack').onclick = () => { if (running) return; commit({ t: 'back' }); };
$('rClear').onclick = () => {
  if (running) return; const old = clone(st), n = old.players.length;
  commit({ t: 'clear' }); undo = { txt: n > 1 ? 'Annuler, remettre les ' + n + ' prénoms' : 'Remettre ' + old.players[0].name, op: { t: 'set', s: old } }; renderAll();
};

$('rSpin').onclick = () => {
  const list = active(), n = list.length;
  if (running) return;
  if (n < 2) return st.players.length > 1 ? commit({ t: 'back' }) : undefined;
  let seq, op; const mark = { id: newId(), base: (st.last && st.last.id) || '' };
  if (st.mode === 'solo') {
    const w = rnd(n), name = list[w].name; seq = makeSeq(w, n);
    op = { t: 'draw', last: { type: 'solo', name, ...mark }, out: st.remove ? name : null };
  } else {
    const k = nbEquipes(n, st.par && parEquipe(n)), teams = Array.from({ length: k }, () => []);
    seq = shuffle([...Array(n).keys()]);
    shuffle(list).forEach((p, idx) => teams[idx % k].push(p.name));
    op = { t: 'draw', last: { type: 'teams', teams, ...mark } };
  }
  if (!send(op, { k: 'draw', seq })) return;
  buzz(10);
  playDraw(seq, op);
};
$('rEdit').onclick = () => { $('mod-roue').classList.toggle('edit'); renderAll(); };
$('rLast').onclick = () => { if (running) return; if (undo) return commit(undo.op); if (st.last) openFlood(st.last, $('rLast'), -1); };
$('rAgain').onclick = () => { closeFlood(); if (again === 'back') commit({ t: 'back' }); else $('rSpin').click(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('rFlood').hidden) closeFlood(); });
$('rClose').onclick = closeFlood;

setSync('wait');
renderAll();
if (document.fonts) document.fonts.load('400 20px "Lilita One"').then(() => { if (!running) drawGrid(); }).catch(() => {});
})();
