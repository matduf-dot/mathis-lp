{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=x=>Math.max(0,Math.min(1,x)),sm=x=>(x=cl(x))*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,pl=(p,a,b)=>cl((p-a)/(b-a)),sort=x=>1-(1-cl(x))**3;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,rad=Math.PI/180;
const creme='#F3EEE6';
const petit=matchMedia('(max-width:1000px) and (orientation:portrait),(max-width:640px) and (min-height:481px)');   // même règle que dans style.css
let W=innerWidth,H=innerHeight,V=H,mob=petit.matches;   // H : scène entière. V : ce qui reste visible quand la barre du navigateur est là

/* ───────── LE LOGO, dessiné au trait près (7 branches) ───────── */
const Arbre=(()=>{
  const N=7,k=6/N,e=5.6,P=(r,a)=>[r*Math.cos(a*rad),r*Math.sin(a*rad)];
  const ruban=(p,w0,w1,x,n=110)=>Array.from({length:n+1},(_,j)=>{const t=j/n,u=1-t,q=i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i],
    d=i=>3*u*u*(p[1][i]-p[0][i])+6*u*t*(p[2][i]-p[1][i])+3*t*t*(p[3][i]-p[2][i]);return{x:q(0),y:q(1),a:Math.atan2(d(1),d(0)),w:w0+(w1-w0)*t**x}});
  const tiges=[],arcs=[],vrilles=[];
  for(let i=0;i<N;i++){const h=360*i/N-90,a=P(46,h);
    tiges.push(ruban([P(0,h),P(16,h-14*k),P(34,h-4*k),a],1.2,e,.6));
    arcs.push(ruban([a,P(66,h+4*k),P(96,h+20*k),P(100,h+40*k)],e,e,1));
    vrilles.push(ruban([a,P(58,h-8*k),P(68,h-14.3*k),P(72,h-26*k)],e,e*.55,1.4))}
  const Q=Math.PI/2;
  const trace=(g,r,p)=>{if(p<=0)return;const n=Math.max(1,Math.round((r.length-1)*Math.min(1,p)));g.beginPath();
    for(let j=0;j<=n;j++){const q=r[j];g.lineTo(q.x+q.w*Math.cos(q.a-Q),q.y+q.w*Math.sin(q.a-Q))}
    const f=r[n];g.arc(f.x,f.y,f.w,f.a-Q,f.a+Q);
    for(let j=n;j>=0;j--){const q=r[j];g.lineTo(q.x+q.w*Math.cos(q.a+Q),q.y+q.w*Math.sin(q.a+Q))}
    const o=r[0];g.arc(o.x,o.y,o.w,o.a+Q,o.a+3*Q);g.fill()};
  return{COEUR:5.14,
    /* p : 0 rien, 1 logo complet. Il pousse depuis le centre. */
    dessine(g,p=1){for(let i=0;i<N;i++){trace(g,tiges[i],sort(p/.45));trace(g,arcs[i],sm((p-.25)/.5));trace(g,vrilles[i],sm((p-.3)/.5))}
      const q=sm((p-.73)/.27);if(q>0){g.lineWidth=2*e;for(let i=0;i<N;i++){const s=(360*i/N-90+40*k)*rad;g.beginPath();g.arc(0,0,100,s-.02,s+q*TAU/N+.02);g.stroke()}}},
    svg(){const pts=r=>{const L=[],M=[];for(const q of r){L.push([q.x+q.w*Math.cos(q.a-Q),q.y+q.w*Math.sin(q.a-Q)]);M.unshift([q.x+q.w*Math.cos(q.a+Q),q.y+q.w*Math.sin(q.a+Q)])}return'M'+[...L,...M].map(c=>c.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z'};
      return`<circle r="100" fill="none" stroke="currentColor" stroke-width="11.2"/>`+[...tiges,...arcs].map(r=>`<path fill="currentColor" d="${pts(r)}"/>`).join('')+vrilles.map(r=>{const f=r.at(-1);return`<path fill="currentColor" d="${pts(r)}"/><circle fill="currentColor" cx="${f.x}" cy="${f.y}" r="${f.w}"/>`}).join('')}}
})();
$$('.arbre').forEach(s=>s.innerHTML=Arbre.svg());

const toile=(c,max=2)=>{const d=Math.min(max,devicePixelRatio||1);c.width=Math.round(W*d);c.height=Math.round(H*d);c._d=d;return c};
/* feuille blanche dans laquelle le logo est découpé : la vidéo se voit à travers */
const decoupe=(c,x,y,S,ang,p)=>{const g=c.getContext('2d'),d=c._d;g.setTransform(d,0,0,d,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#fff';g.fillRect(0,0,W,H);
  g.globalCompositeOperation='destination-out';g.translate(x,y);g.rotate(ang*rad);g.scale(S,S);g.fillStyle=g.strokeStyle='#000';Arbre.dessine(g,p)};
const Splein=()=>Math.hypot(W/2,H-V/2)/Arbre.COEUR*1.04;

/* ───────── défilement doux ───────── */
let lenis=null;if(!calme&&window.Lenis)lenis=new Lenis({lerp:.1,wheelMultiplier:1});
const va=y=>lenis?lenis.scrollTo(y,{duration:1.6}):scrollTo({top:y,behavior:calme?'auto':'smooth'});
history.scrollRestoration='manual';

/* ───────── OUVERTURE (écran de chargement, indépendant du reste) ───────── */
function ouverture(video,fini){
  const c=$('#decoupe'),voile=$('#voile'),TAILLE=mob?.24:.155,VOILE=.4,POUSSE=1.35,VIDEO_A=1.25,ZOOM_A=2.3,ZOOM=2.4;
  let t0=null,zs=null,lance=0,presse=0;
  const passe=()=>presse=1;['pointerdown','keydown','wheel','touchmove'].forEach(e=>addEventListener(e,passe,{once:true,passive:true}));
  const pas=n=>{t0??=n;const t=(n-t0)/1000;
    if(zs==null&&(t>ZOOM_A||presse&&t>.9)&&(video.readyState>=2||t>5))zs=t;      // tant que la vidéo charge, le logo tourne
    const z=zs==null?0:cl((t-zs)/ZOOM),S0=Math.min(W,V)*TAILLE/100*(.94+.06*sort(t/1.2));
    if(z>.6&&!lance){lance=1;video.play().catch(()=>{})}
    if(z>=1){video.style.transform='';fini();return}
    decoupe(c,W/2,V/2,S0*Math.exp(Math.log(Splein()/S0)*z**1.7),-200*(1-sort(t/2.6))+14*t+60*z*z,t/POUSSE);
    voile.style.opacity=1-sm((t-VIDEO_A)/.85)*(1-VOILE)-VOILE*sm((z-.35)/.5);
    video.style.transform=`scale(${1+.2*(1-sm((z+cl((t-1.2)/8))/1.1))})`;
    requestAnimationFrame(pas)};
  toile(c);video.play().then(()=>{if(!lance){video.pause();video.currentTime=0}}).catch(()=>{});   // amorce la vidéo sur iPhone
  requestAnimationFrame(pas)
}

/* ───────── textes découpés ───────── */
const lettres=(el,m)=>{let i=0;const L=m.split(' ');el.innerHTML=L.map((w,k)=>`<span class="m">${[...w].map(c=>`<span class="l"><i style="--i:${i++}">${c}</i></span>`).join('')}${k===L.length-1?'<sup>®</sup>':''}</span>`).join(' ')};
lettres($('#titre'),'Raw Adventure');lettres($('#titre2'),'Raw Adventure');
/* le blanc que la police laisse à gauche de chaque lettre : on le retire pour que R, A et S tombent pile sur la marge */
const blanc=(f,l)=>{const g=document.createElement('canvas').getContext('2d');g.font=f+' 200px '+(f==='700'?'Manrope':'Plex');g.textAlign='left';return-g.measureText(l).actualBoundingBoxLeft/200};
const phrase=$('#phrase');
phrase.innerHTML='Libère {v} la puissance humaine pour impacter le monde {velo} avec audace, performance et {joie} conscience.'.split(' ').map(m=>m==='{v}'?'<b id="place"></b>':m[0]==='{'?`<b><img src="img/${m.slice(1,-1)}.webp" alt=""></b>`:`<span>${m}</span>`).join(' ');
const mots=$$('span,b:not(#place)',phrase),place=$('#place'),cadre=$('#cadre'),bas=$('#bas'),suite=$('.suite');
let cible=null;
const ajuste=()=>{W=document.documentElement.clientWidth;H=$('#accueil .scene').clientHeight;V=$('#regle').clientHeight||H;mob=petit.matches;
  for(const t of[$('#titre'),$('#titre2')])$$('.m',t).forEach((m,i)=>m.style.marginLeft=i&&!mob?'':-blanc('700',i?'A':'R')+'em');
  for(const e of[$('#bas .mono span')])e.style.marginLeft=-blanc('400','S')+'em';
  for(const t of[$('#titre'),$('#titre2')]){t.style.fontSize='100px';const l=t.getBoundingClientRect().width;t.style.fontSize=100*t.parentElement.clientWidth/l*(t.id==='titre2'?(t.parentElement.clientWidth-2*parseFloat(getComputedStyle(t.parentElement).paddingLeft))/t.parentElement.clientWidth:1)+'px'}
  const s=$('#accueil .scene').getBoundingClientRect(),r=place.getBoundingClientRect();cible={x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height}};

/* les photos attendent que la vidéo d'accueil soit prête : l'ouverture reste fluide, même en 4G */
let file=[];const livre=()=>{if(!Array.isArray(file))return;const f=file;file={push:g=>g()};f.forEach(g=>g())};

/* ───────── couleur qui se répand comme de l'eau (WebGL) ───────── */
class Onde{
  constructor(c,a,b,o){Object.assign(this,{c,o,t:[],ok:0});const g=this.g=c.getContext('webgl',{alpha:false,antialias:false});
    if(!g){c.style.background=`url(${b||a}) center/cover`;return}
    const F=`precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 ca,cb;uniform vec2 r,f,s;uniform float p,t,m,d,z;
float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
float n(vec2 q){vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}
float b(vec2 q){return n(q)*.5+n(q*2.1+7.)*.27+n(q*4.3+3.)*.15+n(q*9.)*.08;}
void main(){vec2 a=vec2(r.x/r.y,1.),q=v*a;float w=b(q*2.6+vec2(t*.06,-t*.04))-.5;
float D=length(q-f*a)+w*.55-p;float M=length(q-s*a)+w*.22-m;D=min(D,M);
float bord=exp(-abs(D)*16.)*step(-5.,max(p,m));vec2 dir=normalize(q-f*a+.0001);vec2 k=v+dir/a*bord*.035*sign(D);
vec3 A1=texture2D(A,k*ca.xy+ca.zw).rgb,B1=texture2D(B,k*cb.xy+cb.zw).rgb;float l=dot(A1,vec3(.3,.59,.11));
vec3 G=mix(vec3(pow(l,1.15)*.5+.03)*vec3(.94,.98,1.06),A1,d);float e=1.-smoothstep(-.03,.03,D);
vec3 C=mix(G,B1,e)+bord*.12*(1.-z);gl_FragColor=vec4(C,1.);}`;
    const V='attribute vec2 x;varying vec2 v;void main(){v=vec2(x.x*.5+.5,.5-x.y*.5);gl_Position=vec4(x,0,1);}';
    const P=g.createProgram();for(const[k,src]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,F]]){const q=g.createShader(k);g.shaderSource(q,src);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(q));g.attachShader(P,q)}
    g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const x=g.getAttribLocation(P,'x');g.enableVertexAttribArray(x);g.vertexAttribPointer(x,2,g.FLOAT,false,0,0);
    this.u=n=>g.getUniformLocation(P,n);g.uniform1i(this.u('A'),0);g.uniform1i(this.u('B'),1);
    [a,b||a].forEach((s,i)=>{const im=new Image;im.onload=()=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);
      for(const[k,q]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,q);this.t[i]=im;this.ok++};file.push(()=>im.src=s)})}
  taille(){toile(this.c,1.5);this.g?.viewport(0,0,this.c.width,this.c.height)}
  couvre(i,[fx,fy],z){const im=this.t[i],s=Math.max(W/im.width,H/im.height)*z,x=W/(im.width*s),y=H/(im.height*s);return[x,y,Math.max(0,Math.min(1-x,fx-x/2)),Math.max(0,Math.min(1-y,fy-y/2))]}
  peint({p=0,t=0,m=0,s=[.5,.5],za=1,zb=1,fin=0}){const g=this.g;if(!g||this.ok<2)return;const o=this.o,A=this.couvre(0,mob?o.fam:o.fa,za),B=this.couvre(1,mob?o.fbm||o.fam:o.fb||o.fa,zb);
    const f=o.centre||[(o.fa[0]-A[2])/A[0],(o.fa[1]-A[3])/A[1]];
    g.uniform4f(this.u('ca'),...A);g.uniform4f(this.u('cb'),...B);g.uniform2f(this.u('r'),W,H);g.uniform2f(this.u('f'),...f);g.uniform2f(this.u('s'),...s);g.uniform1f(this.u('p'),p);g.uniform1f(this.u('t'),t);g.uniform1f(this.u('m'),m);g.uniform1f(this.u('d'),o.couleur?1:0);g.uniform1f(this.u('z'),fin);g.drawArrays(g.TRIANGLES,0,3)}
}
const gris=new Onde($('#gris'),'img/sommet.webp',null,{fa:[.6,.48],fam:[.62,.5]});
const vert=new Onde($('#vert'),'img/desert.webp','img/verger.webp',{fa:[.66,.42],fam:[.62,.45],fb:[.5,.42],fbm:[.5,.5],couleur:1});
const souris={x:.5,y:.5,X:.5,Y:.5,r:0,v:0};
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;souris.X=e.clientX/W;souris.Y=e.clientY/H;souris.px=e.clientX;souris.py=e.clientY;souris.v=1},{passive:true});
{const pose=e=>{const d=e.touches[0];if(!d)return;souris.X=d.clientX/W;souris.Y=d.clientY/H;if(souris.r<.02){souris.x=souris.X;souris.y=souris.Y}souris.v=1};
for(const n of['touchstart','touchmove'])$('#avant').addEventListener(n,pose,{passive:true});for(const n of['touchend','touchcancel'])addEventListener(n,()=>souris.v=0,{passive:true})}

/* ───────── LE CERCLE ───────── */
const PETALE=[[34.2,-89.0],[27.7,-91.3],[20.9,-93.1],[15.2,-94.2],[9.3,-94.9],[2.3,-95.4],[-3.5,-95.3],[-10.5,-94.8],[-16.3,-94.0],[-20.9,-93.1],[-26.0,-91.8],[-28.0,-90.4],[-31.2,-87.7],[-34.3,-84.4],[-36.5,-81.3],[-38.5,-77.3],[-40.1,-73.1],[-41.2,-68.5],[-41.7,-64.0],[-41.7,-58.8],[-41.2,-54.1],[-40.3,-49.0],[-38.7,-43.9],[-36.8,-39.5],[-34.9,-35.9],[-32.8,-32.8],[-28.3,-27.3],[-23.3,-21.7],[-18.5,-16.9],[-13.5,-12.3],[-8.6,-8.0],[-3.3,-3.9],[-2.9,-3.9],[-2.6,-4.4],[-3.7,-8.6],[-4.6,-13.7],[-5.3,-19.3],[-5.6,-24.6],[-5.8,-34.2],[-5.3,-44.9],[-10.2,-52.7],[-12.5,-55.6],[-15.0,-58.2],[-17.8,-60.5],[-20.9,-62.3],[-24.0,-63.4],[-27.8,-64.1],[-28.7,-64.5],[-29.4,-65.1],[-29.8,-66.0],[-29.9,-66.8],[-29.7,-67.6],[-29.1,-68.4],[-28.3,-69.0],[-25.6,-69.3],[-20.9,-69.0],[-16.2,-67.8],[-12.8,-66.3],[-9.4,-64.3],[-5.7,-61.3],[-2.1,-57.6],[-1.6,-57.5],[-1.4,-57.7],[1.5,-62.9],[4.6,-67.5],[8.5,-72.2],[12.5,-76.3],[17.4,-80.2],[23.0,-83.8],[28.2,-86.3],[34.1,-88.3],[34.3,-88.6],[34.2,-89.0]],CP=[-14.29,-61.63],AP=-103.05,PAS=360/7;
const charge=s=>{const i=new Image;i.decoding='async';file.push(()=>{i.src='img/'+s+'.webp'});return i};
const gestes=[1,2,3,4,5,6,7,8].map(i=>charge('geste'+i));
const ETAPES=[['harmoniser','Harmoniser ton corps',"Des gestes simples pour retrouver l'équilibre, dès le départ.",'#1d4a74','#0a1a2e',[.4,.5]],
 ['recharger','Recharger tes batteries',"Des pratiques stimulantes et une alimentation vivante pour retrouver ton énergie.",'#a1485a','#2c1230',[.55,.6]],
 ['purifier','Purifier ton corps',"Des nettoyages naturels qui allègent le corps et l'esprit.",'#1c7f88','#08272f',[.45,.6]],
 ['regenerer','Régénérer',"La récupération et le repos deviennent un entraînement à part entière.",'#1b5f86','#091d2f',[.45,.45]],
 ['brillance','Libérer ta brillance',"Regarder tes peurs en face pour révéler ton potentiel.",'#6c479f','#1c1136',[.4,.4]],
 ['sensibilite','Développer ta sensibilité',"Explorer le corps énergétique et apprendre à écouter tes sensations.",'#4a3fa5','#12113a',[.7,.34],1.4,[.48,.66],1],
 ['cocreer','Co-créer un nouveau monde',"S'engager ensemble pour la planète et pour ceux qui l'habitent.",'#2d7264','#0a231f',[.62,.55]]];
const petales=ETAPES.map(e=>charge(e[0]));
$('#etapes').innerHTML=ETAPES.map((e,i)=>`<div class="etape"><small>Étape ${i+1} sur 7</small><h3>${e[1]}</h3><p>${e[2]}</p></div>`).join('');
$('#points').innerHTML=ETAPES.map((e,i)=>`<button aria-label="Étape ${i+1}, ${e[1]}"></button>`).join('');
const chiffres=$$('#t-histoire dt').map(e=>({e,n:parseInt(e.textContent),s:e.textContent.replace(/^\d+/,'')}));
const blocs=$$('.etape'),points=$$('#points button'),roue=$('#roue'),teinte=$('#teinte');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),melange=(a,b,t)=>'rgb('+hex(a).map((v,i)=>Math.round(mix(v,hex(b)[i],t))).join()+')';
const T={geste:.183,pousse:.387,arbre:.475,debut:.51,fin:.925};   // histoire, portraits, l'arbre pousse, étapes, fin
const montre=(el,o,y=0)=>{el.style.opacity=o;el.style.visibility=o>.01?'visible':'hidden';el.style.transform=`translateY(${mob?y+'px':`calc(-50% + ${y}px)`})`};
const couvre=(g,im,x,y,r,[fx,fy]=[.5,.5],z=1)=>{if(!im.complete||!im.naturalWidth)return;const s=2*r/Math.min(im.width,im.height)*z,w=im.width*s,h=im.height*s;g.drawImage(im,Math.min(x-r,Math.max(x+r-w,x-fx*w)),Math.min(y-r,Math.max(y+r-h,y-fy*h)),w,h)};
/* la lumière du lieu photographié se répand dans la section */
const LIEUX=['#4b536b','#57603f','#3f6478','#1f4778','#234a82','#41625c','#565c44','#5a4a34'].map(hex0);let lum=[...LIEUX[0]],lieu=0;
function hex0(h){return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
const lueur=()=>'#'+lum.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const COURSES=['The Raid, Canada 2006','Bimbache, Espagne 2008','Mountain X Race, France 2008','Huairasinchi, Équateur 2009','Wulong, Chine 2009','Raid in France 2012','Zunyi, Chine 2013'].join('   •   ')+'   •   ';
function couronne(g,x,y,r,a,o){if(o<=.01)return;g.save();g.globalAlpha=o*.72;g.fillStyle=creme;g.font=`${Math.min(W>2000?21:14,TAU*r/COURSES.length/.62)}px Plex,monospace`;g.textAlign='center';g.translate(x,y);g.rotate(a);const n=COURSES.length;for(let i=0;i<n;i++){g.save();g.rotate(i/n*TAU);g.fillText(COURSES[i],0,-r);g.restore()}g.restore()}
/* ── Mimi et Jacky : le cercle se divise, chacun passe de championne ou champion à aujourd'hui, puis les deux moitiés de la photo se rejoignent ── */
const pMimi=charge('mimi'),pJacky=charge('jacky'),pDeux=charge('ensemble'),VM=[664, 877, 473],VJ=[1057, 900, 535],VE=[868, 817, 677],DUOLUM=['#3c5a86','#4d6238'].map(hex0);
const pose=(g,im,[a,b,R],x,y,r)=>{if(!im.naturalWidth)return;const s=r/R;g.drawImage(im,x-a*s,y-b*s,im.naturalWidth*s,im.naturalHeight*s)};
/* contour liquide de deux bulles qui se séparent */
function bulles(g,x1,y1,x2,y2,r){const d=Math.hypot(x2-x1,y2-y1);g.beginPath();if(d<2||d>r*2.24){g.arc(x1,y1,r,0,TAU);g.moveTo(x2+r,y2);g.arc(x2,y2,r,0,TAU);return}
  const a=Math.atan2(y2-y1,x2-x1),u=d<2*r?Math.acos(d/(2*r)):0,m=Math.acos(0),e=1-cl((d/r-.9)/1.34),k=u+(m-u)*mix(.12,.72,e),P=(x,y,t)=>[x+r*Math.cos(t),y+r*Math.sin(t)],A=P(x1,y1,a-k),B=P(x2,y2,a+Math.PI+k),C=P(x2,y2,a+Math.PI-k),D=P(x1,y1,a+k),h=Math.min(1.1,d/r*.55)*r*.62*mix(.75,1,e),H2=(p,t)=>[p[0]+h*Math.cos(t),p[1]+h*Math.sin(t)];
  g.moveTo(...A);g.bezierCurveTo(...H2(A,a-k+Q4),...H2(B,a+Math.PI+k-Q4),...B);g.arc(x2,y2,r,a+Math.PI+k,a+Math.PI-k+TAU);g.bezierCurveTo(...H2(C,a+Math.PI-k+Q4),...H2(D,a+k-Q4),...D);g.arc(x1,y1,r,a+k,a-k+TAU);g.closePath()}
const Q4=Math.PI/2;
function duo(g,x,y,r0,dd,nuit){const q=sm(pl(dd,.09,.31))*(1-sm(pl(dd,.83,.99))),m=sm(pl(dd,.83,.99)),r2=mob?Math.min(W*.2,V*.125):Math.min(V*.235,W*.125),yy=mob?V*.185:V*.375,
    xa=mix(x,W*(mob?.27:.19),q),xb=mix(x,W*(mob?.73:.81),q),yc=mix(y,yy,q),r=mix(r0,r2,q),ma=sm(pl(dd,.46,.6)),mb=sm(pl(dd,.52,.66)),L=(a,b)=>a.map((v,i)=>mix(v,b[i],m));
  g.save();g.globalAlpha=(1-nuit)*sm(pl(dd,0,.09));bulles(g,xa,yc,xb,yc,r);g.clip();const mid=(xa+xb)/2;
  const moitie=(g2,X,im,v,o)=>{pose(g,im,[500,500,500],X,yc,r);if(o>0){g.save();g.beginPath();g.arc(X,yc,r*1.03*o+(o>=1?W:0),0,TAU);g.clip();pose(g,pDeux,L(v,VE),X,yc,r);g.restore()}};
  g.save();g.beginPath();g.rect(xa-2*r,yc-2*r,mid-xa+2*r+(q<.01?W:.5),4*r);g.clip();moitie(g,xa,pMimi,VM,ma);g.restore();
  if(q>=.01){g.save();g.beginPath();g.rect(mid,yc-2*r,W,4*r);g.clip();moitie(g,xb,pJacky,VJ,mb);g.restore()}
  g.restore();
  for(const[X,o]of[[xa,ma],[xb,mb]])if(o>0&&o<1){g.save();g.strokeStyle=creme;g.lineWidth=2;g.beginPath();g.arc(X,yc,r*o,0,TAU);g.stroke();g.restore()}}
function cercle(p,t){
  const gros=sm(pl(p,T.debut-.05,T.debut))*(1-sm(pl(p,T.fin-.02,T.fin+.05)));   // pendant les étapes, on s'approche de la roue
  const g=roue.getContext('2d'),d=roue._d,x=mob?W/2:mix(W*.715,W*.985,gros),y=mob?mix(mix(V*.275,V*.315,sm(pl(p,T.pousse,T.arbre))),V*.035,gros):V*mix(.545,.5,gros),R0=mob?Math.min(W*.43,V*.225):Math.min(V*.372,W*.25),R=R0*mix(1,mob?1.9:2.14,gros)*(mob?mix(.9,1,sm(pl(p,T.pousse,T.arbre))):1);
  const u=(p-T.debut)/(T.fin-T.debut)*7,j=Math.max(0,Math.min(6,Math.floor(u+.14))),actif=u>=-.14&&p<T.fin,fini=sm(pl(p,T.fin-.01,T.fin+.05));
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  const entree=sort(pl(p,0,.05)),S=R/100*mix(.82,1,entree);
  /* les photos : le corps reste, le monde change */
  const nuit=sm(pl(p,T.pousse+.03,T.arbre)),dd=pl(p,T.geste,T.pousse);
  if(nuit<1&&dd<.1){const c=(calme?0:t/.62)+p*60,i=Math.floor(c)%8,z=1+.05*(1-sort((c%1)*1.6));g.save();g.globalAlpha=1-nuit;g.beginPath();g.arc(x,y,100*S,0,TAU);g.clip();lieu=i;g.fillStyle='#1a2436';g.fillRect(x-R*1.2,y-R*1.2,R*2.4,R*2.4);couvre(g,gestes[i],x,y,100*S,[.5,.5],z);g.restore()}
  if(nuit<1&&dd>0)duo(g,x,y,100*S,dd,nuit);
  const lu=dd>.05?DUOLUM.map(c=>c)[dd>.5?1:0]:LIEUX[lieu];
  for(let q=0;q<3;q++)lum[q]+=(lu[q]*(1-nuit)+[26,36,54][q]*nuit-lum[q])*.06;
  couronne(g,x,y,100*S+(mob?12:22),calme?0:t*.045,sm(pl(p,.015,.06))*(1-sm(pl(p,T.geste-.02,T.geste+.02))));
  /* l'arbre pousse depuis le centre du corps */
  const pousse=pl(p,T.pousse,T.arbre),vise=(mob?90:180)-AP-360,r0=sm(pl(p,T.pousse+.03,T.debut-.01));
  let rot=r0*vise;for(let i=1;i<7;i++)rot-=PAS*sm((u-i+.28)/.3);rot-=fini*(calme?0:(t%3600)*5);
  for(let i=0;i<7;i++){const o=p>=T.fin?1:sm((u-i+.27)/.25),net=i<6?1-sm((u-i-.73)/.25):1;if(nuit<=0)break;   // ouvert pile quand son texte arrive
    const a=(rot+PAS*i)*rad,co=Math.cos(a),si=Math.sin(a),X=x+(CP[0]*co-CP[1]*si)*S,Y=y+(CP[0]*si+CP[1]*co)*S;
    g.save();g.beginPath();for(const[m,n]of PETALE){const k=o>0?o:1,q=CP[0]+(m-CP[0])*k,v=CP[1]+(n-CP[1])*k;g.lineTo(x+(q*co-v*si)*S,y+(q*si+v*co)*S)}g.closePath();
    if(o>0){g.clip();g.globalAlpha=mix(mix(.38,1,net),1,fini);couvre(g,petales[i],X,Y,58*S,mob&&ETAPES[i][7]||ETAPES[i][5],mix(1.3,1,o)*((mob&&ETAPES[i][8])||ETAPES[i][6]||1))}else{g.globalAlpha=.06*nuit;g.fillStyle=creme;g.fill()}g.restore()}
  if(pousse>0){g.save();g.translate(x,y);g.rotate(rot*rad);g.scale(S,S);g.fillStyle=g.strokeStyle=creme;Arbre.dessine(g,pousse);g.restore()}
  /* textes */
  montre($('#t-histoire'),sm(pl(p,.01,.05))*(1-sm(pl(p,T.geste-.03,T.geste))),mix(40,0,entree)-60*sm(pl(p,T.geste-.03,T.geste)));
  {const k=sort(pl(p,.02,.085));chiffres.forEach(c=>{const v=Math.round(c.n*k)+c.s;if(c.e.textContent!==v)c.e.textContent=v});$('#t-histoire').style.setProperty('--trait',k)}
  {const o=sm(pl(dd,.25,.35))*(1-sm(pl(dd,.75,.83))),e=$('#t-duo');e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';e.style.transform=`translateY(${mix(34,0,sort(pl(dd,.25,.4)))}px)`}
  montre($('#t-intro'),sm(pl(p,T.pousse+.008,T.pousse+.034))*(1-sm(pl(p,T.debut-.035,T.debut-.018))),mix(40,0,sort(pl(p,T.pousse+.008,T.pousse+.04))));
  blocs.forEach((b,i)=>{const v=actif&&i===j,f=u-i,e=v?sm((f+.14)/.15):0,s=v?sm((f-(i<6?.74:.88))/.12):0;montre(b,e*(1-s),mix(44,0,sort((f+.14)/.3))-40*s)});
  montre($('#t-fin'),sm(pl(p,T.fin+.01,T.fin+.045)),mix(40,0,sort(pl(p,T.fin+.01,T.fin+.06))));
  $('#points').style.opacity=actif?1:0;$('#points').style.pointerEvents=actif?'auto':'none';points.forEach((b,i)=>b.classList.toggle('ici',actif&&i<=j));
  const n=Math.max(0,Math.min(6,Math.floor(u+.28))),av=n?ETAPES[n-1]:[,,,lueur(),'#0E1522'],ap=ETAPES[n],k=sm((u-n+.28)/.3);let c1=melange(av[3],ap[3],k),c2=melange(av[4],ap[4],k);if(fini>0){c1=melange(ETAPES[6][3],'#4a3fa5',fini);c2=melange(ETAPES[6][4],'#12113a',fini)}
  teinte.style.setProperty('--c1',c1);teinte.style.setProperty('--c2',c2);
  if(!menuOuvert&&roue.parentElement.parentElement.getBoundingClientRect().top<=44)teinter(c2);$('#nav').style.setProperty('--vn',c2)}
points.forEach((b,i)=>b.onclick=()=>{const s=$('#cercle');va(s.offsetTop+(s.offsetHeight-H)*(T.debut+(T.fin-T.debut)*(i+.4)/7))});

/* ───────── témoignages ───────── */
const TEMOINS=[["J'étais bloqué.","Bien plus optimiste.",3.3,[[0,"Avant de venir ici, j'étais bloqué."],[1.75,"Je procrastinais énormément."],[3.4,"Maintenant, je suis beaucoup plus optimiste pour l'avenir,"],[5.95,"pour moi-même,"],[7.1,"pour mes projets, pour ma santé."]]],
 ["Je tournais en rond.","Je pense à moi.",2.36,[[0,"Je tournais en rond."],[2.4,"Penser à moi,"],[4.5,"agir en fonction de mes envies"],[6.5,"et non plus agir en fonction des autres et m'oublier."]]],
 ["Dans la confusion.","Confiante.",1.35,[[0,"Dans une confusion."],[1.35,"Confiante."],[2.6,"J'ai vraiment travaillé sur la confiance en moi."],[6.1,"Je me sens confiante,"],[8.1,"et plein d'énergie aussi."]]],
 ["À côté de la plaque.","Posé.",5.5,[[0,"J'ai toujours eu l'impression d'être"],[4,"à côté de la plaque."],[5.55,"Maintenant, je me sens posé."],[8,"Je me sens bien."]]]];
$('#visages').innerHTML=TEMOINS.map((m,i)=>`<button class="visage" aria-pressed="false" aria-label="Écouter ce témoignage : ${m[0]} Puis : ${m[1]}"><video src="vid/tem${i+1}.mp4" poster="img/tem${i+1}.webp" muted loop playsinline preload="metadata"></video><span><i>${m[0]}</i><i>${m[1]}</i></span><em>Écouter</em></button>`).join('');
const visages=$$('.visage'),vus=new Set;let ouvert=null;
const etat=()=>visages.forEach(b=>{const v=$('video',b),o=b===ouvert;b.classList.toggle('ouvert',o);b.setAttribute('aria-pressed',o);v.muted=!o;if(vus.has(b)&&(!ouvert||o)&&!(calme&&!o))v.play().catch(()=>{});else v.pause();if(!o)$('em',b).textContent='Écouter'});
visages.forEach(b=>b.onclick=()=>{ouvert=ouvert===b?null:b;if(ouvert)$('video',b).currentTime=0;etat();if(mob&&ouvert)b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})});
$('#reperes').innerHTML=TEMOINS.map(()=>'<i></i>').join('');
const rail=$('#visages'),reperes=$$('#reperes i'),repere=()=>{const c=rail.scrollLeft+rail.clientWidth/2,k=visages.reduce((a,b,i)=>Math.abs(b.offsetLeft+b.offsetWidth/2-c)<Math.abs(visages[a].offsetLeft+visages[a].offsetWidth/2-c)?i:a,0);reperes.forEach((r,i)=>r.classList.toggle('ici',i===k))};
rail.addEventListener('scroll',repere,{passive:true});repere();
const guet=new IntersectionObserver(es=>{es.forEach(e=>{e.isIntersecting?vus.add(e.target):vus.delete(e.target);if(!e.isIntersecting&&e.target===ouvert)ouvert=null});etat()},{threshold:.15});visages.forEach(b=>guet.observe(b));
const temoins=()=>visages.forEach((b,i)=>{if(!vus.has(b))return;const t=$('video',b).currentTime,m=TEMOINS[i];b.classList.toggle('apres',t>=m[2]);if(b===ouvert){const s=m[3].findLast(s=>t>=s[0]);if(s)$('em',b).textContent=s[1]}});
const bande=$('#bande div');bande.innerHTML=['stage2','stage1','groupe','stage3','stage5','stage4','stage6','duo'].map(s=>`<img src="img/${s}.webp" alt="" loading="lazy">`).join('');

/* ───────── stages ───────── */
const STAGES=[['Sport 100 % naturel','Ténérife, 4 jours','31 déc. 2026 au 3 janv. 2027','stage3'],['Detox Reset','Ténérife, 7 jours','Octobre et novembre 2027','purifier'],['Ayurveda x Fruits','Inde, 10 personnes','13 nov. au 7 déc. 2027','recharger'],['Électrochoc','Ténérife, 10 places','Prochaines dates à venir','nuit'],['Vitality Experience','Ténérife, 6 jours','Prochaines dates à venir','stage2']];
$('#liste').innerHTML=STAGES.map(s=>`<li><a href="https://www.myriametjacky.com/presentiel"><img src="img/${s[3]}.webp" alt="" loading="lazy"><b>${s[0]}</b><span>${s[1]}</span><time>${s[2]}</time></a></li>`).join('');
const loupe=$('#loupe');loupe.innerHTML=STAGES.map(s=>`<img src="img/${s[3]}.webp" alt="" loading="lazy">`).join('');let lx=0,ly=0,survol=-1;
$$('#liste a').forEach((a,i)=>{a.onpointerenter=e=>{if(e.pointerType!=='mouse')return;if(survol<0){lx=e.clientX;ly=e.clientY}survol=i;loupe.style.clipPath='circle(50% at 50% 50%)';$$('img',loupe).forEach((m,k)=>m.classList.toggle('ici',k===i))};a.onpointerleave=()=>{survol=-1;loupe.style.clipPath='circle(0% at 50% 50%)'}});

/* ───────── barre, menu, liens ───────── */
const rangs_=$$('#liste a');const rangee=()=>{if(!mob)return;const r=$('#liste').getBoundingClientRect();if(r.bottom<0||r.top>H)return;let k=-1,m=1e9;rangs_.forEach((a,i)=>{const b=a.getBoundingClientRect(),d=Math.abs(b.top+b.height/2-V*.5);if(d<m){m=d;k=i}});rangs_.forEach((a,i)=>a.classList.toggle('ici',i===k))};
const nav=$('#nav'),menu=$('#menu'),burger=$('#burger'),zones=$$('[data-nav]');let dernier=0;
let menuOuvert=false;
const bascule=o=>{if(o===menuOuvert)return;menuOuvert=o;menu.classList.toggle('la',o);menu.inert=!o;document.documentElement.classList.toggle('fige',o);burger.setAttribute('aria-expanded',o);burger.textContent=o?'Fermer':'Menu';o?lenis?.stop():lenis?.start()},ferme=()=>bascule(false);
burger.onclick=()=>bascule(!menuOuvert);matchMedia('(min-width:1181px)').addEventListener('change',ferme);
addEventListener('keydown',e=>{if(e.key==='Escape')ferme()});
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{const c=$(a.getAttribute('href'));if(!c)return;e.preventDefault();ferme();va(c.getBoundingClientRect().top+scrollY)});
$('#lettre').onsubmit=e=>{e.preventDefault();$('#lettre [role=status]').textContent="Merci. L'inscription sera branchée sur le vrai site."};

/* ───────── boucle ───────── */
const S={};for(const i of['accueil','cest','avant','cercle','temoins','mentorat','projets','fin'])S[i]=$('#'+i);
/* ───────── CE QU'EST RAW ADVENTURE : trois forces qui n'en font qu'une ───────── */
const forces=[1,2,3].map(i=>charge('force'+i)),alC=$('#alliance'),tQuoi=$('#quoi'),tForces=$('#forces'),tTout=$('#tout');
function alliance(p,t){const g=alC.getContext('2d'),d=alC._d;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  const a=sm(pl(p,.17,.36)),c=sm(pl(p,.62,.76)),f=sm(pl(p,.74,.86)),o=pl(p,.83,.95),m=parseFloat(getComputedStyle(tForces).paddingLeft),col=(W-2*m)/3;
  const dep=mob?[[.12,.13,.15],[.93,.2,.21],[.2,.9,.24]]:[[.07,.3,.12],[.93,.22,.155],[.84,.9,.11]],cx=W/2,cy=mob?V*.36:V*.385,rf=mob?Math.min(W*.3,V*.17):V*.2;
  g.globalCompositeOperation='multiply';
  for(let i=0;i<3;i++){const[u,v,w]=dep[i],sw=calme?0:Math.sin(t*.5+i*2)*9,lx=mob?m+W*.135:m+col*(i+.5),ly=mob?V*(.3+.225*i):V*.43,lr=mob?Math.min(W*.135,V*.085):Math.min(V*.195,col*.36);
    let X=mix(W*u,lx,a),Y=mix(V*v+sw*(1-a),ly,a),r=mix((mob?W:V)*w*(mob?1:1.35),lr,a);
    const an=(-150+120*i+90*c+60*f)*rad,e=rf*.62*(1-f);X=mix(X,cx+Math.cos(an)*e,c);Y=mix(Y,cy+Math.sin(an)*e,c);r=mix(r,rf*1.056,c);
    g.save();g.globalAlpha=i?mix(1,.55,f):1;g.beginPath();g.arc(X,Y,r,0,TAU);g.clip();couvre(g,forces[i],X,Y,r);g.restore()}
  g.globalCompositeOperation='source-over';
  if(o>0){const S=rf/100,k=sort(o),rot=(-60*(1-k)+(calme?0:t*4))*rad;g.fillStyle='#fff';for(let i=0;i<7;i++){const w=rot+PAS*i*rad,co=Math.cos(w),si=Math.sin(w),l=sort(pl(o,i*.05,.7+i*.05));if(l<=0)continue;g.beginPath();for(const[M,N]of PETALE){const q=CP[0]+(M-CP[0])*l,v=CP[1]+(N-CP[1])*l;g.lineTo(cx+(q*co-v*si)*S,cy+(q*si+v*co)*S)}g.closePath();g.fill()}}
  const z1=1-sm(pl(p,.13,.22));tQuoi.style.opacity=z1;tQuoi.style.visibility=z1>.01?'visible':'hidden';tQuoi.style.transform=`translateY(${-50*(1-z1)}px)`;
  const z2=sm(pl(p,.27,.36))*(1-sm(pl(p,.59,.65)));tForces.style.opacity=z2;tForces.style.visibility=z2>.01?'visible':'hidden';tForces.style.transform=`translateY(${mix(30,0,sort(pl(p,.27,.4)))}px)`;
  const z3=sm(pl(p,.82,.92));tTout.style.opacity=z3;tTout.style.visibility=z3>.01?'visible':'hidden';tTout.style.transform=`translateY(${mix(34,0,z3)}px)`}
const dits=$$('#dits p'),jc=$('#calme'),anneau=$('.portrait i'),soir=$('#soir'),hero=$('#hero'),murC=$('#mur'),appel=$('.appel');
/* ───────── LA FIN : on recule, l'image n'était qu'une photo parmi toutes les autres ───────── */
const TUILES=[[0,0,192],[192,0,320],[512,0,320],[832,0,180],[1012,0,320],[1332,0,320],[1652,0,320],[1972,0,320],[2292,0,320],[2612,0,320],[0,240,320],[320,240,320],[640,240,320],[960,240,320],[1280,240,320],[1600,240,360],[1960,240,320],[2280,240,240],[2520,240,320],[0,480,360],[360,480,360],[720,480,179],[899,480,160],[1059,480,180],[1239,480,320],[1559,480,320],[1879,480,160],[2039,480,161],[2200,480,180],[2380,480,360],[2740,480,160],[0,720,360],[360,720,180],[540,720,320],[860,720,360],[1220,720,159],[1379,720,180],[1559,720,320],[1879,720,360],[2239,720,180],[2419,720,180],[2599,720,320],[0,960,320],[320,960,360],[680,960,160],[840,960,360],[1200,960,180],[1380,960,320],[1700,960,180],[1880,960,320],[2200,960,180],[2380,960,179],[2559,960,320],[0,1200,320],[320,1200,320],[640,1200,179],[819,1200,360],[1179,1200,180],[1359,1200,160],[1519,1200,180],[1699,1200,320],[2019,1200,180],[2199,1200,320],[2519,1200,320],[0,1440,320],[320,1440,320],[640,1440,320],[960,1440,320],[1280,1440,359],[1639,1440,180],[1819,1440,360],[2179,1440,180],[2359,1440,180],[2539,1440,360],[0,1680,180],[180,1680,160],[340,1680,180],[520,1680,180],[700,1680,296],[996,1680,320],[1316,1680,240],[1556,1680,321],[1877,1680,360],[2237,1680,320],[2557,1680,320],[0,1920,320],[320,1920,180],[500,1920,320],[820,1920,320],[1140,1920,180],[1320,1920,320],[1640,1920,320],[1960,1920,320],[2280,1920,321],[2601,1920,180],[2781,1920,160],[0,2160,360],[360,2160,320],[680,2160,321],[1001,2160,180],[1181,2160,320],[1501,2160,180],[1681,2160,321],[2002,2160,320],[2322,2160,359],[2681,2160,360],[0,2400,320],[320,2400,360],[680,2400,179],[859,2400,180],[1039,2400,320],[1359,2400,320],[1679,2400,320],[1999,2400,360],[2359,2400,320],[2679,2400,360],[0,2640,320],[320,2640,330],[650,2640,320],[970,2640,180],[1150,2640,320],[1470,2640,320],[1790,2640,321]],planche=charge('mur'),affiche=charge('soir');let rangs=null;
const prepare=()=>{const n=mob?9:7,v=mob?7:5.4,h=H/v,gap=mob?6:9,large=W/2+170,melange=i=>(i*47+11)%TUILES.length;let k=0;rangs=[];
  for(let r=0;r<n;r++){const c=r-(n-1)/2,L=[];const pose=(x,sens)=>{while(sens>0?x<large:x>-large){const t=TUILES[melange(k++)],w=t[2]/240*h;L.push([sens>0?x:x-w,w,t]);x+=sens*(w+gap)}};
    if(c===0){const w=h*W/H;L.push([-w/2,w,null]);pose(w/2+gap,1);pose(-w/2-gap,-1)}else{const d=((r*97)%140)-70;pose(d,1);pose(d-gap,-1)}
    rangs.push({y:c*(h+gap)-h/2,h,L,sens:r%2?1:-1})}};
function mur(p,t){const g=murC.getContext('2d'),d=murC._d;if(!rangs)prepare();const z=1-sm(pl(p,.04,.6)),S=Math.exp(Math.log(H/rangs[0].h)*z),sway=(calme?0:Math.sin(t*.16)*70)*(1-z)**3+(p-.6)*110*(1-z);
  g.setTransform(d,0,0,d,0,0);g.fillStyle='#0E1522';g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.scale(S,S);const X=W/2/S,Y=H/2/S,R=8*(1-z);
  for(const r of rangs){if(r.y>Y||r.y+r.h<-Y)continue;for(const[x0,w,q]of r.L){const x=x0+sway*r.sens;if(x>X||x+w<-X)continue;
    g.save();if(R>.3){g.beginPath();g.roundRect?g.roundRect(x,r.y,w,r.h,R):g.rect(x,r.y,w,r.h);g.clip()}
    if(q){if(planche.naturalWidth)g.drawImage(planche,q[0]+1,q[1]+1,q[2]-2,238,x,r.y,w+.5,r.h+.5)}
    else{const v=soir.readyState>=2,m=v?soir:affiche,a=v?soir.videoWidth:m.naturalWidth,b=v?soir.videoHeight:m.naturalHeight;if(a){const s=Math.max(w/a,r.h/b),l=w/s,o=r.h/s;g.drawImage(m,(a-l)/2,(b-o)/2,l,o,x,r.y,w,r.h)}}
    g.restore()}}
  g.restore();
  const o=sm(pl(p,.5,.7));if(o>0){g.fillStyle=`rgba(14,21,34,${.5*o})`;g.fillRect(0,0,W,H);const f=g.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W*.42,H*.5));f.addColorStop(0,`rgba(14,21,34,${.62*o})`);f.addColorStop(1,'rgba(14,21,34,0)');g.fillStyle=f;g.fillRect(0,0,W,H)}
  const a=pl(p,.6,.82);if(a>0){const s=(mob?Math.min(W*.17,V*.085):Math.min(V*.115,W*.07))/100;g.translate(W/2,mob?V*.31:V*.295);g.rotate(((calme?0:t*5)-120*(1-sort(a)))*rad);g.scale(s,s);g.fillStyle=g.strokeStyle='#fff';Arbre.dessine(g,a)}}
let pret=false;
const fond=$('meta[name=theme-color]');let ton='';
const teinter=c=>{if(c!==ton){ton=c;fond.content=c}};
const TONS={accueil:p=>p>.16?'#ffffff':'#23272b',cest:()=>'#ffffff',avant:p=>p>.68?'#5d95d3':'#2c2f34',temoins:()=>'#ffffff',stages:()=>'#ffffff',mentorat:()=>'#3d352c',projets:p=>p>.5?'#5c5b33':'#3f86c9',fin:()=>'#0E1522',pied:()=>'#0E1522'};
const av=(e,f)=>{const r=e.getBoundingClientRect();if(r.bottom<-50||r.top>H+50)return;f(cl(-r.top/Math.max(1,r.height-H)),r)};
const joue=(v,on)=>{if(on&&v.paused)v.play().catch(()=>{});else if(!on&&!v.paused)v.pause()};
function image(n){
  const t=n/1000;lenis?.raf(n);
  if(pret){
    let heroVu=false;
    av(S.accueil,p=>{heroVu=true;const q=sm(pl(p,.06,.66)),c=cible;
      cadre.style.width=mix(W,c.w,q)+'px';cadre.style.height=mix(H,c.h,q)+'px';cadre.style.transform=`translate3d(${c.x*q}px,${c.y*q}px,0)`;cadre.style.borderRadius=mix(0,Math.min(c.h/2,99),sm(pl(q,0,.35)))*(1+2*(1-q))+'px';cadre.style.setProperty('--ombre',1-sm(pl(p,.02,.2)));
      bas.style.transform=`translateY(${-pl(p,0,.24)*H*.1}px)`;bas.style.opacity=1-sm(pl(p,.03,.17));bas.style.visibility=p>.18?'hidden':'visible';
      mots.forEach((m,i)=>{const o=sm(pl(p,.34+i*.021,.46+i*.021));m.style.opacity=o;if(m.tagName==='B')m.style.clipPath=`inset(0 ${50*(1-o)}% round 99px)`});
      const o=sm(pl(p,.72,.84));suite.style.opacity=o;suite.style.transform=`translateY(${24*(1-o)}px)`;S.accueil.dataset.nav=p>.16?'clair':'sombre'});
    joue(hero,heroVu);
    av(S.cest,p=>alliance(p,t));
    av(S.avant,p=>{souris.x+=(souris.X-souris.x)*.09;souris.y+=(souris.Y-souris.y)*.09;const onde=pl(p,.55,.83);souris.r+=((souris.v&&onde<=0&&p>.01?.2:0)-souris.r)*.05;
      gris.peint({p:onde<=0?-9:mix(.02,2.6,onde**2),t,m:souris.r<.004?-9:souris.r,s:[souris.x,souris.y],za:mix(1.28,1,sm(p/.9)),zb:mix(1.28,1,sm(p/.9)),fin:pl(p,.8,.88)});
      dits.forEach((d,i)=>{if(i<3){const a=.02+i*.175,e=sm(pl(p,a,a+.045)),s=sm(pl(p,a+.125,a+.17));d.style.opacity=e*(1-s);d.style.transform=`scale(${mix(.94,1.04,pl(p,a,a+.17))})`}else{const e=sm(pl(p,.74,.84));d.style.opacity=e;d.style.transform=`translateY(${40*(1-sort(pl(p,.74,.88)))}px)`}})});
    av(S.cercle,p=>cercle(p,t));
    {const r=$('#bande').getBoundingClientRect();if(r.bottom>0&&r.top<H){const k=cl((H-r.top)/(H+r.height));bande.style.transform=`translate3d(${-k*Math.max(0,bande.scrollWidth-W)}px,0,0)`}}
    temoins();rangee();
    if(survol>=0||lx){lx+=((souris.px??0)-lx)*.12;ly+=((souris.py??0)-ly)*.12;loupe.style.transform=`translate3d(${lx-loupe.offsetWidth/2}px,${ly-loupe.offsetHeight/2}px,0)`}
    av(S.mentorat,p=>{const b=jc.parentElement,w=b.clientWidth,h=b.clientHeight,k=sm(pl(p,.1,.78)),r=k*Math.hypot(Math.max(w/2),h*.62)*1.03;jc.style.clipPath=`circle(${r}px at 50% 38%)`;anneau.style.width=anneau.style.height=2*r+'px';anneau.style.opacity=k>0&&k<1?1:0});
    av(S.projets,p=>{const k=pl(p,.12,.82);vert.peint({p:k<=0?-9:mix(.02,2.6,k**2),t,m:-9,za:mix(1.18,1,p),zb:mix(1.18,1,p),fin:pl(p,.75,.85)})});
    let soirVu=false;av(S.fin,p=>{soirVu=true;mur(p,t);const o=sm(pl(p,.72,.86));appel.style.opacity=o;appel.style.pointerEvents=o>.5?'auto':'none';appel.style.transform=`translateY(${36*(1-o)}px)`});joue(soir,soirVu);
    $('#titre2').classList.toggle('vu',$('#titre2').getBoundingClientRect().top<H*.96);
    /* barre */
    let th='sombre',ou='';for(const e of zones){const r=e.getBoundingClientRect();if(r.top<=44&&r.bottom>44){th=e.dataset.nav;ou=e.id;if(TONS[e.id]&&!menuOuvert)teinter(TONS[e.id](cl(-r.top/Math.max(1,r.height-H))))}}nav.classList.toggle('sur-clair',th==='clair'&&!menuOuvert);nav.classList.toggle('sur-roue',ou==='cercle'&&!menuOuvert);
    const y=scrollY;if(Math.abs(y-dernier)>6){nav.classList.toggle('cachee',y>dernier&&y>60&&!menuOuvert);dernier=y}
  }
  requestAnimationFrame(image)}

/* ───────── départ ───────── */
const redim=()=>{const a=W;ajuste();if(a!==W||!roue._d||Math.abs(roue.height/roue._d-H)>120){gris.taille();vert.taille();toile(roue,mob?2:1.6);toile(murC,1.6);toile(alC,mob?2:1.6);rangs=null;if(document.body.classList.contains('charge'))toile($('#decoupe'))}};
addEventListener('resize',redim);
const demarre=()=>{document.body.classList.remove('charge');lenis?.start();pret=true;if(location.hash&&location.hash.length>1&&$(location.hash))scrollTo(0,$(location.hash).getBoundingClientRect().top+scrollY)};
hero.poster=mob?'img/hero-m.webp':'img/hero.webp';hero.src=mob?'vid/hero-m.mp4':'vid/hero.mp4';   // une seule des deux est téléchargée
if(hero.readyState>=3)livre();else{hero.addEventListener('canplay',livre,{once:true});setTimeout(livre,2200)}
Promise.all([document.fonts.load('700 40px Manrope'),document.fonts.load('400 13px Plex')]).catch(()=>{}).then(()=>{redim();scrollTo(0,0);requestAnimationFrame(image);
  if(calme||location.hash.length>1){hero.play().catch(()=>{});demarre()}else{lenis?.stop();ouverture(hero,demarre)}});
}
