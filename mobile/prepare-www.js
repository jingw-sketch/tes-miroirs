/* Copie le site (dossier parent) dans www/ pour l'application, sans le dossier mobile ni .git.
   Le suivi Google Sheets est actif (config.js du site) : prénom, email, questions et outils seulement.
   Pour les téléphones dont la WebView est ancienne (sans light-dark()), chaque bloc <style> reçoit
   une copie en couleurs claires, utilisée seulement si light-dark() n'est pas compris. */
const fs=require('fs'),path=require('path');
const src=path.join(__dirname,'..'),dst=path.join(__dirname,'www');
fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst);
const skip=new Set(['mobile','.git','.github','README.md','.nojekyll']);
for(const f of fs.readdirSync(src)){if(skip.has(f))continue;fs.cpSync(path.join(src,f),path.join(dst,f),{recursive:true})}
function clair(css){let o='',i=0;for(;;){const j=css.indexOf('light-dark(',i);if(j<0){o+=css.slice(i);break}
 o+=css.slice(i,j);let k=j+11,d=0,c=-1;for(;k<css.length;k++){const ch=css[k];if(ch==='(')d++;else if(ch===')'){if(d===0)break;d--}else if(ch===','&&d===0&&c<0)c=k}
 o+=css.slice(j+11,c).trim();i=k+1}return o.replace(/color-scheme:\s*light dark/g,'color-scheme:light')}
let n=0;(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(fs.statSync(p).isDirectory()){walk(p);continue}
 if(!f.endsWith('.html'))continue;let s=fs.readFileSync(p,'utf8');
 /* astronomy-engine servi depuis l'app (marche sans réseau) au lieu du CDN */
 if(path.dirname(p)!==dst)s=s.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/astronomy-engine@[\d.]+\/astronomy\.browser\.min\.js/g,'../astronomy.browser.min.js');
 if(!s.includes('light-dark(')){fs.writeFileSync(p,s);continue}
 s=s.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g,(m,a,css)=>css.includes('light-dark(')?`<style${a}>${css}\n@supports not (color:light-dark(#000,#fff)){${clair(css).replace(/@import[^;]*;/g,'')}}</style>`:m);
 fs.writeFileSync(p,s);n++}})(dst);
console.log('www prêt, couleurs de secours ajoutées dans',n,'pages');
