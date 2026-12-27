/* Maquette ODEADOM : notifications de démo, recherche en langage courant, filtres. */
(function () {
  'use strict';

  /* 1. Liens non réalisés dans la démo */
  var toast = document.createElement('div');
  toast.className = 'od-toast';
  toast.setAttribute('role', 'status');
  toast.innerHTML = '<div class="fr-alert fr-alert--info fr-alert--sm"><p>Cette page n’est pas maquettée. Elle fait partie du futur site : son contenu est décrit dans le mémoire technique.</p></div>';
  document.body.appendChild(toast);
  var timer;
  function notify(msg) {
    if (msg) toast.querySelector('p').textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('is-visible'); }, 4500);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.js-na, a[href="#na"]');
    if (!a) return;
    e.preventDefault();
    notify(a.getAttribute('data-na') || 'Cette page n’est pas maquettée. Elle fait partie du futur site : son contenu est décrit dans le mémoire technique.');
  });
  window.odNotify = notify;

  /* 1 bis. Diaporama du bandeau (pause possible, arrêté si l'utilisateur limite les animations) */
  var slides = document.querySelectorAll('.od-slide');
  if (slides.length > 1) {
    var cur = 0, playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches, loop;
    var cap = document.getElementById('od-caption'), btn = document.getElementById('od-pause');
    function show(i) { slides[cur].classList.remove('is-on'); cur = i; slides[cur].classList.add('is-on'); if (cap) cap.textContent = slides[cur].getAttribute('data-caption'); }
    function start() { loop = setInterval(function () { show((cur + 1) % slides.length); }, 6500); }
    function setBtn() { btn.classList.toggle('fr-icon-pause-circle-line', playing); btn.classList.toggle('fr-icon-play-circle-line', !playing);
      btn.title = playing ? 'Mettre en pause le défilement des photos' : 'Reprendre le défilement des photos'; btn.setAttribute('aria-pressed', String(!playing)); }
    if (btn) btn.addEventListener('click', function () { playing = !playing; clearInterval(loop); if (playing) start(); setBtn(); });
    if (playing) start(); if (btn) setBtn();
  }

  /* 1 ter. Carrousels mobiles et textes courts */
  document.querySelectorAll('.od-cnav').forEach(function (nav) {
    var st = document.querySelector(nav.getAttribute('data-for')); if (!st) return;
    var cards = [].filter.call(st.children, function (c) { return c.nodeType === 1; });
    var dots = nav.querySelectorAll('.od-cnav__dots i'), btns = nav.querySelectorAll('.od-cnav__btn');
    function pas() { return cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth; }
    function idx() { return Math.round(st.scrollLeft / pas()); }
    function maj() { var i = Math.min(cards.length - 1, idx());
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      btns[0].disabled = st.scrollLeft <= 4; btns[1].disabled = st.scrollLeft + st.clientWidth >= st.scrollWidth - 4; }
    btns.forEach(function (b) { b.addEventListener('click', function () {
      var i = Math.max(0, Math.min(cards.length - 1, idx() + (+b.getAttribute('data-dir'))));
      st.scrollTo({ left: i * pas(), behavior: 'smooth' }); }); });
    st.addEventListener('scroll', function () { requestAnimationFrame(maj); }, { passive: true });
    window.addEventListener('resize', maj); maj();
  });
  /* Listes repliées sur mobile : data-od-fold="5" */
  document.querySelectorAll('[data-od-fold]').forEach(function (ul) {
    var n = +ul.getAttribute('data-od-fold'), li = [].slice.call(ul.children);
    if (li.length <= n) return;
    li.forEach(function (x, i) { if (i >= n) x.classList.add('od-folded'); });
    var b = document.createElement('button'); b.type = 'button';
    b.className = 'fr-btn fr-btn--tertiary fr-btn--sm fr-icon-add-line fr-btn--icon-left od-more od-more--fold';
    b.textContent = 'Voir les ' + (li.length - n) + ' autres ' + (ul.getAttribute('data-od-fold-label') || 'éléments');
    ul.parentNode.insertBefore(b, ul.nextSibling);
    b.addEventListener('click', function () { ul.classList.add('is-unfolded'); b.hidden = true; });
  });
  /* Copier le lien de la page */
  document.querySelectorAll('.od-copy').forEach(function (b) { b.addEventListener('click', function () {
    var u = location.href, done = function () { notify('Lien de la page copié.'); };
    try { navigator.clipboard.writeText(u).then(done, done); } catch (e) { done(); } }); });
  var mq = window.matchMedia('(max-width: 639.98px)');
  function phs() { document.querySelectorAll('[data-ph-mob]').forEach(function (el) {
    if (!el.hasAttribute('data-ph-dsk')) el.setAttribute('data-ph-dsk', el.getAttribute('placeholder'));
    el.setAttribute('placeholder', mq.matches ? el.getAttribute('data-ph-mob') : el.getAttribute('data-ph-dsk')); }); }
  phs(); if (mq.addEventListener) mq.addEventListener('change', phs);

  /* 2. Recherche en langage courant : oriente vers les pages, ne répond jamais elle-même */
  function norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ');
  }
  var STOP = ' je j me ma mes mon suis est sont un une des de du le la les l d a au aux en et ou pour sur dans avec qui que quoi quel quelle quels quelles comment ce cette ces il elle on nous vous y ai avoir faire veux voudrais cherche chercher trouver besoin savoir peut peux pouvez dois sais pas plus tres '.split(' ');
  var SYN = {
    terr: {
      guadeloupe: ['guadeloupe', 'guadeloupeen', 'guadeloupeenne', '971', 'basse terre', 'grande terre', 'marie galante'],
      martinique: ['martinique', 'martiniquais', 'martiniquaise', '972'],
      guyane: ['guyane', 'guyanais', 'guyanaise', '973', 'cacao', 'mana'],
      reunion: ['reunion', 'reunionnais', 'reunionnaise', '974', 'saint louis', 'sainte rose'],
      mayotte: ['mayotte', 'mahorais', 'mahoraise', '976'],
      spm: ['saint pierre', 'miquelon', 'spm', '975'],
      'saint-martin': ['saint martin'],
      'saint-barthelemy': ['saint barthelemy', 'saint barth']
    },
    fil: {
      banane: ['banane', 'bananes', 'bananier', 'bananiers', 'bananeraie', 'planteur'],
      canne: ['canne', 'sucre', 'sucrerie', 'rhum', 'distillerie', 'sucriere', 'sucrier'],
      diversification: ['diversification', 'fruits', 'fruit', 'legumes', 'legume', 'maraichage', 'maraicher', 'ananas', 'vanille', 'litchi', 'litchis', 'horticulture', 'vivrier', 'manioc', 'ylang', 'plantes'],
      elevage: ['elevage', 'eleveur', 'eleveuse', 'bovin', 'bovins', 'vache', 'vaches', 'boeuf', 'boeufs', 'viande', 'lait', 'porc', 'volaille', 'betail', 'animaux', 'animal', 'cheptel'],
      rsa: ['rsa', 'approvisionnement', 'importation', 'importer', 'importateur', 'intrants', 'aliment', 'aliments']
    },
    kind: {
      aide: ['aide', 'aides', 'subvention', 'subventions', 'financement', 'financer', 'dispositif', 'dispositifs', 'droit', 'eligible', 'demande', 'dossier', 'deposer', 'paiement', 'poseI'.toLowerCase()],
      texte: ['texte', 'textes', 'reglementation', 'reglementaire', 'decision', 'decisions', 'arrete', 'vigueur', 'abroge', 'reglement', 'cerfa', 'formulaire'],
      ressource: ['etude', 'etudes', 'note', 'notes', 'analyse', 'statistiques', 'statistique', 'donnees', 'chiffres', 'conjoncture', 'bulletin', 'rapport', 'observatoire', 'publication', 'lettre']
    }
  };
  function detect(qn, group) {
    var found = [];
    Object.keys(group).forEach(function (k) {
      group[k].forEach(function (w) {
        if ((' ' + qn + ' ').indexOf(' ' + w + ' ') > -1 && found.indexOf(k) < 0) found.push(k);
      });
    });
    return found;
  }
  var LABEL = {
    terr: { guadeloupe: 'Guadeloupe', martinique: 'Martinique', guyane: 'Guyane', reunion: 'La Réunion', mayotte: 'Mayotte', spm: 'Saint-Pierre-et-Miquelon', 'saint-martin': 'Saint-Martin', 'saint-barthelemy': 'Saint-Barthélemy' },
    fil: { banane: 'banane', canne: 'canne, sucre et rhum', diversification: 'diversification végétale', elevage: 'élevage', rsa: 'approvisionnement (RSA)' },
    kind: { aide: 'aides et dispositifs', texte: 'textes réglementaires', ressource: 'publications et données' }
  };
  function search(q) {
    var qn = norm(q);
    var terr = detect(qn, SYN.terr), fil = detect(qn, SYN.fil), kind = detect(qn, SYN.kind);
    var words = qn.split(/\s+/).filter(function (w) { return w.length > 2 && STOP.indexOf(w) < 0; });
    var res = (window.OD_INDEX || []).map(function (d) {
      var s = 0, why = [];
      var hay = norm(d.title + ' ' + d.desc + ' ' + (d.kw || ''));
      var t = terr.filter(function (x) { return d.terr.indexOf(x) > -1 || d.terr.indexOf('tous') > -1; });
      if (terr.length) { if (t.length) { s += 6; why.push('territoire : <strong>' + t.map(function (x) { return LABEL.terr[x] || x; }).join(', ') + '</strong>'); } else { s -= 4; } }
      var f = fil.filter(function (x) { return d.fil.indexOf(x) > -1; });
      if (fil.length) { if (f.length) { s += 7; why.push('filière : <strong>' + f.map(function (x) { return LABEL.fil[x]; }).join(', ') + '</strong>'); } else if (d.fil.indexOf('toutes') < 0) { s -= 5; } }
      if (!kind.length && d.kind === 'aide') { s += 2; }
      if (kind.length && kind.indexOf(d.kind) > -1) { s += 4; why.push('type : <strong>' + LABEL.kind[d.kind] + '</strong>'); }
      var hits = words.filter(function (w) { return hay.indexOf(w) > -1; });
      s += hits.length * 1.5;
      if (hits.length && !why.length) why.push('mots trouvés : <strong>' + hits.slice(0, 4).join(', ') + '</strong>');
      return { d: d, s: s + (d.boost || 0), why: why };
    }).filter(function (r) { return r.s > 2; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 7);
    return { res: res, terr: terr, fil: fil, kind: kind };
  }
  var BADGE = { aide: ['Aide ou dispositif', 'fr-badge--green-emeraude'], texte: ['Texte réglementaire', 'fr-badge--purple-glycine'], ressource: ['Publication', 'fr-badge--blue-ecume'], page: ['Page', 'fr-badge--beige-gris-galet'], demarche: ['Démarche', 'fr-badge--orange-terre-battue'] };
  var out = document.getElementById('od-results');
  if (out) {
    var params = new URLSearchParams(location.search);
    var q = params.get('q') || 'Je suis éleveur de bovins à La Réunion, quelles aides existent ?';
    var field = document.getElementById('od-ask-input');
    if (field) field.value = q;
    var r = search(q);
    var understood = [];
    if (r.terr.length) understood.push(r.terr.map(function (x) { return LABEL.terr[x]; }).join(', '));
    if (r.fil.length) understood.push('filière ' + r.fil.map(function (x) { return LABEL.fil[x]; }).join(', '));
    if (r.kind.length) understood.push(r.kind.map(function (x) { return LABEL.kind[x]; }).join(', '));
    document.getElementById('od-understood').innerHTML = understood.length
      ? 'Nous avons compris : <strong>' + understood.join(' · ') + '</strong>.'
      : 'Nous n’avons pas reconnu de territoire ni de filière : voici les pages les plus proches de vos mots.';
    document.getElementById('od-count').textContent = r.res.length + (r.res.length > 1 ? ' pages proposées' : ' page proposée');
    out.innerHTML = r.res.length ? r.res.map(function (x) {
      var b = BADGE[x.d.kind] || BADGE.page;
      var cls = x.d.url ? '' : ' class="js-na"';
      return '<div class="od-result"><p class="fr-badge fr-badge--sm ' + b[1] + '">' + b[0] + '</p>' +
        '<h3><a href="' + (x.d.url || '#') + '"' + cls + '>' + x.d.title.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»') + '</a></h3>' +
        '<p class="fr-mb-0">' + x.d.desc + '</p>' +
        (x.why.length ? '<p class="od-result__why"><span class="dsk">Pourquoi cette page</span><span class="mob">Pourquoi</span> : ' + x.why.join(' · ') + '</p>' : '') + '</div>';
    }).join('') : '<div class="fr-callout"><p class="fr-callout__text">Aucune page ne correspond. Essayez de préciser un territoire ou une filière, ou consultez le catalogue des aides.</p></div>';
  }

  /* 3. Filtres (catalogue des aides, centre de ressources) */
  var list = document.querySelector('[data-od-list]');
  if (list) {
    var items = Array.prototype.slice.call(list.querySelectorAll('[data-od-item]'));
    var form = document.querySelector('[data-od-filters]');
    function apply() {
      var sel = {};
      form.querySelectorAll('select[data-f]').forEach(function (s) { if (s.value) sel[s.getAttribute('data-f')] = [s.value]; });
      form.querySelectorAll('fieldset[data-f]').forEach(function (fs) {
        var v = Array.prototype.slice.call(fs.querySelectorAll('input:checked')).map(function (i) { return i.value; });
        if (v.length) sel[fs.getAttribute('data-f')] = v;
      });
      var txt = form.querySelector('input[data-f-text]');
      var t = txt ? norm(txt.value).trim() : '';
      var n = 0;
      items.forEach(function (it) {
        var ok = Object.keys(sel).every(function (k) {
          var vals = (it.getAttribute('data-' + k) || '').split(' ');
          return sel[k].some(function (v) { return vals.indexOf(v) > -1 || vals.indexOf('tous') > -1; });
        });
        if (ok && t) ok = norm(it.textContent).indexOf(t) > -1;
        it.hidden = !ok; if (ok) n++;
      });
      var c = document.getElementById('od-list-count');
      if (c) c.textContent = n + (n > 1 ? ' résultats' : ' résultat');
      if (typeof fold === 'function') fold();
    }
    /* Mobile : filtres repliés derrière un bouton, liste repliée après 6 éléments */
    var tog = document.createElement('button');
    tog.type = 'button'; tog.className = 'fr-btn fr-btn--secondary fr-btn--sm fr-icon-filter-line fr-btn--icon-left od-ftoggle';
    tog.setAttribute('aria-expanded', 'false');
    form.parentNode.insertBefore(tog, form);
    function lbl() { var k = form.querySelectorAll('input:checked').length + Array.prototype.filter.call(form.querySelectorAll('select[data-f]'), function (s) { return s.value; }).length
        + (form.querySelector('input[data-f-text]') && form.querySelector('input[data-f-text]').value ? 1 : 0);
      tog.innerHTML = 'Filtrer' + (k ? ' <span class="od-ftoggle__n">' + k + '</span>' : ''); }
    tog.addEventListener('click', function () { var o = form.classList.toggle('is-open'); tog.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    var close = document.createElement('button'); close.type = 'button'; close.className = 'fr-btn fr-btn--sm od-fclose';
    form.appendChild(close);
    close.addEventListener('click', function () { form.classList.remove('is-open'); tog.setAttribute('aria-expanded', 'false'); list.scrollIntoView({ block: 'start' }); });
    var more = document.createElement('button'); more.type = 'button'; more.className = 'fr-btn fr-btn--tertiary fr-btn--sm fr-icon-add-line fr-btn--icon-left od-more';
    list.parentNode.insertBefore(more, list.nextSibling);
    more.addEventListener('click', function () { list.classList.add('is-unfolded'); more.hidden = true; });
    var KIND = list.getAttribute('data-od-kind') || 'aides';
    function fold() { var vis = items.filter(function (it) { return !it.hidden; });
      items.forEach(function (it) { it.classList.remove('od-folded'); });
      vis.forEach(function (it, i) { if (i >= 6) it.classList.add('od-folded'); });
      var rest = vis.length - 6;
      more.hidden = rest <= 0 || list.classList.contains('is-unfolded');
      more.textContent = 'Voir les ' + rest + ' autres ' + KIND;
      close.textContent = 'Voir les ' + vis.length + ' résultats'; lbl(); }
    form.addEventListener('change', fold); form.addEventListener('input', fold);
    form.addEventListener('reset', function () { setTimeout(fold, 0); });
    form.addEventListener('change', apply);
    form.addEventListener('input', apply);
    form.addEventListener('reset', function () { setTimeout(apply, 0); });
    apply(); fold();
  }
})();

/* ===== Repères du cahier des charges (ordinateur uniquement) ===== */
(function () {
  var P1 = 'Cahier des charges (CCTP), article 3, phase 1 : analyse du besoin', P2 = 'Cahier des charges (CCTP), article 3, phase 2 : conception du site';
  var R = {
    'accueil': [
      ['.fr-header__service', P2, 'Le site doit être conforme à la charte graphique des sites de l’État.'],
      ['.od-ask', P1, 'Améliorer l’accès à l’information réglementaire et simplifier le parcours des usagers.'],
      ['.od-prof', P1, 'Permettre aux professionnels des filières d’identifier rapidement les informations qui les concernent.'],
      ['.od-map-scroll', P1, 'Intégrer une présentation des territoires et des filières, avec leur situation agricole.'],
      ['#car-pub', P1, 'Promouvoir les travaux de l’Office (études, notes d’analyse, rapports) et faciliter leur consultation et leur téléchargement.'],
      ['#car-news', P1, 'Présenter clairement l’ODEADOM, ses missions, son organisation et son actualité.'],
      ['.od-box--blue', P2, 'Pouvoir créer différents types de formulaires, dont l’inscription à une lettre d’information.'],
      ['.od-follow .fr-follow__social', P2, 'Relayer les comptes institutionnels de l’ODEADOM sur les réseaux sociaux, dans le respect de la protection des données personnelles.']
    ],
    'recherche': [
      ['.od-ask', P1, 'Simplifier le parcours des usagers : chacun décrit sa situation avec ses mots et trouve les pages qui le concernent.'],
      ['#od-results', P1, 'Faciliter l’accès aux textes réglementaires en vigueur et valoriser les dispositifs d’aide.']
    ],
    'aides': [
      ['.od-filters', P1, 'Permettre aux professionnels d’identifier rapidement les aides qui les concernent (territoire, filière, programme).'],
      ['[data-od-list]', P1, 'Mieux valoriser les dispositifs d’aide gérés par l’Office.']
    ],
    'aide-producteurs-bananes': [
      ['.od-brief', P1, 'Identifier rapidement l’essentiel : pour qui, où, comment.'],
      ['.od-texts', P1, 'Faciliter l’accès aux textes réglementaires en vigueur : chaque texte affiche son statut.'],
      ['.fr-btns-group--icon-left', P1, 'Faciliter le téléchargement des documents (formulaires cerfa).'],
      ['.od-share', P2, 'Relayer les contenus sur les réseaux sociaux de l’Office, sans traceur déposé à l’ouverture de la page.']
    ],
    'territoire-la-reunion': [
      ['.fr-text--lead', P1, 'Intégrer une présentation de chaque territoire et de sa situation agricole.'],
      ['.od-limit', P1, 'Valoriser les dispositifs d’aide applicables au territoire.'],
      ['.od-studies', P1, 'Promouvoir les études et notes de l’Office consacrées au territoire.']
    ],
    'filiere-banane': [
      ['.fr-tabs', P1, 'Intégrer une présentation des filières : aides, textes et concertation au même endroit.'],
      ['#car-ban-res', P1, 'Promouvoir les travaux de l’Observatoire sur la filière (conjoncture, données).']
    ],
    'ressources': [
      ['.od-filters', P1, 'Faciliter la consultation des travaux : recherche par type, territoire, filière et année.'],
      ['[data-od-list]', P1, 'Promouvoir tous les travaux de l’Office et faciliter le téléchargement des documents.']
    ],
    'back-office': [
      ['.bo .note', P2, 'Gestion des droits des utilisateurs à plusieurs niveaux : le contributeur propose, l’administrateur publie.'],
      ['.bo__box', P2, 'Création, modification et suppression de contenus, sans compétence technique particulière.'],
      ['.bo-live', P2, 'Administration en autonomie : chaque modification est vue telle qu’elle apparaîtra, avant publication.'],
      ['.bo__main > div:last-child > .bo__box:nth-child(2)', P2, 'Publication et dépublication des contenus.'],
      ['.bo__main > div:last-child > .bo__box:nth-child(3)', P2, 'Gestion des documents.']
    ]
  };
  var page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
  var list = R[page]; if (!list) return;
  /* Uniquement sur ordinateur : sur mobile, le DOM n'est pas touché */
  var dq = window.matchMedia('(min-width: 62em)');
  if (!dq.matches) { var later = function (e) { if (e.matches) { dq.removeEventListener ? dq.removeEventListener('change', later) : 0; init(); } };
    if (dq.addEventListener) dq.addEventListener('change', later); return; }
  init();
  function init() {
  var KEY = 'od-cctp', on = true;
  try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  var n = 0;
  list.forEach(function (r) {
    var el = document.querySelector(r[0]); if (!el) return;
    n++;
    el.classList.add('od-cctp-host');
    var id = 'od-cctp-tip-' + n;
    var w = document.createElement('span'); w.className = 'od-cctp' + (r[3] === 'br' ? ' od-cctp--right' : '');
    w.innerHTML = '<button type="button" class="od-cctp__badge" aria-describedby="' + id + '"><span class="od-cctp__ico" aria-hidden="true"></span>CCTP §3</button>' +
      '<span class="od-cctp__tip" role="tooltip" id="' + id + '"><span class="od-cctp__ref">' + r[1] + '</span>' + r[2] + '</span>';
    el.insertBefore(w, el.firstChild);
    w.querySelector('button').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); w.classList.toggle('is-open'); });
  });
  if (!n) return;
  document.addEventListener('click', function () { document.querySelectorAll('.od-cctp.is-open').forEach(function (x) { x.classList.remove('is-open'); }); });
  var t = document.createElement('div'); t.className = 'od-cctp-toggle';
  t.innerHTML = '<button type="button" role="switch" aria-checked="' + on + '" class="od-cctp-toggle__btn"><span class="od-cctp-toggle__sw" aria-hidden="true"></span>Repères du cahier des charges</button>';
  document.body.appendChild(t);
  function set(v) { on = v; document.documentElement.classList.toggle('od-cctp-on', v); t.querySelector('button').setAttribute('aria-checked', v); try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  t.querySelector('button').addEventListener('click', function () { set(!on); });
  set(on);
  }
})();

/* Back-office : aperçu en direct de la fiche */
(function () {
  var bo = document.querySelector('.bo'); if (!bo) return;
  var t = document.getElementById('bo-title'), s = document.getElementById('bo-sum');
  var terr = bo.querySelectorAll('.bo-terr button'), sts = bo.querySelectorAll('select.bo-st');
  var lvT = document.getElementById('lv-title'), lvS = document.getElementById('lv-sum'), lvB = document.getElementById('lv-badges'), lvX = document.getElementById('lv-texts');
  if (!t || !lvT) return;
  function flash(el) { el.classList.remove('bo-flash'); void el.offsetWidth; el.classList.add('bo-flash'); }
  function esc(x) { var d = document.createElement('div'); d.textContent = x; return d.innerHTML; }
  function badges() {
    var h = '';
    terr.forEach(function (b) { if (b.getAttribute('aria-pressed') === 'true') h += '<li><p class="fr-badge fr-badge--sm fr-badge--blue-ecume">' + esc(b.textContent) + '</p></li>'; });
    h += '<li><p class="fr-badge fr-badge--sm fr-badge--green-emeraude">Banane</p></li><li><p class="fr-badge fr-badge--sm">POSEI France</p></li>';
    lvB.innerHTML = h;
  }
  function texts() {
    var h = '';
    sts.forEach(function (sel) {
      var name = sel.closest('tr').cells[0].textContent, v = sel.value;
      var cls = v === 'En vigueur' ? 'fr-badge--success' : (v === 'Remplacé' ? 'fr-badge--warning' : '');
      h += '<li class="' + (v === 'En vigueur' ? '' : 'is-old') + '"><span>' + esc(name) + '</span><p class="fr-badge fr-badge--sm fr-badge--no-icon ' + cls + '">' + esc(v) + '</p></li>';
    });
    lvX.innerHTML = h;
  }
  function all() { lvT.textContent = t.value || 'Titre de la fiche'; lvS.textContent = s.value; badges(); texts(); }
  t.addEventListener('input', function () { lvT.textContent = t.value || 'Titre de la fiche'; flash(lvT); });
  s.addEventListener('input', function () { lvS.textContent = s.value; flash(lvS); });
  terr.forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); badges(); flash(lvB); }); });
  sts.forEach(function (sel) { sel.addEventListener('change', function () { texts(); flash(lvX); }); });
  all();
})();
