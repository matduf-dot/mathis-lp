/* pind.fr : maquette de démonstration. Aucune dépendance. */
(function(){
  var doc=document, html=doc.documentElement, EN=html.lang==='en';
  var MSG_NA=EN?'Draft of the home page. This page will be designed with your teams while the site is being built.':'Ébauche de la page d’accueil. Cette page sera conçue avec vos équipes pendant la réalisation du site.';
  function $(s,c){return (c||doc).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||doc).querySelectorAll(s))}

  /* Notification */
  var toast=doc.createElement('div'), tmr;
  toast.className='toast'; toast.setAttribute('role','status'); toast.setAttribute('aria-live','polite');
  doc.body.appendChild(toast);
  function notifier(m){
    toast.textContent=''; clearTimeout(tmr);
    // Sous la barre du haut (en-tête collant), quelle que soit la position de défilement
    var h=doc.querySelector('.entete'); toast.style.top=((h?Math.max(0,h.getBoundingClientRect().bottom):0)+12)+'px';
    setTimeout(function(){toast.textContent=m||MSG_NA;toast.classList.add('visible')},30);
    tmr=setTimeout(function(){toast.classList.remove('visible')},4000);
  }
  window.notifier=notifier;
  doc.addEventListener('click',function(e){
    var a=e.target.closest('a[href="#na"],[data-na]');
    if(!a) return;
    e.preventDefault(); notifier(a.getAttribute('data-na')||MSG_NA);
  });

  /* Menus déroulants */
  var btns=$$('.menu-btn');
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
  doc.addEventListener('click',function(e){if(!e.target.closest('.menu'))fermer()});
  $$('.menu>li').forEach(function(li){li.addEventListener('focusout',function(e){if(!li.contains(e.relatedTarget)){var b=$('.menu-btn',li);if(b)b.setAttribute('aria-expanded','false')}})});
  var burger=$('.btn-burger'), nav=$('.nav');
  function basculerNav(o){burger.setAttribute('aria-expanded',String(o));nav.classList.toggle('ouvert',o);doc.body.style.overflow=o?'hidden':''}
  if(burger) burger.addEventListener('click',function(){basculerNav(burger.getAttribute('aria-expanded')!=='true')});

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

  /* Filtrage générique (recherche, publications, agenda) */
  var zone=$('[data-filtrable]');
  if(zone){
    var form=$('#filtres'), items=$$('[data-item]',zone), compteur=$('#compteur-nb'), total=+zone.getAttribute('data-total')||items.length;
    var puces=$('#puces');
    var q=new URLSearchParams(location.search).get('q');
    var champQ=$('#q'); if(q&&champQ){champQ.value=q;var t=$('#terme');if(t)t.textContent='« '+q+' »'}
    new URLSearchParams(location.search).forEach(function(v,k){
      $$('[name="'+k+'"]',form).forEach(function(el){if(el.tagName==='SELECT')el.value=v;else if(el.value===v)el.checked=true});
    });
    function appliquer(){
      var groupes={};
      $$('input[type=checkbox]:checked,select',form).forEach(function(el){
        if(el.tagName==='SELECT'&&!el.value) return;
        (groupes[el.name]=groupes[el.name]||[]).push({v:el.value,l:el.getAttribute('data-l')||(el.tagName==='SELECT'?el.options[el.selectedIndex].text:el.parentNode.textContent.replace(/\d+$/,'').trim()),el:el,nb:+((el.tagName==='SELECT'?el.options[el.selectedIndex]:el).getAttribute('data-nb')||0)});
      });
      var n=0;
      items.forEach(function(it){
        var ok=Object.keys(groupes).every(function(g){var val=(it.getAttribute('data-'+g)||'').split(' ');return groupes[g].some(function(x){return val.indexOf(x.v)>-1})});
        it.hidden=!ok; if(ok)n++;
      });
      // Compteur : le total de la base, réduit par la part de chaque groupe de filtres coché
      var c=total;
      Object.keys(groupes).forEach(function(g){var s=groupes[g].reduce(function(a,x){return a+x.nb},0);var tot=+(form.querySelector('[data-groupe="'+g+'"]')||{getAttribute:function(){return 0}}).getAttribute('data-total');if(s&&tot)c=c*s/tot;else if(!s)c=c*(n/items.length||0)});
      c=n?Math.max(n,Math.round(c)):0;
      if(compteur) compteur.textContent=c.toLocaleString('fr-FR');
      var vide=$('#vide'); if(vide) vide.hidden=n>0;
      $$('[data-groupe-mois]',zone).forEach(function(g){g.hidden=!$$('[data-item]:not([hidden])',g).length});
      if(puces){
        puces.innerHTML='';
        Object.keys(groupes).forEach(function(g){groupes[g].forEach(function(x){
          var li=doc.createElement('li'), b=doc.createElement('button');
          b.type='button'; b.innerHTML='<span></span><svg class="ico" aria-hidden="true" viewBox="0 0 48 48"><path d="M12 12l24 24M36 12L12 36"/></svg>';
          b.firstChild.textContent=x.l; b.setAttribute('aria-label',(EN?'Remove filter: ':'Retirer le filtre : ')+x.l);
          b.addEventListener('click',function(){if(x.el.tagName==='SELECT')x.el.value='';else x.el.checked=false;appliquer();form.querySelector('input,select').focus()});
          li.appendChild(b); puces.appendChild(li);
        })});
      }
      var st=$('#statut-filtres'); if(st) st.textContent=c+(EN?' results':' résultats');
      // Mots surlignés
      if(q) items.forEach(function(it){$$('[data-surligne]',it).forEach(function(el){
        if(!el.getAttribute('data-orig')) el.setAttribute('data-orig',el.textContent);
        var txt=el.getAttribute('data-orig'), i=txt.toLowerCase().indexOf(q.toLowerCase());
        if(i<0) return; el.textContent=''; el.appendChild(doc.createTextNode(txt.slice(0,i)));
        var m=doc.createElement('mark'); m.textContent=txt.slice(i,i+q.length); el.appendChild(m); el.appendChild(doc.createTextNode(txt.slice(i+q.length)));
      })});
    }
    form.addEventListener('change',appliquer);
    form.addEventListener('reset',function(){setTimeout(appliquer,0)});
    form.addEventListener('submit',function(e){e.preventDefault();appliquer()});
    appliquer();
  }

  /* Recherche dans le blog : filtre les articles de la page */
  var fb=$('#form-blog');
  if(fb) fb.addEventListener('submit',function(e){
    e.preventDefault(); var v=$('#q-blog').value.trim().toLowerCase(), n=0;
    $$('.article').forEach(function(a){var ok=!v||a.textContent.toLowerCase().indexOf(v)>-1;a.hidden=!ok;if(ok)n++});
    var s=$('#statut-blog'); s.textContent=v?(n+' article'+(n>1?'s':'')+' sur cette page pour « '+v+' ». Dans la plateforme, la recherche porte sur les 18 432 articles.'):'';
    $('#vide-blog').hidden=n>0;
  });

  /* Export BibTeX */
  function telecharger(nom,txt,type){var b=new Blob([txt],{type:type});var a=doc.createElement('a');a.href=URL.createObjectURL(b);a.download=nom;doc.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
  function bib(el){return el.getAttribute('data-bib')}
  var bx=$('#export-bib');
  if(bx){
    var tout=$('#tout-cocher'), cases=$$('.pub input[type=checkbox]');
    function maj(){var n=cases.filter(function(c){return c.checked}).length;$('#nb-sel').textContent=n?(n+' sélectionnée'+(n>1?'s':'')):'Aucune sélection : tout est exporté';}
    cases.forEach(function(c){c.addEventListener('change',maj)});
    tout.addEventListener('change',function(){cases.forEach(function(c){if(!c.closest('[data-item]').hidden)c.checked=tout.checked});maj()});
    bx.addEventListener('click',function(){
      var sel=cases.filter(function(c){return c.checked}).map(function(c){return c.closest('[data-item]')});
      if(!sel.length) sel=$$('.pub').filter(function(p){return !p.closest('[data-item]').hidden});
      telecharger('psind-publications.bib',sel.map(function(p){return bib(p.closest('[data-item]')||p)}).join('\n\n')+'\n','application/x-bibtex');
      notifier(sel.length+' référence'+(sel.length>1?'s':'')+' exportée'+(sel.length>1?'s':'')+' en BibTeX.');
    });
    maj();
  }
  $$('[data-copie-bib]').forEach(function(b){b.addEventListener('click',function(){
    var t=bib(b.closest('[data-item]'));
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){notifier('Référence BibTeX copiée.')},function(){telecharger('reference.bib',t,'application/x-bibtex')});
  })});

  /* Agenda : ajout au calendrier (.ics) */
  $$('[data-ics]').forEach(function(b){b.addEventListener('click',function(){
    var d=b.getAttribute('data-ics').split('|');
    var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//pind.fr//demo//FR','BEGIN:VEVENT','UID:'+d[0]+'@pind.fr','DTSTAMP:20261201T000000Z','DTSTART;VALUE=DATE:'+d[0],'SUMMARY:'+d[1],'LOCATION:'+d[2],'END:VEVENT','END:VCALENDAR'].join('\r\n');
    telecharger('evenement-pind.ics',ics,'text/calendar'); notifier('Événement ajouté : fichier .ics téléchargé.');
  })});

  /* Visionneuse */
  var img=$('#vision-img');
  if(img){
    var z=1; function zoom(k){z=Math.min(3,Math.max(1,k));img.style.transform='scale('+z+')';$('#zoom-niv').textContent=Math.round(z*100)+' %'}
    $('#zoom-plus').addEventListener('click',function(){zoom(z+.5)});
    $('#zoom-moins').addEventListener('click',function(){zoom(z-.5)});
    $('#zoom-plein').addEventListener('click',function(){var v=$('.visionneuse');if(v.requestFullscreen)v.requestFullscreen();});
    $$('.vision-pages button').forEach(function(b,i,all){b.addEventListener('click',function(){
      all.forEach(function(x){x.setAttribute('aria-current',String(x===b))});
      img.src=b.getAttribute('data-src'); img.alt=b.getAttribute('data-alt'); zoom(1);
      $('#vue-courante').textContent='Vue '+(i+1)+' sur '+all.length;
    })});
  }
  var dlg=$('#dlg-citer');
  if(dlg){
    var cit=$('#citation');
    $('#btn-citer').addEventListener('click',function(){dlg.showModal()});
    $$('[data-fermer]',dlg).forEach(function(b){b.addEventListener('click',function(){dlg.close()})});
    $$('.formats button',dlg).forEach(function(b,i,all){b.addEventListener('click',function(){all.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});cit.textContent=b.getAttribute('data-txt')})});
    $('#copier-cit').addEventListener('click',function(){
      (navigator.clipboard?navigator.clipboard.writeText(cit.textContent):Promise.reject()).then(function(){notifier('Citation copiée.')},function(){notifier('Copie impossible : sélectionnez le texte.')});
    });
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
      });
      if(premier){premier.focus();notifier('Le formulaire contient des erreurs : elles sont indiquées sous chaque champ.');return}
      notifier('Démonstration : le message n’est pas envoyé.'); fc.reset();
    });
    var sujet=$('#sujet'), bloc=$('#bloc-archives');
    function majS(){bloc.hidden=sujet.value!=='archives'}
    sujet.addEventListener('change',majS);
    if(location.hash==='#archives'||new URLSearchParams(location.search).get('sujet')==='archives'){sujet.value='archives'}
    majS();
  }
})();
