/* Pilote la WebView de l'app installée par le protocole de débogage (version debug) : étape 1, question, résultats, envoi au tableau. */
(async()=>{
 const out=(...a)=>console.log(...a);
 const list=await (await fetch('http://localhost:9222/json')).json();
 const pg=list.find(t=>t.type==='page'&&/localhost/.test(t.url))||list.find(t=>t.type==='page');
 out('page',pg&&pg.url);
 const ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let n=0;const wait={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&wait[d.id]){wait[d.id](d);delete wait[d.id]}};
 const ev=expr=>new Promise(r=>{const id=++n;wait[id]=d=>r(d.result&&d.result.result?d.result.result.value:JSON.stringify(d.result&&d.result.exceptionDetails||d));ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:`(async()=>{${expr}})()`,awaitPromise:true,returnByValue:true}}))});
 const sl=ms=>new Promise(r=>setTimeout(r,ms));
 const {execSync}=require('child_process');const cap=f=>execSync(`adb exec-out screencap -p > preuves/${f}`);
 out('navigateur',await ev(`return navigator.userAgent`));
 out('vibration (Haptics)',await ev(`return String(Capacitor.isPluginAvailable('Haptics'))+' / retour (App) '+Capacitor.isPluginAvailable('App')`));
 out('entrée visible',await ev(`return !document.getElementById('vEntree').hidden && getComputedStyle(document.getElementById('vEntree')).display!=='none'`));
 out('texte encadré',await ev(`return document.getElementById('einfo').innerText`));
 out('fond du formulaire',await ev(`document.getElementById('efn').scrollIntoView({block:'center'});return getComputedStyle(document.getElementById('ef')).backgroundColor+' / champ '+getComputedStyle(document.getElementById('efn')).backgroundColor`));await sl(800);cap('1b-formulaire.png');
 out('remplissage',await ev(`const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  s('efn','TEST appli Android');s('eln','à effacer');s('ebd','1990-05-12');document.querySelector('#esx input[value="f"]').click();s('email','test-android@exemple.fr');
  document.getElementById('esave').click();await new Promise(r=>setTimeout(r,1500));
  return 'accueil '+(getComputedStyle(document.getElementById('vHome')).display!=='none')+' cartes '+document.querySelectorAll('.int').length+' erreur «'+document.getElementById('eerr').textContent+'»'`));
 out('question',await ev(`document.querySelector('.int[data-k="qui"]').click();await new Promise(r=>setTimeout(r,6000));
  return 'réponses '+document.querySelectorAll('#pathList .rc').length+' : '+[...document.querySelectorAll('#pathList .rc h3')].map(h=>h.textContent).join(' | ')+' / jauge '+(document.getElementById('pGauge')||{}).textContent`));
 out('cycles',await ev(`document.querySelector('[data-open="wx"]').click();await new Promise(r=>setTimeout(r,5000));
  const f=[...document.querySelectorAll('iframe')].find(i=>/conseil/.test(i.src));const c=f&&f.contentDocument.getElementById('cyc');return (f&&f.contentDocument.getElementById('privFoot')?'[pied rassurant dans l outil OK] ':'[PAS de pied dans l outil] ')+(c?c.innerText.slice(0,160):'cadre introuvable')`));
 await sl(3000);cap('2-outil.png');
 execSync('adb shell input keyevent 4');await sl(2000);
 out('après retour 1',await ev(`return 'outil fermé '+document.getElementById('ov').hidden+' / page #'+location.hash.slice(1)`));cap('3-apres-retour.png');
 execSync('adb shell input keyevent 4');await sl(2000);
 out('après retour 2',await ev(`return 'page #'+location.hash.slice(1)`));
 out('abondance',await ev(`document.querySelector('.int[data-k="abond"]').click();await new Promise(r=>setTimeout(r,5000));return [...document.querySelectorAll('#pathList .rc h3')].map(h=>h.textContent).join(' | ')`));
 out('réponse centrée (abondance, BaZi)',await ev(`document.querySelector('#pathList [data-open="wx"]').click();await new Promise(r=>setTimeout(r,2500));const f=document.getElementById('ovFocus');const t=f.hidden?'PAS DE RÉPONSE CENTRÉE':f.innerText.slice(0,260);document.getElementById('ovBack').click();return t`));
 out('pied rassurant',await ev(`return (document.getElementById('priv')||{}).innerText`));
 out('fx',await ev(`try{FX.pas(document.body);FX.bravo();return 'ok, son '+FX.actif()+', étoiles '+document.querySelectorAll('.fx-pluie i').length}catch(e){return 'ERREUR '+e.message}`));
 out('envois au tableau',await ev(`return JSON.stringify(performance.getEntriesByType('resource').filter(e=>/script\\.google/.test(e.name)).map(e=>e.initiatorType+' '+Math.round(e.duration)+'ms'))`));
 out('suivi local',await ev(`return localStorage.getItem('suivi-v1')`));
 execSync('adb shell input keyevent 4');await sl(2000);
 out('après retour 3 (doit quitter)',execSync('adb shell dumpsys activity activities | grep -m1 topResumedActivity || true').toString().trim());
 try{ws.close()}catch(e){}
})().catch(e=>{console.log('ERREUR',e.message);process.exit(0)});
