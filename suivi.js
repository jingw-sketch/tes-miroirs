/* Suivi des visites de « Tes miroirs » (version hébergée hors Claude).
   Avec l'accord de la personne seulement, envoie au tableau Google Sheets de l'équipe :
   un identifiant au hasard, le prénom choisi, l'email facultatif (avec accord séparé), la question,
   les outils choisis / ouverts / terminés, et les dates. JAMAIS les réponses, résultats ni données de naissance. */
{
const URL_SUIVI=window.MIROIRS_SUIVI_URL||'';
const K='suivi-v1';
const $=id=>document.getElementById(id);
const LS=()=>{try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}};
const SS=v=>{try{localStorage.setItem(K,JSON.stringify(v))}catch(e){}};
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
const okMail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
let S=LS();/* {id, ok, nom, email, nouvelles, q:{<question>:{choisis,ouverts,faits}}} */
let last={},timer={};

function send(q){if(!URL_SUIVI||!S||!S.ok)return;const r=S.q[q];if(!r)return;
 const body={id:S.id,prenom:S.nom||'',email:S.email||'',nouvelles:S.nouvelles?'oui':'non',question:q,choisis:r.choisis.join(', '),ouverts:r.ouverts.join(', '),faits:r.faits.join(', ')};
 const key=JSON.stringify(body);if(last[q]===key)return;
 clearTimeout(timer[q]);timer[q]=setTimeout(()=>{last[q]=key;
  fetch(URL_SUIVI,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:key,keepalive:true}).catch(()=>{last[q]=''})},1200)}
function sendAll(){if(S&&S.q)Object.keys(S.q).forEach(send)}

window.MIROIRS_SUIVI=(t,d)=>{if(t==='rapport')avisBox(d.q);if(!S||!S.ok)return;const r=S.q[d.q]||(S.q[d.q]={choisis:[],ouverts:[],faits:[]});
 if(t==='parcours'){r.choisis=d.choisis;r.faits=d.faits}
 if(t==='ouvert'&&!r.ouverts.includes(d.outil))r.ouverts.push(d.outil);
  if(t==='rapport'){if(!r.ouverts.includes('Rapport croisé'))r.ouverts.push('Rapport croisé')}
 SS(S);send(d.q)};

/* ---- le compte : prénom, email et accord nouvelles, saisis sur l'écran d'entrée de l'app (hub.js) ---- */
window.MIROIRS_COMPTE={get:()=>S&&S.ok?{nom:S.nom,email:S.email,nouvelles:!!S.nouvelles}:null,
 set:(nom,mail,mok)=>{S={id:(S&&S.id)||rid(),ok:true,nom,email:mail,nouvelles:!!mok,q:(S&&S.q)||{}};SS(S);last={};
  /* une première ligne pour dire « est passé(e) », même sans question choisie */
  if(!Object.keys(S.q).length)S.q['(accueil)']={choisis:[],ouverts:[],faits:[]};
  sendAll();foot()}};

/* ---- l'avis pour l'équipe : au bas de chaque rapport croisé, et depuis l'accueil ---- */
const NOTES=['1','2','3','4','5'];
function avisHtml(){return `<h2>Ton avis pour l’équipe</h2>
<p class="small muted">L’équipe améliore l’app grâce à vos retours. Tout est facultatif, et ton avis ne contient aucun de tes résultats.</p>
<fieldset class="notes"><legend>Ton expérience, de 1 (bof) à 5 (génial)</legend>${NOTES.map(n=>`<label><input type="radio" name="aNote" value="${n}"><span>${n}</span></label>`).join('')}</fieldset>
<label class="f">Ce qui t’a plu<textarea id="aPlu" maxlength="1500"></textarea></label>
<label class="f">Ce qui t’a gêné ou semblé confus<textarea id="aGene" maxlength="1500"></textarea></label>
<label class="f">Ce que tu voudrais de plus<textarea id="aPlus" maxlength="1500"></textarea></label>
<label class="f">Ton prénom <small>facultatif</small><input id="aNom" maxlength="60"></label>
<label class="ck" style="align-items:flex-start;margin-top:10px"><input type="checkbox" id="aPub" style="margin-top:3px;flex:none"><span class="small">J’accepte que mon avis soit publié avec mon prénom, pour aider d’autres personnes à découvrir l’app (facultatif).</span></label>
<div class="acts"><button type="button" class="btn" id="aSend">Envoyer mon avis à l’équipe</button><span class="small muted" id="aSt" role="status"></span></div>`}
const st2=document.createElement('style');st2.textContent=`.avis{margin-top:30px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:clamp(18px,3vw,28px)}
.avis h2{margin:0 0 6px}.avis .f{margin-top:12px}.avis textarea{font:inherit;font-size:16px;min-height:76px;padding:8px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);width:100%;resize:vertical}
.avis .acts{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:16px}
.notes{border:0;padding:0;margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap}.notes legend{font-weight:600;font-size:15px;margin-bottom:6px;padding:0}
.notes label{position:relative}.notes input{position:absolute;opacity:0;width:1px;height:1px}
.notes span{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;border:1px solid var(--line);font-weight:700;cursor:pointer}
.notes input:checked+span{background:var(--acc);color:var(--accInk);border-color:var(--acc)}.notes input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}`;
document.head.appendChild(st2);
function avisBox(q,where){const host=where||$('rep');if(!host||!URL_SUIVI)return;let a=host.querySelector('.avis');if(a)return;
 a=document.createElement('section');a.className='avis';a.innerHTML=avisHtml();host.appendChild(a);
 a.querySelector('#aNom').value=S&&S.ok&&S.nom||'';
 a.querySelector('#aSend').onclick=()=>{const v=id=>a.querySelector('#'+id).value.trim(),n=(a.querySelector('input[name=aNote]:checked')||{}).value||'';
  const st=a.querySelector('#aSt');if(!n&&!v('aPlu')&&!v('aGene')&&!v('aPlus')){st.textContent='Écris au moins un mot ou choisis une note.';return}
  const body={type:'avis',id:S&&S.ok?S.id:'',prenom:v('aNom'),question:q||'',note:n,plu:v('aPlu'),gene:v('aGene'),plus:v('aPlus'),publi:a.querySelector('#aPub')&&a.querySelector('#aPub').checked?'oui':'non'};
  a.querySelector('#aSend').disabled=true;st.textContent='Envoi…';
  fetch(URL_SUIVI,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),keepalive:true})
   .then(()=>{a.innerHTML='<h2>Merci !</h2><p>Ton avis est bien parti chez l’équipe.</p>'})
   .catch(()=>{st.textContent='L’envoi n’a pas marché. Vérifie ta connexion et réessaie.';a.querySelector('#aSend').disabled=false})}}

/* rappel en bas de l'accueil, avec un lien pour changer d'avis */
function foot(){if(!S||!S.ok)return;let f=$('cFoot');if(!f){f=document.createElement('p');f.id='cFoot';f.className='small muted';const h=$('homeFoot');if(!h)return;h.after(f)}
 f.innerHTML='';const t=document.createElement('span');
 t.textContent=`L’équipe voit que ${S.nom}${S.email?` (${S.email})`:''} utilise l’app, avec ses questions et ses outils (jamais tes résultats). `;
 const b=document.createElement('button');b.className='linkb';b.type='button';b.textContent='Modifier mon prénom';b.onclick=()=>{if(window.MIROIRS_MODIF)window.MIROIRS_MODIF()};f.append(t,b);
 if(URL_SUIVI){const g=document.createElement('button');g.className='linkb';g.type='button';g.style.marginLeft='18px';g.textContent='Donner mon avis à l’équipe';
  g.onclick=()=>{let w=$('avisHome');if(!w){w=document.createElement('div');w.id='avisHome';f.after(w)}avisBox('(accueil)',w);w.scrollIntoView({behavior:'smooth'})};f.append(g)}}

function start(){if(S&&S.ok&&S.email){foot();sendAll()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
}
