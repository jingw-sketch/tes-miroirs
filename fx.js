/* Petites récompenses : un son doux, une vibration légère et une animation.
   FX.pas(bouton) quand on passe à la suite ; FX.bravo() quand un résultat arrive.
   Un seul réglage (bouton haut-parleur en haut) coupe le son et la vibration. Clé : app-sons ('off' = coupé). */
(()=>{
const KEY='app-sons',on=()=>localStorage.getItem(KEY)!=='off';
const calme=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let ac=null;
function ctx(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A()}if(ac.state==='suspended')ac.resume();return ac}
/* le son ne peut démarrer qu'après un geste : on prépare l'audio au premier toucher */
addEventListener('pointerdown',()=>{if(on())ctx()},{once:true,capture:true});
function note(f,t0,dur,vol){const c=ctx();if(!c)return;const t=c.currentTime+t0;
 [[1,'sine',vol],[2,'sine',vol*.18],[3,'triangle',vol*.05]].forEach(([m,type,v])=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f*m;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur/m);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.05)})}
function vibre(kind){try{const H=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;
 if(H){if(kind==='bravo')H.notification({type:'SUCCESS'});else H.impact({style:'LIGHT'});return}
 if(navigator.vibrate)navigator.vibrate(kind==='bravo'?[18,70,28]:12)}catch(e){}}
function vague(el){if(!el||calme())return;const r=el.getBoundingClientRect(),s=document.createElement('span');s.className='fx-vague';
 const d=Math.max(r.width,r.height)*2.2;s.style.cssText=`left:${r.left+r.width/2-d/2}px;top:${r.top+r.height/2-d/2}px;width:${d}px;height:${d}px`;document.body.appendChild(s);setTimeout(()=>s.remove(),700)}
const COUL=['#e9603f','#7fd1c8','#f2c14e','#6b5aa6','#2f8f62','#d6719a'];
function etoiles(){if(calme())return;const w=document.createElement('div');w.className='fx-pluie';w.setAttribute('aria-hidden','true');
 const x0=innerWidth/2,y0=Math.min(140,innerHeight*.2);
 for(let i=0;i<26;i++){const p=document.createElement('i'),a=Math.PI*2*i/26+Math.random()*.4,v=70+Math.random()*120,sz=6+Math.random()*8;
  p.style.cssText=`left:${x0}px;top:${y0}px;width:${sz}px;height:${sz}px;background:${COUL[i%COUL.length]};--dx:${Math.cos(a)*v}px;--dy:${Math.sin(a)*v+60}px;animation-delay:${Math.random()*.08}s`;w.appendChild(p)}
 document.body.appendChild(w);setTimeout(()=>w.remove(),1500)}
window.FX={
 pas(el){vague(el);if(!on())return;note(1318.5,0,.45,.10);note(1760,.075,.6,.08);vibre('pas')},
 bravo(){etoiles();if(!on())return;[523.25,659.25,783.99,1046.5].forEach((f,i)=>note(f,i*.09,1.3,.09));note(1568,.4,1.4,.05);vibre('bravo')},
 actif:on,
 regler(v){localStorage.setItem(KEY,v?'on':'off');maj()}
};
function maj(){const b=document.getElementById('snd');if(!b)return;const v=on();b.setAttribute('aria-pressed',v?'true':'false');
 b.setAttribute('aria-label',v?'Sons et vibrations activés (toucher pour couper)':'Sons et vibrations coupés (toucher pour activer)');
 b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${v?'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>':'<path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`}
function init(){const b=document.getElementById('snd');if(!b)return;maj();b.onclick=()=>{const v=!on();FX.regler(v);if(v)FX.pas(b)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
