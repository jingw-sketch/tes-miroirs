/* Dévoilement progressif : au lieu de tout montrer d'un coup, la page se lit carte après carte.
   - Decouvre.suite(blocs, {cle, titres}) : le 1er bloc est visible, les suivants arrivent un par un,
     cachés derrière une « carte à retourner ». Chaque carte retournée : animation, étoiles, son et vibration (fx.js).
   - Decouvre.cartes(lignes, {cle, mot}) : dans un bloc, une liste devient des cartes à toucher une à une.
   - Ce qui a déjà été découvert est retenu (clé decouvre-v1), pour ne pas tout refaire à chaque visite.
   Rien n'est envoyé nulle part : tout reste sur l'appareil. */
(()=>{
const K='decouvre-v1';
const LS=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return {}}};
const vu=(c,v)=>{if(!c)return 0;const o=LS();if(v===undefined)return o[c]||0;if(v>(o[c]||0)){o[c]=v;try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}return v};
const calme=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/* sons et vibrations : ceux de l'app (fx.js), même depuis un outil ouvert dans l'app */
const FXo=()=>{try{if(parent&&parent!==window&&parent.FX)return parent.FX}catch(e){}return window.FX||null};
const son=k=>{const f=FXo();if(f)try{f[k](null)}catch(e){}};
const ICO=['✦','☾','✧','❋','◈','✺','❂','✶'];
const COUL=['#e9603f','#7fd1c8','#f2c14e','#6b5aa6','#2f8f62','#d6719a'];

const css=`
.dc-barre{position:relative;z-index:5;display:flex;align-items:center;gap:10px;padding:10px 14px;margin:0 0 14px;
 background:rgba(15,76,74,.96);color:#eef6f4;font:600 14.5px/1.2 Figtree,system-ui,sans-serif;border-radius:0 0 16px 16px;box-shadow:0 6px 18px -10px #0007}
.dc-barre.dc-colle{position:sticky;top:0;z-index:30}
.dc-barre .dc-et{display:flex;gap:3px;flex-wrap:wrap;flex:1;font-size:17px;letter-spacing:1px}
.dc-barre .dc-et i{font-style:normal;color:#ffffff40;transition:color .3s,transform .3s}
.dc-barre .dc-et i.on{color:#f2c14e;text-shadow:0 0 8px #f2c14e88}
.dc-barre .dc-et i.pop{animation:dcPop .6s ease}
.dc-barre .dc-n{white-space:nowrap}
.dc-barre button{background:none;border:0;color:#cfe3df;font:500 13px Figtree,system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:6px 0;min-height:36px}
.dc-carte{position:relative;display:block;width:calc(100% - 2*max(5vw,16px));max-width:720px;margin:18px auto 36px;padding:26px 22px 24px;border:0;border-radius:22px;cursor:pointer;text-align:center;
 color:#fff;background:radial-gradient(120% 90% at 50% 0%,#2c6f6b 0%,#0f4c4a 55%,#0b3534 100%);font-family:Figtree,system-ui,sans-serif;
 box-shadow:0 10px 0 -4px #0f4c4a99,0 20px 0 -9px #0f4c4a55,0 18px 40px -18px #000a;transform-origin:50% 50%;transition:transform .22s ease-in,opacity .22s;-webkit-tap-highlight-color:transparent}
.dc-carte.dc-in,.dc-fin.dc-in{width:100%;margin-left:0;margin-right:0}
.dc-carte:active{transform:scale(.98)}
.dc-carte .dc-ico{display:grid;place-items:center;width:62px;height:62px;margin:0 auto 10px;border-radius:50%;font-size:30px;color:#f2c14e;background:#ffffff14;border:1px solid #ffffff30;animation:dcBat 2.4s ease-in-out infinite}
.dc-carte .dc-num{display:block;font-size:12.5px;letter-spacing:.12em;text-transform:uppercase;color:#9fd8cf;font-weight:700}
.dc-carte .dc-t{display:block;margin:6px 0 6px;font:600 22px/1.15 Literata,Georgia,serif}
.dc-carte .dc-p{display:block;font-size:15px;color:#d6ebe7;line-height:1.45}
.dc-carte .dc-go{display:inline-flex;align-items:center;gap:8px;margin-top:16px;min-height:48px;padding:0 24px;border-radius:999px;background:#e9603f;color:#fff;font:700 16px Figtree,system-ui,sans-serif;box-shadow:0 6px 16px -6px #e9603f}
.dc-carte .dc-reste{display:block;margin-top:12px;font-size:12.5px;color:#9fd8cf}
.dc-carte.flip{transform:perspective(900px) rotateY(90deg) scale(.96);opacity:.4}
.dc-apparait{animation:dcIn .55s cubic-bezier(.2,.8,.3,1.2)}
.dc-cache{display:none!important}
.dc-fin{max-width:720px;margin:10px auto 30px;padding:20px;border-radius:20px;text-align:center;background:linear-gradient(135deg,#fff4e0,#fde3da);color:#5a2a14;font:600 16px/1.45 Figtree,system-ui,sans-serif;width:calc(100% - 2*max(5vw,16px))}
.dc-fin b{display:block;font:600 21px Literata,Georgia,serif;margin-bottom:4px;color:#3a1a0a}
.dc-pluie{position:fixed;inset:0;pointer-events:none;z-index:99}
.dc-pluie i{position:absolute;border-radius:50%;animation:dcVole .9s cubic-bezier(.2,.7,.3,1) forwards}
.dc-ferme{cursor:pointer;position:relative}
.dc-ferme>.dc-sec{display:none!important}
.dc-ferme::after{content:'✦ Retourner';display:block;font:700 13px Figtree,system-ui,sans-serif;color:#e9603f;margin-top:6px}
tr.dc-ferme::after{grid-column:1/-1}
@media(max-width:600px){.dc-grille{display:grid!important;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
 .dc-grille>*{display:block!important;margin:0!important;border:0!important;grid-column:1/-1;padding:10px 0!important}
 .dc-grille>.dc-ferme{grid-column:auto;padding:14px 10px!important;border-radius:16px;text-align:center;background:linear-gradient(160deg,#ffffff,#f1ede6);box-shadow:0 1px 0 #0001,0 8px 18px -12px #0006;outline:1px solid #0000000f}
 .dc-grille>*>*{display:block!important;padding:1px 0!important;border:0!important}
 .dc-grille>.dc-ferme>.dc-sec{display:none!important}
 .dc-grille>.dc-ferme:active{transform:scale(.97)}}
.dc-ouvre{animation:dcIn .45s ease}
.dc-modif{display:inline-flex;align-items:center;min-height:44px;margin:8px 0;padding:0 18px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:600 15px Figtree,system-ui,sans-serif;cursor:pointer;opacity:.9}
.dc-compte{font:600 14px Figtree,system-ui,sans-serif;color:#e9603f;margin:6px 0 4px}
@keyframes dcIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
@keyframes dcBat{0%,100%{transform:scale(1);box-shadow:0 0 0 0 #f2c14e00}50%{transform:scale(1.06);box-shadow:0 0 0 8px #f2c14e22}}
@keyframes dcPop{0%{transform:scale(1)}40%{transform:scale(1.8) rotate(20deg)}100%{transform:scale(1)}}
@keyframes dcVole{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
@media(prefers-reduced-motion:reduce){.dc-carte,.dc-carte .dc-ico,.dc-apparait,.dc-ouvre{animation:none!important;transition:none!important}}`;
function style(d){if(d.getElementById('dcStyle'))return;const s=d.createElement('style');s.id='dcStyle';s.textContent=css;d.head.appendChild(s)}

function pluie(el,n){if(calme()||!el)return;const d=el.ownerDocument,r=el.getBoundingClientRect(),w=d.createElement('div');w.className='dc-pluie';w.setAttribute('aria-hidden','true');
 const x0=r.left+r.width/2,y0=r.top+Math.min(r.height/2,120);
 for(let i=0;i<(n||18);i++){const p=d.createElement('i'),a=Math.PI*2*i/(n||18)+Math.random()*.5,v=60+Math.random()*110,sz=5+Math.random()*7;
  p.style.cssText=`left:${x0}px;top:${y0}px;width:${sz}px;height:${sz}px;background:${COUL[i%COUL.length]};--dx:${Math.cos(a)*v}px;--dy:${Math.sin(a)*v}px`;w.appendChild(p)}
 d.body.appendChild(w);setTimeout(()=>w.remove(),1000)}

const titreDe=(b,i)=>{if(b.dataset.dcT)return b.dataset.dcT;const h=b.classList.contains('dc-part')?b.querySelector('h3,h2'):b.querySelector('h2');const t=h&&h.textContent.trim();return t&&t.length<70?t:(i===1?'Ton portrait en quelques mots':'La suite de ta lecture')};
const TXT=['Une nouvelle facette de toi t’attend.','Retourne la carte : un détail qui en dit long sur toi.','Encore un pas de plus vers toi.','Ce que ton miroir a gardé pour la fin.'];
const texteDe=(b,i)=>{const t=titreDe(b,i);if(/^avec /i.test(t))return 'Ce qui apparaît quand ce miroir rencontre tes autres outils.';if(/symbole/i.test(t))return 'Ce que tes miroirs symboliques ajoutent à ce portrait.';
 if(/jour/i.test(t))return 'Ce que cette journée t’apporte, à toi.';if(/année|cycle|saison/i.test(t))return 'Où tu en es dans ton grand cycle.';return TXT[i%TXT.length]};

/* blocs : éléments dans l'ordre de lecture. opts : cle (mémoire), titres[] et textes[] (facultatifs), barre (élément avant lequel poser la barre), fin (texte final) */
function suite(blocs,opts){opts=opts||{};blocs=[...blocs].filter(Boolean);if(blocs.length<2)return null;const d=blocs[0].ownerDocument;style(d);
 const N=blocs.length;let n=Math.max(1,Math.min(N,vu(opts.cle)||1)),carte=null;
 const bar=d.createElement('div');bar.className='dc-barre';bar.setAttribute('role','status');
 (opts.barre||blocs[0]).before(bar);
 const majBar=pop=>{bar.classList.toggle('dc-colle',opts.colle!==false&&n<N);bar.innerHTML=`<span class="dc-et" aria-hidden="true">${blocs.map((_,i)=>`<i class="${i<n?'on':''}${pop&&i===n-1?' pop':''}">✦</i>`).join('')}</span><span class="dc-n">${n<N?`${n} / ${N} découvertes`:'Tout découvert ✓'}</span>${n<N?'<button type="button">Tout afficher</button>':''}`;
  const t=bar.querySelector('button');if(t)t.onclick=()=>{while(n<N)ouvrir(true);majBar(false);fin(false)}};
 function poseCarte(){if(carte)carte.remove();carte=null;if(n>=N)return;const b=blocs[n],i=n;
  carte=d.createElement('button');carte.type='button';carte.className='dc-carte';
  const t=(opts.titres&&opts.titres[i])||titreDe(b,i),p=(opts.textes&&opts.textes[i])||texteDe(b,i);
  carte.innerHTML=`<span class="dc-ico" aria-hidden="true">${ICO[i%ICO.length]}</span><span class="dc-num">Carte ${i+1} sur ${N}</span><span class="dc-t">${t}</span><span class="dc-p">${p}</span><span class="dc-go">Retourner la carte</span>${N-i>1?`<span class="dc-reste">Encore ${N-i-1} carte${N-i-1>1?'s':''} après celle-ci</span>`:'<span class="dc-reste">La dernière carte</span>'}`;
  b.before(carte);if(carte.parentElement.getBoundingClientRect().width<innerWidth-60)carte.classList.add('dc-in');carte.onclick=()=>{const c=carte;c.classList.add('flip');pluie(c,22);son('pas');setTimeout(()=>{ouvrir(false);majBar(true);
   const nb=blocs[n-1];try{nb.scrollIntoView({behavior:calme()?'auto':'smooth',block:'start'})}catch(e){}
   if(n>=N)fin(true)},calme()?0:230)}}
 function ouvrir(vite){const b=blocs[n];b.classList.remove('dc-cache');if(!vite){b.classList.remove('dc-apparait');void b.offsetWidth;b.classList.add('dc-apparait')}n++;vu(opts.cle,n);poseCarte()}
 function fin(fete){if(d.querySelector('.dc-fin')||!opts.fin){if(fete)son('bravo');return}const f=d.createElement('div');f.className='dc-fin';f.innerHTML=opts.fin;blocs[N-1].after(f);if(f.parentElement.getBoundingClientRect().width<innerWidth-60)f.classList.add('dc-in');if(fete){son('bravo');pluie(f,30)}}
 blocs.forEach((b,i)=>{b.classList.toggle('dc-cache',i>=n);b.style.scrollMarginTop='62px'});
 majBar(false);poseCarte();
 return {tout(){while(n<N)ouvrir(true);majBar(false)},
  detruire(){bar.remove();if(carte)carte.remove();const f=d.querySelector('.dc-fin');if(f)f.remove();blocs.forEach(b=>b.classList.remove('dc-cache','dc-apparait'))}}}

/* mode automatique pour un outil : dès que la zone de résultat est visible, on la découpe en cartes.
   o.zone : sélecteur de la zone ; o.blocs(zone) : les blocs (par défaut, ses enfants directs visibles) ;
   o.formulaire : sélecteur du formulaire de naissance à ranger derrière un bouton quand les données sont déjà là ;
   o.apres(zone) : appelée après la mise en cartes (pour les tuiles à retourner). */
const visible=e=>!!(e&&!e.hidden&&e.getClientRects().length);
function auto(o){let inst=null,z0=null;
 const blocsDe=z=>(o.blocs?o.blocs(z):[...z.children]).filter(b=>!b.hidden&&!b.classList.contains('dc-barre')&&!b.classList.contains('dc-carte')&&!b.classList.contains('dc-fin')&&b.textContent.trim().length>15&&getComputedStyle(b).display!=='none');
 rangeForm(o.formulaire);
 let B0=[];
 const tick=()=>{const z=document.querySelector(o.zone);
  if(inst&&(!visible(z)||z!==z0||B0.some(b=>!b.isConnected))){inst.detruire();inst=null}
  if(!inst&&visible(z)){const B=o.decoupe===false?blocsDe(z):[].concat(...blocsDe(z).map(decoupe));B0=B;if(B.length>=2){z0=z;inst=suite(B,{cle:o.cle,textes:o.textes,titres:o.titres,barre:o.barre?document.querySelector(o.barre):null,fin:o.fin||'<b>Tu as tout découvert ✨</b>Tu peux revenir à ton parcours : chaque outil ajoute une pièce à ta lettre.'});if(o.apres)try{o.apres(z)}catch(e){}}}};
 setInterval(tick,500);setTimeout(tick,60)}
/* un long texte avec plusieurs intertitres (h3) devient plusieurs cartes */
function decoupe(b){const tous=[b,...b.querySelectorAll('*')].filter(e=>!e.closest('details,.dc-part'));let c=tous.find(e=>[...e.children].filter(x=>x.tagName==='H3').length>=2),parP=false;
 if(!c){c=tous.find(e=>[...e.children].filter(x=>x.tagName==='P').length>=4);parP=true}
 if(!c||c.textContent.length<(parP?1000:900))return [b];const parts=[];let cur=null,lg=0;
 [...c.childNodes].forEach(n=>{const coupe=parP?(n.nodeType===1&&n.tagName==='P'&&lg>350&&parts.length<6):(n.nodeType===1&&n.tagName==='H3');
  if(coupe||!cur){cur=document.createElement('div');cur.className='dc-part';parts.push(cur);lg=0;
   if(parP&&parts.length>1){const t=n.textContent.trim().split(/(?<=[.:!?])\s/)[0];cur.dataset.dcT=t.length>64?t.slice(0,60).replace(/\s\S*$/,'')+'…':t}}
  cur.appendChild(n);lg+=(n.textContent||'').length});
 parts.forEach(p=>c.appendChild(p));
 /* ce qui précède le texte découpé reste dans la 1re carte */
 const out=parts.filter(p=>p.textContent.trim().length>15);if(out.length<2)return [b];
 if(c===b)return out;
 /* le bloc garde son début (titre, intro) avec la 1re partie ; les autres parties deviennent des cartes */
 return [b,...out.slice(1)]}
function rangeForm(sel){if(!sel)return;let ok=false;try{const p=JSON.parse(localStorage.getItem('app-profil-v1')||'null');ok=!!(p&&p.bd)}catch(e){}
 const f=document.querySelector(sel);if(!ok||!f)return;f.hidden=true;const b=document.createElement('button');b.type='button';b.className='dc-modif';b.textContent='Modifier mes données de naissance';f.before(b);b.onclick=()=>{f.hidden=false;b.remove()}}

/* lignes : éléments à retourner un par un. tete(l) : les enfants qui restent visibles (le reste est caché). */
function cartes(lignes,opts){opts=opts||{};lignes=[...lignes];if(lignes.length<3)return;const d=lignes[0].ownerDocument;style(d);
 const ck=opts.cle&&('c:'+opts.cle),dej=ck?vu(ck):0;let ouv=0;
 if(opts.grille!==false&&lignes[0].parentElement)lignes[0].parentElement.classList.add('dc-grille');
 const cpt=d.createElement('p');cpt.className='dc-compte';(opts.compteAvant||lignes[0].closest('table')||lignes[0]).before(cpt);
 const maj=()=>{cpt.textContent=ouv<lignes.length?`${ouv} / ${lignes.length} ${opts.mot||'cartes'} retournées · touche-les une à une`:`Toutes tes ${opts.mot||'cartes'} sont retournées ✓`};
 lignes.forEach((l,i)=>{const garde=opts.garde||2;[...l.children].forEach((c,j)=>c.classList.toggle('dc-sec',j>=garde));
  if(i<dej){ouv++;l.querySelectorAll('.dc-sec').forEach(c=>c.classList.remove('dc-sec'));return}
  l.classList.add('dc-ferme');l.tabIndex=0;l.setAttribute('role','button');
  const go=()=>{if(!l.classList.contains('dc-ferme'))return;l.classList.remove('dc-ferme');l.removeAttribute('role');l.querySelectorAll('.dc-sec').forEach(c=>c.classList.remove('dc-sec'));l.classList.add('dc-ouvre');
   ouv++;vu(ck,ouv);maj();pluie(l,12);son(ouv===lignes.length?'bravo':'pas')};
  l.onclick=go;l.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
 maj()}

window.Decouvre={suite,cartes,pluie,auto,rangeForm};
})();
