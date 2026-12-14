/* Essai de l'agenda dans l'app installée (émulateur) : profil d'essai posé en local (rien n'est envoyé au tableau :
   les adresses script.google.com sont bloquées), conseil du jour avec le Ki, liaison à l'agenda du téléphone,
   tâche créée puis retrouvée dans l'agenda Android, conseils ajoutés puis retirés. */
(async()=>{
 const out=(...a)=>console.log(...a);
 const list=await (await fetch('http://localhost:9222/json')).json();
 const pg=list.find(t=>t.type==='page'&&/localhost/.test(t.url))||list.find(t=>t.type==='page');
 const ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let n=0;const wait={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&wait[d.id]){wait[d.id](d);delete wait[d.id]}};
 const cmd=(method,params)=>new Promise(r=>{const id=++n;wait[id]=r;ws.send(JSON.stringify({id,method,params}))});
 const ev=expr=>new Promise(r=>{const id=++n;wait[id]=d=>r(d.result&&d.result.result?d.result.result.value:JSON.stringify(d.result&&d.result.exceptionDetails||d));ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:`(async()=>{${expr}})()`,awaitPromise:true,returnByValue:true}}))});
 const sl=ms=>new Promise(r=>setTimeout(r,ms));
 const {execSync}=require('child_process');const cap=f=>execSync(`adb exec-out screencap -p > preuves/${f}`);
 await cmd('Network.enable',{});out('blocage tableau',JSON.stringify(await cmd('Network.setBlockedURLs',{urls:['*script.google.com*','*script.googleusercontent.com*']})));
 out('module agenda',await ev(`return String(Capacitor.isPluginAvailable('Calendar'))`));
 out('profil d essai',await ev(`localStorage.clear();localStorage.setItem('app-profil-v1',JSON.stringify({fn:'Essai',ln:'Agenda',bd:'1990-05-12',bt:'14:30',pl:'Paris',lat:'48.8566',lon:'2.3522',tz:'Europe/Paris',manual:true,noT:false,sx:'f'}));localStorage.setItem('suivi-v1',JSON.stringify({id:'essai-agenda',ok:true,nom:'Essai',email:'essai@exemple.fr',q:{}}));location.hash='profil';location.reload();return 'ok'`));
 await sl(6000);
 out('enregistrement',await ev(`document.getElementById('pf').requestSubmit();await new Promise(r=>setTimeout(r,1500));return location.hash+' barre du bas '+!document.getElementById('tabs').hidden`));
 out('calendriers',await ev(`const C=Capacitor.Plugins.Calendar;let l=(await C.listCalendars()).calendars;if(!l.length){await C.createCalendar({name:'Essai émulateur',color:'#0f4c4a'});l=(await C.listCalendars()).calendars}return JSON.stringify(l)`));
 out('rendez-vous déjà dans le téléphone',await ev(`const d=new Date();d.setHours(10,0,0,0);const r=await Capacitor.Plugins.Calendar.createEvent({title:'Rendez-vous existant',startDate:d.getTime(),endDate:d.getTime()+36e5});return JSON.stringify(r)`));
 out('onglet Mon jour',await ev(`document.getElementById('tabJour').click();await new Promise(r=>setTimeout(r,9000));const t=document.getElementById('ag').innerText;return 'Ki '+/Ton étoile du jour/.test(t)+' | '+t.slice(0,500).replace(/\\n+/g,' / ')`));
 out('onglet',await ev(`return document.getElementById('tabJour').innerText`));
 out('cartes',await ev(`const f=[...document.querySelectorAll('.agf')];f[0].click();await new Promise(r=>setTimeout(r,900));return f.length+' cartes, retournées '+document.querySelectorAll('.agf.on').length+' : '+document.getElementById('agCpt').textContent`));
 await sl(500);out('vue cartes',await ev(`document.querySelector('.agtl').scrollIntoView({block:'start'});return 'ok'`));await sl(600);cap('a0-cartes.png');
 out('voix (module)',await ev(`return 'TextToSpeech '+Capacitor.isPluginAvailable('TextToSpeech')+' / langues fr : '+JSON.stringify(((await Capacitor.Plugins.TextToSpeech.getSupportedLanguages()).languages||[]).filter(l=>/^fr/i.test(l)).slice(0,5))`));
 out('méditation',await ev(`window.__medVite=0.05;document.getElementById('agMedGo').click();await new Promise(r=>setTimeout(r,4000));const t=document.querySelector('.agmo-t').textContent+' | '+document.querySelector('.agmo-p').textContent;return t`));
 cap('a0b-meditation.png');
 out('musique douce',await ev(`return 'jouée '+!!(window.MUSIQUE&&MUSIQUE.m)+' / état '+(MUSIQUE.ac&&MUSIQUE.ac.state)`));
 out('méditation (fin)',await ev(`for(let i=0;i<120&&!/J’ai fini/.test(document.getElementById('agmoX').textContent);i++)await new Promise(r=>setTimeout(r,1000));const ok=/J’ai fini/.test(document.getElementById('agmoX').textContent);document.getElementById('agmoX').click();await new Promise(r=>setTimeout(r,800));return 'terminée '+ok+' / « fait » '+/✓ fait/.test(document.querySelector('.agday').innerText)`));
 cap('a1-agenda.png');
 out('émotions du soir',await ev(`const b=[...document.querySelectorAll('.agemol button')];b[0].click();b[6].click();await new Promise(r=>setTimeout(r,500));document.querySelector('.agemo').scrollIntoView({block:'start'});return b.length+' émotions : '+b.map(x=>x.textContent.trim()).join(' ')+' | choisies '+document.querySelectorAll('.agemol button[aria-pressed=true]').length`));
 await sl(600);cap('a1b-emotions.png');
 out('barre du bas',await ev(`const t=getComputedStyle(document.getElementById('tabs'));return t.position+' '+t.backgroundImage.slice(0,40)`));
 out('tâche + liaison',await ev(`document.getElementById('agH').value='08:00';document.getElementById('agT').value='Tâche essai émulateur';document.getElementById('agAdd').requestSubmit();await new Promise(r=>setTimeout(r,800));
  document.getElementById('agLink').scrollIntoView({block:'center'});document.getElementById('agLink').click();await new Promise(r=>setTimeout(r,3000));
  return 'relié : '+((document.querySelector('.agsync b')||{}).textContent||'NON')+' | téléphone : '+(document.getElementById('agPhone')||{}).innerText`));
 await sl(1000);out('vue',await ev(`document.querySelectorAll('.agsec')[1].scrollIntoView();return 'ok'`));await sl(800);cap('a2-relie.png');
 out('dans le fournisseur Android',execSync(`adb shell content query --uri content://com.android.calendar/events --projection _id:title:dtstart:dtend:allDay:calendar_id 2>&1 || true`).toString());
 out('conseils',await ev(`document.getElementById('agCons').click();await new Promise(r=>setTimeout(r,8000));return document.getElementById('agSyncMsg').textContent`));
 out('lecture conseils',await ev(`const r=await Capacitor.Plugins.Calendar.findEvents({title:'Tes miroirs'});return r.events.length+' : '+r.events.slice(0,3).map(e=>new Date(e.startDate).toISOString()+' '+e.isAllDay+' '+e.title).join(' | ')`));
 await sl(500);cap('a3-conseils.png');
 out('suppression tâche',await ev(`const li=[...document.querySelectorAll('.agpl li[data-id]')][0];li.querySelector('.agx').click();await new Promise(r=>setTimeout(r,1500));const r=await Capacitor.Plugins.Calendar.findEvents({title:'Tâche essai'});return 'restantes '+r.events.length`));
 out('retrait conseils',await ev(`document.getElementById('agConsDel').click();await new Promise(r=>setTimeout(r,6000));const r=await Capacitor.Plugins.Calendar.findEvents({title:'Tes miroirs'});return 'restants '+r.events.length`));
 out('nettoyage',await ev(`await Capacitor.Plugins.Calendar.deleteEvent({title:'Rendez-vous existant'});return 'ok'`));
 out('questions',await ev(`document.getElementById('tabQ').click();await new Promise(r=>setTimeout(r,1500));return document.querySelectorAll('#ints .int').length+' : '+[...document.querySelectorAll('#ints .int b')].map(x=>x.textContent).join(', ')`));
 await sl(500);cap('a4-questions.png');
 out('envois au tableau',await ev(`return JSON.stringify(performance.getEntriesByType('resource').filter(e=>/script\\.google/.test(e.name)).map(e=>e.name.slice(0,60)))`));
 try{ws.close()}catch(e){}
})().catch(e=>{console.log('ERREUR',e.message);process.exit(0)});
