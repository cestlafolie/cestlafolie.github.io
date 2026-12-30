// ===== Module : vote oui / non en direct =====
// Relais temps réel : serveur ntfy public (voir app.js). Les messages sont traités dans
// l'ordre du serveur, identique pour tout le monde :
//  - réinitialisation (admin) : tout repart à zéro
//  - nombre de joueurs (admin) : combien de votes on attend
//  - quand ce nombre est atteint : résultat affiché + nouveau vote ouvert automatiquement
//  - dans un vote, seul le 1er vote de chaque personne compte
//  - question (facultative) : n'importe qui l'écrit ou la corrige, jusqu'au premier bulletin. Un téléphone resté sur
//    l'ancienne version ignore ce message et compte les mêmes voix
// Les messages admin sont signés (ECDSA) ; la clé privée n'est déchiffrable qu'avec le mot de passe.
(() => {
const TOPIC = 'badgheure-vote-k7q2m9x4w8d1p5z3';
precharge('vote', 'bureau couvercle verre bulletin tampon encre papier cachet-oui cachet-non'.split(' ').map(k => `img/vote/${k}.webp`));
const VADMIN={"pub": "BGKNAOmBPq8xA3rP2cDHYwCc8o934fn3ZkpfQ0iLzx3Gt7JQTrsFfOrjOxvIffjdqiYSBjFEPBbjC5aQcpqJY0Q=", "salt": "YQMGtoxCJY8t4lbb2vEyqQ==", "iv": "rTg0JvMT9iAj0pyD", "ct": "0kTUaUT1nJG7/1vhODkvY6JMuV8ph88LTVQvlbMoNgUBRETQSTMGmIo0uAqL8fPowFbjOnQOjFxjO0yaXIEy71k/mDVqOu9cbllYD44cB8MPlyM/TetLqvY8ugyMR7EVgQnhYG/5drTDgW/MfNJ5tIOz/Q7ALfie7HWU2ouBy5AB8nV6RU2+ievEuttvaSWlfamafsUyZImilw=="};

// ---- état
let timeline = [], seen = new Set(), pending = null, live = false, lastRounds = null, adminKey = null;
const nonces = new Set();
let queue = Promise.resolve();

const store = {   // accès protégé à la mémoire du téléphone (peut être refusé en navigation privée)
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  del: k => { try { localStorage.removeItem(k); } catch {} },
};
const me = (() => {
  let v = store.get('badgheure_voter');
  if (!v) { v = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join(''); store.set('badgheure_voter', v); }
  return v;
})();

// ---- calcul du résultat à partir de l'historique
function tally() {
  let max = 0, ballots = new Map(), last = null, rounds = 0, q = '';
  const close = () => { let o = 0, n = 0; ballots.forEach(v => v === 'oui' ? o++ : n++); last = { oui: o, non: n, q }; rounds++; ballots = new Map(); q = ''; };
  for (const e of timeline) {
    if (e.k === 'reset') { ballots = new Map(); last = null; rounds = 0; q = ''; }
    else if (e.k === 'q') { if (!ballots.size) q = e.q; }
    else if (e.k === 'players') { max = e.n; if (max && ballots.size >= max) close(); }
    else if (!ballots.has(e.u)) { ballots.set(e.u, e.v); if (max && ballots.size >= max) close(); }
  }
  return { ballots, last, rounds, max, q };
}

// ---- affichage
function setLive(on, txt) { const el = $('voteLive'); el.classList.toggle('on', on); el.lastElementChild.textContent = txt; }

function render() {
  const { ballots, last, rounds, max, q } = tally();
  // vote optimiste : affiché tout de suite, en attendant la confirmation du serveur
  if (pending && timeline.slice(pending.idx).some(e => e.u === me)) pending = null;
  const mine = ballots.has(me) || !!pending, tot = ballots.size + (pending && !ballots.has(me) ? 1 : 0), left = max - tot;

  // pendant le vote, on ne montre que le NOMBRE de bulletins : jamais la répartition, jamais son propre choix
  $('vRound').textContent = 'Manche ' + (rounds + 1);
  const ask = $('vAsk'), free = !tot;   // la question se fige au premier bulletin
  ask.textContent = q || (free ? 'Écrire la question' : 'Question posée à voix haute'); ask.className = 'v-ask ' + (q ? 'dite' + (q.length > 45 ? ' long' : '') : free ? 'vide' : 'orale'); ask.disabled = !free;
  $('vPrev').textContent = last ? 'Manche ' + rounds + ' : ' + (last.oui > last.non ? 'adopté' : 'rejeté') + ' ' + last.oui + ' à ' + last.non : '';
  $('vCount').textContent = tot;
  $('vOf').textContent = max ? 'sur ' + max : tot > 1 ? 'bulletins' : 'bulletin';
  const pile = $('vPile');
  while (pile.children.length > Math.min(tot, 40)) pile.lastChild.remove();
  while (pile.children.length < Math.min(tot, 40)) {   // un bulletin plié par vote, tous identiques
    const i = pile.children.length, f = document.createElement('i');
    f.style.cssText = `left:${2 + (i % 5) * 18.5 + (i * 7) % 5 * .8}%;bottom:${4 + (i / 5 | 0) * 13}px;--r:${(i * 47) % 34 - 17}deg`;
    if (pending && i === tot - 1) f.className = 'mien';   // le sien n'arrive qu'après le vol
    pile.append(f);
  }
  $('mod-vote').classList.toggle('fait', mine);
  document.querySelectorAll('.vote-btn').forEach(b => { b.disabled = mine; if (mine) b.classList.remove('choisi'); });
  const slow = pending && Date.now() - pending.at > 1500, alone = !mine && max > 1 && left === 1;
  $('voteMine').textContent = !mine ? (document.querySelector('.vote-btn.choisi') ? 'Glisse-le, ou touche-le encore' : alone ? 'Il ne manque plus que ton bulletin' : 'Glisse ton bulletin dans l’urne')
    : slow ? 'Envoi de ton bulletin…' : !max ? (adminKey ? 'Touche « admin » pour dépouiller' : 'L’admin lancera le dépouillement') : left > 1 ? 'On attend encore ' + left + ' votes' : 'On attend le dernier vote';
  if (alone && live && !$('mod-vote').classList.contains('seul')) buzz([20, 60, 20]);
  $('mod-vote').classList.toggle('seul', alone);

  if (live && last && lastRounds !== null && rounds !== lastRounds) depouiller(last, rounds);
  lastRounds = last ? rounds : 0;
  $('aNote').textContent = max ? 'À ' + max + (max > 1 ? ' bulletins' : ' bulletin') + ', le résultat tombe tout seul.' : 'Sans nombre, c’est toi qui dépouilles.';
  const pl = $('votePlayers'); if (document.activeElement !== pl) pl.value = max || '';
}

// ---- dépouillement : un oui, un non, un oui… jusqu'à ce qu'un camp n'ait plus rien, avec un silence avant le bulletin
// qui décide. Même ordre sur tous les téléphones, et il ne dit rien de l'ordre des votes.
let depT = [];
function depouiller({ oui: o, non: n, q }, round, again) {   // again : on revoit un résultat déjà connu
  const d = $('vDep'), list = [], calm = again || matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (let i = 0; i < Math.max(o, n); i++) { if (i < o) list.push('oui'); if (i < n) list.push('non'); }
  let left = o > n ? Math.floor((o + n) / 2) + 1 : Math.ceil((o + n) / 2);
  const key = list.findIndex(c => c === (o > n ? 'oui' : 'non') && !--left);
  depT.forEach(clearTimeout); depT = [];
  if ($('vPose').open) $('vPose').close();
  const at = (ms, f) => depT.push(setTimeout(f, calm ? 0 : ms)), step = Math.min(300, 3300 / list.length), hold = i => list.length > 1 && i >= key ? 700 : 0;
  d.className = 'dep'; d.style.setProperty('--h', `min(7dvh, ${(q ? 30 : 34) / Math.max(o, n, 1)}dvh)`);
  d.innerHTML = `<p class="dep-k">Manche ${round}</p><p class="dep-q"></p><div role="status"><h2 class="dep-v">On dépouille</h2><p class="dep-s">&nbsp;</p></div>
    <div class="dep-piles"><div data-c="oui"><b>0</b><span>Oui</span></div><div data-c="non"><b>0</b><span>Non</span></div></div>
    <button class="dep-go">${again ? 'Fermer' : 'Passer à la manche ' + (round + 1)}</button>`;
  d.querySelector('.dep-q').textContent = q;
  d.hidden = false;
  list.forEach((c, i) => at(750 + i * step + hold(i), () => {
    const col = d.querySelector(`[data-c=${c}]`), nb = col.firstChild;
    nb.textContent = +nb.textContent + 1; nb.after(document.createElement('i')); if (!again) buzz(8);
  }));
  at(750 + list.length * step + 1350, () => {
    d.classList.add(o > n ? 'adopte' : 'rejete', 'fini');
    d.querySelector('.dep-v').textContent = o > n ? 'Adopté' : 'Rejeté';
    d.querySelector('.dep-s').textContent = o === n ? 'Égalité : le non l’emporte' : o + n === Math.max(o, n) ? 'À l’unanimité' : Math.abs(o - n) === 1 ? 'À une voix près' : Math.abs(o - n) + ' voix d’écart';
    if (!again) buzz([30, 50, 90]);
  });
  d.querySelector('.dep-go').onclick = () => { d.hidden = true; };
}
$('vPrev').onclick = () => { const { last, rounds } = tally(); if (last) depouiller(last, rounds, true); };
const scheduleRender = rafBatch(render);

// ---- réception des messages
const ballotIds = new Set();   // un bulletin envoyé deux fois (réseau coupé) ne compte qu'une fois, même si la manche a changé
function handle(d) {
  if (d.k === 'reset') timeline.push({ k: 'reset' });
  else if (d.k === 'players' && Number.isInteger(d.n) && d.n >= 0 && d.n <= 99) timeline.push({ k: 'players', n: d.n });
  else if (d.k === 'v' && (d.v === 'oui' || d.v === 'non') && typeof d.u === 'string' && d.u.length <= 40) {
    if (typeof d.b === 'string') { if (ballotIds.has(d.b)) return; ballotIds.add(d.b); }
    timeline.push({ k: 'v', u: d.u, v: d.v });
  }
  else if (d.k === 'q' && typeof d.q === 'string') {
    if (typeof d.b === 'string') { if (ballotIds.has(d.b)) return; ballotIds.add(d.b); }
    timeline.push({ k: 'q', q: d.q.replace(/\s+/g, ' ').trim().slice(0, 80) });
  }
  else return;
  scheduleRender();
}

// ---- connexion temps réel
const CACHE = 'badgheure_vote_cache', MAX_AGE = 11 * 3600;   // le serveur garde les messages 12 h
let cache = [];

function ingest(m, fromCache) {
  let d;
  try { d = JSON.parse(m.message); } catch { return; }
  if (!m.id || seen.has(m.id)) return; seen.add(m.id);
  if (!fromCache) { cache.push({ id: m.id, time: m.time, message: m.message }); saveCache(); pulseDot(); }
  if (d.k === 'reset' || d.k === 'players') queue = queue.then(() => verify(d)).then(ok => { if (ok) handle(d); });
  else queue = queue.then(() => handle(d));
}
let saveT = null;
function flushCache() { clearTimeout(saveT); try { localStorage.setItem(CACHE, JSON.stringify(cache.slice(-500))); } catch {} }
function saveCache() { clearTimeout(saveT); saveT = setTimeout(flushCache, 300); }
addEventListener('pagehide', flushCache);
function restoreCache() {   // affiche tout de suite le dernier état connu, avant même la connexion
  try {
    const now = Date.now() / 1000;
    cache = (JSON.parse(localStorage.getItem(CACHE)) || []).filter(m => m && m.time > now - MAX_AGE);
    cache.forEach(m => ingest(m, true));
  } catch { cache = []; }
}
function pulseDot() { const i = $('voteLive').firstElementChild; i.classList.remove('tick'); void i.offsetWidth; i.classList.add('tick'); i.addEventListener('animationend', () => i.classList.remove('tick'), { once: true }); }

// Connexion (voir roomTopic dans app.js) : ouverte seulement quand l'onglet du vote est affiché
const conn = roomTopic(TOPIC, {
  active: () => onTabNow('vote'),
  onStatus: s => setLive(s === 'on', s === 'on' ? 'en direct' : s === 'offline' ? 'hors ligne' : 'connexion'),
  onReady: () => { live = true; },
  onMessage: (d, m) => ingest(m, false),
});
const publish = obj => conn.publish(obj);

// ---- voter
const tag = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(36)).join('');
async function deposer(b) {
  if (b.disabled) return;
  voler(b); pending = { v: b.dataset.v, idx: timeline.length, at: Date.now() }; buzz(20); render(); setTimeout(render, 1600);
  $('mod-vote').classList.remove('neuf'); store.set('badgheure_deja', '1');
  try {
    await publish({ k: 'v', v: b.dataset.v, u: me, b: tag() });
    setTimeout(() => { if (pending) { pending = null; scheduleRender(); } }, 10000);
  } catch (e) { pending = null; render(); netFail(e); }
}
// le bulletin se retourne, se plie et passe par la fente
function voler(b) {
  const r = b.getBoundingClientRect(), s = $('vSlot').getBoundingClientRect(), f = document.createElement('div');
  f.className = 'v-vol'; f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  document.body.append(f);
  const k = s.width * .82 / r.width, hh = r.height * k * .5, x = s.left + s.width / 2 - r.left - r.width / 2, y = s.top + s.height / 2 - hh / 2 - r.top - r.height / 2;
  const a = f.animate([
    { transform: 'none', clipPath: 'inset(0)' },
    { transform: `translate(${x}px,${y - 14}px) scale(${k},${k * .5})`, clipPath: 'inset(0)', offset: .55, easing: 'ease-in' },
    { transform: `translate(${x}px,${y + hh}px) scale(${k},${k * .5})`, clipPath: 'inset(0 0 100% 0)' },
  ], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)' });
  a.onfinish = a.oncancel = () => f.remove();
}
document.querySelectorAll('.vote-btn').forEach(b => {
  let id = null, x0, y0, dy = 0, drag = false;
  b.onpointerdown = e => { if (b.disabled || id !== null) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; dy = 0; drag = false; b.setPointerCapture(id); };
  b.onpointermove = e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0; dy = e.clientY - y0;
    if (!drag && Math.hypot(dx, dy) < 9) return;
    drag = true; b.classList.add('pris');
    b.style.transform = `translate(${dx}px,${Math.min(dy, 24)}px) rotate(${dx * .05}deg) scale(${1 - Math.min(.4, Math.max(0, -dy) / 520)})`;
    $('vUrne').classList.toggle('vise', dy < -70);
  };
  const end = ok => { if (id === null) return; id = null; $('vUrne').classList.remove('vise'); if (ok && drag && dy < -70) deposer(b); b.classList.remove('pris'); b.style.transform = ''; };
  b.onpointerup = () => end(true); b.onpointercancel = () => end(false);
  // sans glisser : un premier appui choisit, un second dépose (pas de vote par erreur, et le clavier marche)
  b.onclick = () => {
    if (b.disabled || drag) { drag = false; return; }
    if (b.classList.contains('choisi')) return deposer(b);
    document.querySelectorAll('.vote-btn').forEach(x => x.classList.toggle('choisi', x === b)); buzz(); render();
  };
});

// ---- feuilles posées sur l'écran : la question, l'admin
function sheet(d, on) {
  if (on === d.open) return;
  if (!on) return d.close ? d.close() : d.removeAttribute('open');
  d.showModal ? d.showModal() : d.setAttribute('open', '');
}
for (const d of [$('vPose'), $('adminWrap')]) {
  d.onclick = e => { const r = d.getBoundingClientRect(); if (e.target === d && e.clientY > r.bottom) sheet(d, false); };   // toucher à côté ferme
  d.querySelector('.v-x').onclick = () => sheet(d, false);
}
addEventListener('tabchange', () => { if (!onTabNow('vote')) { sheet($('vPose'), false); sheet($('adminWrap'), false); $('vDep').hidden = true; } });

// ---- des idées quand personne n'en a : une au hasard, sans revoir la même avant d'avoir fait le tour
const IDEES = `On rejoue une partie ?|On dort tous ici ?|On commande à manger ?|On met la musique plus fort ?|Quelqu’un ici a triché ce soir ?|On sort marcher un peu ?|On refait la même fête l’an prochain ?|On part en vacances ensemble cet été ?|Quelqu’un ici cache un secret ?|On ouvre le dessert maintenant ?|Tu as déjà fouillé un téléphone ?|Tu as déjà menti à quelqu’un ici ?|Tu as déjà fait semblant de dormir ?|Tu as déjà pleuré devant un film ?|Tu as déjà oublié un anniversaire ici ?|Tu as déjà ri à un enterrement ?|Tu as déjà envoyé un message à la mauvaise personne ?|Tu as déjà fait semblant d’être malade ?|Tu as déjà stalké quelqu’un d’ici ?|Tu as déjà revendu un cadeau de Noël ?|Tu tiens tes résolutions plus d’un mois ?|Tu crois aux fantômes ?|Tu crois au coup de foudre ?|Tu pourrais vivre un mois sans téléphone ?|Tu sauterais en parachute ?|Tu mangerais un insecte pour 50 € ?|Tu lirais les pensées si tu pouvais ?|Tu voudrais connaître ton avenir ?|Tu partirais vivre à l’étranger demain ?|Tu raserais ta tête pour 1 000 € ?|Tu referais tout pareil cette année ?|Tu as passé une meilleure année que l’an dernier ?|L’ananas va sur la pizza ?|On dit pain au chocolat plutôt que chocolatine ?|Le ketchup va dans les pâtes ?|Le chat gagne contre le chien ?|La mer plutôt que la montagne ?|Le film est toujours moins bon que le livre ?|On met les céréales avant le lait ?|Les chaussettes dans les sandales, c’est permis ?|La raclette se mange aussi en été ?|Il faut répondre aux vocaux de plus d’une minute ?|On a le droit de spoiler une vieille série ?|Le 1er janvier, on fait le ménage ensemble ?|La personne qui reçoit choisit la musique ?|Le dernier arrivé paie sa tournée ?|On fait un karaoké ?|On joue au Loup-Garou maintenant ?|On change les équipes ?|On fait une photo de groupe ?|On interdit les téléphones pendant dix minutes ?|La personne la plus jeune fait la vaisselle ?|On raconte chacun son pire souvenir de soirée ?|Quelqu’un ici dansera sur une table ce soir ?|Quelqu’un va s’endormir avant 3 heures ?|Tu voterais pour toi-même comme président ?|Tu dirais oui à un tatouage choisi par nous ?|Tu nous confierais ton code de carte ?|On s’appelle tous dans dix ans ?|Cette soirée est la meilleure de l’année ?`.split('|');
let sac = [];
$('vIdee').onclick = () => { if (!sac.length) sac = IDEES.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); $('vQ').value = sac.pop(); buzz(8); };
// ---- poser la question
$('vAsk').onclick = () => { $('vQ').value = tally().q; sheet($('vPose'), true); $('vQ').focus(); };
$('vPoseF').onsubmit = async e => {
  e.preventDefault();
  const q = $('vQ').value.replace(/\s+/g, ' ').trim().slice(0, 80), now = tally(), btn = e.target.querySelector('.r-go');
  if (q === now.q) return sheet($('vPose'), false);
  if (now.ballots.size) { sheet($('vPose'), false); return toast('Trop tard : le vote a commencé'); }
  btn.disabled = true; btn.textContent = 'Envoi…';
  try { await publish({ k: 'q', q, b: tag() }); sheet($('vPose'), false); document.activeElement.blur(); } catch (x) { sheet($('vPose'), false); netFail(x); }
  btn.disabled = false; btn.textContent = 'Montrer à tout le monde';
};

// ---- admin
const b64 = x => Uint8Array.from(atob(x), c => c.charCodeAt(0));
const tob64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const pubKey = crypto.subtle.importKey('raw', b64(VADMIN.pub), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
const canon = d => JSON.stringify({ k: d.k, n: d.n ?? null, nonce: d.nonce });
const enc = s => new TextEncoder().encode(s);

async function verify(d) {
  try {
    if (typeof d.nonce !== 'string' || typeof d.sig !== 'string' || nonces.has(d.nonce)) return false;
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await pubKey, b64(d.sig), enc(canon(d)));
    if (ok) nonces.add(d.nonce);
    return ok;
  } catch { return false; }
}
async function signed(d) {
  d.nonce = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  d.sig = tob64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, adminKey, enc(canon(d))));
  return d;
}
const adminPublish = async d => publish(await signed(d));
async function unlock(pw) {
  const base = await crypto.subtle.importKey('raw', enc(pw), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(VADMIN.salt), iterations: 300000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(VADMIN.iv) }, k, b64(VADMIN.ct)));
}
async function setAdmin(pkcs8) {
  adminKey = pkcs8 ? await crypto.subtle.importKey('pkcs8', pkcs8, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']) : null;
  $('adminWrap').classList.toggle('open', !!adminKey);
  $('aPass').hidden = !!adminKey; $('aPanel').hidden = !adminKey; $('btnAdmin').classList.toggle('on', !!adminKey);
  render();
}
const say = (t, bad) => { const e = $('aSay'); e.textContent = t; e.classList.toggle('bad', !!bad); };

$('btnAdmin').onclick = () => { say(''); sheet($('adminWrap'), true); if (!adminKey) $('aPw').focus(); };
$('aPass').onsubmit = async e => {
  e.preventDefault();
  const pw = $('aPw').value.trim(), btn = e.target.querySelector('.r-go'); if (!pw || btn.disabled) return;
  btn.textContent = 'Vérification…'; btn.disabled = true; say('');
  try { const pk = await unlock(pw); store.set('badgheure_admin', tob64(pk)); $('aPw').value = ''; await setAdmin(pk); }
  catch { say('Mauvais mot de passe', true); $('aPw').select(); }
  btn.textContent = 'Entrer'; btn.disabled = false;
};
$('btnAdminOut').onclick = () => { store.del('badgheure_admin'); setAdmin(null); sheet($('adminWrap'), false); toast('Admin fermé'); };

async function sendPlayers(n) {
  n = Math.max(0, Math.min(99, Math.round(n || 0)));
  $('votePlayers').value = n || '';
  try { await adminPublish({ k: 'players', n }); say(''); } catch (e) { netFail(e); }
}
// dépouiller avant la fin : on annonce le nombre de bulletins déjà là (la manche se ferme), puis on remet le nombre attendu
$('btnVoteClose').onclick = async () => {
  const { ballots, max } = tally(), n = ballots.size; if (!adminKey) return; if (!n) return say('L’urne est vide', true);
  try { const a = await signed({ k: 'players', n }), b = await signed({ k: 'players', n: max }); sheet($('adminWrap'), false); publish(a).catch(() => {}); await publish(b); } catch (e) { netFail(e); }
};
let plTimer = null;
const stepPlayers = delta => { const el = $('votePlayers'); el.value = Math.max(0, Math.min(99, (+el.value || 0) + delta)) || ''; clearTimeout(plTimer); plTimer = setTimeout(() => sendPlayers(+el.value), 600); };
$('plMinus').onclick = () => adminKey && stepPlayers(-1);
$('plPlus').onclick = () => adminKey && stepPlayers(1);
$('votePlayers').onchange = e => { if (adminKey) { clearTimeout(plTimer); sendPlayers(+e.target.value); } };
let sure = null;   // tout effacer : un second appui confirme
$('btnVoteReset').onclick = async e => {
  const b = e.currentTarget, back = () => { clearTimeout(sure); sure = null; b.textContent = 'Tout remettre à zéro'; };
  if (!adminKey) return;
  if (!sure) { b.textContent = 'Effacer pour tout le monde ?'; sure = setTimeout(back, 4000); return; }
  back(); sheet($('adminWrap'), false);
  try { await adminPublish({ k: 'reset' }); toast('Remis à zéro'); buzz(); } catch (x) { netFail(x); }
};

// ---- démarrage
{ const s = store.get('badgheure_admin'); if (s) setAdmin(b64(s)).catch(() => store.del('badgheure_admin')); }
$('mod-vote').classList.toggle('neuf', !store.get('badgheure_deja'));
restoreCache();
render();
})();
