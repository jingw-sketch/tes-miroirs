/* Lieu de naissance universel : recherche hors ligne (GeoNames, 235 000 lieux de 500 habitants et plus),
   coordonnées, fuseau IANA historique (heure d'été comprise, via Intl), saisie manuelle en secours.
   Données : ./lieux/l-<initiale>.txt et ./lieux/fuseaux.txt, servies avec la page.
   Usage : Lieu.attach({input:'pl',lat:'lat',lon:'lon',tz:'tz',manual:'manual',date:'bd',time:'bt',onchange:fn}) */
(function(){
'use strict';
const BASE=(()=>{try{const s=document.currentScript&&document.currentScript.src;if(s)return s.replace(/[^/]*$/,'')+'lieux/'}catch(e){}return 'lieux/'})();
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[\s\-'’.,()]/g,'');
const HAN=/[㐀-鿿]/;
const shardOf=k=>{const c=k.charAt(0);if(!c)return null;if(HAN.test(c))return 'h'+(c.codePointAt(0)%16).toString(16);if(/[a-z0-9]/.test(c))return c;return '_'};
const shards={},loading={};
function loadShard(s){
  if(shards[s])return Promise.resolve(shards[s]);
  if(!loading[s])loading[s]=fetch(BASE+'l-'+s+'.txt').then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}).then(t=>{
    const rows=[];for(const line of t.split('\n')){if(!line)continue;const f=line.split('\t');
      const alts=f[1]?f[1].split('|'):[];
      rows.push({name:f[0],alts,lat:+f[2],lon:+f[3],cc:f[4],a1:f[5],pop:+f[6],tz:f[7],k:[fold(f[0])].concat(alts.map(fold))})}
    return shards[s]=rows}).catch(e=>{delete loading[s];throw e});
  return loading[s];
}
let dn=null;try{dn=new Intl.DisplayNames(['fr'],{type:'region'})}catch(e){}
const country=cc=>{try{return dn?dn.of(cc):cc}catch(e){return cc}};
const label=p=>{const parts=[p.name];if(p.a1&&fold(p.a1)!==fold(p.base||p.name))parts.push(p.a1);parts.push(country(p.cc));return parts.join(', ')};
function prepQuery(q){
  q=String(q||'').trim();
  const parts=q.split(/[,，、]/);let main=parts[0].trim();const rest=parts.slice(1).join(' ').trim();
  main=main.replace(/^(st|ste)([\s\-.]+)/i,(m,a)=>a.toLowerCase()==='st'?'saint-':'sainte-');
  if(HAN.test(main)&&main.length>2)main=main.replace(/(市|县|縣|镇|鎮|区|區|乡|鄉|村|街道)$/,'');
  return {k:fold(main),rest:fold(rest)};
}
async function search(q,limit){
  const {k,rest}=prepQuery(q);if(!k)return [];
  const s=shardOf(k);const rows=await loadShard(s);
  const out=[];
  for(const r of rows){let sc=9,ai=0;
    for(let i=0;i<r.k.length;i++){const x=r.k[i];let v=9;
      if(x===k)v=i?2:0;else if(x.startsWith(k))v=i?3:1;
      if(v<sc){sc=v;ai=i}if(sc===0)break}
    if(sc===9)continue;
    if(rest){const ctx=fold(r.a1)+'|'+fold(country(r.cc))+'|'+r.cc.toLowerCase();if(!ctx.includes(rest))continue}
    out.push([sc,ai?Object.assign({},r,{name:r.alts[ai-1]+' ('+r.name+')',base:r.name}):r])}
  const P=[0,1.5,0.5,3.5];const sc=x=>Math.log10(x[1].pop+1)-P[x[0]]+(x[1].cc==='FR'?0.7:0);out.sort((a,b)=>sc(b)-sc(a));
  const seen=new Set(),res=[];
  for(const [,r] of out){const l=label(r);if(seen.has(l))continue;seen.add(l);res.push(r);if(res.length>=(limit||8))break}
  return res;
}
let tzPts=null,tzP=null;
function loadTz(){if(tzPts)return Promise.resolve(tzPts);if(!tzP)tzP=fetch(BASE+'fuseaux.txt').then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}).then(t=>{const L=t.split('\n');const names=L[0].slice(1).split('|');const pts=[];for(let i=1;i<L.length;i++){if(!L[i])continue;const f=L[i].split('\t');pts.push([+f[0],+f[1],names[+f[2]]])}return tzPts=pts}).catch(e=>{tzP=null;throw e});return tzP}
async function tzAt(lat,lon){const pts=await loadTz();let b=null,bd=1e9;const cl=Math.cos(lat*Math.PI/180);
  for(const p of pts){let dl=Math.abs(p[1]-lon);if(dl>180)dl=360-dl;const d=(p[0]-lat)**2+(dl*cl)**2;if(d<bd){bd=d;b=p}}
  return b?b[2]:null}
function tzOffsetMin(tz,ms){const p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(ms)).forEach(x=>p[x.type]=x.value);return Math.round((Date.UTC(+p.year,p.month-1,+p.day,+p.hour%24,+p.minute,+p.second)-ms)/6e4)}
function localToUtc(y,m,d,h,mi,tz){const g=Date.UTC(y,m-1,d,h,mi);let off=tzOffsetMin(tz,g),u=g-off*6e4;const o2=tzOffsetMin(tz,u);if(o2!==off)u=g-o2*6e4;return u}
const fmtOff=m=>{const s=m<0?'−':'+';m=Math.abs(m);const h=Math.floor(m/60),r=m%60;return 'UTC'+s+h+(r?':'+String(r).padStart(2,'0'):'')};
const validTz=tz=>{try{new Intl.DateTimeFormat('en',{timeZone:tz});return true}catch(e){return false}};
const num=v=>{const x=parseFloat(String(v||'').replace(',','.').replace('−','-'));return isFinite(x)?x:NaN};
const deg=(v,p,n)=>Math.abs(v).toLocaleString('fr-FR',{maximumFractionDigits:2})+'° '+(v>=0?p:n);

let cssDone=false;
function css(){if(cssDone)return;cssDone=true;const st=document.createElement('style');st.textContent=`
.lieu-wrap{position:relative;display:block}
.lieu-list{position:absolute;z-index:50;left:0;right:0;top:calc(100% + 4px);margin:0;padding:4px;list-style:none;max-height:320px;overflow-y:auto;background:var(--card,var(--paper,var(--bg,Canvas)));color:var(--ink,CanvasText);border:1px solid var(--line,var(--rule,color-mix(in srgb,currentColor 25%,transparent)));border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.18);font-size:15px;text-align:left}
.lieu-list[hidden]{display:none}
.lieu-list li{padding:9px 10px;border-radius:7px;cursor:pointer;line-height:1.3;min-height:40px}
.lieu-list li small{display:block;opacity:.68;font-size:13px}
.lieu-list li[aria-selected=true],.lieu-list li:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
.lieu-list li.lieu-msg{cursor:default;opacity:.75;background:none}
.lieu-info{display:block;margin-top:5px;font-size:13px;line-height:1.4;opacity:.82;font-weight:400;text-transform:none;letter-spacing:0}
.lieu-info button{font:inherit;font-size:13px;padding:2px 8px;margin-left:4px;border-radius:6px;border:1px solid currentColor;background:none;color:inherit;cursor:pointer;min-height:0}
.lieu-info.warn{opacity:1;color:#b4432a}`;document.head.appendChild(st)}

function attach(o){
  css();
  const $=id=>typeof id==='string'?document.getElementById(id):id;
  const inp=$(o.input);if(!inp||inp.dataset.lieu)return null;inp.dataset.lieu='1';
  const fLat=$(o.lat),fLon=$(o.lon),fTz=$(o.tz),man=$(o.manual),fD=$(o.date),fT=$(o.time);
  const isMan=()=>!!(man&&man.classList.contains('on'));
  inp.removeAttribute('list');inp.setAttribute('autocomplete','off');inp.setAttribute('role','combobox');inp.setAttribute('aria-autocomplete','list');inp.setAttribute('aria-expanded','false');
  if(!inp.placeholder||/Paris|Commence/.test(inp.placeholder))inp.placeholder='Ville ou village, partout dans le monde';
  const wrap=document.createElement('span');wrap.className='lieu-wrap';inp.parentNode.insertBefore(wrap,inp);wrap.appendChild(inp);
  const ul=document.createElement('ul');ul.className='lieu-list';ul.hidden=true;ul.setAttribute('role','listbox');ul.id=(inp.id||'lieu')+'-liste';inp.setAttribute('aria-controls',ul.id);wrap.appendChild(ul);
  const info=document.createElement('small');info.className='lieu-info';info.setAttribute('aria-live','polite');wrap.after(info);
  let res=[],act=-1,seq=0,picked=null,autoTz=false;
  const fire=el=>{if(!el)return;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
  const setF=(el,v)=>{if(el)el.value=v};
  function close(){ul.hidden=true;inp.setAttribute('aria-expanded','false');act=-1}
  function render(msg){
    if(msg){ul.innerHTML='';const li=document.createElement('li');li.className='lieu-msg';li.textContent=msg;ul.appendChild(li);ul.hidden=false;inp.setAttribute('aria-expanded','true');return}
    if(!res.length){close();return}
    ul.innerHTML='';res.forEach((r,i)=>{const li=document.createElement('li');li.setAttribute('role','option');li.id=ul.id+'-'+i;li.setAttribute('aria-selected',i===act?'true':'false');
      li.textContent=r.name;const sm=document.createElement('small');sm.textContent=[r.a1&&fold(r.a1)!==fold(r.base||r.name)?r.a1:'',country(r.cc)].filter(Boolean).join(', ');li.appendChild(sm);
      li.addEventListener('mousedown',e=>{e.preventDefault();pick(r)});ul.appendChild(li)});
    ul.hidden=false;inp.setAttribute('aria-expanded','true');
    if(act>=0){inp.setAttribute('aria-activedescendant',ul.id+'-'+act);const a=ul.children[act];if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest'})}else inp.removeAttribute('aria-activedescendant');
  }
  function pick(r,silent){
    picked=r;let tz=r.tz;if(r.cc==='CN'&&tz==='Asia/Urumqi')tz='Asia/Shanghai';
    inp.value=label(r);setF(fLat,String(r.lat));setF(fLon,String(r.lon));setF(fTz,tz);autoTz=false;
    close();show();if(!silent){fire(fLat);fire(fLon);fire(fTz);fire(inp);if(o.onchange)o.onchange(get())}
  }
  function clearCoords(){if(isMan())return;picked=null;setF(fLat,'');setF(fLon,'');setF(fTz,'')}
  function birthMs(tz){
    const d=fD&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(fD.value);if(!d)return null;
    const t=fT&&/^(\d{1,2}):(\d{2})/.exec(fT.value);
    return {ms:localToUtc(+d[1],+d[2],+d[3],t?+t[1]:12,t?+t[2]:0,tz),hasT:!!t,y:+d[1],m:+d[2],d:+d[3]};
  }
  function show(){
    const g=get();info.className='lieu-info';info.textContent='';
    if(!g){if(inp.value.trim()&&!isMan()){info.className='lieu-info warn';info.textContent='Choisis une ligne dans la liste, ou saisis les coordonnées.'}return}
    let txt=deg(g.lat,'N','S')+' · '+deg(g.lon,'E','O');
    if(g.tz&&validTz(g.tz)){const b=birthMs(g.tz);
      if(b){const off=tzOffsetMin(g.tz,b.ms);const jan=tzOffsetMin(g.tz,Date.UTC(b.y,0,15)),jul=tzOffsetMin(g.tz,Date.UTC(b.y,6,15));
        const ete=jan!==jul&&off===Math.max(jan,jul)?' (heure d’été)':(jan!==jul?' (heure d’hiver)':'');
        txt+=' · '+fmtOff(off)+ete+(b.hasT?' à ton heure de naissance':' le jour de ta naissance')}
      else txt+=' · fuseau '+g.tz;
    } else if(g.tz) txt+=' · fuseau inconnu';
    info.append(txt);
    if(g.cc==='CN'||(g.tz==='Asia/Shanghai'||g.tz==='Asia/Urumqi')&&g.lon<97&&g.lat>34){
      if(g.lon<97&&(g.tz==='Asia/Shanghai'||g.tz==='Asia/Urumqi')){const b=document.createElement('button');b.type='button';
        const x=g.tz==='Asia/Urumqi';b.textContent=x?'Heure de Pékin (officielle)':'Heure notée en heure du Xinjiang ?';
        b.onclick=()=>{setF(fTz,x?'Asia/Shanghai':'Asia/Urumqi');fire(fTz);show();if(o.onchange)o.onchange(get())};info.append(' ',b)}}
  }
  function get(){
    const la=num(fLat&&fLat.value),lo=num(fLon&&fLon.value);
    if(!isFinite(la)||!isFinite(lo)||Math.abs(la)>90||Math.abs(lo)>180)return null;
    return {name:inp.value.trim()||(la.toFixed(2)+', '+lo.toFixed(2)),lat:la,lon:lo,tz:(fTz&&fTz.value.trim())||'',cc:picked?picked.cc:''};
  }
  async function run(){
    const q=inp.value;const my=++seq;
    if(!prepQuery(q).k){res=[];close();return}
    if(!shards[shardOf(prepQuery(q).k)])render('Recherche…');
    try{const r=await search(q,8);if(my!==seq)return;res=r;act=r.length?0:-1;if(!r.length)render('Aucun lieu trouvé. Essaie une autre orthographe, une ville proche, ou saisis les coordonnées.');else render()}
    catch(e){if(my!==seq)return;render('La liste des lieux ne se charge pas ici. Saisis les coordonnées et le fuseau.')}
  }
  let tmr=0;
  inp.addEventListener('input',e=>{if(!e.isTrusted)return;clearCoords();show();clearTimeout(tmr);tmr=setTimeout(run,110)});
  inp.addEventListener('focus',()=>{const k=prepQuery(inp.value).k;loadShard(shardOf(k||'p')).catch(()=>{})});
  inp.addEventListener('keydown',e=>{
    if(ul.hidden||!res.length){if(e.key==='ArrowDown'&&inp.value.trim()){run()}return}
    if(e.key==='ArrowDown'){e.preventDefault();act=(act+1)%res.length;render()}
    else if(e.key==='ArrowUp'){e.preventDefault();act=(act-1+res.length)%res.length;render()}
    else if(e.key==='Enter'){if(act>=0){e.preventDefault();e.stopPropagation();pick(res[act])}}
    else if(e.key==='Escape'){close()}
  });
  inp.addEventListener('blur',()=>{setTimeout(async()=>{close();if(get()||!inp.value.trim()||isMan())return;
    try{const r=await search(inp.value,1);if(r[0]&&!get()){const {k}=prepQuery(inp.value);if(r[0].k.includes(k))pick(r[0])}}catch(e){}},150)});
  async function fromCoords(){
    const la=num(fLat&&fLat.value),lo=num(fLon&&fLon.value);
    if(!isFinite(la)||!isFinite(lo)||Math.abs(la)>90||Math.abs(lo)>180){show();return}
    if(fTz&&(!fTz.value.trim()||autoTz)){try{const t=await tzAt(la,lo);if(t){fTz.value=t;autoTz=true;fire(fTz)}}catch(e){}}
    show();if(o.onchange)o.onchange(get());
  }
  [fLat,fLon].forEach(el=>el&&el.addEventListener('change',e=>{if(e.isTrusted)fromCoords()}));
  if(fTz)fTz.addEventListener('change',e=>{if(e.isTrusted){autoTz=false;show()}});
  [fD,fT].forEach(el=>el&&el.addEventListener('change',show));
  document.addEventListener('mousedown',e=>{if(!wrap.contains(e.target))close()});
  // Ancienne saisie (nom seul, sans coordonnées) : on la retrouve en silence.
  async function upgrade(){if(get()||!inp.value.trim()||isMan()){show();return}
    try{const r=await search(inp.value,1);const {k}=prepQuery(inp.value);if(r[0]&&!get()&&r[0].k.includes(k)){pick(r[0],true);if(o.onupgrade)o.onupgrade(get())}}catch(e){}show()}
  setTimeout(upgrade,0);
  return {get,refresh:()=>{picked=null;show();setTimeout(upgrade,0)},show};
}
window.Lieu={attach,search,tzAt,fold,label,tzOffsetMin,localToUtc};
})();
