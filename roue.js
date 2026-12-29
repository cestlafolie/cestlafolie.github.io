// ===== Module : tirage au sort (grille lumineuse), partagé entre tous les téléphones =====
// - Chaque téléphone envoie ses modifications une par une (« ajouter Ana ») via un serveur public. Tous les appliquent dans
//   l'ordre du serveur : même si plusieurs personnes modifient en même temps, rien ne se perd et tout le monde
//   arrive au même résultat. La liste complète est jointe (s), pour ceux qui arrivent en cours de route.
// - Un tirage envoie la séquence de la lumière + le résultat : l'animation se joue en même temps partout.
// - Chaque téléphone garde une copie locale. Le serveur oublie les messages après 12 h : si le serveur
//   n'a plus rien, la copie locale est renvoyée automatiquement.
// - Le hasard vient de crypto.getRandomValues (pas de Math.random).
(() => {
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
function blank() { return { players: [], mode: 'solo', teams: 2, remove: false, last: null }; }
function sanitize(o) {
  const s = blank();
  if (o && Array.isArray(o.players)) s.players = o.players.filter(p => p && typeof p.name === 'string' && p.name.trim()).slice(0, MAX)
    .map(p => ({ name: p.name.slice(0, 24), out: !!p.out }));
  if (o && (o.mode === 'solo' || o.mode === 'teams')) s.mode = o.mode;
  if (o && Number.isInteger(o.teams)) s.teams = Math.max(2, Math.min(8, o.teams));
  if (o) s.remove = !!o.remove;
  if (o && o.last && o.last.type === 'solo' && typeof o.last.name === 'string') s.last = { type: 'solo', name: o.last.name };
  if (o && o.last && o.last.type === 'teams' && Array.isArray(o.last.teams)) s.last = { type: 'teams', teams: o.last.teams.filter(Array.isArray).map(t => t.filter(n => typeof n === 'string')) };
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
  mode: (s, o) => { s.mode = o.v; }, remove: (s, o) => { s.remove = !!o.v; }, teams: (s, o) => { s.teams = o.v; },
  back: s => { s.players.forEach(p => p.out = false); },
  clear: s => { s.players = []; s.last = null; },
  draw: (s, o) => { s.last = o.last; if (o.out) OPS.out(s, { name: o.out, v: true }); },
};
function applyOp(s, op) { const n = clone(s); if (op && Object.hasOwn(OPS, op.t)) OPS[op.t](n, op); return sanitize(n); }
// affichage = état confirmé + nos modifications en route
function refresh() {
  if (running) return;                                       // pendant l'animation, rien ne bouge ; on se met à jour à la fin
  st = latest(); save(); renderAll();
}
function latest() { let s = cur || st; if (cur) waiting.forEach(w => { s = applyOp(s, w.op); }); return s; }
const newId = () => Date.now().toString(36) + rnd(1e6).toString(36);
function post(id) {
  const w = waiting.get(id); w.failed = false;
  live.publish(w.msg).catch(e => { w.failed = true; netFail(e); });
}
const live = liveTopic(TOPIC, {
  active: () => onTabNow('roue'),
  onStatus: s => { setSync(s); if (s === 'on') waiting.forEach((w, id) => { if (w.failed) post(id); }); },
  onReady: () => { if (!cur && st.players.length) live.publish({ k: 'state', s: st }).catch(netFail); },   // le serveur a oublié : on renvoie la copie locale
  onMessage: (d, m, ready) => {
    if (!d.s || !['op', 'state', 'draw'].includes(d.k)) return;
    if (d.id) { if (done.has(d.id)) return; done.add(d.id); }   // reçu deux fois
    const own = waiting.delete(d.id);
    cur = cur && d.op ? applyOp(cur, d.op) : sanitize(d.s);
    if (d.k === 'draw' && !own && ready && !running && Array.isArray(d.seq) && m.time > Date.now() / 1000 - 20)
      playDraw(d.seq.filter(Number.isInteger), d.op || {});
    else refresh();
  },
});
function send(op, extra) {   // extra : le tirage (séquence de la lumière)
  const id = newId(), msg = Object.assign({ k: 'op', id, op, s: applyOp(st, op) }, extra);
  if (new TextEncoder().encode(JSON.stringify(msg)).length > MAX_BYTES) { toast('Liste trop longue pour être partagée'); return false; }
  waiting.set(id, { op, msg }); post(id);
  return true;
}
function commit(op) { if (send(op)) { st = applyOp(st, op); save(); renderAll(); } }

// ---- grille : la seule liste de joueurs. Les absents du tirage sont à la fin, hors de cells()
const pen = document.createElement('canvas').getContext('2d');
function fit(name, width, max, min) {   // taille qui fait tenir le mot le plus long sur une ligne
  pen.font = '400 100px "Lilita One"';
  return Math.max(min, Math.min(max, width / Math.max(...name.replace(/-/g, '- ').split(/\s+/).map(x => pen.measureText(x).width)) * 100));
}
function drawGrid() {
  const grid = $('rGrid'), list = active(), n = st.players.length;
  grid.innerHTML = '';
  const cols = n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : 5, inner = ((grid.clientWidth || innerWidth - 32) - 8 * (cols - 1)) / cols - 14;
  grid.style.setProperty('--cols', cols); grid.style.setProperty('--rows', Math.ceil(list.length / cols) || 1);
  grid.style.setProperty('--hmax', n <= 4 ? '120px' : '170px');   // peu de joueurs = clignotement rapide : on garde des cases petites
  grid.dataset.size = n <= 9 ? 'l' : n <= 16 ? 'm' : 's';
  if (!n) { const e = document.createElement('p'); e.className = 'r-empty'; e.textContent = 'Chacun peut ajouter des prénoms depuis son téléphone.'; grid.appendChild(e); return; }
  [...list, ...st.players.filter(p => p.out)].forEach(p => {
    const c = document.createElement('button'); c.className = 'r-cell' + (p.out ? ' out' : ''); c.textContent = p.name;
    c.style.setProperty('--c', colorOf(p)); c.style.setProperty('--s', fit(p.name, inner, n <= 9 ? 23 : n <= 16 ? 19 : 16, 11) + 'px');
    c.onclick = () => { if (running) return; commit($('mod-roue').classList.contains('edit') ? { t: 'del', name: p.name } : { t: 'out', name: p.name, v: !p.out }); };
    grid.appendChild(c);
  });
}
const cells = () => [...$('rGrid').querySelectorAll('.r-cell:not(.out)')];

// ---- séquence de la lumière (calculée par celui qui lance, rejouée par tous)
function makeSeq(target, steps, n) {
  if (n <= 1) return [target];
  const seq = []; let pos = -1;
  for (let s = 0; s < steps; s++) {
    const last = s === steps - 1;
    let next = last ? target : rnd(n);
    if (!last && (next === pos || (s === steps - 2 && next === target))) next = (next + 1 + rnd(n - 1)) % n;
    seq.push(next); pos = next;
  }
  return seq;
}
async function chase(seq) {
  const cs = cells(), n = cs.length;
  if (!n) return;
  if (reduce() || seq.length === 1) { const c = cs[seq[seq.length - 1]]; if (c) c.classList.add('hot'); await wait(400); return; }
  let prev = null;
  for (let s = 0; s < seq.length; s++) {
    if (prev) prev.classList.remove('hot');
    const c = cs[seq[s] % n]; c.classList.add('hot'); prev = c;
    if (s % 2 === 0) buzz(4);
    const left = seq.length - s;                    // ralentit sur la fin
    await wait(left > 10 ? 70 : 70 + (10 - left) * (10 - left) * 5.5);
  }
}

// ---- jouer un tirage (le sien ou celui reçu d'un autre téléphone)
async function playDraw(seq, op) {
  let last = op.last; const stage = $('rStage');
  running = true; closeFlood(); if (onTabNow('roue') && document.activeElement) document.activeElement.blur();
  $('mod-roue').classList.remove('edit'); renderControls();
  stage.classList.add('running');
  await chase(seq);
  // deux téléphones ont lancé en même temps : tout le monde affiche le dernier tirage reçu par le serveur
  const left = (s, l) => l.type === 'solo' && s.players.some(p => p.name === l.name && p.out) ? s.players.filter(p => !p.out).length : -1;
  let from = null, now = cur ? latest() : applyOp(st, op); if (last && now.last) last = now.last;
  if (last && last.type === 'solo') {
    const cs = cells(), k = active().findIndex(p => p.name === last.name);
    cs.forEach((c, i) => c.classList.toggle('hot', i === k));
    stage.classList.add('end'); from = cs[k];              // tout s'éteint sauf la case tirée
    await wait(reduce() ? 0 : 600);
  }
  buzz([18, 50, 18]);
  if (last) openFlood(last, from, left(now, last));
  await wait(reduce() ? 0 : 600);                          // la couleur couvre l'écran, puis la grille se met à jour dessous
  stage.classList.remove('running', 'end');
  running = false; refresh();
  if (cur && last && st.last && JSON.stringify(st.last) !== JSON.stringify(last) && !$('rFlood').hidden) openFlood(st.last, null, left(st, st.last));
}

// ---- résultat : l'écran entier prend la couleur de la personne tirée, ou se partage entre les équipes
function openFlood(last, from, left) {
  const f = $('rFlood'), box = $('rFloodIn'), solo = last.type === 'solo'; let color = '#03211e';
  box.innerHTML = ''; f.dataset.type = last.type; f.hidden = false;
  $('rAgain').textContent = solo ? 'Relancer' : 'Refaire';
  $('rClose').textContent = solo ? 'Voir la liste' : 'Fermer';
  if (solo) {
    const p = st.players.find(x => x.name === last.name), q = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    color = p ? colorOf(p) : '#ffd21f';
    f.style.setProperty('--wc', color); f.style.setProperty('--x', q.left + q.width / 2 + 'px'); f.style.setProperty('--y', q.top + q.height / 2 + 'px');
    const b = document.createElement('b'); b.textContent = last.name; b.style.setProperty('--s', fit(last.name, innerWidth - 40, innerHeight * .34, 30) + 'px'); box.append(b);
    if (left >= 0) { const s = document.createElement('p'); s.textContent = left ? 'Sort du tirage. Il reste ' + left + (left > 1 ? ' personnes.' : ' personne.') : 'Sort du tirage. Tout le monde est passé.'; box.append(s); }
  } else {
    const n = last.teams.length; f.style.setProperty('--n', n); f.style.setProperty('--tc', n > 4 ? 2 : 1);
    last.teams.forEach((team, i) => {
      const d = document.createElement('div'), h = document.createElement('small'), l = document.createElement('span'); d.className = 'r-band';
      d.style.setProperty('--c', TEAM[i % 8]); d.style.setProperty('--i', i); h.textContent = TEAM_N[i % 8];
      team.forEach(name => { const e = document.createElement('em'); e.textContent = name; l.append(e); });
      d.append(h, l); box.append(d);
    });
    for (let s = 46; s >= 12; s -= 2) { box.style.setProperty('--s', s + 'px'); if ([...box.children].every(d => d.scrollHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth)) break; }
  }
  if (onTabNow('roue')) document.querySelector('meta[name=theme-color]').content = color;
}
function closeFlood() { $('rFlood').hidden = true; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--fond').trim(); }

function renderPlayers() {
  const l = st.last, edit = $('mod-roue').classList.contains('edit') && st.players.length > 0;
  $('mod-roue').classList.toggle('edit', edit);
  $('rLast').textContent = edit || !l || (l.type === 'solo') !== (st.mode === 'solo') ? '' : 'Revoir ' + (l.type === 'solo' ? l.name : 'les équipes');
  $('rBack').style.display = !edit && st.players.some(p => p.out) ? '' : 'none';
  $('rClear').style.display = edit ? '' : 'none';
  $('rEdit').style.display = st.players.length ? '' : 'none'; $('rEdit').textContent = edit ? 'Terminé' : 'Modifier';
}

function renderControls() {
  document.querySelectorAll('.r-mode-b').forEach(b => b.classList.toggle('on', b.dataset.mode === st.mode));
  $('mod-roue').dataset.mode = st.mode;
  $('rRemove').checked = st.remove;
  const n = active().length;
  const shown = Math.max(2, Math.min(st.teams, Math.max(2, n), 8));
  $('rTeamN').textContent = shown;
  $('rSpin').textContent = n < 2 ? 'Il faut au moins 2 prénoms' : st.mode === 'solo' ? 'Tirer une personne' : 'Former les équipes';
  $('rSpin').disabled = running || n < 2;
}
function renderAll() { if (!running) drawGrid(); renderPlayers(); renderControls(); }

// ---- actions
$('rAdd').onsubmit = e => {
  e.preventDefault();
  const inp = $('rName'), name = inp.value.trim().replace(/\s+/g, ' ').slice(0, 24);
  if (!name || running) return;
  if (st.players.length >= MAX) return toast('Maximum ' + MAX + ' joueurs');
  if (st.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return toast(name + ' est déjà dans la liste');
  inp.value = ''; buzz(8);
  commit({ t: 'add', name });
};
document.querySelectorAll('.r-mode-b').forEach(b => b.onclick = () => { if (running || st.mode === b.dataset.mode) return; commit({ t: 'mode', v: b.dataset.mode }); });
$('rRemove').onchange = e => { if (running) { e.target.checked = st.remove; return; } commit({ t: 'remove', v: e.target.checked }); };
$('rTeamMinus').onclick = () => { if (running) return; const t = Math.max(2, Math.min(st.teams, active().length, 8) - 1); commit({ t: 'teams', v: t }); };
$('rTeamPlus').onclick = () => { if (running) return; const t = Math.min(8, Math.max(2, active().length), Math.min(st.teams, 8) + 1); commit({ t: 'teams', v: t }); };
$('rBack').onclick = () => { if (running) return; commit({ t: 'back' }); };
$('rClear').onclick = () => { if (running || !confirm('Effacer toute la liste de joueurs, pour tout le monde ?')) return; commit({ t: 'clear' }); };

$('rSpin').onclick = () => {
  const list = active(), n = list.length;
  if (running || !n) return;
  let seq, op;
  if (st.mode === 'solo') {
    const w = rnd(n), name = list[w].name; seq = makeSeq(w, 26 + rnd(8), n);
    op = { t: 'draw', last: { type: 'solo', name }, out: st.remove ? name : null };
  } else {
    const k = Math.max(2, Math.min(st.teams, n, 8)), teams = Array.from({ length: k }, () => []);
    seq = makeSeq(rnd(n), 16, n);
    shuffle(list).forEach((p, idx) => teams[idx % k].push(p.name));
    op = { t: 'draw', last: { type: 'teams', teams } };
  }
  if (!send(op, { k: 'draw', seq })) return;
  buzz(10);
  playDraw(seq, op);
};
$('rEdit').onclick = () => { $('mod-roue').classList.toggle('edit'); renderAll(); };
$('rLast').onclick = () => { if (st.last && !running) openFlood(st.last, $('rLast'), -1); };
$('rAgain').onclick = () => { closeFlood(); $('rSpin').click(); };
$('rClose').onclick = closeFlood;

setSync('wait');
renderAll();
if (document.fonts) document.fonts.load('400 20px "Lilita One"').then(() => { if (!running) drawGrid(); }).catch(() => {});
})();
