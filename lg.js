// ===== Module : Loup-Garou =====
// En ligne : tout le monde rejoint la partie, on choisit qui est le narrateur ; son téléphone distribue les cartes,
// les voit toutes et mène la partie. Sur un seul téléphone :
// 1. On ajoute les joueurs, on choisit le narrateur et les rôles.
// 2. On se passe le téléphone : chacun découvre son rôle en secret.
// 3. Le téléphone revient au narrateur, guidé étape par étape (nuit, matin, vote du village).
// L'appli suit les morts, les potions, les amoureux, le chasseur, et annonce la victoire.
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
  maire: { n: 'Maire', camp: 'village', d: 'Ta voix compte double lors des votes du village. Si tu meurs, tu désignes ton successeur.' },
  garde: { n: 'Garde', camp: 'village', d: 'Chaque nuit, tu protèges un joueur (toi compris) contre les loups. Jamais le même deux nuits de suite.' },
  voleur: { n: 'Voleur', camp: 'village', d: 'La première nuit, tu peux voler le rôle d’un joueur. Il devient alors simple Villageois.' },
  idiot: { n: 'Idiot du Village', camp: 'village', d: 'Si le village vote contre toi, tu es épargné : ton rôle est révélé, mais tu ne peux plus voter.' },
  corbeau: { n: 'Corbeau', camp: 'village', d: 'Chaque nuit, tu désignes un joueur : il aura 2 voix de plus contre lui au vote du lendemain.' },
  sauvage: { n: 'Enfant Sauvage', camp: 'village', d: 'La première nuit, tu choisis un modèle. S’il meurt, tu deviens un Loup-Garou.' },
  ancetre: { n: 'Ancêtre', camp: 'village', d: 'Tu survis à la première attaque des loups. Mais si le village te tue (vote, Chasseur, Sorcière), tous les villageois perdent leurs pouvoirs.' },
  bouc: { n: 'Bouc Émissaire', camp: 'village', d: 'En cas d’égalité au vote du village, c’est toi qui es éliminé.' },
};
const SPECIAL = ['voyante', 'sorciere', 'chasseur', 'cupidon', 'petite', 'garde', 'maire', 'voleur', 'idiot', 'corbeau', 'sauvage', 'ancetre', 'bouc'];
const WOLVES = ['loup', 'grandloup', 'loupblanc'];
function suggest(n) {
  const c = { loup: n <= 6 ? 1 : n <= 11 ? 2 : n <= 16 ? 3 : 4, grandloup: 0, loupblanc: 0 };
  SPECIAL.forEach(r => c[r] = 0);
  c.voyante = 1; c.sorciere = n >= 6 ? 1 : 0; c.chasseur = n >= 7 ? 1 : 0; c.cupidon = n >= 8 ? 1 : 0; c.petite = n >= 9 ? 1 : 0;
  c.garde = n >= 10 ? 1 : 0; c.maire = n >= 11 ? 1 : 0;
  return c;
}

// ---------- état ----------
let S = store.get(KEY, null) || { players: [], cfg: null, custom: false, g: null };
if (!('mode' in S)) S.mode = null;   // null = choix, 'local' = un téléphone, 'host' = narrateur en ligne, 'player' = joueur en ligne
const save = () => { S.at = Date.now(); store.set(KEY, S); };
const inGame = () => S.mode === 'local' ? S.players.filter(p => p !== S.narr) : S.players;   // le narrateur ne reçoit pas de carte
const n = () => inGame().length;
const cfg = () => (S.custom && S.cfg) ? Object.assign(suggest(0), Object.fromEntries(Object.keys(suggest(0)).map(k => [k, 0])), S.cfg) : suggest(n());
const nVill = c => n() - Object.values(c).reduce((a, b) => a + b, 0);
const alive = () => S.g.p.map((p, i) => p.alive ? i : -1).filter(i => i >= 0);
const heirs = () => alive().filter(i => !S.g.queue.includes(i));   // successeurs possibles du Maire : pas quelqu'un qui est en train de mourir
const nameOf = i => S.g.p[i].name;
const roleOf = i => S.g.p[i].role;
const isMayor = i => S.g.mayorIdx == null ? S.g.p[i].role === 'maire' : S.g.mayorIdx === i;
const isWolf = i => WOLVES.includes(roleOf(i)) || (roleOf(i) === 'sauvage' && S.g.wild);
const wolfCount = c => WOLVES.reduce((t, r) => t + (c[r] || 0), 0);

// ---------- rendu ----------
let lastAt = '';
let showAll = false;   // panneau « Toutes les cartes » ouvert ?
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
  ({ deal, handoff, cards, night, morning, hunter, mayor, day, verdict, end })[g.phase]();
  // le narrateur peut ouvrir toutes les cartes à n'importe quel moment
  mountAll(['deal', 'handoff', 'cards', 'end'].includes(g.phase) ? '' : allCardsHTML());
  const at = [g.phase, g.night, g.step, g.di].join(); if (lastAt && at !== lastAt) scrollTo(0, 0); lastAt = at;   // nouvelle étape : on repart du haut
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
function setup() {
  const host = S.mode === 'host';
  if (host) S.players = others().map(p => p.name);   // d'abord compter les joueurs connectés
  const c = cfg(), v = nVill(c), w = wolfCount(c), ok = n() >= 5 && v >= 0 && w >= 1 && w < n() - w;
  const url = host ? location.origin + location.pathname + '#lg/' + S.online.code : '';
  V.innerHTML = `<button class="lg-back" data-a="m-back">‹ ${host ? 'Quitter la partie' : 'Changer de mode'}</button>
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
    <h3 class="lg-h">Rôles ${S.custom ? '<button class="lg-link" data-a="auto">revenir aux rôles conseillés</button>' : '<small>conseillés pour ' + n() + ' joueurs</small>'}</h3>
    <div class="lg-roles">${[...WOLVES, ...SPECIAL].map(r => `<div class="lg-role">${icon(r)}<span>${ROLES[r].n}</span><div class="lg-step"><button data-a="r-" data-r="${r}">−</button><b>${c[r]}</b><button data-a="r+" data-r="${r}">+</button></div></div>`).join('')}
      <div class="lg-role">${icon('villageois')}<span>Villageois</span><div class="lg-step"><b>${Math.max(0, v)}</b></div></div></div>
    ${n() >= 5 && !ok ? `<p class="lg-warn">${v < 0 ? 'Trop de rôles pour le nombre de joueurs.' : 'Il faut au moins 1 loup, et moins de loups que de villageois.'}</p>` : ''}
    <button class="lg-go" data-a="start"${ok ? '' : ' disabled'}>${n() < 5 ? `Il manque ${5 - n()} joueur${n() < 4 ? 's' : ''} pour commencer` : 'Distribuer les rôles'}</button>
    <details class="lg-rules"><summary>Les rôles</summary>${[...WOLVES, 'villageois', ...SPECIAL].map(r => `<p>${icon(r, 'sm')}<b>${ROLES[r].n}</b> : ${ROLES[r].d}</p>`).join('')}</details>`;
}

function start() {
  const c = cfg(), deck = [];
  Object.entries(c).forEach(([r, k]) => { for (let i = 0; i < k; i++) deck.push(r); });
  while (deck.length < n()) deck.push('villageois');
  const roles = shuffle(deck);
  if (S.mode === 'host') return hostStart(roles);
  S.g = newGame(inGame(), roles, 'deal');
  save(); render();
}

function newGame(names, roles, phase) {
  return { phase, di: 0, shown: false, night: 1, step: 0, p: names.map((name, i) => ({ name, role: roles[i], alive: true })),
    lovers: null, life: true, poison: true, victim: null, saved: null, poisoned: null, seen: null, log: [], dead: [], queue: [], after: null, winner: null,
    guard: null, lastGuard: null, raven: null, ravenNext: null, model: null, wild: false, stolen: false, gmVictim: null, lbVictim: null,
    ancUsed: false, idiotOut: false, wolfDied: false, mayorIdx: null, notes: [] };
}
const miniCard = (p, extra = '') => `<div class="lg-mini lg-c-${ROLES[p.role].camp}${p.alive ? '' : ' out'}">${icon(p.role)}<b>${esc(p.name)}</b><span>${ROLES[p.role].n}</span>${extra}</div>`;
function cards() {
  const g = S.g;
  V.innerHTML = `<div class="lg-night"><span>Avant la première nuit</span><b>Les cartes des joueurs</b></div>
    <p class="lg-muted">${S.mode === 'host' ? 'Chaque joueur voit sa carte sur son téléphone. Toi, tu les vois toutes.' : 'Narrateur, voici la carte de chacun.'} Tu pourras les revoir à tout moment avec le bouton « Toutes les cartes ».</p>
    <div class="lg-cards">${g.p.map(p => miniCard(p)).join('')}</div>
    <button class="lg-go" data-a="to-night1">Commencer la nuit</button><button class="lg-link" data-a="quit">Arrêter la partie</button>`;
}
function handoff() {   // un seul téléphone : tout le monde a vu sa carte, le téléphone va au narrateur
  V.innerHTML = `<p class="lg-k">Tout le monde a vu sa carte</p><div class="lg-pass"><span>Donne le téléphone ${S.narr ? 'à' : 'au'}</span><b>${S.narr ? esc(S.narr) : 'narrateur'}</b></div>
    <button class="lg-go" data-a="to-cards">Je suis le narrateur, voir les cartes</button><button class="lg-link" data-a="quit">Arrêter la partie</button>`;
}
function allCardsHTML() {   // toutes les cartes, à tout moment de la partie (téléphone du narrateur)
  const g = S.g;
  if (!showAll) return '<div class="lg-all"><button class="lg-all-b" data-a="all">Toutes les cartes</button></div>';
  const tag = i => [isMayor(i) && g.p[i].role !== 'maire' ? 'Maire' : '', g.lovers && g.lovers.includes(i) ? 'Amoureux' : '', g.p[i].role === 'sauvage' && g.wild ? 'Devenu loup' : '', g.model === i && !g.wild ? 'Modèle de l’Enfant Sauvage' : '', g.p[i].alive ? '' : 'Mort'].filter(Boolean).map(t => `<em>${t}</em>`).join('');
  return `<div class="lg-all open"><div class="lg-all-in"><div class="lg-all-h"><b>Toutes les cartes</b><button data-a="all">Fermer</button></div>
    <div class="lg-cards">${g.p.map((p, i) => miniCard(p, tag(i))).join('')}</div>
    ${g.p.some(p => p.role === 'sorciere') ? `<p class="lg-muted">Sorcière : potion de vie ${g.life ? 'disponible' : 'utilisée'}, potion de mort ${g.poison ? 'disponible' : 'utilisée'}.</p>` : ''}</div></div>`;
}
function deal() {
  const g = S.g, p = g.p[g.di];
  if (!g.shown) {
    V.innerHTML = `<p class="lg-k">Distribution ${g.di + 1} / ${g.p.length}</p><div class="lg-pass"><span>Passe le téléphone à</span><b>${esc(p.name)}</b></div>
      <button class="lg-go" data-a="show">C’est moi, voir mon rôle</button><button class="lg-link" data-a="quit">Arrêter la partie</button>`;
  } else {
    const r = ROLES[p.role];
    V.innerHTML = `<p class="lg-k">${esc(p.name)}, ton rôle secret</p><div class="lg-card lg-c-${r.camp}">${icon(p.role, 'big')}<b>${r.n}</b><p>${r.d}</p></div>
      <button class="lg-go" data-a="hide">J’ai retenu, cacher</button>`;
  }
}

// ----- la nuit : liste des étapes selon les rôles encore en vie -----
const has = r => S.g.p.some(p => p.alive && p.role === r);
const pw = r => has(r) && !S.g.powerless;   // rôle du village encore en vie ET pouvoirs intacts
function steps() {
  const g = S.g, s = [];
  if (g.night === 1 && (has('voleur') || g.stolen)) s.push('voleur');
  if (g.night === 1 && S.g.p.some(p => p.role === 'cupidon')) s.push('cupidon');
  if (g.night === 1 && has('sauvage')) s.push('sauvage');
  if (pw('garde')) s.push('garde');
  if (pw('voyante')) s.push('voyante');
  if (pw('corbeau')) s.push('corbeau');
  s.push('loups');
  if (has('grandloup') && !g.wolfDied) s.push('grandloup');
  if (has('loupblanc') && g.night % 2 === 0 && alive().some(i => isWolf(i) && roleOf(i) !== 'loupblanc')) s.push('loupblanc');
  if (pw('sorciere') && (g.life || g.poison)) s.push('sorciere');
  return s;
}
function pick(list, act, sel, label) {
  return `<div class="lg-pick">${list.map(i => `<button data-a="${act}" data-i="${i}" class="${(Array.isArray(sel) ? sel.includes(i) : sel === i) ? 'on' : ''}">${esc(nameOf(i))}</button>`).join('')}</div>${label || ''}`;
}
const box = (r, title, say) => `<div class="lg-stepbox">${icon(r)}<div><b>${title}</b><p>« ${say} »</p></div></div>`;
const nextBtn = (txt, ok = true) => `<button class="lg-go" data-a="next"${ok ? '' : ' disabled'}>${txt}</button>`;
function night() {
  const g = S.g, st = steps(), cur = st[g.step];
  const head = `<div class="lg-night"><span>Nuit ${g.night}</span><b>Le village s’endort…</b></div><div class="lg-dots">${st.map((x, k) => `<i class="${k < g.step ? 'done' : k === g.step ? 'on' : ''}"></i>`).join('')}</div>`;
  const al = alive(), victims = [g.victim, g.gmVictim].filter(x => x !== null);
  let body = '';
  if (cur === 'voleur') {
    body = box('voleur', 'Le Voleur se réveille', 'Voleur, veux-tu voler le rôle d’un joueur ?') +
      pick(al.filter(i => roleOf(i) !== 'voleur'), 'steal', g.tmpSteal ?? null) + nextBtn(g.tmpSteal != null ? 'Voler ce rôle' : 'Ne rien voler');
  } else if (cur === 'cupidon') {
    const sel = g.tmp || [];
    body = box('cupidon', 'Cupidon se réveille', 'Cupidon, désigne les deux amoureux.') +
      pick(al, 'tmp2', sel) + `<button class="lg-go" data-a="cupi-ok"${sel.length === 2 ? '' : ' disabled'}>Valider les amoureux</button>
      <div class="lg-lovers">${icon('amoureux')}<p class="lg-muted">Puis : « Les amoureux, ouvrez les yeux et reconnaissez-vous. »</p></div>`;
  } else if (cur === 'sauvage') {
    body = box('sauvage', 'L’Enfant Sauvage se réveille', 'Enfant Sauvage, choisis ton modèle.') +
      pick(al.filter(i => roleOf(i) !== 'sauvage'), 'model', g.model) + nextBtn('L’Enfant Sauvage se rendort', g.model !== null);
  } else if (cur === 'garde') {
    body = box('garde', 'Le Garde se réveille', 'Garde, qui veux-tu protéger cette nuit ?') +
      pick(al.filter(i => i !== g.lastGuard), 'guard', g.guard) +
      (g.lastGuard !== null ? `<p class="lg-muted">${esc(nameOf(g.lastGuard))} a été protégé la nuit dernière : impossible deux fois de suite.</p>` : '') + nextBtn('Le Garde se rendort', g.guard !== null);
  } else if (cur === 'voyante') {
    body = box('voyante', 'La Voyante se réveille', 'Voyante, de qui veux-tu connaître le rôle ?') +
      pick(al.filter(i => roleOf(i) !== 'voyante'), 'seer', g.seen) +
      (g.seen !== null ? `<div class="lg-reveal">${icon(roleOf(g.seen), 'sm')}<span>${esc(nameOf(g.seen))} est <b>${ROLES[roleOf(g.seen)].n}</b>${roleOf(g.seen) === 'sauvage' && g.wild ? ' (devenu loup)' : ''}</span></div><p class="lg-muted">Montre-lui la carte du doigt, sans parler.</p>` + nextBtn('Suivant') : '');
  } else if (cur === 'corbeau') {
    body = box('corbeau', 'Le Corbeau se réveille', 'Corbeau, qui désignes-tu ? (facultatif)') +
      pick(al.filter(i => roleOf(i) !== 'corbeau'), 'raven', g.raven) + nextBtn('Le Corbeau se rendort');
  } else if (cur === 'loups') {
    const prey = al.filter(i => !isWolf(i));   // il peut ne rester que des loups (le Loup Blanc doit encore les éliminer)
    body = box('loup', 'Les Loups-Garous se réveillent', 'Loups-Garous, choisissez votre victime.') +
      (prey.length ? pick(prey, 'wolf', g.victim) : '<p class="lg-muted">Il ne reste plus que des loups : pas de victime cette nuit.</p>') + nextBtn('Les loups se rendorment', g.victim !== null || !prey.length);
  } else if (cur === 'grandloup') {
    body = box('grandloup', 'Le Grand Méchant Loup se réveille', 'Grand Méchant Loup, choisis une seconde victime.') +
      pick(al.filter(i => !isWolf(i) && i !== g.victim), 'gm', g.gmVictim) + nextBtn('Le Grand Méchant Loup se rendort');
  } else if (cur === 'loupblanc') {
    body = box('loupblanc', 'Le Loup Blanc se réveille', 'Loup Blanc, veux-tu dévorer un loup ? (facultatif)') +
      pick(al.filter(i => isWolf(i) && roleOf(i) !== 'loupblanc'), 'lb', g.lbVictim) + nextBtn('Le Loup Blanc se rendort');
  } else if (cur === 'sorciere') {
    body = box('sorciere', 'La Sorcière se réveille', 'Sorcière, voici la victime des loups.') +
      `<div class="lg-reveal lg-bad"><span>Victime${victims.length > 1 ? 's' : ''} : <b>${victims.map(i => esc(nameOf(i))).join(' et ')}</b></span></div>` +
      (g.life ? victims.map(v => `<button class="lg-opt${g.saved === v ? ' on' : ''}" data-a="save" data-i="${v}">${icon('sorciere', 'sm')} Potion de vie : ${g.saved === v ? 'elle sauve ' + esc(nameOf(v)) : 'sauver ' + esc(nameOf(v)) + ' ?'}</button>`).join('') : '<p class="lg-muted">Potion de vie déjà utilisée.</p>') +
      (g.poison ? `<p class="lg-label">Potion de mort : tuer quelqu’un ? (facultatif)</p>${pick(al.filter(i => roleOf(i) !== 'sorciere'), 'poison', g.poisoned)}` : '<p class="lg-muted">Potion de mort déjà utilisée.</p>') +
      nextBtn('La Sorcière se rendort');
  }
  V.innerHTML = head + body + `<button class="lg-link" data-a="quit">Arrêter la partie</button>`;
}
function stepDone(cur) {   // effets immédiats à la fin d'une étape
  const g = S.g;
  if (cur === 'voleur' && g.tmpSteal != null) {
    const t = g.tmpSteal, me = g.p.findIndex(p => p.alive && p.role === 'voleur');
    g.p[me].role = g.p[t].role; g.p[t].role = 'villageois'; g.stolen = true;
    if (S.mode === 'host') resendCards([me, t]);
  }
  g.tmpSteal = null;
}
function endNight() {
  const g = S.g, deaths = [];
  g.notes = [];
  const attack = v => {   // attaque des loups sur v
    if (v === null) return;
    if (g.guard === v) return;   // protégé par le Garde (secret)
    if (roleOf(v) === 'ancetre' && !g.ancUsed) { g.ancUsed = true; return; }   // l'Ancêtre survit une fois (secret)
    deaths.push(v);
  };
  if (g.saved !== null && g.saved !== false) g.life = false;
  [g.victim, g.gmVictim].forEach(v => { if (v !== g.saved) attack(v); });
  if (g.lbVictim !== null) deaths.push(g.lbVictim);
  g.vk = [];
  if (g.poisoned !== null) { deaths.push(g.poisoned); g.vk.push(g.poisoned); g.poison = false; }
  g.ravenNext = g.raven;
  g.lastGuard = g.guard;
  g.victim = null; g.gmVictim = null; g.lbVictim = null; g.saved = null; g.poisoned = null; g.seen = null; g.tmp = null; g.guard = null; g.raven = null; g.step = 0;
  g.dead = []; g.queue = [...new Set(deaths)]; g.after = 'day';
  resolveDeaths();
}
// applique les morts en file (amoureux, chasseur, enfant sauvage, maire), puis passe à la suite
function resolveDeaths() {
  const g = S.g;
  while (g.queue.length) {
    const i = g.queue.shift();
    if (!g.p[i].alive) continue;
    g.p[i].alive = false; g.dead.push(i);
    if (isWolf(i)) g.wolfDied = true;
    if (g.p[i].role === 'ancetre' && (g.vk || []).includes(i) && !g.powerless) { g.powerless = true; g.notes.push('Le village a tué l\u2019Ancêtre : tous les villageois perdent leurs pouvoirs.'); }
    if (g.lovers && g.lovers.includes(i)) { const o = g.lovers.find(x => x !== i); if (g.p[o].alive) g.queue.push(o); }
    if (g.model === i && !g.wild && has('sauvage')) { g.wild = true; if (S.mode === 'host') resendCards([g.p.findIndex(p => p.role === 'sauvage')]); }
    if (g.p[i].role === 'chasseur' && !g.powerless) { g.hunterFrom = g.phase; g.phase = 'hunter'; g.hunterI = i; save(); return render(); }
    if (isMayor(i) && heirs().length) { g.mayorFrom = g.phase; g.phase = 'mayor'; g.mayorI = i; save(); return render(); }
  }
  const w = winner(); if (w) { g.winner = w; g.phase = 'end'; save(); return render(); }
  g.phase = g.after === 'day' ? 'morning' : (g.dead.length || g.notes.length) ? 'verdict' : 'night';
  if (g.phase === 'night') { g.night++; g.step = 0; }
  save(); render();
}
function winner() {
  const g = S.g, al = alive(), W = al.filter(isWolf), lb = al.find(i => roleOf(i) === 'loupblanc');
  if (!al.length) return 'personne';
  if (g.lovers && al.length === 2 && al.every(i => g.lovers.includes(i)) && isWolf(g.lovers[0]) !== isWolf(g.lovers[1])) return 'amoureux';
  if (al.length === 1 && lb !== undefined) return 'loupblanc';
  if (W.length === 0) return 'village';
  const vill = al.length - W.length;
  if (lb === undefined && W.length >= vill) return 'loups';
  if (lb !== undefined && vill === 0 && W.length === 1) return 'loupblanc';
  return null;
}
function morning() {
  const g = S.g;
  V.innerHTML = `<div class="lg-day"><span>Jour ${g.night}</span><b>Le village se réveille</b></div>
    ${g.dead.length ? g.dead.map(i => `<div class="lg-death">${icon(roleOf(i), 'sm')}<span><b>${esc(nameOf(i))}</b> ne se réveille pas. C’était : <b>${ROLES[roleOf(i)].n}</b></span></div>`).join('') : '<div class="lg-death lg-none">Personne n’est mort cette nuit.</div>'}
    ${(g.notes || []).map(t => `<div class="lg-note">${esc(t)}</div>`).join('')}
    <button class="lg-go" data-a="to-day">Passer au débat et au vote</button>`;
}
function verdict() {
  const g = S.g;
  V.innerHTML = `<div class="lg-day"><span>Jour ${g.night}</span><b>Le village a tranché</b></div>
    ${g.dead.map(i => `<div class="lg-death">${icon(roleOf(i), 'sm')}<span><b>${esc(nameOf(i))}</b> quitte le village. C\u2019était : <b>${ROLES[roleOf(i)].n}</b></span></div>`).join('')}
    ${(g.notes || []).map(t => `<div class="lg-note">${esc(t)}</div>`).join('')}
    <button class="lg-go" data-a="to-night">La nuit tombe</button>`;
}
function hunter() {
  const g = S.g;
  V.innerHTML = `<div class="lg-stepbox">${icon('chasseur')}<div><b>${esc(nameOf(g.hunterI))} était le Chasseur !</b><p>« Chasseur, avant de mourir, qui emportes-tu avec toi ? »</p></div></div>
    ${pick(alive(), 'shoot', null)}`;
}
function day() {
  const g = S.g;
  V.innerHTML = `<div class="lg-day"><span>Jour ${g.night}</span><b>Le village vote</b></div>
    <p class="lg-muted">Débattez, puis votez à main levée. Touchez le joueur éliminé.</p>
    ${dayNotes()}
    ${pick(alive(), 'lynch', null)}
    <button class="lg-link" data-a="nolynch">${pw('bouc') ? 'Égalité : le Bouc Émissaire est éliminé' : 'Égalité : personne n\u2019est éliminé'}</button>
`;
}
function dayNotes() {
  const g = S.g, t = [];
  const m = g.mayorIdx != null ? (g.p[g.mayorIdx].alive ? g.mayorIdx : -1) : g.p.findIndex(p => p.alive && p.role === 'maire'); if (m >= 0) t.push(`${icon('maire', 'sm')} La voix de <b>${esc(nameOf(m))}</b> (Maire) compte double.`);
  if (g.ravenNext !== null && g.p[g.ravenNext]?.alive) t.push(`${icon('corbeau', 'sm')} Le Corbeau ajoute 2 voix contre <b>${esc(nameOf(g.ravenNext))}</b>.`);
  const id = g.p.findIndex(p => p.alive && p.role === 'idiot'); if (id >= 0 && g.idiotOut) t.push(`${icon('idiot', 'sm')} <b>${esc(nameOf(id))}</b> (Idiot révélé) ne vote plus.`);
  return t.map(x => x.replace(/^(<img[^>]*>) (.*)$/, '$1<span>$2</span>')).map(x => `<div class="lg-note">${x}</div>`).join('') + (t.length ? '<div style="height:8px"></div>' : '');
}
function mayor() {
  const g = S.g;
  V.innerHTML = `<div class="lg-stepbox">${icon('maire')}<div><b>${esc(nameOf(g.mayorI))} était le Maire</b><p>« Maire, avant de partir, désigne ton successeur. »</p></div></div>
    ${pick(heirs(), 'succ', null)}`;
}
function end() {
  const g = S.g, t = { village: 'Le village gagne', loups: 'Les Loups-Garous gagnent', amoureux: 'Les amoureux gagnent', loupblanc: 'Le Loup Blanc gagne', personne: 'Personne ne survit' }[g.winner];
  const sub = { village: 'Tous les loups ont été éliminés.', loups: 'Les loups sont aussi nombreux que les villageois.', amoureux: 'Un loup et un villageois, seuls contre tous.', loupblanc: 'Il est le dernier survivant.', personne: 'Le village est désert…' }[g.winner];
  V.innerHTML = `<div class="lg-end lg-e-${g.winner}">${icon({ loups: 'loup', amoureux: 'amoureux', loupblanc: 'loupblanc', village: 'villageois', personne: 'ancetre' }[g.winner], 'big')}<span>Fin de partie</span><b>${t}</b><em>${sub}</em></div>
    <ul class="lg-list">${g.p.map((p, i) => `<li class="${p.alive ? '' : 'out'}">${icon(p.role, 'sm')}<span>${esc(p.name)}</span><b>${ROLES[p.role].n}${p.role === 'sauvage' && g.wild ? ' (loup)' : ''}${g.lovers && g.lovers.includes(i) ? ' ' + icon('amoureux', 'sm') : ''}</b></li>`).join('')}</ul>
    <button class="lg-go" data-a="start">Rejouer avec les mêmes joueurs</button><button class="lg-link" data-a="quit-end">Modifier les joueurs</button>`;
}

// ---------- actions ----------
V.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a, i = +b.dataset.i, g = S.g;
  if (a === 'all') { showAll = !showAll; return render(); }
  if (a === 'del') { if (S.players[i] === S.narr) S.narr = null; S.players.splice(i, 1); save(); return render(); }
  if (a === 'narr' || a === 'narr-rnd') {
    if (S.mode === 'local') { const v = a === 'narr' ? b.dataset.v : S.players[rnd(S.players.length)]; S.narr = a === 'narr' && S.narr === v ? null : v; save(); return render(); }
    const p = a === 'narr' ? R.people.find(x => x.pid === b.dataset.v) : R.people[rnd(R.people.length)]; if (!p) return;
    if (p.pid === S.online.pid) { if (a === 'narr-rnd') toast('Le hasard te désigne : tu es le narrateur'); return; }
    if (a === 'narr' && !confirm(p.name + ' devient le narrateur ? Son téléphone mènera la partie et tu deviendras joueur.')) return;
    return giveNarr(p.pid);
  }
  if (a === 'take-narr') { if (confirm(P.card ? 'Prendre la place du narrateur ? La partie en cours sera arrêtée.' : 'Prendre la place du narrateur ?')) giveNarr(S.online.pid); return; }
  if (a === 'to-cards') { g.phase = 'cards'; save(); return render(); }
  if (a === 'r+' || a === 'r-') { const c = Object.assign({}, cfg()); const r = b.dataset.r; c[r] = Math.max(0, Math.min(r === 'loup' ? 6 : 1, (c[r] || 0) + (a === 'r+' ? 1 : -1))); S.cfg = c; S.custom = true; save(); return render(); }
  if (a === 'auto') { S.custom = false; S.cfg = null; save(); return render(); }
  if (a === 'start') return start();
  if (a === 'quit' || a === 'quit-end') { if (a === 'quit' && !confirm('Arrêter la partie en cours ?')) return; S.g = null; showAll = false; save(); if (S.mode === 'host') { R.lastSt = ''; R.chan?.publish({ k: 'lobby' }).catch(netFail); } return render(); }
  if (a === 'show') { g.shown = true; save(); return render(); }
  if (a === 'hide') { g.shown = false; g.di++; if (g.di >= g.p.length) g.phase = 'handoff'; save(); return render(); }
  if (a === 'tmp2') { const s = g.tmp || []; g.tmp = s.includes(i) ? s.filter(x => x !== i) : s.length < 2 ? [...s, i] : [s[1], i]; save(); return render(); }
  if (a === 'cupi-ok') { g.lovers = g.tmp; g.tmp = null; const ns = steps(); g.step = ns.indexOf('cupidon') + 1; if (g.step >= ns.length) return endNight(); save(); return render(); }
  if (a === 'seer') { g.seen = i; save(); return render(); }
  if (a === 'wolf') { g.victim = i; save(); return render(); }
  if (a === 'save') { g.saved = g.saved === i ? null : i; save(); return render(); }
  if (a === 'poison') { g.poisoned = g.poisoned === i ? null : i; save(); return render(); }
  if (a === 'next') { const st = steps(); stepDone(st[g.step]); const cur = st[g.step]; const ns = steps(); g.step = ns.indexOf(cur) + 1; if (g.step >= ns.length) return endNight(); save(); return render(); }
  if (a === 'steal') { g.tmpSteal = g.tmpSteal === i ? null : i; save(); return render(); }
  if (a === 'model') { g.model = i; save(); return render(); }
  if (a === 'guard') { g.guard = i; save(); return render(); }
  if (a === 'raven') { g.raven = g.raven === i ? null : i; save(); return render(); }
  if (a === 'gm') { g.gmVictim = g.gmVictim === i ? null : i; save(); return render(); }
  if (a === 'lb') { g.lbVictim = g.lbVictim === i ? null : i; save(); return render(); }
  if (a === 'succ') { g.mayorIdx = i; g.notes.push(nameOf(i) + ' devient le nouveau Maire.'); g.phase = g.mayorFrom; return resolveDeaths(); }
  if (a === 'to-night1') { g.phase = 'night'; g.step = 0; save(); return render(); }
  if (a === 'm-local') { S.mode = 'local'; save(); return render(); }
  if (a === 'm-host') { S.mode = 'host'; S.online = null; S.g = null; save(); return render(); }
  if (a === 'm-player') { S.mode = 'player'; S.online = null; S.g = null; save(); return render(); }
  if (a === 'm-back') { if (S.online && R.people.length > 1 && !confirm('Quitter la partie ?')) return; return leaveRoom(); }
  if (a === 'share') { const url = b.dataset.url; if (navigator.share) navigator.share({ title: 'Loup-Garou', text: 'Rejoins ma partie de Loup-Garou : code ' + S.online.code, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => toast('Lien copié')).catch(() => toast(url)); return; }
  if (a === 'pl-show') { P.shown = !P.shown; return render(); }
  if (a === 'pl-leave') { if (confirm('Quitter la partie ?')) leaveRoom(); return; }
  if (a === 'to-night') { g.phase = 'night'; g.night++; g.step = 0; save(); return render(); }
  if (a === 'to-day') { g.phase = 'day'; save(); return render(); }
  if (a === 'shoot') { const h = g.hunterI; g.phase = g.hunterFrom === 'day' ? 'day' : 'night'; g.queue.unshift(i); g.vk = [...(g.vk || []), i]; g.hunterI = null;
    if (isMayor(h) && heirs().length) { g.mayorFrom = g.phase; g.phase = 'mayor'; g.mayorI = h; save(); return render(); }   // le Chasseur était aussi Maire
    return resolveDeaths(); }
  if (a === 'lynch') { if (!confirm('Éliminer ' + nameOf(i) + ' ?')) return; g.dead = []; g.notes = []; g.vk = []; g.after = 'night';
    if (roleOf(i) === 'idiot' && !g.idiotOut && !g.powerless) { g.idiotOut = true; g.notes.push(nameOf(i) + ' est l\u2019Idiot du Village : il est épargné, mais ne votera plus.'); g.queue = []; }
    else { g.queue = [i]; g.vk = [i]; }
    g.ravenNext = null; return resolveDeaths(); }
  if (a === 'nolynch') { g.dead = []; g.notes = []; const bk = g.powerless ? -1 : g.p.findIndex(p => p.alive && p.role === 'bouc'); g.queue = bk >= 0 ? [bk] : []; if (bk < 0) g.notes.push('Égalité : personne n\u2019est éliminé.'); g.after = 'night'; g.ravenNext = null; return resolveDeaths(); }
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
  V.innerHTML = `<button class="lg-back" data-a="m-back">‹ Changer de mode</button>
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
  else if (R.narr !== S.online.pid && S.mode === 'host') { S.mode = 'player'; S.g = null; showAll = false; save(); toast(((R.people.find(p => p.pid === R.narr) || {}).name || 'Un autre joueur') + ' est le narrateur'); }
}
function giveNarr(pid) { R.chan.publish({ k: 'narr', pid, cfg: S.mode === 'host' && S.custom ? S.cfg : null }).catch(netFail); }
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
    if (R.ready && d.pid === me.pid) { S.custom = !!d.cfg; S.cfg = d.cfg || null; }
  }
  else if (d.k === 'start' && d.gid && d.box && d.gid !== P.gid) {
    const box = d.box[me.pid], live = R.ready;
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
  S.online = null; S.g = null; S.mode = null; showAll = false; save();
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
    S.g = newGame(pl.map(p => p.name), roles, 'cards'); S.g.gid = gid; S.g.pids = pl.map(p => p.pid);
    R.lastSt = ''; showAll = false; save(); render();
  } finally { starting = false; }
}
function resendCards(idx) {   // nouvelle carte chiffrée (Voleur, Enfant Sauvage devenu loup)
  const g = S.g; if (!R.chan || !g.pids) return;
  Promise.all(idx.filter(i => i >= 0).map(async i => { const pl = R.people.find(x => x.pid === g.pids[i]); return pl ? [pl.pid, await seal(S.online.priv, pl.pub, { role: g.p[i].role, wild: g.p[i].role === 'sauvage' && g.wild })] : null; }))
    .then(r => { const box = Object.fromEntries(r.filter(Boolean)); if (Object.keys(box).length) return R.chan.publish({ k: 'card', gid: g.gid, hostPub: S.online.pub, box }); }).catch(netFail);
}
let stT = null;
function pushStatus() {   // les joueurs voient la phase et qui est encore en vie (jamais les rôles des vivants)
  const g = S.g; if (!g || !R.chan || !g.gid) return;
  const phaseTxt = g.phase === 'night' ? 'Nuit ' + g.night + ' : fermez les yeux' : g.phase === 'cards' ? 'Découvrez votre carte' : g.phase === 'end' ? 'Fin de partie' : 'Jour ' + g.night;
  const st = { k: 'st', gid: g.gid, phase: phaseTxt, alive: g.p.map(p => p.alive), dead: g.p.map(p => p.alive ? null : p.role), winner: g.winner || null, roles: g.phase === 'end' ? g.p.map(p => p.role) : null };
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
  V.innerHTML = netLine() + (st ? `<div class="${/^Nuit/.test(st.phase) ? 'lg-night' : 'lg-day'}"><span>${st.winner ? 'Fin de partie' : narr ? 'Narrateur : ' + esc(narr.name) : 'En cours'}</span><b>${esc(st.winner ? ({ village: 'Le village gagne', loups: 'Les Loups-Garous gagnent', amoureux: 'Les amoureux gagnent', loupblanc: 'Le Loup Blanc gagne', personne: 'Personne ne survit' })[st.winner] : st.phase)}</b></div>` : '') +
    (dead ? `<div class="lg-death">${icon(P.card.role, 'sm')}<span>Tu es mort. Ne dis plus rien !</span></div>` : '') +
    `<button class="lg-cardbtn" data-a="pl-show">${P.shown ? `<div class="lg-card lg-c-${r.camp}">${icon(P.card.wild ? 'loup' : P.card.role, 'big')}<b>${P.card.wild ? 'Loup-Garou' : r.n}</b><p>${P.card.wild ? 'Tu étais l’Enfant Sauvage : ton modèle est mort, tu chasses désormais avec les loups.' : r.d}</p></div><span>Toucher pour cacher</span>` : `<div class="lg-back-card">${icon('loup', 'big')}<b>Ta carte</b></div><span>Toucher pour voir ton rôle (sans que les autres regardent)</span>`}</button>` +
    (st && P.names ? `<details class="lg-rules"><summary>Le village</summary><ul class="lg-list">${P.names.map((nm, i) => `<li class="${st.alive[i] ? '' : 'out'}">${st.dead[i] || (st.roles && st.roles[i]) ? icon((st.roles || st.dead)[i], 'sm') : ''}<span>${esc(nm)}</span><b>${st.roles ? ROLES[st.roles[i]].n : st.dead[i] ? ROLES[st.dead[i]].n : 'en vie'}</b></li>`).join('')}</ul></details>` : '') + foot;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (P.shown) { P.shown = false; render(); } if (S.g && S.g.phase === 'deal' && S.g.shown) { S.g.shown = false; save(); render(); } if (showAll) { showAll = false; render(); } });   // téléphone verrouillé : la carte se cache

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
  save();
  if (S.online) connectRoom();
}
render();
})();
