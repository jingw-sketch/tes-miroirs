/* Copie le site (dossier parent) dans www/ pour l'application, sans le dossier mobile ni .git.
   Le suivi Google Sheets est actif (config.js du site) : prénom, email, questions et outils seulement. */
const fs=require('fs'),path=require('path');
const src=path.join(__dirname,'..'),dst=path.join(__dirname,'www');
fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst);
const skip=new Set(['mobile','.git','.github','README.md','.nojekyll']);
for(const f of fs.readdirSync(src)){if(skip.has(f))continue;fs.cpSync(path.join(src,f),path.join(dst,f),{recursive:true})}
console.log('www prêt');
