/* Copie le site (dossier parent) dans www/ pour l'application, sans le dossier mobile ni .git.
   Le suivi Google Sheets reste coupé dans cette version d'essai. */
const fs=require('fs'),path=require('path');
const src=path.join(__dirname,'..'),dst=path.join(__dirname,'www');
fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst);
const skip=new Set(['mobile','.git','.github','README.md','.nojekyll']);
for(const f of fs.readdirSync(src)){if(skip.has(f))continue;fs.cpSync(path.join(src,f),path.join(dst,f),{recursive:true})}
fs.writeFileSync(path.join(dst,'config.js'),"window.MIROIRS_SUIVI_URL='';/* application d'essai : rien n'est envoyé au tableau */\n");
console.log('www prêt');
