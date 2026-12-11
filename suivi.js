/* Suivi des visites de « Tes miroirs » (version hébergée hors Claude).
   Avec l'accord de la personne seulement, envoie au tableau Google Sheets de Jing :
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
let S=LS();/* {id, ok, nom, email, emailOk, q:{<question>:{choisis,ouverts,faits}}} */
let last={},timer={};

function send(q){if(!URL_SUIVI||!S||!S.ok)return;const r=S.q[q];if(!r)return;
 const body={id:S.id,prenom:S.nom||'',email:S.emailOk?S.email:'',question:q,choisis:r.choisis.join(', '),ouverts:r.ouverts.join(', '),faits:r.faits.join(', ')};
 const key=JSON.stringify(body);if(last[q]===key)return;
 clearTimeout(timer[q]);timer[q]=setTimeout(()=>{last[q]=key;
  fetch(URL_SUIVI,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:key,keepalive:true}).catch(()=>{last[q]=''})},1200)}
function sendAll(){if(S&&S.q)Object.keys(S.q).forEach(send)}

window.MIROIRS_SUIVI=(t,d)=>{if(t==='rapport')avisBox(d.q);if(!S||!S.ok)return;const r=S.q[d.q]||(S.q[d.q]={choisis:[],ouverts:[],faits:[]});
 if(t==='parcours'){r.choisis=d.choisis;r.faits=d.faits}
 if(t==='ouvert'&&!r.ouverts.includes(d.outil))r.ouverts.push(d.outil);
  if(t==='rapport'){if(!r.ouverts.includes('Rapport croisé'))r.ouverts.push('Rapport croisé')}
 SS(S);send(d.q)};

/* ---- le bandeau d'accord, sur l'accueil ---- */
const box=document.createElement('div');box.className='consent';box.id='consent';
box.innerHTML=`<h2>Avant de commencer</h2>
<p>Cette app a été créée par Jing. Elle aimerait savoir qui l’utilise. <b>Si tu es d’accord</b>, elle verra : le prénom que tu écris ici, les questions que tu choisis, les outils que tu coches, ouvres et termines, et les dates.</p>
<p><b>Elle ne verra jamais</b> tes réponses aux tests, tes résultats, ni ta date, ton heure ou ton lieu de naissance : tout ça reste sur ton appareil.</p>
<label class="f">Ton prénom (ou un surnom)<input id="cNom" autocomplete="given-name" maxlength="60"></label>
<label class="f" style="margin-top:12px">Ton email <small>facultatif</small><input id="cMail" type="email" autocomplete="email" maxlength="120"></label>
<label class="ck" id="cMailL" hidden><input type="checkbox" id="cMailOk"> J’accepte que Jing garde mon email pour me donner des nouvelles de l’app et de ses projets. Je peux lui demander de l’effacer quand je veux.</label>
<p class="err" id="cErr"></p>
<div class="acts"><button type="button" class="btn" id="cYes">D’accord</button><button type="button" class="btn sec" id="cNo">Non merci, rien n’est envoyé</button></div>`;
const st=document.createElement('style');st.textContent=`.consent{margin-top:22px!important;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:20px;padding:clamp(18px,3vw,28px);margin:0 0 22px;max-width:720px}
.consent h2{margin:0 0 8px;color:var(--ink)}.consent p{font-size:15.5px;color:var(--ink);opacity:1}.consent .acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.consent .ck{align-items:flex-start;margin-top:10px}.consent .ck input{margin-top:3px;flex:none}.consent .err{color:var(--acc);min-height:0;margin:8px 0 0}`;
document.head.appendChild(st);

function openBox(){const sub=$('hSub');if(!sub)return;sub.after(box);
 $('cNom').value=S&&S.nom||'';$('cMail').value=S&&S.email||'';$('cMailOk').checked=!!(S&&S.emailOk);$('cMailL').hidden=!$('cMail').value;$('cErr').textContent='';box.hidden=false}
function closeBox(){box.hidden=true;foot()}
box.addEventListener('input',e=>{if(e.target.id==='cMail')$('cMailL').hidden=!e.target.value.trim()});
box.addEventListener('click',e=>{
 if(e.target.id==='cYes'){const nom=$('cNom').value.trim(),mail=$('cMail').value.trim(),mok=$('cMailOk').checked;
  if(!nom){$('cErr').textContent='Écris un prénom ou un surnom, pour que Jing sache que c’est toi.';$('cNom').focus();return}
  if(mail&&!okMail(mail)){$('cErr').textContent='Cet email ne semble pas complet.';$('cMail').focus();return}
  if(mail&&!mok){$('cErr').textContent='Coche la case pour que Jing garde ton email, ou laisse le champ vide.';return}
  S={id:(S&&S.id)||rid(),ok:true,nom,email:mail,emailOk:!!mail&&mok,q:(S&&S.q)||{}};SS(S);last={};
  /* une première ligne pour dire « est passé(e) », même sans question choisie */
  if(!Object.keys(S.q).length)S.q['(accueil)']={choisis:[],ouverts:[],faits:[]};
  sendAll();closeBox()}
 if(e.target.id==='cNo'){S={id:(S&&S.id)||rid(),ok:false,q:{}};SS(S);closeBox()}});

/* ---- l'avis pour Jing : au bas de chaque rapport croisé, et depuis l'accueil ---- */
const NOTES=['1','2','3','4','5'];
function avisHtml(){return `<h2>Ton avis pour Jing</h2>
<p class="small muted">Jing améliore l’app grâce à vos retours. Tout est facultatif, et ton avis ne contient aucun de tes résultats.</p>
<fieldset class="notes"><legend>Ton expérience, de 1 (bof) à 5 (génial)</legend>${NOTES.map(n=>`<label><input type="radio" name="aNote" value="${n}"><span>${n}</span></label>`).join('')}</fieldset>
<label class="f">Ce qui t’a plu<textarea id="aPlu" maxlength="1500"></textarea></label>
<label class="f">Ce qui t’a gêné ou semblé confus<textarea id="aGene" maxlength="1500"></textarea></label>
<label class="f">Ce que tu voudrais de plus<textarea id="aPlus" maxlength="1500"></textarea></label>
<label class="f">Ton prénom <small>facultatif</small><input id="aNom" maxlength="60"></label>
<div class="acts"><button type="button" class="btn" id="aSend">Envoyer mon avis à Jing</button><span class="small muted" id="aSt" role="status"></span></div>`}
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
  const body={type:'avis',id:S&&S.ok?S.id:'',prenom:v('aNom'),question:q||'',note:n,plu:v('aPlu'),gene:v('aGene'),plus:v('aPlus')};
  a.querySelector('#aSend').disabled=true;st.textContent='Envoi…';
  fetch(URL_SUIVI,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),keepalive:true})
   .then(()=>{a.innerHTML='<h2>Merci !</h2><p>Ton avis est bien parti chez Jing.</p>'})
   .catch(()=>{st.textContent='L’envoi n’a pas marché. Vérifie ta connexion et réessaie.';a.querySelector('#aSend').disabled=false})}}

/* rappel en bas de l'accueil, avec un lien pour changer d'avis */
function foot(){let f=$('cFoot');if(!f){f=document.createElement('p');f.id='cFoot';f.className='small muted';const h=$('homeFoot');if(!h)return;h.after(f)}
 f.innerHTML='';const t=document.createElement('span');
 t.textContent=S&&S.ok?`Jing voit que ${S.nom} utilise l’app, avec ses questions et ses outils (jamais tes résultats). `:'Rien n’est envoyé à Jing. ';
 const b=document.createElement('button');b.className='linkb';b.type='button';b.textContent='Changer d’avis';b.onclick=openBox;f.append(t,b);
 if(URL_SUIVI){const g=document.createElement('button');g.className='linkb';g.type='button';g.style.marginLeft='18px';g.textContent='Donner mon avis à Jing';
  g.onclick=()=>{let w=$('avisHome');if(!w){w=document.createElement('div');w.id='avisHome';f.after(w)}avisBox('(accueil)',w);w.scrollIntoView({behavior:'smooth'})};f.append(g)}}

function start(){if(!S)openBox();else{closeBox();if(S.ok)sendAll()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
}
