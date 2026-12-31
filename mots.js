// ===== Module : Mot sur le front =====
// Un seul téléphone, des équipes, les mêmes mots pendant trois manches : on parle, puis un seul mot, puis on mime.
// « Sur le front » : la personne qui devine tient le téléphone face aux autres et valide avec le pouce, sans regarder.
(() => {
const V = $('motsView'); stableHTML(V);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const NOMS = ['Les Rouges', 'Les Bleus', 'Les Verts', 'Les Violets'], TEINTES = ['#d81a39', '#1368ce', '#237f0b', '#8a3ffc'], THEMES = Object.keys(MOTS);
const MANCHES = [['Parler', 'Fais deviner en parlant. Interdit de dire le mot, ou un mot de la même famille.'], ['Un seul mot', 'Les mêmes mots, mais tu n’as droit qu’à un seul mot pour chacun.'], ['Mimer', 'Toujours les mêmes mots, sans parler et sans bruit.']];
const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let S = Object.assign({ eq: 2, nb: 30, sec: 40, front: true, th: [], g: null }, store.get('mots_v1', {})), horloge = null, dernier = 0, son = null;
const save = () => { S.at = Date.now(); store.set('mots_v1', S); };
if (S.g && Date.now() - S.at > 12 * 3600e3) S.g = null;
if (S.g && S.g.ph === 'jeu') pause();
// petit son : les pouces sur l'écran, on ne regarde pas le chrono
function bip(f, d = .12, v = .2) { try { son = son || new (window.AudioContext || window.webkitAudioContext)(); if (son.state === 'suspended') son.resume(); const o = son.createOscillator(), g = son.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, son.currentTime); g.gain.exponentialRampToValueAtTime(.001, son.currentTime + d); o.connect(g).connect(son.destination); o.start(); o.stop(son.currentTime + d); } catch {} }

function nouvelle() {
  const L = (S.th.length ? S.th : THEMES).flatMap(t => MOTS[t].split(',')); let vus = store.get('mots_vus', []), D = L.filter(m => !vus.includes(m)); if (D.length < S.nb) { vus = vus.filter(m => !L.includes(m)); D = L; }
  const mots = melange(D).slice(0, S.nb); store.set('mots_vus', vus.concat(mots));
  S.g = { mots, pile: melange(mots), r: 0, e: 0, pts: Array.from({ length: S.eq }, () => [0, 0, 0]), ph: 'manche', faits: [], reste: 0 }; save(); dessine();
}
function partir() { const g = S.g; g.ph = 'compte'; g.faits = []; g.reste = S.sec * 1000; g.depart = Date.now() + 3000; bip(600); tic(); dessine(); }
function reprendre() { const g = S.g; g.ph = 'compte'; g.depart = Date.now() + 3000; bip(600); tic(); dessine(); }
function pause() { const g = S.g; if (!g || g.ph !== 'jeu' && g.ph !== 'compte') return; if (g.ph === 'jeu') g.reste = Math.max(0, g.fin - Date.now()); g.ph = g.reste ? 'pause' : 'bilan'; clearInterval(horloge); save(); }
function tic() {
  clearInterval(horloge); let sec = -1;
  horloge = setInterval(() => {
    const g = S.g; if (!g) return clearInterval(horloge);
    if (g.ph === 'compte') { const s = Math.ceil((g.depart - Date.now()) / 1000); if (s <= 0) { g.ph = 'jeu'; g.fin = Date.now() + g.reste; bip(900, .3); dessine(); } else if (s !== sec) { sec = s; if (s < 3) bip(600); const e = V.querySelector('.mo-321'); if (e) e.textContent = s; } return; }
    if (g.ph !== 'jeu') return clearInterval(horloge);
    const ms = g.fin - Date.now(), s = Math.max(0, Math.ceil(ms / 1000)), e = V.querySelector('.mo-sec'); if (e && s !== sec) { sec = s; e.textContent = s; e.classList.toggle('vite', s <= 5); if (s <= 5 && s > 0) { bip(750, .08); buzz(20); } }
    if (ms <= 0) stop();
  }, 100);
}
function stop() { const g = S.g; clearInterval(horloge); g.reste = 0; g.rate = g.pile[0]; g.ph = 'bilan'; bip(240, .7, .35); buzz([200, 80, 300]); save(); dessine(); }
function trouve() { const g = S.g; if (g.ph !== 'jeu' || Date.now() - dernier < 350) return; dernier = Date.now(); g.faits.push(g.pile.shift()); bip(1100, .15); buzz(25); if (!g.pile.length) { g.reste = Math.max(0, g.fin - Date.now()); stop(); } else { save(); dessine(); } }
function passer() { const g = S.g; if (g.ph !== 'jeu' || Date.now() - dernier < 350) return; dernier = Date.now(); bip(330, .15); if (g.pile.length > 1) g.pile.push(g.pile.shift()); else toast('C’est le dernier mot'); save(); dessine(); }
function valider() {   // les mots retirés au bilan retournent dans la pile
  const g = S.g, bons = g.faits.filter(m => !(g.non || []).includes(m)); g.pts[g.e][g.r] += bons.length; g.pile = melange(g.pile.concat(g.faits.filter(m => (g.non || []).includes(m)))); g.non = []; g.faits = []; g.rate = null; g.e = (g.e + 1) % S.eq;
  if (g.pile.length) g.ph = 'pret'; else if (g.r < 2) { g.r++; g.pile = melange(g.mots); g.ph = 'manche'; } else g.ph = 'fin'; save(); dessine();
}
const total = i => S.g.pts[i].reduce((a, b) => a + b, 0);
const score = () => `<div class="mo-score">${S.g.pts.map((_, i) => `<div style="--c:${TEINTES[i]}"${i === S.g.e && S.g.ph !== 'fin' ? ' class="on"' : ''}><span>${NOMS[i]}</span><b>${total(i)}</b></div>`).join('')}</div>`;
const seg = (k, L, f = x => x) => `<div class="nj-seg">${L.map(v => `<button data-a="set" data-k="${k}" data-v="${v}" class="${S[k] === v ? 'on' : ''}" aria-pressed="${S[k] === v}">${f(v)}</button>`).join('')}</div>`;
const quitB = '<button class="nj-lien" data-a="fin">Arrêter la partie</button>';
const E = {
  accueil: () => `<div class="nj-hero"><img src="img/menu/mots.svg" alt=""><h2>Mot sur le front</h2><p>Un téléphone, des équipes, et les mêmes mots pendant trois manches : on parle, puis un seul mot, puis on mime.</p></div>
    <h3 class="nj-h">Équipes</h3>${seg('eq', [2, 3, 4])}<h3 class="nj-h">Le téléphone</h3><div class="nj-seg">${[[true, 'Sur le front'], [false, 'Dans la main']].map(([v, t]) => `<button data-a="front" data-v="${v ? 1 : ''}" class="${S.front === v ? 'on' : ''}" aria-pressed="${S.front === v}">${t}</button>`).join('')}</div>
    <p class="nj-note">${S.front ? 'La personne qui devine tient le téléphone sur son front, son équipe la fait deviner.' : 'La personne qui a le téléphone voit le mot et le fait deviner à son équipe.'}</p>
    <h3 class="nj-h">Mots</h3>${seg('nb', [20, 30, 40])}<h3 class="nj-h">Temps par tour</h3>${seg('sec', [30, 40, 60], v => v + '\u00a0s')}
    <h3 class="nj-h">Thèmes <em>${S.th.length || 'Tous'}</em></h3><div class="mo-th">${THEMES.map(t => `<button data-a="th" data-v="${esc(t)}" class="${S.th.includes(t) ? 'on' : ''}" aria-pressed="${S.th.includes(t)}">${esc(t)}</button>`).join('')}</div><div class="nj-bas"><button class="nj-go" data-a="go">C’est parti</button></div>`,
  manche: g => `<div class="mo-manche"><span>Manche ${g.r + 1} sur 3</span><h2>${MANCHES[g.r][0]}</h2><p>${MANCHES[g.r][1]}</p></div>${score()}<div class="nj-bas"><button class="nj-go" data-a="ok">Compris</button></div>`,
  pret: g => `<div class="mo-pret" style="--c:${TEINTES[g.e]}"><span>Au tour de</span><h2>${NOMS[g.e]}</h2><p>${MANCHES[g.r][0]}. Encore ${g.pile.length} mot${g.pile.length > 1 ? 's' : ''}.</p>${S.front ? '<ul><li>Choisissez qui devine. Tiens le téléphone couché sur ton front, écran vers ton équipe.</li><li><b>Pouce droit</b> : trouvé.</li><li><b>Pouce gauche</b> : passer.</li></ul>' : '<ul><li>Choisissez qui fait deviner. Cache l’écran à ton équipe.</li></ul>'}</div>${score()}${quitB}<div class="nj-bas"><button class="nj-go" data-a="part">Lancer le chrono</button></div>`,
  pause: g => `<div class="mo-pret" style="--c:${TEINTES[g.e]}"><span>En pause</span><h2>${NOMS[g.e]}</h2><p>Il reste ${Math.ceil(g.reste / 1000)} secondes et ${g.faits.length} mot${g.faits.length > 1 ? 's' : ''} trouvé${g.faits.length > 1 ? 's' : ''}.</p></div>${quitB}<div class="nj-bas"><button class="nj-go" data-a="reprend">Reprendre</button></div>`,
  compte: g => `<div class="mo-jeu${S.front ? ' front' : ''}" style="--c:${TEINTES[g.e]}"><div class="mo-in"><b class="mo-321">3</b><p class="mo-aide">${S.front ? 'Sur ton front, écran vers les autres' : 'Prépare-toi'}</p></div></div>`,
  jeu: g => { const m = g.pile[0], long = Math.max(...m.split(/[\s-]/).map(x => x.length)); return `<div class="mo-jeu${S.front ? ' front' : ''}" style="--c:${TEINTES[g.e]};--n:${Math.max(long, 5)};--t:${m.length}"><div class="mo-in"><div class="mo-haut"><span class="mo-sec">${Math.max(0, Math.ceil((g.fin - Date.now()) / 1000))}</span><span>${g.faits.length} trouvé${g.faits.length > 1 ? 's' : ''}</span></div><b class="mo-mot">${esc(m)}</b><div class="mo-pouces"><button data-a="oui">Trouvé</button><button data-a="non">Passer</button></div></div></div>`; },
  bilan: g => `<div class="mo-manche"><span>${NOMS[g.e]}</span><h2>${g.faits.length - (g.non || []).length} mot${g.faits.length - (g.non || []).length > 1 ? 's' : ''}</h2><p>${g.faits.length ? 'Une erreur ? Touche un mot pour l’enlever.' : 'Ça ira mieux au prochain tour.'}</p></div><div class="mo-liste">${g.faits.map(m => `<button data-a="mot" data-v="${esc(m)}" class="${(g.non || []).includes(m) ? 'off' : ''}" aria-pressed="${!(g.non || []).includes(m)}">${esc(m)}</button>`).join('')}</div>${g.rate && g.pile.length ? `<p class="nj-note">Le mot en cours était : ${esc(g.rate)}</p>` : ''}<div class="nj-bas"><button class="nj-go" data-a="valide">Valider</button></div>`,
  fin: g => { const T = g.pts.map((_, i) => total(i)), M = Math.max(...T), W = T.flatMap((t, i) => t === M ? [i] : []); return `<div class="mo-pret" style="--c:${W.length > 1 ? '#111' : TEINTES[W[0]]}"><span>${W.length > 1 ? 'Égalité' : 'Victoire'}</span><h2>${W.map(i => NOMS[i]).join(' et ')}</h2><p>${M} mots trouvés en trois manches.</p></div><table class="mo-table"><thead><tr><th></th>${MANCHES.map(m => `<th>${m[0]}</th>`).join('')}<th>Total</th></tr></thead><tbody>${g.pts.map((p, i) => `<tr style="--c:${TEINTES[i]}"><th>${NOMS[i]}</th>${p.map(x => `<td>${x}</td>`).join('')}<td>${T[i]}</td></tr>`).join('')}</tbody></table><button class="nj-lien" data-a="fin">Changer les réglages</button><div class="nj-bas"><button class="nj-go" data-a="go">Rejouer avec d’autres mots</button></div>`; },
};
let ecran = '';
function dessine() { const g = S.g, e = g ? g.ph : 'accueil'; V.innerHTML = E[e](g); V.dataset.v = e; if (e !== ecran) { ecran = e; if (onTabNow('mots')) scrollTo(0, 0); } document.body.classList.toggle('mo-plein', onTabNow('mots') && (e === 'jeu' || e === 'compte')); keepAwake('mots', !!g && e !== 'fin'); }
V.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, g = S.g;
  if (a === 'set') { S[b.dataset.k] = +b.dataset.v; save(); dessine(); }
  else if (a === 'front') { S.front = !!b.dataset.v; save(); dessine(); }
  else if (a === 'th') { const t = b.dataset.v; S.th = S.th.includes(t) ? S.th.filter(x => x !== t) : S.th.concat(t); if (S.th.length === THEMES.length) S.th = []; save(); dessine(); }
  else if (a === 'go') nouvelle(); else if (a === 'ok') { g.ph = 'pret'; save(); dessine(); } else if (a === 'part') partir(); else if (a === 'reprend') reprendre();
  else if (a === 'oui') trouve(); else if (a === 'non') passer(); else if (a === 'valide') valider();
  else if (a === 'mot') { g.non = g.non || []; const m = b.dataset.v; g.non = g.non.includes(m) ? g.non.filter(x => x !== m) : g.non.concat(m); save(); dessine(); }
  else if (a === 'fin') { if (g.ph === 'fin' || confirm('Arrêter la partie en cours ?')) { S.g = null; save(); dessine(); } }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && S.g && (S.g.ph === 'jeu' || S.g.ph === 'compte')) { pause(); dessine(); } });
addEventListener('tabchange', () => { if (!onTabNow('mots')) pause(); dessine(); });
dessine();
})();
