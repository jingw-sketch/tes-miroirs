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
 out('entrée visible',await ev(`return !document.getElementById('vEntree').hidden && getComputedStyle(document.getElementById('vEntree')).display!=='none'`));
 out('texte encadré',await ev(`return document.getElementById('einfo').innerText`));
 out('remplissage',await ev(`const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  s('efn','TEST appli Android');s('eln','à effacer');s('ebd','1990-05-12');document.querySelector('#esx input[value="f"]').click();s('email','test-android@exemple.fr');
  document.getElementById('esave').click();await new Promise(r=>setTimeout(r,1500));
  return 'accueil '+(getComputedStyle(document.getElementById('vHome')).display!=='none')+' cartes '+document.querySelectorAll('.int').length+' erreur «'+document.getElementById('eerr').textContent+'»'`));
 out('question',await ev(`document.querySelector('.int[data-k="qui"]').click();await new Promise(r=>setTimeout(r,6000));
  return 'réponses '+document.querySelectorAll('#pathList .rc').length+' : '+[...document.querySelectorAll('#pathList .rc h3')].map(h=>h.textContent).join(' | ')+' / jauge '+(document.getElementById('pGauge')||{}).textContent`));
 out('cycles',await ev(`document.querySelector('[data-open="wx"]').click();await new Promise(r=>setTimeout(r,5000));
  const f=[...document.querySelectorAll('iframe')].find(i=>/conseil/.test(i.src));const c=f&&f.contentDocument.getElementById('cyc');return c?c.innerText.slice(0,200):'cadre introuvable'`));
 await sl(3000);
 out('envois au tableau',await ev(`return JSON.stringify(performance.getEntriesByType('resource').filter(e=>/script\\.google/.test(e.name)).map(e=>e.initiatorType+' '+Math.round(e.duration)+'ms'))`));
 out('suivi local',await ev(`return localStorage.getItem('suivi-v1')`));
 ws.close();
})().catch(e=>{console.log('ERREUR',e.message);process.exit(0)});
