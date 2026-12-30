// ===== Module : Le Grand Quiz (culture générale) =====
// Chacun répond sur son téléphone. Une personne « mène » : son téléphone choisit les questions, compte les points et
// lance la suite, et elle joue aussi. La partie avance toute seule ; si ce téléphone se verrouille ou s'éteint, un autre
// prend le relais sans que personne ait à toucher quoi que ce soit.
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

const INTRO = 2200;    // « Géographie » avant que la question s'affiche
const INTRO_FIN = 4500;   // la dernière question est annoncée plus longuement, avec l'écart à rattraper
const SHOW = 3500;     // la réponse sur les quatre touches, puis le classement
const NEXT = 6500;     // le classement et l'anecdote, puis la question suivante arrive toute seule
const GRACE = 2500;    // temps laissé aux dernières réponses pour arriver
const RELAIS = 3000;   // le téléphone qui mène a ce retard : un autre prend sa place
// une couleur et un dessin par thème
const ICO = {
  fete: ['#c23b7a', '<path d="M12 1.5l2 6 5.3-3.4-2.4 5.8 6.1.6-5.3 3.2 3.8 4.9-6-1.4.5 6.2L12 18.7l-4 4.7.5-6.2-6 1.4 3.8-4.9L1 10.5l6.1-.6-2.4-5.8L10 7.5z"/>'],
  histoire: ['#a5642a', '<path d="M12 2l10 5v2H2V7zM4 11h3v7H4zm6.5 0h3v7h-3zM17 11h3v7h-3zM2 19.5h20V22H2z"/>'],
  geo: ['#1f7fb8', '<path fill-rule="evenodd" d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zM10.9 4v3.7H8.3C8.9 5.9 9.9 4.5 10.9 4zm2.2 0c1 .5 2 1.9 2.6 3.7h-2.6zM5.6 7.7a8 8 0 0 1 1.7-2A12 12 0 0 0 6 7.7zm12.8 0H18a12 12 0 0 0-1.3-2 8 8 0 0 1 1.7 2zM4.1 9.9h3.3a18 18 0 0 0 0 4.2H4.1a8 8 0 0 1 0-4.2zm5.5 0h1.3v4.2H9.6a16 16 0 0 1 0-4.2zm3.5 0h1.3a16 16 0 0 1 0 4.2h-1.3zm3.5 0h3.3a8 8 0 0 1 0 4.2h-3.3a18 18 0 0 0 0-4.2zM5.6 16.3H7.3a12 12 0 0 0 1.3 2.8 8 8 0 0 1-3-2.8zm2.7 0h2.6V20c-1-.5-2-1.9-2.6-3.7zm4.8 0h2.6c-.6 1.8-1.6 3.2-2.6 3.7zm3.6 0h1.7a8 8 0 0 1-3 2.8 12 12 0 0 0 1.3-2.8z"/>'],
  sciences: ['#7a4fd0', '<path fill-rule="evenodd" d="M8 1.5h8v2.3h-1.3v5.3l6.1 10.3A2.1 2.1 0 0 1 19 22.5H5a2.1 2.1 0 0 1-1.8-3.1L9.3 9.1V3.8H8zm3.6 8.2L8.9 14.3h6.2l-2.7-4.6V3.8h-.8z"/>'],
  nature: ['#2f8f4a', '<path d="M12 11.5c3.2 0 6.3 3.2 6.3 6.7 0 2.3-1.7 3.6-3.6 3.6-1.1 0-1.8-.5-2.7-.5s-1.6.5-2.7.5c-1.9 0-3.6-1.3-3.6-3.6 0-3.5 3.1-6.7 6.3-6.7z"/><ellipse cx="4" cy="11.5" rx="2.2" ry="2.9"/><ellipse cx="9" cy="5.7" rx="2.3" ry="3.2"/><ellipse cx="15" cy="5.7" rx="2.3" ry="3.2"/><ellipse cx="20" cy="11.5" rx="2.2" ry="2.9"/>'],
  cinema: ['#c4452f', '<path d="M2 10.5h20V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM1.6 6.4l3.4-.9 1.7 3.3-4.4 1.2zM7.2 4.9l3.6-1 1.7 3.3-3.6 1zM13 3.3l3.6-1 1.7 3.4-3.6 1zM18.8 1.8l1.7-.5 1 3.6-1.1.3z"/>'],
  musique: ['#d0407f', '<path d="M8 4.2L21 1.5v15.3a3.7 3.7 0 1 1-2.6-3.5V7.2l-7.8 1.6v10a3.7 3.7 0 1 1-2.6-3.5z"/>'],
  sport: ['#d9741b', '<path d="M6 1.5h4.6l2 5.2A8 8 0 0 0 8.7 8zM13.4 1.5H18L15.3 8a8 8 0 0 0-3-1.2z"/><path fill-rule="evenodd" d="M12 8.4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 2.9l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z"/>'],
  foot: ['#2f8f4a', '<path fill-rule="evenodd" d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zm0 5.7l4.3 3.1-1.6 5H9.3l-1.6-5zM10.8 4.1v1.5L6.5 8.7l-1.4-.5a8.2 8.2 0 0 1 5.7-4.1zm2.4 0a8.2 8.2 0 0 1 5.7 4.1l-1.4.5-4.3-3.1zM3.9 11.2l1.5.5 1.6 5-.9 1.2a8.2 8.2 0 0 1-2.2-6.7zm16.2 0a8.2 8.2 0 0 1-2.2 6.7l-.9-1.2 1.6-5zM9.2 17.7h5.6l.9 1.3a8.2 8.2 0 0 1-7.4 0z"/>'],
  jeux: ['#5a4fcf', '<path fill-rule="evenodd" d="M7 6h10a6 6 0 0 1 5.9 5l1 5.3a3 3 0 0 1-5.2 2.5L16.3 16H7.7l-2.4 2.8A3 3 0 0 1 .1 16.3l1-5.3A6 6 0 0 1 7 6zm-.8 2.7v1.6H4.6v1.8h1.6v1.6H8v-1.6h1.6v-1.8H8V8.7zm9.3 3a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm2.4-2.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>'],
  dessins: ['#c9489b', '<path fill-rule="evenodd" d="M8.2 1.7l3.8 3.8 3.8-3.8 1.5 1.5L14.5 6H20a2.5 2.5 0 0 1 2.5 2.5V19a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 19V8.5A2.5 2.5 0 0 1 4 6h5.5L6.7 3.2zM10 9.8v7.9l6.7-3.950z"/>'],
  marques: ['#b04a2f', '<path fill-rule="evenodd" d="M12.6 1.5H20A2.5 2.5 0 0 1 22.5 4v7.4a2.5 2.5 0 0 1-.7 1.8l-8.6 8.6a2.5 2.5 0 0 1-3.5 0l-7.5-7.5a2.5 2.5 0 0 1 0-3.5l8.6-8.6a2.5 2.5 0 0 1 1.8-.7zm4.9 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>'],
  cuisine: ['#b8860b', '<path d="M4 1.5h1.7v6.7h1.2V1.5h1.7v6.7h1.2V1.5h1.7V9a3.9 3.9 0 0 1-2.7 3.7v8.3a1.6 1.6 0 0 1-3.2 0v-8.3A3.9 3.9 0 0 1 4 9zM15 8c0-3.8 2-6.5 4.8-6.5V21a1.6 1.6 0 0 1-3.2 0v-6.5H15z"/>'],
  arts: ['#3f63d6', '<path d="M11 5.2C8.8 3.5 5.5 3 1.5 3.2v15.3c4-.2 7.3.3 9.5 2zm2 0c2.2-1.7 5.5-2.2 9.5-2v15.3c-4-.2-7.3.3-9.5 2z"/>'],
  langue: ['#138a8a', '<path fill-rule="evenodd" d="M4 2.5h16a2.5 2.5 0 0 1 2.5 2.5v9.5A2.5 2.5 0 0 1 20 17h-7.5L7 22v-5H4a2.5 2.5 0 0 1-2.5-2.5V5A2.5 2.5 0 0 1 4 2.5zM6.5 7v2.2h11V7zm0 4v2.2h7V11z"/>'],
  insolite: ['#6a6f86', '<path fill-rule="evenodd" d="M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm2.5 3.8a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zm9 0a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM12 10.1a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zm-4.5 4.3a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zm9 0a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8z"/>'],
};
const sigle = n => (n.match(/[A-ZÉ]/g) || []).join('').slice(0, 3) || n[0];
const ico = k => /^a\d/.test(k) && QUIZ[k] ? `<i class="qz-ico qz-sig" style="--t:${window.ANIME.couleurs[QUIZ[k].n]}" aria-hidden="true">${sigle(QUIZ[k].n)}</i>` : ICO[k] ? `<i class="qz-ico" style="--t:${ICO[k][0]}" aria-hidden="true"><svg viewBox="0 0 24 24">${ICO[k][1]}</svg></i>` : '';
const themeOf = x => x.dk && x.dk[x.n - 1] ? x.dk[x.n - 1].split('.')[0] : '';
const THEMES = Object.keys(QUIZ);
// les questions d'anime (anime.js) se jouent aussi à plusieurs : un thème par anime, à part de la culture générale
const ANIMES = Object.entries((window.ANIME || { quiz: {} }).quiz).map(([n, l], i) => { QUIZ['a' + i] = { n, q: l.map(([q, o, v]) => [v || 2, q, ...o, '']) }; return 'a' + i; });
const TOUS = () => S.set.cat === 'anime' ? ANIMES : THEMES, CHOIX = () => S.set.cat === 'anime' ? S.set.an : S.set.th;
const TOTAL = [...THEMES, ...ANIMES].reduce((n, k) => n + QUIZ[k].q.length, 0);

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
// me : mon identité dans la salle ; set : réglages ; seen : questions déjà jouées
const S = Object.assign({ me: null, at: 0, set: null, seen: [] }, store.get('qz_v1', {})); delete S.deck;
S.set = Object.assign({ tot: 20, sec: 20, th: [], an: [], cat: 'gen', niv: 1 }, S.set);
S.set.th = S.set.th.filter(k => THEMES.includes(k)); S.set.an = S.set.an.filter(k => ANIMES.includes(k));
const save = () => { S.at = Date.now(); store.set('qz_v1', S); };

// ---------- l'état de la partie, reconstruit à partir des messages ----------
// g : numéro de la partie (chaque « Rejouer » ajoute 1) ; step : 2n = question n posée, 2n+1 = réponse n montrée
const LOBBY = 1e7, FIN = 1e6;
const empty = () => ({ people: {}, lead: null, g: 0, gid: '', step: LOBBY, qs: {}, rv: {}, fin: null, ans: {}, stop: null, th: null, used: false });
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
const away = p => p !== S.me.pid && !!G.people[p] && G.people[p].off > 0 && Date.now() - skew - G.people[p].off > 6000;   // téléphone verrouillé depuis un moment
const paused = () => !!G.stop && G.stop.on && G.stop.gid === G.gid && G.stop.n === n();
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
  else if (d.k === 'off') { const p = G.people[d.pid]; if (p && d.t >= (p.offT || 0)) Object.assign(p, { offT: d.t, off: d.on ? at : 0 }); }
  else if (d.k === 'th' && Array.isArray(d.v)) { if (!G.th || d.t >= G.th.t) G.th = { t: d.t, v: d.v.filter(k => QUIZ[k]), cat: d.cat }; }
  else if (d.k === 'stop') { if (!G.stop || d.t >= G.stop.t) G.stop = d; }
  else if (d.k === 'a') { if (G.people[d.pid] && G.people[d.pid].off < at) G.people[d.pid].off = 0; const k = d.gid + '.' + d.n, m = G.ans[k] = G.ans[k] || {}, o = m[d.pid]; if (!o || d.ms < o.ms) m[d.pid] = { c: d.c, ms: d.ms }; late(d); }
  else if (['q', 'r', 'end', 'lobby'].includes(d.k)) {
    if (d.g < G.g || (d.g === G.g && G.gid && d.gid > G.gid)) return;
    if (d.gid !== G.gid) Object.assign(G, { g: d.g, gid: d.gid, step: -1, qs: {}, rv: {}, fin: null });
    if (d.k === 'q') { if (!G.qs[d.n]) { G.qs[d.n] = Object.assign({ at }, d); played(d); } G.step = Math.max(G.step, 2 * d.n); }
    if (d.k === 'r') { if (!G.rv[d.n] || d.na >= G.rv[d.n].na) G.rv[d.n] = Object.assign({}, d, { at: G.rv[d.n] ? G.rv[d.n].at : at }); G.step = Math.max(G.step, 2 * d.n + 1); }
    if (d.k === 'end') { if (!G.fin || d.na >= G.fin.na) G.fin = d; G.step = Math.max(G.step, FIN); }
    if (d.k === 'lobby') G.step = LOBBY;
  }
  if (!N.ready) return;
  if (G.step !== old || G.gid !== og) moved();
  render();
}
function played(d) {   // tout le monde s'en souvient : la prochaine partie n'y revient pas, même si quelqu'un d'autre la crée
  const id = d.dk && d.dk[d.n - 1]; if (id && !S.seen.includes(id)) { S.seen = [...S.seen, id].slice(-TOTAL); save(); }
}
function setLead(pid, v) { if (!G.lead || v > G.lead.v || (v === G.lead.v && pid < G.lead.pid)) G.lead = { pid, v }; }

// ---------- réseau ----------
const newId = () => S.me.pid + '.' + Date.now().toString(36) + rnd(46656).toString(36);
function stamp(msg) { msg.id = newId(); N.sent[msg.id] = Date.now(); receive(msg, Date.now() - skew); return msg; }   // je l'applique tout de suite chez moi
async function tellAll(msg) {   // une arrivée, ou ce que dit la personne qui mène : sur les trois serveurs, un seul suffit
  stamp(msg); const tok = N.tok, slow = setTimeout(() => { if (N.tok === tok) toast('Réseau lent, ça arrive…', 4000); }, 5000);
  for (;;) {
    try { await Promise.any(N.chans.map((c, i) => c.publish(msg, N.st[i] !== 'on'))); return clearTimeout(slow); }
    catch (e) { if (N.tok !== tok) return; netFail(e.errors && e.errors[0]); await new Promise(r => setTimeout(r, 3000)); if (N.tok !== tok) return; }
  }
}
let warned = false;
function tellOne(msg, turn) {   // une réponse : un serveur, aussitôt un autre s'il refuse, ou s'il tarde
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
    N.ready = true; hold = Date.now() + 1500; announce(); if (isLead() && G.step === LOBBY && !G.th && (CHOIX().length || S.set.cat === 'anime')) direThemes(); moved(true); render();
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
  const m = { k: 'join', pid: me.pid, name: me.name, t: Date.now(), lead: N.create && !G.lead ? 1 : 0 };
  tellAll(m);   // sur les trois serveurs : si l'un tombe, ceux qui arrivent plus tard connaissent quand même mon prénom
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
  return T0.t + introOf(x);
}
const introOf = x => x.dbl ? INTRO_FIN : INTRO;
const endOf = x => startOf(x) + x.sec * 1000;

// ---------- celui ou celle qui mène ----------
function draw(tot) {   // des questions jamais jouées, réparties entre les thèmes, de la plus facile à la plus dure
  const th = CHOIX().length ? CHOIX() : TOUS(), bon = l => S.set.niv === 0 ? l < 3 : S.set.niv === 2 ? l > 1 : true, key = (k, i) => k + '.' + i, out = [];
  const take = seen => {
    const piles = shuffle(th).map(k => shuffle(QUIZ[k].q.map((q, i) => bon(q[0]) ? key(k, i) : '').filter(x => x && !seen.has(x) && !out.includes(x))));
    while (out.length < tot && piles.some(p => p.length)) piles.forEach(p => { if (p.length && out.length < tot) out.push(p.pop()); });
  };
  take(new Set(S.seen));
  if (out.length < tot) { S.seen = S.seen.filter(x => !th.includes(x.split('.')[0])); take(new Set()); }   // tout a été joué : on recommence
  const lv = x => { const [k, i] = x.split('.'); return QUIZ[k].q[i][0]; }, t = x => x.split('.')[0];
  out.sort((a, b) => lv(a) - lv(b));
  for (let i = 1; i < out.length; i++) if (t(out[i]) === t(out[i - 1])) { const j = out.findIndex((x, z) => z > i && lv(x) === lv(out[i]) && t(x) !== t(out[i])); if (j > 0) [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
function begin() { const deck = draw(S.set.tot); G.fin = null; ask(1, G.g + 1, Date.now().toString(36) + rnd(1296).toString(36), deck, S.set.sec); }
function ask(k, g, gid, dk, sec) {   // dk : toute la partie voyage avec chaque question, pour que n'importe quel téléphone puisse la continuer
  const [t, i] = dk[k - 1].split('.'), x = QUIZ[t].q[i], tot = dk.length;
  tellAll({ k: 'q', g, gid, n: k, tot, sec, dk, th: QUIZ[t].n, q: x[1], o: x.slice(2, 6), x: x[6], dbl: k === tot && tot > 1 ? 1 : 0 });   // la bonne réponse est la première
}
function next() { const x = q(); if (!x) return; if (x.n >= x.tot) return finish(); ask(x.n + 1, G.g, G.gid, x.dk || draw(x.tot), x.sec); }
function finish() { const x = q(); if (x) tellAll(Object.assign({ k: 'end' }, tally(x.n), { aw: awards(x.n) })); }
const pause = on => tellAll({ k: 'stop', gid: G.gid, n: n(), on, t: Date.now() });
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
function waited() {   // qui on attend : pas les téléphones verrouillés, ni ceux qui sont muets depuis deux questions
  const k = n(), a = ansOf(k); return folks().filter(p => !a[p] && !away(p) && (k < 3 || ansOf(k - 1)[p] || ansOf(k - 2)[p] || G.people[p].t0 > (G.qs[k - 1] || q()).at));
}
let hold = 0;   // retour de verrouillage ou de coupure : le temps de savoir où en est la partie, ce téléphone ne décide de rien
function due() {   // il est temps de passer à la suite
  const x = q(), now = Date.now(); if (!x) return false;
  if (G.step & 1) return !paused() && now > stepAt + SHOW + NEXT;
  const all = !waited().length && Object.keys(ansOf(x.n)).length > 0; if (!all) allAt = 0; else if (!allAt) allAt = now;
  return now > endOf(x) + GRACE || (all && now - allAt > 500 && now > startOf(x) + 1000);
}
let doneAt = '', lateSince = 0, allAt = 0;
function drive() {   // la suite automatique. En retard, elle passe au téléphone suivant : d'abord ceux qui viennent de répondre
  const now = Date.now(), gone = !!G.lead && leadGone(); if (!netOn()) hold = now + 2500;
  if (now < hold || !(gone || due())) { lateSince = 0; return; }
  if (isLead()) { const k = G.gid + G.step; if (doneAt !== k) { doneAt = k; G.step & 1 ? next() : reveal(); } return; }
  const a = ansOf(n()), b = ansOf(n() - 1), w = p => away(p) ? -1 : a[p] ? 2 : b[p] ? 1 : 0, i = folks().filter(p => p !== G.lead.pid).sort((u, v) => w(v) - w(u) || G.people[u].t0 - G.people[v].t0).indexOf(S.me.pid);
  if (!lateSince) lateSince = now; if (i < 0 || now - lateSince < (gone || away(G.lead.pid) ? 500 : RELAIS) + 2500 * Math.min(i, 4) + (i > 4 ? hash(S.me.pid) % 4000 : 0)) return;
  lateSince = 0; const who = G.people[G.lead.pid] ? leadName() : ''; tellAll({ k: 'lead', pid: S.me.pid, v: G.lead.v + 1 });
  toast(gone || !who ? 'Ton téléphone mène la partie maintenant.' : `Le téléphone de ${who} ne répond plus. Le tien mène la partie.`, 4000);
}
let stepAt = 0, tapAt = 0;   // tapAt : l'écran vient de changer sous le doigt, on ignore les appuis un court instant
function moved(replay) {   // on change d'étape
  allAt = 0; stepAt = Date.now(); if (!replay) tapAt = stepAt; if (G.step === FIN && !replay && G.fin) setTimeout(() => { if (G.step === FIN) buzz([30, 60, 30, 60, 160]); }, 2600);   // le premier monte sur le podium
  if (G.step >= FIN || !S.me) return;
  const x = q(); if (!x) return;
  const by = Date.now() - skew - ((G.step & 1 ? G.rv[x.n] : x).at || 0); if (by > 2500 && by < 6e5) stepAt -= by - 700;   // arrivée en cours d'étape : même compte à rebours que les autres
  if (G.step & 1) {   // ma réponse n'a pas été comptée (serveur muet) : je la renvoie partout
    const r = G.rv[x.n], mine = ansOf(x.n)[S.me.pid]; buzz(right(mine, x) ? [20, 50, 60] : 12);
    if (mine && r.s[S.me.pid] && !r.s[S.me.pid][4] && !isLead()) { const m = { k: 'a', gid: x.gid, n: x.n, pid: S.me.pid, c: mine.c, ms: mine.ms, id: newId() }; ids.add(m.id); N.chans.forEach(c => c.publish(m).catch(() => {})); }
  } else buzz([15, 40, 15]);
}
const canTake = () => !isLead() && N.ready && G.step >= FIN && Date.now() - stepAt > 30000;   // au salon ou à la fin, si la personne qui mène s'est absentée

// ---------- écrans ----------
function mix(x) {   // les réponses ne sont pas dans le même ordre sur tous les téléphones : inutile de regarder le voisin
  const a = [0, 1, 2, 3]; let h = hash(x.gid + x.n + S.me.pid);
  for (let i = 3; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const et = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1];
const alone = () => !G.lead && !N.create && folks().every(p => p === S.me.pid);   // rien dans cette salle : le code est sans doute faux
let lastV = '';
function render() {
  const inGame = N.ready && G.step < LOBBY && G.step >= 0; keepAwake('qz', !!S.me && N.ready && G.step !== FIN);
  const x = inGame && G.step < FIN ? q() : null;
  const v = !S.me ? 'home' : !N.ready ? 'wait' : G.step === LOBBY || G.step < 0 ? alone() ? N.rd.filter(Boolean).length === RELAYS.length || Date.now() - N.since > 8000 ? 'vide' : 'wait' : 'lobby' : G.step >= FIN ? 'end' : !x ? 'wait' : G.step & 1 ? Date.now() - stepAt < SHOW ? 'reveal' : 'rank' : Date.now() < startOf(x) ? 'intro' : 'question';
  const at = v + (x ? x.gid + x.n : ''), neuf = at !== lastV; V.dataset.v = v; V.classList.toggle('fige', !neuf); if (x) V.style.setProperty('--intro', introOf(x) + 'ms');
  V.innerHTML = ({ rank: x && x.n >= x.tot ? suspense : ranking, home, wait, vide, lobby, intro, question, reveal: answer, end })[v](x);
  if (lastV && neuf) scrollTo(0, 0);
  if (neuf) said(v, x);
  lastV = at; paint();
}
// lecteur d'écran : une phrase par étape, dans une zone qui n'est jamais redessinée
const voix = document.createElement('p'); voix.className = 'qz-voix'; voix.setAttribute('role', 'status'); V.after(voix);
function said(v, x) {
  const r = x && G.rv[x.n], t = r && table(r), me = t && t.find(z => z.p === S.me.pid);
  voix.textContent = v === 'question' ? x.q : v === 'reveal' ? (right(ansOf(x.n)[S.me.pid], x) ? 'Bonne réponse. ' : 'La bonne réponse : ' + x.o[0] + '. ') : v === 'rank' && x.n < x.tot && me ? `Place ${me.rk} sur ${t.length}, ${me.tot} points.` : '';
  const el = v === 'reveal' && V.querySelector('.qz-top span'), av = G.rv[x && x.n - 1];   // les points gagnés montent sous les yeux
  if (el && me && me.gain) { el.dataset.val = av && av.s[S.me.pid] ? av.s[S.me.pid][0] : 0; tweenText(el, me.tot, pts, 900); }
}
const netLine = () => `<p class="qz-net"><i></i><span>Partie ${esc(S.me.code)}</span></p>`;
const quitB = '<button class="qz-link" data-a="leave">Quitter la partie</button>';
const takeB = () => canTake() ? `<button class="qz-link" data-a="take">${leadGone() ? 'Mener la partie' : `${esc(leadName())} n’est plus là ? Mener la partie`}</button>` : '';
const ABCD = '<span class="h-abcd qz-abcd" aria-hidden="true"><i>A</i><i>B</i><i>C</i><i>D</i></span>';
let viaAnime = false;   // arrivé par « Jouer tous ensemble » du quiz d'anime
window.quizEnsemble = () => { viaAnime = true; if (S.me && isLead() && G.step === LOBBY) { S.set.cat = 'anime'; save(); direThemes(); } location.hash = '#quiz'; if (!S.me || N.ready) render(); };
addEventListener('tabchange', () => { if (!onTabNow('quiz')) viaAnime = false; });
function home() {
  const code = (location.hash.match(/^#quiz\/(\d{4})$/) || [])[1] || '', name = `<input name="name" maxlength="16" placeholder="Ton prénom" aria-label="Ton prénom" enterkeyhint="go" value="${esc(store.get('mw_name', ''))}">`;
  if (code) return `<div class="qz-hero">${ABCD}<h2>Le Grand Quiz</h2></div><form class="qz-form" data-f="join" autocomplete="off"><p class="qz-inv">On t’attend dans la partie <b>${esc(code)}</b></p><input type="hidden" name="code" value="${esc(code)}">${name}<button class="qz-go">Rejoindre</button></form><button class="qz-link" data-a="autre">Autre code, ou nouvelle partie</button>`;
  return `<div class="qz-hero">${ABCD}<h2>Le Grand Quiz</h2><p>${viaAnime ? 'Quiz d’anime. Crée la partie, les autres entrent avec le code.' : `${pts(TOTAL)} questions, chacun sur son téléphone. Plus tu réponds vite, plus tu marques.`}</p></div>
    <form class="qz-form" data-f="join" autocomplete="off">${name}<div class="qz-duo">${codeInput('qz-code-in', '')}<button class="qz-go">Rejoindre</button></div><p class="qz-ou">ou</p><button type="button" class="qz-go qz-go2" data-a="create">Créer une partie</button></form>`;
}
const slow = () => N.since && Date.now() - N.since > 12000;   // aucun serveur ne répond : on le dit au lieu de tourner sans fin
const wait = () => `<div class="qz-mid"><b>${slow() && !N.ready ? 'Pas de réponse' : 'Connexion…'}</b><p>${slow() && !N.ready ? 'Les serveurs sont pleins ou injoignables. Vérifie ta connexion et garde la page ouverte, ça réessaie tout seul.' : 'Partie ' + esc(S.me.code)}</p></div>${quitB}`;
const vide = () => `<div class="qz-mid"><b>Personne dans la partie ${esc(S.me.code)}</b><p>Vérifie le code avec la personne qui l’a créée. Si la partie s’ouvre, tu y entres directement.</p></div><button class="qz-go" data-a="leave">Changer de code</button>`;
const seg = (k, vals, unit) => `<div class="qz-seg">${vals.map(x => `<button data-a="set" data-k="${k}" data-v="${x}" aria-pressed="${S.set[k] === x}" class="${S.set[k] === x ? 'on' : ''}">${x}${unit}</button>`).join('')}</div>`;
let thT = null;   // un seul message quand on a fini de choisir
const direThemes = () => { clearTimeout(thT); const tok = N.tok; thT = setTimeout(() => { if (N.tok === tok && isLead()) tellAll({ k: 'th', v: CHOIX(), cat: S.set.cat, t: Date.now() }); }, 600); };
let regle = false; const vus = new Set();   // vus : les prénoms déjà affichés au salon, seuls les nouveaux arrivent en sautant
const choisis = () => { const t = G.th; if (!t || !t.v.length && t.cat !== 'anime') return ''; const v = t.v.slice(0, 6);
  return `<div class="qz-choisis">${v.length ? v.map(k => `<span>${ico(k)}${esc(QUIZ[k].n)}</span>`).join('') + (t.v.length > 6 ? `<span>et ${t.v.length - 6} autres</span>` : '') : '<span>Quiz d’anime, tout mélangé</span>'}</div>`; };
function lobby() {
  const F = folks(), me = S.me, lead = isLead(), th = CHOIX(), all = !th.length, anime = S.set.cat === 'anime', url = location.origin + location.pathname + '#quiz/' + me.code;
  const list = `<h3 class="qz-h">Dans la partie <em>${F.length}</em></h3><div class="qz-chips">${F.map(p => `<span class="${p === me.pid ? 'me' : vus.has(p) ? '' : 'neuf'}">${esc(nameOf(p))}</span>`).join('')}</div>`;
  if (F.some(p => !vus.has(p))) setTimeout(() => F.forEach(p => vus.add(p)), 600);
  const box = `<div class="qz-code"><div><span>Code de la partie</span><b>${esc(me.code)}</b><button data-a="share" data-url="${esc(url)}">Envoyer le lien</button></div>${qr(url)}</div>`;
  if (!lead) return netLine() + `<div class="qz-mid"><b>C’est bon, tu y es</b><p>${leadGone() ? 'Plus personne ne mène la partie.' : esc(leadName()) + ' va lancer le quiz.'}</p></div>${choisis()}${list}${box}${takeB()}${quitB}`;
  const NIV = ['Facile', 'Mélangé', 'Corsé'], sum = `${S.set.tot} questions, ${S.set.sec}\u00a0s, niveau ${NIV[S.set.niv].toLowerCase()}`;
  return netLine() + box + list + (F.length < 2 ? '<p class="qz-note">Fais scanner le code autour de toi.</p>' : '') +
    (ANIMES.length ? `<div class="qz-seg qz-cat">${[['gen', 'Culture générale'], ['anime', 'Anime']].map(([c, t]) => `<button data-a="cat" data-v="${c}" aria-pressed="${S.set.cat === c}" class="${S.set.cat === c ? 'on' : ''}">${t}</button>`).join('')}</div>` : '') +
    `<h3 class="qz-h">${anime ? 'Anime' : 'Thèmes'} <em>${all ? 'Tous' : th.length}</em></h3><div class="qz-th"><button data-a="th" data-v="" aria-pressed="${all}" class="${all ? 'on' : ''}">Tout mélanger</button>${TOUS().map(k => `<button data-a="th" data-v="${k}" aria-pressed="${th.includes(k)}" class="${th.includes(k) ? 'on' : ''}">${ico(k)}<span>${esc(QUIZ[k].n)}</span></button>`).join('')}</div>` +
    `<details class="qz-more"${regle ? ' open' : ''}><summary><span>Réglages<small>${sum}</small></span></summary><h3 class="qz-h">Questions</h3>${seg('tot', [10, 15, 20, 30], '')}<h3 class="qz-h">Temps pour répondre</h3>${seg('sec', [10, 15, 20, 30], '\u00a0s')}<h3 class="qz-h">Niveau</h3><div class="qz-seg">${NIV.map((t, i) => `<button data-a="set" data-k="niv" data-v="${i}" aria-pressed="${S.set.niv === i}" class="${S.set.niv === i ? 'on' : ''}">${t}</button>`).join('')}</div>
    <p class="qz-note">Les questions déjà posées ne reviennent pas, même demain.</p></details>${quitB}
    <div class="qz-bar"><button class="qz-go" data-a="begin">Lancer le quiz</button></div>`;
}
const score = x => { const r = G.rv[x.n] || G.rv[x.n - 1], me = r && r.s[S.me.pid]; return me ? me[0] : 0; };
const head = x => `<div class="qz-top"><b>Question ${x.n} sur ${x.tot}</b>${score(x) ? `<span aria-label="${score(x)} points">${pts(score(x))}</span>` : ''}</div>`;
function enjeu(r) {   // ce qui se joue pour moi, en une phrase
  const T = r ? table(r) : [], i = T.findIndex(z => z.p === S.me.pid), me = T[i], pt = d => pts(d) + (d > 1 ? '\u00a0points' : '\u00a0point');
  if (!me || T.length < 2 || !T[0].tot) return '';
  if (me.rk === 1) { const o = T.filter(z => z.rk === 1 && z !== me).map(z => nameOf(z.p)); return o.length ? `À égalité en tête avec ${et(o.slice(0, 2))}.` : `Tu mènes, ${pt(me.tot - T[1].tot)} devant ${nameOf(T[1].p)}.`; }
  const up = T[me.rk - 2]; return `${pt(up.tot - me.tot)} derrière ${nameOf(up.p)}.`;
}
const intro = x => head(x) + `<div class="qz-card qz-intro">${x.dbl ? `<h2>Dernière question</h2><p>Les points comptent double. ${esc(enjeu(G.rv[x.n - 1]))}</p>` : `${ico(themeOf(x))}<h2>${esc(x.th)}</h2>`}</div><div class="qz-opts qz-vide" aria-hidden="true">${'<button disabled><i></i></button>'.repeat(4)}</div><div class="qz-pied"></div>`;
const quest = x => `<h2 class="qz-q ${x.q.length < 42 ? 'court' : x.q.length > 70 ? 'long' : ''}"><span>${typo(x.q).replace(/\S+-\S+/g, '<span class="nb">$&</span>')}</span></h2>`;
function question(x) {
  const a = ansOf(x.n)[S.me.pid];
  return head(x) + `<div class="qz-card"><p class="qz-time"><span class="qz-sec" role="timer"></span><small>${x.dbl ? 'Points doublés' : ico(themeOf(x)) + esc(x.th)}</small></p>${quest(x)}</div>
    <div class="qz-opts">${mix(x).map(c => `<button data-a="ans" data-c="${c}" class="${a ? a.c === c ? 'on' : 'off' : ''}"${a ? ' disabled' : ''}><i></i><span>${esc(x.o[c])}</span></button>`).join('')}</div>
    <div class="qz-pied"><p class="qz-wait"></p>${isLead() && a ? '<button data-a="cut">Passer</button>' : ''}</div>`;
}
// classement : r.s = { joueur: [total, gagné, série, bonnes réponses, a répondu] }
function table(r) {
  const L = Object.keys(r.s).sort((a, b) => r.s[b][0] - r.s[a][0] || r.s[b][3] - r.s[a][3] || (nameOf(a) < nameOf(b) ? -1 : 1));
  return L.map(p => ({ p, rk: 1 + L.filter(z => r.s[z][0] > r.s[p][0]).length, tot: r.s[p][0], gain: r.s[p][1], good: r.s[p][3] }));
}
const row = z => `<li class="${z.p === S.me.pid ? 'me' : ''}"><i>${z.rk}</i><span>${esc(nameOf(z.p))}</span><b>${pts(z.tot)}</b></li>`;
function suite(x) {   // la partie avance toute seule ; la personne qui mène peut aller plus vite, faire une pause ou s'arrêter là
  const what = x.n >= x.tot ? 'Résultat final' : x.n === x.tot - 1 ? 'Dernière question' : 'Question suivante';
  if (paused()) return `<div class="qz-bar qz-arret"><p>${isLead() ? 'En pause' : esc(leadName()) + ' a mis la partie en pause'}</p><button class="qz-go" data-a="next">Reprendre</button>${isLead() && x.n < x.tot ? '<button class="qz-link" data-a="stopper">Arrêter là et voir le résultat</button>' : ''}</div>`;
  return isLead() ? `<div class="qz-bar qz-mene"><button class="qz-go qz-go2" data-a="pause">Pause</button><button class="qz-go qz-file" data-a="next"><span>${what}</span></button></div>` : `<div class="qz-bar"><p class="qz-file"><span>${what} dans <b class="qz-dans"></b></span></p></div>`;
}
const sait = x => `<div class="qz-card qz-sait"><p class="qz-right">${esc(x.o[0])}</p>${x.x ? `<p class="qz-fun">${typo(x.x)}</p>` : ''}</div>`;
function answer(x) {
  const r = G.rv[x.n], me = r.s[S.me.pid], A = ansOf(x.n), mine = A[S.me.pid], ok = right(mine, x), nb = c => folks().filter(p => A[p] && A[p].c === c).length;
  const bonus = ok && me ? 100 * Math.min(me[2] - 1, 5) : 0;
  return head(x) + `<div class="qz-card qz-dit ${ok ? 'ok' : 'ko'}"><p class="qz-time"><span class="qz-res">${ok ? 'Bonne réponse' : mine ? 'Raté' : 'Pas de réponse'}</span>${ok && me && me[4] ? `<b>+${pts(me[1])}</b>` : ''}</p>${quest(x)}</div>
    <div class="qz-opts fini">${mix(x).map(c => `<button disabled class="${c === 0 ? 'vrai' : 'off'}${mine && mine.c === c ? ' on' : ''}"><i></i><span>${esc(x.o[c])}</span>${nb(c) ? `<b>${nb(c)}</b>` : ''}</button>`).join('')}</div>
    <div class="qz-pied"><p class="qz-stat">${bonus ? `${me[2]} de suite, ${bonus} points de bonus.` : r.fast ? `Réponse la plus rapide : ${esc(nameOf(r.fast[0]))}, ${secs(r.fast[1])}` : 'Personne n’a trouvé.'}</p></div>`;
}
function ranking(x) {
  const r = G.rv[x.n], T = table(r), av = G.rv[x.n - 1] ? table(G.rv[x.n - 1]) : T, i = T.findIndex(z => z.p === S.me.pid), top = T[0] && T[0].tot || 1;
  const li = z => { const o = av.findIndex(y => y.p === z.p), d = o < 0 ? 0 : Math.min(o, 5) - Math.min(T.indexOf(z), 5); return `<li class="${z.p === S.me.pid ? 'me' : ''}" style="--d:${d};--w:${(z.tot / top).toFixed(3)}"><i>${z.rk}</i><span>${esc(nameOf(z.p))}</span>${z.gain ? `<small>+${pts(z.gain)}</small>` : ''}<b>${pts(z.tot)}</b></li>`; };
  return head(x) + sait(x) + `<ol class="qz-list qz-course">${T.slice(0, i > 4 ? 4 : 5).map(li).join('')}${i > 4 ? li(T[i]) : ''}</ol><p class="qz-enjeu">${i < 0 ? 'Tu entres au classement à la prochaine question.' : esc(enjeu(r))}</p>${suite(x)}`;
}
// après la dernière question, pas de classement : il se découvre sur le podium, en même temps pour tout le monde
const suspense = x => head(x) + sait(x) + `<h2 class="qz-qui">Qui gagne ?</h2><ol class="qz-podium qz-ombre" aria-hidden="true">${[2, 1, 3].slice(0, Math.max(2, folks().length)).map(k => `<li class="m${k}"><div><b>${k}</b></div></li>`).join('')}</ol>${suite(x)}`;
const winners = T => { const L = T[0] && T[0].tot ? T.filter(z => z.rk === 1).map(z => nameOf(z.p)) : []; return !L.length ? 'Personne n’a marqué' : L.length > 3 ? L.length + ' à égalité' : et(L) + (L.length > 1 ? ' à égalité' : ' gagne'); };
function end() {
  const r = G.fin, T = table(r), me = T.find(z => z.p === S.me.pid), w = r.aw || {};
  const aw = [w.fast && `La réponse la plus rapide : ${nameOf(w.fast[0])}, ${secs(w.fast[1])}.`, w.run && w.run[1] > 1 && `La plus longue série : ${nameOf(w.run[0])}, ${w.run[1]} bonnes réponses de suite.`, w.hard && `La question la plus dure : « ${w.hard[0]} » ${w.hard[1] ? `Trouvée par ${w.hard[1]} sur ${T.length}.` : 'Personne n’a trouvé.'}`].filter(Boolean);
  const pod = [1, 0, 2].filter(k => T[k] && T[0].tot).map(k => `<li class="m${Math.min(T[k].rk, 3)}${T[k].p === S.me.pid ? ' me' : ''}"><span>${esc(nameOf(T[k].p))}</span><div><b>${T[k].rk}</b><small>${pts(T[k].tot)}</small></div></li>`).join(''), rest = T.slice(pod ? 3 : 0);
  carte(r, T);
  return `<h2 class="qz-end${winners(T).length > 28 ? ' long' : ''}">${esc(winners(T))}</h2><p class="qz-moi">${me && me.rk > 1 ? `Tu finis ${me.rk}e sur ${T.length}` : ''}</p>${pod ? `<ol class="qz-podium">${pod}</ol>` : ''}
    ${rest.length ? `<ol class="qz-list qz-reste">${rest.map(row).join('')}</ol>` : ''}
    ${aw.length ? `<h3 class="qz-h">À retenir</h3><ul class="qz-aw">${aw.map(a => `<li>${typo(a)}</li>`).join('')}</ul>` : ''}
    ${isLead() ? '<button class="qz-link" data-a="lobby">Changer de thème ou de réglages</button>' : `<p class="qz-note">${leadGone() ? '' : esc(leadName()) + ' peut relancer une partie.'}</p>${takeB()}`}${quitB}${isLead() ? `<div class="qz-bar${pod ? ' qz-mene' : ''}">${pod ? '<button class="qz-go qz-go2" data-a="podium">Partager</button>' : ''}<button class="qz-go" data-a="begin">Rejouer</button></div>` : pod ? '<div class="qz-bar"><button class="qz-go qz-go2" data-a="podium">Partager le résultat</button></div>' : ''}`;
}
// ---------- l'image du podium, à envoyer dans la conversation ----------
let photo = null;   // préparée d'avance : le téléphone n'accepte de partager qu'aussitôt après l'appui
function carte(r, T) {
  const k = r.gid + r.na; if (photo && photo.k === k || !T[0] || !T[0].tot) return; const P = photo = { k, file: null };
  P.txt = 'Le Grand Quiz : ' + winners(T) + '.\n' + T.slice(0, 5).map(z => `${z.rk}. ${nameOf(z.p)}, ${pts(z.tot)}`).join('\n');
  const L = T.map(z => ({ rk: z.rk, nom: nameOf(z.p), tot: pts(z.tot) })), titre = winners(T);
  Promise.race([Promise.all(['400 60px "Lilita One"', '800 40px "Nunito"'].map(f => document.fonts.load(f))), new Promise(ok => setTimeout(ok, 3000))]).catch(() => {}).then(() => {
    const rest = L.slice(3, 15), W = 1080, H = 1130 + Math.ceil(rest.length / 2) * 78, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
    const T1 = '"Lilita One","Arial Black",sans-serif', T2 = 'Nunito,"Avenir Next",sans-serif';
    const mot = (t, x, y, px, f, col, max, al) => { g.fillStyle = col; g.textAlign = al || 'center'; do g.font = f.replace('#', px); while (g.measureText(t).width > max && (px -= 2) > 20); g.fillText(t, x, y); };
    g.fillStyle = '#15244a'; g.fillRect(0, 0, W, H);
    mot('Le Grand Quiz', W / 2, 110, 54, '400 #px ' + T1, '#bccaea', 900); mot(titre, W / 2, 230, 110, '400 #px ' + T1, '#fff', 980);
    [[1, 90, '#2b63ea', '#fff', 0], [0, 395, '#ffd21f', '#15244a', 0], [2, 700, '#d8303c', '#fff', 0]].forEach(([i, x]) => { const z = L[i]; if (!z) return; const m = Math.min(z.rk, 3), h = [0, 520, 390, 290][m], y = 940 - h;
      g.fillStyle = ['', '#ffd21f', '#2b63ea', '#d8303c'][m]; g.beginPath(); g.moveTo(x, 940); g.lineTo(x, y + 36); g.quadraticCurveTo(x, y, x + 36, y); g.lineTo(x + 254, y); g.quadraticCurveTo(x + 290, y, x + 290, y + 36); g.lineTo(x + 290, 940); g.fill();
      const col = m === 1 ? '#15244a' : '#fff'; mot(z.nom, x + 145, y - 24, 46, '900 #px ' + T2, '#fff', 286); mot(String(z.rk), x + 145, y + 150, 150, '400 #px ' + T1, col, 200); mot(z.tot, x + 145, 904, 50, '400 #px ' + T1, col, 260); });
    rest.forEach((z, i) => { const x = i % 2 ? 560 : 90, y = 1020 + (i >> 1) * 78; mot(z.rk + '.', x, y, 40, '400 #px ' + T1, '#bccaea', 80, 'left'); mot(z.nom, x + 66, y, 40, '800 #px ' + T2, '#fff', 262, 'left'); mot(z.tot, x + 430, y, 38, '400 #px ' + T1, '#fff', 130, 'right'); });
    mot(location.host, W / 2, H - 50, 34, '800 #px ' + T2, '#bccaea', 900);
    c.toBlob(b => { if (b) P.file = new File([b], 'grand-quiz.png', { type: 'image/png' }); }, 'image/png');
  });
}
function share(o, txt) {   // ce que le téléphone sait faire : image, texte, sinon copie
  if (navigator.share) return void navigator.share(o).catch(() => {});
  navigator.clipboard ? navigator.clipboard.writeText(txt).then(() => toast('Copié, tu peux le coller')).catch(() => toast(txt, 5000)) : toast(txt, 5000);
}
let sending = '';
function paint() {   // ce qui bouge sans redessiner l'écran : temps, nombre de réponses, état du réseau
  const net = V.querySelector('.qz-net'); if (net) { net.className = 'qz-net' + (netOn() ? ' on' : ''); }
  const x = q(), file = V.querySelector('.qz-file'); if (!x) return;
  if (file) { const left = Math.max(0, stepAt + SHOW + NEXT - Date.now()), d = file.querySelector('.qz-dans'), t = String(Math.max(1, Math.ceil(left / 1000))); file.style.setProperty('--s', Math.min(1, 1 - left / NEXT)); if (d && d.textContent !== t) d.textContent = t; return; }
  const z0 = V.querySelector('.qz-sec'); if (!z0) return;
  const left = Math.max(0, (endOf(x) - Date.now()) / 1000), c = Math.ceil(left), a = ansOf(x.n), mine = a[S.me.pid], over = left <= 0;
  V.style.setProperty('--t', Math.min(1, left / x.sec)); V.classList.toggle('fin', c <= 5 && !mine); V.dataset.b = c % 2;
  if (z0.textContent !== String(c)) { z0.textContent = c; if (c < 4 && c && !mine) buzz(18); }
  const F = folks(), k = F.filter(p => a[p]).length, reste = waited().filter(p => p !== S.me.pid), z = V.querySelector('.qz-wait');
  const t = !netOn() ? 'Connexion perdue, ça revient…' : mine && sending === x.gid + x.n ? 'Envoi de ta réponse…' : over && !mine ? 'Temps écoulé' : mine && reste.length && reste.length < 4 && !over ? 'On attend ' + et(reste.map(nameOf)) : `${k} réponse${k > 1 ? 's' : ''} sur ${F.length}`;
  if (z.textContent !== t) z.textContent = t;
  if (over && !mine) V.querySelectorAll('.qz-opts button:not([disabled])').forEach(b => { b.disabled = true; b.classList.add('off'); });
}
let shown = '', tick = Date.now();
let left = false;   // je préviens que mon téléphone se verrouille : les autres ne m'attendent pas, et si je mène, un autre continue
document.addEventListener('visibilitychange', () => {
  hold = Date.now() + 2500; const off = document.hidden; if (!S.me || !N.ready || off === left || (off && (G.step >= FIN || !onTabNow('quiz')))) return;
  left = off; const m = { k: 'off', pid: S.me.pid, on: off ? 1 : 0, t: Date.now() };
  if (!off) return void tellOne(m, 0).catch(() => {});
  m.id = newId(); ids.add(m.id); const i = Math.max(0, N.st.indexOf('on')); N.chans[i].publish(m, true).catch(() => {});
});
setInterval(() => {
  const now = Date.now(); if (now - tick > 2500) hold = now + 2500; tick = now;
  if (!S.me || document.hidden || !onTabNow('quiz')) return; if (!N.ready) { if (slow()) render(); return; }
  drive(); const x = q(), k = [G.gid, G.step, x && !(G.step & 1) && Date.now() >= startOf(x), G.step & 1 && Date.now() - stepAt < SHOW, canTake(), paused(), alone() && now - N.since > 8000].join();
  if (k !== shown) { shown = k; render(); } else paint();
}, 200);

// ---------- actions ----------
V.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, x = q();
  if (a === 'ans') {
    if (!x || G.step & 1 || ansOf(x.n)[S.me.pid]) return; const t = Date.now(), s = startOf(x); if (t < s || t > endOf(x)) return;
    const k = sending = x.gid + x.n; buzz(12);
    const m = { k: 'a', gid: x.gid, n: x.n, pid: S.me.pid, c: +b.dataset.c, ms: t - s }, tok = N.tok;
    setTimeout(() => { if (N.tok === tok && N.sent[m.id]) N.chans.forEach(c => c.publish(m, true).catch(() => {})); }, 3000);   // acceptée par un serveur mais jamais revenue : les autres ne l'ont pas non plus, je l'envoie partout
    return void tellOne(m, x.n).then(() => { if (sending === k) { sending = ''; paint(); } }, netFail);
  }
  if (a === 'set') { S.set[b.dataset.k] = +b.dataset.v; save(); return render(); }
  if (a === 'cat') { S.set.cat = b.dataset.v; save(); buzz(8); direThemes(); return render(); }
  if (a === 'th') { const v = b.dataset.v, c = S.set.cat === 'anime' ? 'an' : 'th', t = S.set[c]; S.set[c] = !v ? [] : t.includes(v) ? t.filter(z => z !== v) : [...t, v]; if (S.set[c].length === TOUS().length) S.set[c] = []; save(); buzz(8); direThemes(); return render(); }
  if (a === 'share') return share({ title: 'Le Grand Quiz', text: 'Rejoins le quiz, code ' + S.me.code, url: b.dataset.url }, b.dataset.url);
  if (a === 'podium') { const f = photo && photo.file, o = f && navigator.canShare && navigator.canShare({ files: [f] }) ? { files: [f] } : { text: photo.txt }; return share(o, photo.txt); }
  if (a === 'create') { const nm = b.form.elements.name.value; return createRoom(nm, c => { S.set.cat = viaAnime ? 'anime' : 'gen'; enter(c, nm, true); }); }
  if (a === 'autre') { history.replaceState(null, '', '#quiz'); return render(); }
  if (a === 'leave') { if (N.ready && G.step < FIN && !confirm('Quitter la partie ? Tu retrouveras tes points si tu reviens avec le même code.')) return; return leave(); }
  if (a === 'take') { if (confirm('Mener la partie ? C’est ton téléphone qui lancera les questions.')) tellAll({ k: 'lead', pid: S.me.pid, v: (G.lead ? G.lead.v : 0) + 1 }); return; }
  if (Date.now() - tapAt < (a === 'begin' && G.step === FIN ? 3000 : 600)) return;   // double appui, ou « Rejouer » touché avant que le podium soit monté
  if (a === 'next' && !isLead() && paused()) tellAll({ k: 'lead', pid: S.me.pid, v: (G.lead ? G.lead.v : 0) + 1 });   // tout le monde peut sortir de la pause
  if (!isLead()) return;
  if (a === 'begin') return begin();
  if (a === 'next' && G.step & 1) return next();
  if (a === 'pause' && G.step & 1) return void pause(1);
  if (a === 'stopper' && G.step & 1) return finish();
  if (a === 'cut' && x && !(G.step & 1)) return reveal();
  if (a === 'lobby') return void tellAll({ k: 'lobby', g: G.g + 1, gid: 'L' + Date.now().toString(36) });
});
V.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, nm = f.elements.name.value;
  if (!f.elements.code.value && nm.trim()) { toast('Tape le code, ou crée une partie'); return f.elements.code.focus(); }
  enter(f.elements.code.value, nm, false);
});
V.addEventListener('toggle', e => { if (e.target.matches('.qz-more')) regle = e.target.open; }, true);

// démarrage : lien d'invitation, ou reprise de la partie en cours
{
  const hp = decodeURIComponent(location.hash.slice(1)).split('/'), code = hp[0] === 'quiz' && /^\d{4}$/.test(hp[1] || '') ? hp[1] : '';
  if (S.me && (deadRoom(S.me.code, S.at) || (code && code !== S.me.code))) S.me = null;
  if (S.me) connect(false);
}
addEventListener('hashchange', () => { const c = (location.hash.match(/^#quiz\/(\d{4})$/) || [])[1]; if (c && (!S.me || S.me.code !== c)) { if (S.me) { drop(); S.me = null; G = empty(); save(); } render(); } });
render();
})();
