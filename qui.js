// ===== Module : Qui de nous ? =====
// Une salle avec un code, chacun sur son téléphone. Une question (« Qui de nous arrive toujours en retard ? »), chacun vote
// en secret pour quelqu'un, puis le résultat s'affiche partout. Personne n'est indispensable : l'état se déduit des messages,
// lus dans le même ordre par tous, et n'importe qui peut faire avancer la partie si celui qui mène a posé son téléphone.
(() => {
const V = $('quiView'); stableHTML(V);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const TOUT = [0, 1].flatMap(n => QUI[n].split('\n').map(q => [q.trim(), n]));
const TEINTES = ['#d81a39', '#1368ce', '#237f0b', '#8a3ffc', '#b45309', '#0b7d74', '#c2257d', '#4a4a55'];
const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let S = Object.assign({ me: null, nb: 10, pique: true }, store.get('qui_v1', {}));   // me : { code, pid, name, cree }
const save = () => { S.at = Date.now(); store.set('qui_v1', S); };
let G, chan = null, pret = false, net = '', choix = {}, revele = 0, T = null;
const vide = () => { G = { gens: [], jeu: null }; choix = {}; revele = 0; };
vide();

// ---- la salle
function recu(d) {
  if (!d || typeof d.k !== 'string') return;
  const j = G.jeu;
  if (d.k === 'join' && typeof d.pid === 'string' && typeof d.name === 'string') {
    const p = G.gens.find(x => x.pid === d.pid), dit = d.name.slice(0, 16), pris = n => G.gens.some(x => x.pid !== d.pid && x.name.toLowerCase() === n.toLowerCase());
    let name = dit; for (let i = 2; pris(name); i++) name = dit.slice(0, 13) + ' ' + i;
    if (p) { if (p.dit !== dit) { p.name = name; p.dit = dit; } } else if (G.gens.length < 30) G.gens.push({ pid: d.pid, name, dit });
  } else if (d.k === 'leave') G.gens = G.gens.filter(x => x.pid !== d.pid);
  else if (d.k === 'start' && Array.isArray(d.qs)) { G.jeu = { gid: d.gid, qs: d.qs.filter(i => TOUT[i]), n: 0, v: [], vu: [] }; choix = {}; revele = 0; }
  else if (d.k === 'lobby') G.jeu = null;
  else if (j && d.gid === j.gid && Number.isInteger(d.n) && d.n >= 0 && d.n < j.qs.length) {
    if (d.k === 'v' && typeof d.to === 'string') (j.v[d.n] = j.v[d.n] || {})[d.pid] = { to: d.to, nom: nom(d.to) };
    else if (d.k === 'show') j.vu[d.n] = true;
    else if (d.k === 'next' && d.n === j.n) { j.n++; revele = 0; }
  }
  if (G.jeu) { const x = G.jeu, v = x.v[x.n]; if (v && G.gens.length && G.gens.every(p => v[p.pid])) x.vu[x.n] = true; }
}
const nom = pid => (G.gens.find(p => p.pid === pid) || {}).name || '?';
const mene = () => G.gens[0] && G.gens[0].pid === S.me.pid;
const envoie = o => chan && chan.publish(o).catch(netFail);
function entrer(code, name, cree) {
  store.set('mw_name', name); S.me = { code, name, pid: S.me && S.me.code === code && S.me.pid || rnd(1e9).toString(36) + rnd(1e9).toString(36), cree }; save(); connecter();
}
function connecter() {
  if (chan) chan.close(); vide(); pret = false; const me = S.me, c = chan = roomTopic('cestlafolie-qui-' + me.code + '-h3v8s2', {
    relay: me.code >= '8000' ? 1 : 0, active: () => onTabNow('qui'), seul3: true,
    onStatus: s => { net = s; dessine(); },
    onReady: () => {
      if (c !== chan) return; pret = true;
      if (me.cree && G.gens.length && !G.gens.some(p => p.pid === me.pid)) return createRoom(me.name, code => entrer(code, me.name, true));   // code déjà pris par une autre salle
      if (!G.gens.some(p => p.pid === me.pid)) envoie({ k: 'join', pid: me.pid, name: me.name });
      dessine();
    },
    onMessage: d => { recu(d); dessine(); },
  });
  if (onTabNow('qui')) history.replaceState(null, '', '#qui/' + me.code);
  dessine();
}
function quitter() { envoie({ k: 'leave', pid: S.me.pid }); const c = chan; chan = null; setTimeout(() => c && c.close(), 1500); S.me = null; save(); vide(); if (onTabNow('qui')) history.replaceState(null, '', '#qui'); dessine(); }
function lancer() {
  let vus = store.get('qui_vus', []); const ok = TOUT.map((_, i) => i).filter(i => S.pique || !TOUT[i][1]); let L = ok.filter(i => !vus.includes(i)); if (L.length < S.nb) { vus = []; L = ok; }
  const qs = melange(L).slice(0, S.nb); store.set('qui_vus', vus.concat(qs)); envoie({ k: 'start', gid: Date.now().toString(36) + rnd(1e6).toString(36), qs });
}

// ---- les écrans
const champ = () => `<input name="name" maxlength="16" placeholder="Ton prénom" aria-label="Ton prénom" enterkeyhint="go" value="${esc(store.get('mw_name', ''))}">`;
const accueil = () => {
  const code = (location.hash.match(/^#qui\/(\d{4})$/) || [])[1];
  return `<div class="nj-hero"><img src="img/menu/qui.svg" alt=""><h2>Qui de nous ?</h2><p>Une question, chacun vote en secret pour quelqu’un du groupe. Puis tout le monde voit le résultat.</p></div>
  <form class="nj-form" data-f="join" autocomplete="off">${champ()}${code ? `<input type="hidden" name="code" value="${code}"><button class="nj-go">Rejoindre la partie ${code}</button>` : `<div class="nj-duo">${codeInput('nj-code-in', '')}<button class="nj-go">Rejoindre</button></div><p class="nj-ou">ou</p><button type="button" class="nj-go nj-go2" data-a="cree">Créer une partie</button>`}</form>${code ? '<button class="nj-lien" data-a="autre">Autre code, ou nouvelle partie</button>' : ''}`;
};
const attente = () => `<div class="nj-hero"><h2>Connexion…</h2><p>Partie ${esc(S.me.code)}</p></div><button class="nj-lien" data-a="quitte">Quitter</button>`;
function salon() {
  const url = location.origin + location.pathname + '#qui/' + S.me.code, n = G.gens.length;
  return `<div class="nj-code"><div><span>Code de la partie</span><b>${esc(S.me.code)}</b><button data-a="lien" data-url="${esc(url)}">Envoyer le lien</button></div>${window.qr ? qr(url) : ''}</div>
  <h3 class="nj-h">Dans la partie <em>${n}</em></h3><div class="nj-gens">${G.gens.map(p => `<span class="${p.pid === S.me.pid ? 'moi' : ''}">${esc(p.name)}</span>`).join('')}</div>
  ${mene() ? `<h3 class="nj-h">Questions</h3><div class="nj-seg">${[10, 15, 25].map(k => `<button data-a="nb" data-v="${k}" class="${S.nb === k ? 'on' : ''}" aria-pressed="${S.nb === k}">${k}</button>`).join('')}</div>
  <h3 class="nj-h">Ambiance</h3><div class="nj-seg">${[['', 'Gentil'], ['1', 'Ça pique un peu']].map(([v, t]) => `<button data-a="pique" data-v="${v}" class="${!!v === S.pique ? 'on' : ''}" aria-pressed="${!!v === S.pique}">${t}</button>`).join('')}</div>` : `<p class="nj-note">${esc(nom(G.gens[0] && G.gens[0].pid))} va lancer la partie.</p>`}
  <button class="nj-lien" data-a="quitte">Quitter la partie</button>${mene() ? `<div class="nj-bas"><button class="nj-go" data-a="lance"${n < 3 ? ' disabled' : ''}>${n < 3 ? `Il manque ${3 - n} personne${n < 2 ? 's' : ''}` : 'Lancer la partie'}</button></div>` : ''}`;
}
const tete = j => `<p class="nj-tete"><b>Question ${j.n + 1} sur ${j.qs.length}</b></p><h2 class="qui-q"><small>Qui de nous</small>${esc(TOUT[j.qs[j.n]][0]).replace(/ ([?!])/g, '\u00a0$1')}</h2>`;
function vote(j) {
  const v = j.v[j.n] || {}, moi = v[S.me.pid] ? v[S.me.pid].to : choix[j.n], reste = G.gens.filter(p => !v[p.pid] && !(p.pid === S.me.pid && moi)), fait = G.gens.length - reste.length;
  return tete(j) + `<div class="qui-grille${G.gens.length > 12 ? ' serre' : ''}">${G.gens.map((p, i) => `<button data-a="v" data-v="${esc(p.pid)}" style="--c:${TEINTES[i % 8]}" class="${moi ? moi === p.pid ? 'on' : 'off' : ''}"${moi ? ' disabled' : ''}>${esc(p.name)}${p.pid === S.me.pid ? '<small>toi</small>' : ''}</button>`).join('')}</div>
  <p class="nj-note" role="status">${moi ? reste.length ? 'On attend ' + (reste.length > 3 ? reste.length + ' votes' : esc(reste.map(p => p.name).join(', '))) : '' : fait + ' vote' + (fait > 1 ? 's' : '') + ' sur ' + G.gens.length}</p>${moi && reste.length ? '<button class="nj-lien" data-a="montre">Voir le résultat sans attendre</button>' : ''}`;
}
const compte = v => { const c = {}; Object.values(v || {}).forEach(x => { (c[x.to] = c[x.to] || { pid: x.to, nom: nom(x.to) === '?' ? x.nom : nom(x.to), n: 0 }).n++; }); return Object.values(c).sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom)); };
function resultat(j) {
  const R = compte(j.v[j.n]), max = R.length ? R[0].n : 0, tot = R.reduce((a, r) => a + r.n, 0), G1 = R.filter(r => r.n === max), der = j.n + 1 >= j.qs.length;
  if (!revele) revele = Date.now(); const libre = mene() || Date.now() - revele > 8000; clearTimeout(T); if (!libre) T = setTimeout(dessine, 8100 - (Date.now() - revele));
  return tete(j) + `<div class="qui-res"><b>${R.length ? esc(G1.map(r => r.nom).join(' et ')) : 'Personne n’a voté'}</b>${R.length ? `<span>${G1.length > 1 ? 'À égalité, ' : ''}${max} voix sur ${tot}${G1.some(r => r.pid === S.me.pid) ? '. C’est toi\u00a0!' : ''}</span>` : ''}</div>
  <ol class="qui-barres">${R.map(r => `<li class="${r.n === max ? 'un' : ''}" style="--w:${r.n / max}"><span>${esc(r.nom)}</span><b>${r.n}</b></li>`).join('')}</ol>
  <div class="nj-bas">${libre ? `<button class="nj-go" data-a="suite" data-n="${j.n}">${der ? 'Voir le bilan' : 'Question suivante'}</button>` : `<p class="nj-note">${esc(nom(G.gens[0] && G.gens[0].pid))} lance la suite.</p>`}</div>`;
}
function bilan(j) {
  const T2 = {}; j.qs.forEach((q, n) => { const R = compte(j.v[n]); R.filter(r => r.n === R[0].n).forEach(r => { (T2[r.pid] = T2[r.pid] || { pid: r.pid, nom: r.nom, L: [] }).L.push(TOUT[q][0].replace(/\s*\?$/, '')); }); });
  const L = Object.values(T2).sort((a, b) => b.L.length - a.L.length);
  return `<div class="nj-hero"><h2>Le bilan</h2><p>Ce que le groupe pense vraiment de vous.</p></div>${L.map((p, i) => `<section class="qui-carte${p.pid === S.me.pid ? ' moi' : ''}" style="--c:${TEINTES[i % 8]}"><h3>${esc(p.nom)}<em>${p.L.length}</em></h3><ul>${p.L.map(x => `<li>${esc(x[0].toUpperCase() + x.slice(1))}</li>`).join('')}</ul></section>`).join('') || '<p class="nj-note">Aucun vote dans cette partie.</p>'}
  <button class="nj-lien" data-a="salon">Retour au salon</button><div class="nj-bas"><button class="nj-go" data-a="lance">Rejouer avec d’autres questions</button></div>`;
}
let ecran = '';
function dessine() {
  const j = G.jeu, e = !S.me ? 'accueil' : !pret ? 'attente' : !j ? 'salon' : j.n >= j.qs.length ? 'bilan' : j.vu[j.n] ? 'resultat' : 'vote';
  if (e !== 'resultat') { clearTimeout(T); revele = 0; }
  V.innerHTML = ({ accueil, attente, salon, bilan, resultat, vote })[e](j); V.dataset.v = e;
  const cle = e + (j ? j.gid + j.n : ''); if (cle !== ecran) { ecran = cle; if (onTabNow('qui')) scrollTo(0, 0); if (e === 'resultat') buzz([20, 60, 40]); }
  keepAwake('qui', !!j && e !== 'bilan');
}
V.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, j = G.jeu;
  if (a === 'cree') { const n = V.querySelector('[name=name]').value.trim(); createRoom(n, code => entrer(code, n, true)); }
  else if (a === 'autre') { history.replaceState(null, '', '#qui'); dessine(); }
  else if (a === 'quitte') { if (!j || confirm('Quitter la partie ?')) quitter(); }
  else if (a === 'lien') partager(b.dataset.url);
  else if (a === 'nb') { S.nb = +b.dataset.v; save(); dessine(); }
  else if (a === 'pique') { S.pique = !!b.dataset.v; save(); dessine(); }
  else if (a === 'lance') lancer();
  else if (a === 'salon') envoie({ k: 'lobby' });
  else if (a === 'v' && j && !choix[j.n]) { choix[j.n] = b.dataset.v; buzz(12); envoie({ k: 'v', gid: j.gid, n: j.n, pid: S.me.pid, to: b.dataset.v }); dessine(); }
  else if (a === 'montre') envoie({ k: 'show', gid: j.gid, n: j.n });
  else if (a === 'suite') { b.disabled = true; envoie({ k: 'next', gid: j.gid, n: +b.dataset.n }); }
});
V.addEventListener('submit', e => { e.preventDefault(); const f = e.target.elements, n = f.name.value.trim(), c = f.code ? f.code.value.trim() : ''; if (!n) { f.name.focus(); return toast('Indique ton prénom'); } if (!/^\d{4}$/.test(c)) { f.code.focus(); return toast('Le code a 4 chiffres'); } entrer(c, n, false); });
async function partager(url) { try { if (navigator.share) return await navigator.share({ title: 'Qui de nous ?', url }); await navigator.clipboard.writeText(url); toast('Lien copié'); } catch {} }
addEventListener('tabchange', () => { if (onTabNow('qui')) { if (S.me) history.replaceState(null, '', '#qui/' + S.me.code); dessine(); } });
{
  const h = (location.hash.match(/^#qui\/(\d{4})$/) || [])[1];
  if (S.me && (deadRoom(S.me.code, S.at) || h && h !== S.me.code)) { S.me = null; save(); }
  if (S.me) { S.me.cree = false; connecter(); } else dessine();
}
})();
