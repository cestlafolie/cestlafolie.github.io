// ===== Module : Le Grand Quiz (culture générale) =====
// Chacun répond sur son téléphone. Une personne « mène » : son téléphone choisit les questions, compte les points et
// lance la suite, et elle joue aussi. Si elle disparaît, n'importe qui peut prendre la main.
//
// Réseau : à quinze sur le même Wi-Fi, un seul serveur gratuit finirait par refuser des réponses. Chaque téléphone écoute
// donc les trois serveurs à la fois. Ce que dit la personne qui mène part sur les trois ; une réponse part sur un seul,
// jamais le même, et sur un autre si le premier tarde. Chaque message a un identifiant et n'est compté qu'une fois ;
// l'état ne dépend pas de l'ordre d'arrivée. Un serveur peut tomber en pleine partie sans que personne ne le voie.
(() => {
const V = $('qzView');
stableHTML(V);
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const rnd = n => { const lim = Math.floor(0x100000000 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const typo = s => esc(s).replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');   // jamais de « ? » ni de guillemet seul en début de ligne
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const pts = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f');
const secs = ms => (ms / 1000).toFixed(1).replace('.', ',') + '\u00a0s';
const topic = code => 'cestlafolie-qz-' + code + '-k4m8p1';

const INTRO = 3000;    // « Question 3, Géographie » avant que la question s'affiche
const SHOW = 4000;     // la réponse sur les quatre touches, puis le classement
const GRACE = 2500;    // temps laissé aux dernières réponses pour arriver
const THEMES = Object.keys(QUIZ), TOTAL = THEMES.reduce((n, k) => n + QUIZ[k].q.length, 0);

// ---------- QR code (version 3, correction L : 53 caractères au plus, l'adresse d'une partie en fait 40) ----------
function qr(text) {
  const N = 29, B = [...new TextEncoder().encode(text)]; if (B.length > 53) return '';
  const bits = [0, 1, 0, 0]; [B.length, ...B].forEach(b => { for (let i = 7; i >= 0; i--) bits.push(b >> i & 1); }); bits.push(0, 0, 0, 0);
  const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; D.length < 55; i++) D.push(i % 2 ? 17 : 236);
  const E = [], L = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x <<= 1; if (x > 255) x ^= 285; }   // Reed-Solomon, 15 octets de contrôle
  const mul = (a, b) => a && b ? E[(L[a] + L[b]) % 255] : 0; let g = [1]; for (let i = 0; i < 15; i++) { const h = [...g, 0]; g.forEach((c, k) => { h[k + 1] ^= mul(c, E[i]); }); g = h; }
  const R = [...D, ...Array(15).fill(0)]; for (let i = 0; i < 55; i++) { const c = R[i]; if (c) g.forEach((z, k) => { R[i + k] ^= mul(z, c); }); }
  const M = Array.from({ length: N }, () => Array(N).fill(null)), put = (y, x, v) => { if (y >= 0 && x >= 0 && y < N && x < N) M[y][x] = v ? 1 : 0; };
  [[0, 0], [0, N - 7], [N - 7, 0]].forEach(([y, x]) => { for (let a = -1; a < 8; a++) for (let b = -1; b < 8; b++) { const m = Math.max(Math.abs(a - 3), Math.abs(b - 3)); put(y + a, x + b, m < 4 && m !== 2); } });
  for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) put(22 + a, 22 + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
  for (let i = 8; i < N - 8; i++) { M[6][i] = M[i][6] = i % 2 ? 0 : 1; }
  const F = '111011111000100', f1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];   // format : correction L, masque 0
  f1.forEach(([y, x], i) => { M[y][x] = +F[i]; if (i < 7) M[N - 1 - i][8] = +F[i]; else M[8][N - 15 + i] = +F[i]; }); M[N - 8][8] = 1;
  const S = [...D, ...R.slice(55)].flatMap(b => [7, 6, 5, 4, 3, 2, 1, 0].map(i => b >> i & 1)); let k = 0, up = true;
  for (let x = N - 1; x > 0; x -= 2) { if (x === 6) x--; for (let i = 0; i < N; i++) { const y = up ? N - 1 - i : i; for (const c of [x, x - 1]) if (M[y][c] === null) M[y][c] = (S[k++] || 0) ^ ((y + c) % 2 ? 0 : 1); } up = !up; }
  return `<svg class="qz-qr" viewBox="-3 -3 ${N + 6} ${N + 6}" role="img" aria-label="QR code de la partie" shape-rendering="crispEdges"><path d="${M.flatMap((l, y) => l.map((v, x) => v ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/></svg>`;
}

// ---------- ce que le téléphone retient ----------
// me : mon identité dans la salle ; set : réglages ; seen : questions déjà jouées ; deck : questions tirées pour la partie
const S = Object.assign({ me: null, at: 0, set: null, seen: [], deck: [] }, store.get('qz_v1', {}));
S.set = Object.assign({ tot: 20, sec: 20, th: [] }, S.set);
S.set.th = S.set.th.filter(k => QUIZ[k]);
const save = () => { S.at = Date.now(); store.set('qz_v1', S); };

// ---------- l'état de la partie, reconstruit à partir des messages ----------
// g : numéro de la partie (chaque « Rejouer » ajoute 1) ; step : 2n = question n posée, 2n+1 = réponse n montrée
const LOBBY = 1e7, FIN = 1e6;
const empty = () => ({ people: {}, lead: null, g: 0, gid: '', step: LOBBY, qs: {}, rv: {}, fin: null, ans: {}, used: false });
let G = empty(), ids = new Set();
const N = { tok: null, chans: [], st: [], rd: [], ready: false, create: false, sent: {} };
let skew = store.get('qz_skew', 0);   // avance de l'horloge du téléphone sur celle des serveurs

const n = () => G.step >= FIN ? 0 : G.step >> 1;
const q = () => G.qs[n()];
const isLead = () => !!S.me && !!G.lead && G.lead.pid === S.me.pid;
const folks = () => Object.keys(G.people).filter(p => G.people[p].on).sort((a, b) => G.people[a].t0 - G.people[b].t0 || (a < b ? -1 : 1));
function nameOf(pid) {   // deux « Ana » dans la partie : la deuxième devient « Ana 2 »
  const p = G.people[pid]; if (!p) return '?';
  const same = Object.keys(G.people).filter(x => G.people[x].on && G.people[x].name.toLowerCase() === p.name.toLowerCase()).sort((a, b) => G.people[a].t0 - G.people[b].t0 || (a < b ? -1 : 1));
  const i = same.indexOf(pid); return p.name + (i > 0 ? ' ' + (i + 1) : '');
}
const leadName = () => G.lead && G.people[G.lead.pid] ? nameOf(G.lead.pid) : 'La personne qui mène';
const leadGone = () => !G.lead || !G.people[G.lead.pid] || !G.people[G.lead.pid].on;
const ansOf = k => G.ans[G.gid + '.' + k] || {};

function receive(d, at) {
  if (!d || typeof d.id !== 'string') return;
  if (ids.has(d.id)) { const t = N.sent[d.id]; delete N.sent[d.id]; if (t && Date.now() - t < 3000) { skew = Math.abs(t - at) < 2500 ? 0 : t - at; store.set('qz_skew', skew); } return; }   // aller-retour rapide : je peux comparer les horloges
  ids.add(d.id); G.used = true;
  const old = G.step, og = G.gid;
  if (d.k === 'join' && typeof d.pid === 'string' && typeof d.name === 'string') {
    const p = G.people[d.pid];
    if (!p) G.people[d.pid] = { name: d.name.slice(0, 16), t: d.t, t0: d.t, on: true };
    else { p.t0 = Math.min(p.t0, d.t); if (d.t >= p.t) Object.assign(p, { name: d.name.slice(0, 16), t: d.t, on: true }); }
    if (d.lead) setLead(d.pid, 1);
  } else if (d.k === 'leave') { const p = G.people[d.pid]; if (p && d.t >= p.t) Object.assign(p, { t: d.t, on: false }); }
  else if (d.k === 'lead') setLead(d.pid, d.v);
  else if (d.k === 'a') { const k = d.gid + '.' + d.n, m = G.ans[k] = G.ans[k] || {}, o = m[d.pid]; if (!o || d.ms < o.ms) m[d.pid] = { c: d.c, ms: d.ms }; late(d); }
  else if (['q', 'r', 'end', 'lobby'].includes(d.k)) {
    if (d.g < G.g || (d.g === G.g && G.gid && d.gid > G.gid)) return;
    if (d.gid !== G.gid) Object.assign(G, { g: d.g, gid: d.gid, step: -1, qs: {}, rv: {}, fin: null });
    if (d.k === 'q') { G.qs[d.n] = Object.assign({ at }, d); G.step = Math.max(G.step, 2 * d.n); }
    if (d.k === 'r') { if (!G.rv[d.n] || d.na >= G.rv[d.n].na) G.rv[d.n] = d; G.step = Math.max(G.step, 2 * d.n + 1); }
    if (d.k === 'end') { if (!G.fin || d.na >= G.fin.na) G.fin = d; G.step = Math.max(G.step, FIN); }
    if (d.k === 'lobby') G.step = LOBBY;
  }
  if (!N.ready) return;
  if (G.step !== old || G.gid !== og) moved();
  render();
}
function setLead(pid, v) { if (!G.lead || v > G.lead.v || (v === G.lead.v && pid < G.lead.pid)) G.lead = { pid, v }; }

// ---------- réseau ----------
const newId = () => S.me.pid + '.' + Date.now().toString(36) + rnd(46656).toString(36);
function stamp(msg) { msg.id = newId(); N.sent[msg.id] = Date.now(); receive(msg, Date.now() - skew); return msg; }   // je l'applique tout de suite chez moi
async function tellAll(msg) {   // ce que dit la personne qui mène : sur les trois serveurs, un seul suffit
  stamp(msg); const tok = N.tok, slow = setTimeout(() => { if (N.tok === tok) toast('Réseau lent, ça arrive…', 4000); }, 5000);
  for (;;) {
    try { await Promise.any(N.chans.map((c, i) => c.publish(msg, N.st[i] !== 'on'))); return clearTimeout(slow); }
    catch (e) { if (N.tok !== tok) return; netFail(e.errors && e.errors[0]); await new Promise(r => setTimeout(r, 3000)); if (N.tok !== tok) return; }
  }
}
let warned = false;
function tellOne(msg, turn) {   // une réponse, une arrivée : un serveur, aussitôt un autre s'il refuse, ou s'il tarde
  stamp(msg); const start = (hash(S.me.pid) + turn) % 3, tok = N.tok;
  return new Promise((ok, ko) => {
    let done = false, rounds = 0;
    const round = () => {
      const order = [0, 1, 2].map(i => (start + i) % 3).sort((a, b) => (N.st[b] === 'on') - (N.st[a] === 'on')), tried = new Set(); let left = 3, busy = 0;
      const go = i => {
        if (done || i > 2 || tried.has(i) || N.tok !== tok) return; tried.add(i);
        N.chans[order[i]].publish(msg, true).then(() => { done = true; ok(); }, e => {
          if (e.busy) busy++; if (--left) return go(i + 1); if (done || N.tok !== tok) return;
          if (busy === 3 && !warned) { warned = true; toast('Trop de téléphones sur ce Wi-Fi. Passe en 4G ou 5G si tu peux.', 5000); }
          if (++rounds > 20) ko(e); else setTimeout(round, 1500 + rnd(2500));
        });
        setTimeout(() => go(i + 1), 1800);
      };
      go(0);
    };
    round();
  });
}
const netOn = () => N.st.some(s => s === 'on');
function drop() { N.tok = null; N.chans.forEach(c => c.close()); Object.assign(N, { chans: [], st: [], rd: [], ready: false, sent: {} }); }
function connect(create) {
  drop(); G = empty(); ids = new Set(); T0 = null; N.create = create;
  const tok = N.tok = {}, code = S.me.code; N.since = Date.now();
  if (onTabNow('quiz')) history.replaceState(null, '', '#quiz/' + code);
  const go = async () => {
    if (N.tok !== tok || N.ready) return;
    if (N.create && G.used) { const c = await newCode(); if (N.tok === tok) enter(c, S.me.name, true); return; }   // code déjà pris : on en tire un autre
    N.ready = true; announce(); moved(true); render();
  };
  N.chans = RELAYS.map((_, i) => liveTopic(topic(code), {
    relay: i, spare: true, active: () => onTabNow('quiz'),
    onStatus: s => { if (N.tok !== tok) return; N.st[i] = s; paint(); },
    onReady: () => { if (N.tok !== tok) return; N.rd[i] = true; if (N.rd.filter(Boolean).length === RELAYS.length) go(); else setTimeout(go, 1500); },
    onMessage: (d, m) => { if (N.tok === tok) receive(d, m.time * 1000); },
  }));
  render();
}
function announce() {   // je me présente si la salle ne me connaît pas
  const me = S.me, p = G.people[me.pid];
  if (p && p.on && p.name === me.name && !(N.create && !G.lead)) return;
  tellOne({ k: 'join', pid: me.pid, name: me.name, t: Date.now(), lead: N.create && !G.lead ? 1 : 0 }, 0).catch(netFail);
}
function enter(code, name, create) {
  code = String(code).replace(/\D/g, ''); name = String(name).trim().replace(/\s+/g, ' ').slice(0, 16);
  if (code.length !== 4) return toast('Le code fait 4 chiffres'); if (!name) return toast('Indique ton prénom');
  const known = store.get('qz_ids', {})[code], pid = !create && known || (rnd(36 ** 5) + 36 ** 5).toString(36).slice(-5);
  store.set('qz_ids', { [code]: pid }); store.set('mw_name', name);   // partir puis revenir : on retrouve ses points
  S.me = { code, pid, name }; save(); connect(create);
}
function leave() {
  if (S.me && N.ready) { const m = { k: 'leave', pid: S.me.pid, t: Date.now(), id: newId() }; N.chans.forEach(c => c.publish(m).catch(() => {})); }
  drop();
  G = empty(); S.me = null; save(); if (onTabNow('quiz')) history.replaceState(null, '', '#quiz'); render();
}

// ---------- le temps ----------
// Le chrono part quand la question arrive sur CE téléphone : une 4G lente ne fait perdre aucun point.
let T0 = null;
function startOf(x) {
  const k = x.gid + '.' + x.n;
  if (!T0 || T0.k !== k) T0 = store.get('qz_t0', null);
  if (!T0 || T0.k !== k) {   // question découverte en retard (téléphone verrouillé) : le temps passé est perdu
    const lateBy = Date.now() - skew - x.at; T0 = { k, t: Date.now() - (lateBy > 2500 ? lateBy - 700 : 0) }; store.set('qz_t0', T0);
  }
  return T0.t + INTRO;
}
const endOf = x => startOf(x) + x.sec * 1000;

// ---------- celui ou celle qui mène ----------
function draw(tot) {   // des questions jamais jouées, réparties entre les thèmes, de la plus facile à la plus dure
  const th = S.set.th.length ? S.set.th : THEMES, key = (k, i) => k + '.' + i, out = [];
  const take = seen => {
    const piles = shuffle(th).map(k => shuffle(QUIZ[k].q.map((_, i) => key(k, i)).filter(x => !seen.has(x) && !out.includes(x))));
    while (out.length < tot && piles.some(p => p.length)) piles.forEach(p => { if (p.length && out.length < tot) out.push(p.pop()); });
  };
  take(new Set(S.seen));
  if (out.length < tot) { S.seen = S.seen.filter(x => !th.includes(x.split('.')[0])); take(new Set()); }   // tout a été joué : on recommence
  const lv = x => { const [k, i] = x.split('.'); return QUIZ[k].q[i][0]; }, t = x => x.split('.')[0];
  out.sort((a, b) => lv(a) - lv(b));
  for (let i = 1; i < out.length; i++) if (t(out[i]) === t(out[i - 1])) { const j = out.findIndex((x, z) => z > i && lv(x) === lv(out[i]) && t(x) !== t(out[i])); if (j > 0) [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
function begin() {
  G.fin = null; S.deck = draw(S.set.tot); save();
  ask(1, G.g + 1, Date.now().toString(36) + rnd(1296).toString(36), S.deck.length, S.set.sec);
}
function ask(k, g, gid, tot, sec) {
  let id = S.deck[k - 1];
  if (!id) { const done = new Set(Object.values(G.qs).map(x => x.q)); id = shuffle(THEMES.flatMap(t => QUIZ[t].q.map((_, i) => t + '.' + i))).find(x => { const [t, i] = x.split('.'); return !done.has(QUIZ[t].q[i][1]); }); }   // j'ai pris la main en cours de route
  const [t, i] = id.split('.'), x = QUIZ[t].q[i];
  S.seen = [...S.seen.filter(z => z !== id), id].slice(-TOTAL); save();
  tellAll({ k: 'q', g, gid, n: k, tot, sec, th: QUIZ[t].n, q: x[1], o: x.slice(2, 6), x: x[6], dbl: k === tot && tot > 1 ? 1 : 0 });   // la bonne réponse est la première
}
function next() { const x = q(); if (!x) return; if (x.n >= x.tot) return tellAll(Object.assign({ k: 'end' }, tally(x.n), { aw: awards(x.n) })); ask(x.n + 1, G.g, G.gid, x.tot, x.sec); }
const right = (a, x) => !!a && a.c === 0 && a.ms <= x.sec * 1000 + 500;
const worth = (a, x) => Math.round(1000 - 500 * Math.min(1, a.ms / (x.sec * 1000))) * (x.dbl ? 2 : 1);
function tally(upto) {   // tout est recompté à chaque fois : une réponse arrivée en retard n'est jamais perdue
  const s = {}; let na = 0;
  folks().forEach(pid => {
    let tot = 0, gain = 0, run = 0, good = 0, got = 0;
    for (let k = 1; k <= upto; k++) {
      const x = G.qs[k], a = x && ansOf(k)[pid]; gain = 0; got = a ? 1 : 0; na += got;
      if (right(a, x || { sec: 0 })) { run++; good++; gain = worth(a, x) + 100 * Math.min(run - 1, 5); } else run = 0;
      tot += gain;
    }
    s[pid] = [tot, gain, run, good, got];
  });
  return { g: G.g, gid: G.gid, n: upto, s, na };
}
function reveal() {
  const x = q(), a = ansOf(x.n), who = folks().filter(p => right(a[p], x)).sort((u, v) => a[u].ms - a[v].ms);
  tellAll(Object.assign({ k: 'r' }, tally(x.n), { ok: who.length, of: folks().filter(p => a[p]).length, fast: who.length ? [who[0], a[who[0]].ms] : null }));
}
let lateT = null;
function late(d) {   // réponse arrivée après l'affichage : on corrige le classement
  if (!N.ready || !isLead() || d.gid !== G.gid || !(G.step & 1) || G.step >= FIN || d.n > n()) return;
  clearTimeout(lateT); lateT = setTimeout(() => { if (isLead() && G.step & 1 && G.step < FIN) reveal(); }, 400);
}
function awards(upto) {
  let fast = null, run = null; const good = {}, F = folks();
  F.forEach(pid => { let r = 0; for (let k = 1; k <= upto; k++) { const x = G.qs[k], a = x && ansOf(k)[pid]; if (x && right(a, x)) { r++; good[k] = (good[k] || 0) + 1; if (!fast || a.ms < fast[1]) fast = [pid, a.ms]; if (!run || r > run[1]) run = [pid, r]; } else r = 0; } });
  let hard = 0; for (let k = 1; k <= upto; k++) if (G.qs[k] && Object.keys(ansOf(k)).length && (!hard || (good[k] || 0) < (good[hard] || 0))) hard = k;
  return { fast, run, hard: hard ? [G.qs[hard].q, good[hard] || 0] : null };
}
function waited() {   // qui on attend : pas les téléphones muets depuis deux questions
  const k = n(), a = ansOf(k); return folks().filter(p => !a[p] && (k < 3 || ansOf(k - 1)[p] || ansOf(k - 2)[p] || G.people[p].t0 > (G.qs[k - 1] || q()).at));
}
let cutAt = '';
function drive() {   // la suite automatique, sur le téléphone qui mène
  const x = q(); if (!x || G.step & 1 || !isLead()) return;
  const now = Date.now(), all = !waited().length && Object.keys(ansOf(x.n)).length > 0, k = x.gid + x.n;
  if (cutAt === k) return;
  if (now > endOf(x) + GRACE || (all && now > startOf(x) + 800)) { cutAt = k; setTimeout(() => { if (isLead() && q() === x && !(G.step & 1)) reveal(); }, all ? 500 : 0); }
}
let stepAt = 0, tapAt = 0;   // tapAt : l'écran vient de changer sous le doigt, on ignore les appuis un court instant
function moved(replay) {   // on change d'étape
  stepAt = Date.now(); if (!replay && G.step < FIN) tapAt = stepAt; if (G.step >= FIN || !S.me) return;
  const x = q(); if (!x) return;
  if (G.step & 1) {   // ma réponse n'a pas été comptée (serveur muet) : je la renvoie partout
    const r = G.rv[x.n], mine = ansOf(x.n)[S.me.pid]; buzz(12);
    if (mine && r.s[S.me.pid] && !r.s[S.me.pid][4] && !isLead()) { const m = { k: 'a', gid: x.gid, n: x.n, pid: S.me.pid, c: mine.c, ms: mine.ms, id: newId() }; ids.add(m.id); N.chans.forEach(c => c.publish(m).catch(() => {})); }
  } else buzz([15, 40, 15]);
}
const canTake = () => {   // la personne qui mène ne répond plus
  if (isLead() || !N.ready) return false; if (leadGone()) return true;
  const x = q(), d = Date.now() - stepAt; if (G.step >= FIN) return true;
  return G.step & 1 ? d > 25000 : !!x && Date.now() > endOf(x) + 8000;
};

// ---------- écrans ----------
function mix(x) {   // les réponses ne sont pas dans le même ordre sur tous les téléphones : inutile de regarder le voisin
  const a = [0, 1, 2, 3]; let h = hash(x.gid + x.n + S.me.pid);
  for (let i = 3; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
let lastV = '';
function render() {
  const inGame = N.ready && G.step < LOBBY && G.step >= 0; keepAwake('qz', inGame && G.step < FIN);
  const x = inGame && G.step < FIN ? q() : null;
  const v = !S.me ? 'home' : !N.ready ? 'wait' : G.step === LOBBY || G.step < 0 ? 'lobby' : G.step >= FIN ? 'end' : !x ? 'wait' : G.step & 1 ? Date.now() - stepAt < SHOW ? 'reveal' : 'rank' : Date.now() < startOf(x) ? 'intro' : 'question';
  const at = v + (x ? x.gid + x.n : ''); V.dataset.v = v; V.classList.toggle('fige', at === lastV);
  V.innerHTML = ({ rank: ranking, home, wait, lobby, intro, question, reveal: answer, end })[v](x);
  if (lastV && at !== lastV) scrollTo(0, 0);
  lastV = at; paint();
}
const netLine = () => `<p class="qz-net"><i></i><span>Partie ${esc(S.me.code)}</span></p>`;
const quitB = '<button class="qz-link" data-a="leave">Quitter la partie</button>';
const takeB = () => canTake() ? `<button class="qz-link" data-a="take">${esc(leadGone() ? 'Mener la partie' : G.step >= FIN ? 'Mener la partie à la place de ' + leadName() : leadName() + ' ne répond plus ? Prendre la main')}</button>` : '';
function home() {
  const code = (location.hash.match(/^#quiz\/(\d{4})$/) || [])[1] || '', nm = esc(store.get('mw_name', ''));
  const join = `<form class="qz-form" data-f="join" autocomplete="off">${codeInput('qz-code-in', esc(code))}<input name="name" maxlength="16" placeholder="Ton prénom" value="${nm}"><button class="qz-go">Rejoindre</button></form>`;
  const make = `<form class="qz-form" data-f="create" autocomplete="off"><input name="name" maxlength="16" placeholder="Ton prénom" value="${nm}"><button class="qz-go">Créer et inviter</button></form>`;
  return `<div class="qz-hero"><span class="h-abcd qz-abcd" aria-hidden="true"><i>A</i><i>B</i><i>C</i><i>D</i></span><h2>Le Grand Quiz</h2><p>${TOTAL} questions. Chacun répond sur son téléphone, les plus rapides marquent plus.</p></div>` +
    (code ? `<h3 class="qz-h">Rejoindre la partie</h3>${join}<details class="qz-more"><summary>Créer une autre partie</summary>${make}</details>`
      : `<h3 class="qz-h">Rejoindre une partie</h3>${join}<h3 class="qz-h">Créer une partie</h3>${make}`);
}
const slow = () => N.since && Date.now() - N.since > 12000;   // aucun serveur ne répond : on le dit au lieu de tourner sans fin
const wait = () => `<div class="qz-mid"><b>${slow() ? 'Pas de réponse' : 'Connexion…'}</b><p>${slow() ? 'Les serveurs sont pleins ou injoignables. Vérifie ta connexion et garde la page ouverte, ça réessaie tout seul.' : 'Partie ' + esc(S.me.code)}</p></div>${quitB}`;
const seg = (k, vals, unit) => `<div class="qz-seg">${vals.map(x => `<button data-a="set" data-k="${k}" data-v="${x}" class="${S.set[k] === x ? 'on' : ''}">${x}${unit}</button>`).join('')}</div>`;
function lobby() {
  const F = folks(), me = S.me, lead = isLead(), all = !S.set.th.length, url = location.origin + location.pathname + '#quiz/' + me.code;
  const list = `<h3 class="qz-h">Dans la partie <em>${F.length}</em></h3><div class="qz-chips">${F.map(p => `<span class="${p === me.pid ? 'me' : ''}">${esc(nameOf(p))}</span>`).join('')}</div>`;
  const box = `<div class="qz-code"><div><span>Code de la partie</span><b>${esc(me.code)}</b><button data-a="share" data-url="${esc(url)}">Envoyer le lien</button></div>${qr(url)}</div>`;
  if (!lead) return netLine() + `<div class="qz-mid"><b>C’est bon, tu y es</b><p>${leadGone() ? 'Plus personne ne mène la partie.' : esc(leadName()) + ' va lancer le quiz.'}</p></div>${list}${box}${takeB()}${quitB}`;
  return netLine() + box + list + `<h3 class="qz-h">Questions</h3>${seg('tot', [10, 15, 20, 30], '')}<h3 class="qz-h">Temps pour répondre</h3>${seg('sec', [10, 15, 20, 30], '\u00a0s')}
    <h3 class="qz-h">Thèmes</h3><div class="qz-th"><button data-a="th" data-v="" class="${all ? 'on' : ''}">Tout mélanger</button>${THEMES.map(k => `<button data-a="th" data-v="${k}" class="${S.set.th.includes(k) ? 'on' : ''}">${QUIZ[k].n}</button>`).join('')}</div>
    <p class="qz-note">Tu joues aussi. Les questions déjà posées ne reviennent pas, même demain.</p>${quitB}
    <div class="qz-bar"><button class="qz-go" data-a="begin">Lancer le quiz</button></div>`;
}
const score = x => { const r = G.rv[x.n] || G.rv[x.n - 1], me = r && r.s[S.me.pid]; return me ? me[0] : 0; };
const head = x => `<div class="qz-top"><b>Question ${x.n} sur ${x.tot}</b>${score(x) ? `<span>${pts(score(x))}</span>` : ''}</div>`;
const intro = x => head(x) + `<div class="qz-card qz-intro"><h2>${esc(x.th)}</h2>${x.dbl ? '<p>Dernière question, les points comptent double.</p>' : ''}</div><div class="qz-opts qz-vide" aria-hidden="true">${'<button disabled><i></i></button>'.repeat(4)}</div>`;
function question(x) {
  const a = ansOf(x.n)[S.me.pid];
  return head(x) + `<div class="qz-card"><p class="qz-time"><span class="qz-sec"></span><small>${x.dbl ? 'Points doublés' : esc(x.th)}</small></p><h2 class="qz-q"><span>${typo(x.q).replace(/\S+-\S+/g, '<span class="nb">$&</span>')}</span></h2></div>
    <div class="qz-opts">${mix(x).map(c => `<button data-a="ans" data-c="${c}" class="${a ? a.c === c ? 'on' : 'off' : ''}"${a ? ' disabled' : ''}><i></i><span>${esc(x.o[c])}</span></button>`).join('')}</div>
    <p class="qz-wait" role="status"></p>${isLead() ? '<button class="qz-link" data-a="cut">Passer sans attendre</button>' : takeB()}`;
}
// classement : r.s = { joueur: [total, gagné, série, bonnes réponses, a répondu] }
function table(r) {
  const L = Object.keys(r.s).sort((a, b) => r.s[b][0] - r.s[a][0] || r.s[b][3] - r.s[a][3] || (nameOf(a) < nameOf(b) ? -1 : 1));
  return L.map(p => ({ p, rk: 1 + L.filter(z => r.s[z][0] > r.s[p][0]).length, tot: r.s[p][0], gain: r.s[p][1], good: r.s[p][3] }));
}
const row = (z, gain) => `<li class="${z.p === S.me.pid ? 'me' : ''}"><i>${z.rk}</i><span>${esc(nameOf(z.p))}</span>${gain && z.gain ? `<small>+${pts(z.gain)}</small>` : ''}<b>${pts(z.tot)}</b></li>`;
const nextB = x => isLead() ? `<div class="qz-bar"><button class="qz-go" data-a="next">${x.n >= x.tot ? 'Voir le résultat final' : 'Question suivante'}</button></div>` : `<p class="qz-note">${esc(leadName())} lance la suite.</p>${takeB()}`;
function answer(x) {
  const r = G.rv[x.n], me = r.s[S.me.pid], A = ansOf(x.n), mine = A[S.me.pid], ok = right(mine, x), nb = c => folks().filter(p => A[p] && A[p].c === c).length;
  const bonus = ok && me ? 100 * Math.min(me[2] - 1, 5) : 0;
  return head(x) + `<div class="qz-card qz-dit ${ok ? 'ok' : 'ko'}"><p class="qz-time"><span class="qz-res">${ok ? 'Bonne réponse' : mine ? 'Raté' : 'Pas de réponse'}</span>${ok && me && me[4] ? `<b>+${pts(me[1])}</b>` : ''}</p><h2 class="qz-q"><span>${typo(x.q).replace(/\S+-\S+/g, '<span class="nb">$&</span>')}</span></h2></div>
    <div class="qz-opts fini">${mix(x).map(c => `<button disabled class="${c === 0 ? 'vrai' : 'off'}${mine && mine.c === c ? ' on' : ''}"><i></i><span>${esc(x.o[c])}</span>${nb(c) ? `<b>${nb(c)}</b>` : ''}</button>`).join('')}</div>
    <p class="qz-stat">${bonus ? `${me[2]} de suite : ${bonus} points de bonus.` : r.fast ? `Le plus rapide : ${esc(nameOf(r.fast[0]))}, ${secs(r.fast[1])}.` : 'Personne n’a trouvé.'}</p>`;
}
function ranking(x) {
  const r = G.rv[x.n], T = table(r), av = G.rv[x.n - 1] ? table(G.rv[x.n - 1]) : T, i = T.findIndex(z => z.p === S.me.pid), top = T[0] && T[0].tot || 1;
  const li = z => { const o = av.findIndex(y => y.p === z.p), d = o < 0 ? 0 : Math.min(o, 5) - Math.min(T.indexOf(z), 5); return `<li class="${z.p === S.me.pid ? 'me' : ''}" style="--d:${d};--w:${(z.tot / top).toFixed(3)}"><i>${z.rk}</i><span>${esc(nameOf(z.p))}</span>${z.gain ? `<small>+${pts(z.gain)}</small>` : ''}<b>${pts(z.tot)}</b></li>`; };
  return head(x) + `<div class="qz-card qz-sait"><p class="qz-right">${esc(x.o[0])}</p><p class="qz-fun">${typo(x.x)}</p></div>
    <ol class="qz-list qz-course">${T.slice(0, 5).map(li).join('')}${i > 4 ? li(T[i]) : ''}</ol>${i < 0 ? '<p class="qz-note">Tu entres au classement à la prochaine question.</p>' : ''}${nextB(x)}`;
}
function end() {
  const r = G.fin, T = table(r), i = T.findIndex(z => z.p === S.me.pid), w = r.aw || {}, tie = T[1] && T[1].rk === 1;
  const aw = [w.fast && `La réponse la plus rapide : ${nameOf(w.fast[0])}, ${secs(w.fast[1])}.`, w.run && w.run[1] > 1 && `La plus longue série : ${nameOf(w.run[0])}, ${w.run[1]} bonnes réponses de suite.`, w.hard && `La question la plus dure : « ${w.hard[0]} » ${w.hard[1] ? `Trouvée par ${w.hard[1]} sur ${T.length}.` : 'Personne n’a trouvé.'}`].filter(Boolean);
  const pod = [1, 0, 2].filter(k => T[k] && T[0].tot).map(k => `<li class="m${Math.min(T[k].rk, 3)}${T[k].p === S.me.pid ? ' me' : ''}"><span>${esc(nameOf(T[k].p))}</span><div><b>${T[k].rk}</b><small>${pts(T[k].tot)}</small></div></li>`).join(''), rest = T.slice(pod ? 3 : 0);
  return `<h2 class="qz-end">${T.length && T[0].tot ? tie ? `${esc(nameOf(T[0].p))} et ${esc(nameOf(T[1].p))} à égalité` : `${esc(nameOf(T[0].p))} gagne` : 'Partie terminée'}</h2><ol class="qz-podium">${pod}</ol>
    ${rest.length ? `<ol class="qz-list qz-reste">${rest.map(z => row(z)).join('')}</ol>` : ''}
    ${isLead() ? '' : `<p class="qz-note">${esc(leadName())} peut relancer une partie.</p>${takeB()}`}
    ${aw.length ? `<h3 class="qz-h">À retenir</h3><ul class="qz-aw">${aw.map(a => `<li>${typo(a)}</li>`).join('')}</ul>` : ''}${isLead() ? '<button class="qz-go qz-go2" data-a="lobby">Changer les réglages</button>' : ''}${quitB}${isLead() ? '<div class="qz-bar"><button class="qz-go" data-a="begin">Rejouer</button></div>' : ''}`;
}
let sending = '';
function paint() {   // ce qui bouge sans redessiner l'écran : temps, nombre de réponses, état du réseau
  const net = V.querySelector('.qz-net'); if (net) { net.className = 'qz-net' + (netOn() ? ' on' : ''); }
  const z0 = V.querySelector('.qz-sec'), x = q(); if (!z0 || !x) return;
  const left = Math.max(0, (endOf(x) - Date.now()) / 1000), c = Math.ceil(left);
  V.style.setProperty('--t', c > 5 ? left / x.sec : left / 5); V.classList.toggle('fin', c <= 5); if (z0.textContent !== String(c)) z0.textContent = c;
  const a = ansOf(x.n), k = folks().filter(p => a[p]).length, tot = folks().length, mine = a[S.me.pid], over = left <= 0, z = V.querySelector('.qz-wait');
  const t = !netOn() ? 'Connexion perdue, ça revient…' : mine && sending === x.gid + x.n ? 'Envoi de ta réponse…' : `${over && !mine ? 'Temps écoulé. ' : ''}${k} réponse${k > 1 ? 's' : ''} sur ${tot}`;
  if (z.textContent !== t) z.textContent = t;
  if (over && !mine) V.querySelectorAll('.qz-opts button:not([disabled])').forEach(b => { b.disabled = true; b.classList.add('off'); });
}
let shown = '';
setInterval(() => {
  if (!S.me || document.hidden || !onTabNow('quiz')) return; if (!N.ready) { if (slow()) render(); return; }
  drive(); const x = q(), k = [G.gid, G.step, x && !(G.step & 1) && Date.now() >= startOf(x), G.step & 1 && Date.now() - stepAt < SHOW, canTake()].join();
  if (k !== shown) { shown = k; render(); } else paint();
}, 200);

// ---------- actions ----------
V.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, x = q();
  if (a === 'ans') {
    if (!x || G.step & 1 || ansOf(x.n)[S.me.pid]) return; const t = Date.now(), s = startOf(x); if (t < s || t > endOf(x)) return;
    const k = sending = x.gid + x.n; buzz(12);
    return void tellOne({ k: 'a', gid: x.gid, n: x.n, pid: S.me.pid, c: +b.dataset.c, ms: t - s }, x.n).then(() => { if (sending === k) { sending = ''; paint(); } }, netFail);
  }
  if (a === 'set') { S.set[b.dataset.k] = +b.dataset.v; save(); return render(); }
  if (a === 'th') { const v = b.dataset.v, t = S.set.th; S.set.th = !v ? [] : t.includes(v) ? t.filter(z => z !== v) : [...t, v]; if (S.set.th.length === THEMES.length) S.set.th = []; save(); return render(); }
  if (a === 'share') { const url = b.dataset.url; if (navigator.share) navigator.share({ title: 'Le Grand Quiz', text: 'Rejoins le quiz : code ' + S.me.code, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => toast('Lien copié')).catch(() => toast(url)); return; }
  if (a === 'leave') { if (N.ready && G.step < FIN && !confirm('Quitter la partie ? Tu retrouveras tes points si tu reviens avec le même code.')) return; return leave(); }
  if (a === 'take') { if (confirm('Mener la partie ? C’est ton téléphone qui lancera les questions.')) { S.deck = []; save(); tellAll({ k: 'lead', pid: S.me.pid, v: (G.lead ? G.lead.v : 0) + 1 }); } return; }
  if (!isLead()) return;
  if (Date.now() - tapAt < 600) return;   // double appui
  if (a === 'begin') return begin();
  if (a === 'next' && G.step & 1) return next();
  if (a === 'cut' && x && !(G.step & 1)) return reveal();
  if (a === 'lobby') return void tellAll({ k: 'lobby', g: G.g + 1, gid: 'L' + Date.now().toString(36) });
});
V.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, nm = f.elements.name.value;
  if (f.dataset.f === 'join') return enter(f.elements.code.value, nm, false);
  createRoom(nm, c => enter(c, nm, true));
});

// démarrage : lien d'invitation, ou reprise de la partie en cours
{
  const hp = decodeURIComponent(location.hash.slice(1)).split('/'), code = hp[0] === 'quiz' && /^\d{4}$/.test(hp[1] || '') ? hp[1] : '';
  if (S.me && (deadRoom(S.me.code, S.at) || (code && code !== S.me.code))) S.me = null;
  if (S.me) connect(false);
}
addEventListener('hashchange', () => { const c = (location.hash.match(/^#quiz\/(\d{4})$/) || [])[1]; if (c && (!S.me || S.me.code !== c)) { if (S.me) { drop(); S.me = null; G = empty(); save(); } render(); } });
render();
})();
