/* Matete démo : utilitaires partagés */
const ic = (n, s = 20, w = 'regular') => `<i class="${w === 'regular' ? 'ph' : 'ph-' + w} ph-${n}" style="font-size:${s}px" aria-hidden="true"></i>`;
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let R = (ref, label) => `<span class="rep" title="Cahier des charges, article ${ref} : ${label}">CDC ${ref}</span>`;
let toastT;
function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 3400);
}
function repsInit() {
  let on = true;
  try { const v = localStorage.getItem('matete-reps'); if (v !== null) on = v === '1'; } catch (e) {}
  document.documentElement.classList.toggle('reps', on);
  document.querySelectorAll('[data-reptog]').forEach(b => b.setAttribute('aria-pressed', on));
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-reptog]'); if (!b) return;
    on = !document.documentElement.classList.contains('reps');
    document.documentElement.classList.toggle('reps', on);
    document.querySelectorAll('[data-reptog]').forEach(x => x.setAttribute('aria-pressed', on));
    try { localStorage.setItem('matete-reps', on ? '1' : '0'); } catch (e) {}
  });
}
const repToggle = `<button class="reptog" data-reptog aria-pressed="true"><span class="sw"></span>Repères du cahier des charges</button>`;

/* ---------- Cahier des charges : ce qui est demandé, et comment la démo y répond ---------- */
const CDC = {
  '1.2.3': ['Situation actuelle de Matete.pf', 'Les catalogues et les disponibilités ne sont presque jamais à jour : les vendeurs ne peuvent pas les modifier facilement.', 'Le stock se met à jour tout seul avec les ventes Matete. Une vente ailleurs, une perte ou une récolte se note en une phrase, à la main ou à la voix. Un point d’une minute par semaine confirme le reste.'],
  '1.3.1': ['Objectifs du site', 'Vitrine, offre et demande visibles, carte sur toute la Polynésie, relais Te AriAri ou Lexpol, gestion de stock, tableau de bord.', 'Chacun de ces objectifs a son écran dans la démo : carte publique, demandes des cantines, marchés publics, stock, tableaux de bord.'],
  '1.3.2': ['Cible et audience', 'Boutique en ligne, vitrine acheteur, ou vitrine producteur sans vente en ligne.', 'À l’inscription, le professionnel choisit : vendre, acheter, ou être visible sans vendre. L’application s’adapte à ce profil.'],
  '1.3.3': ['Valeur ajoutée', 'L’innovation majeure : l’expression des besoins des acheteurs, et l’alerte automatique des marchés publics alimentaires.', 'Le besoin de la cantine arrive sur le téléphone des producteurs concernés, avec l’acheteur et leur propre stock pour répondre en quelques gestes. Les marchés publics arrivent au même endroit.'],
  '1.4.3': ['Back-office', 'Un back-office simple, sans aucune connaissance en code, et l’extraction facile de toutes les données.', 'Un back-office en langage clair : les tâches du jour, les inscriptions déjà vérifiées, les relances, les catégories modifiables sans code et l’export de toutes les données en tableur.'],
  '2.1.1': ['Augmentation des ventes', 'D’ici fin 2028 : les 10 cantines publient 100 % de leurs MAPA sur Matete, les groupements y font 25 % de leurs ventes, les acheteurs 25 % de leurs achats locaux.', 'Ces objectifs sont suivis en direct : dans l’accueil de chaque cantine et dans le tableau de bord du SAC.'],
  '2.1.3': ['Fidélisation des utilisateurs', 'Un chat avec les administrateurs, éventuellement aidé par une IA, et des alertes personnalisables.', 'L’agent du SAC reçoit chaque demande avec une réponse proposée, qu’il relit avant d’envoyer. Le vendeur règle lui-même ses alertes : produits, besoins d’achat, marchés publics.'],
  '2.2.2': ['Engagement des utilisateurs', 'Repérer les comptes inactifs, relancer à 6 mois, ne plus afficher de catalogues obsolètes, désactiver après un an.', 'Le SAC voit les comptes inactifs depuis 6 mois et les relance en un clic. Un produit non confirmé depuis trop longtemps est masqué automatiquement.'],
  '2.3.1': ['Performance du site', 'Une navigation fluide même avec peu de réseau, dans les archipels éloignés.', 'Des écrans légers et des images en WebP. Une saisie faite sans réseau part dès que le réseau revient. Les engagements chiffrés figurent dans le mémoire technique.'],
  '2.4.1': ['Facilité d’utilisation', 'Des utilisateurs peu habitués au numérique : navigation intuitive, parcours courts, retour visuel clair.', 'Une action principale par écran, des mots simples, une confirmation après chaque action, et la voix pour ceux qui préfèrent parler.'],
  '2.4.3': ['Personnalisation de l’expérience', 'Alertes, catalogue, boutique et paramètres modifiables sans passer par l’administrateur.', 'Le vendeur change lui-même ses produits, prix, photos, alertes et la présentation de sa boutique.'],
  '3.3.1': ['Parcours vendeur type', 'Commandes, stocks, cycle de vente, campagne, alerte Te AriAri ou Lexpol, offres aux consultations, bons de commande, tableau de bord.', 'Tout ce parcours se fait depuis le téléphone, en partant de l’écran d’arrivée qui montre ce qui demande une action.'],
  '3.3.2': ['Parcours acheteur type', 'Boutiques qui livrent sur son île, comparaison, panier, publication d’une consultation, choix du fournisseur, bon de commande.', 'C’est le parcours de la cantine sur ordinateur : acheter en boutique, publier un besoin, comparer les offres, signer le bon de commande.'],
  '3.3.4': ['Points de contact critiques', 'L’inscription avec vérification automatique, les alertes, le premier catalogue, la première commande ou offre.', 'L’inscription tient en 4 étapes avec une fiche remplie automatiquement, et une aide est proposée à chaque étape.'],
  '4.1': ['Arborescence du site', 'Cinq espaces : public, utilisateur connecté, boutiques, consultations, back-office.', 'La démo montre les cinq : la carte publique, les espaces producteur et cantine, les boutiques, les consultations et le back-office du SAC.'],
  '4.2.1': ['Inscription et vérification', 'Numéro Tahiti et code APE vérifiés par l’API de l’ISPF, fiche remplie automatiquement, validation par l’administrateur, aide en cas de difficulté.', 'Le vendeur tape son numéro Tahiti et sa fiche se remplit. La demande arrive au SAC, qui valide en un clic. Un bouton d’aide est là si ça bloque.'],
  '4.2.2': ['Visibilité sur l’offre et la demande', 'Recherche par produit, par entreprise ou par carte, filtrée par offre ou demande, catégorie, lieu et label bio.', 'La carte publique montre qui vend et qui cherche, avec ces filtres. Les prix restent réservés aux comptes connectés.'],
  '4.2.4': ['Catalogues, boutique en ligne et intentions d’achat', 'Cycles de vente paramétrables (date limite, livraison, clients, récurrence, stock), avec une option jusqu’à épuisement du stock.', 'Ouvrir une vente prend 4 étapes : les produits, la date limite et la livraison, qui peut commander, la répétition ou la vente jusqu’à épuisement. Le stock suit les commandes.'],
  '4.2.5': ['Commandes, paiement et abonnements', 'Le cycle complet de la commande, ses statuts, la facturation, et un espace de négociation privé par commande.', 'Chaque commande montre l’acheteur, la livraison, le paiement, le statut et une conversation qui lui est propre.'],
  '4.2.6': ['Intention d’achat', 'L’acheteur publie son besoin (produits, récurrence, délai, critères, dates), négocie en privé, puis un bon de commande signé électroniquement part au fournisseur retenu.', 'La cantine publie son besoin avec ses critères, échange en privé avec les producteurs, compare les offres classées selon ces critères et signe le bon de commande en ligne.'],
  '4.2.7': ['Messagerie et notation', 'Une messagerie, un chat par commande, et des notes entre partenaires qui restent privées.', 'Une conversation est attachée à chaque commande et à chaque consultation. Les notes ne sont visibles que des deux partenaires et du SAC.'],
  '4.2.8': ['Tableau de bord et rapport d’activité', 'Suivre son activité par période, produit et client, télécharger des rapports ; un tableau de bord et une extraction complète pour l’administrateur.', 'Le producteur suit ses ventes et exporte un rapport. Le SAC a son tableau de bord et exporte utilisateurs, commandes et produits avec les colonnes demandées.'],
  '4.2.9': ['Module simplifié de suivi d’exploitation', 'Enregistrer les ventes hors ligne et les pertes, avec un stock qui se met à jour automatiquement.', 'Une vente hors Matete ou une perte se note en une phrase, à la main ou à la voix, et le stock se met à jour aussitôt.'],
  '4.2.10': ['Lien Te AriAri ou Lexpol', 'Les vendeurs concernés sont notifiés automatiquement des marchés publics alimentaires, avec un lien vers le marché.', 'Les marchés qui correspondent aux produits du vendeur arrivent dans ses demandes, résumés en une ligne, avec la date limite et le lien.'],
  '4.3.1': ['Multilinguisme (option)', 'Une plateforme prête pour plusieurs langues : français, tahitien, anglais.', 'La plateforme est construite pour plusieurs langues dès le départ ; le choix de la langue se fait dans le compte.'],
  '4.3.2': ['Aide IA (option)', 'Un assistant intelligent pour guider les utilisateurs.', 'Un assistant qui comprend une phrase dite ou tapée, comme « j’ai vendu 15 kg de manioc », et qui guide pas à pas.'],
  '4.3.3': ['Campagnes promotionnelles (option)', 'Envoyer des campagnes aux acheteurs qui l’ont accepté.', 'En ouvrant une vente, le vendeur peut prévenir ses clients habituels qui ont donné leur accord.'],
  '5.4': ['Responsive design et mobile-first', 'Des interfaces conçues d’abord pour le téléphone, avec des éléments faciles à toucher.', 'L’espace vendeur est pensé pour le téléphone : grands boutons, une action principale par écran.']
};
R = (ref, label) => `<span class="rep" data-ref="${ref}" tabindex="0" role="button" aria-label="Cahier des charges, article ${ref}">CDC ${ref}</span>`;

(function () {
  const css = `
.tipbox{position:fixed;z-index:200;max-width:340px;background:#1A1D1A;color:#fff;border-radius:10px;padding:12px 14px;font:13px/1.45 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.22);pointer-events:none}
.tipbox .t{font-weight:600;margin-bottom:6px}.tipbox .k{font-size:11.5px;color:#A9AEA6;margin-top:6px}.tipbox .a{color:#E3F0C4}
[data-ref]{cursor:help}
.smenu{position:fixed;z-index:210;background:#fff;border:1px solid #E1E2DD;border-radius:9px;box-shadow:0 10px 28px rgba(20,25,20,.12);padding:4px;max-height:280px;overflow:auto;font:14px/1.4 Inter,system-ui,sans-serif;color:#1A1D1A}
.smenu button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;border:0;background:none;text-align:left;padding:8px 10px;border-radius:6px;cursor:pointer;font:inherit;color:inherit}
.smenu button:hover,.smenu button:focus-visible{background:#F4F5F1;outline:0}
.smenu button[aria-selected=true]{font-weight:600}.smenu button[aria-selected=true]::after{content:"";width:6px;height:6px;border-radius:3px;background:#94C122;flex:none}
.cal{padding:10px;width:280px}.cal .h{display:flex;align-items:center;justify-content:space-between;padding:2px 4px 8px;font-weight:600;font-size:13.5px}
.cal .h button{width:28px;height:28px;padding:0;justify-content:center;border:1px solid #E1E2DD}
.cal .g{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}.cal .g span{font-size:11px;color:#8A8E87;text-align:center;padding:4px 0}
.cal .g button{justify-content:center;padding:0;height:32px;font-size:13px;font-variant-numeric:tabular-nums}.cal .g button[aria-selected=true]{background:#94C122;color:#16200A}.cal .g button[aria-selected=true]::after{display:none}
.cal .g button.o{color:#B5B8B1}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (window.self !== window.top) document.documentElement.classList.add('inframe');

  // bulles des repères
  let tip;
  function hideTip() { tip?.remove(); tip = null; }
  function showTip(el) {
    const c = CDC[el.dataset.ref]; if (!c) return; hideTip();
    tip = document.createElement('div'); tip.className = 'tipbox'; tip.setAttribute('role', 'tooltip');
    tip.innerHTML = `<div class="t">Article ${el.dataset.ref} · ${c[0]}</div><div class="k">Ce que demande le cahier des charges</div><div>${c[1]}</div><div class="k">Ma réponse</div><div class="a">${c[2]}</div>`;
    document.body.appendChild(tip);
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8), y = r.bottom + 8;
    if (y + h > innerHeight - 8) y = r.top - h - 8;
    tip.style.left = x + 'px'; tip.style.top = Math.max(8, y) + 'px';
  }
  document.addEventListener('pointerover', e => { const el = e.target.closest('[data-ref]'); if (el) showTip(el); });
  document.addEventListener('pointerout', e => { if (e.target.closest('[data-ref]')) hideTip(); });
  document.addEventListener('focusin', e => { const el = e.target.closest('[data-ref]'); if (el) showTip(el); else hideTip(); });
  document.addEventListener('focusout', e => { if (e.target.closest('[data-ref]')) hideTip(); });
  addEventListener('scroll', hideTip, true);

  // listes déroulantes et dates, à la place de celles du navigateur
  let menu, owner;
  function closeMenu() { menu?.remove(); menu = null; owner?.focus?.(); owner = null; }
  function place(el) { const r = el.getBoundingClientRect(); menu.style.minWidth = r.width + 'px'; menu.style.left = Math.min(r.left, innerWidth - menu.offsetWidth - 8) + 'px'; const below = r.bottom + 4; menu.style.top = (below + menu.offsetHeight > innerHeight - 8 ? Math.max(8, r.top - menu.offsetHeight - 4) : below) + 'px'; }
  function fire(el) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
  function openSelect(sel) {
    closeMenu(); owner = sel; menu = document.createElement('div'); menu.className = 'smenu'; menu.setAttribute('role', 'listbox');
    menu.innerHTML = [...sel.options].map((o, i) => `<button type="button" role="option" data-i="${i}" aria-selected="${i === sel.selectedIndex}">${esc(o.text)}</button>`).join('');
    document.body.appendChild(menu); place(sel);
    (menu.querySelector('[aria-selected=true]') || menu.querySelector('button'))?.focus({ preventScroll: true });
    menu.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sel.selectedIndex = +b.dataset.i; const s = sel; closeMenu(); fire(s); });
  }
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function openDate(inp, ym) {
    closeMenu(); owner = inp; const cur = new Date((inp.dataset.date || iso(new Date())) + 'T12:00');
    const base = ym || new Date(cur.getFullYear(), cur.getMonth(), 1);
    const start = new Date(base); start.setDate(1 - ((base.getDay() + 6) % 7));
    let cells = ''; for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); cells += `<button type="button" class="${d.getMonth() !== base.getMonth() ? 'o' : ''}" data-d="${iso(d)}" aria-selected="${iso(d) === inp.dataset.date}">${d.getDate()}</button>`; }
    menu = document.createElement('div'); menu.className = 'smenu cal';
    menu.innerHTML = `<div class="h"><button type="button" data-m="-1" aria-label="Mois précédent">‹</button><span>${MOIS[base.getMonth()]} ${base.getFullYear()}</span><button type="button" data-m="1" aria-label="Mois suivant">›</button></div><div class="g">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}${cells}</div>`;
    document.body.appendChild(menu); place(inp);
    menu.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { const n = new Date(base); n.setMonth(n.getMonth() + +b.dataset.m); const i = inp; menu.remove(); menu = null; owner = null; openDate(i, n); return; }
      inp.dataset.date = b.dataset.d; inp.value = frDate(b.dataset.d); const i = inp; closeMenu(); fire(i); });
  }
  document.addEventListener('mousedown', e => {
    if (menu && !menu.contains(e.target)) { const t = e.target; menu.remove(); menu = null; const o = owner; owner = null; if (t === o) { e.preventDefault(); return; } }
    const sel = e.target.closest('select'); if (sel && !sel.disabled) { e.preventDefault(); sel.focus({ preventScroll: true }); openSelect(sel); return; }
    const d = e.target.closest('input[data-date]'); if (d) { e.preventDefault(); d.focus({ preventScroll: true }); openDate(d); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { hideTip(); if (menu) { e.preventDefault(); closeMenu(); } return; }
    if (menu && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { const bs = [...menu.querySelectorAll('button:not([data-m])')]; let i = bs.indexOf(document.activeElement); i = e.key === 'ArrowDown' ? Math.min(bs.length - 1, i + 1) : Math.max(0, i - 1); bs[i]?.focus(); e.preventDefault(); return; }
    const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.matches?.('input[data-date]')) { e.preventDefault(); openDate(t); }
    if ((e.key === 'Enter' || e.key === ' ') && t.matches?.('[data-ref]')) { e.preventDefault(); tip ? hideTip() : showTip(t); }
  });
  addEventListener('resize', () => { hideTip(); if (menu) { menu.remove(); menu = null; owner = null; } });

  // liens morts de la démo, et pages ouvertes dans la fenêtre de détail
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href');
    if (h === '#') { e.preventDefault(); return; }
    if (document.documentElement.classList.contains('inframe') && /^index\.html/.test(h)) { e.preventDefault(); parent.postMessage({ matete: 'close' }, '*'); }
  });
})();
function frDate(s) { if (!s) return ''; const d = new Date(s + 'T12:00'); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
