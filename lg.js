// ===== Module : Loup-Garou =====
// En ligne : tout le monde rejoint la partie, on choisit qui est le narrateur ; son téléphone distribue les cartes,
// les voit toutes et note les éliminations. Sur un seul téléphone :
// 1. On ajoute les joueurs, on choisit le narrateur et les rôles.
// 2. On se passe le téléphone : chacun découvre son rôle en secret.
// 3. Le téléphone revient au narrateur : tous les joueurs sur un écran. Il touche un prénom pour voir la carte,
//    note les éliminations, et l'appli dit qui gagne.
(() => {
const V = $('lgView');
stableHTML(V);
const KEY = 'lg_v1';
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const rnd = n => { const lim = Math.floor(0x100000000 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- rôles ----------
const I = {   // silhouettes d'une seule couleur (currentColor), style tampon
  loup: '<path d="M10 56l5-34 9 9 8-17 8 17 9-9 5 34-22 6z"/><path d="M24 40h5l-2 4zM35 40h5l-3 4z" fill="var(--lg-bg)"/>',
  villageois: '<path d="M8 32L32 12l24 20h-6v24H14V32z"/><rect x="27" y="40" width="10" height="16" fill="var(--lg-bg)"/>',
  voyante: '<path d="M4 32s11-16 28-16 28 16 28 16-11 16-28 16S4 32 4 32z"/><circle cx="32" cy="32" r="9" fill="var(--lg-bg)"/><circle cx="32" cy="32" r="4.5"/>',
  sorciere: '<path d="M25 8h14v9l9 12v25a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V29l9-12z"/><path d="M20 36h24" stroke="var(--lg-bg)" stroke-width="3"/>',
  chasseur: '<path d="M32 6v12M32 46v12M6 32h12M46 32h12" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="32" cy="32" r="5"/>',
  cupidon: '<path d="M32 55S9 40 9 24a11 11 0 0 1 23-5 11 11 0 0 1 23 5c0 16-23 31-23 31z"/><path d="M6 50L50 10" stroke="var(--lg-bg)" stroke-width="3"/>',
  petite: '<path d="M12 58c0-18 9-30 20-30s20 12 20 30z"/><path d="M16 36c0-14 7-24 16-24s16 10 16 24c-5-6-10-8-16-8s-11 2-16 8z"/><circle cx="32" cy="40" r="7" fill="var(--lg-bg)"/>',
};
const icon = (r, cls = '') => `<img class="lg-ico lg-i-${r} ${cls}" src="img/lg/${r}.webp" alt="">`;
const ROLES = {
  loup: { n: 'Loup-Garou', camp: 'loups', d: 'Chaque nuit, avec les autres loups, tu choisis une victime. Le jour, fais-toi passer pour un villageois.' },
  grandloup: { n: 'Grand Méchant Loup', camp: 'loups', d: 'Tu chasses avec les loups. Tant qu’aucun loup n’est mort, tu dévores en plus une seconde victime, seul, chaque nuit.' },
  loupblanc: { n: 'Loup Blanc', camp: 'seul', d: 'Tu te réveilles avec les loups, mais tu joues seul : une nuit sur deux, tu peux dévorer un loup. Tu gagnes si tu es le dernier survivant.' },
  villageois: { n: 'Villageois', camp: 'village', d: 'Tu n’as pas de pouvoir. Écoute, observe et vote pour éliminer les loups.' },
  voyante: { n: 'Voyante', camp: 'village', d: 'Chaque nuit, tu découvres le rôle d’un joueur de ton choix.' },
  sorciere: { n: 'Sorcière', camp: 'village', d: 'Tu as une potion de vie pour sauver la victime des loups, et une potion de mort pour éliminer quelqu’un. Une seule fois chacune.' },
  chasseur: { n: 'Chasseur', camp: 'village', d: 'Si tu meurs, tu tires une dernière balle et tu emportes un joueur avec toi.' },
  cupidon: { n: 'Cupidon', camp: 'village', d: 'La première nuit, tu désignes deux amoureux. Si l’un meurt, l’autre meurt de chagrin.' },
  petite: { n: 'Petite Fille', camp: 'village', d: 'La nuit, tu peux entrouvrir les yeux pour espionner les loups… sans te faire repérer.' },
  maire: { n: 'Maire', camp: 'village', d: 'Un joueur tiré au sort, en plus de sa carte secrète. Sa voix compte double aux votes du village. S’il meurt, il désigne son successeur.' },
  garde: { n: 'Garde', camp: 'village', d: 'Chaque nuit, tu protèges un joueur (toi compris) contre les loups. Jamais le même deux nuits de suite.' },
  voleur: { n: 'Voleur', camp: 'village', d: 'La première nuit, tu peux voler le rôle d’un joueur. Il devient alors simple Villageois.' },
  idiot: { n: 'Idiot du Village', camp: 'village', d: 'Si le village vote contre toi, tu es épargné : ton rôle est révélé, mais tu ne peux plus voter.' },
  corbeau: { n: 'Corbeau', camp: 'village', d: 'Chaque nuit, tu désignes un joueur : il aura 2 voix de plus contre lui au vote du lendemain.' },
  sauvage: { n: 'Enfant Sauvage', camp: 'village', d: 'La première nuit, tu choisis un modèle. S’il meurt, tu deviens un Loup-Garou.' },
  ancetre: { n: 'Ancêtre', camp: 'village', d: 'Tu survis à la première attaque des loups. Mais si le village te tue (vote, Chasseur, Sorcière), tous les villageois perdent leurs pouvoirs.' },
  bouc: { n: 'Bouc Émissaire', camp: 'village', d: 'En cas d’égalité au vote du village, c’est toi qui es éliminé.' },
};
const SPECIAL = ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite', 'garde', 'voleur', 'idiot', 'corbeau', 'sauvage', 'ancetre', 'bouc'];
const WOLVES = ['loup', 'grandloup', 'loupblanc'];
function suggest(n) {
  const c = { loup: n <= 6 ? 1 : n <= 11 ? 2 : n <= 16 ? 3 : 4, grandloup: 0, loupblanc: 0 };
  SPECIAL.forEach(r => c[r] = 0);
  c.voyante = 1; c.sorciere = n >= 6 ? 1 : 0; c.chasseur = n >= 7 ? 1 : 0; c.cupidon = n >= 8 ? 1 : 0; c.petite = n >= 9 ? 1 : 0;
  c.garde = n >= 10 ? 1 : 0;
  return c;
}

// ---------- état ----------
let S = store.get(KEY, null) || { players: [], cfg: null, custom: false, g: null };
if (!('mode' in S)) S.mode = null;   // null = choix, 'local' = un téléphone, 'host' = narrateur en ligne, 'player' = joueur en ligne
const save = () => { S.at = Date.now(); store.set(KEY, S); };
const inGame = () => S.mode === 'local' ? S.players.filter(p => p !== S.narr) : S.players;   // le narrateur ne reçoit pas de carte
const n = () => inGame().length;
const cfg = () => (S.custom && S.cfg) ? Object.fromEntries(Object.keys(suggest(0)).map(k => [k, S.cfg[k] || 0])) : suggest(n());
const nVill = c => n() - Object.values(c).reduce((a, b) => a + b, 0);
const alive = () => S.g.p.map((p, i) => p.alive ? i : -1).filter(i => i >= 0);
const nameOf = i => S.g.p[i].name;
const roleOf = i => S.g.p[i].role;
// le Maire : un titre tiré au sort en plus de la carte (dans les parties d'avant la mise à jour, c'était une carte)
const mayorNow = () => S.g.mayorIdx ?? S.g.p.findIndex(p => p.role === 'maire');
const isMayor = i => mayorNow() === i;
const needHeir = () => { const m = mayorNow(); return m >= 0 && !S.g.p[m].alive; };
const isWolf = i => WOLVES.includes(roleOf(i)) || (roleOf(i) === 'sauvage' && S.g.wild);
const wolfCount = c => WOLVES.reduce((t, r) => t + (c[r] || 0), 0);

// ---------- rendu ----------
let lastAt = '';
let justOut = -1, sel = null, showRoles = false, nightOpen = false;   // joueur ouvert ? rôles visibles sur le tableau ? aide de la nuit dépliée ?
const hush = () => { sel = null; showRoles = false; };
function mountAll(html) {
  const el = V.querySelector('.lg-all'); if (el && el._html === html) return;
  if (el) el.remove(); if (!html) return;
  V.insertAdjacentHTML('beforeend', html); V.lastElementChild._html = html;
}
function render() {
  keepAwake('lg', S.mode !== 'player' && !!S.g && S.g.phase !== 'end');
  if (!S.mode) return home();
  if (S.mode !== 'local' && !S.online) return entry();
  if (S.mode === 'player') return playerView();
  const g = S.g;
  if (!g) return setup();
  ({ deal, handoff, board, end })[g.phase]();
  mountAll(g.phase === 'board' && sel != null ? sheet() : '');
  if (lastAt && g.phase !== lastAt) scrollTo(0, 0); lastAt = g.phase;
  if (S.mode === 'host') pushStatus();
}
function home() {
  V.innerHTML = `<div class="lg-hero">${icon('loup', 'big')}<div><h2>Loup-Garou</h2><p>Le village se réveille… mais certains ne sont pas ce qu\u2019ils prétendent.</p></div></div>
    <button class="lg-mode" data-a="m-host"><b>Créer une partie</b><span>Un téléphone par joueur. Vous choisissez ensemble qui est le narrateur.</span></button>
    <button class="lg-mode" data-a="m-player"><b>Rejoindre une partie</b><span>Avec le code, pour recevoir ta carte sur ton téléphone.</span></button>
    <button class="lg-mode lg-mode-alt" data-a="m-local"><b>Un seul téléphone</b><span>On se passe le téléphone pour découvrir son rôle.</span></button>`;
}

const pickNarr = (list, cur) => `<div class="lg-pick">${list.map(p => `<button data-a="narr" data-v="${esc(p.id)}" class="${p.id === cur ? 'on' : ''}">${esc(p.name)}</button>`).join('')}</div>
    ${list.length > 1 ? '<button class="lg-link" data-a="narr-rnd">Tirer le narrateur au hasard</button>' : ''}`;
let editRoles = false;
V.addEventListener('toggle', e => { if (e.target.matches?.('.lg-edit')) editRoles = e.target.open; if (e.target.matches?.('.lg-calls')) nightOpen = e.target.open; }, true);
function setup() {
  const host = S.mode === 'host';
  if (host) S.players = others().map(p => p.name);   // d'abord compter les joueurs connectés
  const c = cfg(), v = nVill(c), ok = canStart(c);
  const url = host ? location.origin + location.pathname + '#lg/' + S.online.code : '';
  V.innerHTML = `${host ? '' : '<button class="lg-back up" data-a="m-back">Changer de mode</button>'}
    ${host ? `${netLine()}
    <div class="lg-code"><span>Code de la partie</span><b>${esc(S.online.code)}</b><button data-a="share" data-url="${esc(url)}">Inviter</button></div>
    <h3 class="lg-h">Qui est le narrateur ? <small>${R.people.length} connecté${R.people.length > 1 ? 's' : ''}</small></h3>
    <p class="lg-muted">Il ne joue pas : son téléphone voit toutes les cartes et mène la partie. Touche un prénom pour lui passer la main.</p>
    ${pickNarr(R.people.map(p => ({ id: p.pid, name: p.name + (p.pid === S.online.pid ? ' (toi)' : '') })), S.online.pid)}
    ${n() < 5 ? `<p class="lg-muted">Il faut au moins 5 joueurs en plus du narrateur. Il en manque ${5 - n()}.</p>` : ''}` : `<div class="lg-hero">${icon('loup', 'big')}<div><h2>Loup-Garou</h2><p>Le village se réveille… mais certains ne sont pas ce qu’ils prétendent.</p></div></div>
    <h3 class="lg-h">Joueurs <em>${S.players.length}</em></h3>
    <form class="lg-add" data-f="add" autocomplete="off"><input name="n" maxlength="16" placeholder="Prénom" enterkeyhint="done"><button>Ajouter</button></form>
    <div class="lg-chips">${S.players.map((p, i) => `<span class="lg-chip">${esc(p)}<button data-a="del" data-i="${i}" aria-label="Supprimer">×</button></span>`).join('') || '<p class="lg-muted">Au moins 5 joueurs, sans compter le narrateur.</p>'}</div>
    ${S.players.length ? `<h3 class="lg-h">Qui est le narrateur ?</h3>
    <p class="lg-muted">Il ne reçoit pas de carte. ${S.narr ? 'Touche encore son prénom pour annuler.' : 'Si personne n’est choisi, c’est quelqu’un en dehors de la liste.'}</p>
    ${pickNarr(S.players.map(p => ({ id: p, name: p })), S.narr)}` : ''}`}
    ${n() >= 5 ? `<h3 class="lg-h">Les cartes <small>${S.custom ? 'choisies par toi' : 'conseillées pour ' + n() + ' joueurs'}</small></h3>
    <div class="lg-sum">${[...WOLVES, ...SPECIAL].filter(r => c[r] > 0).map(r => [r, c[r]]).concat(v > 0 ? [['villageois', v]] : []).map(([r, k]) => `<div>${icon(r)}<b>${k > 1 ? k + ' × ' : ''}${ROLES[r].n}</b></div>`).join('')}</div>
    <p class="lg-muted">${S.noMayor ? 'Pas de Maire dans cette partie.' : 'Le Maire est tiré au sort parmi les joueurs, en plus de sa carte.'}</p>` : ''}
    <details class="lg-rules lg-edit"${editRoles ? ' open' : ''}><summary>Changer les rôles</summary>
    ${S.custom || S.noMayor ? '<button class="lg-link" data-a="auto">Revenir aux rôles conseillés</button>' : ''}
    <div class="lg-roles">${[...WOLVES, ...SPECIAL].map(r => `<div class="lg-role">${icon(r)}<span>${ROLES[r].n}</span><div class="lg-step"><button data-a="r-" data-r="${r}">−</button><b>${c[r]}</b><button data-a="r+" data-r="${r}">+</button></div></div>`).join('')}
      <div class="lg-role">${icon('villageois')}<span>Villageois</span><div class="lg-step"><b>${Math.max(0, v)}</b></div></div>
      <div class="lg-role">${icon('maire')}<span>Maire</span><div class="lg-step"><button data-a="r-" data-r="maire">−</button><b>${S.noMayor ? 0 : 1}</b><button data-a="r+" data-r="maire">+</button></div></div></div></details>
    ${n() >= 5 && !ok ? `<p class="lg-warn">${v < 0 ? 'Trop de rôles pour le nombre de joueurs.' : 'Il faut au moins 1 loup, et moins de loups que de villageois.'}</p>` : ''}
    <details class="lg-rules"><summary>Que fait chaque rôle ?</summary>${[...WOLVES, 'villageois', ...SPECIAL, 'maire'].map(r => `<p>${icon(r, 'sm')}<b>${ROLES[r].n}</b> : ${ROLES[r].d}</p>`).join('')}</details>
    ${host ? '<button class="lg-link" data-a="m-back">Quitter la partie</button>' : ''}<div class="act"><button class="lg-go" data-a="start"${ok ? '' : ' disabled'}>${n() < 5 ? `Il manque ${5 - n()} joueur${n() < 4 ? 's' : ''} pour commencer` : 'Distribuer les rôles'}</button></div>`;
}

const canStart = c => n() >= 5 && nVill(c) >= 0 && wolfCount(c) >= 1 && wolfCount(c) < n() - wolfCount(c);
function start() {
  if (S.mode === 'host') S.players = others().map(p => p.name);
  const c = cfg(), deck = [];
  if (!canStart(c)) {   // des joueurs sont partis depuis la dernière partie : on revient aux réglages
    S.g = null; hush(); save(); if (S.mode === 'host') { R.lastSt = ''; R.chan?.publish({ k: 'lobby' }).catch(netFail); }
    toast(n() < 5 ? 'Il faut au moins 5 joueurs' : 'Les rôles ne correspondent plus au nombre de joueurs', 3500); return render();
  }
  Object.entries(c).forEach(([r, k]) => { for (let i = 0; i < k; i++) deck.push(r); });
  while (deck.length < n()) deck.push('villageois');
  const roles = shuffle(deck);
  if (S.mode === 'host') return hostStart(roles);
  S.g = newGame(inGame(), roles, 'deal'); hush();
  save(); render();
}

function newGame(names, roles, phase) {   // out : les éliminés, dans l'ordre
  return { phase, di: 0, shown: false, p: names.map((name, i) => ({ name, role: roles[i], alive: true })),
    out: [], lovers: [], wild: false, mayorIdx: S.noMayor ? null : rnd(names.length), winner: null };
}
const REDEAL = '<button class="lg-go lg-go-2" data-a="restart">Redistribuer les rôles</button>';
function handoff() {   // un seul téléphone : tout le monde a vu sa carte, le téléphone va au narrateur
  V.innerHTML = `<p class="lg-k">Tout le monde a vu sa carte</p><div class="lg-pass"><span>Donne le téléphone ${S.narr ? 'à' : 'au'}</span><b>${S.narr ? esc(S.narr) : 'narrateur'}</b></div>
    <button class="lg-go" data-a="to-cards">Je suis le narrateur, voir les joueurs</button>${REDEAL}<button class="lg-link" data-a="quit">Arrêter la partie</button>`;
}
function deal() {
  const g = S.g, p = g.p[g.di];
  if (!g.shown) {
    V.innerHTML = `<p class="lg-k">Distribution ${g.di + 1} / ${g.p.length}</p><div class="lg-fen">${g.p.map((_, i) => `<i class="${i < g.di ? 'on' : ''}"></i>`).join('')}</div><div class="lg-pass"><span>Passe le téléphone à</span><b>${esc(p.name)}</b></div>
      <button class="lg-go" data-a="show">C’est moi, voir mon rôle</button>${g.di ? REDEAL : ''}<button class="lg-link" data-a="quit">Arrêter la partie</button>`;
  } else {
    const r = ROLES[p.role];
    V.innerHTML = `<p class="lg-k">${esc(p.name)}, ton rôle secret</p><div class="lg-card lg-c-${r.camp}">${icon(p.role, 'big')}<b>${r.n}</b><p>${r.d}</p></div>
      <button class="lg-go" data-a="hide">J’ai retenu, cacher</button>`;
  }
}

// ----- le tableau du narrateur : tous les joueurs, on touche un prénom -----
const has = r => S.g.p.some(p => p.alive && p.role === r);
const say = t => `<div class="lg-say"><span>Dis à voix haute</span><p>«\u00a0${t}\u00a0»</p></div>`;
const roleName = i => roleOf(i) === 'sauvage' && S.g.wild ? 'Enfant Sauvage devenu loup' : ROLES[roleOf(i)].n;
const CALLS = [   // aide : qui appeler la nuit, dans l'ordre
  ['voleur', 'première nuit seulement. Peut prendre la carte de quelqu’un : ouvre cette carte pour le noter.'],
  ['cupidon', 'première nuit seulement. Désigne deux amoureux : ouvre leurs cartes pour les noter.'],
  ['sauvage', 'première nuit seulement. Choisit son modèle. Si le modèle meurt, ouvre sa carte et touche « Devient loup ».'],
  ['garde', 'protège quelqu’un, jamais la même personne deux nuits de suite.'],
  ['voyante', 'désigne quelqu’un. Ouvre cette carte et montre-la.'],
  ['corbeau', 'accuse quelqu’un, qui aura 2 voix de plus contre lui au vote.'],
  ['loup', 'se réveillent tous et choisissent une victime.'],
  ['grandloup', 'choisit une deuxième victime, tant qu’aucun loup n’est mort.'],
  ['loupblanc', 'une nuit sur deux, peut dévorer un loup.'],
  ['sorciere', 'montre-lui la victime. Une potion de vie et une potion de mort, une seule fois chacune.'],
];
const outHTML = () => S.g.out.length ? `<h3 class="lg-h">Éliminations</h3><ul class="lg-list">${S.g.out.map((i, k) => `<li>${icon(roleOf(i), 'sm')}<span>${k + 1}. ${esc(nameOf(i))}</span><b>${roleName(i)}</b></li>`).join('')}</ul>` : '';
function board() {
  const g = S.g, al = alive(), w = al.filter(isWolf).length, m = mayorNow(), last = g.out[g.out.length - 1];
  const sad = g.lovers.length === 2 && g.p[g.lovers[0]].alive !== g.p[g.lovers[1]].alive ? g.lovers.find(i => g.p[i].alive) : null;   // l'autre amoureux doit mourir
  const win = sad === null && winner(), todo = [];
  if (sad !== null) todo.push(`<div class="lg-todo"><p>${esc(nameOf(g.lovers.find(i => i !== sad)))} et ${esc(nameOf(sad))} étaient amoureux : ${esc(nameOf(sad))} meurt de chagrin.</p><button class="lg-go lg-go-2" data-a="kill" data-i="${sad}">Éliminer ${esc(nameOf(sad))}</button></div>`);
  if (last !== undefined && roleOf(last) === 'chasseur' && al.length) todo.push(`<div class="lg-todo"><p>${esc(nameOf(last))} était le Chasseur et tire une dernière balle. Touche le prénom de sa cible pour l’éliminer.</p></div>`);
  if (needHeir() && !win && al.length) todo.push(`<div class="lg-todo"><p>${esc(nameOf(m))} était Maire et désigne quelqu’un. Touche ce prénom, puis « Devient Maire ».</p><button class="lg-go lg-go-2" data-a="heir-rnd">Tirer le nouveau Maire au sort</button></div>`);
  V.innerHTML = `<div class="lg-top"><div><b>${al.length} en vie</b><span> ${w ? `dont ${w} loup${w > 1 ? 's' : ''}` : 'aucun loup'}</span></div><button class="lg-all-b" data-a="roles">${showRoles ? 'Cacher les rôles' : 'Voir les rôles'}</button></div>` +
    (win ? `<div class="lg-win"><b>${WIN[win][0]}</b><p>${WIN[win][1]}</p><button class="lg-go" data-a="finish">Terminer la partie</button><small>Encore une mort à noter ? Touche d’abord son prénom.</small></div>` : '') + todo.join('') +
    (m >= 0 && g.p[m].alive ? (g.out.length ? `<div class="lg-note">${icon('maire', 'sm')}<span><b>${esc(nameOf(m))}</b> est Maire : sa voix compte double.</span></div>` : say(`Le hasard a choisi : ${esc(nameOf(m))} est Maire du village. Sa voix compte double.`)) : '') +
    `<h4 class="lg-do">Touche un prénom pour voir sa carte</h4>
    <div class="lg-pick lg-board">${g.p.map((p, i) => { const t = [showRoles || !p.alive ? roleName(i) : '', isMayor(i) && p.alive ? 'Maire' : '', showRoles && g.lovers.includes(i) ? 'Amoureux' : ''].filter(Boolean);
      return `<button data-a="see" data-i="${i}" class="${p.alive ? '' : 'out'}${i === justOut ? ' vient' : ''}${showRoles && isWolf(i) ? ' wolf' : ''}">${showRoles ? icon(p.role, 'sm') : ''}<span><b>${esc(p.name)}</b>${t.length ? `<small>${t.join(', ')}</small>` : ''}</span></button>`; }).join('')}</div>
    <details class="lg-rules lg-calls"${nightOpen ? ' open' : ''}><summary>Qui appeler la nuit</summary>${CALLS.map(([r, t]) => [r, t, al.filter(i => r === 'loup' ? isWolf(i) : roleOf(i) === r)]).filter(x => x[2].length).map(([r, t, who]) => `<p>${icon(r, 'sm')}<b>${r === 'loup' ? 'Loups-Garous' : ROLES[r].n}</b> (${who.map(i => esc(nameOf(i))).join(', ')}) : ${t}</p>`).join('')}</details>
    <button class="lg-link" data-a="restart">Redistribuer les rôles</button><button class="lg-link" data-a="quit">${S.mode === 'host' ? 'Arrêter et revenir au salon' : 'Arrêter et changer les joueurs'}</button>`;
}
function sheet() {   // la carte d'un joueur, en grand, et ce qu'on peut noter dessus
  const g = S.g, i = sel, p = g.p[i], r = ROLES[p.role], nm = esc(p.name), b = [];
  const more = (a, t) => b.push(`<button class="lg-go lg-go-2" data-a="${a}" data-i="${i}">${t}</button>`);
  if (p.alive) {
    if (needHeir()) more('succ', 'Devient Maire');
    if (p.role === 'sauvage') more('wild', g.wild ? 'Annuler : n’est pas devenu loup' : 'Devient loup, son modèle est mort');
    if (has('voleur') && p.role !== 'voleur') more('steal', 'Le Voleur prend cette carte');
    if (g.p.some(x => x.role === 'cupidon') && (g.lovers.includes(i) || g.lovers.length < 2)) more('love', g.lovers.includes(i) ? 'Retirer des amoureux' : 'Noter comme amoureux');
  }
  const tags = [isMayor(i) && p.alive ? 'Maire' : '', g.lovers.includes(i) ? 'Amoureux' : '', p.role === 'sauvage' && g.wild ? 'Devenu loup' : ''].filter(Boolean);
  return `<div class="lg-all open"><div class="lg-all-in"><div class="lg-all-h"><b>${nm}</b><button data-a="close">Fermer</button></div>
    <div class="lg-card lg-c-${isWolf(i) ? 'loups' : r.camp}${p.alive ? '' : ' out'}">${icon(p.role, 'big')}<b>${r.n}</b>${tags.length ? `<em>${tags.join(', ')}</em>` : ''}<p>${r.d}</p></div>
    ${p.alive ? `<button class="lg-go" data-a="kill" data-i="${i}">Éliminer ${nm}</button>` : `<p class="lg-muted lg-mid">${nm} est hors du jeu.</p><button class="lg-go lg-go-2" data-a="revive" data-i="${i}">Une erreur ? Remettre ${nm} en jeu</button>`}
    ${p.alive && S.mode === 'host' ? '<p class="lg-muted lg-mid">Les téléphones des joueurs l’affichent aussitôt : attends le matin pour noter les morts de la nuit.</p>' : ''}
    ${b.join('')}</div></div>`;
}
function winner() {
  const g = S.g, al = alive(), W = al.filter(isWolf), lb = al.find(i => roleOf(i) === 'loupblanc');
  if (!al.length) return 'personne';
  if (g.lovers.length === 2 && al.length === 2 && al.every(i => g.lovers.includes(i)) && isWolf(g.lovers[0]) !== isWolf(g.lovers[1])) return 'amoureux';
  if (al.length === 1 && lb !== undefined) return 'loupblanc';
  if (W.length === 0) return 'village';
  const vill = al.length - W.length;
  if (lb === undefined && W.length >= vill) return 'loups';
  if (lb !== undefined && vill === 0 && W.length === 1) return 'loupblanc';
  return null;
}
const WIN = { village: ['Le village gagne', 'Tous les loups ont été éliminés.'], loups: ['Les Loups-Garous gagnent', 'Les loups sont aussi nombreux que les villageois.'], amoureux: ['Les amoureux gagnent', 'Un loup et un villageois, seuls contre tous.'], loupblanc: ['Le Loup Blanc gagne', 'Il est le dernier survivant.'], personne: ['Personne ne survit', 'Le village est désert…'] };
const endHTML = w => `<div class="lg-end lg-e-${w}">${icon({ loups: 'loup', amoureux: 'amoureux', loupblanc: 'loupblanc', village: 'villageois', personne: 'ancetre' }[w], 'big')}<b>${WIN[w][0]}</b><em>${WIN[w][1]}</em></div>`;
function end() {
  const g = S.g;
  V.innerHTML = `${endHTML(g.winner)}
    <button class="lg-go" data-a="start">Rejouer</button>
    <button class="lg-go lg-go-2" data-a="quit-end">${S.mode === 'host' ? 'Changer le narrateur ou les rôles' : 'Changer les joueurs ou les rôles'}</button>
    <button class="lg-link" data-a="reopen">Une erreur ? Revenir à la partie</button>
    <h3 class="lg-h">Qui était qui</h3>
    <ul class="lg-list">${g.p.map((p, i) => `<li class="${p.alive ? '' : 'out'}">${icon(p.role, 'sm')}<span>${esc(p.name)}</span><b>${roleName(i)}${g.lovers.includes(i) ? ' ' + icon('amoureux', 'sm') : ''}</b></li>`).join('')}</ul>${outHTML()}`;
}

// ---------- actions ----------
V.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a, i = +b.dataset.i, g = S.g;
  if (a === 'restart') { if (confirm('Redistribuer les rôles ? Tout le monde reçoit une nouvelle carte et la partie repart de zéro.')) start(); return; }
  if (a === 'del') { if (S.players[i] === S.narr) S.narr = null; S.players.splice(i, 1); save(); return render(); }
  if (a === 'narr' || a === 'narr-rnd') {
    if (S.mode === 'local') { const v = a === 'narr' ? b.dataset.v : S.players[rnd(S.players.length)]; S.narr = a === 'narr' && S.narr === v ? null : v; save(); return render(); }
    const p = a === 'narr' ? R.people.find(x => x.pid === b.dataset.v) : R.people[rnd(R.people.length)]; if (!p) return;
    if (p.pid === S.online.pid) { if (a === 'narr-rnd') toast('Le hasard te désigne : tu es le narrateur'); return; }
    if (a === 'narr' && !confirm(p.name + ' devient le narrateur ? Son téléphone mènera la partie et tu deviendras joueur.')) return;
    return giveNarr(p.pid);
  }
  if (a === 'take-narr') { if (confirm(P.card ? 'Prendre la place du narrateur ? La partie en cours sera arrêtée.' : 'Prendre la place du narrateur ?')) giveNarr(S.online.pid); return; }
  if (a === 'to-cards') { g.phase = 'board'; save(); return render(); }
  if (b.dataset.r === 'maire') { S.noMayor = a === 'r-'; save(); return render(); }
  if (a === 'r+' || a === 'r-') { const c = Object.assign({}, cfg()); const r = b.dataset.r; c[r] = Math.max(0, Math.min(r === 'loup' ? 6 : 1, (c[r] || 0) + (a === 'r+' ? 1 : -1))); S.cfg = c; S.custom = true; save(); return render(); }
  if (a === 'auto') { S.custom = false; S.cfg = null; S.noMayor = false; save(); return render(); }
  if (a === 'start') return start();
  if (a === 'quit' || a === 'quit-end') { if (a === 'quit' && !confirm('Arrêter la partie en cours ?')) return; S.g = null; hush(); save(); if (S.mode === 'host') { R.lastSt = ''; R.chan?.publish({ k: 'lobby' }).catch(netFail); } return render(); }
  if (a === 'show') { g.shown = true; save(); return render(); }
  if (a === 'hide') { g.shown = false; g.di++; if (g.di >= g.p.length) g.phase = 'handoff'; save(); return render(); }
  // --- le tableau
  if (a === 'roles') { showRoles = !showRoles; return render(); }
  if (a === 'see') { sel = i; return render(); }
  if (a === 'close') { sel = null; return render(); }
  if (a === 'kill') { if (!g.p[i].alive) return; g.p[i].alive = false; g.out.push(i); sel = null; justOut = i; buzz([60, 40, 120]); save(); render(); justOut = -1; return scrollTo(0, 0); }
  if (a === 'revive') { g.p[i].alive = true; g.out = g.out.filter(x => x !== i); sel = null; save(); return render(); }
  if (a === 'succ' || a === 'heir-rnd') { const al = alive(), k = a === 'succ' ? i : al[rnd(al.length)]; g.mayorIdx = k; sel = null; save(); render(); toast(nameOf(k) + ' devient Maire'); return scrollTo(0, 0); }
  if (a === 'love') { g.lovers = g.lovers.includes(i) ? g.lovers.filter(x => x !== i) : [...g.lovers, i].slice(-2); save(); return render(); }
  if (a === 'wild') { g.wild = !g.wild; save(); if (S.mode === 'host') resendCards([i]); return render(); }
  if (a === 'steal') {
    const me = g.p.findIndex(p => p.alive && p.role === 'voleur'); if (me < 0 || !confirm(`${nameOf(me)} (Voleur) prend la carte de ${nameOf(i)}, qui devient Villageois ?`)) return;
    g.p[me].role = g.p[i].role; g.p[i].role = 'villageois'; sel = null; save(); if (S.mode === 'host') resendCards([me, i]); render();
    return toast(nameOf(me) + ' devient ' + ROLES[roleOf(me)].n + (S.mode === 'host' ? '' : ' : montre les nouvelles cartes'), 3500);
  }
  if (a === 'finish') { g.winner = winner(); if (!g.winner) return; g.phase = 'end'; hush(); save(); return render(); }
  if (a === 'reopen') { g.phase = 'board'; g.winner = null; save(); return render(); }
  if (a === 'm-local') { S.mode = 'local'; save(); return render(); }
  if (a === 'm-host') { S.mode = 'host'; S.online = null; S.g = null; save(); return render(); }
  if (a === 'm-player') { S.mode = 'player'; S.online = null; S.g = null; save(); return render(); }
  if (a === 'm-back') { if (S.online && R.people.length > 1 && !confirm('Quitter la partie ?')) return; return leaveRoom(); }
  if (a === 'share') { const url = b.dataset.url; if (navigator.share) navigator.share({ title: 'Loup-Garou', text: 'Rejoins ma partie de Loup-Garou : code ' + S.online.code, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => toast('Lien copié')).catch(() => toast(url)); return; }
  if (a === 'pl-show') { P.shown = !P.shown; return render(); }
  if (a === 'pl-leave') { if (confirm('Quitter la partie ?')) leaveRoom(); return; }
});
V.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.f === 'join') return joinRoom(e.target.code.value, e.target.name.value, false);
  if (e.target.dataset.f === 'create') { const nm = e.target.name.value; return createRoom(nm, c => joinRoom(c, nm, true)); }
  const v = e.target.n.value.trim().replace(/\s+/g, ' ').slice(0, 16); if (!v) return;
  if (S.players.length >= 20) return toast('Maximum 20 joueurs');
  if (S.players.some(p => p.toLowerCase() === v.toLowerCase())) return toast(v + ' est déjà dans la liste');
  S.players.push(v); save(); render(); V.querySelector('[data-f=add] input')?.focus();
});

// =====================================================================
// EN LIGNE : tout le monde est dans la même salle ; l'un d'eux est le narrateur (S.mode = 'host').
// Il distribue les cartes, chacune chiffrée pour son seul destinataire. Le rôle de narrateur peut passer d'un téléphone à l'autre.
// =====================================================================
const topic = code => 'cestlafolie-lg-' + code.toLowerCase() + '-r7t2w9';
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = x => Uint8Array.from(atob(x), c => c.charCodeAt(0));
const enc = x => new TextEncoder().encode(x);
async function keys() { const k = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']); return { priv: await crypto.subtle.exportKey('jwk', k.privateKey), pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)) }; }
async function shared(priv, pub) {
  const a = await crypto.subtle.importKey('jwk', priv, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  const b = await crypto.subtle.importKey('raw', unb64(pub), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  return crypto.subtle.deriveKey({ name: 'ECDH', public: b }, a, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(priv, pub, obj) { const k = await shared(priv, pub), iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc(JSON.stringify(obj)))) }; }
async function unseal(priv, pub, box) { const k = await shared(priv, pub); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.ct)))); }

// S.online : mon identité dans la salle { code, pid, name, priv, pub }, gardée si la page est rechargée
const R = { chan: null, net: null, ready: false, people: [], narr: null, lastSt: '' };
const P = { card: null, st: null, names: null, pids: null, shown: false, gid: null, out: false };   // ce que voit un joueur
let fresh = false;   // partie tout juste créée : son code doit être libre
let cardQ = Promise.resolve();   // les cartes sont déchiffrées dans l'ordre d'arrivée
const others = () => R.people.filter(p => p.pid !== S.online.pid);
const clearCard = () => Object.assign(P, { card: null, st: null, names: null, pids: null, shown: false, gid: null, out: false });
const netLine = () => `<p class="lg-net ${R.net || ''}"><i></i>${R.net === 'on' ? 'Connecté' : R.net === 'offline' ? 'Hors ligne' : 'Connexion…'}, partie ${esc(S.online.code)}</p>`;

function entry() {   // créer ou rejoindre
  const code = (decodeURIComponent(location.hash.slice(1)).split('/')[1] || '').replace(/\D/g, '').slice(0, 4), name = store.get('mw_name', ''), create = S.mode === 'host';
  V.innerHTML = `<button class="lg-back up" data-a="m-back">Changer de mode</button>
    <h3 class="lg-h">${create ? 'Créer une partie' : 'Rejoindre la partie'}</h3>
    <form class="lg-form" data-f="${create ? 'create' : 'join'}" autocomplete="off">${create ? '' : codeInput('lg-code-in', esc(code))}<input name="name" maxlength="16" placeholder="Ton prénom" value="${esc(name)}"><button class="lg-go">${create ? 'Créer et inviter' : 'Rejoindre'}</button></form>`;
}
async function joinRoom(code, name, create) {
  code = String(code).replace(/\D/g, ''); name = String(name).trim().replace(/\s+/g, ' ').slice(0, 16);
  if (code.length !== 4) return toast('Le code fait 4 chiffres'); if (!name) return toast('Indique ton prénom');
  const known = store.get('lg_ids', {})[code], k = known || Object.assign({ pid: rnd(1e9).toString(36) + rnd(1e9).toString(36) }, await keys());
  S.online = { code, name, pid: k.pid, priv: k.priv, pub: k.pub }; S.mode = create ? 'host' : 'player'; S.g = null; fresh = create;
  store.set('lg_ids', { [code]: { pid: k.pid, priv: k.priv, pub: k.pub } });   // quitter puis revenir : on retrouve sa place et sa carte
  store.set('mw_name', name); save(); connectRoom();
}
function connectRoom() {
  if (R.chan) R.chan.close();
  Object.assign(R, { net: null, ready: false, used: false, people: [], narr: null, lastSt: '' }); clearCard();
  if (onTabNow('lg')) history.replaceState(null, '', '#lg/' + S.online.code);
  const chan = R.chan = liveTopic(topic(S.online.code), {
    relay: relayOf(S.online.code),
    active: () => onTabNow('lg'),
    onStatus: st => { R.net = st; const el = V.querySelector('.lg-net'); if (el) render(); },
    onReady: async () => {
      if (R.chan !== chan) return;
      if (fresh && R.used) { const c = await newCode(); if (R.chan === chan) joinRoom(c, S.online.name, true); return; }   // code déjà pris par une autre partie : on en tire un autre
      fresh = false; R.ready = true; announce(); settleRole(); render(); },
    onMessage: d => { if (R.chan !== chan) return; R.used = true; receive(d); if (R.ready) { settleRole(); if (!(S.mode === 'host' && S.g)) render(); } },
  });
  render();
}
function announce() {   // seulement si la salle ne me connaît pas encore
  const me = S.online;
  if (!R.people.some(p => p.pid === me.pid && p.name === me.name && p.pub === me.pub) || (S.mode === 'host' && !R.narr))
    R.chan.publish({ k: 'join', pid: me.pid, name: me.name, pub: me.pub, narr: S.mode === 'host' && !R.narr }).catch(netFail);
}
function settleRole() {   // suis-je le narrateur ?
  if (!R.narr) return;
  if (R.narr === S.online.pid && S.mode === 'player') { S.mode = 'host'; S.g = null; clearCard(); save(); toast('Tu es le narrateur'); buzz([15, 40, 15]); }
  else if (R.narr !== S.online.pid && S.mode === 'host') { S.mode = 'player'; S.g = null; hush(); save(); toast(((R.people.find(p => p.pid === R.narr) || {}).name || 'Un autre joueur') + ' est le narrateur'); }
}
function giveNarr(pid) { R.chan.publish({ k: 'narr', pid, cfg: S.mode === 'host' && S.custom ? S.cfg : null, noMayor: S.mode === 'host' && !!S.noMayor }).catch(netFail); }
function receive(d) {
  const me = S.online;
  if (d.k === 'join' && typeof d.pid === 'string' && typeof d.name === 'string' && typeof d.pub === 'string') {
    const p = R.people.find(x => x.pid === d.pid);
    if (p) { p.name = d.name.slice(0, 16); p.pub = d.pub; } else if (R.people.length < 21) R.people.push({ pid: d.pid, name: d.name.slice(0, 16), pub: d.pub });
    if (d.narr && !R.narr) R.narr = d.pid;
  } else if (d.k === 'leave') { R.people = R.people.filter(x => x.pid !== d.pid); if (R.narr === d.pid) R.narr = null; }
  else if (d.k === 'narr' && R.people.some(p => p.pid === d.pid)) {
    if (d.pid !== R.narr) clearCard();   // changement de narrateur : la partie en cours s'arrête
    R.narr = d.pid;
    if (R.ready && d.pid === me.pid) { S.custom = !!d.cfg; S.cfg = d.cfg || null; S.noMayor = !!d.noMayor; }
  }
  else if (d.k === 'start' && d.gid && d.box && d.gid !== P.gid) {
    const box = d.box[me.pid], live = R.ready;
    if (live && P.gid && box) toast('Nouvelle distribution : regarde ta carte', 3500);
    clearCard(); Object.assign(P, { gid: d.gid, names: d.names, pids: Array.isArray(d.pids) ? d.pids : null, out: !box });
    if (box) cardQ = cardQ.then(() => unseal(me.priv, d.hostPub, box)).then(x => { if (P.gid !== d.gid) return; P.card = x; if (live) buzz([15, 40, 15]); render(); }).catch(() => toast('Impossible de lire ta carte'));
  } else if (d.k === 'card' && d.gid === P.gid && d.box && d.box[me.pid]) {
    const live = R.ready;
    cardQ = cardQ.then(() => unseal(me.priv, d.hostPub, d.box[me.pid])).then(x => {
      if (P.gid !== d.gid) return; P.card = x; P.shown = false;
      if (live) { buzz([30, 60, 30]); toast(x.wild ? 'Ton modèle est mort : tu deviens Loup-Garou !' : 'Ta carte a changé : regarde-la', 3500); }
      render();
    }).catch(() => {});
  } else if (d.k === 'st' && d.gid === P.gid) P.st = d;
  else if (d.k === 'lobby') clearCard();
}
function leaveRoom() {
  if (R.chan) { if (S.online) R.chan.publish({ k: 'leave', pid: S.online.pid }).catch(() => {}); R.chan.close(); }
  R.chan = null; R.people = []; R.narr = null; clearCard();
  S.online = null; S.g = null; S.mode = null; hush(); save();
  if (onTabNow('lg')) history.replaceState(null, '', '#lg');
  render();
}

// ----- narrateur -----
let starting = false;
async function hostStart(roles) {
  if (starting) return; starting = true;   // un double appui ne distribue pas deux fois
  try {
    const pl = others(), gid = Date.now().toString(36) + rnd(1e6).toString(36), box = {};
    if (pl.length !== roles.length) return render();   // quelqu'un vient d'arriver ou de partir
    for (let i = 0; i < pl.length; i++) box[pl[i].pid] = await seal(S.online.priv, pl[i].pub, { role: roles[i] });
    const msg = { k: 'start', gid, hostPub: S.online.pub, box, names: pl.map(p => p.name), pids: pl.map(p => p.pid) };
    if (enc(JSON.stringify(msg)).length > 3900) return toast('Trop de joueurs pour une partie en ligne');
    try { await R.chan.publish(msg); } catch (e) { return netFail(e); }
    if (S.mode !== 'host') return;
    S.g = newGame(pl.map(p => p.name), roles, 'board'); S.g.gid = gid; S.g.pids = pl.map(p => p.pid);
    R.lastSt = ''; hush(); save(); render();
  } finally { starting = false; }
}
function resendCards(idx) {   // nouvelle carte chiffrée (Voleur, Enfant Sauvage devenu loup)
  const g = S.g; if (!R.chan || !g.pids) return;
  Promise.all(idx.filter(i => i >= 0).map(async i => { const pl = R.people.find(x => x.pid === g.pids[i]); return pl ? [pl.pid, await seal(S.online.priv, pl.pub, { role: g.p[i].role, wild: g.p[i].role === 'sauvage' && g.wild })] : null; }))
    .then(r => { const box = Object.fromEntries(r.filter(Boolean)); if (Object.keys(box).length) return R.chan.publish({ k: 'card', gid: g.gid, hostPub: S.online.pub, box }); }).catch(netFail);
}
let stT = null;
function pushStatus() {   // les joueurs voient qui est encore en vie et qui est Maire (jamais les rôles des vivants)
  const g = S.g; if (!g || !R.chan || !g.gid) return;
  const phaseTxt = g.phase === 'end' ? 'Fin de partie' : g.out.length ? alive().length + ' en vie' : 'La partie commence';
  const m = mayorNow(), st = { k: 'st', gid: g.gid, phase: phaseTxt, mayor: m >= 0 && g.p[m].alive ? m : null, alive: g.p.map(p => p.alive), dead: g.p.map(p => p.alive ? null : p.role), winner: g.winner || null, roles: g.phase === 'end' ? g.p.map(p => p.role) : null };
  const sig = JSON.stringify(st); if (sig === R.lastSt) return; R.lastSt = sig;
  clearTimeout(stT); const chan = R.chan; stT = setTimeout(() => chan.publish(st).catch(e => { if (R.lastSt === sig) R.lastSt = ''; netFail(e); }), 150);
}

// ----- joueur -----
function playerView() {
  const me = S.online, st = P.st, narr = R.people.find(p => p.pid === R.narr);
  const foot = `<button class="lg-link" data-a="take-narr">${narr ? 'Prendre la place du narrateur' : 'Devenir le narrateur'}</button><button class="lg-link" data-a="pl-leave">Quitter la partie</button>`;
  if (!R.ready) { V.innerHTML = netLine() + `<div class="lg-pass"><span>${esc(me.name)}</span><b>Connexion à la partie…</b></div><button class="lg-link" data-a="pl-leave">Quitter la partie</button>`; return; }
  if (!P.card) {
    V.innerHTML = netLine() + `<div class="lg-pass"><span>${P.out ? 'La partie a commencé sans toi' : 'Bienvenue ' + esc(me.name)}</span><b>${P.out ? 'Tu joues à la prochaine' : P.gid ? 'Ta carte arrive…' : 'En attente…'}</b></div>
      <p class="lg-muted" style="text-align:center">${narr ? '<b>' + esc(narr.name) + '</b> est le narrateur' + (P.gid ? '.' : ' et va distribuer les cartes.') : 'Il n’y a plus de narrateur. Quelqu’un doit prendre sa place.'}</p>
      <h3 class="lg-h">Dans la partie <em>${R.people.length}</em></h3>
      <div class="lg-chips">${R.people.map(p => `<span class="lg-chip lg-chip-on">${esc(p.name)}${p.pid === me.pid ? ' (toi)' : p.pid === R.narr ? ' (narrateur)' : ''}</span>`).join('')}</div>` + foot;
    return;
  }
  const r = ROLES[P.card.role], myIdx = P.pids ? P.pids.indexOf(me.pid) : P.names ? P.names.indexOf(me.name) : -1, dead = st && myIdx >= 0 && st.alive && !st.alive[myIdx];
  V.innerHTML = (st && st.winner ? endHTML(st.winner) : netLine()) + (st && !st.winner && !dead ? `<div class="${/^Nuit/.test(st.phase) ? 'lg-night' : 'lg-day'}"><span>${st.winner ? 'Fin de partie' : narr ? 'Narrateur : ' + esc(narr.name) : 'En cours'}</span><b>${esc(st.winner ? WIN[st.winner][0] : st.phase)}</b></div>` : '') +
    (dead && !st.winner ? `<div class="lg-death"><b>Tu es mort</b><span>Ne dis plus rien !</span></div>` : '') +
    (st && !st.winner && P.names && P.names[st.mayor] ? `<div class="lg-note">${icon('maire', 'sm')}<span>${st.mayor === myIdx ? '<b>Tu es Maire</b> : ta voix compte double.' : `<b>${esc(P.names[st.mayor])}</b> est Maire : sa voix compte double.`}</span></div>` : '') +
    `<button class="lg-cardbtn" data-a="pl-show">${P.shown ? `<div class="lg-card lg-c-${r.camp}">${icon(P.card.wild ? 'loup' : P.card.role, 'big')}<b>${P.card.wild ? 'Loup-Garou' : r.n}</b><p>${P.card.wild ? 'Tu étais l’Enfant Sauvage : ton modèle est mort, tu chasses désormais avec les loups.' : r.d}</p></div><span>Toucher pour cacher</span>` : `<div class="lg-back-card">${icon('loup', 'big')}<b>Ta carte</b></div><span>Toucher pour voir ton rôle (sans que les autres regardent)</span>`}</button>` +
    (st && P.names ? (st.winner ? '<p class="lg-muted" style="text-align:center">Reste sur cette page : le narrateur peut relancer une partie.</p>' : '') + `<details class="lg-rules"${st.winner ? ' open' : ''}><summary>${st.winner ? 'Qui était qui' : 'Le village, ' + st.alive.filter(Boolean).length + ' en vie'}</summary><ul class="lg-list">${P.names.map((nm, i) => `<li class="${st.alive[i] ? '' : 'out'}">${st.dead[i] || (st.roles && st.roles[i]) ? icon((st.roles || st.dead)[i], 'sm') : ''}<span>${esc(nm)}</span><b>${st.roles ? ROLES[st.roles[i]].n : st.dead[i] ? ROLES[st.dead[i]].n : 'en vie'}</b></li>`).join('')}</ul></details>` : '') + foot;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (P.shown) { P.shown = false; render(); } if (S.g && S.g.phase === 'deal' && S.g.shown) { S.g.shown = false; save(); render(); } if (sel != null || showRoles) { hush(); render(); } });   // téléphone verrouillé : la carte se cache

// démarrage : lien d'invitation, ou reprise après rechargement
{
  const hp = decodeURIComponent(location.hash.slice(1)).split('/');
  // partie de l'ancienne version (code en lettres) ou de la veille : on ne la rouvre pas
  if (S.online && deadRoom(S.online.code, S.at)) { if (hp[1] === S.online.code) hp.pop(); S.online = null; S.g = null; S.mode = null; }
  if (hp[0] === 'lg' && hp[1] && deadRoom(hp[1])) hp.pop();
  if (hp[0] === 'lg' && hp.length === 1) history.replaceState(null, '', '#lg');
  const code = hp[0] === 'lg' ? hp[1] || '' : '';
  if (S.online && !S.online.pid) S.online = Object.assign({ pid: rnd(1e9).toString(36) + rnd(1e9).toString(36), name: store.get('mw_name', '') || 'Narrateur' }, S.online);
  try { localStorage.removeItem('lg_me'); } catch {}   // ancienne version du site
  if (code && !(S.online && S.online.code === code)) { S.mode = 'player'; S.online = null; S.g = null; }
  if (S.mode === 'local' || !S.mode) S.online = null;
  delete S.undo;
  if (S.g && !S.g.out) {   // partie commencée avec l'ancien écran : on la reprend sur le tableau
    S.g.out = S.g.p.flatMap((p, i) => p.alive ? [] : [i]); S.g.lovers = S.g.lovers || [];
    if (!['deal', 'handoff', 'end'].includes(S.g.phase)) S.g.phase = 'board';
  }
  save();
  if (S.online) connectRoom();
}
render();
})();
