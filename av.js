// ===== Module : Action ou vérité =====
// Un seul téléphone au milieu. Chacun passe une fois avant que quelqu'un revienne, et une carte ne ressort qu'une fois toutes vues.
(() => {
const V = $('avView'); stableHTML(V);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const NIV = ['Tranquille', 'Drôle', 'Osé'], rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let S = Object.assign({ gens: [], niv: [0, 1], sac: [], vus: [], p: null, c: null, tour: 0 }, store.get('av_v1', {})), roule = null;
const save = () => { S.at = Date.now(); store.set('av_v1', S); };
if (S.p && Date.now() - S.at > 12 * 3600e3) S.p = S.c = null;
function suivant() {   // la personne suivante : au hasard parmi celles qui ne sont pas encore passées
  if (!S.sac.length) { S.sac = melange(S.gens); if (S.sac.length > 1 && S.sac[0] === S.p) S.sac.push(S.sac.shift()); }
  const p = S.sac.shift(); S.c = null; S.tour++; clearInterval(roule); let n = 0; const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  S.p = p; save(); dessine(); const e = V.querySelector('.av-nom b'); if (calme || S.gens.length < 3 || !e) return;
  V.dataset.roule = 1; roule = setInterval(() => { if (++n > 11) { clearInterval(roule); delete V.dataset.roule; e.textContent = p; buzz([15, 40, 25]); return; } e.textContent = S.gens[(n * 7 + rnd(S.gens.length)) % S.gens.length]; buzz(6); }, 85);
}
function carte(t) {
  const L = S.niv.flatMap(n => AV[t][n].split('\n').map((x, i) => [t + n + '.' + i, x.trim(), n])); let D = L.filter(x => !S.vus.includes(x[0])); if (!D.length) { S.vus = S.vus.filter(k => !L.some(x => x[0] === k)); D = L; }
  const k = D[rnd(D.length)], A = S.gens.filter(x => x !== S.p); S.vus.push(k[0]); S.c = { t, n: k[2], x: k[1].replaceAll('{x}', A.length ? A[rnd(A.length)] : 'quelqu’un') }; buzz(15); save(); dessine();
}
const reglages = () => { const T = (store.get('roue_v1', {}).players || []).map(p => p.name).filter(n => !S.gens.includes(n)); return `<div class="nj-hero"><img src="img/menu/av.svg" alt=""><h2>Action ou vérité</h2><p>Posez le téléphone au milieu. Il choisit une personne, elle choisit action ou vérité.</p></div>
  <h3 class="nj-h">Qui joue ? <em>${S.gens.length}</em></h3><form class="nj-ajout" autocomplete="off"><input name="n" placeholder="Ana, Bob, Cam…" aria-label="Prénoms à ajouter" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done"><button>Ajouter</button></form>
  <div class="nj-gens">${S.gens.map((n, i) => `<button data-a="ote" data-i="${i}" aria-label="Enlever ${esc(n)}">${esc(n)}<i>×</i></button>`).join('')}</div>${T.length > 1 ? `<button class="nj-lien" data-a="reprend">Reprendre les ${T.length} prénoms du Tirage</button>` : ''}
  <h3 class="nj-h">Ambiance</h3><div class="nj-seg">${NIV.map((t, i) => `<button data-a="niv" data-v="${i}" class="${S.niv.includes(i) ? 'on' : ''}" aria-pressed="${S.niv.includes(i)}">${t}</button>`).join('')}</div><p class="nj-note">On peut en choisir plusieurs. Personne n’est obligé : il y a toujours « Une autre ».</p>
  <div class="nj-bas"><button class="nj-go" data-a="joue"${S.gens.length < 2 ? ' disabled' : ''}>${S.gens.length < 2 ? 'Il faut au moins 2 prénoms' : 'Commencer'}</button></div>`; };
const UP = '<button class="nj-up" data-a="noms" hidden></button>';   // la flèche du haut ramène aux prénoms (voir app.js)
const choix = () => UP + `<div class="av-duo"><button data-a="a">Action</button><div class="av-nom" style="--n:${Math.max(6, S.p.length)}"><span>C’est à</span><b>${esc(S.p)}</b></div><button data-a="v">Vérité</button></div>`;
const face = () => UP + `<div class="av-carte av-${S.c.t}"><p><span>${S.c.t === 'a' ? 'Action' : 'Vérité'}</span><span>${esc(S.p)}</span></p><b class="${S.c.x.length > 95 ? 'long' : ''}">${esc(S.c.x).replace(/ ([?!:;])/g, '\u00a0$1')}</b><div><button data-a="joue">C’est fait, au suivant</button><button data-a="autre">Une autre</button></div></div>`;
let ecran = '';
function dessine() { const e = !S.p ? 'reglages' : S.c ? 'carte' : 'choix'; delete V.dataset.roule; V.innerHTML = ({ reglages, choix, carte: face })[e](); V.dataset.v = e; const cle = e + S.tour; if (cle !== ecran) { ecran = cle; if (onTabNow('av')) scrollTo(0, 0); } document.documentElement.dataset.av = e === 'carte' ? S.c.t : e; const m = document.querySelector('meta[name=theme-color]'); if (onTabNow('av')) m.content = getComputedStyle(document.documentElement).getPropertyValue('--fond').trim(); keepAwake('av', !!S.p); }
V.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || V.dataset.roule && b.dataset.a !== 'noms') return; const a = b.dataset.a;
  if (a === 'noms') { S.p = S.c = null; save(); dessine(); }
  else if (a === 'ote') { const n = S.gens.splice(+b.dataset.i, 1)[0]; S.sac = S.sac.filter(x => x !== n); save(); dessine(); }
  else if (a === 'reprend') { ajoute((store.get('roue_v1', {}).players || []).map(p => p.name)); dessine(); }
  else if (a === 'niv') { const n = +b.dataset.v; S.niv = S.niv.includes(n) ? S.niv.filter(x => x !== n) : S.niv.concat(n).sort(); if (!S.niv.length) { S.niv = [n]; toast('Garde au moins une ambiance'); } save(); dessine(); }
  else if (a === 'joue') { S.sac = S.sac.filter(x => S.gens.includes(x)); suivant(); } else if (a === 'a' || a === 'v') carte(a); else if (a === 'autre') carte(S.c.t);
});
function ajoute(L) { for (const x of L) { const n = x.trim().replace(/\s+/g, ' ').slice(0, 16); if (n && S.gens.length < 30 && !S.gens.some(g => g.toLowerCase() === n.toLowerCase())) S.gens.push(n); } save(); }
V.addEventListener('submit', e => { e.preventDefault(); const i = e.target.elements.n; ajoute(i.value.split(/[,;\n]/)); dessine(); const j = V.querySelector('[name=n]'); j.value = ''; j.focus({ preventScroll: true }); });
addEventListener('tabchange', dessine);
dessine();
})();
