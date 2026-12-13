/* Essai « deux personnes » : TEST A puis TEST B (données de l'app effacées entre les deux).
   Chacune : étape 1, « Mon abondance » + une autre question, ouvre des outils, termine le test Big Five. */
const {execSync}=require('child_process');const sl=ms=>new Promise(r=>setTimeout(r,ms));const out=(...a)=>console.log(...a);
async function connect(){for(let t=0;t<20;t++){try{const pid=execSync('adb shell pidof fr.tesmiroirs.app').toString().trim();execSync(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
 const list=await (await fetch('http://localhost:9222/json')).json();const pg=list.find(x=>x.type==='page'&&/localhost/.test(x.url));if(pg)return pg}catch(e){}await sl(1500)}throw new Error('WebView introuvable')}
async function personne(nom,mail,autre){
 execSync('adb shell pm clear fr.tesmiroirs.app');execSync('adb shell am start -W -n fr.tesmiroirs.app/.MainActivity');await sl(8000);
 const pg=await connect();const ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let n=0;const W={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&W[d.id]){W[d.id](d);delete W[d.id]}};
 const ev=e=>new Promise(r=>{const id=++n;W[id]=d=>r(d.result&&d.result.result?d.result.result.value:JSON.stringify(d.result&&d.result.exceptionDetails||d));ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:`(async()=>{${e}})()`,awaitPromise:true,returnByValue:true}}))});
 out(`--- ${nom} ---`);
 out('entrée',await ev(`const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  s('efn','${nom}');s('eln','Essai');s('ebd','${nom.endsWith('A')?'1985-03-21':'1992-10-08'}');document.querySelector('#esx input[value="${nom.endsWith('A')?'f':'m'}"]').click();s('email','${mail}');
  document.getElementById('esave').click();await new Promise(r=>setTimeout(r,1500));return 'accueil '+(getComputedStyle(document.getElementById('vHome')).display!=='none')+' erreur «'+document.getElementById('eerr').textContent+'»'`));
 for(const k of ['abond',autre]){
  out(k,await ev(`location.hash='accueil';await new Promise(r=>setTimeout(r,800));document.querySelector('.int[data-k="${k}"]').click();await new Promise(r=>setTimeout(r,5000));
   const ids=[...document.querySelectorAll('#pathList .rc [data-open]')].map(b=>b.dataset.open).slice(0,2);const vus=[];
   for(const id of ids){document.querySelector('#pathList .rc [data-open="'+id+'"]').click();await new Promise(r=>setTimeout(r,2500));vus.push(id+(document.getElementById('ovFocus').hidden?'':' (réponse centrée)'));document.getElementById('ovBack').click();await new Promise(r=>setTimeout(r,800))}
   return 'outils ouverts : '+vus.join(', ')`));
 }
 // terminer le test Big Five depuis la question « abondance »
 out('big five',await ev(`location.hash='accueil';await new Promise(r=>setTimeout(r,800));document.querySelector('.int[data-k="abond"]').click();await new Promise(r=>setTimeout(r,4000));
  const b=document.querySelector('#pathList [data-open="big5"]');if(!b)return 'pas de bouton big5';b.click();await new Promise(r=>setTimeout(r,3000));
  const d=document.getElementById('fr').contentDocument;d.getElementById('go').click();await new Promise(r=>setTimeout(r,800));
  for(let pg=0;pg<5;pg++){const names=[...new Set([...d.querySelectorAll('#items input[type=radio]')].map(x=>x.name))];
   names.forEach((nm,i)=>{const r=d.querySelectorAll('input[name="'+nm+'"]')[(i*3+pg)%5];r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))});
   await new Promise(r=>setTimeout(r,400));d.getElementById('next').click();await new Promise(r=>setTimeout(r,900))}
  const st=JSON.parse(localStorage.getItem('big-five-v1')||'{}');document.getElementById('ovBack').click();await new Promise(r=>setTimeout(r,2500));
  return 'résultat enregistré : '+!!st.res+(st.res?' (O '+st.res.O+', C '+st.res.C+')':'')`));
 await sl(4000);
 out('envois',await ev(`return JSON.stringify(performance.getEntriesByType('resource').filter(e=>/script\\.google/.test(e.name)).length)+' envois'`));
 out('suivi local',await ev(`return localStorage.getItem('suivi-v1')`));
 ws.close()}
(async()=>{await personne('TEST A','testa@exemple.fr','couple');await personne('TEST B','testb@exemple.fr','travail')})().catch(e=>{console.log('ERREUR',e.message)});
