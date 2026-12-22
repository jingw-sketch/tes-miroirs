/* Interface unique « Tes miroirs » : parcours par question, saisie unique, outils en cadre, rapport croisé.
   Réutilise : engine.js (moteur du Big Five : BaZi, numérologie, astrologie, zodiaque, 12 traits), data.js (noms repris des outils),
   et les pages des outils elles-mêmes (outils/<nom>/index.html), qui partagent le localStorage. */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const SS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const clamp=x=>Math.max(-1,Math.min(1,x)),n50=s=>clamp((s-50)/50);
const first=s=>(s||'').trim().split(/\s+/)[0]||'';
const lc=s=>s?s[0].toLowerCase()+s.slice(1):s,cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
const todayStr=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const SUIVI=(t,d)=>{try{if(typeof window.MIROIRS_SUIVI==='function')window.MIROIRS_SUIVI(t,d)}catch(e){}};/* suivi des visites : seulement dans la version hébergée hors Claude (suivi.js) */
const list=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];

/* ---------- les outils ---------- */
const EV={sol:['Validé par la recherche','t-sol'],mod:['Repère psychologique','t-mod'],faib:['Repère populaire','t-faib'],sym:['Miroir symbolique','t-sym']};
const TOOLS=[
 {id:'big5',n:'Tes 5 grands traits',sys:'Big Five',kind:'test',page:'big-five',ev:'sol',min:8,blurb:'Le test de personnalité le mieux étudié par la recherche.'},
 {id:'att',n:'Ta façon de t’attacher',sys:'Styles d’attachement',kind:'test',page:'attachement',ev:'sol',min:5,blurb:'Comment tu vis la proximité et la distance dans tes liens.'},
 {id:'p16',n:'Tes 16 profils',sys:'16 types',kind:'test',page:'seize-profils',ev:'mod',min:6,blurb:'Ta façon de te ressourcer, de percevoir, de décider et de t’organiser.'},
 {id:'disc',n:'Tes 4 élans',sys:'DISC',kind:'test',page:'disc',ev:'mod',min:5,blurb:'Ton style naturel quand tu agis et travailles avec les autres.'},
 {id:'enn',n:'Tes 9 visages',sys:'Ennéagramme',kind:'test',page:'enneagramme',ev:'faib',min:8,blurb:'Ce qui te met en mouvement en profondeur, et ce que tu évites.'},
 {id:'lang',n:'Tes langages de l’amour',sys:'5 langages de l’amour',kind:'test',page:'langages-amour',ev:'faib',min:7,blurb:'Comment tu donnes et reçois de l’amour.'},
 {id:'astro',n:'Ton thème astral',sys:'Astrologie occidentale',kind:'sym',page:'astro-occidental',ev:'sym',blurb:'Soleil, Lune, ascendant et planètes à ta naissance.'},
 {id:'wx',n:'Ton conseil du jour',sys:'Wu Xing et BaZi',kind:'sym',page:'conseil-du-jour',ev:'sym',blurb:'Tes quatre piliers chinois et l’énergie de chaque jour.'},
 {id:'zod',n:'Ton signe chinois',sys:'Zodiaque chinois',kind:'sym',page:'zodiaque-chinois',ev:'sym',blurb:'Ton animal et son élément, et ce que dit l’année en cours.'},
 {id:'num',n:'Ta numérologie',sys:'Numérologie',kind:'sym',page:'numerologie',ev:'sym',blurb:'Ton chemin de vie, ton nom, tes cycles.'},
 {id:'hd',n:'Ton Human Design',sys:'Human Design',kind:'sym',page:'human-design',ev:'sym',auto:'f',key:'human-design-v1',blurb:'Ton type, ta stratégie et ta façon de décider.'},
 {id:'ved',n:'Ton ciel védique',sys:'Astrologie védique',kind:'sym',page:'astro-vedique',ev:'sym',auto:'f',key:'astro-vedique-v1',blurb:'Ta Lune, ton nakshatra et la période que tu traverses.'},
 {id:'tarot',n:'Tes cartes de naissance',sys:'Tarot',kind:'sym',page:'tarot-naissance',ev:'sym',auto:'f',key:'tarot-naissance-v1',blurb:'Tes arcanes de personnalité, d’âme et de l’année.'},
 {id:'maya',n:'Ton jour maya',sys:'Calendrier maya',kind:'sym',page:'calendrier-maya',ev:'sym',auto:'inf',key:'calendrier-maya-v1',blurb:'Ton signe et ton ton dans le Tzolk’in.'},
 {id:'ki',n:'Ton Ki des 9 étoiles',sys:'Ki des 9 étoiles',kind:'sym',page:'ki-9-etoiles',ev:'sym',auto:'f',key:'ki-9-etoiles-v1',blurb:'Ton étoile et la saison de ton cycle de neuf ans.'},
 {id:'bio',n:'Tes biorythmes',sys:'Biorythmes',kind:'sym',page:'biorythmes',ev:'sym',blurb:'Tes trois vagues du jour : corps, cœur, esprit.'},
 {id:'q',n:'Toi et ta mère',sys:'Quatre méthodes croisées',kind:'cross',page:'profil-croise',ev:'sym',blurb:'Ton lien avec ta mère, lu par quatre méthodes (avec ses données si tu les as).'}];
const TB=Object.fromEntries(TOOLS.map(t=>[t.id,t]));
/* le rappel « personne ne voit tes résultats » en pied de chaque outil */
function privFoot(){try{const d=$('fr').contentDocument;if(!d||!d.body||d.getElementById('privFoot'))return;const f=d.createElement('div');f.id='privFoot';
 f.style.cssText='display:flex;gap:10px;align-items:center;justify-content:center;padding:18px 16px 28px;font:14.5px/1.4 Figtree,system-ui,sans-serif;color:#5b6b68;background:#f3f6f5;border-top:1px solid #dbe4e1';
 f.innerHTML='<span aria-hidden="true" style="flex:none;width:22px;height:22px;border-radius:50%;background:#2f8f62;color:#fff;display:grid;place-items:center;font-weight:800;font-size:14px">!</span><span><b style="color:#15211f">Personne ne voit tes résultats, à part toi.</b> Ils restent sur ton appareil.</span>';d.body.appendChild(f)}catch(e){}}
/* un résultat qui arrive dans l'outil ouvert : petite félicitation (son, vibration, étoiles) */
addEventListener('storage',()=>{const id=window.__outil;if(!id||!TB[id]||$('ov').hidden||!window.FX)return;
 let v='null';try{v=JSON.stringify(read()[id]||null)}catch(err){return}if(v!=='null'&&v!==window.__res){window.__res=v;FX.bravo()}});

/* ---------- les questions ---------- */
const ALL=['soc','ini','sen','sec','aut','coo','aff','cur','dec','org','per','mot'];
const INT=[
 {k:'jour',n:'Mon conseil du jour',q:'Qu’est-ce qui m’attend aujourd’hui ?',c:'#e8a33d',reco:['wx','bio','num','maya','astro'],tr:[],
  ask:'Qu’est-ce qui te ferait du bien, là, aujourd’hui ?',
  why:{wx:'Ton élément du jour, ta couleur, ton chiffre et ton organe à soigner.',bio:'Tes vagues du corps, du cœur et de l’esprit aujourd’hui.',num:'Ton jour personnel et son intention.',maya:'L’énergie du jour dans le Tzolk’in et son geste.',astro:'Ce que le ciel du jour touche dans ton thème.',ki:'Ton étoile et la saison de ton cycle.'}},
 {k:'qui',n:'Qui je suis',q:'Comprendre comment je fonctionne',c:'#2f8f86',reco:['big5','p16','enn','astro','wx','num'],tr:ALL,
  ask:'Dans ce portrait, qu’est-ce qui te ressemble le plus, et qu’est-ce qui te surprend ?',
  why:{big5:'L’ancre psychologique : tout le reste se compare à lui.',p16:'Ta façon de te ressourcer et de décider.',enn:'Ce qui te met en mouvement en profondeur.',astro:'Ton Soleil, ta Lune, ton ascendant.',wx:'Ton élément maître et ton équilibre.',num:'Ton chemin de vie et ton nom.',hd:'Ton type et ta stratégie.'}},
 {k:'couple',n:'Mon couple',q:'Ma façon d’aimer, ce dont j’ai besoin',c:'#d65a6f',reco:['att','lang','big5','astro','zod'],tr:['sec','aut','coo','sen','soc','aff','dec'],
  ask:'De quoi aurais-tu besoin dans ton couple, que tu n’as pas encore osé demander ?',
  why:{att:'Le cœur de la question : comment tu vis la proximité et le manque.',lang:'Ce qui te fait te sentir aimé·e, et ce que tu donnes.',big5:'Ta coopération et ta sensibilité dans le lien.',astro:'Ta Vénus et ta Lune, dans la tradition.',zod:'Tes signes alliés, dans la tradition chinoise.',ved:'Ta Lune védique et ton nakshatra.',wx:'Dans le BaZi, l’étoile du partenaire et les périodes où le cœur s’ouvre.'}},
 {k:'famille',n:'Ma famille',q:'Ma relation avec ma mère, mon père, les miens',c:'#c7792b',reco:['att','lang','enn','big5','astro','q'],tr:['sec','aut','coo','aff','sen','mot'],
  ask:'Qu’est-ce que tu aimerais que les tiens comprennent enfin de toi ?',
  why:{att:'Tes liens avec ta mère et ton père, dans ses modules dédiés.',lang:'Comment l’amour circule dans ta famille.',enn:'Ce que tu as appris à faire pour trouver ta place.',big5:'Ta coopération et ta sensibilité.',astro:'Ta Lune : ce qui te rassure depuis l’enfance.',q:'Ta relation à ta mère, lue par quatre méthodes.',wx:'Dans le BaZi, l’élément qui te nourrit, lié à la mère et aux racines.'}},
 {k:'travail',n:'Mon travail',q:'Mon style, ma place, ma direction',c:'#3d6fb6',reco:['disc','big5','p16','enn','hd','num'],tr:['ini','org','per','aff','cur','mot','soc','dec'],
  ask:'Si tu ne gardais qu’une chose de ton travail actuel, ce serait laquelle ?',
  why:{disc:'Ton style naturel en équipe et face aux décisions.',big5:'Ton cadre, ton énergie sociale, ta curiosité.',p16:'Ta façon de t’organiser et de percevoir.',enn:'Ce qui te motive vraiment.',hd:'Ta stratégie pour t’engager sans t’épuiser.',num:'Ton nombre d’expression et ton année.',wx:'Dans le BaZi, l’élément de ta carrière, celui de ton talent, et leurs périodes.'}},
 {k:'sens',n:'Le sens de ma vie',q:'Ce qui m’appelle vraiment',c:'#6b5aa6',reco:['enn','big5','hd','num','tarot','maya'],tr:['cur','mot','per','dec','sen','aut'],
  ask:'Qu’est-ce que tu ferais si tu étais sûr·e que ça a du sens ?',
  why:{enn:'Ta motivation profonde et ton chemin de croissance.',big5:'Ta curiosité et ta persévérance.',hd:'Ton type et ce qui te donne de la satisfaction.',num:'Ton chemin de vie.',tarot:'Ta carte d’âme.',maya:'Ton signe et ton ton de naissance.',ved:'La période que tu traverses.',wx:'Dans le BaZi, ton élément utile : ce qui te remet dans ton axe.'}},
 {k:'abond',n:'Mon abondance',q:'Argent, réussite, ce que je m’autorise à recevoir',c:'#b8862b',reco:['wx','astro','num','big5','enn'],tr:['org','per','ini','mot','sec','cur'],
  ask:'Qu’est-ce que tu t’autoriserais à recevoir, si tu savais que tu le mérites ?',
  why:{wx:'Ton élément de richesse dans le BaZi, et la force de ton thème pour le porter.',astro:'Ton Jupiter, et ta maison II si tu connais ton heure.',num:'Ta façon de faire venir l’abondance, selon ton chemin de vie.',big5:'Ton cadre et ta persévérance : ce qui fait tenir l’argent dans le temps.',enn:'Ce qui te motive vraiment, et ton piège avec la réussite.',disc:'Ta façon d’avancer et de négocier.',hd:'Ta stratégie pour t’engager sans t’épuiser.',tarot:'Ta carte de l’année.',zod:'La façon de prospérer prêtée à ton animal.'}},
 {k:'energie',n:'Mon énergie',q:'Mon rythme, ce qui me fatigue, ce qui me recharge',c:'#e8a33d',reco:['wx','bio','big5','p16','ki','hd'],tr:['soc','sen','per','ini','org'],
  ask:'Qu’est-ce qui te recharge vraiment, et que tu ne t’accordes pas assez ?',
  why:{wx:'Ton élément maître, sa force, et l’élément le plus discret de ton thème, avec les organes et l’heure que la médecine chinoise lui associe.',bio:'Tes trois vagues aujourd’hui, et tes jours les plus porteurs de la semaine.',big5:'Ton énergie sociale et ta sensibilité au stress : ce qui te vide et ce qui te recharge.',p16:'Où tu reprends des forces : au calme ou avec les autres.',ki:'La saison de ton cycle de neuf ans : une année pour foncer ou pour te ménager.',hd:'Ton type : comment ton énergie fonctionne et comment ne pas t’épuiser.',astro:'Ton Mars, ta façon de dépenser ton énergie ; ta Lune, ce qui te ressource.'}},
 {k:'annee',n:'Mon année',q:'Ce que cette année me demande',c:'#3d8a4f',reco:['num','tarot','ki','ved','zod'],tr:['ini','per','cur','mot'],
  ask:'Qu’est-ce que tu veux avoir semé d’ici la fin de cette année ?',
  why:{num:'Ton année personnelle.',tarot:'Ta carte de l’année, d’anniversaire à anniversaire.',ki:'La saison de ton cycle de neuf ans.',ved:'La période planétaire que tu traverses.',zod:'Ce que l’année chinoise dit à ton animal.',wx:'Ce que l’année chinoise (流年) fait à ton élément, et ta décennie (大运).'}}];
const IB=Object.fromEntries(INT.map(i=>[i.k,i]));
const ICON={
 jour:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/><circle cx="32" cy="34" r="12" fill="${c}"/>${[0,45,90,135,180,225,270,315].map(a=>`<rect x="31" y="9" width="2.5" height="8" rx="1.2" fill="${c}" transform="rotate(${a} 32 34)"/>`).join('')}<circle cx="28" cy="30" r="3.5" fill="#fff" opacity=".55"/></svg>`,
 qui:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/><ellipse cx="32" cy="30" rx="13" ry="16" fill="none" stroke="${c}" stroke-width="4"/><rect x="29" y="45" width="6" height="11" rx="2" fill="${c}"/><path d="M25 24q5-6 10-2" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/></svg>`,
 couple:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/><circle cx="25" cy="33" r="12" fill="${c}" opacity=".85"/><circle cx="39" cy="33" r="12" fill="${c}" opacity=".55"/><circle cx="22" cy="29" r="3" fill="#fff" opacity=".6"/></svg>`,
 famille:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/><rect x="29.5" y="34" width="5" height="18" rx="2" fill="${c}"/><circle cx="32" cy="25" r="12" fill="${c}"/><circle cx="21" cy="32" r="7" fill="${c}" opacity=".7"/><circle cx="43" cy="32" r="7" fill="${c}" opacity=".7"/><circle cx="28" cy="21" r="3" fill="#fff" opacity=".55"/></svg>`,
 travail:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/><rect x="14" y="40" width="10" height="12" rx="2" fill="${c}" opacity=".55"/><rect x="27" y="31" width="10" height="21" rx="2" fill="${c}" opacity=".75"/><rect x="40" y="20" width="10" height="32" rx="2" fill="${c}"/><circle cx="45" cy="13" r="3" fill="${c}"/></svg>`,
 sens:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/><circle cx="32" cy="32" r="18" fill="none" stroke="${c}" stroke-width="3"/><path d="M32 14 L37 32 L32 50 L27 32Z" fill="${c}"/><path d="M32 14 L37 32 L27 32Z" fill="#fff" opacity=".5"/><circle cx="32" cy="32" r="3" fill="#fff"/></svg>`,
 abond:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/><path d="M32 52V30" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/><path d="M32 36c-9 0-14-6-14-13 8 0 14 5 14 13z" fill="${c}" opacity=".7"/><path d="M32 30c0-9 6-15 15-15 0 9-6 15-15 15z" fill="${c}"/><circle cx="20" cy="47" r="5" fill="${c}" opacity=".55"/><circle cx="44" cy="47" r="5" fill="${c}" opacity=".55"/><circle cx="41" cy="21" r="2.5" fill="#fff" opacity=".6"/></svg>`,
 energie:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/><path d="M12 36c4-9 8-9 12 0s8 9 12 0 8-9 12 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="19" r="6" fill="${c}"/><circle cx="30.3" cy="17.3" r="2" fill="#fff" opacity=".6"/><path d="M20 48h24" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg>`,
 annee:c=>`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${c}" opacity=".16"/>${Array.from({length:12},(_,i)=>`<circle cx="${32+18*Math.sin(i*Math.PI/6)}" cy="${32-18*Math.cos(i*Math.PI/6)}" r="${i<4?4.5:3}" fill="${c}" opacity="${i<4?1:.5}"/>`).join('')}<circle cx="32" cy="32" r="6" fill="${c}"/></svg>`};

/* ---------- profil unique ---------- */
const PKEY='app-profil-v1',SELKEY='app-choix-v1',RUNKEY='app-calculs-v1';
let P=LS(PKEY),SEL=LS(SELKEY)||{},cur=null,editReturn=null;
const sigOf=p=>p?[p.fn,p.ln,p.bd,p.bt,p.pl,p.lat,p.lon,p.tz,p.manual?1:0].join('|'):'';
/* outils qui demandent l'heure et le lieu de naissance : verrouillés tant qu'ils manquent */
const NEEDP=['astro','hd','ved'];
const fullBirth=()=>!!(P&&(P.bt||P.noT)&&(P.pl||P.lat)&&!resolvePlace(P).error&&resolvePlace(P).place);
const locked=id=>NEEDP.includes(id)&&!fullBirth();
const ACCT=()=>{try{return window.MIROIRS_COMPTE?window.MIROIRS_COMPTE.get():null}catch(e){return null}};
const MAIL=()=>!!(window.MIROIRS_COMPTE&&$('email'));
/* le tunnel d'entrée ne demande que le prénom et la date de naissance : le reste se complète plus tard */
const needsEntry=()=>!!$('vEntree')&&(!P||!P.bd||!P.fn||(MAIL()&&!(ACCT()&&ACCT().email)));
try{$('tzs').innerHTML=Intl.supportedValuesOf('timeZone').map(z=>`<option value="${z}">`).join('')}catch(e){}
function guessProfile(){/* reprend des données déjà saisies dans un outil */
 for(const [k,f] of [['profil-croise-v1','ton profil croisé'],['theme-occidental-v1','ton thème astral'],['big-five-naissance-v1','tes 5 grands traits'],['attachement-naissance-v1','ton test d’attachement'],['seize-profils-naissance-v1','tes 16 profils'],['disc-elans-naissance-v1','tes 4 élans'],['enneagramme-naissance-v1','tes 9 visages'],['langages-amour-naissance-v1','tes langages de l’amour']]){
  const b=LS(k);if(b&&b.bd&&!b.sample)return {p:{fn:b.fn||'',ln:b.ln||'',bd:b.bd,bt:b.bt||'',pl:b.pl||'',lat:b.lat||'',lon:b.lon||'',tz:b.tz||'',manual:!!b.manual},from:f}}
 const n=LS('numero-v1');if(n&&n.bd)return {p:{fn:n.fn||'',ln:n.ln||'',bd:n.bd,bt:'',pl:'',lat:'',lon:'',tz:'',manual:false},from:'ta numérologie'};
 return null}
function resolvePlace(v){/* même logique que les outils : liste de villes ou coordonnées saisies */
 if(v.lat&&v.lon){const la=parseFloat(String(v.lat).replace(',','.')),lo=parseFloat(String(v.lon).replace(',','.'));let tz=v.tz||'UTC';
  try{new Intl.DateTimeFormat('fr',{timeZone:tz})}catch(e){return {error:'Ce fuseau horaire est inconnu. Choisis-en un dans la liste (par exemple Europe/Paris).'}}
  if(isFinite(la)&&isFinite(lo)&&Math.abs(la)<=90&&Math.abs(lo)<=180)return {place:{name:v.pl||`${la.toFixed(2)}, ${lo.toFixed(2)}`,lat:la,lon:lo,tz}};
  return {error:'Ces coordonnées ne sont pas valides.'}}
 if(v.pl){const c=ASTRO.CITIES.find(c=>fold(c[0])===fold(v.pl))||ASTRO.CITIES.find(c=>fold(c[0]).startsWith(fold(v.pl)));
  if(c)return {place:{name:c[0],lat:c[1],lon:c[2],tz:c[3]}};
  return {error:`Choisis « ${v.pl} » dans la liste qui s’ouvre quand tu tapes, ou saisis ses coordonnées.`}}
 return {place:null}}
function fillForm(p){['fn','ln','bd','bt','pl','lat','lon','tz'].forEach(k=>$(k).value=p&&p[k]||'');if($('noT'))$('noT').checked=!!(p&&p.noT);document.querySelectorAll('input[name=psx]').forEach(r=>r.checked=!!(p&&p.sx&&r.value===p.sx));$('manual').classList.toggle('on',!!(p&&p.manual));if(LIEU)try{LIEU.refresh()}catch(e){}}
function readForm(){const v={};['fn','ln','bd','bt','pl','lat','lon','tz'].forEach(k=>v[k]=$(k).value.trim());v.manual=$('manual').classList.contains('on');v.noT=!!($('noT')&&$('noT').checked&&!v.bt);const sxr=document.querySelector('input[name=psx]:checked');v.sx=sxr&&sxr.value!=='n'?sxr.value:'';return v}
$('other').onclick=()=>{$('manual').classList.toggle('on');if($('manual').classList.contains('on'))$('lat').focus()};
let LIEU=null;try{if(window.Lieu)LIEU=Lieu.attach({input:'pl',lat:'lat',lon:'lon',tz:'tz',manual:'manual',date:'bd',time:'bt'})}catch(e){}

/* écrit les données de naissance dans le format de chaque outil, pour qu'il s'ouvre déjà rempli */
function spread(p,old){
 const b={bd:p.bd,bt:p.bt,pl:p.pl,lat:p.lat,lon:p.lon,tz:p.tz,fn:p.fn,ln:p.ln,manual:p.manual};
 const changed=!old||old.bd!==p.bd||old.bt!==p.bt||old.pl!==p.pl||old.lat!==p.lat||old.lon!==p.lon||old.tz!==p.tz;
 for(const k of ['big-five-naissance-v1','attachement-naissance-v1','enneagramme-naissance-v1','langages-amour-naissance-v1','seize-profils-naissance-v1','disc-elans-naissance-v1'])SS(k,b);
 SS('profil-croise-v1',{un:'',school:'lc',ym:'v',mm:'3',sol:true,...(LS('profil-croise-v1')||{}),...b});
 const q=LS('question-v1');SS('question-v1',{qtext:'',un:'',school:'lc',ym:'v',mm:'3',sol:true,ofn:'',oln:'',obd:'',obt:'',opl:'',...(q||{}),...b});
 SS('theme-occidental-v1',{...b,sample:false});
 const drop=o=>{o=o||{};if(changed)delete o.res;return o};
 SS('astro-vedique-v1',{aya:'L',...drop(LS('astro-vedique-v1')),...b,sample:false});
 SS('human-design-v1',{...drop(LS('human-design-v1')),...b,sample:false});
 SS('numero-v1',{un:'',ym:'v',mm:'3',...(LS('numero-v1')||{}),fn:p.fn,ln:p.ln,bd:p.bd});
 SS('wx-naissance-v1',{solar:true,...(LS('wx-naissance-v1')||{}),date:p.bd,time:p.bt,pl:p.pl,lat:p.lat,lon:p.lon,tz:p.tz,city:p.lat?'geo':'tz',...(p.sx?{sx:p.sx}:{})});
 const t=drop(LS('tarot-naissance-v1'));SS('tarot-naissance-v1',{...t,bd:p.bd,nm:first(p.fn)});
 SS('calendrier-maya-v1',{sys:'t',...drop(LS('calendrier-maya-v1')),nm:p.fn,bd:p.bd});
 SS('biorythmes-v1',{journal:{},...(LS('biorythmes-v1')||{}),nm:p.fn,bd:p.bd});
 SS('ki-9-etoiles-v1',{...drop(LS('ki-9-etoiles-v1')),nm:p.fn,bd:p.bd,bt:p.bt,pl:p.pl,lat:p.lat,lon:p.lon,tz:p.tz});
 /* les tests reprennent le prénom les uns des autres : on le pose dans 16 profils, ennéagramme et DISC */
 for(const [k,n,blank] of [['seize-profils-v1',40,()=>null],['enneagramme-v1',54,()=>null],['disc-elans-v1',24,()=>({m:null,l:null})]]){
  const s=LS(k);if(s&&Array.isArray(s.ans)&&s.ans.length===n){s.nm=p.fn;SS(k,s)}else SS(k,{...(s||{}),nm:p.fn,ans:Array.from({length:n},blank)})}
 for(const k of ['big-five-v1','attachement-v1','langages-amour-v1']){const s=LS(k);if(s&&s.nm!==p.fn){s.nm=p.fn;SS(k,s)}}
 if(changed)SS(RUNKEY,{});
}
$('pf').addEventListener('submit',e=>{e.preventDefault();const v=readForm();
 if(!v.fn){$('perr').textContent='Indique au moins ton prénom.';$('fn').focus();return}
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v.bd);if(!m||+m[1]<1900||+m[1]>2100){$('perr').textContent='Indique ta date de naissance complète (entre 1900 et 2100).';$('bd').focus();return}
 const r=resolvePlace(v);if(r.error){$('perr').textContent=r.error;return}
 if(v.bt&&!r.place){$('perr').textContent='Ajoute aussi ton lieu de naissance : l’heure seule ne suffit pas pour les calculs.';$('pl').focus();return}
 if(r.place&&!v.bt&&!v.noT){$('perr').textContent='Indique ton heure de naissance, ou coche « Je ne connais pas mon heure de naissance ».';$('bt').focus();return}
 $('perr').textContent='';if(window.FX)FX.pas(e.submitter||$('pf').querySelector('[type=submit],.btn'));const old=P;P={...v};SS(PKEY,P);spread(P,old);NAT=null;meChip();
 const back=editReturn;editReturn=null;if(back)go(back);else if(cur)go('parcours');else go('accueil')});
$('pcancel').onclick=()=>{const back=editReturn;editReturn=null;go(back||'accueil')};
function meChip(){$('me').hidden=!P||!P.bd;if($('qChip'))$('qChip').hidden=!P||!P.bd;if($('agChip'))$('agChip').hidden=!P||!P.bd;if(P){const [y,m,d]=P.bd.split('-');$('me').textContent=`${first(P.fn)} · ${+d}/${+m}/${y} · Mes données`}}
$('me').onclick=()=>{editReturn=location.hash.slice(1)||'accueil';go('profil')};

/* ---------- calcul natal partagé (moteur du profil croisé) ---------- */
let NAT=null;
function natal(){if(NAT)return NAT;if(!P)return null;
 try{const [y,mo,d]=P.bd.split('-').map(Number),r=resolvePlace(P),place=r.place||null,tz=place?place.tz:(Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC');
  const hasT=!!P.bt,[h,mi]=hasT?P.bt.split(':').map(Number):[12,0];const p={y,mo,d,h,mi,hasT,place,tz,solar:true};
  const astro=ASTRO.chart(p),bazi=WX.natal(p),zod=ZOD.sign(bazi.utc,'lc');
  const hasN=!!(NUM.norm(P.fn||'')&&NUM.norm(P.ln||''));const num=hasN?NUM.theme({fn:P.fn,ln:P.ln,un:'',bd:P.bd,ym:'v',mm:'3'}):null;
  NAT={p,astro,bazi,zod,num,hasT,place,V:{astro:astroVec(astro),bazi:baziVec(bazi),zod:zodVec(zod),num:num?numVec(num):{}}}}catch(e){NAT={error:true}}
 return NAT}

/* ---------- lecture des résultats enregistrés par les outils ---------- */
const Q16='+-++-+--+-++-+--+-++++----++-+--+--+-++-';
const WDB={O:[0,.4,-.3,0],C:[.1,-.3,.2,.6],E:[.4,.6,-.3,-.4],A:[-.6,.2,.6,0],N:[-.3,-.2,.1,.2]};
const EB=[[0,.6,0,.1,.2],[0,0,.4,.6,.1],[0,.4,.5,-.1,-.3],[.5,-.1,-.2,.1,.6],[.5,.1,-.6,-.2,.1],[-.2,.3,-.1,.2,.5],[.5,-.4,.6,.1,-.3],[.1,.1,.5,-.6,-.2],[.1,-.2,-.3,.5,-.1]];
const ENN=['La boussole','Le foyer','La flèche','La note bleue','La lanterne','La vigie','Le cerf-volant','Le rempart','La rivière'];
const DN={D:'Le moteur',I:'L’étincelle',S:'Le pilier',C:'L’horloger'};
const fresh=(t,s)=>{if(!t.auto)return true;const R=LS(RUNKEY)||{};return R[t.id]===sigOf(P)&&s&&s.res};
function read(){const D={};
 const b=LS('big-five-v1');if(b&&b.res)D.big5=b.res;
 const a=LS('attachement-v1');if(a&&a.res&&typeof a.res.a==='number')D.att={...a.res,mods:a.mods||{}};
 const s=LS('seize-profils-v1');if(s&&Array.isArray(s.ans)&&s.ans.length===40&&s.ans.every(x=>x!==null)){const v=[0,0,0,0];s.ans.forEach((x,j)=>{v[j%4]+=(Q16[j]==='+'?1:-1)*(x-2)/20});
  const l=(v[0]>=0?'E':'I')+(v[1]>=0?'N':'S')+(v[2]>=0?'F':'T')+(v[3]>=0?'J':'P');D.p16={v,l,n:DATA.P16[l]}}
 const d=LS('disc-elans-v1');if(d&&Array.isArray(d.ans)&&d.ans.length===24&&d.ans.every(x=>x&&x.m!==null&&x.l!==null)){const c=[0,0,0,0];d.ans.forEach(x=>{c[x.m]++;c[x.l]--});const v=c.map(x=>clamp(x/12));
  const o=[0,1,2,3].sort((i,j)=>v[j]-v[i]),L='DISC';const two=v[o[1]]>0&&v[o[1]]>=.6*v[o[0]];const code=L[o[0]]+(two?L[o[1]]:'');D.disc={v,code,top:L[o[0]],n:two?DATA.COMBO[code]:DN[L[o[0]]]}}
 const e=LS('enneagramme-v1');if(e&&Array.isArray(e.ans)&&e.ans.length===54&&e.ans.every(x=>x!==null)){const raw=Array(9).fill(0);let j=0;for(let r=0;r<6;r++)for(let k=0;k<9;k++)raw[(k*4+r*2)%9]+=e.ans[j++];let t=0;raw.forEach((x,i)=>{if(x>raw[t])t=i});D.enn={t,n:ENN[t]}}
 const l=LS('langages-amour-v1');if(l&&l.res&&l.res.top)D.lang=l.res;
 for(const id of ['hd','ved','tarot','maya','ki']){const t=TB[id],x=LS(t.key);if(!locked(id)&&fresh(t,x))D[id]=x.res}
 return D}
function isDone(id,D){const t=TB[id];if(locked(id))return false;if(t.kind==='test')return !!D[id];if(id==='q')return !!(LS('question-v1')||{}).qtext;if(!P)return false;if(t.auto)return !!D[id];return true}

/* ---------- calcul automatique des outils symboliques (la page de l'outil tourne, cachée, et enregistre son résultat) ---------- */
let running=new Set();
function autoRun(ids){const D=read();const todo=ids.filter(id=>TB[id].auto&&!locked(id)&&!D[id]&&!running.has(id));if(!todo.length||!P)return;
 todo.forEach(id=>running.add(id));renderPath();
 (async()=>{for(const id of todo){await runOne(TB[id]);running.delete(id);if(cur)renderPath()}})()}
function runOne(t){return new Promise(res=>{const f=document.createElement('iframe');let done=false;
 const end=()=>{if(done)return;done=true;const x=LS(t.key);if(x&&x.res){const R=LS(RUNKEY)||{};R[t.id]=sigOf(P);SS(RUNKEY,R)}setTimeout(()=>f.remove(),50);res()};
 f.onload=()=>setTimeout(()=>{try{const fm=f.contentDocument.getElementById(t.auto);if(fm)fm.requestSubmit()}catch(e){}setTimeout(end,900)},500);
 setTimeout(end,15000);f.src=`outils/${t.page}.html`;$('runner').appendChild(f)})}

/* ---------- l'entrée : prénom, date de naissance et email, le reste se complète plus tard ---------- */
function openEntry(){const g=P?null:guessProfile(),p=P||(g&&g.p)||{},a=ACCT()||{};
 $('efn').value=p.fn||a.nom||'';$('ebd').value=p.bd||'';$('eerr').textContent='';
 if($('eln')&&!$('eln').value)$('eln').value=p.ln||'';
 if($('email'))$('email').value=a.email||'';if($('enews'))$('enews').checked=!!a.nouvelles}
if($('ef'))$('ef').addEventListener('submit',e=>{e.preventDefault();const E=t=>{$('eerr').textContent=t};
 const fn=$('efn').value.trim(),bd=$('ebd').value.trim(),mail=MAIL()?$('email').value.trim():'';
 if(!fn){E('Écris ton prénom pour commencer.');$('efn').focus();return}
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(bd);if(!m||+m[1]<1900||+m[1]>2100){E('Indique ta date de naissance complète.');$('ebd').focus();return}
 if(MAIL()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){E(mail?'Cet email ne semble pas complet.':'Écris ton email pour commencer.');$('email').focus();return}
 E('');const g=P?null:guessProfile(),old=P,base=P||(g&&g.p)||{ln:'',sx:'',bt:'',pl:'',lat:'',lon:'',tz:'',manual:false};
 P={...base,fn,bd};SS(PKEY,P);spread(P,old);NAT=null;meChip();
 if(MAIL())try{window.MIROIRS_COMPTE.set(fn,mail,!!($('enews')&&$('enews').checked))}catch(err){}
 if(window.FX)FX.pas($('esave'));
 const back=editReturn;editReturn=null;location.hash=back&&back!=='entree'?back:'accueil';show()});

/* ---------- ton portrait : la jauge et les miroirs qui s'allument ---------- */
const LITKEY='app-allumes-v1',PT=TOOLS.filter(t=>t.id!=='q');
function portrait(D){const on=PT.filter(t=>isDone(t.id,D)).map(t=>t.id);return {on,pct:Math.round(100*on.length/PT.length)}}
function gaugeHtml(G){return `<div class="gb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${G.pct}" aria-label="Ton portrait"><i style="width:${G.pct}%"></i></div><span>Ton portrait est complet à <b>${G.pct} %</b> · ${G.on.length} miroir${G.on.length>1?'s':''} allumé${G.on.length>1?'s':''} sur ${PT.length}</span>`}
let toastQ=[],toastT=null;
function celebrate(D){const G=portrait(D),seen=LS(LITKEY)||[];
 const nw=G.on.filter(id=>!seen.includes(id));if(!nw.length)return G;SS(LITKEY,[...new Set([...seen,...G.on])]);
 if(nw.length>=3)toastQ.push({many:nw,G});else nw.forEach(id=>toastQ.push({id,G}));if(!toastT)nextToast(D);return G}
function nextToast(D){const x=toastQ.shift(),el=$('toast');if(!x||!el){toastT=null;return}
 if(x.many)el.innerHTML=`<b class="t">${x.many.length} miroirs viennent de s’allumer</b><div class="r">${esc(list(x.many.map(id=>lc(TB[id].n))))}. Lis ce qu’ils disent juste en dessous.</div><small>Ton portrait est complet à ${x.G.pct} %.</small>`;
 else{const t=TB[x.id],r=summary(x.id,D);el.innerHTML=`<b class="t">Nouveau miroir allumé : ${esc(t.n)}</b>${r?`<div class="r">${r}</div>`:''}<small>Ton portrait est maintenant complet à ${x.G.pct} %.</small>`}
 el.classList.add('on');if(window.FX)FX.bravo();toastT=setTimeout(()=>{el.classList.remove('on');toastT=setTimeout(()=>nextToast(D),400)},toastQ.length?3200:5200)}
if($('toast'))$('toast').onclick=()=>{$('toast').classList.remove('on')};

window.MIROIRS_MODIF=()=>{editReturn=location.hash.slice(1)||'accueil';if(editReturn==='entree')editReturn='accueil';go('entree')};

/* ---------- « pour aller plus loin » : après chaque morceau de réponse ---------- */
function plusHtml(I,D,ch,where){const S=[];
 const lk=[...new Set([...ch,...NEEDP])].filter(id=>NEEDP.includes(id)&&locked(id));
 const unlock=()=>S.push({t:'Ajoute ton heure et ton lieu de naissance',p:`Deux minutes, et tu débloques ${list(lk.map(id=>lc(TB[id].n)))}.`,b:'<button class="btn" data-unlock="1">Les ajouter</button>'});
 const tests=[...ch,...I.reco,...TOOLS.map(t=>t.id)].filter((id,i,a)=>a.indexOf(id)===i&&TB[id].kind==='test'&&!isDone(id,D));
 const lkMine=lk.some(id=>ch.includes(id));
 if(lkMine)unlock();
 tests.slice(0,lkMine?1:2).forEach(id=>{const t=TB[id];S.push({t:`${hasStarted(id)?'Termine':'Passe'} « ${t.n} » (${t.min} min)`,p:I.why[t.id]||t.blurb,b:`<button class="btn sec" data-plus="${id}">${hasStarted(id)?'Reprendre':'Commencer'}</button>`})});
 if(!lkMine&&lk.length&&S.length<3)unlock();
 if(where==='rep'&&S.length<3){const o=INT.find(x=>x.k!==I.k&&!(LS(SELKEY)||{})['vu_'+x.k]);if(o)S.push({t:`Explore aussi « ${o.n} »`,p:o.q+'. Tes tests et tes miroirs déjà prêts serviront aussi pour cette question.',b:`<button class="btn sec" data-q="${o.k}">Y aller</button>`})}
 if(!S.length)return '';
 return `<section class="plus"><h3>${where==='rep'?'Pour aller plus loin':'La suite, si tu veux aller plus loin'}</h3><p class="small muted" style="margin:0">Chaque étape affine ta lettre. Tu peux t’arrêter quand tu veux, tout reste enregistré.</p><ol>${S.slice(0,3).map(x=>`<li><b>${esc(x.t)}</b><p>${esc(x.p)}</p>${x.b}</li>`).join('')}</ol></section>`}
function bindPlus(root){if(!root)return;
 root.querySelectorAll('[data-unlock]').forEach(b=>b.onclick=()=>{editReturn=location.hash.slice(1)||'parcours';go('profil')});
 root.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{const id=b.dataset.plus;if(!chosen().includes(id)){SEL[cur]=[...chosen(),id];SS(SELKEY,{...(LS(SELKEY)||{}),...SEL,last:cur})}openTool(id)});
 root.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{cur=b.dataset.q;SS(SELKEY,{...(LS(SELKEY)||{}),last:cur});go('parcours')})}

/* ---------- navigation ---------- */
const VIEWS={entree:'vEntree',accueil:'vHome',profil:'vProf',parcours:'vPath',rapport:'vRep'};
function go(v){if(location.hash.slice(1)!==v)location.hash=v;else show()}
function show(){let v=location.hash.slice(1)||'accueil';if(!VIEWS[v]||!$(VIEWS[v]))v='accueil';
 if(needsEntry())v='entree';else if(v==='entree'&&!editReturn)v='accueil';
 if((v==='parcours'||v==='rapport')&&!cur){cur=(LS(SELKEY)||{}).last||null;if(!cur)v='accueil'}
 if((v==='parcours'||v==='rapport')&&!P)v='profil';
 for(const k in VIEWS)if($(VIEWS[k]))$(VIEWS[k]).hidden=VIEWS[k]!==VIEWS[v];
 if(v==='entree')openEntry();if(v==='accueil')renderHome();if(v==='profil')openProfile();if(v==='parcours')renderPath();if(v==='rapport')renderReport();if(v==='agenda')renderAgenda();tabs(v);
 window.scrollTo({top:0,behavior:'auto'})}
addEventListener('hashchange',show);
$('home').onclick=()=>go('accueil');if($('qChip'))$('qChip').onclick=()=>go('accueil');$('back1').onclick=()=>go('accueil');

function moreMissing(){if(!P)return [];const m=[];if(!P.ln)m.push({t:'ton nom de naissance',what:'ta numérologie'});if(!P.sx)m.push({t:'femme ou homme',what:'tes cycles chinois de 10 ans'});const noBt=!P.bt&&!P.noT,noPl=!P.pl&&!P.lat;if(noBt||noPl)m.push({t:noBt&&noPl?'ton heure et ton lieu de naissance':noBt?'ton heure de naissance':'ton lieu de naissance',what:'ton thème astral complet, ton Human Design et ton ciel védique'});return m}
function renderHome(){const D=read();agHome();{const G=portrait(D),g=$('hGauge');if(g){g.hidden=!P||!G.on.length;g.innerHTML=gaugeHtml(G)}}
 {const hc=$('hComplete');if(hc){const mm=moreMissing();if(P&&mm.length){hc.hidden=false;hc.innerHTML=`<img class="ic" src="icones/icone-192.png" alt=""><b>Ton portrait peut aller plus loin</b><p>Ajoute ${esc(list(mm.map(x=>x.t)))} pour débloquer ${esc(list(mm.map(x=>x.what)))}.</p><div class="acts"><button type="button" class="btn" id="hcGo">Compléter mon portrait</button></div>`;hc.querySelector('#hcGo').onclick=()=>{editReturn='accueil';go('profil')}}else hc.hidden=true}}
 $('hTitle').textContent=P?`${first(P.fn)}, qu’est-ce qui te travaille en ce moment ?`:'Qu’est-ce qui te travaille en ce moment ?';
 $('ints').innerHTML=INT.filter(i=>i.k!=='jour').map(i=>{const ch=(SEL[i.k]||i.reco),dn=ch.filter(id=>isDone(id,D)).length;
  return `<button class="int" data-k="${i.k}">${ICON[i.k](i.c)}<b>${esc(i.n)}</b><span>${esc(i.q)}</span>${P&&dn?`<em class="st">${dn}/${ch.length} prêts</em>`:''}</button>`}).join('');
 $('ints').querySelectorAll('.int').forEach(b=>b.onclick=()=>{if(window.FX)FX.pas(b);cur=b.dataset.k;SS(SELKEY,{...(LS(SELKEY)||{}),last:cur,['vu_'+cur]:1});go(P&&P.bd?'parcours':'profil')});
 const nT=TOOLS.filter(t=>t.kind==='test'&&isDone(t.id,D)).length;
 $('homeFoot').textContent=`Seize outils réunis : six tests de personnalité et dix miroirs symboliques. ${nT?`Tu as déjà passé ${nT} test${nT>1?'s':''} sur 6 ; ils servent pour toutes tes questions.`:'Un test passé une fois sert pour toutes tes questions.'}`}

function openProfile(){const g=P?null:guessProfile();fillForm(P||(g&&g.p));$('pfrom').textContent=g?`J’ai repris ce que tu avais saisi dans ${g.from}. Vérifie et complète.`:'';
 $('pTitle').textContent=!P?'D’abord, dis-moi qui tu es':moreMissing().length?'Complète ton portrait':'Tes données de naissance';
 if($('pSub'))$('pSub').textContent=!P?'Une seule fois. Tous les outils réutilisent ces données, tu n’auras pas à les retaper. Elles restent dans ce navigateur.':'Chaque information ajoutée allume de nouveaux miroirs : ton nom de naissance pour la numérologie, femme ou homme pour tes cycles chinois, ton heure et ton lieu de naissance pour ton thème astral complet, ton Human Design et ton ciel védique. Tout est facultatif, et tout reste dans ce navigateur.';$('pcancel').hidden=!P;$('perr').textContent=''}

/* ---------- parcours ---------- */
function chosen(){const I=IB[cur];return SEL[cur]||I.reco.slice()}
function renderPath(){if(!cur||!P)return;const I=IB[cur],D=read(),ch=chosen();
 $('pIcon').innerHTML=ICON[I.k](I.c);$('pathT').textContent=I.n;$('pathQ').textContent=I.q;
 const tests=ch.filter(id=>TB[id].kind==='test'),syms=ch.filter(id=>TB[id].kind!=='test');
 {const G=celebrate(D);if($('pGauge'))$('pGauge').innerHTML=gaugeHtml(G)}
 $('pathIntro').textContent=`${first(P.fn)}, voici d’abord ce que tes miroirs disent déjà sur cette question. Plus bas, de quoi aller plus loin.`;
 const toolsIntro=`Coche ou décoche ce que tu veux. `+
  (tests.length?`Les tests se passent un par un (de 5 à 8 minutes chacun) ; tu peux t’arrêter et revenir quand tu veux. `:'')+(syms.length?'Les miroirs symboliques se calculent tout seuls à partir de ta naissance ; ouvre-les pour lire leur lettre complète.':'');
 const others=TOOLS.filter(t=>!ch.includes(t.id)&&(t.id!=='q'||cur==='famille'));
 const row=(t,on)=>{const done=isDone(t.id,D),run=running.has(t.id),why=(on&&I.why[t.id])||t.blurb,r=done?summary(t.id,D):'',lk=locked(t.id);
  if(lk)return `<div class="tool${on?'':' off'}"><input type="checkbox" class="tbox" data-id="${t.id}" ${on?'checked':''} aria-label="Utiliser ${esc(t.n)}">
   <div class="ti"><b>${esc(t.n)}</b><span class="tag ${EV[t.ev][1]}">${EV[t.ev][0]}</span> <span class="state s-lock">🔒 Avec ton heure et ton lieu</span><p class="why">${esc(t.sys)} · ${esc(why)}</p></div>
   <button class="btn sec go" data-unlock="1">Débloquer</button></div>`;
  const state=run?'<span class="state s-run">Calcul en cours…</span>':done?'<span class="state s-ok">✓ Prêt</span>':t.kind==='test'?`<span class="state s-todo">À passer · ${t.min} min</span>`:t.id==='q'?'<span class="state s-todo">À explorer</span>':'<span class="state s-todo">À calculer</span>';
  return `<div class="tool${on?'':' off'}"><input type="checkbox" class="tbox" data-id="${t.id}" ${on?'checked':''} aria-label="Utiliser ${esc(t.n)}">
   <div class="ti"><b>${esc(t.n)}</b><span class="tag ${EV[t.ev][1]}">${EV[t.ev][0]}</span> ${state}<p class="why">${esc(t.sys)} · ${esc(why)}</p>${r?`<p class="res">${r}</p>`:''}</div>
   <button class="btn ${done?'sec':''} go" data-open="${t.id}">${t.kind==='test'?(done?'Revoir':(hasStarted(t.id)?'Reprendre':'Passer le test')):'Ouvrir'}</button></div>`};
 const grp=(h,ids,on)=>ids.length?`<div class="group"><h3>${h}</h3>${ids.map(id=>row(TB[id],on)).join('')}</div>`:'';
 const REL=new Set([...I.reco,...Object.keys(I.why||{})]);
 const doneIds=[...ch.filter(id=>isDone(id,D)),...TOOLS.map(t=>t.id).filter(id=>!ch.includes(id)&&id!=='q'&&REL.has(id)&&isDone(id,D))];
 const ans=doneIds.map(id=>{try{const r=reading(id,I,D);return r&&r.h?{id,...r}:null}catch(e){return null}}).filter(Boolean).slice(0,6);
 const ansH=`<h2 style="margin-top:22px">Ce que tes miroirs disent déjà</h2>`+(ans.length?`<div class="cards">${ans.map(r=>{const t=TB[r.id];return `<div class="rc"><div class="sys">${esc(t.sys)} <span class="tag ${EV[t.ev][1]}">${EV[t.ev][0]}</span></div><h3>${esc(r.h)}</h3><p>${esc(r.p)}</p><button class="linkb open" data-open="${r.id}">${FOCUS[I.k]?'Lire la réponse complète →':'Lire la lettre complète →'}</button></div>`}).join('')}</div>
  <div class="acts" style="margin-top:14px"><button class="btn" data-rep="1">Lire ma lettre croisée</button></div>`:`<p class="empty">${running.size?'Tes miroirs sont en train de s’allumer…':'Aucun miroir n’est encore allumé pour cette question. Commence par l’une des étapes ci-dessous.'}</p>`);
 const toolsH=`<p class="muted small">${esc(toolsIntro)}</p>`+grp('Tes tests',tests,true)+grp('Tes miroirs symboliques',syms,true)+
  (others.length?`<details class="why" style="margin-top:26px"><summary>Ajouter d’autres outils (${others.length})</summary><div>${others.map(t=>row(t,false)).join('')}</div></details>`:'');
 /* dès qu'une réponse est là, la liste complète des outils se range derrière un titre qu'on touche pour l'ouvrir */
 const allOpen=!ans.length||($('allTools')&&$('allTools').open);
 $('pathList').innerHTML=ansH+plusHtml(I,D,ch,'path')+(ans.length?`<details class="alltools" id="allTools"${allOpen?' open':''}><summary><h2>Tous tes outils pour cette question</h2><span class="small muted">${ch.length} outils · touche pour ${allOpen?'replier':'les voir'}</span></summary>${toolsH}</details>`:`<h2 style="margin-top:34px">Tous tes outils pour cette question</h2>`+toolsH);
 if($('allTools'))$('allTools').ontoggle=e=>{const sp=e.target.querySelector('summary .small');if(sp)sp.textContent=`${ch.length} outils · touche pour ${e.target.open?'replier':'les voir'}`;if(e.target.open&&window.FX)FX.pas(null)};
 if(window.Decouvre)Decouvre.suite($('pathList').querySelectorAll('.cards > .rc'),{colle:false,cle:'p:'+cur,titres:ans.map(r=>TB[r.id].sys),textes:ans.map((r,i)=>['Ce miroir a une réponse pour toi. Retourne la carte.','Un autre regard sur ta question.','Encore une pièce de ton portrait.'][i%3])});
 $('pathList').querySelectorAll('.tbox').forEach(c=>c.onchange=()=>{const s=chosen().filter(x=>x!==c.dataset.id);if(c.checked)s.push(c.dataset.id);SEL[cur]=s;SS(SELKEY,{...(LS(SELKEY)||{}),...SEL,last:cur});renderPath()});
 $('pathList').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openTool(b.dataset.open));$('pathList').querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>go('rapport'));
 bindPlus($('pathList'));
 const nd=ch.filter(id=>isDone(id,D)).length;$('cnt').textContent=`${nd} outil${nd>1?'s':''} prêt${nd>1?'s':''} sur ${ch.length}`;$('progI').style.width=(ch.length?100*nd/ch.length:0)+'%';
 $('toRep').disabled=nd<1;
 SUIVI('parcours',{q:I.n,choisis:ch.map(id=>TB[id].n),faits:ch.filter(id=>isDone(id,D)).map(id=>TB[id].n)});
 autoRun(ch)}
function hasStarted(id){const k={big5:'big-five-v1',att:'attachement-v1',p16:'seize-profils-v1',disc:'disc-elans-v1',enn:'enneagramme-v1',lang:'langages-amour-v1'}[id];const s=LS(k);
 return !!(s&&Array.isArray(s.ans)&&s.ans.some(x=>x!==null&&!(x&&x.m===null&&x.l===null)))}
$('toRep').onclick=()=>go('rapport');

/* ---------- l'outil en plein écran ---------- */
let lastFocus=null;
function openTool(id){const t=TB[id];$('fr').onload=privFoot;window.__outil=id;try{window.__res=JSON.stringify(read()[id]||null)}catch(err){window.__res='null'}if($('toast'))$('toast').classList.remove('on');if(cur&&IB[cur])SUIVI('ouvert',{q:IB[cur].n,outil:t.n});lastFocus=document.activeElement;$('ovT').textContent=`${t.n} · ${t.sys}`;$('fr').src=`outils/${t.page}.html`;$('ov').hidden=false;$('ovMode').hidden=true;if(showFocus(id))$('ovMode').hidden=true;document.body.style.overflow='hidden';$('ovBack').focus()}
/* ---------- réponse centrée sur la question, avant l'analyse complète de l'outil ---------- */
const gz60=i=>({s:((i%10)+10)%10,b:((i%12)+12)%12,i});
const YR=365.2422*864e5;
function dayun(B,sx){if(!sx||!B.utc)return null;const fwd=(B.P[0].s%2===0)===(sx==='m');
 const lam=WX.sunCalc(B.utc).lam,mIdx=Math.floor((((lam-315)%360)+360)%360/30);
 const jie=fwd?WX.termTime(315+30*(mIdx+1),B.utc+15*864e5):WX.termTime(315+30*mIdx,B.utc-15*864e5);
 const yrs=Math.abs(jie-B.utc)/864e5/3,start=B.utc+yrs*YR,L=[];
 for(let k=1;k<=9;k++)L.push({...gz60(((B.P[1].i+(fwd?k:-k))%60+60)%60),from:start+(k-1)*10*YR,age:yrs+(k-1)*10});return {fwd,yrs,L}}
const pilEl=p=>[WX.stemEl(p.s),WX.BR_EL[p.b]];
const pilN=p=>`${WX.STEMS[p.s]}${WX.BRANCHES[p.b]}`;
const ageTxt=a=>`${Math.floor(a)} ans`;
const ENN_AB=['Tu veux que tout soit juste : tu peux refuser de gagner « trop » ou mal. Ta clé : accepter qu’un travail bien fait mérite d’être bien payé.','Tu donnes beaucoup et tu demandes peu : l’argent te gêne quand il est pour toi. Ta clé : apprendre à recevoir sans te justifier.','La réussite te motive, au risque de te mesurer à ce que tu gagnes. Ta clé : choisir des objectifs qui te ressemblent vraiment.','Tu veux que l’argent serve à quelque chose de beau et d’unique. Ta clé : ne pas laisser l’humeur du jour décider de tes dépenses.','Tu as peur de manquer, alors tu gardes et tu restes discret·e. Ta clé : investir aussi dans ce qui te nourrit, pas seulement dans ce qui te protège.','La sécurité compte d’abord : l’inquiétude peut te faire refuser des occasions. Ta clé : un plan simple, puis oser un pas mesuré.','Tu aimes les possibilités et le plaisir, l’argent peut filer vite. Ta clé : une petite règle d’épargne automatique, pour garder ta liberté.','Tu sais te battre pour ce qui te revient. Ta clé : demander ta juste valeur sans en faire un combat.','Tu évites les conflits, y compris pour parler d’argent. Ta clé : poser un chiffre, calmement, et ne pas le retirer.'];
const ZOD_AB=['débrouillard, il sait repérer les occasions et mettre de côté','patient, il construit sa richesse lentement mais sûrement','audacieux, il gagne par élans, au risque de tout jouer d’un coup','prudent et fin, il prospère dans la douceur et les bons accords','ambitieux, il voit grand et attire la chance quand il ose','stratège, il gagne par la réflexion et l’intuition','libre, il gagne en bougeant, mais doit apprendre à garder','généreux, il prospère quand on l’entoure et qu’il crée','ingénieux, il trouve toujours une solution pour rebondir','méticuleux, il gagne par la rigueur et le travail soigné','loyal, il préfère la sécurité au gain rapide','généreux et chanceux, il profite de la vie, parfois trop'];
const NUM_AY={1:'année de départ : bon moment pour lancer une source de revenu',2:'année d’associations : l’abondance passe par les accords et la patience',3:'année d’expression : te montrer t’ouvre des portes',4:'année de construction : organise, épargne, consolide',5:'année de changement : des occasions arrivent, garde la tête froide',6:'année de responsabilités : l’argent sert ceux que tu aimes, pense aussi à toi',7:'année de recul : pas l’année pour risquer, plutôt pour te former',8:'année de récolte : la plus favorable pour la réussite matérielle',9:'année de bilan : termine, trie, prépare le prochain cycle'};
const B5_AB={C:['Ton cadre est solide : épargner, suivre un budget, tenir tes engagements te vient naturellement.','Tu préfères la souplesse au budget serré : une règle automatique (virement le jour de la paie) te protège sans te contraindre.'],
 N:['Tu ressens fort : l’argent peut devenir une source d’inquiétude. Quand l’angoisse monte, écris le chiffre réel : il est souvent moins effrayant que la peur.','Tu restes plutôt calme face à l’argent : un atout pour décider et négocier.'],
 O:['Ta curiosité t’ouvre des idées et des chemins nouveaux pour gagner ta vie.','Tu préfères ce qui a fait ses preuves : ton abondance vient du solide et du connu.'],
 E:['Ton énergie sociale est un capital : ton réseau peut t’apporter des occasions.','Tu gagnes mieux en profondeur qu’en réseau : ton travail parle pour toi.']};
function fCard(h,body){return `<section class="fcard"><h3>${h}</h3>${body}</section>`}
function focusAbond(id,D){const N=natal(),k='abond';
 if(id==='wx'&&N&&N.bazi){const B=N.bazi,dm=B.st.dm,w=WX.ctl(dm),x=B.bal[w],sup=WX.mother(dm),pct=Math.round(x*100);
  let h=`<p class="lead">Dans le BaZi, la richesse est l’élément que ton élément maître façonne. Toi, tu es ${WX.LE[dm]} : ta richesse, c’est <b>${WX.LE[w]}</b>.</p>`;
  h+=fCard('Ta richesse dans ton thème',`<p>${cap(WX.LE[w])} représente environ <b>${pct} %</b> de ton thème : ${x>=.25?'elle est bien présente, les occasions ne manquent pas':x>=.12?'elle est présente, sans excès':'elle est discrète : elle se construit plus qu’elle ne tombe du ciel'}.</p><p>${B.st.strong?`Ton élément maître est bien soutenu : tu as la force de porter ce que tu gagnes. Ose demander ta juste valeur et prendre des responsabilités.`:x>=.25?`Ton élément maître est peu soutenu alors que la richesse est forte : on dit que la richesse « pèse ». Avance avec des appuis (associé, mentor, formation), sans tout porter seul·e.`:`Ton élément maître a besoin de soutien : ton abondance passe d’abord par ${WX.LE[sup]} (ce qui te nourrit : apprendre, te reposer, être entouré·e), puis par ${WX.LE[w]}.`}</p>`);
  const dy=dayun(B,P&&P.sx),now=Date.now();
  if(dy){const rows=dy.L.map(d=>{const e=pilEl(d),rich=e.includes(w),appui=!B.st.strong&&(e.includes(sup)||e.includes(dm)),cur=now>=d.from&&now<d.from+10*YR;
    return `<li class="${cur?'now':''}"><b>${ageTxt(d.age)} à ${ageTxt(d.age+10)}</b> · ${pilN(d)} ${rich?'<span class="tg rich">richesse visible</span>':''}${appui?'<span class="tg ap">appui</span>':''}${cur?' <i>(en ce moment)</i>':''}</li>`}).join('');
   const c=dy.L.find(d=>now>=d.from&&now<d.from+10*YR),ce=c?pilEl(c):[];
   h+=fCard('Tes grands cycles de 10 ans (大运)',`<p>${c?(ce.includes(w)?`Ton cycle actuel porte ${WX.LE[w]} : c’est une décennie où la richesse se montre. Saisis les occasions, ${B.st.strong?'tu as la force de les porter':'mais entoure-toi pour ne pas t’épuiser'}.`:`Ton cycle actuel ne porte pas directement ${WX.LE[w]} : c’est plutôt une décennie pour ${ce.includes(sup)?'apprendre et te renforcer':ce.includes(dm)?'t’affirmer et nouer des alliances':'bâtir les bases de ta future abondance'}.`):''}</p><ul class="dy">${rows}</ul>`)}
  else h+=fCard('Tes grands cycles de 10 ans (大运)','<p>Indique si tu es une femme ou un homme (dans « Mes données ») pour calculer tes cycles de 10 ans.</p>');
  const y0=new Date().getFullYear(),yrs=[0,1,2,3,4,5].map(i=>{const y=y0+i,p=gz60(((y-4)%60+60)%60),e=pilEl(p);return {y,p,rich:e.includes(w)}});
  h+=fCard('Les années qui viennent (流年)',`<ul class="dy">${yrs.map(o=>`<li class="${o.y===y0?'now':''}"><b>${o.y}</b> · ${pilN(o.p)} (${WX.ANIMALS[o.p.b]}) ${o.rich?'<span class="tg rich">année de richesse</span>':''}</li>`).join('')}</ul><p>${yrs.filter(o=>o.rich).length?`Les années marquées portent ${WX.LE[w]} : de bons moments pour négocier, lancer, demander.`:`Aucune de ces années ne porte directement ${WX.LE[w]} : avance par petites étapes régulières.`}</p>`);
  h+=fCard('Ce que tu peux faire',`<ul><li>Porte ${list(WX.SH[w].slice(0,2))} les jours où tu parles d’argent : ce sont les couleurs ${WX.DU[w]}.</li><li>${B.st.strong?'Fixe un chiffre pour ta prochaine demande (salaire, tarif) et dis-le sans t’excuser.':'Avant de viser plus, renforce ta base : repos, formation, une personne de confiance.'}</li><li>Note chaque soir une chose reçue : recevoir s’apprend.</li></ul><p class="small muted">Lecture symbolique, pas une prévision financière.</p>`);
  return h}
 if(id==='astro'&&N&&N.astro){const c=N.astro,J=c.pls[5],V=c.pls[3],Js=sgn(J.lon),Vs=sgn(V.lon),H2=c.ang?sgn(c.ang.cusps[1]):null;
  let h=`<p class="lead">En astrologie, trois repères parlent d’abondance : Jupiter (par où la chance arrive), Vénus (ce que tu valorises et ce qui te fait plaisir) et la maison II (ce que tu gagnes et gardes).</p>`;
  h+=fCard(`Jupiter en ${Js.n}${J.house?`, maison ${J.house}`:''}`,`<p>Ta chance grandit ${EL_ABOND[Js.el]}.${J.house?` En maison ${J.house}, elle se montre surtout ${HOUSE_AB[J.house]}.`:''}${J.retro?' Jupiter était rétrograde à ta naissance : ta chance mûrit de l’intérieur, souvent plus tard.':''}</p>`);
  h+=fCard(`Vénus en ${Vs.n}`,`<p>Ce qui a de la valeur pour toi, et ce qui t’attire : ${lc(VEN_AB[Vs.el])}.</p>`);
  h+=H2?fCard(`Ta maison II en ${H2.n}`,`<p>Ta sécurité matérielle se construit ${EL_H2[H2.el]}.${c.pls.filter(q=>q.house===2).length?` Planètes dans ta maison II : ${list(c.pls.filter(q=>q.house===2).map(q=>q.name))}. Elles colorent ta façon de gagner.`:''}</p>`):fCard('Ta maison II','<p>Ajoute ton heure et ton lieu de naissance : ta maison II dira comment tu gagnes et gardes.</p>');
  h+=fCard('Ce que tu peux faire',`<ul><li>${{0:'Ose te montrer : propose, lance, demande.',1:'Construis pas à pas : un objectif chiffré, un plan simple.',2:'Active ton réseau : parle de ce que tu fais à trois personnes ce mois-ci.',3:'Écoute ton intuition sur les choix d’argent, puis vérifie les chiffres.'}[Js.el]}</li></ul><p class="small muted">Lecture symbolique, pas une prévision financière.</p>`);return h}
 if(id==='num'&&N&&N.num){const o=N.num,b=NUM.base(o.lp),cy=NUM.cycles(o,new Date()),ay=NUM.base(cy.ay),eb=NUM.base(o.ex);
  return `<p class="lead">En numérologie, ton chemin de vie dit par où vient ton abondance, et ton année personnelle dit le bon moment.</p>`+
   fCard(`Chemin de vie ${NUM.fmt(o.lp)}`,`<p>${NUM_AB[b]}</p>`)+fCard(`Expression ${NUM.fmt(o.ex)}`,`<p>Tes talents pour gagner ta vie : ${lc((NUM.N[o.ex]||NUM.N[eb]).t)}. ${(NUM.N[o.ex]||NUM.N[eb]).v||''}</p>`)+
   fCard(`${new Date().getFullYear()} : année personnelle ${NUM.fmt(cy.ay)}`,`<p>C’est une ${NUM_AY[ay]}.</p>${ay!==8?`<p>Ta prochaine année 8, la plus favorable à la réussite matérielle : <b>${new Date().getFullYear()+((8-ay+9)%9)}</b>.</p>`:''}`)+
   `<p class="small muted">Lecture symbolique, pas une prévision financière.</p>`}
 if(id==='zod'&&N&&N.zod){const z=N.zod,A=ZOD.ANI[z.a],ny=ZOD.sign(Date.now(),'lc'),r=ZOD.rel(z.a,ny.a),Y=ZOD.YEAR[r];
  return `<p class="lead">Dans la tradition chinoise, chaque animal a sa façon de prospérer.</p>`+fCard(`${A.n}`,`<p>Le ${A.n} est ${ZOD_AB[z.a]}.</p>`)+fCard(`Cette année du ${ZOD.ANI[ny.a].n}`,`<p>${Y?Y[0]+'. '+Y[1]:'Une année neutre pour ton animal.'}</p>`)}
 if(id==='enn'){if(!D.enn)return null;return `<p class="lead">Ton type d’ennéagramme dit ce qui se joue pour toi avec l’argent et la réussite.</p>`+fCard(`${esc(D.enn.n)} (type ${D.enn.t+1})`,`<p>${ENN_AB[D.enn.t]}</p>`)}
 if(id==='big5'){if(!D.big5)return null;const R=D.big5;return `<p class="lead">Tes grands traits disent comment tu gères l’argent au quotidien.</p>`+['C','N','O','E'].map(t=>fCard({C:'Ton cadre',N:'Ta sensibilité',O:'Ta curiosité',E:'Ton énergie sociale'}[t]+` : ${R[t]}/100`,`<p>${B5_AB[t][t==='N'?(R[t]>=55?0:1):(R[t]>=50?0:1)]}</p>`)).join('')}
 return null}
const HOUSE_AB={1:'quand tu te mets en avant',2:'dans tes revenus et tes biens',3:'par la parole, l’écrit, les échanges',4:'par la famille, la maison, l’immobilier',5:'par la créativité et le plaisir',6:'par le travail du quotidien bien fait',7:'par les associations et le couple',8:'par les ressources partagées, les héritages, les placements',9:'par les études, les voyages, l’international',10:'par la carrière et la reconnaissance',11:'par les amis, les réseaux, les projets collectifs',12:'dans l’ombre, par le soin et le retrait'};
const VEN_AB=['L’audace, l’indépendance et ce qui te met en mouvement','Le beau, le confort, ce qui dure','Les échanges, les idées, la variété','Le lien, la douceur, ce qui touche le cœur'];
const FOCUS={abond:focusAbond};
/* ---------- réponses centrées : toutes les questions ---------- */
const STARS={couple:B=>{const dm=B.st.dm,f=P&&P.sx==='f';return {el:f?WX.ctrlBy(dm):WX.ctl(dm),nom:f?'l’étoile du partenaire (pour une femme, l’élément qui contrôle ton élément maître)':'l’étoile de la partenaire (pour un homme, l’élément que ton élément maître façonne)',tag:'cœur ouvert'}},
 famille:B=>({el:WX.mother(B.st.dm),nom:'l’élément ressource (ce qui te nourrit, lié à la mère et aux racines)',tag:'soutien des tiens'}),
 travail:B=>({el:WX.ctrlBy(B.st.dm),nom:'l’élément du cadre et de la reconnaissance (carrière, responsabilités)',tag:'carrière visible',el2:WX.gen(B.st.dm),nom2:'l’élément de ton talent et de ton expression'}),
 sens:B=>{const u=B.st.strong?[WX.gen(B.st.dm),WX.ctl(B.st.dm),WX.ctrlBy(B.st.dm)].sort((a,b)=>B.bal[a]-B.bal[b])[0]:(B.bal[WX.mother(B.st.dm)]<B.bal[B.st.dm]?WX.mother(B.st.dm):B.st.dm);return {el:u,nom:'ton élément utile (celui qui rééquilibre ton thème)',tag:'élan juste'}}};
function wxStar(k,B){const S=STARS[k](B),w=S.el,x=B.bal[w],now=Date.now(),y0=new Date().getFullYear();
 let h=fCard(`${cap(WX.LE[w])} : ${S.nom.split(' (')[0]}`,`<p>Dans le BaZi, pour ta question, on regarde ${S.nom}. Chez toi, c’est <b>${WX.LE[w]}</b>, qui représente environ <b>${Math.round(x*100)} %</b> de ton thème : ${x>=.25?'il est bien présent':x>=.12?'il est présent, sans excès':x>=.04?'il est discret, il se cultive':'tu le trouves plutôt à l’extérieur : chez les autres, dans des lieux, des saisons ou des couleurs qui le portent'}.</p>${S.el2!=null?`<p>Et ${S.nom2} : <b>${WX.LE[S.el2]}</b> (${Math.round(B.bal[S.el2]*100)} %).</p>`:''}`);
 const dy=dayun(B,P&&P.sx);
 if(dy){const c=dy.L.find(d=>now>=d.from&&now<d.from+10*YR);h+=fCard('Tes grands cycles de 10 ans (大运)',`${c?`<p>${pilEl(c).includes(w)?`Ta décennie actuelle porte ${WX.LE[w]} : c’est un temps fort pour ta question.`:`Ta décennie actuelle ne porte pas directement ${WX.LE[w]} : elle prépare le terrain.`}</p>`:''}<ul class="dy">${dy.L.map(d=>{const cur=now>=d.from&&now<d.from+10*YR;return `<li class="${cur?'now':''}"><b>${ageTxt(d.age)} à ${ageTxt(d.age+10)}</b> · ${pilN(d)} ${pilEl(d).includes(w)?`<span class="tg rich">${S.tag}</span>`:''}${cur?' <i>(en ce moment)</i>':''}</li>`}).join('')}</ul>`)}
 else h+=fCard('Tes grands cycles de 10 ans (大运)','<p>Indique si tu es une femme ou un homme (dans « Mes données ») pour les calculer.</p>');
 const yrs=[0,1,2,3,4,5].map(i=>{const y=y0+i,p=gz60(((y-4)%60+60)%60);return {y,p,on:pilEl(p).includes(w)}});
 h+=fCard('Les années qui viennent (流年)',`<ul class="dy">${yrs.map(o=>`<li class="${o.y===y0?'now':''}"><b>${o.y}</b> · ${pilN(o.p)} (${WX.ANIMALS[o.p.b]}) ${o.on?`<span class="tg rich">${S.tag}</span>`:''}</li>`).join('')}</ul>`);return h}
const ORD=n=>n===1?'1re':n+'e';
function astroEx(k,c){const S=i=>sgn(c.pls[i].lon),A=c.ang,cu=i=>A?sgn(A.cusps[i]):null,inH=n=>c.pls.filter(q=>q.house===n).map(q=>q.name);
 const H=(n,lbl,txt)=>{const s=cu(n-1);if(!s)return fCard(`Ta maison ${['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n]}`,`<p>Ajoute ton heure et ton lieu de naissance : ta maison ${['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n]} dirait ${txt}.</p>`);const pl=inH(n);return fCard(`Ta maison ${['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n]} en ${s.n}`,`<p>${lbl} : ${lc(s.k)}.${pl.length?` Planètes présentes : ${list(pl)}.`:''}</p>`)};
 if(k==='couple')return fCard(`Vénus en ${S(3).n}`,`<p>Ce qui t’attire et ta façon d’aimer : ${lc(S(3).k)}. Tu as besoin ${EL_LOVE[S(3).el]}.</p>`)+fCard(`Mars en ${S(4).n}`,`<p>Ton désir et ta façon d’aller vers l’autre : ${lc(S(4).k)}.</p>`)+(c.moonSure?fCard(`Lune en ${S(1).n}`,`<p>Ce qui te rassure dans le lien : ${lc(S(1).k)}.</p>`):'')+H(7,'Le partenaire que tu cherches, ou que tu attires','le partenaire que tu attires');
 if(k==='famille')return (c.moonSure?fCard(`Lune en ${S(1).n}`,`<p>La Lune parle de la mère et de ce qui te rassure depuis l’enfance : ${lc(S(1).k)}.</p>`):'')+fCard(`Saturne en ${S(6).n}`,`<p>Saturne parle du père, des règles et de l’autorité reçues : ${lc(S(6).k)}.</p>`)+H(4,'Tes racines et ton foyer','tes racines et ton foyer');
 if(k==='travail')return (A?fCard(`Milieu du ciel en ${sgn(A.mc).n}`,`<p>Ta vocation, ce que tu veux accomplir aux yeux du monde : ${lc(sgn(A.mc).k)}.${inH(10).length?` Planètes en maison X : ${list(inH(10))}.`:''}</p>`):fCard('Ton milieu du ciel','<p>Ajoute ton heure et ton lieu : ton milieu du ciel dirait ta vocation.</p>'))+fCard(`Mars en ${S(4).n}, Saturne en ${S(6).n}`,`<p>Tu avances ${EL_WORK[S(4).el]}. Saturne montre là où tu construis dans la durée : ${lc(S(6).k)}.</p>`);
 if(k==='sens')return fCard(`Jupiter en ${S(5).n}`,`<p>Ce qui t’élargit et te donne foi : ${lc(S(5).k)}.</p>`)+H(9,'Ta quête de sens, tes horizons','ta quête de sens');
 if(k==='annee'){const now=new Date(),T=ASTRO.C&&ASTRO.C.planets?ASTRO.C.planets(now):null;if(!T)return '';const sun=Math.floor(c.pls[0].lon/30),hJ=((Math.floor(T[5].lon/30)-sun+12)%12)+1,hS=((Math.floor(T[6].lon/30)-sun+12)%12)+1;
  return fCard(`Jupiter passe en ${sgn(T[5].lon).n}`,`<p>Compté depuis ton Soleil, il traverse ta ${ORD(hJ)} maison solaire : cette année, la chance grandit ${HOUSE_AB[hJ]}.</p>`)+fCard(`Saturne passe en ${sgn(T[6].lon).n}`,`<p>Il traverse ta ${ORD(hS)} maison solaire : c’est là que l’année te demande de l’effort et de la structure (${HOUSE_AB[hS].replace(/^(par |dans |quand )/,'')}).</p>`)}
 return ''}
function numEx(k,o){const X=n=>NUM.N[n]||NUM.N[NUM.base(n)],cy=NUM.cycles(o,new Date());
 if(k==='couple')return fCard(`Nombre intime ${NUM.fmt(o.so)}`,`<p>Les besoins de ton cœur : ${lc(X(o.so).t)}. ${X(o.so).r||''}</p>`);
 if(k==='famille')return fCard(`Nombre intime ${NUM.fmt(o.so)}`,`<p>Ce dont tu as besoin pour te sentir chez toi : ${lc(X(o.so).t)}.</p>`);
 if(k==='travail')return fCard(`Année personnelle ${NUM.fmt(cy.ay)}`,`<p>Pour ton travail cette année : ${NUM_AY[NUM.base(cy.ay)]}.</p>`);
 if(k==='sens')return fCard(`Nombre intime ${NUM.fmt(o.so)}`,`<p>Ce qui t’anime au fond : ${lc(X(o.so).t)}. ${X(o.so).v||''}</p>`);
 if(k==='annee')return fCard(`Mois personnel ${NUM.fmt(cy.mp)}`,`<p>Ce mois-ci : ${lc(X(cy.mp).t)}.</p>`);return ''}
function zodEx(k,z){const A=ZOD.ANI[z.a],f=ZOD.friends(z.a),opp=(z.a+6)%12;
 if(k==='couple'||k==='famille')return fCard('Tes affinités',`<p>Alliés naturels : ${list(f.tr.map(x=>ZOD.ANI[x].n))}. Ami secret : le ${ZOD.ANI[f.se].n}. Avec le ${ZOD.ANI[opp].n}, ton opposé, le lien demande plus d’efforts : vous vous apprenez beaucoup.</p><p class="small muted">Des affinités symboliques, jamais des verdicts sur une personne.</p>`);
 if(k==='travail'||k==='sens')return fCard(`Les qualités du ${A.n}`,`<p>${cap(A.q)}. À surveiller : ${A.r}.</p>`);return ''}
const ACTS={att:(D)=>ATTA[D.att.style],lang:D=>LGA[D.lang.top[0]],disc:D=>DA[D.disc.top],enn:D=>EA[D.enn.t]};
function focusGen(k){return (id,D)=>{const I=IB[k],N=natal();let r=null;try{r=reading(id,I,D)}catch(e){}if(!r||!r.h)return null;
 const skipMain=(id==='astro'&&['couple','famille'].includes(k))||(id==='wx'&&(STARS[k]||k==='annee'));let h=`${I.why&&I.why[id]?`<p class="lead">${esc(I.why[id])}</p>`:''}`+(skipMain?'':fCard(esc(r.h),`<p>${esc(r.p)}</p>`));
 try{if(id==='wx'&&N&&N.bazi&&STARS[k])h+=wxStar(k,N.bazi);
  if(id==='wx'&&N&&N.bazi&&k==='annee')h+=wxYear(N.bazi);
  if(id==='wx'&&N&&N.bazi&&k==='energie')h+=wxEnergie(N.bazi);
  if(id==='bio'&&k==='energie')h+=bioSemaine();
  if(id==='astro'&&N&&N.astro)h+=astroEx(k,N.astro);
  if(id==='num'&&N&&N.num)h+=numEx(k,N.num);
  if(id==='zod'&&N&&N.zod)h+=zodEx(k,N.zod);}catch(e){}
 const a=ACTS[id]&&D[id]?ACTS[id](D):null;
 h+=fCard('Pour aller plus loin',`${a?`<p>${esc(a)}</p>`:''}<p><i>${esc(I.ask)}</i></p>`);
 if(TB[id].kind==='sym')h+='<p class="small muted">Lecture symbolique : un miroir pour réfléchir, pas une vérité sur toi.</p>';return h}}
['couple','famille','travail','sens','annee','jour','energie'].forEach(k=>{FOCUS[k]=focusGen(k)});
{const fa=FOCUS.abond,fg=focusGen('abond');FOCUS.abond=(id,D)=>fa(id,D)||fg(id,D)}
const YREL={same:['une année miroir','elle ressemble à ton élément : bonne pour t’affirmer et nouer des alliances, attention à l’entêtement.'],mother:['une année ressource','elle te nourrit : bonne pour apprendre, recevoir de l’aide, te reposer et te former.'],child:['une année d’expression','tu donnes de ton énergie : bonne pour créer, parler, te montrer. Pense à te recharger.'],wealth:['une année de concrétisation','bonne pour organiser, gagner, avancer sur du concret. Elle demande de l’effort.'],power:['une année d’exigence','elle te met sous pression : responsabilités, règles, défis. Avance avec méthode et sans t’épuiser.']};
function wxYear(B){const dm=B.st.dm,y=WX.dayInfo(new Date()).year,te=WX.stemEl(y.s),R=YREL[WX.relation(te,dm)],now=Date.now(),dy=dayun(B,P&&P.sx),c=dy&&dy.L.find(d=>now>=d.from&&now<d.from+10*YR);
 let h=fCard(`Cette année ${pilN(y)} (${WX.ANIMALS[y.b]})`,`<p>L’année porte ${WX.LE[te]} face à ton élément, ${WX.LE[dm]} : c’est <b>${R[0]}</b> ; ${R[1]}</p>`);
 if(c){const CR=YREL[WX.relation(WX.stemEl(c.s),dm)];h+=fCard(`Ta décennie ${pilN(c)} (${ageTxt(c.age)} à ${ageTxt(c.age+10)})`,`<p>En toile de fond, ta décennie est ${CR[0].replace('une année','une période')} : ${CR[1]}</p>`)}
 return h}
function wxEnergie(B){const lo=[0,1,2,3,4].sort((a,b)=>B.bal[a]-B.bal[b])[0],E=WX.ELD[lo];
 return fCard(`L’élément le plus discret : ${WX.LE[lo]} (${Math.round(B.bal[lo]*100)?Math.round(B.bal[lo]*100)+' %':'absent de ton thème'})`,`<p>C’est souvent par là que l’énergie fuit en premier. La médecine chinoise lui associe : <b>${E.org}</b> et ${lc(E.fu)}. Son heure forte : ${E.hrs}. L’émotion qui le fatigue : ${E.emo}.</p><p>Pour le nourrir : la saveur ${E.sav} (${E.food}). Et ce geste : ${lc(E.act[0])}</p><p class="small muted">Une lecture traditionnelle pour prendre soin de toi, pas un avis médical.</p>`)}
function bioSemaine(){const d0=new Date(),L=[];for(let i=0;i<7;i++){const d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i),b=bio(d);if(b)L.push({d,b})}if(!L.length)return '';
 const hi=L.slice().sort((x,y)=>y.b.av-x.b.av)[0],lo=L.slice().sort((x,y)=>x.b.av-y.b.av)[0],f=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 return fCard('Ta semaine en trois vagues',`<p>Ton jour le plus porteur : <b>${f(hi.d)}</b> (énergie ${hi.b.en}). ${lo.b.av<=12?`Ton jour le plus doux : <b>${f(lo.d)}</b> (énergie ${lo.b.en}) : garde-le plus léger si tu peux.`:'Pas de vrai creux cette semaine : tes trois vagues restent plutôt hautes.'}</p><p class="small muted">Les biorythmes sont un repère populaire, sans preuve scientifique : vérifie avec ton carnet du soir s’ils te ressemblent.</p>`)}
const NOFOCUS={jour:['wx','bio']};
/* lettre : la réponse à la question, avant le détail des traits */
function answerSection(I,D,ch){const N=natal(),ids=[...ch,...Object.keys(I.why||{})].filter((x,i,a)=>a.indexOf(x)===i&&isDone(x,D));const L=[];
 ids.forEach(id=>{try{const r=reading(id,I,D);if(r&&r.h)L.push(`<li><b>${esc(TB[id].sys)} · ${esc(r.h)}</b><br>${esc(r.p)}</li>`)}catch(e){}});
 let t='';try{if(N&&N.bazi&&STARS[I.k]){const B=N.bazi,S=STARS[I.k](B),w=S.el,now=Date.now(),y0=new Date().getFullYear(),dy=dayun(B,P&&P.sx),c=dy&&dy.L.find(d=>now>=d.from&&now<d.from+10*YR),ry=[0,1,2,3,4,5].map(i=>y0+i).filter(y=>pilEl(gz60(((y-4)%60+60)%60)).includes(w));
  const x=[];if(c)x.push(pilEl(c).includes(w)?`ta décennie actuelle (${ageTxt(c.age)} à ${ageTxt(c.age+10)}) est un temps fort pour cette question`:`ta décennie actuelle (${ageTxt(c.age)} à ${ageTxt(c.age+10)}) prépare le terrain`);if(ry.length)x.push(`${ry.length>1?'les années':'l’année'} ${list(ry.map(String))} ${ry.length>1?'portent':'porte'} ${WX.LE[w]}, ${S.nom.split(' (')[0]}`);
  if(x.length)t=`<h3>Le bon moment, selon le BaZi</h3><p>${cap(list(x))}.</p>`}}catch(e){}
 if(!L.length&&!t)return '';
 return `<section class="ans"><h3 style="margin-top:0">La réponse de chaque miroir à ta question</h3><ul class="al">${L.join('')}</ul>${t}</section><h2 style="margin-top:26px">Ce que tes miroirs disent ensemble</h2>`}
function showFocus(id){const I=cur&&IB[cur],f=I&&FOCUS[I.k]&&!(NOFOCUS[I.k]||[]).includes(id)?FOCUS[I.k]:null,box=$('ovFocus');if(!box)return false;let h=null;
 if(f){try{h=f(id,read())}catch(e){h=null}}
 if(!h){box.hidden=true;$('fr').hidden=false;return false}
 box.innerHTML=`<div class="fin"><p class="fq">Ta question : ${esc(I.n)}</p>${h}<button class="btn sec" id="fAll" type="button">Voir l’analyse complète de l’outil ↓</button></div>`;
 box.hidden=false;$('fr').hidden=true;box.scrollTop=0;if(window.Decouvre)Decouvre.suite(box.querySelectorAll('.fcard'),{cle:'f:'+I.k+':'+id,barre:box.querySelector('.fq'),fin:'<b>Tu as tout découvert ✨</b>L’analyse complète de l’outil t’attend juste en dessous.'});$('fAll').onclick=()=>{box.hidden=true;$('fr').hidden=false;$('ovMode').hidden=false};return true}
function closeTool(){$('ov').hidden=true;document.body.style.overflow='';
 /* si l'outil a recalculé avec les mêmes données, on garde son résultat comme à jour */
 const R=LS(RUNKEY)||{};TOOLS.filter(t=>t.auto).forEach(t=>{const x=LS(t.key);if(x&&x.res&&x.bd===P.bd&&(x.bt||'')===(P.bt||''))R[t.id]=sigOf(P)});SS(RUNKEY,R);
 $('fr').src='about:blank';show();if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
$('ovBack').onclick=closeTool;if($('ovMode'))$('ovMode').onclick=()=>{showFocus(window.__outil);$('ovMode').hidden=true};addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('ov').hidden)closeTool()});

/* ---------- résumés et lectures par outil ---------- */
const B5=[{k:'O',n:'curiosité',hi:'tu as besoin de nouveauté et d’idées',lo:'tu fais confiance au concret et au connu',mid:'tu aimes autant le neuf que le familier'},
 {k:'C',n:'cadre',hi:'tu aimes l’ordre et tu tiens tes engagements',lo:'tu fonctionnes à la souplesse et à l’élan du moment',mid:'tu sais t’organiser sans t’enfermer'},
 {k:'E',n:'énergie sociale',hi:'tu te recharges au contact des autres',lo:'tu te recharges au calme, loin du bruit',mid:'tu aimes le monde, à petites doses'},
 {k:'A',n:'coopération',hi:'tu cherches l’accord et la douceur',lo:'tu dis les choses franchement, quitte à frotter',mid:'tu sais céder comme tenir'},
 {k:'N',n:'sensibilité',hi:'tu ressens fort ce qui se passe, et vite',lo:'tu gardes ton calme quand ça tangue',mid:'tes émotions restent plutôt stables'}];
const lvl=x=>x>=60?'hi':x<40?'lo':'mid',LV={hi:'haute',lo:'basse',mid:'moyenne'};
/* Human Design : ce que la tradition dit de l'énergie de chaque type */
const HD_EN={generator:['une énergie durable','Dans le Human Design, ton centre sacré est défini : ton énergie se renouvelle quand tu fais ce qui t’allume vraiment. Le signe d’alarme, c’est la frustration : elle dit que tu donnes ton énergie à ce qui ne te répond pas.'],
 mg:['une énergie rapide et multiple','Dans le Human Design, tu as l’énergie durable des générateurs, en plus rapide : tu sautes des étapes, tu mènes plusieurs choses de front. Le signe d’alarme : la frustration, et parfois la colère quand on te freine.'],
 manifestor:['une énergie par vagues','Dans le Human Design, ton énergie vient par élans puissants, puis a besoin de vrais temps de repos. Tu n’es pas fait·e pour tenir un rythme régulier sans pause. Le signe d’alarme : la colère.'],
 projector:['une énergie à ménager','Dans le Human Design, tu n’as pas de moteur constant : ton énergie est précieuse et s’épuise si tu travailles au rythme des autres. Repose-toi avant d’être fatigué·e. Le signe d’alarme : l’amertume.'],
 reflector:['une énergie qui reflète les lieux','Dans le Human Design, tu absorbes l’énergie des lieux et des gens : choisir où et avec qui tu passes ton temps est ta première source de forme. Le signe d’alarme : la déception.']};
const P16L={E:'tu te recharges au contact des autres',I:'tu te recharges au calme',S:'tu te fies au concret',N:'tu lis entre les lignes et vers les possibles',T:'tu décides par la logique',F:'tu décides avec tes valeurs et ton cœur',J:'tu aimes que les choses soient décidées',P:'tu gardes les options ouvertes'};
const DL={D:'tu vas droit au résultat et tu tranches',I:'tu entraînes les autres par ton enthousiasme',S:'tu tiens et tu soutiens dans la durée',C:'tu vises la justesse et la qualité'};
const EM=['faire les choses bien et justes','être aimé·e en aidant','réussir et être reconnu·e','être vrai·e et unique','comprendre avant d’agir','te sentir en sécurité, avec des appuis fiables','garder la vie ouverte et joyeuse','rester fort·e et protéger les tiens','garder la paix, en toi et autour'];
const EP=['la petite voix critique qui ne s’arrête jamais','oublier tes propres besoins','te confondre avec tes résultats','te sentir à part, incompris·e','te retirer dans ta tête','anticiper le pire','fuir ce qui fait mal','tout contrôler pour ne pas être vulnérable','t’effacer pour éviter le conflit'];
const EA=['Choisis une tâche et décide qu’« assez bien » suffira, puis observe ce qui se passe.','Cette semaine, demande quelque chose pour toi, sans rien offrir en échange.','Fais une chose qui te plaît sans la montrer à personne.','Note trois choses ordinaires et belles de ta journée.','Partage une idée avant qu’elle soit parfaite.','Écris ton inquiétude, puis ce que tu ferais si elle arrivait vraiment : tu as plus de ressources que tu ne crois.','Reste dix minutes avec une émotion difficile, sans chercher à la fuir.','Montre une petite vulnérabilité à quelqu’un de sûr.','Dis « je ne suis pas d’accord » une fois cette semaine, calmement.'];
const ATTX={couple:['tu peux t’approcher et t’éloigner sans perdre le lien','tu as besoin de signes que le lien tient, et le silence de l’autre peut t’inquiéter','tu tiens à ton espace, et trop de proximité peut te faire reculer','tu désires le lien et tu t’en méfies à la fois'],
 famille:['tu as sans doute appris tôt que tu pouvais compter sur les autres','tu as peut-être appris tôt à guetter les signes d’attention','tu as peut-être appris tôt à te débrouiller seul·e','tu as peut-être appris tôt que le lien pouvait à la fois rassurer et faire peur']};
const ATTA=['Sers-toi de ta sécurité pour poser une demande claire à quelqu’un que tu aimes.','Quand l’inquiétude monte, écris le fait observé puis l’histoire que tu te racontes, et attends une heure avant de répondre.','Annonce ton besoin d’espace avant d’en manquer, et dis quand tu reviens.','Choisis une personne sûre et confie-lui un petit besoin, sans tout dire.'];
const LGA={M:'Dis à l’autre que les mots comptent pour toi, et offre-lui une phrase précise de ce que tu apprécies.',P:'Propose trente minutes ensemble, sans téléphone, et dis que c’est ça qui te nourrit.',A:'Dis à l’autre qu’une petite attention te touche plus qu’un grand cadeau.',G:'Ose demander un coup de main concret, au lieu de tout porter.',T:'Dis à l’autre que le contact te rassure : une main, une étreinte.'};
const DA={D:'Avant de trancher, demande l’avis de la personne la plus discrète.',I:'Choisis une seule idée et donne-lui une date de fin.',S:'Dis non à une demande qui déborde, simplement, sans te justifier.',C:'Fixe-toi un « assez bien » pour une tâche qui traîne.'};
const ELN=['élan','stabilité','échange','ressenti'];
const EL_LOVE=['d’élan et de spontanéité','de stabilité et de gestes concrets','d’échange et de légèreté','de profondeur et de tendresse'];
const EL_WORK=['par élans et par défis','pas à pas, avec du concret','par les idées et les contacts','au ressenti, quand le sens est là'];
const EL_ABOND=['quand tu oses te montrer et lancer tes projets','par la patience, le concret et ce que tu construis','par les échanges, les idées et ton réseau','quand tu suis ton intuition et prends soin des autres'];
const EL_H2=['en osant prendre des initiatives','pas à pas, par la stabilité','par la variété de tes compétences','par ce qui a du sens pour toi'];
const NUM_AB={1:'Ton abondance vient quand tu oses lancer ton propre projet. Ton piège : tout porter seul·e.',2:'Elle vient par les associations et la confiance. Ton piège : te sous-estimer quand il faut négocier.',3:'Elle vient par l’expression, la créativité, la visibilité. Ton piège : disperser ton énergie et ton argent.',4:'Elle vient pas à pas, par la constance. Ton piège : la peur de manquer, qui empêche d’oser.',5:'Elle vient par le mouvement et les occasions. Ton piège : les dépenses sur un coup de tête.',6:'Elle vient quand tu sers les autres avec cœur. Ton piège : donner sans savoir recevoir.',7:'Elle vient par ton expertise et ta profondeur. Ton piège : croire que l’argent n’est pas pour toi.',8:'C’est le nombre de la réussite matérielle : l’abondance vient quand tu assumes ta force. Ton piège : te mesurer à ce que tu gagnes.',9:'Elle vient quand ton travail sert une cause plus grande. Ton piège : laisser filer ce que tu reçois.'};
const EL_SENS=['oser et ouvrir des chemins','construire quelque chose qui dure','comprendre et relier','ressentir et prendre soin'];
const LORD={Ketu:'Ketu',Venus:'Vénus',Sun:'Soleil',Moon:'Lune',Mars:'Mars',Rahu:'Rahu',Jupiter:'Jupiter',Saturn:'Saturne',Mercury:'Mercure'};
const sgn=l=>ASTRO.sg(l);
function summary(id,D){const N=natal();try{switch(id){
 case 'big5':{const R=D.big5,o=B5.map(t=>[t,R[t.k]]).sort((a,b)=>Math.abs(b[1]-50)-Math.abs(a[1]-50)).slice(0,2);return o.map(([t,x])=>`<b>${cap(t.n)} ${LV[lvl(x)]}</b>`).join(' · ')}
 case 'att':return `<b>${esc(DATA.ATT[D.att.style])}</b>`;
 case 'p16':return `<b>${esc(D.p16.n)}</b> (${D.p16.l})`;
 case 'disc':return `<b>${esc(D.disc.n)}</b> (${D.disc.code})`;
 case 'enn':return `<b>${esc(D.enn.n)}</b> (type ${D.enn.t+1})`;
 case 'lang':return `<b>${esc(list(D.lang.top.map(k=>lc(DATA.LG[k]))))}</b>`;
 case 'astro':{const c=N.astro;return `<b>Soleil ${sgn(c.pls[0].lon).n}</b> · Lune ${c.moonSure?sgn(c.pls[1].lon).n:'à préciser'}${c.ang?` · Ascendant ${sgn(c.ang.asc).n}`:''}`}
 case 'wx':return `<b>Élément maître : ${WX.LE[N.bazi.st.dm]}</b> ${WX.YIN(N.bazi.P[2].s)}`;
 case 'zod':return `<b>${ZOD.ANI[N.zod.a].n}</b> ${ZOD.deEl(WX.stemEl(N.zod.s))}`;
 case 'num':return N.num?`<b>Chemin de vie ${NUM.fmt(N.num.lp)}</b> · expression ${NUM.fmt(N.num.ex)}`:'Ajoute ton nom de naissance pour la numérologie.';
 case 'hd':{const h=DATA.HD[D.hd.type];return `<b>${esc(h?h.n:D.hd.type)}</b> · profil ${esc(D.hd.profile||'')}`}
 case 'ved':return `<b>Lune en ${DATA.RASHI[D.ved.moonRashi]}</b> · ${DATA.NAK[D.ved.nak].n}`;
 case 'tarot':return `<b>${DATA.ARC[D.tarot.pers].n}</b> · âme : ${DATA.ARC[D.tarot.soul].n}`;
 case 'maya':return `<b>${esc(D.maya.name)}</b> · ton ${D.maya.tone}`;
 case 'ki':return `<b>${DATA.KI[D.ki.p]}</b> (étoile ${D.ki.p})`;
 case 'bio':{const b=bio();return b?`Aujourd’hui : <b>énergie ${b.en}</b>`:''}
 case 'q':return 'Ta question est enregistrée.';}}catch(e){}return ''}

/* une lecture courte, tournée vers la question */
function reading(id,I,D){const N=natal(),k=I.k;
 switch(id){
 case 'big5':{const R=D.big5,pick={qui:null,energie:['E','N'],couple:['A','N','E'],famille:['A','N'],travail:['C','E','O'],sens:['O','C'],annee:['O','C'],jour:['E','N']}[k];
  const ts=pick?B5.filter(t=>pick.includes(t.k)):B5.slice().sort((a,b)=>Math.abs(R[b.k]-50)-Math.abs(R[a.k]-50)).slice(0,3);
  return {h:ts.map(t=>`${cap(t.n)} ${LV[lvl(R[t.k])]}`).join(' · '),p:cap(list(ts.map(t=>t[lvl(R[t.k])])))+'.'}}
 case 'att':{const s=D.att.style,nm=DATA.ATT[s];
  const tx=k==='famille'?`${cap(ATTX.famille[s])}. Aujourd’hui encore, ${ATTX.couple[s]}.`:`Dans tes liens, ${ATTX.couple[s]}.`;
  const mods=['mere','pere'].filter(m=>Array.isArray(D.att.mods[m])&&D.att.mods[m].every(x=>x!==null));
  return {h:nm,p:tx+(k==='famille'?(mods.length?' Ton test contient aussi ta carte des liens avec '+list(mods.map(m=>m==='mere'?'ta mère':'ton père'))+' : ouvre-le pour la relire.':' Les modules « mère » et « père » du test éclairent directement ta question.'):'')}}
 case 'p16':{const L=D.p16.l,v=D.p16.v,ax={energie:[0],couple:[0,2],famille:[2,3],travail:[3,1],abond:[3,1],sens:[1,2],annee:[3],jour:[0]}[k]||[0,1,2,3].sort((a,b)=>Math.abs(v[b])-Math.abs(v[a])).slice(0,2);
  return {h:`${D.p16.n} (${L})`,p:cap(list(ax.map(i=>P16L[L[i]])))+'.'}}
 case 'disc':{const c=D.disc.code;const pre=k==='couple'||k==='famille'?'Même à la maison, ':'';return {h:`${D.disc.n} (${c})`,p:pre+list([...c].map(x=>DL[x]))+'.'}}
 case 'enn':{const t=D.enn.t;return {h:`${D.enn.n} (type ${t+1})`,p:`Ce qui te met en mouvement : ${EM[t]}. ${k==='couple'||k==='famille'?'Dans tes liens, ton piège':'Ton piège'} : ${EP[t]}.`}}
 case 'lang':{const tp=D.lang.top.map(x=>lc(DATA.LG[x]));return {h:cap(list(tp)),p:k==='famille'?`Tu te sens aimé·e surtout par ${list(tp)}. Dans une famille, chacun parle souvent son propre langage : c’est là que naissent les malentendus.`:`Tu te sens aimé·e surtout par ${list(tp)}. On donne souvent dans son propre langage : dis à l’autre lequel te parle.`}}
 case 'astro':{const c=N.astro,S=sgn(c.pls[0].lon),M=sgn(c.pls[1].lon),V=sgn(c.pls[3].lon),Ma=sgn(c.pls[4].lon);
  if(k==='couple')return {h:`Vénus en ${V.n}${c.moonSure?`, Lune en ${M.n}`:''}`,p:`Dans la tradition, ta Vénus dit qu’en amour tu as besoin ${EL_LOVE[V.el]}.${c.moonSure?` Ta Lune ajoute ce qui te rassure : ${lc(M.k)}.`:''}`};
  if(k==='famille')return {h:c.moonSure?`Lune en ${M.n}`:`Soleil en ${S.n}`,p:c.moonSure?`La Lune parle de ce qui te rassure depuis l’enfance : chez toi, ${lc(M.k)}. Tu as besoin ${EL_LOVE[M.el]}.`:'Sans heure de naissance, ta Lune hésite entre deux signes ce jour-là.'};
  if(k==='travail')return {h:`Soleil en ${S.n}, Mars en ${Ma.n}`,p:`Tu avances ${EL_WORK[Ma.el]} ; ton Soleil cherche ${lc(S.k)}.`};
  if(k==='energie')return {h:`Mars en ${Ma.n}${c.moonSure?`, Lune en ${M.n}`:''}`,p:`Dans la tradition, Mars dit comment tu dépenses ton énergie : tu avances ${EL_WORK[Ma.el]}.${c.moonSure?` Ta Lune dit ce qui te ressource : ${lc(M.k)}.`:''}`};
  if(k==='sens')return {h:`Soleil en ${S.n}`,p:`Ton Soleil se sent vivant quand il peut ${EL_SENS[S.el]}.`};
  if(k==='abond'){const J=sgn(c.pls[5].lon),H2=c.ang?sgn(c.ang.cusps[1]):null;
   return {h:`Jupiter en ${J.n}${H2?`, maison II en ${H2.n}`:''}`,p:`Dans la tradition, Jupiter montre par où l’abondance arrive : chez toi, ${EL_ABOND[J.el]}.${H2?` Ta maison II, celle de ce que tu gagnes et gardes, dit que ta sécurité se construit ${EL_H2[H2.el]}.`:' Avec ton heure et ton lieu, ta maison II dirait aussi comment tu gagnes et gardes.'}`}}
  if(k==='jour'){const T=ASTRO.today(c,new Date());return {h:`Lune du jour en ${T.ms.n}`,p:(T.intent?T.intent+' ':'')+(T.action||`Une journée ${T.energy}.`)}}
  return {h:`Soleil en ${S.n}, Lune ${c.moonSure?'en '+M.n:'à préciser'}${c.ang?`, ascendant ${sgn(c.ang.asc).n}`:''}`,p:S.sun}}
 case 'wx':{const B=N.bazi,dm=B.st.dm,E=WX.ELD[dm];
  if(k==='jour'){const T=WX.dayInfo(new Date()),A=WX.advise(B,T),U=WX.ELD[A.el];return {h:`Élément utile : ${WX.LE[A.el]}`,p:A.why}}
  if(k==='energie'){const mo=WX.mother(dm),out=WX.gen(dm);return {h:`Élément maître : ${WX.LE[dm]}, ${B.st.strong?'thème fort':'thème à nourrir'}`,p:B.st.strong?`Dans le BaZi, ton élément est bien soutenu : tu as de l’énergie à dépenser. Elle a besoin de sortir (bouger, créer, t’exprimer : ${WX.LE[out]}), sinon elle tourne en tension.`:`Dans le BaZi, ton élément est à nourrir : ton énergie se recharge par le repos et par ce qui te soutient (${WX.LE[mo]}, ton élément ressource). Évite de tout donner d’un coup.`}}
  if(k==='abond'){const w=WX.ctl(dm),x=B.bal[w],q=x>=.25?'bien présent':x>=.12?'présent, sans excès':'discret';
   return {h:`Élément de richesse : ${WX.LE[w]}`,p:`Dans le BaZi, ta richesse est l’élément que ton élément maître (${WX.LE[dm]}) façonne : ${WX.LE[w]}. Il est ${q} dans ton thème. ${B.st.strong?'Ton thème est assez fort pour porter ce que tu reçois : ose demander ta juste valeur.':(x>=.25?'Ton thème a beaucoup à porter : avance avec des appuis, sans tout prendre sur toi.':'Ton abondance passe d’abord par ce qui te soutient : ton énergie, tes alliés, ton savoir-faire.')} Une lecture symbolique, pas une prévision financière.`}}
  return {h:`Élément maître : ${WX.LE[dm]} ${WX.YIN(B.P[2].s)}`,p:`Ton élément est ${B.st.strong?'bien soutenu':'à nourrir'} dans ton thème. Sa qualité : ${E.vert} ; l’émotion à surveiller : ${E.emo}.`}}
 case 'zod':{const z=N.zod,A=ZOD.ANI[z.a];
  if(k==='annee'||k==='jour'){const ny=ZOD.sign(Date.now(),'lc'),r=ZOD.rel(z.a,ny.a),Y=ZOD.YEAR[r];return {h:`${A.n} face à l’année du ${ZOD.ANI[ny.a].n}`,p:Y?`${Y[0]}. ${Y[1]}`:'Une année neutre pour ton animal.'}}
  if(k==='couple'){const f=ZOD.friends(z.a);return {h:`${A.n} ${ZOD.deEl(WX.stemEl(z.s))}`,p:`Dans la tradition, tes alliés naturels sont ${list(f.tr.map(x=>ZOD.ANI[x].n))} ; ton ami secret, le ${ZOD.ANI[f.se].n}. Ce sont des affinités symboliques, pas des verdicts.`}}
  return {h:`${A.n} ${ZOD.deEl(WX.stemEl(z.s))}`,p:`Qualités prêtées à ton animal : ${A.q}. À surveiller : ${A.r}.`}}
 case 'num':{if(!N.num)return {h:'Nom manquant',p:'Ajoute ton nom de naissance pour lire tes nombres.'};const o=N.num;
  if(k==='annee'){const c=NUM.cycles(o,new Date()),X=NUM.N[c.ay]||NUM.N[NUM.base(c.ay)];return {h:`Année personnelle ${NUM.fmt(c.ay)} : ${X.t}`,p:X.k+' '+X.r}}
  if(k==='jour'){const c=NUM.cycles(o,new Date()),X=NUM.DAY[c.jp]||NUM.DAY[NUM.base(c.jp)];return {h:`Jour personnel ${c.jp} : ${X.e}`,p:`Intention : « ${X.i} » ${X.a}`}}
  if(k==='abond'){const b=NUM.base(o.lp);return {h:`Chemin de vie ${NUM.fmt(o.lp)}`,p:NUM_AB[b]||''}}
  const n=k==='travail'?o.ex:o.lp,X=NUM.N[n]||NUM.N[NUM.base(n)];return {h:`${k==='travail'?'Expression':'Chemin de vie'} ${NUM.fmt(n)} : ${X.t}`,p:X.r+' '+X.v}}
 case 'hd':{const h=DATA.HD[D.hd.type]||{n:D.hd.type,strat:''},au=DATA.AUTH[D.hd.auth];
  if(k==='energie'&&HD_EN[D.hd.type])return {h:`${h.n} : ${HD_EN[D.hd.type][0]}`,p:HD_EN[D.hd.type][1]};return {h:`${h.n}, profil ${D.hd.profile||''}`,p:`Ta stratégie : ${lc(h.strat)}.${au?` Pour décider : ${lc(au)}.`:''}`}}
 case 'ved':{const v=D.ved;const base=`Lune en ${DATA.RASHI[v.moonRashi]}, nakshatra ${DATA.NAK[v.nak].n} (${DATA.NAK[v.nak].g})`;
  if(k==='annee'||k==='sens')return {h:`Période de ${LORD[v.maha]||v.maha}${v.antar?`, sous-période de ${LORD[v.antar]||v.antar}`:''}`,p:`Dans le système des dashas, ta vie traverse en ce moment la grande période de ${LORD[v.maha]||v.maha}. ${base}.`};
  return {h:base,p:'Dans l’astrologie védique, la Lune et son nakshatra disent la couleur de ton cœur : ouvre l’outil pour sa lettre complète.'}}
 case 'tarot':{const t=D.tarot,A=DATA.ARC;if(k==='annee'&&t.year)return {h:`Carte de l’année : ${A[t.year.id].n}`,p:`Ses mots : ${list(A[t.year.id].kw)}.`};
  if(k==='sens')return {h:`Carte d’âme : ${A[t.soul].n}`,p:`Ce qui t’appelle, selon le tarot : ${list(A[t.soul].kw)}.`};
  return {h:`${A[t.pers].n}, âme ${A[t.soul].n}`,p:`Tes mots de personnalité : ${list(A[t.pers].kw)}.`}}
 case 'maya':{const m=D.maya,sg=DATA.SG[m.sign],tn=DATA.TN[m.tone];
  if(k==='jour'){const d=mayaToday();return {h:`Jour ${DATA.SG[d.s].n}, ton ${DATA.TN[d.t].n}`,p:`${cap(DATA.TN[d.t].d)} : ${DATA.SG[d.s].di}. ${DATA.SG[d.s].da}`}}
  return {h:`${m.name}, ton ${tn?tn.n:m.tone}`,p:`Ton signe porte l’élan de ${sg?sg.di:'ton chemin'}.`}}
 case 'ki':{const p=D.ki.p,h=kiHouse(p);if(k==='annee'||k==='jour'||k==='energie')return {h:`${DATA.KI[p]} : année « ${DATA.HO[h].n} »`,p:DATA.HO[h].yr};return {h:DATA.KI[p],p:'Ton étoile principale dans le Ki des 9 étoiles. Ouvre l’outil pour son portrait.'}}
 case 'bio':{const b=bio();return b?{h:`Énergie ${b.en}`,p:`Corps ${b.P>0?'en haut':'au repos'}, cœur ${b.E>0?'en haut':'au repos'}, esprit ${b.I>0?'en haut':'au repos'}.`}:null}
 case 'q':return {h:'Ta question sur ta mère',p:'Ouvre l’outil pour relire ce que les quatre méthodes disent de ce lien.'}}
 return null}

/* ---------- petits calculs du jour (mêmes formules que les outils) ---------- */
const jdn=(y,m,d)=>Math.floor(Date.UTC(y,m-1,d)/864e5)+2440588,mod=(a,n)=>((a%n)+n)%n;
function mayaToday(t=new Date()){n=jdn(t.getFullYear(),t.getMonth()+1,t.getDate())-584283;return {t:mod(n+3,13)+1,s:mod(n+19,20)}}
function kiHouse(p){const ms=Date.now(),gy=new Date(ms+8*36e5).getUTCFullYear(),ly=ms<WX.termTime(315,Date.UTC(gy,1,4))?gy-1:gy;const s9=n=>mod(n-1,9)+1;const c=s9(11-ly);return s9(p-c+5)}
function bio(t=new Date()){if(!P)return null;const [y,m,d]=P.bd.split('-').map(Number),n=jdn(t.getFullYear(),t.getMonth()+1,t.getDate())-jdn(y,m,d);
 const w=per=>Math.round(100*Math.sin(2*Math.PI*n/per));const Pv=w(23),E=w(28),I=w(33),av=(Pv+E+I)/3;
 return {P:Pv,E,I,av,en:av>45?'pleine':av>12?'claire':av>-12?'mêlée':av>-45?'douce':'au repos'}}

/* ---------- moteur de convergence (12 traits, poids du document de conception) ---------- */
const TN_=Object.fromEntries(TRAITS.map(t=>[t.k,t]));
const fromFive=(O,C,E,A,N_)=>({cur:O,org:C,per:.7*C,soc:E,ini:.4*E,coo:A,sen:N_});
function sources(D,ch){const S=[];const add=(n,w,psy,o)=>{for(const k in o){if(o[k]===undefined||isNaN(o[k]))continue;S.push({n,w,psy,k,v:clamp(o[k])})}};
 if(D.big5&&ch.includes('big5'))add('Big Five',1,true,D.big5.traits);
 if(D.att&&ch.includes('att'))add('Attachement',1,true,{sec:n50(D.att.a),aut:n50(D.att.v)});
 if(D.p16&&ch.includes('p16')){const v=D.p16.v;add('16 profils',.5,true,{soc:v[0],ini:.5*v[0],cur:v[1],coo:.7*v[2],dec:v[2],org:v[3],per:.5*v[3]})}
 if(D.disc&&ch.includes('disc')){const v=D.disc.v,f=k=>WDB[k].reduce((a,w,i)=>a+w*v[i],0);const o=fromFive(f('O'),f('C'),f('E'),f('A'),f('N'));o.aff=.6*v[0]+.3*v[1]-.3*v[2];add('DISC',.4,true,o)}
 if(D.enn&&ch.includes('enn')){const e=EB[D.enn.t];add('Ennéagramme',.4,true,fromFive(...e))}
 const N=natal();if(N&&!N.error){const m={astro:['Astrologie',.25],wx:['BaZi',.15],zod:['Zodiaque chinois',.15],num:['Numérologie',.1]};
  for(const id in m){if(!ch.includes(id)||locked(id))continue;const V=N.V[id==='wx'?'bazi':id];const o={};for(const k in V)o[k]=V[k].v;add(m[id][0],m[id][1],false,o)}}
 if(D.ki&&ch.includes('ki')&&D.ki.traits)add('Ki',.1,false,D.ki.traits);
 if(D.maya&&ch.includes('maya')&&Array.isArray(D.maya.v)){const v=D.maya.v;add('Calendrier maya',.1,false,fromFive(v[0],v[1],v[2],v[3],v[4]))}
 return S}
function converge(D,ch,traits){const S=sources(D,ch),out=[];
 for(const k of traits){const xs=S.filter(s=>s.k===k&&Math.abs(s.v)>=.05);if(!xs.length)continue;
  const mean=a=>{let nu=0,de=0;a.forEach(s=>{const c=Math.min(1,Math.abs(s.v)/.4);nu+=s.w*c*s.v;de+=s.w*c});return de?nu/de:0};
  const ps=xs.filter(s=>s.psy),sy=xs.filter(s=>!s.psy),pm=ps.length?mean(ps):null,sm=sy.length?mean(sy):null,fu=mean(xs);
  const net=xs.filter(s=>Math.abs(s.v)>=.2),sg=Math.sign(fu),agree=net.filter(s=>Math.sign(s.v)===sg),opp=net.filter(s=>Math.sign(s.v)!==sg);
  let kind=null,str=0;
  if(pm!==null&&sm!==null&&Math.abs(pm)>=.15&&Math.abs(sm)>=.12){kind=Math.sign(pm)===Math.sign(sm)?'conv':'ps';str=Math.min(Math.abs(pm),Math.abs(sm)*2)}
  else if(pm!==null&&Math.abs(pm)>=.25&&ps.filter(s=>Math.abs(s.v)>=.2&&Math.sign(s.v)===Math.sign(pm)).length>=2){kind='conv';str=Math.abs(pm)*.9}
  else if(pm===null&&sm!==null&&Math.abs(sm)>=.25&&sy.filter(s=>Math.abs(s.v)>=.2&&Math.sign(s.v)===Math.sign(sm)).length>=2){kind='sym';str=Math.abs(sm)*.6}
  const pp=ps.filter(s=>Math.abs(s.v)>=.3);if(pp.some(s=>s.v>0)&&pp.some(s=>s.v<0)&&kind!=='ps'){kind='pp';str=.5}
  if(kind)out.push({t:TN_[k],kind,str,pm,sm,fu,agree,opp,xs})}
 return out.sort((a,b)=>b.str-a.str)}
const pos=x=>x===null?null:(50+50*clamp(x)).toFixed(1)+'%';
const whoHtml=c=>`<div class="who">${c.xs.filter(s=>Math.abs(s.v)>=.15).sort((a,b)=>b.w-a.w).map(s=>`<span class="${s.psy?'p':'s'}${Math.sign(s.v)!==Math.sign(c.fu)?' x':''}">${esc(s.n)} ${s.v>0?'↑':'↓'}</span>`).join('')}</div>`;
const lineHtml=c=>`<div class="line" aria-hidden="true">${c.pm!==null?`<i class="p" style="left:${pos(c.pm)}"></i>`:''}${c.sm!==null?`<i class="s" style="left:${pos(c.sm)}"></i>`:''}</div><div class="ends"><span>${esc(c.t.neg)}</span><span>${esc(c.t.pos)}</span></div>`;

/* ---------- le rapport ---------- */
function renderReport(){const I=IB[cur],D=read(),ch=chosen(),nm=first(P.fn);
 const done=ch.filter(id=>isDone(id,D)),miss=ch.filter(id=>!isDone(id,D));
 const reads=done.map(id=>{const r=reading(id,I,D);return r&&{id,...r}}).filter(Boolean);
 let h=`<button class="linkb" id="backP">← Revenir à mon parcours</button>
  <div class="phead">${ICON[I.k](I.c)}<div><h2 style="margin:0">${esc(I.n)}</h2><p class="muted" style="margin:0">Ton rapport croisé · ${new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</p></div></div>`;
 if(!reads.length){$('rep').innerHTML=h+`<p class="empty">Aucun outil n’est encore prêt pour cette question. Passe au moins un test ou laisse les miroirs se calculer, puis reviens ici.</p>`+plusHtml(I,D,ch,'rep');bindRep();bindPlus($('rep'));return}
 let body='';
 if(I.k==='jour')body=dayReport(D,ch,nm);else if(I.k==='annee')body=yearReport(D,ch,nm,reads);else if(I.k==='abond')body=abondReport(D,ch,nm)+traitReport(I,D,ch,nm,reads);else if(I.k==='qui')body=traitReport(I,D,ch,nm,reads);else body=answerSection(I,D,ch)+traitReport(I,D,ch,nm,reads);
 const cards=`<h2 style="margin-top:30px">Ce que dit chaque outil</h2><div class="cards">${reads.map(r=>{const t=TB[r.id];return `<div class="rc"><div class="sys">${esc(t.sys)} <span class="tag ${EV[t.ev][1]}">${EV[t.ev][0]}</span></div><h3>${esc(r.h)}</h3><p>${esc(r.p)}</p><button class="linkb open" data-open="${r.id}">Lire la lettre complète →</button></div>`}).join('')}</div>`;
 const missH=miss.length?`<p class="small muted" style="margin-top:14px">Pas encore dans ce rapport : ${esc(list(miss.map(id=>TB[id].n)))}. <button class="linkb" id="backP2">Les compléter</button></p>`:'';
 $('rep').innerHTML=h+body+cards+missH+plusHtml(I,D,ch,'rep')+`<div class="ask">${esc(I.ask)}</div>`+shareHtml()+whyHtml(I)+contactHtml();bindRep();bindPlus($('rep'));bindShare();bindContact();SUIVI('rapport',{q:I.n})}
function bindRep(){const b=$('backP');if(b)b.onclick=()=>go('parcours');const b2=$('backP2');if(b2)b2.onclick=()=>go('parcours');
 $('rep').querySelectorAll('[data-open]').forEach(x=>x.onclick=()=>openTool(x.dataset.open))}
function whyHtml(I){return `<details class="why"><summary>Pourquoi ce rapport ? Comment les outils sont croisés</summary><div>
 <p>Chaque outil est traduit sur les douze traits du profil croisé (énergie sociale, initiative, sensibilité, sécurité affective, autonomie, coopération, affirmation, curiosité, style de décision, organisation, persévérance, moteur). Les tests psychologiques servent d’ancre : Big Five et attachement pèsent 1,0, les 16 profils 0,5, le DISC et l’ennéagramme 0,4. Les miroirs symboliques pèsent moins : astrologie 0,25, BaZi et zodiaque chinois 0,15, numérologie, Ki et calendrier maya 0,1. Chaque source compte aussi selon sa netteté.</p>
 <p>Une <b>convergence</b>, c’est quand tes tests et tes symboles penchent du même côté (ou au moins deux tests entre eux). Une <b>tension</b>, c’est quand ils se contredisent : ce n’est pas une erreur, c’est une question à te poser. Sur la ligne, le rond montre tes tests, le losange tes symboles.</p>
 <p>Ce qui est <b>notre choix</b> : les poids des 16 profils, du DISC, de l’ennéagramme, du Ki et du maya ; les tables qui traduisent un signe, un élément, un nombre, un type ou une étoile en traits ; ${I.k==='jour'?'le classement de chaque outil du jour en « avancer » ou « ralentir » ; ':''}${I.k==='annee'?'le rangement de chaque cycle de l’année en cinq grands mouvements ; ':''}le choix des outils proposés pour chaque question. Le Big Five et l’attachement s’appuient sur la recherche ; les systèmes symboliques sont des miroirs, pas des preuves.</p></div></details>`}

/* ---------- partager son portrait (image 9:16) ---------- */
function stripHtml(s){const d=document.createElement('div');d.innerHTML=s||'';return (d.textContent||'').trim()}
function wrapTxt(ctx,t,maxW){const words=String(t).split(/\s+/),lines=[];let l='';for(const w of words){const n=l?l+' '+w:w;if(ctx.measureText(n).width>maxW&&l){lines.push(l);l=w}else l=n}if(l)lines.push(l);return lines}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
async function makeShareCard(I,D){
 try{await Promise.race([(document.fonts&&document.fonts.ready)||Promise.resolve(),new Promise(r=>setTimeout(r,1200))])}catch(e){}
 const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#145a57');g.addColorStop(.55,'#0f4c4a');g.addColorStop(1,'#0b3534');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.globalAlpha=.1;x.fillStyle='#7fd1c8';x.beginPath();x.arc(920,230,300,0,7);x.fill();x.fillStyle='#e9603f';x.beginPath();x.arc(130,1700,320,0,7);x.fill();x.globalAlpha=1;
 x.fillStyle='#7fd1c8';x.globalAlpha=.85;x.beginPath();x.arc(122,132,40,0,7);x.fill();x.fillStyle='#e9603f';x.globalAlpha=.8;x.beginPath();x.arc(162,132,40,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(142,132,14,0,7);x.fill();x.globalAlpha=1;
 x.fillStyle='#eef6f4';x.font='600 46px Literata, Georgia, serif';x.textBaseline='alphabetic';x.fillText('Tes miroirs',218,147);
 x.fillStyle='#f2c14e';x.font='700 30px Figtree, Arial, sans-serif';x.fillText('PORTRAIT CROISÉ',90,300);
 x.fillStyle='#eef6f4';x.font='600 78px Literata, Georgia, serif';
 let y=410;wrapTxt(x,`Le portrait de ${first(P.fn)}`,900).forEach(l=>{x.fillText(l,90,y);y+=92});
 x.fillStyle='#cfe3df';x.font='500 44px Literata, Georgia, serif';x.fillText(`« ${I.n} »`,90,y+10);y+=100;
 const pts=[...new Set([...chosen(),...PT.map(t=>t.id)])],items=[];
 for(const id of pts){if(!isDone(id,D))continue;const s=stripHtml(summary(id,D));if(!s||/Ajoute ton nom/.test(s))continue;items.push([TB[id].n,s]);if(items.length>=4)break}
 const cardX=90,cardY=Math.max(y+20,660),cardW=W-180,cardH=Math.min(980,H-cardY-290);
 x.fillStyle='#fff';roundRect(x,cardX,cardY,cardW,cardH,52);x.fill();
 x.fillStyle='#0f4c4a';x.font='600 46px Literata, Georgia, serif';x.fillText('Ce que mes miroirs disent',cardX+56,cardY+96);
 let yy=cardY+190;const maxY=cardY+cardH-50;
 for(const [name,val] of items){if(yy>maxY-70)break;
  x.fillStyle='#5b6b68';x.font='700 26px Figtree, Arial, sans-serif';x.fillText(name.toUpperCase(),cardX+56,yy);yy+=52;
  x.fillStyle='#15211f';x.font='600 42px Literata, Georgia, serif';
  for(const l of wrapTxt(x,val,cardW-112).slice(0,2)){x.fillText(l,cardX+56,yy);yy+=54}
  yy+=34}
 x.fillStyle='#eef6f4';x.font='600 44px Literata, Georgia, serif';x.fillText('16 miroirs croisés sur ta question',90,H-200);
 x.fillStyle='#9fd8cf';x.font='500 34px Figtree, Arial, sans-serif';x.fillText('jingw-sketch.github.io/tes-miroirs',90,H-140);
 x.fillStyle='#f2c14e';x.font='700 34px Figtree, Arial, sans-serif';x.fillText('Fais ton portrait · gratuit, sans compte',90,H-86);
 return c}
function shareHtml(){return `<div class="acts" style="margin-top:14px"><button type="button" class="btn sec" id="shareBtn">Partager mon portrait</button><span class="small muted" id="shareSt" role="status"></span></div>`}
function bindShare(){const b=$('shareBtn');if(!b)return;b.onclick=async()=>{const st=$('shareSt');b.disabled=true;st.textContent='Ton image se prépare…';try{const I=IB[cur],D=read(),c=await makeShareCard(I,D),fname=`tes-miroirs-${(first(P.fn)||'portrait').toLowerCase()}.png`;const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw new Error('blob');const file=new File([blob],fname,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){st.textContent='Choisis où partager ton image…';await navigator.share({files:[file],title:'Tes miroirs',text:`Mon portrait croisé · ${I.n}`});st.textContent='Merci de partager !'}else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);st.textContent='Ton image est prête dans tes téléchargements.'}}catch(e){if(!(e&&e.name==='AbortError'))st.textContent='La création de l’image n’a pas marché sur ce navigateur.';else st.textContent=''}b.disabled=false}}

/* ---------- rester en lien : email facultatif, à la fin du rapport ---------- */
function contactHtml(){if(!window.MIROIRS_COMPTE)return '';const a=ACCT();if(a&&a.email)return '';
 return `<section class="avis" id="repContact" style="margin-top:22px"><h2>Rester en lien ?</h2>
 <p class="small muted">Ton portrait reste sur cet appareil. Laisse ton email seulement si tu veux que l’équipe te prévienne des nouveautés de Tes miroirs. C’est facultatif.</p>
 <label class="f">Ton email <small>facultatif, pour les nouvelles de l’app</small><input id="rcMail" type="email" autocomplete="email" maxlength="120"></label>
 <label class="ck" style="align-items:flex-start;margin-top:10px"><input type="checkbox" id="rcNews" style="margin-top:3px;flex:none"><span class="small">J’accepte que l’équipe m’écrive pour me donner des nouvelles de l’app et de ses projets. Je peux lui demander d’effacer mon email quand je veux.</span></label>
 <div class="acts" style="margin-top:10px"><button type="button" class="btn" id="rcSend">Envoyer</button><button type="button" class="btn sec" id="rcNo">Non merci</button><span class="small muted" id="rcSt" role="status"></span></div></section>`}
function bindContact(){const box=$('repContact');if(!box)return;box.querySelector('#rcNo').onclick=()=>box.remove();box.querySelector('#rcSend').onclick=()=>{const m=box.querySelector('#rcMail').value.trim(),st=box.querySelector('#rcSt');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)){st.textContent='Cet email ne semble pas complet.';return}try{window.MIROIRS_COMPTE.set(first(P.fn),m,box.querySelector('#rcNews').checked)}catch(e){}box.innerHTML='<h2>Merci !</h2><p>Ton email est bien noté. Tes résultats restent sur cet appareil.</p>'}}

/* ---------- sauvegarde et restauration des données (fichier local) ---------- */
function bindBackup(){const ex=$('bkExport'),im=$('bkImport'),fi=$('bkFile'),msg=$('bkMsg');if(!ex||!im||!fi)return;
 const keep=k=>/^(app-|agenda-|rituel|suivi-v1|decouvre-v1)/.test(k)||/-v1$/.test(k);
 ex.onclick=()=>{const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&keep(k))data[k]=localStorage.getItem(k)}
  const blob=new Blob([JSON.stringify({app:'tes-miroirs',v:1,date:new Date().toISOString(),data},null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`tes-miroirs-${((P&&first(P.fn))||'portrait').toLowerCase()}-${todayStr()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);msg.textContent='Fichier créé. Garde-le précieusement.'};
 im.onclick=()=>fi.click();
 fi.onchange=()=>{const f=fi.files&&fi.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const j=JSON.parse(rd.result);if(!j||j.app!=='tes-miroirs'||!j.data)throw 0;Object.keys(j.data).forEach(k=>localStorage.setItem(k,j.data[k]));msg.textContent='C’est restauré. La page se recharge…';setTimeout(()=>location.reload(),800)}catch(e){msg.textContent='Ce fichier n’est pas une sauvegarde de Tes miroirs.'}};rd.readAsText(f)}}
bindBackup();

function abondReport(D,ch,nm){const N=natal();if(!N||N.error)return '';const S=[];
 const B=N.bazi,dm=B.st.dm,w=WX.ctl(dm),now=Date.now(),y0=new Date().getFullYear();
 const Js=N.astro?sgn(N.astro.pls[5].lon):null,o=N.num,zb=N.zod?N.zod.a:null;
 let from=`<p>${esc(nm)}, tu m’as demandé ce qui se joue pour toi avec l’abondance. Voici ce que tes miroirs répondent, ensemble.</p>`;
 const src=[];if(Js)src.push(`ton Jupiter en ${Js.n} dit que ta chance grandit ${EL_ABOND[Js.el]}`);if(o)src.push(`ton chemin de vie ${NUM.fmt(o.lp)} ajoute : ${lc(NUM_AB[NUM.base(o.lp)].split('. ')[0])}`);if(zb!=null)src.push(`ton ${ZOD.ANI[zb].n}, lui, est ${ZOD_AB[zb]}`);
 S.push(`<h3>D’où vient ton abondance</h3><p>Dans le BaZi, ta richesse est <b>${WX.LE[w]}</b>. ${src.length?'<ul>'+src.map(x=>`<li>${cap(x)}.</li>`).join('')+'</ul>':''}</p>`);
 const fr=[];if(o)fr.push(lc(NUM_AB[NUM.base(o.lp)].split('Ton piège : ')[1]||''));if(D.enn)fr.push(lc(ENN_AB[D.enn.t].split('. ')[0]));if(D.big5&&D.big5.N>=55)fr.push('l’inquiétude, qui peut te faire refuser des occasions');if(!B.st.strong)fr.push('vouloir tout porter sans appuis');
 if(fr.filter(Boolean).length)S.push(`<h3>Ce qui peut te freiner</h3><p>${cap(list(fr.filter(Boolean).map(x=>x.replace(/\.$/,''))))}.</p>`);
 const dy=dayun(B,P&&P.sx),c=dy&&dy.L.find(d=>now>=d.from&&now<d.from+10*YR),nextR=dy&&dy.L.find(d=>d.from>now&&pilEl(d).includes(w));
 const ry=[0,1,2,3,4,5].map(i=>y0+i).filter(y=>pilEl(gz60(((y-4)%60+60)%60)).includes(w));
 const t=[];if(c)t.push(pilEl(c).includes(w)?`Ta décennie actuelle (${ageTxt(c.age)} à ${ageTxt(c.age+10)}) porte ta richesse : c’est le moment d’oser.`:`Ta décennie actuelle (${ageTxt(c.age)} à ${ageTxt(c.age+10)}) sert surtout à bâtir : ce que tu poses maintenant prépare la suite.${nextR&&nextR.age-c.age<=25?` La prochaine décennie qui porte ta richesse commence vers ${ageTxt(nextR.age)}.`:''}`);
 if(ry.length)t.push(`Dans les années qui viennent, ${list(ry.map(String))} ${ry.length>1?'portent':'porte'} ${WX.LE[w]} : de bons moments pour demander, négocier, lancer.`);
 if(o){const ay=NUM.base(NUM.cycles(o,new Date()).ay);t.push(ay===8?'En numérologie, tu es cette année dans ton année 8, celle de la récolte.':`En numérologie, ta prochaine année 8, celle de la récolte, sera ${y0+((8-ay+9)%9)}.`)}
 if(t.length)S.push(`<h3>Le bon moment</h3><ul>${t.map(x=>`<li>${x}</li>`).join('')}</ul>`);
 S.push(`<h3>Ce que tu peux faire dès cette semaine</h3><ul><li>${B.st.strong?'Fixe un chiffre pour ta prochaine demande et dis-le sans t’excuser.':'Trouve un appui (une personne, une formation) avant de viser plus grand.'}</li><li>Porte ${list(WX.SH[w].slice(0,2))} les jours où tu parles d’argent.</li><li>Note chaque soir une chose reçue : recevoir s’apprend.</li></ul><p class="small muted">Lecture symbolique, pas une prévision financière.</p>`);
 return `<section class="ans">${from}${S.join('')}</section><h2 style="margin-top:26px">Ce que disent tes traits</h2>`}
function traitReport(I,D,ch,nm,reads){const C=converge(D,ch,I.tr);
 const conv=C.filter(c=>c.kind==='conv'||c.kind==='sym').slice(0,I.k==='qui'?5:3),ten=C.filter(c=>c.kind==='ps'||c.kind==='pp').slice(0,2);
 const nPsy=ch.filter(id=>TB[id].kind==='test'&&D[id]).length,nSym=reads.length-nPsy;
 const opener={qui:`${nm}, voici ce qui ressort quand on pose tes miroirs côte à côte.`,couple:`${nm}, parler de son couple, c’est souvent parler de ce dont on a besoin sans oser le dire. Voici ce que tes outils en disent, ensemble.`,
  famille:`${nm}, nos liens familiaux sont souvent les plus anciens et les plus difficiles à regarder. Tes outils n’ont pas toutes les réponses, mais ils éclairent ta façon d’y être.`,
  travail:`${nm}, quand on doute de son travail, on oublie souvent comment on fonctionne vraiment. Voici ton style, vu sous plusieurs angles.`,
  energie:`${nm}, l’énergie, on la remarque surtout quand elle manque. Voici ce que tes outils disent de ton rythme, de ce qui te fatigue et de ce qui te recharge.`,
  sens:`${nm}, chercher du sens, ce n’est pas trouver une réponse toute faite : c’est reconnaître ce qui t’anime déjà. Voici les fils qui reviennent.`}[I.k];
 let h=`<div class="letter"><p>${esc(opener)}</p>`;
 if(!nPsy)h+=`<p class="muted">Pour l’instant, seuls tes miroirs symboliques parlent. Passe au moins un test pour avoir une ancre psychologique : c’est elle qui rend le croisement fiable.</p>`;
 else if(!nSym)h+=`<p class="muted">Pour l’instant, seuls tes tests parlent. Ajoute un miroir symbolique pour voir s’il rejoint ce que tu as répondu.</p>`;
 if(conv.length){const c0=conv[0];h+=`<p>Le fil le plus net : <b>${esc(lc(c0.fu>0?c0.t.pos:c0.t.neg))}</b>. ${esc(c0.fu>0?c0.t.pP:c0.t.nP)} ${c0.kind==='sym'?'Ce sont surtout tes symboles qui le disent ; garde-le comme une hypothèse.':'Plusieurs outils, très différents, se rejoignent ici.'}</p>`}
 if(ten.length){const t0=ten[0];h+=`<p>Et une question reste ouverte, autour du trait « ${esc(lc(t0.t.n))} » : tes outils ne sont pas d’accord, et c’est peut-être là que tu as le plus à apprendre.</p>`}
 h+='</div>';
 h+=`<h2 style="margin-top:26px">Là où tes outils se rejoignent</h2>`+(conv.length?conv.map(c=>`<div class="cv"><h3>${esc(c.t.n)} : ${esc(lc(c.fu>0?c.t.pos:c.t.neg))}</h3>${lineHtml(c)}<p>${esc(c.fu>0?c.t.pP:c.t.nP)}</p>${whoHtml(c)}</div>`).join(''):`<p class="empty">Pas encore de convergence nette sur cette question. ${ch.length<3?'Ajoute un ou deux outils pour croiser davantage.':'Tes outils restent nuancés : c’est souvent le signe d’un équilibre.'}</p>`);
 if(ten.length)h+=`<h2 style="margin-top:26px">Là où ils se contredisent</h2>`+ten.map(c=>{const a=c.kind==='ps'?['tes tests',c.pm,'tes symboles',c.sm]:(()=>{const s=c.xs.filter(x=>x.psy&&Math.abs(x.v)>=.3).sort((x,y)=>x.v-y.v);return [s[s.length-1].n,s[s.length-1].v,s[0].n,s[0].v]})();
  return `<div class="cv tn"><h3>${esc(c.t.n)}</h3>${lineHtml(c)}<p>Pour ${esc(a[0])}, tu es plutôt « ${esc(lc(a[1]>0?c.t.pos:c.t.neg))} » ; pour ${esc(a[2])}, plutôt « ${esc(lc(a[3]>0?c.t.pos:c.t.neg))} ». Laquelle de ces deux facettes te ressemble le plus en ce moment ? Peut-être les deux, selon les moments et les personnes.</p>${whoHtml(c)}</div>`}).join('');
 /* pistes concrètes */
 const pi=[];
 if(I.k==='couple'||I.k==='famille'){if(D.lang&&ch.includes('lang'))pi.push([LGA[D.lang.top[0]],'D’après tes langages de l’amour']);if(D.att&&ch.includes('att'))pi.push([ATTA[D.att.style],'D’après ton style d’attachement'])}
 if(I.k==='abond'){const N=natal();if(N&&!N.error&&N.bazi&&ch.includes('wx')){const w=WX.ctl(N.bazi.st.dm);pi.push([`Cette semaine, fais un petit geste concret pour ton abondance (demander ta juste valeur, ranger tes comptes, dire oui à une aide), un jour où tu portes ${list(WX.SH[w].slice(0,2))}, les couleurs de ton élément de richesse, ${WX.LE[w]}.`,'D’après ton BaZi']);}pi.push(['Note trois choses que tu as reçues cette semaine, même petites : de l’argent, un compliment, une aide. Recevoir s’apprend.','Une habitude simple'])}
 if(I.k==='travail'&&D.disc&&ch.includes('disc'))pi.push([DA[D.disc.top],'D’après tes 4 élans']);
 if(I.k==='travail'&&D.hd&&ch.includes('hd')){const h2=DATA.HD[D.hd.type];if(h2)pi.push([`Cette semaine, essaie ta stratégie Human Design : ${lc(h2.strat)}. Note ce qui change dans ta fatigue ou ta satisfaction.`,'D’après ton Human Design (miroir symbolique)'])}
 if((I.k==='sens'||I.k==='qui'||I.k==='famille')&&D.enn&&ch.includes('enn'))pi.push([EA[D.enn.t],'D’après ton ennéagramme']);
 conv.forEach(c=>{if(pi.length<3)pi.push([c.fu>0?c.t.pA:c.t.nA,`Pour ton trait « ${lc(c.t.n)} »`])});
 ten.forEach(c=>{if(pi.length<3)pi.push([`Pendant une semaine, note chaque soir un moment où tu as été « ${lc(c.t.pos)} » et un où tu as été « ${lc(c.t.neg)} ».`,`Pour éclaircir ta tension sur « ${lc(c.t.n)} »`])});
 if(pi.length)h+=`<h2 style="margin-top:26px">Tes pistes concrètes</h2><div class="pistes">${pi.slice(0,3).map(([a,s])=>`<div>${esc(a)}<small>${esc(s)}</small></div>`).join('')}</div>`;
 return h}

/* Ki des 9 étoiles du jour : mêmes formules et mêmes textes que l'outil « Ton Ki des 9 étoiles » (textes extraits de sa page le 14/12) */
const KID={"HO": [null, {"n": "L’hiver", "mot": "Repos", "int": "Écouter ce qui se passe en moi", "act": "Te coucher trente minutes plus tôt ce soir."}, {"n": "Les semailles", "mot": "Préparer", "int": "Semer une graine pour plus tard", "act": "Avancer de dix minutes sur un projet de fond."}, {"n": "La pousse", "mot": "Élan", "int": "Commencer", "act": "Faire le premier pas d’une chose que tu repousses."}, {"n": "Le vent porteur", "mot": "Relier", "int": "Ouvrir une porte vers quelqu’un", "act": "Envoyer un message à une personne à qui tu penses."}, {"n": "Le centre", "mot": "Centre", "int": "Garder mon axe", "act": "Poser les pieds à plat et respirer deux minutes avant chaque décision."}, {"n": "La récolte", "mot": "Tenir", "int": "Assumer ma place", "act": "Terminer une tâche que tu as promise."}, {"n": "La fête", "mot": "Savourer", "int": "Goûter ce qui est bon", "act": "T’offrir un vrai moment de plaisir, sans culpabilité."}, {"n": "Le seuil", "mot": "Trier", "int": "Laisser partir ce qui est fini", "act": "Ranger un tiroir, ou vider ce qui encombre ton téléphone."}, {"n": "La lumière", "mot": "Briller", "int": "Me montrer comme je suis", "act": "Partager une chose dont tu es fier·ère."}], "ST": [null, {"n": "La source", "trad": "Eau blanche", "el": 4}, {"n": "Le champ", "trad": "Terre noire", "el": 2}, {"n": "Le tonnerre", "trad": "Bois jade", "el": 0}, {"n": "Le vent", "trad": "Bois vert", "el": 0}, {"n": "Le pivot", "trad": "Terre jaune", "el": 2}, {"n": "Le ciel", "trad": "Métal blanc", "el": 3}, {"n": "Le lac", "trad": "Métal rouge", "el": 3}, {"n": "La montagne", "trad": "Terre blanche", "el": 2}, {"n": "La flamme", "trad": "Feu pourpre", "el": 1}], "SCOL": [null, ["blanc", "#f4f4f0"], ["noir", "#1a1a1a"], ["bleu-vert", "#1f8a7a"], ["vert", "#3e8e5c"], ["jaune", "#e0b13d"], ["blanc", "#f4f4f0"], ["rouge", "#c2413a"], ["blanc", "#f4f4f0"], ["violet", "#7a3fa0"]], "EC": ["#3e8e5c", "#d6402f", "#d8a23c", "#c9cfd6", "#1f3b6b"], "ESH": ["vert sauge", "rouge corail", "jaune moutarde", "blanc ou gris perle", "bleu marine"], "RELT": {"same": ["Jour miroir", "L’énergie du jour ressemble à la tienne : avance sur ce qui te tient à cœur, sans t’entêter."], "mother": ["Jour ressource", "L’énergie du jour te nourrit : reçois, apprends, repose-toi."], "child": ["Jour généreux", "Tu donnes beaucoup aujourd’hui : pense à te recharger."], "wealth": ["Jour d’effort", "Tu as prise sur les choses, mais ça demande de l’énergie."], "power": ["Jour exigeant", "Une pression est possible : avance sans forcer."]}};
const s9=n=>mod(n-1,9)+1;
function kiNear(lonDeg,guess){const t=WX.termTime(lonDeg,guess),b=new Date(t+8*36e5),n=jdn(b.getUTCFullYear(),b.getUTCMonth()+1,b.getUTCDate()),i=mod(n+49,60);return i>29?n+60-i:n-i}
function kiDayStar(y,m,d){const n=jdn(y,m,d);
 const A=kiNear(270,Date.UTC(y-1,11,21)),B=kiNear(90,Date.UTC(y,5,21)),C=kiNear(270,Date.UTC(y,11,21));
 let off;if(n>=C)off=(n-C)%9;else if(n>=B)off=8-((n-B)%9);else if(n>=A)off=(n-A)%9;else{const B0=kiNear(90,Date.UTC(y-1,5,21));off=8-((n-B0)%9)}
 return off+1}
function kiDay(p,date){const dc=kiDayStar(date.getFullYear(),date.getMonth()+1,date.getDate()),hd=s9(p-dc+5),me=KID.ST[p].el,de=KID.ST[dc].el,r=WX.relation(de,me);let col,why;
 if(r==='power'||r==='child'){const e=WX.mother(me);col=[KID.ESH[e],KID.EC[e]];why=`la couleur ${WX.DU[e]}, qui nourrit ton étoile${r==='power'?' et adoucit la pression du jour':' et te recharge'}`}
 else{col=KID.SCOL[dc].slice();why=`la couleur de l’étoile du jour, ${dc} ${lc(KID.ST[dc].trad)}`}
 return {dc,hd,H:KID.HO[hd],r,R:KID.RELT[r],col,why}}
/* calculs d'un jour donné (rapport « jour » et agenda) : mêmes formules que les outils */
function dayCalc(date,ch){const N=natal(),votes=[];
 const B=N.bazi,T=WX.dayInfo(date),A=WX.advise(B,T),U=WX.ELD[A.el],te=WX.stemEl(T.day.s),rel=WX.relation(te,B.st.dm);
 const b=ch.includes('bio')?bio(date):null,o=N.num&&ch.includes('num')?NUM.cycles(N.num,date):null,X=o?(NUM.DAY[o.jp]||NUM.DAY[NUM.base(o.jp)]):null;
 const mt=ch.includes('maya')?mayaToday(date):null,at=ch.includes('astro')&&!locked('astro')?ASTRO.today(N.astro,date):null;
 if(ch.includes('wx'))votes.push(['Wu Xing',{same:1,mother:1,child:0,wealth:0,power:-1}[rel],{same:'jour de ton élément',mother:'jour qui te nourrit',child:'jour où tu donnes',wealth:'jour où tu as prise',power:'jour qui te met à l’épreuve'}[rel]]);
 if(b)votes.push(['Biorythmes',b.av>12?1:b.av<-12?-1:0,`énergie ${b.en}`]);
 if(X)votes.push(['Numérologie',[1,3,5,8].includes(NUM.base(o.jp))?1:[2,4,6,7,9].includes(NUM.base(o.jp))?-1:0,`jour ${o.jp} : ${lc(X.e)}`]);
 if(mt)votes.push(['Calendrier maya',[1,3,5,8,10,13].includes(mt.t)?1:-1,DATA.TN[mt.t].d]);
 if(at&&at.top)votes.push(['Astrologie',(at.top.a.h>0||(at.top.a.h===0&&!['Saturn','Mars'].includes(at.top.t.key)))?1:-1,'transit du jour']);
 const up=votes.filter(v=>v[1]>0),dn=votes.filter(v=>v[1]<0),tone=up.length>dn.length+0?'avancer':dn.length>up.length?'ralentir':'doser';
 return {N,T,A,U,te,rel,b,o,X,mt,at,votes,up,dn,tone}}
function dayReport(D,ch,nm){const {A,U,b,X,mt,at,votes,up,dn,tone}=dayCalc(new Date(),ch);let h='';
 const ttl={avancer:'Un jour pour avancer',ralentir:'Un jour pour ralentir et écouter',doser:'Un jour à doser'}[tone];
 h+=`<div class="letter"><p>${esc(nm)}, ${esc({avancer:'aujourd’hui, plusieurs de tes outils te poussent dans le même sens : ose, lance, montre-toi.',ralentir:'aujourd’hui, tes outils t’invitent plutôt à la douceur : moins forcer, plus écouter ce qui se passe en toi.',doser:'aujourd’hui, tes outils se partagent : un peu d’élan, un peu de repos. Choisis une chose qui compte et laisse le reste.'}[tone])}</p></div>`;
 h+=`<h2 style="margin-top:22px">${ttl}</h2><div class="cv${up.length&&dn.length?' tn':''}"><p>${votes.map(v=>`<b>${esc(v[0])}</b> : ${esc(v[2])} (${v[1]>0?'avancer':v[1]<0?'ralentir':'neutre'})`).join(' · ')}</p>${up.length&&dn.length?`<p>${esc(list(up.map(v=>v[0])))} ${up.length>1?'poussent':'pousse'} à agir ; ${esc(list(dn.map(v=>v[0])))} ${dn.length>1?'invitent':'invite'} à ralentir. Écoute ton corps pour trancher.</p>`:''}</div>`;
 const tiles=[];
 if(ch.includes('wx'))tiles.push(['Ta couleur',`<span class="sw" style="background:${U.c}"></span>${esc(cap(U.shades[0]))}`,`Pour nourrir ${WX.LE[A.el]}, ton élément utile du jour.${X?` Ta numérologie du jour dit : ${lc(X.col)}.`:''}`]);
 if(ch.includes('wx'))tiles.push(['Ton chiffre',esc(U.nums.join(' ou ')),`Les nombres de ${WX.LE[A.el]} dans le He Tu.`]);
 if(ch.includes('wx'))tiles.push(['Ton organe à soigner',esc(U.org),`Saison : ${U.saison} ; émotion à accueillir : ${U.emo}.`]);
 if(b)tiles.push(['Ton énergie',esc(cap(b.en)),`Corps ${b.P>0?'+':''}${b.P}, cœur ${b.E>0?'+':''}${b.E}, esprit ${b.I>0?'+':''}${b.I}.`]);
 if(tiles.length)h+=`<div class="day">${tiles.map(t=>`<div class="rc"><div class="sys">${t[0]}</div><b>${t[1]}</b><p>${esc(t[2])}</p></div>`).join('')}</div>`;
 const pi=[];
 if(X)pi.push([`« ${X.i} »`,'Ton intention, d’après ton jour personnel']);
 if(tone==='avancer'){if(mt)pi.push([DATA.SG[mt.s].da,'Ton geste, d’après le jour maya']);if(X)pi.push([X.a,'D’après ta numérologie'])}
 if(ch.includes('wx'))pi.push([U.act[A.k%U.act.length],`Pour nourrir ${WX.LE[A.el]}`]);
 if(at&&at.action)pi.push([at.action,'D’après le ciel du jour']);
 if(mt&&tone!=='avancer')pi.push([DATA.SG[mt.s].da,'D’après le jour maya']);
 h+=`<h2 style="margin-top:26px">Ton intention et tes gestes</h2><div class="pistes">${pi.slice(0,3).map(([a,s])=>`<div>${esc(a)}<small>${esc(s)}</small></div>`).join('')}</div>`;
 return h}

const MV={lancer:['lancer','commencer, oser, ouvrir une voie'],bâtir:['bâtir','poser des bases, tenir, construire'],relier:['relier','les liens, l’échange, la parole'],récolter:['récolter','recevoir, te montrer, assumer ta place'],muer:['muer','changer, trier, laisser partir'],ralentir:['ralentir','te reposer, mûrir, écouter']};
function yearReport(D,ch,nm,reads){const N=natal(),fs=[];
 if(N.num&&ch.includes('num')){const ay=NUM.cycles(N.num,new Date()).ay,b=NUM.base(ay);fs.push(['Numérologie',{1:'lancer',2:'relier',3:'relier',4:'bâtir',5:'muer',6:'relier',7:'ralentir',8:'récolter',9:'muer'}[b],`année ${NUM.fmt(ay)}`])}
 if(D.tarot&&D.tarot.year&&ch.includes('tarot')){const id=D.tarot.year.id;fs.push(['Tarot',['lancer','lancer','ralentir','relier','bâtir','relier','relier','lancer','récolter','ralentir','muer','bâtir','ralentir','muer','relier','lancer','muer','lancer','ralentir','récolter','muer','récolter'][id],DATA.ARC[id].n])}
 if(D.ki&&ch.includes('ki')){const hh=kiHouse(D.ki.p);fs.push(['Ki des 9 étoiles',[null,'ralentir','bâtir','lancer','relier','muer','récolter','relier','muer','récolter'][hh],`case « ${DATA.HO[hh].n} »`])}
 if(D.ved&&ch.includes('ved'))fs.push(['Astrologie védique',{Ketu:'ralentir',Venus:'relier',Sun:'récolter',Moon:'relier',Mars:'lancer',Rahu:'muer',Jupiter:'bâtir',Saturn:'bâtir',Mercury:'relier'}[D.ved.maha],`période de ${LORD[D.ved.maha]||D.ved.maha}`]);
 if(ch.includes('zod')){const r=ZOD.rel(N.zod.a,ZOD.sign(Date.now(),'lc').a),m={same:'ralentir',trine:'lancer',secret:'relier',clash:'muer',harm:'relier'}[r];if(m)fs.push(['Zodiaque chinois',m,ZOD.YEAR[r][0].toLowerCase()])}
 const cnt={};fs.forEach(f=>cnt[f[1]]=(cnt[f[1]]||0)+1);const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
 let h=`<div class="letter"><p>${esc(nm)}, chaque tradition découpe le temps à sa façon. Quand plusieurs d’entre elles racontent la même saison, ça vaut la peine d’écouter.</p>`;
 const tie=top.length>1&&cnt[top[1]]===cnt[top[0]];
 if(top.length&&cnt[top[0]]>=2&&!tie)h+=`<p>Cette année, le mouvement qui revient le plus est <b>${MV[top[0]][0]}</b> : ${MV[top[0]][1]}. ${cnt[top[0]]} de tes ${fs.length} outils le disent, chacun avec ses mots.</p>`;
 else if(top.length&&cnt[top[0]]>=2)h+=`<p>Cette année, deux mouvements reviennent autant l’un que l’autre : <b>${MV[top[0]][0]}</b> (${MV[top[0]][1]}) et <b>${MV[top[1]][0]}</b> (${MV[top[1]][1]}). Peut-être l’un mène-t-il à l’autre.</p>`;
 else if(fs.length)h+=`<p>Cette année, tes outils ne racontent pas tous la même histoire : ${esc(list(fs.map(f=>`${f[0].toLowerCase()} « ${MV[f[1]][0]} »`)))}. Peut-être une année à plusieurs facettes.</p>`;
 const opp=(cnt.lancer&&cnt.ralentir)?['lancer','ralentir']:(cnt.récolter&&cnt.muer)?['récolter','muer']:null;
 if(opp)h+=`<p>Une tension à regarder : certains te disent de ${MV[opp[0]][0]}, d’autres de ${MV[opp[1]][0]}. Et si c’était une question de rythme, l’un après l’autre ?</p>`;
 h+='</div>';
 if(fs.length)h+=`<h2 style="margin-top:22px">Les saisons de ton année</h2><div class="day">${fs.map(f=>`<div class="rc"><div class="sys">${esc(f[0])}</div><b>${cap(MV[f[1]][0])}</b><p>${esc(cap(f[2]))}</p></div>`).join('')}</div>`;
 const C=converge(D,ch,IB.annee.tr).filter(c=>c.kind==='conv').slice(0,1);
 const pi=[];if(top[0]){const A={lancer:'Choisis un projet que tu repousses et pose sa première pierre avant la fin du mois.',bâtir:'Choisis une habitude qui te sert et tiens-la trois semaines.',relier:'Reprends contact avec une personne qui compte et que tu as laissée s’éloigner.',récolter:'Note ce que tu as accompli depuis un an, et montre une de ces choses à quelqu’un.',muer:'Fais le tri dans une chose qui ne te ressemble plus : un engagement, un objet, une habitude.',ralentir:'Bloque un moment chaque semaine sans rien prévoir, et protège-le.'};pi.push([A[top[0]],`Pour une année « ${MV[top[0]][0]} »`])}
 if(N.num&&ch.includes('num')){const ay=NUM.cycles(N.num,new Date()).ay,X=NUM.N[ay]||NUM.N[NUM.base(ay)];pi.push([X.r,'D’après ton année personnelle'])}
 C.forEach(c=>pi.push([c.fu>0?c.t.pA:c.t.nA,`Pour ton trait « ${lc(c.t.n)} »`]));
 if(pi.length)h+=`<h2 style="margin-top:26px">Tes pistes pour l’année</h2><div class="pistes">${pi.slice(0,3).map(([a,s])=>`<div>${esc(a)}<small>${esc(s)}</small></div>`).join('')}</div>`;
 return h}

/* ---------- démarrage ---------- */
/* ---------- agenda : un jour → conseil du jour (calculé par les outils), planning, journal du matin et du soir ----------
   Tout reste sur l'appareil (clé agenda-v1). Le lien avec Google / Apple Agenda passe par un fichier .ics ou un lien « ajouter à Google Agenda » :
   pas de serveur, pas de connexion à un compte. */
/* nom de l'espace du quotidien (choisi par l'équipe le 14/12) */
const RIT={n:'Mon rituel',t:'ton rituel',T:'Ton rituel'};
const AGKEY='agenda-v1',AGCH=['wx','bio','num','maya','astro'];
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12,0)};
let agDay=null,agMon=null;
const AG=()=>LS(AGKEY)||{};
function agGet(k){const v=AG()[k]||{plan:[],matin:'',soir:'',insp:'',res:null};if(!Array.isArray(v.emo))v.emo=[];return v}
function agPut(k,v){const A=AG();const empty=!v.plan.length&&!v.matin&&!v.soir&&!v.insp&&v.res==null&&!v.med&&!(v.emo&&v.emo.length);if(empty)delete A[k];else A[k]=v;SS(AGKEY,A)}
function agAdvice(date){const N=natal();if(!N||N.error||!N.bazi)return null;
 const ch=AGCH.filter(id=>id==='num'?!!N.num:id==='astro'?!locked('astro'):true);
 let R=null;try{R={...dayCalc(date,ch),ch}}catch(e){return null}
 const kr=(read().ki||null);if(kr&&kr.p)try{R.ki=kiDay(kr.p,date)}catch(e){}else agKiRun();
 return R}
let agKiTried=false;/* l'étoile principale vient de l'outil Ki lui-même (calcul en arrière-plan, une fois) */
function agKiRun(){if(agKiTried||!P||locked('ki'))return;agKiTried=true;runOne(TB.ki).then(()=>{if(location.hash==='#agenda')renderAgenda();else if(location.hash==='#accueil'||!location.hash)renderHome()})}
function agDot(date){try{const N=natal();if(!N||!N.bazi)return null;const T=WX.dayInfo(date),A=WX.advise(N.bazi,T);return WX.ELD[A.el].c}catch(e){return null}}
function agMonth(){const [y,m]=agMon,first=new Date(y,m,1,12),start=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),A=AG(),today=todayStr();
 const cells=[];for(let i=0;i<start;i++)cells.push('<span></span>');
 for(let d=1;d<=days;d++){const dt=new Date(y,m,d,12),k=ymd(dt),c=agDot(dt),e=A[k];
  cells.push(`<button type="button" class="agd${k===agDay?' on':''}${k===today?' tdy':''}" data-k="${k}" aria-label="${esc(dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))}${e?', avec des notes':''}"><b>${d}</b>${c?`<i style="background:${c}"></i>`:''}${e?'<em aria-hidden="true"></em>':''}</button>`)}
 return `<div class="agm"><div class="agmh"><button type="button" class="agn" id="agPrev" aria-label="Mois précédent">‹</button><b>${esc(cap(first.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})))}</b><button type="button" class="agn" id="agNext" aria-label="Mois suivant">›</button></div>
 <div class="agw">${['L','M','M','J','V','S','D'].map(x=>`<span>${x}</span>`).join('')}</div><div class="agg">${cells.join('')}</div>
 <p class="small muted" style="margin:8px 0 0">La pastille = la couleur de l’élément à cultiver ce jour-là (ton Wu Xing). Le petit trait = tu as écrit quelque chose.</p></div>`}
/* cartes retournées, retenues par jour (sur l'appareil) */
const VUKEY='agenda-vu-v1';
function agVu(k){return (LS(VUKEY)||{})[k]||[]}
function agVuSet(k,a){const o=LS(VUKEY)||{};o[k]=a;const ks=Object.keys(o).sort();while(ks.length>60)delete o[ks.shift()];SS(VUKEY,o)}
/* méditation de pleine conscience du jour, guidée par la voix.
   Déroulé : la « respiration en trois minutes » de la thérapie cognitive basée sur la pleine conscience (MBCT : Segal, Williams, Teasdale) :
   1) remarquer ce qui est là, 2) rassembler l'attention sur le souffle, 3) l'élargir à tout le corps. Textes écrits par nous.
   Ce qui vient des calculs du jour : l'émotion, la couleur, l'organe et la qualité à cultiver (Wu Xing), l'intention (numérologie, sinon Ki).
   Voix : celle du téléphone (module @capacitor-community/text-to-speech dans l'app, synthèse vocale du navigateur sur le site). */
const ORGA={'Foie':['ton foie','lui'],'Cœur':['ton cœur','lui'],'Rate-pancréas':['ta rate et ton pancréas','leur'],'Poumons':['tes poumons','leur'],'Reins':['tes reins','leur']};
const noDot=t=>String(t||'').replace(/[.\s]+$/,'');
function agMedSteps(R){const {A,U,X}=R,sh=U.shades[A.k%3],it=X?X.i:(R.ki?R.ki.H.int:null),[org,lui]=ORGA[U.org]||[lc(U.org),'lui'];
 const S=[
  {t:'Bienvenue',src:'',seg:[['Bienvenue dans ton moment de calme. Trois minutes, rien qu’à toi.',2],['Installe-toi confortablement, le dos droit sans raideur. Tu peux fermer les yeux, ou poser ton regard doucement vers le sol.',5]]},
  {t:'1 · Ce qui est là',src:`Émotion du jour · Wu Xing`,seg:[['Première étape. Remarque simplement ce qui est là, en ce moment : les pensées qui passent, les émotions, les sensations dans ton corps. Tu n’as rien à changer.',14],[`Aujourd’hui, ton Wu Xing parle de ${U.emo}. Si cette émotion est là, accueille-la avec douceur, sans la juger.`,16]]},
  {t:'2 · Ton souffle',src:`Couleur du jour · Wu Xing`,seg:[['Deuxième étape. Rassemble doucement ton attention sur ta respiration. Sens l’air qui entre, et l’air qui sort.',10],[`Si tu le veux, imagine qu’à chaque inspiration, une douce lumière couleur ${sh} t’enveloppe.`,18],['Si ton esprit s’échappe, c’est normal. Reviens simplement au souffle, sans te juger.',14]]},
  {t:'3 · Tout ton corps',src:`Organe du jour · Wu Xing`,seg:[['Troisième étape. Élargis ton attention à tout ton corps, des pieds jusqu’au sommet de la tête.',10],[`Pose maintenant ton attention sur ${org}, que ton Wu Xing t’invite à choyer aujourd’hui. Envoie-${lui} ton souffle, comme une caresse.`,16],[`Et laisse grandir en toi ${U.vert}.`,8]]}];
 if(it)S.push({t:'Ton intention',src:X?'Intention du jour · Numérologie':'Intention du jour · Ki des 9 étoiles',seg:[[`Avant de revenir, répète intérieurement ton intention du jour : ${noDot(it)}.`,8]]});
 S.push({t:'Reviens doucement',src:'',seg:[['Bouge doucement les doigts, les épaules. Quand tu le sens, ouvre les yeux.',3],['Merci pour ce moment rien qu’à toi. Garde ce calme avec toi pour la journée.',1]]});
 return S}
function agMedHtml(R,isT){if(!R)return '';const S=agMedSteps(R);
 return `<div class="agmed" id="agMed"><p>Trois minutes pour respirer, guidées par une voix douce et par ce que tes miroirs disent ${isT?'aujourd’hui':'ce jour-là'}. Aucune expérience nécessaire : il n’y a pas de bonne ou de mauvaise façon de faire.</p>
  <div class="acts"><button type="button" class="btn" id="agMedGo">▶ Commencer · 3 min, voix et musique douce</button><button type="button" class="btn sec" id="agMedMute">Sans la voix</button></div>
  <details class="why"><summary>Pourquoi cette méditation ?</summary><div><p>C’est la « respiration en trois minutes », créée par les fondateurs de la thérapie cognitive basée sur la pleine conscience (MBCT) : remarquer ce qui est là, revenir au souffle, puis à tout le corps. Les études montrent que quelques minutes par jour suffisent pour commencer, et que la régularité compte plus que la durée.</p>
  <ol class="agmedl">${S.map(x=>`<li><b>${x.t}</b> ${x.seg.map(g=>esc(g[0])).join(' ')}${x.src?` <small>${x.src}</small>`:''}</li>`).join('')}</ol>
  <p class="small">Le déroulé et les phrases sont notre choix ; l’émotion, la couleur, l’organe et l’intention viennent de tes calculs du jour. La voix est celle de ton téléphone.</p></div></details></div>`}
/* la voix : module natif dans l'app, sinon synthèse vocale du navigateur */
const VOIX={tts:()=>{try{const C=window.Capacitor;return C&&C.isPluginAvailable&&C.isPluginAvailable('TextToSpeech')&&C.Plugins.TextToSpeech||null}catch(e){return null}},
 ok(){return !!(VOIX.tts()||window.speechSynthesis)},
 dire(t){const T=VOIX.tts();if(T)return T.speak({text:t,lang:'fr-FR',rate:.8,pitch:.92,volume:1,category:'playback'}).catch(()=>{});
  if(!window.speechSynthesis)return Promise.resolve();return new Promise(r=>{const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=.8;u.pitch=.92;const fr=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang)),v=fr.find(v=>/natural|neural|online|premium|enhanced|amélie|audrey/i.test(v.name))||fr.find(v=>/fr-FR/i.test(v.lang))||fr[0];if(v)u.voice=v;u.onend=u.onerror=()=>r();speechSynthesis.speak(u);setTimeout(r,Math.max(4000,t.length*110))})},
 stop(){try{const T=VOIX.tts();if(T)T.stop();if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}};
/* musique douce de fond, créée par le téléphone lui-même (WebAudio) : nappe d'accords lents + bol chantant, aucun fichier, aucun droit d'auteur */
const MUSKEY='rituel-musique';
const MUSIQUE={ac:null,m:null,tm:[],on(){return localStorage.getItem(MUSKEY)!=='off'},
 start(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;const c=this.ac||(this.ac=new A());if(c.state==='suspended')c.resume();this.stop(true);
  const m=c.createGain();m.gain.setValueAtTime(0,c.currentTime);m.gain.linearRampToValueAtTime(this.vol||.6,c.currentTime+5);
  /* réverbération douce : réponse impulsionnelle de bruit qui s'éteint en 4 s */
  const L=c.sampleRate*4,ir=c.createBuffer(2,L,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6)}
  const rv=c.createConvolver();rv.buffer=ir;const wet=c.createGain();wet.gain.value=.55;const dry=c.createGain();dry.gain.value=.5;
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=950;lp.Q.value=.3;
  lp.connect(dry);lp.connect(rv);rv.connect(wet);dry.connect(m);wet.connect(m);m.connect(c.destination);this.m=m;this.lp=lp;
  /* ré majeur, très doux : Dmaj9, Bm7, Gmaj7, Aadd9 (toujours la même boucle, 13 s par accord) */
  const hz=n=>440*Math.pow(2,(n-69)/12),CH=[[50,62,66,69,76],[47,59,62,66,69],[43,55,59,62,66],[45,57,61,64,71]],D=13;let k=0;
  const accord=()=>{if(this.m!==m)return;const t=c.currentTime+.05;CH[k%4].forEach((n,j)=>{[-4,4].forEach(det=>{const o=c.createOscillator(),g=c.createGain();o.type=j===0?'triangle':'sine';o.frequency.value=hz(n);o.detune.value=det;
    const v=(j===0?.05:.032);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+4.5);g.gain.setValueAtTime(v,t+D-1);g.gain.linearRampToValueAtTime(0,t+D+4);o.connect(g);g.connect(lp);o.start(t);o.stop(t+D+4.2)})});
   k++;this.tm.push(setTimeout(accord,D*1000))};
  /* bol chantant de temps en temps, sur la gamme pentatonique */
  const PENT=[74,76,78,81,83,86],bol=()=>{if(this.m!==m)return;const t=c.currentTime+.05,f=hz(PENT[Math.floor(Math.random()*PENT.length)]);
   [[1,.05],[2.76,.014],[5.4,.006]].forEach(([r,v])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*r;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+7);o.connect(g);g.connect(rv);g.connect(dry);o.start(t);o.stop(t+7.2)});
   this.tm.push(setTimeout(bol,(14+Math.random()*10)*1000))};
  accord();this.tm.push(setTimeout(bol,6000));return true}catch(e){return false}},
 /* la musique se fait plus discrète quand la voix parle */
 voix(parle){const c=this.ac,m=this.m;if(!c||!m)return;const t=c.currentTime;m.gain.cancelScheduledValues(t);m.gain.setValueAtTime(m.gain.value,t);m.gain.linearRampToValueAtTime((this.vol||.6)*(parle?.55:1),t+.8)},
 stop(vite){this.tm.forEach(clearTimeout);this.tm=[];const c=this.ac,m=this.m;this.m=null;if(!c||!m)return;const t=c.currentTime;m.gain.cancelScheduledValues(t);m.gain.setValueAtTime(m.gain.value,t);m.gain.linearRampToValueAtTime(0,t+(vite?.2:3));setTimeout(()=>{try{m.disconnect()}catch(e){}},vite?400:3300)}};
window.MUSIQUE=MUSIQUE;let medRun=0;
function agMedPlay(R,muet){const S=agMedSteps(R),ov=document.createElement('div');ov.className='agmo';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Méditation du jour');
 let voix=!muet&&VOIX.ok(),pause=false,mus=MUSIQUE.on();const run=++medRun;if(mus)MUSIQUE.start();
 ov.innerHTML=`<div class="agmo-in"><div class="agrond" aria-hidden="true"><span></span></div><p class="agmo-souffle" aria-hidden="true">Inspire…</p><p class="agmo-n"></p><h2 class="agmo-t"></h2><p class="agmo-p" aria-live="polite"></p><small class="agmo-s"></small>
  <div class="agmo-bar"><i></i></div>
  <div class="acts" style="justify-content:center;margin-top:14px"><button type="button" class="btn sec" id="agmoV">${voix?'🔊 Voix':'🔇 Sans voix'}</button><button type="button" class="btn sec" id="agmoM">${mus?'🎵 Musique':'🎵 Sans musique'}</button><button type="button" class="btn sec" id="agmoP">Pause</button><button type="button" class="btn" id="agmoX">Terminer</button></div></div>`;
 document.body.appendChild(ov);document.body.style.overflow='hidden';
 const sb=ov.querySelector('.agmo-souffle');let br=1;const brT=setInterval(()=>{br=1-br;sb.textContent=br?'Inspire…':'Expire…'},5000);
 const tot=S.reduce((a,x)=>a+x.seg.reduce((b,g)=>b+g[1]+g[0].length/13,0),0);let fait=0;const bar=ov.querySelector('.agmo-bar i');
 const dort=ms=>new Promise(r=>{const t0=Date.now();const tk=()=>{if(run!==medRun)return r();if(pause){setTimeout(tk,300);return}if(Date.now()-t0>=ms)return r();setTimeout(tk,200)};tk()});
 const fin=done=>{medRun++;VOIX.stop();MUSIQUE.stop();clearInterval(brT);ov.remove();document.body.style.overflow='';if(done){if(window.FX&&FX.bravo)FX.bravo();const k=agDay,v=agGet(k);v.med=1;agPut(k,v);renderAgenda()}};
 ov.querySelector('#agmoX').onclick=()=>fin(fait>=tot*.8);
 ov.querySelector('#agmoV').onclick=e=>{voix=!voix;if(!voix)VOIX.stop();e.target.textContent=voix?'🔊 Voix':'🔇 Sans voix'};
 ov.querySelector('#agmoM').onclick=e=>{mus=!mus;localStorage.setItem(MUSKEY,mus?'on':'off');if(mus)MUSIQUE.start();else MUSIQUE.stop();e.target.textContent=mus?'🎵 Musique':'🎵 Sans musique'};
 ov.querySelector('#agmoP').onclick=e=>{pause=!pause;if(pause)VOIX.stop();if(mus){if(pause)MUSIQUE.stop();else MUSIQUE.start()}e.target.textContent=pause?'Reprendre':'Pause';ov.classList.toggle('pause',pause)};
 ov.querySelector('#agmoX').focus();
 (async()=>{for(let i=0;i<S.length;i++){const x=S[i];if(run!==medRun)return;ov.querySelector('.agmo-n').textContent=`${i+1} / ${S.length}`;ov.querySelector('.agmo-t').textContent=x.t;ov.querySelector('.agmo-s').textContent=x.src;if(window.FX)FX.pas(ov.querySelector('.agmo-t'));
  for(const [txt,p] of x.seg){if(run!==medRun)return;ov.querySelector('.agmo-p').textContent=txt;const t0=Date.now();if(voix&&!pause){MUSIQUE.voix(1);await VOIX.dire(txt);MUSIQUE.voix(0)}else await dort(txt.length*60*(window.__medVite||1));
   fait+=txt.length/13;bar.style.width=Math.min(100,100*fait/tot)+'%';await dort(p*1000*(window.__medVite||1));fait+=p;bar.style.width=Math.min(100,100*fait/tot)+'%'}}
  if(run===medRun){ov.querySelector('.agmo-p').textContent='Merci pour ce moment rien qu’à toi.';ov.querySelector('#agmoX').textContent='J’ai fini';ov.querySelector('#agmoX').onclick=()=>fin(true)}})()}
function agConseil(date,isT){const R=agAdvice(date);if(!R)return `<p class="muted">Ajoute ta date de naissance pour voir ton conseil du jour.</p>`;
 const {A,U,b,X,mt,at,votes,up,dn,tone}=R,sh=U.shades[A.k%3],num=U.nums[A.k%2];
 const ttl={avancer:'Un jour pour avancer',ralentir:'Un jour pour ralentir et écouter',doser:'Un jour à doser'}[tone];
 const T=[];
 T.push(['✦','Ta couleur',esc(cap(sh)),`Pour nourrir ${WX.LE[A.el]}. Ou ${esc(U.shades.filter(x=>x!==sh).join(', '))}.${X?` Ta numérologie du jour dit : ${esc(lc(X.col))}.`:''}`,'Wu Xing']);
 T.push(['◈','Ton chiffre',esc(num),`Le ${U.nums[0]} et le ${U.nums[1]} sont les nombres ${WX.DU[A.el]} dans le He Tu.`,'Wu Xing']);
 T.push(['❋','Ton organe à choyer',esc(U.org),`Émotion à accueillir : ${U.emo}.`,'Wu Xing']);
 if(b)T.push(['☾','Ton énergie',esc(cap(b.en)),`Corps ${b.P>0?'+':''}${b.P}, cœur ${b.E>0?'+':''}${b.E}, esprit ${b.I>0?'+':''}${b.I}.`,'Biorythmes']);
 if(R.ki){const k=R.ki;T.push(['✧','Ton étoile du jour',esc(k.H.n),`${esc(k.H.mot)} · « ${esc(k.H.int)} ». ${esc(k.R[0])}. Sa couleur : ${esc(k.col[0])}.`,'Ki des 9 étoiles'])}
 if(X)T.push(['✺','Ton intention',`« ${esc(X.i)} »`,`Jour personnel ${R.o.jp} : ${lc(X.e)}.`,'Numérologie']);
 /* toujours un nombre pair de cartes (6, sinon 4) : on complète avec d'autres repères calculés par le Wu Xing */
 T.push(['◷','Ton heure douce',esc(U.hrs),`L’heure forte de ${esc(lc(U.org))} ; ${esc(U.hrs2)} pour ${esc(lc(U.fu))}.`,'Wu Xing']);
 T.push(['❂','Ta saveur',esc(cap(U.sav)),`À glisser dans ton assiette : ${esc(U.food)}.`,'Wu Xing']);
 const T6=T.slice(0,T.length>=6?6:4),vu=agVu(agDay);
 const G=[[U.act[A.k%U.act.length],'Wu Xing']];if(mt)G.push([DATA.SG[mt.s].da,`Calendrier maya · ${DATA.TN[mt.t].d}`]);if(X&&X.a)G.push([X.a,'Numérologie']);if(R.ki)G.push([R.ki.H.act,'Ki des 9 étoiles']);if(at&&at.action)G.push([at.action,'Astrologie']);
 return `<div class="agtone t-${tone}"><b>${ttl}</b><span>${votes.map(v=>`${esc(v[0])} : ${v[1]>0?'avancer':v[1]<0?'ralentir':'neutre'}`).join(' · ')}</span></div>
 <p class="small muted agcpt" id="agCpt"></p><div class="agtl">${T6.map((t,i)=>`<button type="button" class="agf${vu.includes(i)?' on':''}" data-i="${i}" aria-label="${esc(t[1])}${vu.includes(i)?'':', carte à retourner'}"><span class="agb"><i aria-hidden="true">${t[0]}</i><b>${t[1]}</b><em>Retourner</em></span><span class="agv"><span class="sys">${t[1]}</span><b>${t[2]}</b><span class="p">${t[3]}</span><span class="src">d’après ${t[4]}</span></span></button>`).join('')}</div>
 <div class="acts" style="margin-top:6px"><button type="button" class="lnk" id="agAll">Tout retourner</button></div>
 <h3 style="margin-top:16px">${isT?'Tes petits gestes du jour':'Tes petits gestes ce jour-là'}</h3><ul class="agges">${G.slice(0,4).map(([a,s])=>`<li>${esc(a)}<small>${esc(s)}</small></li>`).join('')}</ul>
 ${isT?`<div class="acts" style="margin:6px 0 12px"><button type="button" class="btn sec" id="agLettre">Lire la lettre de tous tes miroirs pour aujourd’hui</button></div>`:''}
 <p class="small muted">Repères symboliques, pas des prédictions. Mêmes calculs que tes outils ; la règle « avancer / ralentir » est notre choix (un vote de chaque outil).</p>`}
const two=n=>String(n).padStart(2,'0');
function gcalUrl(k,it){const d=k.replace(/-/g,'');let dates;
 if(it.h){const [h,mi]=it.h.split(':').map(Number),e=new Date(2000,0,1,h+1,mi);const end=e.getDate()>1?'235900':`${two(e.getHours())}${two(e.getMinutes())}00`;dates=`${d}T${two(h)}${two(mi)}00/${d}T${end}`}
 else{const n=pd(k);n.setDate(n.getDate()+1);dates=`${d}/${ymd(n).replace(/-/g,'')}`}
 const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
 return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(it.t)}&dates=${dates}${tz?`&ctz=${encodeURIComponent(tz)}`:''}`}
const icsEsc=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
function icsFold(l){const o=[];let s=l;while(s.length>70){o.push(s.slice(0,70));s=' '+s.slice(70)}o.push(s);return o.join('\r\n')}
function icsFile(evs){const st=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tes miroirs//Agenda//FR','CALSCALE:GREGORIAN'];
 evs.forEach((e,i)=>{const d=e.k.replace(/-/g,'');L.push('BEGIN:VEVENT',`UID:${d}-${i}-${Math.random().toString(36).slice(2,10)}@tes-miroirs`,`DTSTAMP:${st}`);
  if(e.h){const [h,mi]=e.h.split(':').map(Number),en=Math.min(h*60+mi+60,23*60+59);L.push(`DTSTART:${d}T${two(h)}${two(mi)}00`,`DTEND:${d}T${two(Math.floor(en/60))}${two(en%60)}00`)}
  else{const n=pd(e.k);n.setDate(n.getDate()+1);L.push(`DTSTART;VALUE=DATE:${d}`,`DTEND;VALUE=DATE:${ymd(n).replace(/-/g,'')}`)}
  L.push(`SUMMARY:${icsEsc(e.t)}`);if(e.d)L.push(`DESCRIPTION:${icsEsc(e.d)}`);L.push('TRANSP:TRANSPARENT','END:VEVENT')});
 L.push('END:VCALENDAR');return L.map(icsFold).join('\r\n')+'\r\n'}
function icsDownload(name,txt){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function adviceEvent(k){const R=agAdvice(pd(k));if(!R)return null;const {A,U,X,tone}=R,sh=U.shades[A.k%3];
 const t=`Tes miroirs : ${sh}, ${U.nums[A.k%2]}, ${({avancer:'avancer',ralentir:'ralentir',doser:'doser'})[tone]}`;
 const d=[`Couleur : ${sh} (Wu Xing).`,`Chiffre : ${U.nums[A.k%2]} (Wu Xing).`,`Organe à soigner : ${U.org}.`,X?`Intention du jour : « ${X.i} » (numérologie).`:'',`Geste : ${U.act[A.k%U.act.length]}`].filter(Boolean).join('\n');
 return {k,t,d}}
function agPlan(k){const v=agGet(k),its=v.plan.slice().sort((a,b)=>(a.h||'99').localeCompare(b.h||'99'));
 return `<ul class="agpl">${its.length?its.map(it=>`<li data-id="${it.id}"><label class="agck"><input type="checkbox" ${it.ok?'checked':''} aria-label="Fait"><span class="agh">${esc(it.h||'—')}</span><span class="agt${it.ok?' ok':''}">${esc(it.t)}</span></label>
  ${CAL()?(it.ev?'<span class="agg2" title="Aussi dans l’agenda du téléphone">📅</span>':''):`<a class="agg2" href="${esc(gcalUrl(k,it))}" target="_blank" rel="noopener" aria-label="Ajouter à Google Agenda">+ Google</a>`}<button type="button" class="agx" aria-label="Supprimer">✕</button></li>`).join(''):'<li class="muted small" style="border:0">Rien de prévu pour l’instant : une journée toute légère.</li>'}</ul>
 <form class="agadd" id="agAdd"><input type="time" id="agH" aria-label="Heure (facultatif)"><input id="agT" maxlength="140" placeholder="Une chose à faire…" aria-label="Ce que tu as à faire"><button class="btn" type="submit">Ajouter</button></form>
 ${CAL()?agSyncHtml():`<div class="acts" style="margin-top:10px"><button type="button" class="btn sec" id="agIcs">Mettre cette journée dans mon agenda (.ics)</button></div>`}`}
/* émotions du soir : toujours un nombre pair (6 agréables, 6 difficiles) ; accordées au féminin ou au masculin selon « Mes données » */
const EMOS=[['heureux','😊','Heureuse','Heureux','agr'],['serein','😌','Sereine','Serein','agr'],['motive','💪','Motivée','Motivé','agr'],['fier','🌟','Fière','Fier','agr'],['reconnaissant','🙏','Reconnaissante','Reconnaissant','agr'],['aime','🥰','Aimée','Aimé','agr'],
 ['fatigue','😴','Fatiguée','Fatigué','dif'],['stresse','😣','Stressée','Stressé','dif'],['triste','😢','Triste','Triste','dif'],['colere','😠','En colère','En colère','dif'],['inquiet','😟','Inquiète','Inquiet','dif'],['seul','🌧','Seule','Seul','dif']];
const emoNom=e=>P&&P.sx==='m'?e[3]:P&&P.sx==='f'?e[2]:(e[2]===e[3]?e[2]:`${e[3]}·${e[2].slice(e[3].length)||'e'}`);
function agJournal(k){const v=agGet(k);
 return `<div class="agj"><div class="rc"><div class="sys">☀ Le matin, avec ton café</div><label class="f">Mes objectifs du jour<textarea id="agMat" maxlength="3000" placeholder="Ce que j’ai envie d’accomplir aujourd’hui, sans pression…">${esc(v.matin)}</textarea></label></div>
 <div class="rc"><div class="sys">☾ Le soir, avant de fermer les yeux</div>
 <fieldset class="agemo"><legend>Comment je me sens ce soir ?</legend><p class="small muted">Touche tout ce qui est là. Il n’y a pas de bonne ou de mauvaise émotion.</p><div class="agemol">${EMOS.map(e=>`<button type="button" data-e="${e[0]}" class="${e[4]}" aria-pressed="${v.emo.includes(e[0])}"><i aria-hidden="true">${e[1]}</i>${emoNom(e)}</button>`).join('')}</div>
 <label class="f">Ce que je ressens, en quelques mots<textarea id="agInsp" maxlength="3000" placeholder="Pourquoi je me sens comme ça, ce qui m’a touché·e aujourd’hui…">${esc(v.insp)}</textarea></label>
 <p class="small muted agemon">Mettre un mot sur ce qu’on ressent aide déjà à l’apaiser : c’est ce qu’ont montré des chercheurs de l’université de Californie (UCLA, 2007).</p></fieldset>
 <label class="f">Ce que j’ai réussi aujourd’hui<textarea id="agSoir" maxlength="3000" placeholder="Même les toutes petites victoires comptent…">${esc(v.soir)}</textarea></label>
 <fieldset class="agres"><legend>Mon conseil du jour m’a-t-il ressemblé ?</legend>${[['1','Oui'],['0.5','À moitié'],['0','Pas du tout']].map(([x,l])=>`<button type="button" data-v="${x}" aria-pressed="${String(v.res)===x}">${l}</button>`).join('')}</fieldset></div></div>
 <p class="small muted" id="agSaved" role="status">Ton carnet reste bien au chaud sur cet appareil. Personne d’autre ne le lit.</p>`}
/* ---------- synchronisation avec l'agenda du téléphone (app Android seulement, module officiel @capacitor/calendar) ----------
   Une tâche ajoutée ici est aussi créée dans l'agenda principal du téléphone (Google Agenda s'il est configuré) ;
   les rendez-vous du téléphone pour ce jour s'affichent sous le planning (lecture seule). Rien ne passe par un serveur. */
const CAL=()=>{try{const C=window.Capacitor;return C&&C.isPluginAvailable&&C.isPluginAvailable('Calendar')&&C.Plugins&&C.Plugins.Calendar||null}catch(e){return null}};
const SYKEY='agenda-sync-v1',SY=()=>LS(SYKEY)||{on:false,cons:{}};
function calRange(k,it){const [y,m,d]=k.split('-').map(Number);
 if(it&&it.h){const [h,mi]=it.h.split(':').map(Number),st=new Date(y,m-1,d,h,mi).getTime();return {startDate:st,endDate:Math.min(st+36e5,new Date(y,m-1,d,23,59).getTime()),isAllDay:false}}
 return {startDate:Date.UTC(y,m-1,d),endDate:Date.UTC(y,m-1,d+1),isAllDay:true}}
async function calAdd(k,it){const C=CAL();if(!C||!SY().on)return null;try{const r=await C.createEvent({title:it.t,...calRange(k,it),notes:it.d||'Ajouté depuis Tes miroirs'});return r&&r.id||null}catch(e){agMsg('Je n’ai pas pu l’ajouter à l’agenda du téléphone ('+(e.message||e)+').');return null}}
async function calDel(id){const C=CAL();if(!C||!id)return;try{await C.deleteEvent({id:String(id)})}catch(e){}}
function sameDay(k,e){if(e.isAllDay){const u=new Date(e.startDate);return `${u.getUTCFullYear()}-${two(u.getUTCMonth()+1)}-${two(u.getUTCDate())}`===k}return ymd(new Date(e.startDate))===k}
async function calShow(k){const box=$('agPhone'),C=CAL();if(!box||!C||!SY().on)return;
 try{const [y,m,d]=k.split('-').map(Number),r=await C.findEvents({startDate:new Date(y,m-1,d,0,0).getTime()-864e5,endDate:new Date(y,m-1,d,23,59,59).getTime()+864e5});
  const mine=new Set([...agGet(k).plan.map(x=>String(x.ev||'')),...Object.values(SY().cons||{}).map(String)]);
  const ev=(r.events||[]).filter(e=>sameDay(k,e)&&!mine.has(String(e.id))).sort((a,b)=>(a.isAllDay?0:a.startDate)-(b.isAllDay?0:b.startDate));
  if(k!==agDay)return;
  box.innerHTML=`<h3 style="margin:14px 0 6px;font-size:17px">Dans l’agenda de ton téléphone</h3>`+(ev.length?`<ul class="agpl ro">${ev.map(e=>`<li><span class="agh">${e.isAllDay?'journée':new Date(e.startDate).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</span><span class="agt">${esc(e.title||'(sans titre)')}</span><span class="small muted">${esc(e.calendarName||'')}</span></li>`).join('')}</ul>`:`<p class="small muted">Rien d’autre ce jour-là.</p>`)}
 catch(e){box.innerHTML=`<p class="small muted">Je n’arrive pas à lire l’agenda du téléphone (${esc(e.message||e)}).</p>`}}
function agMsg(t){const m=$('agSyncMsg');if(m)m.textContent=t}
function agSyncHtml(){if(!CAL())return '';const S=SY();
 if(!S.on)return `<div class="agsync"><b>Relier à l’agenda de ton téléphone</b><p>Tes tâches iront aussi dans ton agenda (Google Agenda s’il est sur ton téléphone), et tu verras ici tes rendez-vous du jour. Rien ne sort de ton téléphone.</p><div class="acts"><button type="button" class="btn" id="agLink">Relier mon agenda</button></div><p class="small muted" id="agSyncMsg" role="status"></p></div>`;
 const n=Object.keys(S.cons||{}).length;
 return `<div id="agPhone"></div><div class="agsync"><b>✓ Relié à l’agenda du téléphone</b><p>Chaque tâche ajoutée ici y est aussi créée. Si tu supprimes une tâche ici, elle est aussi retirée de l’agenda.</p>
  <div class="acts"><button type="button" class="btn sec" id="agCons">${n?`Prolonger mes conseils (30 jours)`:'Mettre mes 30 prochains conseils dans l’agenda'}</button>${n?`<button type="button" class="btn sec" id="agConsDel">Retirer mes conseils de l’agenda</button>`:''}<button type="button" class="btn sec" id="agUnlink">Ne plus relier</button></div><p class="small muted" id="agSyncMsg" role="status">${n?`${n} conseil${n>1?'s':''} dans ton agenda.`:''}</p></div>`}
function bindSync(k){const C=CAL();if(!C)return;
 if($('agLink'))$('agLink').onclick=async()=>{agMsg('Ton téléphone va te demander l’accès à ton agenda…');try{const r=await C.requestPermissions();if(r.readCalendar==='granted'&&r.writeCalendar==='granted'){SS(SYKEY,{...SY(),on:true});
   const v=agGet(k);for(const it of v.plan)if(!it.ev)it.ev=await calAdd(k,it);agPut(k,v);if(window.FX)FX.bravo&&FX.bravo();renderAgenda()}else agMsg('Accès refusé : tu peux l’autoriser plus tard dans les réglages du téléphone, rubrique Applications > Tes miroirs > Autorisations.')}catch(e){agMsg('Erreur : '+(e.message||e))}};
 if($('agUnlink'))$('agUnlink').onclick=()=>{SS(SYKEY,{...SY(),on:false});renderAgenda()};
 if($('agCons'))$('agCons').onclick=async()=>{const b=$('agCons');b.disabled=true;agMsg('Ajout en cours…');const S=SY();S.cons=S.cons||{};let n=0;const d=pd(todayStr());
  for(let i=0;i<30;i++){const kk=ymd(d);if(!S.cons[kk]){const a=adviceEvent(kk);if(a){try{const r=await C.createEvent({title:a.t,notes:a.d,...calRange(kk,null)});if(r&&r.id){S.cons[kk]=r.id;n++}}catch(e){agMsg('Erreur : '+(e.message||e));break}}}d.setDate(d.getDate()+1)}
  SS(SYKEY,S);renderAgenda();agMsg(`${n} conseil${n>1?'s':''} ajouté${n>1?'s':''} à ton agenda.`)};
 if($('agConsDel'))$('agConsDel').onclick=async()=>{const S=SY();for(const id of Object.values(S.cons||{}))await calDel(id);S.cons={};SS(SYKEY,S);renderAgenda();agMsg('Conseils retirés de ton agenda.')};
 calShow(k)}
function renderAgenda(){const box=$('ag');if(!box)return;if(!agDay)agDay=todayStr();if(!agMon){const d=pd(agDay);agMon=[d.getFullYear(),d.getMonth()]}
 const date=pd(agDay),isT=agDay===todayStr(),nm=P?first(P.fn):'';
 const lab=cap(date.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
 const R0=agAdvice(date),med=agGet(agDay).med;
 box.innerHTML=`<h1 style="font-size:clamp(28px,5vw,40px)">${nm?esc(nm)+', '+RIT.t:RIT.T}</h1>
 <p class="muted">Un petit moment rien qu’à toi, chaque jour. Retourne tes cartes, respire, pose ta journée, et note ce qui compte.</p>
 ${agMonth()}
 <div class="agday"><div class="agdh"><button type="button" class="agn" id="agDm" aria-label="Jour précédent">‹</button><h2>${esc(lab)}</h2><button type="button" class="agn" id="agDp" aria-label="Jour suivant">›</button></div>
  ${isT?'':`<button type="button" class="btn sec" id="agTd" style="margin-bottom:10px">Revenir à aujourd’hui</button>`}
  <section class="agsec"><h2>${isT?'Ce que tes miroirs te soufflent aujourd’hui':'Ce que tes miroirs te soufflaient ce jour-là'}</h2>${agConseil(date,isT)}</section>
  <section class="agsec"><h2>Ton moment de calme${med?' <span class="agok">✓ fait</span>':''}</h2>${agMedHtml(R0,isT)}</section>
  <section class="agsec"><h2>Ta journée, en douceur</h2>${agPlan(agDay)}</section>
  <section class="agsec"><h2>Ton carnet</h2>${agJournal(agDay)}</section>
  ${CAL()?'':`<section class="agsec"><h2>Tes conseils dans ton agenda</h2><p>Ajoute tes conseils des 30 prochains jours à Google Agenda ou Apple Agenda : une ligne en haut de chaque journée (couleur, chiffre, élan), sans notification.</p>
   <div class="acts"><button type="button" class="btn sec" id="agIcs30">Télécharger mes 30 prochains conseils (.ics)</button></div>
   <details class="why"><summary>Comment faire ?</summary><div><p><b>iPhone, Apple Agenda :</b> ouvre le fichier téléchargé, puis « Tout ajouter ».</p><p><b>Google Agenda :</b> sur un ordinateur, ouvre Google Agenda, roue crantée → Paramètres → Importer et exporter → choisis le fichier. Sur un téléphone Android, ouvre le fichier avec l’app Agenda.</p><p>C’est une copie : si tu modifies ton planning ici, refais l’export. Pour une seule tâche, le bouton « + Google » l’ajoute directement.</p></div></details></section>`}
 </div>`;
 bindAgenda()}
function bindAgenda(){const k=agDay;
 const pick=nk=>{agDay=nk;const d=pd(nk);agMon=[d.getFullYear(),d.getMonth()];renderAgenda();const t=document.querySelector('.agday');if(t)t.scrollIntoView({behavior:RM,block:'start'})};
 document.querySelectorAll('.agd').forEach(b=>b.onclick=()=>{if(window.FX)FX.pas(b);pick(b.dataset.k)});
 $('agPrev').onclick=()=>{agMon=agMon[1]?[agMon[0],agMon[1]-1]:[agMon[0]-1,11];renderAgenda()};
 $('agNext').onclick=()=>{agMon=agMon[1]<11?[agMon[0],agMon[1]+1]:[agMon[0]+1,0];renderAgenda()};
 const sh=n=>{const d=pd(k);d.setDate(d.getDate()+n);pick(ymd(d))};$('agDm').onclick=()=>sh(-1);$('agDp').onclick=()=>sh(1);if($('agTd'))$('agTd').onclick=()=>pick(todayStr());
 $('agAdd').onsubmit=e=>{e.preventDefault();const t=$('agT').value.trim();if(!t){$('agT').focus();return}const v=agGet(k),it={id:Date.now().toString(36),h:$('agH').value||'',t,ok:false};v.plan.push(it);agPut(k,v);if(window.FX)FX.pas($('agAdd'));renderAgenda();$('agT').focus();
  if(CAL()&&SY().on)calAdd(k,it).then(id=>{if(!id)return;const w=agGet(k),x=w.plan.find(y=>y.id===it.id);if(x){x.ev=id;agPut(k,w);if(agDay===k){const f=document.activeElement===$('agT');renderAgenda();if(f)$('agT').focus()}}})};
 document.querySelectorAll('.agpl li[data-id]').forEach(li=>{const id=li.dataset.id;
  li.querySelector('input').onchange=e=>{const v=agGet(k),it=v.plan.find(x=>x.id===id);if(!it)return;it.ok=e.target.checked;agPut(k,v);li.querySelector('.agt').classList.toggle('ok',it.ok);if(it.ok&&window.FX)FX.bravo&&FX.bravo(li)};
  li.querySelector('.agx').onclick=()=>{const v=agGet(k),it=v.plan.find(x=>x.id===id);v.plan=v.plan.filter(x=>x.id!==id);agPut(k,v);if(it&&it.ev)calDel(it.ev);renderAgenda()}});
 {const fl=[...document.querySelectorAll('.agf')],cpt=$('agCpt');const maj=()=>{const n=fl.filter(x=>x.classList.contains('on')).length;if(cpt)cpt.textContent=n<fl.length?`${n} / ${fl.length} cartes retournées · touche-les une à une`:'Toutes tes cartes du jour sont retournées ✓';if($('agAll'))$('agAll').hidden=n===fl.length};
  const flip=(c,quiet)=>{if(c.classList.contains('on'))return;c.classList.add('on','tourne');c.setAttribute('aria-label',c.querySelector('.agb b').textContent);const a=agVu(k);a.push(+c.dataset.i);agVuSet(k,[...new Set(a)]);
   if(!quiet){if(window.Decouvre&&Decouvre.pluie)try{Decouvre.pluie(c,10)}catch(e){}const n=fl.filter(x=>x.classList.contains('on')).length;if(window.FX){if(n===fl.length&&FX.bravo)FX.bravo(c);else FX.pas(c)}}maj()};
  fl.forEach(c=>c.onclick=()=>flip(c));if($('agAll'))$('agAll').onclick=()=>{fl.forEach(c=>flip(c,true));if(window.FX&&FX.bravo)FX.bravo()};maj()}
 if($('agMedGo'))$('agMedGo').onclick=()=>{const R=agAdvice(pd(k));if(R)agMedPlay(R,false)};if($('agMedMute'))$('agMedMute').onclick=()=>{const R=agAdvice(pd(k));if(R)agMedPlay(R,true)};
 if($('agLettre'))$('agLettre').onclick=()=>{cur='jour';SS(SELKEY,{...(LS(SELKEY)||{}),last:'jour'});go('parcours')};
 if($('agIcs'))$('agIcs').onclick=()=>{const v=agGet(k);const ev=v.plan.map(it=>({k,h:it.h,t:it.t}));const a=adviceEvent(k);if(a)ev.unshift(a);icsDownload(`tes-miroirs-${k}.ics`,icsFile(ev))};
 if($('agIcs30'))$('agIcs30').onclick=()=>{const ev=[],d=pd(todayStr());for(let i=0;i<30;i++){const a=adviceEvent(ymd(d));if(a)ev.push(a);d.setDate(d.getDate()+1)}icsDownload('tes-miroirs-conseils-30-jours.ics',icsFile(ev))};
 bindSync(k);
 let tm=null;const save=()=>{clearTimeout(tm);tm=setTimeout(()=>{const v=agGet(k);v.matin=$('agMat').value;v.soir=$('agSoir').value;v.insp=$('agInsp').value;agPut(k,v);$('agSaved').textContent='Gardé au chaud sur cet appareil. Personne d’autre ne le lit.'},400)};
 ['agMat','agSoir','agInsp'].forEach(id=>$(id).oninput=save);
 document.querySelectorAll('.agemol button').forEach(b=>b.onclick=()=>{const v=agGet(k),e=b.dataset.e,i=v.emo.indexOf(e);if(i<0)v.emo.push(e);else v.emo.splice(i,1);agPut(k,v);b.setAttribute('aria-pressed',String(i<0));if(window.FX)FX.pas(b)});
 document.querySelectorAll('.agres button').forEach(b=>b.onclick=()=>{const v=agGet(k),x=Number(b.dataset.v);v.res=v.res===x?null:x;agPut(k,v);document.querySelectorAll('.agres button').forEach(o=>o.setAttribute('aria-pressed',String(v.res!=null&&Number(o.dataset.v)===v.res)));if(window.FX)FX.pas(b)})}
VIEWS.agenda='vAg';
let agTracked=false;
function openAgenda(){if(!agTracked){agTracked=true;SUIVI('ouvert',{q:RIT.n,outil:RIT.n})}go('agenda')}
if($('agChip'))$('agChip').onclick=openAgenda;

/* ---------- liste des outils, sur l'écran d'entrée et en bas de l'accueil : ce qu'on peut attendre de chacun (repris des pages des outils) ---------- */
const GET={big5:'Tes cinq curseurs de personnalité et leurs dix facettes, puis ce qu’ils disent avec tes autres tests.',
 att:'Ta carte des liens, tes liens un par un, ce dont tu as besoin, tes forces, et d’où ça vient peut-être.',
 p16:'Ton profil parmi seize, tes forces et tes pièges.',
 disc:'Tes quatre scores de 0 à 100 : comment tu communiques, comment tu décides, et ce qui se passe quand la pression monte.',
 enn:'Tes neuf scores de 0 à 100, ce qui te pousse au fond, ta petite voix, et tes deux chemins (quand tu vas bien, quand la pression dure).',
 lang:'Ce qui te touche et ce que tu donnes, selon le lien ; et, si tu veux, avec une personne précise : de toi vers elle, d’elle vers toi.',
 astro:'Tes trois repères (Soleil, Lune, ascendant), les planètes dans tes signes, tes éléments, et le ciel du jour avec ses transits.',
 wx:'Tes quatre piliers chinois, ton équilibre des cinq éléments, tes cycles de dix ans et ton année ; et chaque jour une couleur, un chiffre, un organe, une émotion et un geste bien-être.',
 zod:'Ton animal, ton élément, tes affinités, ton année et ton jour.',
 num:'Tes nombres clés, tes nombres manquants, ton jour personnel, et là où les écoles ne sont pas d’accord.',
 hd:'Ton type, ta stratégie, ta façon de décider, tes neuf centres, tes canaux et tes portes.',
 ved:'Ta Lune et ton nakshatra, tes saisons de vie et leurs sous-périodes, et le nakshatra du jour.',
 tarot:'Tes arcanes de personnalité et d’âme, ta famille d’arcanes, ta carte de l’année, tes forces et tes pièges.',
 maya:'Ton signe et ton nombre dans le Tzolk’in, ta place dans la vague de treize jours, et l’énergie du jour.',
 ki:'Tes trois étoiles (principale, du mois, énergétique), tes neuf prochaines années, et l’étoile du jour.',
 bio:'Tes trois vagues ce jour-là (corps, cœur, esprit), ta courbe du mois, tes jours charnières, et un carnet du soir pour vérifier par toi-même.',
 q:'Dans la question « Ma famille » : ton lien avec ta mère, lu à la fois par l’astrologie (ta Lune), le BaZi, le zodiaque chinois et la numérologie, avec ses données à elle si tu les as.'};
function toolsHtml(){const need=t=>t.kind==='test'?`test · ${t.min} min environ`:NEEDP.includes(t.id)?'calculé · date, heure et lieu de naissance':t.id==='num'?'calculé · date et nom de naissance':t.id==='q'?'questionnaire court':'calculé · date de naissance';
 const row=t=>`<div class="ti"><b>${esc(t.n)}</b> <span class="small muted">· ${esc(t.sys)}</span><span class="tag ${EV[t.ev][1]}">${EV[t.ev][0]}</span><p>${esc(GET[t.id]||t.blurb)}</p><small>${need(t)}</small></div>`;
 const g=(h,a)=>`<h3>${h}</h3><div class="tl">${a.map(row).join('')}</div>`;
 return `<details class="tools"><summary>Les ${TOOLS.filter(t=>t.kind!=='cross').length} outils, et ce que tu peux en attendre</summary>
 ${g('6 tests de personnalité',TOOLS.filter(t=>t.kind==='test'))}${g('10 miroirs symboliques',TOOLS.filter(t=>t.kind==='sym'))}${g('Et pour « Ma famille »',TOOLS.filter(t=>t.kind==='cross'))}
 <div class="tl"><div class="ti"><b>${RIT.n}</b> <span class="small muted">· chaque jour</span><p>Tes cartes du jour (couleur, chiffre, étoile, intention…), une méditation guidée par tes miroirs, ta journée reliée à ton agenda, et ton carnet du matin et du soir.</p><small>calculé · date de naissance</small></div></div>
 <p class="small muted">Les tests de personnalité viennent de la psychologie ; les miroirs symboliques viennent de traditions, sans preuve scientifique : ce sont des invitations à réfléchir.</p></details>`}
/* grilles toujours pleines : si la dernière ligne n'est pas complète, la dernière carte s'élargit (pas de case vide) */
function pairGrids(){document.querySelectorAll('.ints,.cards,.day,.agtl').forEach(g=>{if(g.offsetParent===null)return;
 const kids=[...g.children].filter(e=>getComputedStyle(e).display!=='none'&&getComputedStyle(e).position!=='absolute');kids.forEach(e=>{if(e.dataset.pair){e.style.gridColumn='';delete e.dataset.pair}});
 const cols=getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length;if(cols<2)return;
 let n=0,last=null;kids.forEach(e=>{const gc=getComputedStyle(e);if(gc.gridColumnStart==='1'&&gc.gridColumnEnd==='-1'){n=0;return}n++;last=e});
 const r=n%cols;if(r&&last){last.style.gridColumn=`span ${cols-r+1}`;last.dataset.pair='1'}})}
let pairT=0;const pairLater=()=>{cancelAnimationFrame(pairT);pairT=requestAnimationFrame(pairGrids)};
new MutationObserver(pairLater).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});addEventListener('resize',pairLater);
function agHome(){const c=$('agCard');if(c)c.hidden=true}
document.querySelectorAll('[data-tools]').forEach(x=>x.innerHTML=toolsHtml());
/* barre du bas : « Mon jour » (l'agenda) à part des questions */
function tabs(v){const t=$('tabs');if(!t)return;const on=!!(P&&P.bd)&&['accueil','agenda','parcours','rapport'].includes(v);t.hidden=!on;document.body.classList.toggle('hasTabs',on);
 $('tabJour').setAttribute('aria-current',v==='agenda'?'page':'false');$('tabQ').setAttribute('aria-current',v!=='agenda'?'page':'false')}
if($('tabJour')){const sp=$('tabJour').querySelector('.tlb');if(sp)sp.textContent=RIT.n}
if($('tabJour'))$('tabJour').onclick=()=>{if(window.FX)FX.pas($('tabJour'));openAgenda()};
if($('tabQ'))$('tabQ').onclick=()=>{if(window.FX)FX.pas($('tabQ'));go('accueil')};
meChip();if(!P){const g=guessProfile();if(g)$('pfrom').textContent=''}
cur=(LS(SELKEY)||{}).last||null;SEL=LS(SELKEY)||{};
show();

/* ---------- export : tout ce que les outils ont enregistré, en un seul texte à coller ---------- */
if($('exportBtn'))$('exportBtn').onclick=async()=>{const out={exporte_le:new Date().toISOString(),profil:LS(PKEY)};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k===PKEY)continue;out[k]=LS(k)}
 const txt=JSON.stringify(out,null,1),box=$('exportBox');box.value=txt;box.hidden=false;box.focus();box.select();
 let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(e2){}}
 $('exportMsg').textContent=ok?'Copié. Colle-le dans la conversation avec Claude.':'Le texte est sélectionné ci-dessous : copie-le (Ctrl+C) et colle-le dans la conversation.'};
}

