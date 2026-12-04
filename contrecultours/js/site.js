/* pind.fr : maquette de démonstration. Aucune dépendance, environ 30 Ko non compressé. */
(function(){
  var doc=document, html=doc.documentElement, EN=html.lang==='en';
  var MSG_NA=EN?'Draft of the home page. This page will be designed with your teams while the site is being built.':'Ébauche de la page d’accueil. Cette page sera conçue avec vos équipes pendant la réalisation du site.';
  var DEMANDE_ANNOT=new URLSearchParams(location.search).get('annotations'), HASH0=location.hash;
  var REDUIT=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s,c){return (c||doc).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||doc).querySelectorAll(s))}
  function memo(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
  function memoLong(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

  /* Notification polie (pages non réalisées, copies, exports) */
  var toast=doc.createElement('div'), tmr;
  toast.className='toast'; toast.setAttribute('role','status'); toast.setAttribute('aria-live','polite');
  doc.body.appendChild(toast);
  function notifier(m){
    toast.textContent=''; clearTimeout(tmr);
    var h=$('.entete'); toast.style.top=((h?Math.max(0,h.getBoundingClientRect().bottom):0)+12)+'px';
    setTimeout(function(){toast.textContent=m||MSG_NA;toast.classList.add('visible')},30);
    tmr=setTimeout(function(){toast.classList.remove('visible')},4000);
  }
  window.notifier=notifier;
  doc.addEventListener('click',function(e){
    var a=e.target.closest('a[href="#na"],[data-na]');
    if(!a) return;
    e.preventDefault(); notifier(a.getAttribute('data-na')||MSG_NA);
  });

  /* Menus déroulants et commutateur d'espace */
  var btns=$$('.menu-btn,.esp-btn');
  function fermer(sauf){btns.forEach(function(b){if(b!==sauf)b.setAttribute('aria-expanded','false')})}
  btns.forEach(function(b){
    b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';fermer(b);b.setAttribute('aria-expanded',String(!o))});
  });
  doc.addEventListener('keydown',function(e){
    if(e.key!=='Escape') return;
    var ouvert=btns.filter(function(b){return b.getAttribute('aria-expanded')==='true'})[0];
    if(ouvert){fermer();ouvert.focus()}
    var nav=$('.nav.ouvert'); if(nav){basculerNav(false);$('.btn-burger').focus()}
  });
  doc.addEventListener('click',function(e){if(!e.target.closest('.menu,.esp-switch'))fermer()});
  $$('.menu>li,.esp-switch').forEach(function(li){li.addEventListener('focusout',function(e){if(!li.contains(e.relatedTarget)){var b=$('.menu-btn,.esp-btn',li);if(b)b.setAttribute('aria-expanded','false')}})});
  var burger=$('.btn-burger'), nav=$('.nav');
  /* Panneau du menu sous 1180 px : posé sous l'en-tête collant (absolute, top:100%), hauteur calculée à l'ouverture */
  function hauteurNav(){if(!nav||!nav.classList.contains('ouvert'))return;var r=$('.entete').getBoundingClientRect();nav.style.height=Math.max(160,innerHeight-r.bottom-5)+'px'}
  function basculerNav(o){burger.setAttribute('aria-expanded',String(o));nav.classList.toggle('ouvert',o);doc.body.style.overflow=o?'hidden':'';if(o)hauteurNav();else nav.style.height=''}
  if(burger) burger.addEventListener('click',function(){basculerNav(burger.getAttribute('aria-expanded')!=='true')});
  addEventListener('resize',function(){if(!nav)return;if(innerWidth>=1180&&nav.classList.contains('ouvert'))basculerNav(false);else hauteurNav()});
  if(nav) nav.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')!=='#na'&&nav.classList.contains('ouvert'))basculerNav(false)});

  /* Listes déroulantes sur mesure : combobox à sélection seule (WAI-ARIA APG, « select-only combobox »).
     La liste native reste dans le formulaire (valeur envoyée, filtres), masquée ; le composant la pilote. */
  function Liste(root){
    var sel=$('select',root), cb=$('.liste-cb',root), lb=$('.liste-lb',root), val=$('.liste-val',root), lbl=doc.getElementById(sel.id+'-lbl'), actif=-1, frappe='', tFrappe;
    function sync(){var o=sel.options[sel.selectedIndex];val.textContent=o?o.text:''}
    function rendre(){
      lb.innerHTML='';
      Array.prototype.forEach.call(sel.options,function(o,i){
        var li=doc.createElement('li');li.id=sel.id+'-o'+i;li.className='liste-opt';li.setAttribute('role','option');li.textContent=o.text;li.setAttribute('aria-selected',String(i===sel.selectedIndex));
        li.addEventListener('mousedown',function(e){e.preventDefault()});
        li.addEventListener('click',function(){choisir(i);fermer(true)});
        li.addEventListener('mousemove',function(){if(actif!==i)marquer(i)});
        lb.appendChild(li);
      });
    }
    function marquer(i){
      actif=i; var lis=lb.children;
      for(var k=0;k<lis.length;k++) lis[k].classList.toggle('actif',k===i);
      if(lis[i]){cb.setAttribute('aria-activedescendant',lis[i].id);var t=lis[i].offsetTop,b=t+lis[i].offsetHeight;if(t<lb.scrollTop)lb.scrollTop=t;else if(b>lb.scrollTop+lb.clientHeight)lb.scrollTop=b-lb.clientHeight}
    }
    function ouvrir(i){fermerToutes(root);rendre();lb.hidden=false;cb.setAttribute('aria-expanded','true');root.classList.add('ouverte');marquer(i==null?Math.max(0,sel.selectedIndex):i);if(lb.scrollIntoView)lb.scrollIntoView({block:'nearest'})}
    function fermer(focus){if(lb.hidden)return;lb.hidden=true;cb.setAttribute('aria-expanded','false');cb.removeAttribute('aria-activedescendant');root.classList.remove('ouverte');if(focus)cb.focus()}
    function choisir(i){if(i<0)return;if(i!==sel.selectedIndex){sel.selectedIndex=i;sync();sel.dispatchEvent(new Event('change',{bubbles:true}))}else sync()}
    function chercher(c){
      clearTimeout(tFrappe);frappe+=c.toLowerCase();tFrappe=setTimeout(function(){frappe=''},600);
      var n=sel.options.length, dep=(lb.hidden?sel.selectedIndex:actif)+(frappe.length===1?1:0);
      for(var k=0;k<n;k++){var j=(dep+k)%n;if(sel.options[j].text.toLowerCase().indexOf(frappe)===0)return j}
      return -1;
    }
    cb.addEventListener('click',function(){if(cb.getAttribute('aria-disabled')==='true')return;lb.hidden?ouvrir():fermer(true)});
    cb.addEventListener('keydown',function(e){
      var k=e.key, n=sel.options.length;
      if(cb.getAttribute('aria-disabled')==='true')return;
      if(lb.hidden){
        if(k==='ArrowDown'||k==='ArrowUp'||k==='Enter'||k===' '){e.preventDefault();ouvrir()}
        else if(k==='Home'){e.preventDefault();ouvrir(0)}else if(k==='End'){e.preventDefault();ouvrir(n-1)}
        else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){var j=chercher(k);if(j>-1){e.preventDefault();ouvrir(j)}}
        return;
      }
      if(k==='ArrowDown'){e.preventDefault();if(e.altKey){choisir(actif);fermer(true)}else marquer(Math.min(n-1,actif+1))}
      else if(k==='ArrowUp'){e.preventDefault();if(e.altKey){choisir(actif);fermer(true)}else marquer(Math.max(0,actif-1))}
      else if(k==='Home'){e.preventDefault();marquer(0)}else if(k==='End'){e.preventDefault();marquer(n-1)}
      else if(k==='PageDown'){e.preventDefault();marquer(Math.min(n-1,actif+10))}else if(k==='PageUp'){e.preventDefault();marquer(Math.max(0,actif-10))}
      else if(k==='Enter'||k===' '){e.preventDefault();choisir(actif);fermer(true)}
      else if(k==='Escape'){e.preventDefault();e.stopPropagation();fermer(true)}
      else if(k==='Tab'){choisir(actif);fermer(false)}
      else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){var j2=chercher(k);if(j2>-1){e.preventDefault();marquer(j2)}}
    });
    cb.addEventListener('blur',function(){setTimeout(function(){if(doc.activeElement!==cb)fermer(false)},0)});
    if(lbl) lbl.addEventListener('click',function(e){e.preventDefault();cb.focus()});
    sel.addEventListener('change',sync);
    root._sync=sync; root._fermer=fermer; sync();
  }
  var listesPerso=$$('.liste[data-liste]');
  function fermerToutes(sauf){listesPerso.forEach(function(r){if(r!==sauf&&r._fermer)r._fermer(false)})}
  listesPerso.forEach(Liste);
  doc.addEventListener('click',function(e){if(!e.target.closest('.liste'))fermerToutes()});
  window.majListes=function(){listesPerso.forEach(function(r){if(r._sync)r._sync()})};
  function focusChamp(el){if(el&&el.classList&&el.classList.contains('liste-natif'))el=doc.getElementById(el.id+'-cb');if(el)el.focus()}

  /* Onglets « À la une » */
  $$('[data-filtre-une]').forEach(function(b,i,all){
    b.addEventListener('click',function(){
      all.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
      var t=b.getAttribute('data-filtre-une'), n=0;
      $$('.une>li').forEach(function(li){var ok=t==='tout'||li.getAttribute('data-type')===t;li.hidden=!ok;if(ok)n++});
      var out=$('#une-statut'); if(out) out.textContent=n+(EN?' items shown':' contenus affichés');
    });
  });

  /* Panneau de filtres sur mobile */
  $$('.filtres-btn').forEach(function(b){
    b.addEventListener('click',function(){var p=doc.getElementById(b.getAttribute('aria-controls'));var o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(o));p.classList.toggle('ouvert',o)});
  });

  /* Moteur de filtrage à facettes (recherche, publications, agenda)
     Les compteurs sont calculés sur le jeu de données de la page :
     pour chaque facette, on applique la requête et les autres facettes (facettes disjonctives). */
  var zone=$('[data-filtrable]');
  if(zone){
    var form=$('#filtres'), items=$$('[data-item]',zone), compteur=$('#compteur-nb'), puces=$('#puces');
    var champQ=$('#q'), selTri=$('#tri'), plus=$('#voir-plus'), PAS=+zone.getAttribute('data-pas')||0, affiches=PAS;
    var params=new URLSearchParams(location.search);
    var defaut=zone.getAttribute('data-q-defaut');
    var q=params.has('q')?params.get('q'):(defaut||'');
    if(champQ) champQ.value=q;
    var STOP=['de','la','le','les','des','du','et','en','a','au','aux','d','l','un','une','sur','pour','par','the','of','and'];
    function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,' ')}
    function termes(s){return norm(s).split(/[^a-z0-9]+/).filter(function(t){return t.length>1&&STOP.indexOf(t)<0}).map(function(t){return t.length>3?t.replace(/s$/,''):t})}
    // Données de chaque notice
    items.forEach(function(it){
      it._t=$('[data-surligne="titre"]',it)||$('h3',it); it._p=$('[data-surligne="texte"]',it);
      if(it._t) it._t._orig=it._t.textContent; if(it._p) it._p._orig=it._p.textContent;
      it._nt=norm(it._t?it._t.textContent:''); it._np=norm((it._p?it._p.textContent:'')+' '+(it.getAttribute('data-mots')||'')+' '+it.textContent);
      it._ordre=items.indexOf(it);
    });
    var groupes=$$('fieldset[data-groupe]',form).map(function(fs){return fs.getAttribute('data-groupe')});
    // Valeurs actives : depuis l'URL au chargement
    params.forEach(function(v,k){
      if(groupes.indexOf(k)<0||!v) return;
      $$('[name="'+k+'"]',form).forEach(function(el){if(el.tagName==='SELECT')el.value=v;else if(el.value===v)el.checked=true});
    });
    if(selTri&&params.get('tri')) selTri.value=params.get('tri');
    function actifs(){
      var a={};
      groupes.forEach(function(g){
        var vals=[];
        $$('[name="'+g+'"]',form).forEach(function(el){
          if(el.tagName==='SELECT'){if(el.value)vals.push({v:el.value,l:el.options[el.selectedIndex].getAttribute('data-l')||el.options[el.selectedIndex].text,el:el})}
          else if(el.checked) vals.push({v:el.value,l:el.getAttribute('data-l'),el:el});
        });
        if(vals.length) a[g]=vals;
      });
      return a;
    }
    function score(it,tt){
      if(!tt.length) return 1;
      var s=0;
      for(var i=0;i<tt.length;i++){
        var t=tt[i], inT=it._nt.indexOf(t)>-1, inP=it._np.indexOf(t)>-1;
        if(!inT&&!inP) return 0;
        s+=inT?3:1;
      }
      if(tt.length>1&&it._nt.indexOf(tt.join(' '))>-1) s+=4;
      return s;
    }
    function passe(it,a,sauf){
      return Object.keys(a).every(function(g){
        if(g===sauf) return true;
        var val=(it.getAttribute('data-'+g)||'').split(' ');
        return a[g].some(function(x){return val.indexOf(x.v)>-1});
      });
    }
    function surligner(el,tt){
      if(!el) return;
      var txt=el._orig; el.textContent='';
      if(!tt.length){el.textContent=txt;return}
      var n=norm(txt), plages=[];
      tt.forEach(function(t){var i=0;while((i=n.indexOf(t,i))>-1){var f=i+t.length;while(f<n.length&&/[a-z0-9]/.test(n[f]))f++;plages.push([i,f]);i=f}});
      plages.sort(function(x,y){return x[0]-y[0]});
      var pos=0;
      plages.forEach(function(p){
        if(p[0]<pos) return;
        el.appendChild(doc.createTextNode(txt.slice(pos,p[0])));
        var m=doc.createElement('mark'); m.textContent=txt.slice(p[0],p[1]); el.appendChild(m); pos=p[1];
      });
      el.appendChild(doc.createTextNode(txt.slice(pos)));
    }
    function puce(texte,label,action){
      var li=doc.createElement('li'), b=doc.createElement('button');
      b.type='button'; b.innerHTML='<span></span><svg class="ico" aria-hidden="true" viewBox="0 0 48 48"><path d="M12 12l24 24M36 12L12 36"/></svg>';
      b.firstChild.textContent=texte; b.setAttribute('aria-label',label);
      b.addEventListener('click',action); li.appendChild(b); puces.appendChild(li); return b;
    }
    function majUrl(a){
      var p=new URLSearchParams();
      if(champQ) p.set('q',q);
      Object.keys(a).forEach(function(g){a[g].forEach(function(x){p.append(g,x.v)})});
      if(selTri&&selTri.value&&selTri.selectedIndex>0) p.set('tri',selTri.value);
      try{history.replaceState(null,'',location.pathname+'?'+p.toString()+location.hash)}catch(e){}
    }
    function appliquer(annoncer){
      var a=actifs(), tt=termes(q), res=[];
      items.forEach(function(it){it._s=score(it,tt)});
      // Compteurs de facettes
      groupes.forEach(function(g){
        $$('[name="'+g+'"]',form).forEach(function(el){
          var opts=el.tagName==='SELECT'?Array.prototype.slice.call(el.options).filter(function(o){return o.value}):[el];
          opts.forEach(function(o){
            var n=items.filter(function(it){return it._s>0&&passe(it,a,g)&&(it.getAttribute('data-'+g)||'').split(' ').indexOf(o.value)>-1}).length;
            if(el.tagName==='SELECT'){o.textContent=(o.getAttribute('data-l'))+' ('+n+')'}
            else{var lab=o.closest('label'), nb=$('.nb',lab); if(nb){nb.textContent=n;nb.setAttribute('aria-label',n+(EN?' results':' résultats'))} lab.classList.toggle('zero',n===0&&!o.checked)}
          });
        });
      });
      items.forEach(function(it){var ok=it._s>0&&passe(it,a);it._ok=ok;if(ok)res.push(it)});
      // Tri
      var tri=selTri?selTri.value:'';
      res.sort(function(x,y){
        if(tri==='date-desc') return (+y.getAttribute('data-date'))-(+x.getAttribute('data-date'))||x._ordre-y._ordre;
        if(tri==='date-asc') return (+x.getAttribute('data-date'))-(+y.getAttribute('data-date'))||x._ordre-y._ordre;
        if(tri==='titre') return x._t._orig.localeCompare(y._t._orig,'fr');
        if(tri==='auteur') return (x.getAttribute('data-auteur')||'').localeCompare(y.getAttribute('data-auteur')||'','fr');
        return (y._s-x._s)||x._ordre-y._ordre;
      });
      if(!zone.hasAttribute('data-sans-tri')) res.concat(items.filter(function(it){return !it._ok})).forEach(function(it){it.parentNode.appendChild(it)});
      res.forEach(function(it,i){it.hidden=PAS?i>=affiches:false});
      items.forEach(function(it){if(!it._ok)it.hidden=true; surligner(it._t,tt); surligner(it._p,tt)});
      $$('[data-groupe-mois]',zone).forEach(function(g){g.hidden=!$$('[data-item]:not([hidden])',g).length});
      if(compteur) compteur.textContent=res.length;
      $$('.rs-feuille-voir').forEach(function(v){v.textContent=res.length?(res.length>1?v.getAttribute('data-pl').replace('#',res.length):v.getAttribute('data-sg')):v.getAttribute('data-zero')});
      var lbl=$('#compteur-lbl'); if(lbl) lbl.textContent=lbl.getAttribute(res.length>1?'data-pl':'data-sg');
      var terme=$('#terme'), titreR=$('#titre-rech-txt');
      if(terme){terme.textContent=q?'« '+q+' »':'';terme.hidden=!q; if(titreR) titreR.textContent=q?(EN?'Results for':'Résultats pour'):(EN?'All content':'Tous les contenus')}
      if(plus){var reste=res.length-affiches; plus.hidden=!PAS||reste<=0; if(reste>0)$('span',plus).textContent=(EN?'Show ':'Afficher ')+Math.min(PAS,reste)+(EN?' more':' résultats de plus')}
      // Filtres actifs sous forme d'étiquettes retirables
      if(puces){
        puces.innerHTML='';
        if(champQ&&q) puce('« '+q+' »',(EN?'Remove search: ':'Retirer la recherche : ')+q,function(){q='';champQ.value='';appliquer(true);champQ.focus()});
        Object.keys(a).forEach(function(g){a[g].forEach(function(x){
          puce(x.l,(EN?'Remove filter: ':'Retirer le filtre : ')+x.l,function(){if(x.el.tagName==='SELECT')x.el.value='';else x.el.checked=false;appliquer(true);var p=$('li button',puces);if(p)p.focus();else focusChamp(x.el)});
        })});
        var n=puces.children.length;
        if(n>1){var li=doc.createElement('li'),b=doc.createElement('button');b.type='button';b.className='tout-effacer';b.textContent=EN?'Clear all':'Tout effacer';b.addEventListener('click',function(){form.reset();if(champQ){q='';champQ.value=''}setTimeout(function(){appliquer(true);(champQ||form.querySelector('input')).focus()},0)});li.appendChild(b);puces.appendChild(li)}
        var nbF=Object.keys(a).reduce(function(s,g){return s+a[g].length},0);
        $$('.filtres-btn [data-nb-filtres],.rs-filtres-btn [data-nb-filtres]').forEach(function(s){s.textContent=nbF?' ('+nbF+')':''});
      }
      // État « aucun résultat » utile
      var vide=$('#vide');
      if(vide){
        vide.hidden=res.length>0;
        var sug=$('[data-suggestions]',vide);
        if(sug&&!res.length){
          sug.innerHTML='';
          Object.keys(a).forEach(function(g){a[g].forEach(function(x){
            var li=doc.createElement('li'),b=doc.createElement('button');b.type='button';b.className='btn btn-petit btn-blanc';b.textContent=(EN?'Remove “':'Retirer « ')+x.l+(EN?'”':' »');
            b.addEventListener('click',function(){if(x.el.tagName==='SELECT')x.el.value='';else x.el.checked=false;appliquer(true)});li.appendChild(b);sug.appendChild(li);
          })});
          if(champQ&&q){var li2=doc.createElement('li'),b2=doc.createElement('button');b2.type='button';b2.className='btn btn-petit btn-blanc';b2.textContent=EN?'Search everything':'Chercher partout, sans mot-clé';b2.addEventListener('click',function(){q='';champQ.value='';appliquer(true)});li2.appendChild(b2);sug.appendChild(li2)}
        }
      }
      var st=$('#statut-filtres'); if(st&&annoncer) st.textContent=res.length+(EN?' results':' résultat'+(res.length>1?'s':''))+(q?(EN?' for ':' pour ')+q:'');
      majUrl(a);
      window.majListes();
    }
    form.addEventListener('change',function(){affiches=PAS;appliquer(true)});
    form.addEventListener('reset',function(){setTimeout(function(){affiches=PAS;appliquer(true)},0)});
    form.addEventListener('submit',function(e){e.preventDefault()});
    if(selTri) selTri.addEventListener('change',function(){appliquer(true)});
    var fq=$('#form-q');
    if(fq) fq.addEventListener('submit',function(e){e.preventDefault();q=champQ.value.trim();affiches=PAS;appliquer(true)});
    if(plus) plus.addEventListener('click',function(){
      var avant=affiches; affiches+=PAS; appliquer(true);
      var vis=items.filter(function(it){return it._ok}).sort(function(x,y){return Array.prototype.indexOf.call(zone.children,x)-Array.prototype.indexOf.call(zone.children,y)});
      var cible=vis[avant]; if(cible){var l=$('h3 a',cible); if(l) l.focus()}
    });
    appliquer(false);
  }

  /* Recherche dans le blog : filtre les articles de la page */
  var fb=$('#form-blog');
  if(fb) fb.addEventListener('submit',function(e){
    e.preventDefault(); var v=$('#q-blog').value.trim().toLowerCase(), n=0;
    $$('.article').forEach(function(a){var ok=!v||a.textContent.toLowerCase().indexOf(v)>-1;a.hidden=!ok;if(ok)n++});
    var s=$('#statut-blog'); s.textContent=v?(n+' article'+(n>1?'s':'')+' sur cette page pour « '+v+' ». Dans la plateforme, la recherche porte sur les 18 432 articles.'):'';
    $('#vide-blog').hidden=n>0;
  });

  /* Téléchargement de fichiers générés (BibTeX, iCal) */
  function telecharger(nom,txt,type){var b=new Blob([txt],{type:type});var a=doc.createElement('a');a.href=URL.createObjectURL(b);a.download=nom;doc.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
  function copier(t,ok){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){notifier(ok)},function(){notifier(EN?'Copy failed: select the text.':'Copie impossible : sélectionnez le texte.')})}
  function bib(el){return el.getAttribute('data-bib')}
  var bx=$('#export-bib');
  if(bx){
    var tout=$('#tout-cocher'), cases=$$('.pub input[type=checkbox]');
    function maj(){var n=cases.filter(function(c){return c.checked}).length;$('#nb-sel').innerHTML=n?(n+' sélectionnée'+(n>1?'s':'')):'Aucune sélection<span class="dsk"> : tout ce qui est affiché est exporté</span>';}
    cases.forEach(function(c){c.addEventListener('change',maj)});
    tout.addEventListener('change',function(){cases.forEach(function(c){if(!c.closest('[data-item]').hidden)c.checked=tout.checked});maj()});
    bx.addEventListener('click',function(){
      var sel=cases.filter(function(c){return c.checked}).map(function(c){return c.closest('[data-item]')});
      if(!sel.length) sel=$$('.pub-liste [data-item]').filter(function(p){return !p.hidden});
      telecharger('psind-publications.bib',sel.map(bib).join('\n\n')+'\n','application/x-bibtex');
      notifier(sel.length+' référence'+(sel.length>1?'s':'')+' exportée'+(sel.length>1?'s':'')+' en BibTeX.');
    });
    maj();
  }
  $$('[data-copie-bib]').forEach(function(b){b.addEventListener('click',function(){copier(bib(b.closest('[data-item]')),'Référence BibTeX copiée.')})});
  $$('[data-copie]').forEach(function(b){b.addEventListener('click',function(){copier(b.getAttribute('data-copie'),b.getAttribute('data-copie-ok')||(EN?'Copied.':'Copié.'))})});

  /* Agenda : ajout au calendrier (.ics) */
  $$('[data-ics]').forEach(function(b){b.addEventListener('click',function(){
    var d=b.getAttribute('data-ics').split('|');
    var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//pind.fr//demo//FR','BEGIN:VEVENT','UID:'+d[0]+'@pind.fr','DTSTAMP:20261201T000000Z','DTSTART;VALUE=DATE:'+d[0],'SUMMARY:'+d[1],'LOCATION:'+d[2],'END:VEVENT','END:VCALENDAR'].join('\r\n');
    telecharger('evenement-pind.ics',ics,'text/calendar'); notifier('Événement ajouté : fichier .ics téléchargé.');
  })});

  /* Visionneuse : zoom, déplacement, vues précédente et suivante, clavier */
  var img=$('#vision-img');
  if(img){
    var zoneV=$('.vision-zone'), vues=$$('.vision-pages button'), iv=0, z=1, tx=0, ty=0;
    function poser(){img.style.transform='translate('+tx+'px,'+ty+'px) scale('+z+')';$('#zoom-niv').textContent=Math.round(z*100)+' %';zoneV.classList.toggle('zoome',z>1);$('#zoom-moins').disabled=z<=1;$('#zoom-plus').disabled=z>=4}
    function zoom(k){z=Math.min(4,Math.max(1,k));if(z===1){tx=0;ty=0}poser()}
    function vue(i){
      iv=(i+vues.length)%vues.length; var b=vues[iv];
      vues.forEach(function(x){x.setAttribute('aria-current',String(x===b))});
      img.removeAttribute('srcset');var av=$('#vision-avif');if(av)av.remove();img.src=b.getAttribute('data-src'); img.alt=b.getAttribute('data-alt'); zoom(1);
      $('#vue-courante').textContent=(EN?'View ':'Vue ')+(iv+1)+(EN?' of ':' sur ')+vues.length;
      var leg=$('#vue-legende'); if(leg) leg.textContent=b.getAttribute('data-alt');
    }
    $('#zoom-plus').addEventListener('click',function(){zoom(z+.5)});
    $('#zoom-moins').addEventListener('click',function(){zoom(z-.5)});
    $('#zoom-plein').addEventListener('click',function(){var v=$('.visionneuse');if(doc.fullscreenElement)doc.exitFullscreen();else if(v.requestFullscreen)v.requestFullscreen()});
    $('#vue-prec').addEventListener('click',function(){vue(iv-1)});
    $('#vue-suiv').addEventListener('click',function(){vue(iv+1)});
    vues.forEach(function(b,i){b.addEventListener('click',function(){vue(i)})});
    zoneV.addEventListener('keydown',function(e){
      var k=e.key, pas=40;
      if(k==='+'||k==='='){zoom(z+.5)}else if(k==='-'){zoom(z-.5)}else if(k==='0'){zoom(1)}
      else if(z>1&&(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown')){tx+=k==='ArrowLeft'?pas:k==='ArrowRight'?-pas:0;ty+=k==='ArrowUp'?pas:k==='ArrowDown'?-pas:0;poser()}
      else if(k==='ArrowLeft'){vue(iv-1)}else if(k==='ArrowRight'){vue(iv+1)}else return;
      e.preventDefault();
    });
    var drag=null;
    zoneV.addEventListener('pointerdown',function(e){if(z<=1||e.target.closest('button'))return;drag=[e.clientX-tx,e.clientY-ty];zoneV.setPointerCapture(e.pointerId);zoneV.classList.add('glisse')});
    zoneV.addEventListener('pointermove',function(e){if(!drag)return;tx=e.clientX-drag[0];ty=e.clientY-drag[1];poser()});
    zoneV.addEventListener('pointerup',function(){drag=null;zoneV.classList.remove('glisse')});
    // Molette dans l'image : zoom centré sur le pointeur. À 100 %, molette vers le bas = la page défile normalement.
    zoneV.addEventListener('wheel',function(e){
      var avant=z, cible=Math.min(4,Math.max(1,z*(e.deltaY<0?1.2:1/1.2)));
      if(cible===avant) return;
      e.preventDefault();
      var r=zoneV.getBoundingClientRect(), px=e.clientX-r.left-r.width/2, py=e.clientY-r.top-r.height/2;
      tx=px-(px-tx)*cible/avant; ty=py-(py-ty)*cible/avant; z=cible;
      if(z<=1.01){z=1;tx=0;ty=0}
      poser();
    },{passive:false});
    poser();
  }
  var dlg=$('#dlg-citer');
  if(dlg){
    var cit=$('#citation');
    $('#btn-citer').addEventListener('click',function(){dlg.showModal()});
    $$('[data-fermer]',dlg).forEach(function(b){b.addEventListener('click',function(){dlg.close()})});
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
    $$('.formats button',dlg).forEach(function(b,i,all){b.addEventListener('click',function(){all.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});cit.textContent=b.getAttribute('data-txt')})});
    $('#copier-cit').addEventListener('click',function(){copier(cit.textContent,'Citation copiée.')});
  }

  /* Formulaire de contact : validation accessible */
  var fc=$('#form-contact');
  if(fc){
    fc.setAttribute('novalidate','');
    fc.addEventListener('submit',function(e){
      e.preventDefault(); var premier=null;
      $$('[required]',fc).forEach(function(ch){
        var err=doc.getElementById(ch.id+'-err'), ok=ch.type==='checkbox'?ch.checked:(ch.value.trim()&&(ch.type!=='email'||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ch.value)));
        ch.setAttribute('aria-invalid',String(!ok)); err.hidden=!!ok; if(!ok&&!premier)premier=ch;
        var cbx=ch.classList.contains('liste-natif')&&doc.getElementById(ch.id+'-cb'); if(cbx) cbx.setAttribute('aria-invalid',String(!ok));
      });
      if(premier){focusChamp(premier);notifier('Le formulaire contient des erreurs : elles sont indiquées sous chaque champ.');return}
      notifier('Démonstration : le message n’est pas envoyé.'); fc.reset(); setTimeout(function(){window.majListes();majS()},0);
    });
    var sujet=$('#sujet'), bloc=$('#bloc-archives');
    function majS(){bloc.hidden=sujet.value!=='archives'}
    sujet.addEventListener('change',majS);
    if(location.hash==='#archives'||new URLSearchParams(location.search).get('sujet')==='archives'){sujet.value='archives'}
    majS(); window.majListes();
  }

  /* Bande d'ondes : défilement continu et pulsation (transform seulement).
     Pause : bouton (RGAA 13.8), préférence « réduire les animations », bande hors écran, onglet caché. */
  var ondes=$$('.onde-bloc');
  if(ondes.length){
    var pref=memoLong('pind-onde');
    var joue=pref?pref==='lecture':!REDUIT;
    function majOndes(){
      ondes.forEach(function(o){
        o.classList.toggle('joue',joue);
        var b=$('.onde-pause',o); b.hidden=false;
        b.setAttribute('aria-label',b.getAttribute(joue?'data-lbl-pause':'data-lbl-lecture'));
        $('span',b).textContent=b.getAttribute(joue?'data-pause':'data-lecture');
        b.classList.toggle('en-pause',!joue);
      });
    }
    ondes.forEach(function(o){$('.onde-pause',o).addEventListener('click',function(){joue=!joue;memoLong('pind-onde',joue?'lecture':'pause');majOndes()})});
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('hors',!e.isIntersecting)})},{rootMargin:'40px'});
      ondes.forEach(function(o){o.classList.add('hors');io.observe(o)});
    }
    doc.addEventListener('visibilitychange',function(){html.classList.toggle('onglet-cache',doc.hidden)});
    majOndes();
  }

  /* Mode annotations : pastilles numérotées sur les éléments clés, note accessible au clavier */
  var donnees=$('#annotations'), btnA=$('.btn-annot');
  if(donnees&&btnA){
    var notes=JSON.parse(donnees.textContent), pastilles=[], courant=-1, dernier=null;
    var pan=doc.createElement('section');
    pan.className='annot-panneau'; pan.id='annot-panneau'; pan.hidden=true;
    pan.setAttribute('role','dialog'); pan.setAttribute('aria-modal','false'); pan.setAttribute('aria-labelledby','annot-titre');
    pan.innerHTML='<div class="annot-tete"><p class="annot-pos" id="annot-pos"></p><button type="button" class="btn-ico annot-fermer" aria-label="'+(EN?'Close the note':'Fermer la note')+'"><svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12l24 24M36 12 12 36"/></svg></button></div>'+
      '<h2 id="annot-titre" tabindex="-1"></h2><p id="annot-texte"></p><p class="annot-besoin" id="annot-besoin"></p><ul class="annot-criteres" id="annot-criteres" aria-label="'+(EN?'Criteria':'Critères servis')+'"></ul>'+
      '<div class="annot-nav"><button type="button" class="btn btn-petit btn-blanc" data-dir="-1">'+(EN?'Previous':'Précédente')+'</button><button type="button" class="btn btn-petit" data-dir="1">'+(EN?'Next':'Suivante')+'</button></div>';
    doc.body.appendChild(pan);
    function ouvrir(i,depuis){
      courant=(i+notes.length)%notes.length; var n=notes[courant]; dernier=depuis||pastilles[courant];
      $('#annot-pos').textContent=(EN?'Annotation ':'Annotation ')+(courant+1)+(EN?' of ':' sur ')+notes.length;
      $('#annot-titre').textContent=n.titre; $('#annot-texte').textContent=n.texte;
      var bes=$('#annot-besoin'); bes.textContent=n.besoin?((EN?'Brief: ':'Cahier des charges : ')+n.besoin):''; bes.hidden=!n.besoin;
      var ul=$('#annot-criteres'); ul.innerHTML=''; (n.criteres||[]).forEach(function(c){var li=doc.createElement('li');li.textContent=c;ul.appendChild(li)});
      pastilles.forEach(function(p,k){p.setAttribute('aria-expanded',String(k===courant));p.classList.toggle('active',k===courant);if(p._cible)p._cible.classList.toggle('annot-cible-active',k===courant)});
      pan.hidden=false; $('#annot-titre').focus({preventScroll:true});
      var p=pastilles[courant]; if(p){var r=p.getBoundingClientRect(); if(r.top<90||r.bottom>innerHeight-pan.offsetHeight) p.scrollIntoView({block:'center',behavior:REDUIT?'auto':'smooth'})}
    }
    function fermerNote(){pan.hidden=true;pastilles.forEach(function(p){p.setAttribute('aria-expanded','false');p.classList.remove('active');if(p._cible)p._cible.classList.remove('annot-cible-active')});if(dernier)dernier.focus()}
    $('.annot-fermer',pan).addEventListener('click',fermerNote);
    $$('[data-dir]',pan).forEach(function(b){b.addEventListener('click',function(){var i=courant+(+b.getAttribute('data-dir'));ouvrir(i,pastilles[(i+notes.length)%notes.length])})});
    pan.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();fermerNote()}});
    // pastilles gardées dans l'écran : une cible collée au bord ferait sortir la pastille
    function caler(){pastilles.forEach(function(p){p.classList.remove('rs-bord-g','rs-bord-d');var r=p.getBoundingClientRect();if(!r.width)return;if(r.left<2)p.classList.add('rs-bord-g');else if(r.right>innerWidth-2)p.classList.add('rs-bord-d')})}
    window.addEventListener('resize',function(){if(html.classList.contains('annot-on'))caler()});
    function activer(on){
      btnA.setAttribute('aria-pressed',String(on)); $('span',btnA).textContent=btnA.getAttribute(on?'data-on':'data-off');
      html.classList.toggle('annot-on',on); memo('pind-annot',on?'1':'0'); if(on)requestAnimationFrame(caler);
      if(on&&!pastilles.length){
        notes.forEach(function(n,i){
          var c=$(n.cible); if(!c) return;
          var b=doc.createElement('button'); b.type='button'; b.className='annot-pastille'; b.textContent=i+1;
          b.setAttribute('aria-label',(EN?'Annotation ':'Annotation ')+(i+1)+' : '+n.titre); b.setAttribute('aria-expanded','false'); b.setAttribute('aria-controls','annot-panneau');
          if(c.matches('a,button,input,select,textarea')){b.classList.add('avant');c.parentNode.insertBefore(b,c)}
          else if(c.matches('ul,ol,dl,table')){b.classList.add('ancre');if(getComputedStyle(c.parentNode).position==='static')c.parentNode.classList.add('annot-rel');c.parentNode.insertBefore(b,c);b._ancre=c}
          else{
            var cs=getComputedStyle(c); if(cs.position==='static') c.classList.add('annot-rel');
            if(cs.overflow!=='visible'||c.matches('.onde-bloc,.carte,.res,.vignette,.espace,.ariane,.visionneuse,.metas-wrap')) b.classList.add('dedans');
            c.insertBefore(b,c.firstChild);
          }
          b._cible=c; c.classList.add('annot-cible');
          b.addEventListener('click',function(){if(courant===i&&!pan.hidden)fermerNote();else ouvrir(i,b)});
          pastilles[i]=b;
        });
        pastilles=pastilles.filter(Boolean);
        var placer=function(){pastilles.forEach(function(p){if(p._ancre){p.style.top=(p._ancre.offsetTop-17)+'px';p.style.left=(p._ancre.offsetLeft-(innerWidth<641?8:26))+'px'}})};
        placer(); addEventListener('resize',placer);
      }
      if(!on&&!pan.hidden) fermerNote();
    }
    btnA.addEventListener('click',function(){activer(btnA.getAttribute('aria-pressed')!=='true')});
    var demande=DEMANDE_ANNOT;
    if(demande==='1'||memo('pind-annot')==='1') activer(true);
    if(demande==='1'&&HASH0.indexOf('#note-')===0){var k=+HASH0.slice(6)-1;if(pastilles[k])ouvrir(k)}
  }

  /* Poids de la page : somme des octets transférés mesurée par le navigateur (API Performance) */
  var poids=$('[data-poids]');
  if(poids&&window.performance&&performance.getEntriesByType){
    var vu={};
    function mesurer(){
      var tot=0, nb=0, cache=0;
      performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).forEach(function(e){
        if(e.name.indexOf('data:')===0) return;
        var t=e.transferSize||0, enc=e.encodedBodySize||0;
        if(!t&&enc) cache++;
        tot+=t||enc; nb++;
      });
      poids.innerHTML=(Math.round(tot/1024)).toLocaleString(EN?'en-GB':'fr-FR')+(EN?'&nbsp;KB':'&nbsp;Ko')+'<span class="dsk">, '+nb+(EN?' requests':' requêtes')+(cache?(EN?' (part from cache)':' (en partie depuis le cache)'):'')+'</span>';
    }
    if(doc.readyState==='complete') setTimeout(mesurer,300); else addEventListener('load',function(){setTimeout(mesurer,300)});
    if(window.PerformanceObserver){try{new PerformanceObserver(function(){clearTimeout(vu.t);vu.t=setTimeout(mesurer,200)}).observe({type:'resource',buffered:false})}catch(e){}}
  }

  /* Effets repris de pind.univ-tours.fr, en transform et opacity seulement, coupés si l'on réduit les animations :
     glitch du titre (un seul par écran, rafale de 4 s rejouée au survol), clin d'œil de la tête de mort,
     têtes punk qui secouent, pictos qui apparaissent en tournant, cadre qui se dessine. */
  if(!REDUIT){
    var logoG=$('.glitch-logo'), h1=$('main h1');
    function rafale(el){if(el._t)return;el.classList.remove('joue');void el.offsetWidth;el.classList.add('joue');el._t=setTimeout(function(){el.classList.remove('joue');el._t=null},4200)}
    if(h1&&h1.querySelector('[id]')) h1=null;
    var cible=logoG||h1;
    if(cible){
      if(cible===h1) h1.setAttribute('data-text',h1.textContent.replace(/\s+/g,' ').trim()),h1.classList.add('glitch');
      setTimeout(function(){rafale(cible)},400);
      (cible===h1?h1:cible.parentNode).addEventListener('mouseenter',function(){rafale(cible)});
    }
    if('IntersectionObserver' in window){
      var anims=$$('.clin,.secoue,.tourne,.trace-cadre');
      anims.forEach(function(el){
        if(el.classList.contains('trace-cadre')){var t=doc.createElement('span');t.className='trace';t.setAttribute('aria-hidden','true');t.innerHTML='<i></i><i></i><i></i><i></i>';el.appendChild(t);el.classList.add('trace-pret')}
        if(el.classList.contains('tourne')) el.classList.add('attend');
      });
      var io3=new IntersectionObserver(function(es){es.forEach(function(e){
        if(!e.isIntersecting) return; var el=e.target; io3.unobserve(el);
        if(el.classList.contains('tourne')){el.classList.add('vu');el.classList.remove('attend')}
        if(el.classList.contains('trace-cadre')) setTimeout(function(){el.classList.add('trace-vu')},120);
        if(el.classList.contains('clin')||el.classList.contains('secoue')) setTimeout(function(){el.classList.add('anime');setTimeout(function(){el.classList.remove('anime')},1400)},el.classList.contains('tourne')?900:200);
      })},{rootMargin:'0px 0px -12% 0px'});
      anims.forEach(function(el){io3.observe(el)});
    }
  }

  /* Panneau de filtres sous 1000 px : bouton « Filtres (n) », panneau qui monte du bas,
     focus piégé, Échap et clic extérieur pour fermer, focus rendu au bouton */
  var feuille=$('#filtres'), fBtns=$$('.rs-filtres-btn');
  if(feuille&&fBtns.length){
    var voile=doc.createElement('div'); voile.className='rs-voile'; voile.hidden=true; feuille.parentNode.insertBefore(voile,feuille);
    var retourF=null;
    var focusables=function(){return $$('button,a[href],input,[tabindex="0"]',feuille).filter(function(e){return e.offsetParent&&!e.disabled})};
    var ouvrirF=function(b){retourF=b;feuille.classList.add('rs-ouverte');feuille.setAttribute('role','dialog');feuille.setAttribute('aria-modal','true');voile.hidden=false;doc.body.classList.add('rs-bloque');fBtns.forEach(function(x){x.setAttribute('aria-expanded','true')});feuille.scrollTop=0;$('.rs-feuille-fermer',feuille).focus()};
    var fermerF=function(){if(!feuille.classList.contains('rs-ouverte'))return;feuille.classList.remove('rs-ouverte');feuille.removeAttribute('role');feuille.removeAttribute('aria-modal');voile.hidden=true;doc.body.classList.remove('rs-bloque');fBtns.forEach(function(x){x.setAttribute('aria-expanded','false')});if(retourF)retourF.focus()};
    fBtns.forEach(function(b){b.addEventListener('click',function(){ouvrirF(b)})});
    voile.addEventListener('click',fermerF);
    $('.rs-feuille-fermer',feuille).addEventListener('click',fermerF);
    $('.rs-feuille-voir',feuille).addEventListener('click',fermerF);
    doc.addEventListener('keydown',function(e){
      if(!feuille.classList.contains('rs-ouverte'))return;
      if(e.key==='Escape'){if(e.target.closest('.liste.ouverte'))return;e.preventDefault();e.stopPropagation();fermerF();return}
      if(e.key==='Tab'){var f=focusables();if(!f.length)return;var i=f.indexOf(doc.activeElement);if(i<0){e.preventDefault();f[0].focus();return}if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}
    });
    matchMedia('(min-width:1001px)').addEventListener('change',function(m){if(m.matches)fermerF()});
  }

  /* Carrousels mobiles (espaces, contenus à la une, cartes liées) : défilement natif au doigt,
     flèches dans la charte, points indicatifs, flèche finale désactivée */
  var SVG_G='<svg class="ico" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M30 10 16 24l14 14"/></svg>', SVG_D='<svg class="ico" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M18 10l14 14-14 14"/></svg>';
  $$('ul.espaces,ul.une,ul.cartes-types').forEach(function(ul,k){
    ul.classList.add('rs-car'); if(!ul.id) ul.id='rs-car-'+k;
    var nv=doc.createElement('div'); nv.className='rs-car-nav';
    nv.innerHTML='<button type="button" class="rs-car-fl" aria-controls="'+ul.id+'" aria-label="'+(EN?'Previous card':'Carte précédente')+'">'+SVG_G+'</button><div class="rs-car-points" aria-hidden="true"></div><button type="button" class="rs-car-fl" aria-controls="'+ul.id+'" aria-label="'+(EN?'Next card':'Carte suivante')+'">'+SVG_D+'</button>';
    ul.parentNode.insertBefore(nv,ul.nextSibling);
    var fl=$$('.rs-car-fl',nv), pts=$('.rs-car-points',nv), cartes=function(){return [].filter.call(ul.children,function(c){return !c.hidden})};
    var pas=function(){var c=cartes();return c.length>1?c[1].offsetLeft-c[0].offsetLeft:ul.clientWidth};
    var indice=function(){var c=cartes(),max=ul.scrollWidth-ul.clientWidth;if(!c.length)return 0;if(ul.scrollLeft>=max-2)return c.length-1;return Math.min(c.length-1,Math.round(ul.scrollLeft/pas()))};
    var aller=function(i){var c=cartes();i=Math.max(0,Math.min(c.length-1,i));ul.scrollTo({left:Math.min(i*pas(),ul.scrollWidth-ul.clientWidth),behavior:REDUIT?'auto':'smooth'})};
    var maj=function(){var i=indice(),c=cartes();fl[0].disabled=i<=0;fl[1].disabled=i>=c.length-1;$$('button',pts).forEach(function(b,j){b.setAttribute('aria-current',String(j===i))});nv.hidden=c.length<2};
    var points=function(){pts.innerHTML='';cartes().forEach(function(c,j){var b=doc.createElement('button');b.type='button';b.tabIndex=-1;b.addEventListener('click',function(){aller(j)});pts.appendChild(b)});ul.scrollLeft=0;maj()};
    fl[0].addEventListener('click',function(){aller(indice()-1)}); fl[1].addEventListener('click',function(){aller(indice()+1)});
    var att=0; ul.addEventListener('scroll',function(){if(!att)att=requestAnimationFrame(function(){att=0;maj()})},{passive:true});
    if('MutationObserver' in window) new MutationObserver(points).observe(ul,{attributes:true,subtree:false,childList:false,attributeFilter:['hidden']});
    [].forEach.call(ul.children,function(c){if('MutationObserver' in window)new MutationObserver(points).observe(c,{attributes:true,attributeFilter:['hidden']})});
    addEventListener('resize',maj); points();
  });

  /* Révélations au défilement : discrètes, rapides, désactivées si l'on réduit les animations */
  if(!REDUIT&&'IntersectionObserver' in window){
    var rv=$$('.section-tete, .espaces>li, .une>li, .axes>li, .chiffres>li, .guide-bloc, .entree-grille>li').filter(function(el){return el.getBoundingClientRect().top>innerHeight});
    if(rv.length){
      var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io2.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
      rv.forEach(function(el){el.classList.add('rv');io2.observe(el)});
    }
  }
})();
