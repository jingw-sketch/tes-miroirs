/* Pilote la WebView de l'app installée (via le débogage de la version debug) : étape 1, question, résultats. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.connectOverCDP('http://localhost:9222');const ctx=b.contexts()[0];const p=ctx.pages()[0];
 const out=(...a)=>console.log(...a);out('page',p.url());
 out('entrée visible',await p.isVisible('#vEntree'));
 await p.fill('#efn','Test');await p.fill('#eln','Essai');await p.fill('#ebd','1990-05-12');await p.locator('#esx label').first().click();await p.fill('#email','test@exemple.fr');
 await p.click('#esave');await p.waitForTimeout(1500);out('accueil visible',await p.isVisible('#vHome'),'cartes',await p.locator('.int').count());
 await p.click('.int[data-k="qui"]');await p.waitForTimeout(5000);
 out('réponses',await p.locator('#pathList .rc').count(),(await p.locator('#pathList .rc h3').allTextContents()).join(' | '));
 out('jauge',await p.textContent('#pGauge'));
 await p.locator('[data-open="wx"]').first().click();await p.waitForTimeout(4000);
 const fr=p.frames().find(f=>f.url().includes('conseil'));out('cycles',fr?(await fr.locator('#cyc').textContent()).slice(0,160):'cadre introuvable');
 await p.screenshot({path:'preuves/2-parcours.png'});await b.close()})().catch(e=>{console.log('ERREUR',e.message);process.exit(0)});
