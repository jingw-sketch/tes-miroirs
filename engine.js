/* Moteur partagé, repris tel quel de big-five/index.html (sections ENGINE, ZODIAQUE CHINOIS, CROISEMENT) : BaZi/Wu Xing, numérologie, astrologie occidentale, zodiaque chinois, 12 traits du profil croisé. Nécessite astronomy-engine 2.1.19. */

/* ===ENGINE=== */
const WX=(()=>{
const mod=(a,n)=>((a%n)+n)%n;
const XL0=[10000000000,20,578,920,1100,1124,1136,1148,1217,1226,1229,1229,1229,1229,1937,2363,2618,2633,2660,2666,17534704567,0,0,334165646,4.669256804,6283.075849991,3489428,4.6261024,12566.1517,349706,2.744118,5753.384885,341757,2.828866,3.523118,313590,3.62767,77713.771468,267622,4.418084,7860.419392,234269,6.135162,3930.209696,132429,0.742464,11506.76977,127317,2.037097,529.690965,119917,1.109629,1577.343542,99025,5.23268,5884.92685,90186,2.04505,26.29832,85722,3.50849,398.149,77979,1.17883,5223.69392,75314,2.53339,5507.55324,50526,4.58293,18849.22755,49238,4.20507,775.52261,35666,2.91954,0.06731,31709,5.84902,11790.62909,28413,1.89869,796.29801,27104,0.31489,10977.0788,24281,0.34481,5486.77784,20616,4.80647,2544.31442,20539,1.86948,5573.1428,20226,2.45768,6069.77675,15552,0.83306,213.2991,13221,3.41118,2942.46342,12618,1.08303,20.7754,11513,0.64545,0.98032,10285,0.636,4694.00295,10190,0.97569,15720.83878,10172,4.2668,7.11355,9921,6.2099,2146.1654,9761,0.681,155.4204,8580,5.9832,161000.6857,8513,1.2987,6275.9623,8471,3.6708,71430.6956,7964,1.8079,17260.1547,7876,3.037,12036.4607,7465,1.7551,5088.6288,7387,3.5032,3154.6871,7355,4.6793,801.8209,6963,0.833,9437.7629,6245,3.9776,8827.3903,6115,1.8184,7084.8968,5696,2.7843,6286.599,5612,4.3869,14143.4952,5558,3.4701,6279.5527,5199,0.1891,12139.5535,5161,1.3328,1748.0164,5115,0.2831,5856.4777,4900,0.4874,1194.447,4104,5.3682,8429.2413,4094,2.3985,19651.0485,3920,6.1683,10447.3878,3677,6.0413,10213.2855,3660,2.5696,1059.3819,3595,1.7088,2352.8662,3557,1.776,6812.7668,3329,0.5931,17789.8456,3041,0.4429,83996.8473,3005,2.7398,1349.8674,2535,3.1647,4690.4798,2474,0.2148,3.5904,2366,0.4847,8031.0923,2357,2.0653,3340.6124,2282,5.222,4705.7323,2189,5.5559,553.5694,2142,1.4256,16730.4637,2109,4.1483,951.7184,2030,0.3713,283.8593,1992,5.2221,12168.0027,1986,5.7747,6309.3742,1912,3.8222,23581.2582,1889,5.3863,149854.4001,1790,2.2149,13367.9726,1748,4.5605,135.0651,1622,5.9884,11769.8537,1508,4.1957,6256.7775,1442,4.1932,242.7286,1435,3.7236,38.0277,1397,4.4014,6681.2249,1362,1.8893,7632.9433,1250,1.1305,5.5229,1205,2.6223,955.5997,1200,1.0035,632.7837,1129,0.1774,4164.312,1083,0.3273,103.0928,1052,0.9387,11926.2544,1050,5.3591,1592.596,1033,6.1998,6438.4962,1001,6.0291,5746.2713,980,0.999,11371.705,980,5.244,27511.468,938,2.624,5760.498,923,0.483,522.577,922,4.571,4292.331,905,5.337,6386.169,862,4.165,7058.598,841,3.299,7234.794,836,4.539,25132.303,813,6.112,4732.031,812,6.271,426.598,801,5.821,28.449,787,0.996,5643.179,776,2.957,23013.54,769,3.121,7238.676,758,3.974,11499.656,735,4.386,316.392,731,0.607,11513.883,719,3.998,74.782,706,0.323,263.084,676,5.911,90955.552,663,3.665,17298.182,653,5.791,18073.705,630,4.717,6836.645,615,1.458,233141.314,612,1.075,19804.827,596,3.321,6283.009,596,2.876,6283.143,555,2.452,12352.853,541,5.392,419.485,531,0.382,31441.678,519,4.065,6208.294,513,2.361,10973.556,494,5.737,9917.697,450,3.272,11015.106,449,3.653,206.186,447,2.064,7079.374,435,4.423,5216.58,421,1.906,245.832,413,0.921,3738.761,402,0.84,20.355,387,1.826,11856.219,379,2.344,3.881,374,2.954,3128.389,370,5.031,536.805,365,1.018,16200.773,365,1.083,88860.057,352,5.978,3894.182,352,2.056,244287.6,351,3.713,6290.189,340,1.106,14712.317,339,0.978,8635.942,339,3.202,5120.601,333,0.837,6496.375,325,3.479,6133.513,316,5.089,21228.392,316,1.328,10873.986,309,3.646,10.637,303,1.802,35371.887,296,3.397,9225.539,288,6.026,154717.61,281,2.585,14314.168,262,3.856,266.607,262,2.579,22483.849,257,1.561,23543.231,255,3.949,1990.745,251,3.744,10575.407,240,1.161,10984.192,238,0.106,7.046,236,4.272,6040.347,234,3.577,10969.965,211,3.714,65147.62,210,0.754,13521.751,207,4.228,5650.292,202,0.814,170.673,201,4.629,6037.244,200,0.381,6172.87,199,3.933,6206.81,199,5.197,6262.3,197,1.046,18209.33,195,1.07,5230.807,195,4.869,36.028,194,4.313,6244.943,192,1.229,709.933,192,5.595,6282.096,192,0.602,6284.056,189,3.744,23.878,188,1.904,15.252,188,0.867,22003.915,182,3.681,15110.466,181,0.491,1.484,179,3.222,39302.097,179,1.259,12559.038,62833196674749,0,0,20605886,2.67823456,6283.07584999,430343,2.635127,12566.1517,42526,1.59047,3.52312,11926,5.79557,26.29832,10898,2.96618,1577.34354,9348,2.5921,18849.2275,7212,1.1385,529.691,6777,1.8747,398.149,6733,4.4092,5507.5532,5903,2.888,5223.6939,5598,2.1747,155.4204,4541,0.398,796.298,3637,0.4662,775.5226,2896,2.6471,7.1135,2084,5.3414,0.9803,1910,1.8463,5486.7778,1851,4.9686,213.2991,1729,2.9912,6275.9623,1623,0.0322,2544.3144,1583,1.4305,2146.1654,1462,1.2053,10977.0788,1246,2.8343,1748.0164,1188,3.258,5088.6288,1181,5.2738,1194.447,1151,2.075,4694.003,1064,0.7661,553.5694,997,1.303,6286.599,972,4.239,1349.867,945,2.7,242.729,858,5.645,951.718,758,5.301,2352.866,639,2.65,9437.763,610,4.666,4690.48,583,1.766,1059.382,531,0.909,3154.687,522,5.661,71430.696,520,1.854,801.821,504,1.425,6438.496,433,0.241,6812.767,426,0.774,10447.388,413,5.24,7084.897,374,2.001,8031.092,356,2.429,14143.495,350,4.8,6279.553,337,0.888,12036.461,337,3.862,1592.596,325,3.4,7632.943,322,0.616,8429.241,318,3.188,4705.732,297,6.07,4292.331,295,1.431,5746.271,290,2.325,20.355,275,0.935,5760.498,270,4.804,7234.794,253,6.223,6836.645,228,5.003,17789.846,225,5.672,11499.656,215,5.202,11513.883,208,3.955,10213.286,208,2.268,522.577,206,2.224,5856.478,206,2.55,25132.303,203,0.91,6256.778,189,0.532,3340.612,188,4.735,83996.847,179,1.474,4164.312,178,3.025,5.523,177,3.026,5753.385,159,4.637,3.286,157,6.124,5216.58,155,3.077,6681.225,154,4.2,13367.973,143,1.191,3894.182,138,3.093,135.065,136,4.245,426.598,134,5.765,6040.347,128,3.085,5643.179,127,2.092,6290.189,125,3.077,11926.254,125,3.445,536.805,114,3.244,12168.003,112,2.318,16730.464,111,3.901,11506.77,111,5.32,23.878,105,3.75,7860.419,103,2.447,1990.745,96,0.82,3.88,96,4.08,6127.66,91,5.42,206.19,91,0.42,7079.37,88,5.17,11790.63,81,0.34,9917.7,80,3.89,10973.56,78,2.4,1589.07,78,2.58,11371.7,77,3.98,955.6,77,3.36,36.03,76,1.3,103.09,75,5.18,10969.97,75,4.96,6496.37,73,5.21,38.03,72,2.65,6309.37,70,5.61,3738.76,69,2.6,3496.03,69,0.39,15.25,69,2.78,20.78,65,1.13,7058.6,64,4.28,28.45,61,5.63,10984.19,60,0.73,419.48,60,5.28,10575.41,58,5.55,17298.18,58,3.19,4732.03,5291887,0,0,871984,1.072097,6283.07585,30913,0.86729,12566.1517,2734,0.053,3.5231,1633,5.1883,26.2983,1575,3.6846,155.4204,954,0.757,18849.228,894,2.057,77713.771,695,0.827,775.523,506,4.663,1577.344,406,1.031,7.114,381,3.441,5573.143,346,5.141,796.298,317,6.053,5507.553,302,1.192,242.729,289,6.117,529.691,271,0.306,398.149,254,2.28,553.569,237,4.381,5223.694,208,3.754,0.98,168,0.902,951.718,153,5.759,1349.867,145,4.364,1748.016,134,3.721,1194.447,125,2.948,6438.496,122,2.973,2146.165,110,1.271,161000.686,104,0.604,3154.687,100,5.986,6286.599,92,4.8,5088.63,89,5.23,7084.9,83,3.31,213.3,76,3.42,5486.78,71,6.19,4690.48,68,3.43,4694,65,1.6,2544.31,64,1.98,801.82,61,2.48,10977.08,50,1.44,6836.65,49,2.34,1592.6,46,1.31,4292.33,46,3.81,149854.4,43,0.04,7234.79,40,4.94,7632.94,39,1.57,71430.7,38,3.17,6309.37,35,0.99,6040.35,35,0.67,1059.38,31,3.18,2352.87,31,3.55,8031.09,30,1.92,10447.39,30,2.52,6127.66,28,4.42,9437.76,28,2.71,3894.18,27,0.67,25132.3,26,5.27,6812.77,25,0.55,6279.55,23,1.38,4705.73,22,0.64,6256.78,20,6.07,640.88,28923,5.84384,6283.07585,3496,0,0,1682,5.4877,12566.1517,296,5.196,155.42,129,4.722,3.523,71,5.3,18849.23,64,5.97,242.73,40,3.79,553.57,11408,3.14159,0,772,4.134,6283.076,77,3.84,12566.15,42,0.42,155.42,88,3.14,0,17,2.77,6283.08,5,2.01,155.42,3,2.21,12566.15];
const NUTB=[2.1824,-33.75705,3.6e-05,-1720,920,3.5069,1256.66393,1.1e-05,-132,57,1.3375,16799.4182,-5.1e-05,-23,10,4.3649,-67.5141,7.2e-05,21,-9,0.04,-628.302,0,-14,0,2.36,8328.691,0,7,0,3.46,1884.966,0,-5,2,5.44,16833.175,0,-4,2,3.69,25128.11,0,-3,0,3.55,628.362,0,2,0];
function sunLonPrecise(jde){const SR=206264.80624709636;let t=(jde-2451545)/36525;
 // Earth heliocentric longitude (VSOP87 truncated, ShouXing)
 let tt=t/10,v=0,tn=1;for(let i=0;i<6;i++){const n1=XL0[1+i],n2=XL0[2+i];if(n2===n1)continue;let c=0;for(let j=n1;j<n2;j+=3)c+=XL0[j]*Math.cos(XL0[j+1]+tt*XL0[j+2]);v+=c*tn;tn*=tt}
 v/=XL0[0];const t2=tt*tt,t3=t2*tt;v+=(-0.0728-2.7702*tt-1.1019*t2-0.0996*t3)/SR;
 let dl=0;for(let i=0;i<NUTB.length;i+=5){dl+=(NUTB[i+3]+(i===0?-1.742*t:0))*Math.sin(NUTB[i]+NUTB[i+1]*t+NUTB[i+2]*t*t)}dl=dl/100/SR;
 const gv=-0.043126+628.301955*t-0.000002732*t*t,ge=0.016708634-0.000042037*t-0.0000001267*t*t;const gxc=-20.49552*(1+ge*Math.cos(gv))/SR;
 return mod((v+dl+gxc+Math.PI)*180/Math.PI,360)}

const STEMS=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const STEMS_FR=['Jia','Yi','Bing','Ding','Wu','Ji','Geng','Xin','Ren','Gui'];
const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const BRANCHES_FR=['Zi','Chou','Yin','Mao','Chen','Si','Wu','Wei','Shen','You','Xu','Hai'];
const ANIMALS=['Rat','Buffle','Tigre','Lapin','Dragon','Serpent','Cheval','Chèvre','Singe','Coq','Chien','Cochon'];
const EL=['bois','feu','terre','metal','eau'];
const stemEl=s=>Math.floor(s/2);
const BR_EL=[4,2,0,0,2,1,1,2,3,3,2,4];
const HIDDEN=[[[9,1]],[[5,.6],[9,.3],[7,.1]],[[0,.6],[2,.3],[4,.1]],[[1,1]],[[4,.6],[1,.3],[9,.1]],[[2,.6],[6,.3],[4,.1]],[[3,.7],[5,.3]],[[5,.6],[3,.3],[1,.1]],[[6,.6],[8,.3],[4,.1]],[[7,1]],[[4,.6],[7,.3],[3,.1]],[[8,.7],[0,.3]]];
const D2R=Math.PI/180;
function jdFromMs(ms){return ms/86400000+2440587.5}
function deltaT(y){const t=y-2000;if(y>=2005&&y<2050)return 62.92+0.32217*t+0.005589*t*t;if(y>=1986&&y<2005)return 63.86+0.3345*t-0.060374*t*t+0.0017275*t**3+0.000651814*t**4+0.00002373599*t**5;if(y>=1961&&y<1986){const u=y-1975;return 45.45+1.067*u-u*u/260-u**3/718}if(y>=1941&&y<1961){const u=y-1950;return 29.07+0.407*u-u*u/233+u**3/2547}if(y>=1920&&y<1941){const u=y-1920;return 21.2+0.84493*u-0.0761*u*u+0.0020936*u**3}if(y>=1900&&y<1920){const u=y-1900;return -2.79+1.494119*u-0.0598939*u*u+0.0061966*u**3-0.000197*u**4}const u=(y-1820)/100;return -20+32*u*u}
function sunCalc(msUTC){
  const y=new Date(msUTC).getUTCFullYear();
  const jde=jdFromMs(msUTC)+deltaT(y)/86400, T=(jde-2451545)/36525;
  const L0=mod(280.46646+36000.76983*T+0.0003032*T*T,360);
  const M=(357.52911+35999.05029*T-0.0001537*T*T)*D2R;
  const e=0.016708634-0.000042037*T;
  const C=(1.914602-0.004817*T-0.000014*T*T)*Math.sin(M)+(0.019993-0.000101*T)*Math.sin(2*M)+0.000289*Math.sin(3*M);
  const Om=(125.04452-1934.136261*T)*D2R, Ls=280.4665+36000.7698*T, Lm=218.3165+481267.8813*T;
  const dpsi=(-17.2*Math.sin(Om)-1.32*Math.sin(2*Ls*D2R)-0.23*Math.sin(2*Lm*D2R)+0.21*Math.sin(2*Om))/3600;
  // perturbations (Venus, Jupiter, Moon) small terms
  const lam=mod(L0+C+dpsi-20.4898/3600/(1.000001018*(1-e*e)/(1+e*Math.cos(M+C*D2R))),360);
  const eps=(23.439291-0.0130042*T+0.00256*Math.cos(Om))*D2R, yy=Math.tan(eps/2)**2, L=L0*D2R;
  const eot=(yy*Math.sin(2*L)-2*e*Math.sin(M)+4*e*yy*Math.sin(M)*Math.cos(2*L)-0.5*yy*yy*Math.sin(4*L)-1.25*e*e*Math.sin(2*M))/D2R*4; // minutes
  return {lam:sunLonPrecise(jde),eot};
}
// find UTC ms when sun longitude == target, near guess
function termTime(target,guessMs){let t=guessMs;for(let i=0;i<8;i++){let d=mod(target-sunCalc(t).lam+180,360)-180;t+=d/360*365.2422*86400000;if(Math.abs(d)<1e-7)break}return t}
function tzOffsetMin(zone,ms){const p={};new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(ms)).forEach(x=>p[x.type]=x.value);return (Date.UTC(+p.year,p.month-1,+p.day,+p.hour%24,+p.minute,+p.second)-Math.floor(ms/1000)*1000)/60000}
function localToUTC(y,mo,d,h,mi,zone){const w=Date.UTC(y,mo-1,d,h,mi);let u=w-tzOffsetMin(zone,w)*60000;u=w-tzOffsetMin(zone,u)*60000;return u}
function dayIndexFromYMD(y,m,d){const jdn=Math.floor(Date.UTC(y,m-1,d)/86400000)+2440588;return mod(jdn+49,60)}
const gz=i=>({s:i%10,b:i%12,i});
const combo=(s,b)=>{for(let i=0;i<60;i++)if(i%10===s&&i%12===b)return i};
// opts: lon (deg E) for true solar time; useSolar
function bazi(y,mo,d,h,mi,zone,lon,useSolar,lateZiNextDay=true){
  const utc=localToUTC(y,mo,d,h,mi,zone);
  const {lam,eot}=sunCalc(utc);
  // year: count from Li Chun (315°)
  const gy=new Date(utc+8*3600000).getUTCFullYear();
  const lc=termTime(315,Date.UTC(gy,1,4));
  const ly=utc<lc?gy-1:gy;
  const yi=mod(ly-4,60), ys=yi%10;
  const mIdx=Math.floor(mod(lam-315,360)/30); // 0 = Yin month
  const ms=mod((ys%5)*2+2+mIdx,10), mb=(mIdx+2)%12;
  // local (solar) time for day/hour
  let lt=utc+tzOffsetMin(zone,utc)*60000;
  if(useSolar&&lon!=null) lt=utc+(lon*4+eot)*60000;
  const L=new Date(lt);
  let Y=L.getUTCFullYear(),M=L.getUTCMonth()+1,D=L.getUTCDate(),H=L.getUTCHours(),Mi=L.getUTCMinutes();
  let di=dayIndexFromYMD(Y,M,D);
  if(H===23&&lateZiNextDay) di=(di+1)%60;
  const hb=Math.floor((H+1)/2)%12, hs=mod((di%10%5)*2+hb,10);
  const P=[gz(yi),gz(combo(ms,mb)),gz(di),gz(combo(hs,hb))];
  // closeness to term boundary
  const nextB=termTime(315+30*mIdx+30,utc+15*86400000), prevB=termTime(315+30*mIdx,utc-15*86400000);
  const nearTerm=Math.min(Math.abs(utc-nextB),Math.abs(utc-prevB))<45*60000;
  return {P,utc,solarTime:{Y,M,D,H,Mi},nearTerm};
}
function balance(P,known=4){const w=[0,0,0,0,0];P.slice(0,known).forEach((p,k)=>{w[stemEl(p.s)]+=1;const f=k===1?1.6:1;HIDDEN[p.b].forEach(([s,x])=>w[stemEl(s)]+=x*f)});const t=w.reduce((a,b)=>a+b);return w.map(x=>x/t)}
const gen=e=>(e+1)%5, ctl=e=>(e+2)%5, mother=e=>(e+4)%5, ctrlBy=e=>(e+3)%5;
function strength(P,bal){const dm=stemEl(P[2].s);const sup=bal[dm]+bal[mother(dm)];return {dm,sup,strong:sup>=0.5}}
function usefulEl(st,bal){const dm=st.dm;if(!st.strong){return bal[mother(dm)]<bal[dm]?mother(dm):dm}
  const cands=[gen(dm),ctl(dm),ctrlBy(dm)];return cands.sort((a,b)=>bal[a]-bal[b])[0]}
const ELD=[
 {k:'bois',n:'Bois',h:'木',c:'#3e8e5c',ink:'#fff',shades:['vert sauge','vert jade','turquoise'],nums:[3,8],org:'Foie',fu:'Vésicule biliaire',hrs:'1 h – 3 h',hrs2:'23 h – 1 h',sens:'les yeux',tis:'les tendons',emo:'la colère, l’irritation',vert:'la bienveillance et l’élan',saison:'printemps',sav:'acide',food:'légumes verts, citron, germes, radis vert',
  act:['Dix minutes d’étirements sur les côtés du corps, là où passent les méridiens du foie et de la vésicule biliaire.','Marcher dehors parmi les arbres, même un quart d’heure.','Écrire trois intentions pour la semaine : le bois aime faire des plans.']},
 {k:'feu',n:'Feu',h:'火',c:'#d6402f',ink:'#fff',shades:['rouge','corail','rose vif'],nums:[2,7],org:'Cœur',fu:'Intestin grêle',hrs:'11 h – 13 h',hrs2:'13 h – 15 h',sens:'la langue',tis:'les vaisseaux',emo:'l’agitation, l’excès d’excitation',vert:'la joie sereine',saison:'été',sav:'amer',food:'tomate, betterave, poivron rouge, thé vert',
  act:['Appeler quelqu’un qui te fait rire.','Cohérence cardiaque : 5 minutes, inspirer 5 secondes, expirer 5 secondes.','Prendre dix minutes de lumière du jour sur le visage.']},
 {k:'terre',n:'Terre',h:'土',c:'#d8a23c',ink:'#2a1d05',shades:['jaune moutarde','ocre','beige sable'],nums:[5,10],org:'Rate-pancréas',fu:'Estomac',hrs:'9 h – 11 h',hrs2:'7 h – 9 h',sens:'la bouche',tis:'les muscles',emo:'la rumination, les soucis',vert:'la confiance et l’ancrage',saison:'fin d’été',sav:'doux',food:'courge, patate douce, carotte, millet',
  act:['Prendre un repas chaud et cuisiné, assise, sans écran.','Poser les pieds bien à plat au sol et respirer deux minutes.','Quand une pensée tourne en boucle, l’écrire, puis noter une seule action concrète.']},
 {k:'metal',n:'Métal',h:'金',c:'#c9cfd6',ink:'#1b2027',shades:['blanc','gris perle','argent'],nums:[4,9],org:'Poumons',fu:'Gros intestin',hrs:'3 h – 5 h',hrs2:'5 h – 7 h',sens:'le nez',tis:'la peau',emo:'la tristesse, la nostalgie',vert:'le lâcher-prise et le courage',saison:'automne',sav:'piquant',food:'poire, radis blanc, oignon, riz',
  act:['Dix longues expirations, épaules relâchées.','Désencombrer un tiroir ou un coin de bureau.','Nommer une chose que tu laisses partir aujourd’hui.']},
 {k:'eau',n:'Eau',h:'水',c:'#1f3b6b',ink:'#fff',shades:['bleu marine','noir','bleu nuit'],nums:[1,6],org:'Reins',fu:'Vessie',hrs:'17 h – 19 h',hrs2:'15 h – 17 h',sens:'les oreilles',tis:'les os',emo:'la peur, l’inquiétude',vert:'la volonté tranquille',saison:'hiver',sav:'salé',food:'haricots noirs, sésame noir, algues, poisson',
  act:['Te coucher trente minutes plus tôt ce soir.','Boire de l’eau tiède tout au long de la journée.','Frotter le bas du dos avec les paumes chaudes, une minute, zone des reins.']}];
const MER=[['Vésicule biliaire',0,'de la vésicule biliaire'],['Foie',0,'du foie'],['Poumons',3,'des poumons'],['Gros intestin',3,'du gros intestin'],['Estomac',2,'de l’estomac'],['Rate-pancréas',2,'de la rate-pancréas'],['Cœur',1,'du cœur'],['Intestin grêle',1,'de l’intestin grêle'],['Vessie',4,'de la vessie'],['Reins',4,'des reins'],['Maître du cœur',1,'du maître du cœur'],['Triple réchauffeur',1,'du triple réchauffeur']];
const REL={same:['Jour miroir','L’énergie du jour ressemble à la tienne : bon pour t’affirmer, attention à l’entêtement.'],mother:['Jour ressource','L’énergie du jour te nourrit : bon pour apprendre, recevoir et te reposer.'],child:['Jour d’expression','Tu donnes de ton énergie : bon pour créer, parler, partager. Pense à te recharger.'],wealth:['Jour de concrétisation','Bon pour organiser, gérer, avancer sur du concret. Ça demande de l’effort.'],power:['Jour d’exigence','Une pression extérieure est possible : bon pour la discipline, pas pour forcer.']};
const YIN=s=>s%2?'yin':'yang';
const LE=['le bois','le feu','la terre','le métal','l’eau'],DU=['du bois','du feu','de la terre','du métal','de l’eau'],DE=['de bois','de feu','de terre','de métal','d’eau'],FEM=[0,0,1,0,1],cap=t=>t[0].toUpperCase()+t.slice(1);
const SH=[['du vert sauge','du vert jade','du turquoise'],['du rouge','du corail','du rose vif'],['du jaune moutarde','de l’ocre','du beige sable'],['du blanc','du gris perle','de l’argent'],['du bleu marine','du noir','du bleu nuit']];
function relation(t,dm){if(t===dm)return'same';if(t===mother(dm))return'mother';if(t===gen(dm))return'child';if(t===ctl(dm))return'wealth';return'power'}
function advise(N,T){const te=stemEl(T.day.s);const k=T.day.i;
 if(!N){return {el:te,why:`Aujourd’hui est un jour ${STEMS_FR[T.day.s]} ${BRANCHES_FR[T.day.b]}, ${DE[te]} ${YIN(T.day.s)}. Sans ta date de naissance, le conseil s’accorde simplement à l’énergie du jour.`,k}}
 const dm=N.st.dm, rel=relation(te,dm);const comb=N.bal.map(x=>x*8);
 comb[te]+=1;HIDDEN[T.day.b].forEach(([s,w])=>comb[stemEl(s)]+=w);comb[stemEl(T.month.s)]+=.5;
 const head=`Aujourd’hui est un jour ${STEMS_FR[T.day.s]} ${BRANCHES_FR[T.day.b]}, ${DE[te]} ${YIN(T.day.s)}. Ton élément maître est ${LE[dm]}`;let el,why;
 if(rel==='power'&&!N.st.strong){el=mother(dm);why=`${head}. ${cap(LE[te])} contrôle ${LE[dm]} : ${LE[el]} fait le pont, car ${LE[te]} nourrit ${LE[el]}, qui nourrit à son tour ${LE[dm]}.`}
 else{const c=N.st.strong?[gen(dm),ctl(dm),ctrlBy(dm)]:[mother(dm),dm];el=c.sort((a,b)=>comb[a]-comb[b])[0];
  why=`${head}, plutôt ${N.st.strong?(FEM[dm]?'forte':'fort'):'en manque de soutien'} dans ton thème. Avec l’énergie du jour, c’est ${LE[el]} qui rééquilibre le mieux : il ${N.st.strong?'canalise ton énergie':'te soutient'}.`}
 return {el,why,rel,k}}
const localTZ=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
function natal(p){const zone=p.place?p.place.tz:localTZ();const r=bazi(p.y,p.mo,p.d,p.h,p.mi,zone,p.place?p.place.lon:null,!!p.place&&p.solar);const known=p.hasT?4:3;const bal=balance(r.P,known);const st=strength(r.P,bal);return {...r,bal,st,known,hasT:p.hasT}}
function dayInfo(date){const r=bazi(date.getFullYear(),date.getMonth()+1,date.getDate(),12,0,localTZ(),null,false);return {date,day:r.P[2],month:r.P[1],year:r.P[0]}}
return {STEMS,STEMS_FR,BRANCHES,BRANCHES_FR,ANIMALS,stemEl,BR_EL,ELD,MER,REL,YIN,LE,DU,DE,SH,FEM,cap,mother,gen,ctl,ctrlBy,relation,advise,natal,dayInfo,HIDDEN_OF:b=>HIDDEN[b],sunCalc,termTime,bazi};
})();
const NUM=(()=>{
const N={
1:{t:"L’initiateur",c:"#c8432b",k:"Autonomie, élan, courage de commencer.",r:"Tu avances par l’initiative : décider, ouvrir une voie, assumer ton point de vue.",v:"Le revers possible : vouloir tout porter seul·e, avoir du mal à demander de l’aide."},
2:{t:"Le lien",c:"#c9652a",k:"Écoute, coopération, sensibilité.",r:"Tu avances par la relation : sentir l’autre, accorder, créer la confiance.",v:"Le revers possible : t’effacer pour garder la paix, douter de ta propre voix."},
3:{t:"L’expression",c:"#b8860b",ink:"#1c2027",k:"Communication, créativité, joie.",r:"Tu avances en partageant : mots, idées, humour, création.",v:"Le revers possible : te disperser, fuir ce qui pèse dans la légèreté."},
4:{t:"Le bâtisseur",c:"#3e8e5c",k:"Structure, constance, fiabilité.",r:"Tu avances pas à pas : méthode, effort régulier, fondations solides.",v:"Le revers possible : rigidité, peur du changement, travail sans pause."},
5:{t:"Le mouvement",c:"#2f7fb5",k:"Liberté, curiosité, adaptation.",r:"Tu avances par l’expérience : changer, voyager, tester.",v:"Le revers possible : instabilité, difficulté à t’engager dans la durée."},
6:{t:"Le soin",c:"#3d4e9e",k:"Responsabilité, harmonie, attention aux proches.",r:"Tu avances en prenant soin : famille, beauté, sens du juste.",v:"Le revers possible : te sacrifier, vouloir que tout soit parfait pour les autres."},
7:{t:"Le chercheur",c:"#6b4a9b",k:"Réflexion, intériorité, quête de sens.",r:"Tu avances en comprenant : analyser, apprendre, prendre du recul.",v:"Le revers possible : isolement, méfiance, tourner les choses en boucle dans ta tête."},
8:{t:"La puissance",c:"#a63d63",k:"Ambition, concrétisation, rapport à l’argent et au pouvoir.",r:"Tu avances en réalisant : gérer, diriger, transformer une idée en résultat.",v:"Le revers possible : contrôle, tout mesurer à la réussite matérielle."},
9:{t:"L’ouverture",c:"#8a6a2e",k:"Altruisme, idéal, vision large.",r:"Tu avances en donnant : transmettre, servir une cause, comprendre l’humain.",v:"Le revers possible : t’épuiser pour les autres, avoir du mal à clore un chapitre."},
11:{t:"L’inspiré",c:"#4e6b80",k:"Intuition, idéal, sensibilité vive (vibre aussi en 2).",r:"Tu avances guidé·e par l’intuition et l’envie d’inspirer.",v:"Le revers possible : tension nerveuse, exigence d’idéal difficile à vivre au quotidien."},
22:{t:"Le maître bâtisseur",c:"#2d6168",k:"Grande vision concrète (vibre aussi en 4).",r:"Tu avances en donnant forme à des projets plus grands que toi.",v:"Le revers possible : pression de « devoir » réussir quelque chose d’immense."},
33:{t:"Le maître du soin",c:"#9c4538",k:"Dévouement, compassion, transmission (vibre aussi en 6).",r:"Tu avances en guidant et en soignant avec générosité.",v:"Le revers possible : porter le monde sur tes épaules, oublier tes besoins."}};
const DAY={
1:{e:"Départ",i:"J’ose commencer.",a:"Lance la petite chose que tu repousses : un mail, un premier pas, une décision.",col:"Rouge"},
2:{e:"Accord",i:"J’écoute avant de trancher.",a:"Prends des nouvelles de quelqu’un, sans attendre de réponse précise.",col:"Orange"},
3:{e:"Expression",i:"Je dis ce que je ressens, simplement.",a:"Écris trois lignes sur ce qui te fait plaisir en ce moment.",col:"Jaune"},
4:{e:"Ancrage",i:"Je construis à mon rythme.",a:"Range ou planifie une seule chose concrète, jusqu’au bout.",col:"Vert"},
5:{e:"Mouvement",i:"Je m’autorise à changer de chemin.",a:"Change une habitude aujourd’hui : un trajet, un lieu, une façon de faire.",col:"Bleu"},
6:{e:"Soin",i:"Je prends soin sans m’oublier.",a:"Fais un geste pour un proche, puis un autre pour toi.",col:"Indigo"},
7:{e:"Recul",i:"Je laisse décanter.",a:"Offre-toi vingt minutes seul·e, sans écran, pour penser ou marcher.",col:"Violet"},
8:{e:"Concret",i:"Je reprends la main sur ce qui dépend de moi.",a:"Fais le point sur une question d’argent ou de travail que tu évites.",col:"Rose"},
9:{e:"Bilan",i:"Je laisse partir ce qui est fini.",a:"Clos quelque chose : trie, remercie, termine une conversation en suspens.",col:"Or"},
11:{e:"Intuition",i:"Je fais confiance à ce que je sens.",a:"Note ta première impression sur une question qui te travaille, sans la juger.",col:"Argent"},
22:{e:"Vision",i:"Je relie mon rêve à un geste réel.",a:"Écris ton projet en une phrase, puis la toute première étape.",col:"Bleu-vert"}};
const MISS={1:"Affirmer tes choix et oser prendre la première place.",2:"Accepter la coopération, la patience et l’écoute de l’autre.",3:"Exprimer tes émotions et laisser place à la légèreté.",4:"Trouver de la méthode, de la régularité, aller au bout.",5:"T’ouvrir au changement et faire confiance à l’imprévu.",6:"Équilibrer engagement envers les autres et soin de toi.",7:"Prendre du recul, te recentrer, nourrir ta vie intérieure.",8:"Trouver un rapport serein à l’argent, au pouvoir, à ta propre force.",9:"Élargir ton regard, pardonner, savoir clore un cycle."};
const POS={
lp:{n:"Chemin de vie",d:"La route que tu parcours, les thèmes qui reviennent au fil des années."},
ex:{n:"Expression",d:"Tes ressources et ta manière d’agir dans le monde."},
so:{n:"Nombre intime",d:"Ce qui te motive en profondeur, ton besoin intérieur."},
pe:{n:"Réalisation",d:"L’image que tu renvoies, comment les autres te perçoivent au premier abord."},
bd:{n:"Jour de naissance",d:"Un talent spontané, une couleur de caractère."},
ac:{n:"Nombre actif",d:"Ton premier prénom : ta façon d’être au quotidien."},
he:{n:"Nombre héréditaire",d:"Ton nom de naissance : ce que tu reçois de ta lignée."},
us:{n:"Expression d’usage",d:"Avec ton nom d’usage : la façon dont tu te présentes aujourd’hui."}};
const EXAMPLE={fn:"Camille Marie",ln:"Dubois",un:"",bd:"1988-03-14",ym:"v",mm:"3"};
const VOW=new Set("AEIOU");
const val=ch=>((ch.charCodeAt(0)-65)%9)+1;
const ds=n=>String(n).split('').reduce((a,b)=>a+ +b,0);
const MAS=m=>m==="3"?[11,22,33]:m==="2"?[11,22]:[];
const red=(n,ms)=>{while(n>9&&!ms.includes(n))n=ds(n);return n};
const norm=s=>s.toUpperCase().replace(/Œ/g,"OE").replace(/Æ/g,"AE").replace(/ß/g,"SS").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Z ]+/g," ").replace(/\s+/g," ").trim();
function letters(s,ym){const w=norm(s),out=[];for(let i=0;i<w.length;i++){const ch=w[i];if(ch===" ")continue;let v=VOW.has(ch);if(ch==="Y"){if(ym==="v")v=true;else if(ym==="c")v=false;else{const p=w[i-1]||"",q=w[i+1]||"";v=!(VOW.has(p)||VOW.has(q))}}out.push({ch,n:val(ch),v})}return out}
function sum(ls,f){return ls.filter(f).reduce((a,l)=>a+l.n,0)}
function theme(d){
 const ms=MAS(d.mm),[Y,M,D]=d.bd.split('-').map(Number);
 const full=letters(d.fn+" "+d.ln,d.ym),first=letters(d.fn.trim().split(/\s+/)[0]||"",d.ym),last=letters(d.ln,d.ym);
 const rd=red(D,ms),rm=red(M,ms),ry=red(Y,ms),lpSum=rd+rm+ry,lp=red(lpSum,ms);
 const lpAlt=red(ds(D)+ds(M)+ds(Y),ms);
 const exS=sum(full,()=>1),soS=sum(full,l=>l.v),peS=sum(full,l=>!l.v);
 const grid=Array(10).fill(0);full.forEach(l=>grid[l.n]++);
 const o={d,ms,D,M,Y,rd,rm,ry,lpSum,lp,lpAlt,full,grid,
  ex:red(exS,ms),exS,so:red(soS,ms),soS,pe:red(peS,ms),peS,bdn:red(D,ms.filter(x=>x<33)),
  ac:red(sum(first,()=>1),ms),acS:sum(first,()=>1),he:red(sum(last,()=>1),ms),heS:sum(last,()=>1)};
 if(d.un.trim()){const u=letters(d.fn+" "+d.un,d.ym);o.usS=sum(u,()=>1);o.us=red(o.usS,ms)}
 return o}
function cycles(o,date){const cm=[11,22];
 const ay=red(ds(o.D)+ds(o.M)+ds(date.getFullYear()),cm);
 const mp=red(ds(ay)+ds(date.getMonth()+1),cm);
 const jp=red(ds(mp)+ds(date.getDate()),cm);
 return{ay,mp,jp}}
const fmt=n=>n>9?n+"/"+red(n,[]):String(n);
const base=n=>n>9?red(n,[]):n;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
return {N,DAY,MISS,POS,theme,cycles,fmt,base,norm,red};
})();
const ASTRO=(()=>{
// Moteur de calcul (partagé page + tests)
function makeCalc(A){
const BODIES=[['Soleil','Sun'],['Lune','Moon'],['Mercure','Mercury'],['Vénus','Venus'],['Mars','Mars'],['Jupiter','Jupiter'],['Saturne','Saturn'],['Uranus','Uranus'],['Neptune','Neptune'],['Pluton','Pluto']];
const norm=x=>((x%360)+360)%360, R=Math.PI/180;
function lon(body,date){
  if(body==='Sun') return A.SunPosition(date).elon;
  if(body==='Moon') return A.EclipticGeoMoon(date).lon;
  return A.Ecliptic(A.GeoVector(A.Body[body],date,true)).elon;
}
function planets(date){
  const d2=new Date(date.getTime()+864e5);
  return BODIES.map(([fr,en])=>{const l=norm(lon(en,date)),l2=norm(lon(en,d2));let sp=l2-l;if(sp>180)sp-=360;if(sp<-180)sp+=360;return {name:fr,key:en,lon:l,retro:sp<0}});
}
function angles(date,lat,lng){
  const t=A.MakeTime(date), eps=A.e_tilt(t).tobl*R;
  const ramc=norm(A.SiderealTime(date)*15+lng)*R, phi=lat*R;
  const mc=norm(Math.atan2(Math.sin(ramc),Math.cos(ramc)*Math.cos(eps))/R);
  const asc=norm(Math.atan2(Math.cos(ramc),-(Math.sin(ramc)*Math.cos(eps)+Math.tan(phi)*Math.sin(eps)))/R);
  const raToLon=ra=>norm(Math.atan2(Math.sin(ra),Math.cos(ra)*Math.cos(eps))/R);
  let cusps=null, system='Placidus';
  if(Math.abs(lat)<66){
    const cusp=(frac,below)=>{let l=raToLon(ramc+(below?Math.PI:0)+frac*Math.PI/2);
      for(let i=0;i<50;i++){const dec=Math.asin(Math.sin(eps)*Math.sin(l*R));const x=Math.tan(phi)*Math.tan(dec);if(Math.abs(x)>=1)return null;const ad=Math.asin(x);
        const ra=below? ramc+Math.PI-frac*(Math.PI/2-ad)*1 : ramc+frac*(Math.PI/2+ad);
        const nl=raToLon(ra); if(Math.abs(nl-l)<1e-7){l=nl;break} l=nl;} return l};
    // 11: 1/3 DSA, 12: 2/3 DSA ; 2: RAMC+180-2/3 NSA ; 3: RAMC+180-1/3 NSA
    const c11=cusp(1/3,false),c12=cusp(2/3,false),c2=cusp(2/3,true),c3=cusp(1/3,true);
    if([c11,c12,c2,c3].every(v=>v!=null)) cusps=[asc,c2,c3,norm(mc+180),norm(c11+180),norm(c12+180),norm(asc+180),norm(c2+180),norm(c3+180),mc,c11,c12];
  }
  if(!cusps){system='Porphyre';const q1=norm(mc-asc+360)/3;/* not used */
    const a=asc,ic=norm(mc+180),s1=norm(ic-a)/3,s2=norm(norm(a+180)-ic)/3;
    cusps=[a,norm(a+s1),norm(a+2*s1),ic,norm(ic+s2),norm(ic+2*s2),norm(a+180),norm(a+180+s1),norm(a+180+2*s1),mc,norm(mc+s2),norm(mc+2*s2)];}
  return {asc,mc,cusps,system};
}
function house(l,cusps){for(let i=0;i<12;i++){const a=cusps[i],b=cusps[(i+1)%12];if(norm(l-a)<norm(b-a))return i+1}return 1}
// heure locale -> UTC via Intl (gère l'historique des fuseaux)
function tzOffsetMin(tz,utcMs){const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const p={};for(const x of f.formatToParts(new Date(utcMs)))p[x.type]=x.value;
  return (Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute,+p.second)-utcMs)/6e4}
function localToUtc(y,m,d,h,mi,tz){const guess=Date.UTC(y,m-1,d,h,mi);let off=tzOffsetMin(tz,guess);let u=guess-off*6e4;const off2=tzOffsetMin(tz,u);if(off2!==off)u=guess-off2*6e4;return new Date(u)}
return {planets,angles,house,localToUtc,tzOffsetMin,lon,norm,BODIES};
}
const SIGNS=[
{n:'Bélier',g:'♈',el:0,mo:0,k:'élan, courage, spontanéité',m:"tu y mets de l'élan et de la franchise ; tu préfères agir vite plutôt que tergiverser.",
 sun:"Tu te sens vivant·e quand tu ouvres un chemin. Ton énergie vient de l'action, des défis et de la liberté de commencer.",
 moon:"Tu as besoin de bouger pour digérer tes émotions. Elles montent vite et retombent vite ; la frustration t'épuise plus que l'effort.",
 asc:"On te perçoit direct·e, énergique, parfois impatient·e. Tu abordes le monde en y allant, puis tu ajustes."},
{n:'Taureau',g:'♉',el:1,mo:1,k:'stabilité, sens du concret, sensualité',m:"tu y cherches la stabilité et le concret ; tu avances lentement mais sûrement, en savourant.",
 sun:"Tu te construis par la constance. Ce qui te nourrit : le tangible, le beau, ce qui dure.",
 moon:"Tu te rassures par le corps, le confort et les habitudes. Les changements brusques te déstabilisent ; le calme te répare.",
 asc:"On te perçoit posé·e, fiable, présent·e. Tu prends le temps d'observer avant de t'engager."},
{n:'Gémeaux',g:'♊',el:2,mo:2,k:'curiosité, souplesse, communication',m:"tu y apportes curiosité et mobilité ; tu as besoin de variété, d'échanges et de mots.",
 sun:"Tu t'épanouis en apprenant et en reliant les idées. L'ennui est ton vrai adversaire.",
 moon:"Tu as besoin de parler pour comprendre ce que tu ressens. Mettre des mots sur une émotion t'apaise.",
 asc:"On te perçoit vif·ve, drôle, curieux·se. Tu entres en contact par la conversation."},
{n:'Cancer',g:'♋',el:3,mo:0,k:'sensibilité, protection, mémoire',m:"tu y engages ta sensibilité ; tu protèges, tu te souviens, tu as besoin de te sentir en sécurité.",
 sun:"Ton énergie vient du lien et du soin. Tu brilles quand tu crées un lieu sûr, pour toi et pour les autres.",
 moon:"Ta Lune est chez elle ici : émotions riches, mémoire du cœur, besoin d'un nid. Tu ressens l'ambiance avant les mots.",
 asc:"On te perçoit doux·ce, attentif·ve, un peu réservé·e au début. Tu te protèges avant de t'ouvrir."},
{n:'Lion',g:'♌',el:0,mo:1,k:'générosité, créativité, rayonnement',m:"tu y mets du cœur et de la générosité ; tu as besoin de créer et d'être reconnu·e.",
 sun:"Tu as besoin d'exprimer qui tu es et d'être vu·e pour cela. Ta chaleur entraîne les autres.",
 moon:"Tu as besoin d'attention sincère et de reconnaissance. L'indifférence te blesse plus que la critique.",
 asc:"On te perçoit chaleureux·se, assuré·e, avec une présence. Tu entres dans une pièce et on le remarque."},
{n:'Vierge',g:'♍',el:1,mo:2,k:'précision, service, discernement',m:"tu y cherches la justesse ; tu analyses, tu améliores, tu veux être utile.",
 sun:"Tu te sens bien quand tu es utile et que les choses sont bien faites. Ton regard repère ce qui peut s'améliorer.",
 moon:"Tu te rassures en organisant. Le désordre et l'imprévu te rendent anxieux·se ; une routine claire te calme.",
 asc:"On te perçoit discret·e, attentif·ve, soigné·e. Tu observes les détails avant de te livrer."},
{n:'Balance',g:'♎',el:2,mo:0,k:'harmonie, relation, sens de la justice',m:"tu y cherches l'harmonie et l'équilibre ; tu penses en relation, avec tact.",
 sun:"Tu te découvres à travers l'autre. L'équité, la beauté et l'accord te donnent de l'énergie.",
 moon:"Tu as besoin de paix dans tes relations. Les conflits te pèsent ; tu peux t'oublier pour préserver l'harmonie.",
 asc:"On te perçoit aimable, élégant·e, diplomate. Tu cherches spontanément le terrain d'entente."},
{n:'Scorpion',g:'♏',el:3,mo:1,k:'intensité, profondeur, transformation',m:"tu y vas en profondeur ; intensité, loyauté, besoin de vérité et de transformation.",
 sun:"Tu vis tout intensément et tu ne te contentes pas de la surface. Tu te renforces en traversant les crises.",
 moon:"Tes émotions sont profondes et tu les gardes souvent pour toi. La confiance se gagne lentement, puis elle engage.",
 asc:"On te perçoit magnétique, réservé·e, difficile à lire. Tu sondes avant de te dévoiler."},
{n:'Sagittaire',g:'♐',el:0,mo:2,k:'enthousiasme, quête de sens, liberté',m:"tu y apportes enthousiasme et vision ; tu as besoin de sens, d'espace et d'horizons.",
 sun:"Tu as besoin d'un horizon et d'une raison d'avancer. Voyages, idées et convictions te portent.",
 moon:"Tu as besoin d'espace et d'optimisme. Te sentir enfermé·e te pèse ; une perspective te remet debout.",
 asc:"On te perçoit ouvert·e, jovial·e, franc·he. Tu abordes la vie comme une exploration."},
{n:'Capricorne',g:'♑',el:1,mo:0,k:'ambition, structure, persévérance',m:"tu y mets de la rigueur et de la patience ; tu construis sur la durée, avec ambition.",
 sun:"Tu te réalises en bâtissant quelque chose de solide. Tu gagnes en assurance avec le temps.",
 moon:"Tu contrôles tes émotions et tu te rassures en étant responsable. Tu as aussi le droit d'être porté·e.",
 asc:"On te perçoit sérieux·se, mature, maître de toi. Tu prends ta place pas à pas."},
{n:'Verseau',g:'♒',el:2,mo:1,k:'indépendance, originalité, collectif',m:"tu y apportes indépendance et originalité ; tu as besoin de liberté et d'idées neuves.",
 sun:"Tu te sens toi-même quand tu penses librement et sers une cause plus grande. Tu détonnes, et c'est une force.",
 moon:"Tu prends de la distance avec tes émotions pour les comprendre. Tu as besoin d'amitié et d'espace personnel.",
 asc:"On te perçoit original·e, amical·e, un peu insaisissable. Tu abordes les gens comme des égaux."},
{n:'Poissons',g:'♓',el:3,mo:2,k:'empathie, imagination, lâcher-prise',m:"tu y mets de l'empathie et de l'imagination ; tu ressens beaucoup, tu te laisses porter.",
 sun:"Tu es relié·e à quelque chose de plus vaste : l'art, le soin, le spirituel. Ta sensibilité est un instrument.",
 moon:"Tu absorbes les émotions des autres comme une éponge. La solitude, l'eau, la musique te rechargent.",
 asc:"On te perçoit doux·ce, rêveur·se, accueillant·e. Tu t'adaptes à l'ambiance sans t'en rendre compte."}];
const PL={Sun:{g:'☉',d:"ton identité, ce qui te donne de l'énergie et du sens"},Moon:{g:'☽',d:"tes besoins émotionnels, ce qui te rassure"},
Mercury:{g:'☿',d:"ta façon de penser, d'apprendre et de communiquer"},Venus:{g:'♀',d:"ta manière d'aimer, ce qui te plaît, tes valeurs"},
Mars:{g:'♂',d:"ton énergie d'action, ta façon de t'affirmer et de vivre la colère"},Jupiter:{g:'♃',d:"là où tu grandis, ta confiance, ta quête de sens"},
Saturn:{g:'♄',d:"tes responsabilités, tes peurs, ce que tu construis avec le temps"},Uranus:{g:'♅',d:"ton besoin de liberté et de rupture",slow:1},
Neptune:{g:'♆',d:"tes idéaux et ton imaginaire",slow:1},Pluto:{g:'♇',d:"tes transformations profondes",slow:1}};
const HOUSES=["ta personnalité et ta façon d'agir","ton argent, tes ressources, ta valeur personnelle","tes échanges, tes apprentissages, ton entourage proche","ta famille, ton foyer, tes racines","ta créativité, tes plaisirs, tes amours","ton quotidien, ton travail, ta santé au jour le jour","ton couple et tes associations","l'intimité, les crises, ce que tu partages","tes études, tes voyages, tes croyances","ta carrière, ta vocation, ton image publique","tes amitiés, tes projets, les collectifs","ta vie intérieure, ce qui reste caché, le repos"];
const ELS=[{n:'Feu',c:'--fire',hi:"Tu fonctionnes à l'élan et à l'enthousiasme : tu as besoin d'agir et d'y croire.",lo:"Le feu est discret : l'élan peut te manquer. Commencer petit, mais commencer, t'aidera."},
{n:'Terre',c:'--earth',hi:"Tu as les pieds sur terre : tu fais confiance au concret, au corps, aux résultats.",lo:"La terre est discrète : le concret peut te coûter. Une routine simple et des étapes visibles t'ancrent."},
{n:'Air',c:'--air',hi:"Tu penses en idées et en liens : comprendre, échanger et prendre du recul te nourrit.",lo:"L'air est discret : tu vis les choses avant de les penser. Écrire ou en parler t'aide à prendre du recul."},
{n:'Eau',c:'--water',hi:"Tu ressens d'abord : intuition, empathie et mémoire émotionnelle guident tes choix.",lo:"L'eau est discrète : tes émotions passent parfois au second plan. Te demander « qu'est-ce que je ressens ? » t'éclaire."}];
const MODES=[{n:'Cardinal',d:"tu aimes initier et lancer les choses"},{n:'Fixe',d:"tu tiens, tu approfondis, tu restes fidèle"},{n:'Mutable',d:"tu t'adaptes, tu fais circuler, tu changes de cap"}];
const ASP=[{a:0,n:'conjonction',t:"intensifie",h:0},{a:60,n:'sextile',t:"ouvre une petite porte à",h:1},{a:90,n:'carré',t:"met sous tension",h:-1},{a:120,n:'trigone',t:"soutient",h:1},{a:180,n:'opposition',t:"met face à face avec",h:-1}];
const TR={Sun:["ton énergie","Mets ta lumière sur un projet qui te tient à cœur.","Repère où tu forces et choisis une seule priorité."],
Moon:["ton humeur","Accorde-toi un moment de douceur et note ce qui te fait du bien.","Accueille l'émotion sans décider tout de suite."],
Mercury:["tes échanges","Envoie le message que tu repousses ; c'est un bon jour pour clarifier.","Relis avant d'envoyer et écoute jusqu'au bout."],
Venus:["tes relations et ton plaisir","Offre une attention sincère à quelqu'un, ou à toi.","Remarque ce que tu acceptes pour plaire."],
Mars:["ton énergie d'action","Lance la tâche que tu reportes : 20 minutes suffisent.","Dépense ton énergie en mouvement plutôt qu'en conflit."],
Jupiter:["ta confiance","Ose demander plus grand : une idée, une aide, un rêve.","Garde l'enthousiasme mais vérifie les promesses."],
Saturn:["tes limites et tes responsabilités","Pose une base solide : une décision, une structure, un engagement.","Ce qui pèse indique ce qui doit être réorganisé ; fais un pas."]};
const NATAL={Sun:"ton Soleil (ton identité)",Moon:"ta Lune (tes émotions)",Venus:"ta Vénus (tes liens)",Mars:"ton Mars (ton élan)",Mercury:"ton Mercure (ta pensée)",ASC:"ton Ascendant (ta façon d'aborder le monde)"};
const PHASES=['Nouvelle lune','Premier croissant','Premier quartier','Lune gibbeuse croissante','Pleine lune','Lune gibbeuse décroissante','Dernier quartier','Dernier croissant'];
const PHASE_TXT=["Moment pour poser une intention.","Moment pour se lancer doucement.","Moment pour décider et ajuster.","Moment pour persévérer.","Moment de clarté : ce qui était caché devient visible.","Moment pour partager ce que tu as compris.","Moment pour trier et lâcher.","Moment pour te reposer avant un nouveau cycle."];
const CITIES=[
['Paris',48.857,2.352,'Europe/Paris'],['Marseille',43.296,5.370,'Europe/Paris'],['Lyon',45.764,4.836,'Europe/Paris'],['Toulouse',43.605,1.444,'Europe/Paris'],['Nice',43.710,7.262,'Europe/Paris'],['Nantes',47.218,-1.554,'Europe/Paris'],['Strasbourg',48.573,7.752,'Europe/Paris'],['Montpellier',43.611,3.877,'Europe/Paris'],['Bordeaux',44.838,-0.579,'Europe/Paris'],['Lille',50.629,3.057,'Europe/Paris'],['Rennes',48.117,-1.678,'Europe/Paris'],['Reims',49.258,4.032,'Europe/Paris'],['Le Havre',49.494,0.108,'Europe/Paris'],['Saint-Étienne',45.440,4.387,'Europe/Paris'],['Toulon',43.124,5.928,'Europe/Paris'],['Grenoble',45.188,5.724,'Europe/Paris'],['Dijon',47.322,5.041,'Europe/Paris'],['Angers',47.478,-0.563,'Europe/Paris'],['Nîmes',43.837,4.360,'Europe/Paris'],['Clermont-Ferrand',45.778,3.087,'Europe/Paris'],['Limoges',45.834,1.261,'Europe/Paris'],['Tours',47.394,0.685,'Europe/Paris'],['Amiens',49.894,2.296,'Europe/Paris'],['Metz',49.120,6.176,'Europe/Paris'],['Besançon',47.238,6.024,'Europe/Paris'],['Perpignan',42.699,2.895,'Europe/Paris'],['Orléans',47.903,1.909,'Europe/Paris'],['Rouen',49.443,1.099,'Europe/Paris'],['Caen',49.183,-0.371,'Europe/Paris'],['Nancy',48.692,6.184,'Europe/Paris'],['Brest',48.390,-4.486,'Europe/Paris'],['Pau',43.295,-0.371,'Europe/Paris'],['Avignon',43.949,4.806,'Europe/Paris'],['Poitiers',46.580,0.340,'Europe/Paris'],['La Rochelle',46.160,-1.151,'Europe/Paris'],['Ajaccio',41.919,8.739,'Europe/Paris'],['Bastia',42.697,9.451,'Europe/Paris'],
['Fort-de-France',14.617,-61.059,'America/Martinique'],['Pointe-à-Pitre',16.241,-61.533,'America/Guadeloupe'],['Saint-Denis (La Réunion)',-20.882,55.450,'Indian/Reunion'],['Cayenne',4.922,-52.313,'America/Cayenne'],['Nouméa',-22.276,166.458,'Pacific/Noumea'],['Papeete',-17.535,-149.570,'Pacific/Tahiti'],['Mamoudzou',-12.781,45.228,'Indian/Mayotte'],
['Bruxelles',50.850,4.352,'Europe/Brussels'],['Liège',50.633,5.567,'Europe/Brussels'],['Namur',50.467,4.867,'Europe/Brussels'],['Charleroi',50.411,4.444,'Europe/Brussels'],['Genève',46.204,6.143,'Europe/Zurich'],['Lausanne',46.520,6.633,'Europe/Zurich'],['Zurich',47.377,8.541,'Europe/Zurich'],['Luxembourg',49.612,6.130,'Europe/Luxembourg'],['Monaco',43.738,7.424,'Europe/Monaco'],
['Montréal',45.502,-73.567,'America/Toronto'],['Québec',46.813,-71.208,'America/Toronto'],['Ottawa',45.421,-75.697,'America/Toronto'],['Toronto',43.653,-79.383,'America/Toronto'],['Vancouver',49.283,-123.121,'America/Vancouver'],
['Casablanca',33.573,-7.590,'Africa/Casablanca'],['Rabat',34.020,-6.842,'Africa/Casablanca'],['Marrakech',31.629,-7.981,'Africa/Casablanca'],['Alger',36.754,3.059,'Africa/Algiers'],['Oran',35.697,-0.633,'Africa/Algiers'],['Tunis',36.806,10.182,'Africa/Tunis'],['Dakar',14.716,-17.467,'Africa/Dakar'],['Abidjan',5.360,-4.008,'Africa/Abidjan'],['Bamako',12.639,-8.003,'Africa/Bamako'],['Kinshasa',-4.441,15.266,'Africa/Kinshasa'],['Douala',4.051,9.768,'Africa/Douala'],['Yaoundé',3.848,11.502,'Africa/Douala'],['Antananarivo',-18.879,47.508,'Indian/Antananarivo'],['Beyrouth',33.894,35.502,'Asia/Beirut'],
['Pékin',39.904,116.407,'Asia/Shanghai'],['Shanghai',31.230,121.474,'Asia/Shanghai'],['Canton (Guangzhou)',23.129,113.264,'Asia/Shanghai'],['Wenzhou',27.994,120.699,'Asia/Shanghai'],['Hong Kong',22.320,114.169,'Asia/Hong_Kong'],['Taipei',25.033,121.565,'Asia/Taipei'],['Tokyo',35.676,139.650,'Asia/Tokyo'],['Séoul',37.566,126.978,'Asia/Seoul'],['Hanoï',21.028,105.854,'Asia/Bangkok'],['Hô Chi Minh-Ville',10.823,106.630,'Asia/Ho_Chi_Minh'],['Phnom Penh',11.556,104.928,'Asia/Phnom_Penh'],['Bangkok',13.756,100.502,'Asia/Bangkok'],['Singapour',1.352,103.820,'Asia/Singapore'],['Mumbai',19.076,72.878,'Asia/Kolkata'],
['Londres',51.507,-0.128,'Europe/London'],['Berlin',52.520,13.405,'Europe/Berlin'],['Madrid',40.417,-3.704,'Europe/Madrid'],['Barcelone',41.385,2.173,'Europe/Madrid'],['Rome',41.903,12.496,'Europe/Rome'],['Milan',45.464,9.190,'Europe/Rome'],['Lisbonne',38.722,-9.139,'Europe/Lisbon'],['Amsterdam',52.368,4.904,'Europe/Amsterdam'],['New York',40.713,-74.006,'America/New_York'],['Los Angeles',34.052,-118.244,'America/Los_Angeles'],['Mexico',19.433,-99.133,'America/Mexico_City'],['São Paulo',-23.551,-46.633,'America/Sao_Paulo'],['Buenos Aires',-34.604,-58.382,'America/Argentina/Buenos_Aires'],['Sydney',-33.869,151.209,'Australia/Sydney']];
const C=makeCalc(Astronomy);
const sg=l=>SIGNS[Math.floor(l/30)];
function chart(p){
 const date=C.localToUtc(p.y,p.mo,p.d,p.h,p.mi,p.tz);
 const pls=C.planets(date);
 let moonR=null;
 if(!p.hasT){const a=C.lon('Moon',C.localToUtc(p.y,p.mo,p.d,0,0,p.tz)),b=C.lon('Moon',C.localToUtc(p.y,p.mo,p.d,23,59,p.tz));moonR=[C.norm(a),C.norm(b)]}
 const ang=(p.hasT&&p.place)?C.angles(date,p.place.lat,p.place.lon):null;
 if(ang)pls.forEach(q=>q.house=C.house(q.lon,ang.cusps));
 const el=[0,0,0,0],mo=[0,0,0];const add=(l,w)=>{const s=sg(l);el[s.el]+=w;mo[s.mo]+=w};
 pls.forEach(q=>add(q.lon,q.key==='Sun'||q.key==='Moon'?2:PL[q.key].slow?.5:1));if(ang)add(ang.asc,2);
 const tot=el.reduce((a,b)=>a+b,0);
 return {date,pls,moonR,moonSure:!moonR||sg(moonR[0])===sg(moonR[1]),ang,el:el.map(x=>x/tot),mo:mo.map(x=>x/tot),hasT:p.hasT,place:p.place};
}
function today(c,now){
 const tp=C.planets(now),tm=tp[1],ms=sg(tm.lon),ph=Math.floor(((Astronomy.MoonPhase(now)+22.5)%360)/45);
 const natal=[];for(const p of c.pls)if(NATAL[p.key]&&!(p.key==='Moon'&&!c.moonSure))natal.push({k:p.key,l:p.lon});
 if(c.ang)natal.push({k:'ASC',l:c.ang.asc});
 const W_={Moon:1,Sun:2,Mercury:1.5,Venus:1.5,Mars:2,Jupiter:2.5,Saturn:3},ORB={Moon:4,Jupiter:1.5,Saturn:1.5};
 const hits=[];
 for(const t of tp){if(!W_[t.key])continue;const orb=ORB[t.key]||2;
  for(const n of natal){const d=Math.abs(((t.lon-n.l+540)%360)-180);
   for(const a of ASP){const e=Math.abs(d-a.a);if(e<=orb)hits.push({t,n,a,e,score:W_[t.key]*(1-e/orb*.7)})}}}
 hits.sort((a,b)=>b.score-a.score);
 const h=hits[0];const harm=h?(h.a.h>0||(h.a.h===0&&!['Saturn','Mars'].includes(h.t.key))):true;
 const trn={Sun:'Le Soleil',Moon:'La Lune',Mercury:'Mercure',Venus:'Vénus',Mars:'Mars',Jupiter:'Jupiter',Saturn:'Saturne'};
 return {ms,ph,hits:hits.slice(0,4),top:h,trn,
  intent:h?`${TR[h.t.key][0].charAt(0).toUpperCase()+TR[h.t.key][0].slice(1)} ${h.a.t} ${NATAL[h.n.k]}.`:null,
  action:h?TR[h.t.key][harm?1:2]:null,
  energy:['de feu, d’élan','de terre, d’ancrage','d’air, d’échange','d’eau, de ressenti'][ms.el]};
}
return {C,SIGNS,PL,HOUSES,ELS,MODES,ASP,TR,NATAL,PHASES,PHASE_TXT,CITIES,sg,chart,today};

})();
/* ===ZODIAQUE CHINOIS=== */
const ZOD=(()=>{
const m12=(a,n)=>((a%n)+n)%n;
const ANI=[
 {n:'Rat',q:'vivacité, débrouillardise, sociabilité, sens des opportunités',r:'l’inquiétude et la tendance à tout garder « au cas où »',t:{cur:.3,soc:.3,org:.2}},
 {n:'Buffle',q:'patience, fiabilité, endurance, goût du travail bien fait',r:'l’entêtement et la difficulté à lâcher prise',t:{per:.6,org:.4,soc:-.3}},
 {n:'Tigre',q:'courage, indépendance, passion, instinct protecteur',r:'l’impulsivité et l’impatience face aux règles',t:{ini:.5,aff:.4,aut:.3}},
 {n:'Lapin',q:'douceur, diplomatie, raffinement, sens de l’harmonie',r:'l’évitement des conflits et la prudence excessive',t:{coo:.5,sen:.3,aff:-.3}},
 {n:'Dragon',q:'charisme, ambition, énergie, vision',r:'l’exigence envers soi et les autres, le besoin d’être admiré·e',t:{aff:.5,mot:.4,soc:.3}},
 {n:'Serpent',q:'réflexion, intuition, élégance, discrétion',r:'la méfiance et la tendance à tout garder pour soi',t:{dec:.4,soc:-.3,cur:.2}},
 {n:'Cheval',q:'liberté, enthousiasme, franchise, goût du mouvement',r:'la dispersion et la difficulté à s’engager dans la durée',t:{aut:.5,ini:.4,per:-.3}},
 {n:'Chèvre',q:'sensibilité, créativité, bienveillance, besoin d’harmonie',r:'l’inquiétude et le besoin d’être rassuré·e',t:{sen:.4,coo:.4,sec:.3}},
 {n:'Singe',q:'curiosité, inventivité, humour, adaptabilité',r:'l’agitation et l’ennui qui arrive vite',t:{cur:.5,soc:.4,per:-.3}},
 {n:'Coq',q:'organisation, franchise, rigueur, soin du détail',r:'le perfectionnisme et l’esprit critique',t:{org:.5,aff:.3,dec:-.3}},
 {n:'Chien',q:'loyauté, sens de la justice, honnêteté, protection des siens',r:'l’anxiété et le pessimisme',t:{coo:.4,sec:.3,mot:-.3}},
 {n:'Cochon',q:'générosité, chaleur, sincérité, art de vivre',r:'la naïveté et la difficulté à dire non',t:{coo:.5,soc:.3,org:-.2}}];
const ELT=[{cur:.3,coo:.2},{ini:.3,soc:.3},{per:.3,sec:.2},{org:.3,aff:.3},{dec:.3,sen:.2}];
const ELN=['Bois','Feu','Terre','Métal','Eau'];
const TRINE=[[0,4,8],[1,5,9],[2,6,10],[3,7,11]],SECRET=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],HARM=[[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]];
const has=(L,a,b)=>L.some(g=>g.includes(a)&&g.includes(b));
function rel(a,b){if(a===b)return'same';if(has(TRINE,a,b))return'trine';if(has(SECRET,a,b))return'secret';if(m12(a-b,12)===6)return'clash';if(has(HARM,a,b))return'harm';return'neutral'}
const YEAR={same:['Année de ton animal','Traditionnellement, l’année de son propre animal (Ben Ming Nian) invite à revenir à l’essentiel ; on y porte un peu de rouge. Lis-la comme une année de bilan et de recentrage.'],
 trine:['Année alliée','Ton animal et celui de l’année font partie du même trio d’harmonie : un bon terrain pour avancer sur tes projets.'],
 secret:['Année amie','Ton animal et celui de l’année sont « amis secrets » : un soutien discret t’accompagne.'],
 clash:['Année de mouvement','Ton animal fait face à celui de l’année. On la lit comme une année de changement : bonne pour bouger ce qui stagne, sans tout changer à la fois.'],
 harm:['Année de petits frottements','Des malentendus légers sont possibles : mise sur la clarté dans tes échanges.'],
 neutral:['Année neutre','Ni alliée ni opposée : c’est toi qui donnes le ton.']};
const DAYR={same:'jour de ton animal : bon pour t’affirmer',trine:'jour allié : bon pour avancer',secret:'jour ami : un soutien discret',clash:'jour en face de ton animal : reste souple',harm:'jour de petits frottements : sois clair·e',neutral:'jour neutre pour ton animal'};
function bjDay(ms){const b=new Date(ms+8*36e5);return Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate())-8*36e5}
function lunarNY(y){const sol=bjDay(WX.termTime(270,Date.UTC(y-1,11,21)));let t=Astronomy.SearchMoonPhase(0,new Date(sol-31*864e5),40);let m11=bjDay(t.date.getTime());
 for(;;){const n=Astronomy.SearchMoonPhase(0,new Date(t.date.getTime()+864e5),40);if(bjDay(n.date.getTime())>sol)break;t=n;m11=bjDay(n.date.getTime())}
 let nm=t;for(let i=0;i<(y===2034?3:2);i++)nm=Astronomy.SearchMoonPhase(0,new Date(nm.date.getTime()+864e5),40);return bjDay(nm.date.getTime())}
function liChun(y){return WX.termTime(315,Date.UTC(y,1,4))}
function yearOf(ms,school){const gy=new Date(ms+8*36e5).getUTCFullYear();return school==='ny'?(ms<lunarNY(gy)?gy-1:gy):(ms<liChun(gy)?gy-1:gy)}
function sign(ms,school){const y=yearOf(ms,school),o=yearOf(ms,school==='ny'?'lc':'ny');const mk=y=>({y,a:m12(y-4,12),s:m12(y-4,10)});return {...mk(y),school,alt:o!==y?mk(o):null}}
function friends(a){const tr=TRINE.find(g=>g.includes(a)).filter(x=>x!==a),se=SECRET.find(p=>p.includes(a)).find(x=>x!==a),cl=m12(a+6,12),hm=HARM.find(p=>p.includes(a)).find(x=>x!==a);return {tr,se,cl,hm}}
const deEl=e=>(e===4?'d’':'de ')+ELN[e];
return {deEl,ANI,ELT,ELN,rel,YEAR,DAYR,sign,friends,lunarNY,liChun};
})();

/* ===CROISEMENT=== */
const TRAITS=[
 {k:'soc',n:'Énergie sociale',neg:'Se ressource seul·e',pos:'Se ressource avec les autres',
  nP:'Tu recharges tes batteries dans le calme, loin des sollicitations.',pP:'Tu recharges tes batteries au contact des autres, dans l’échange.',
  nA:'Après une journée chargée, bloque 30 minutes sans sollicitation avant de répondre aux messages.',pA:'Cette semaine, propose un moment partagé à quelqu’un que tu n’as pas vu depuis longtemps.'},
 {k:'ini',n:'Initiative',neg:'Réfléchit avant d’agir',pos:'Lance et agit vite',
  nP:'Tu prends le temps de mûrir avant de te lancer.',pP:'Tu as de l’élan : tu préfères commencer et ajuster en route.',
  nA:'Pour une décision en attente, fixe-toi une date limite et une seule première étape.',pA:'Avant de lancer quelque chose de neuf, écris en trois lignes ce que tu veux obtenir et ce que tu laisses de côté.'},
 {k:'sen',n:'Sensibilité',neg:'Stable, peu affecté·e',pos:'Ressent fort, réagit vite',
  nP:'Tu gardes ton calme quand ça bouge : les émotions te traversent sans te submerger.',pP:'Tu ressens fort et vite : ta sensibilité est un radar, qui demande aussi des pauses.',
  nA:'Une fois par jour, demande-toi « qu’est-ce que je ressens, là ? » et note un mot.',pA:'Quand une émotion monte, nomme-la à voix basse et attends 90 secondes avant de répondre.'},
 {k:'sec',n:'Sécurité affective',neg:'Serein·e dans le lien',pos:'A besoin d’être rassuré·e',
  nP:'Tu vis tes liens avec sérénité, sans avoir besoin de preuves constantes.',pP:'Tu as besoin de sentir le lien solide : la réassurance compte pour toi.',
  nA:'Dis à un proche, en une phrase, ce que sa présence t’apporte.',pA:'Quand le doute monte dans une relation, écris le fait observé, puis l’histoire que tu te racontes : sépare les deux.'},
 {k:'aut',n:'Autonomie',neg:'À l’aise dans la proximité',pos:'Protège son espace',
  nP:'Tu es à l’aise dans la proximité et le partage du quotidien.',pP:'Tu as besoin d’espace à toi pour rester bien dans le lien.',
  nA:'Garde chaque semaine un moment qui n’appartient qu’à toi, même dans une vie très partagée.',pA:'Annonce ton besoin d’espace avant d’en manquer : « j’ai besoin d’une heure, je reviens après ».'},
 {k:'coo',n:'Coopération',neg:'Direct·e, compétitif·ve',pos:'Conciliant·e, chaleureux·se',
  nP:'Tu dis les choses franchement et tu n’as pas peur de la confrontation.',pP:'Tu cherches l’accord et la chaleur : on se sent bien avec toi.',
  nA:'Dans ta prochaine discussion tendue, reformule le point de vue de l’autre avant de donner le tien.',pA:'Cette semaine, dis non à une demande qui ne te convient pas, simplement, sans te justifier longuement.'},
 {k:'aff',n:'Affirmation de soi',neg:'Discret·ète, suit',pos:'Prend sa place, dirige',
  nP:'Tu préfères la discrétion et tu laisses volontiers la place aux autres.',pP:'Tu prends ta place et tu n’hésites pas à mener.',
  nA:'En réunion ou en famille, donne ton avis une fois, au début, avant que tout soit décidé.',pA:'Pose une question ouverte à quelqu’un de plus discret et écoute la réponse jusqu’au bout.'},
 {k:'cur',n:'Curiosité',neg:'Concret·ète, attaché·e au connu',pos:'Attiré·e par la nouveauté',
  nP:'Tu fais confiance à ce qui a fait ses preuves et tu aimes le concret.',pP:'La nouveauté t’attire : idées, lieux, personnes, tu as besoin d’apprendre.',
  nA:'Essaie une seule petite nouveauté cette semaine : un trajet, un plat, un livre.',pA:'Choisis une seule piste parmi tes envies du moment et donne-lui 20 minutes par jour pendant une semaine.'},
 {k:'dec',n:'Style de décision',neg:'Analyse, logique',pos:'Intuition, ressenti',
  nP:'Tu décides en analysant : tu as besoin de comprendre avant de choisir.',pP:'Tu décides au ressenti : ta première impression compte beaucoup.',
  nA:'Pour ta prochaine décision, note aussi ton ressenti en un mot, à côté de la liste des pour et des contre.',pA:'Pour ta prochaine décision, note ta première impression, puis vérifie-la avec deux faits concrets.'},
 {k:'org',n:'Organisation',neg:'Spontané·e, flexible',pos:'Méthodique, discipliné·e',
  nP:'Tu fonctionnes à la souplesse et tu t’adaptes à l’imprévu.',pP:'Tu aimes l’ordre et la méthode : un plan clair te rassure.',
  nA:'Choisis une seule routine de 5 minutes, le soir, pour préparer le lendemain.',pA:'Laisse un créneau vide dans ta semaine, sans plan, et observe ce qui en sort.'},
 {k:'per',n:'Persévérance',neg:'Change de cap facilement',pos:'Tient dans la durée',
  nP:'Tu sais changer de cap quand quelque chose ne te convient plus.',pP:'Tu tiens dans la durée : une fois engagé·e, tu vas au bout.',
  nA:'Choisis un engagement minuscule et tiens-le sept jours d’affilée.',pA:'Fais le point sur un engagement que tu tiens par habitude : te nourrit-il encore ?'},
 {k:'mot',n:'Moteur principal',neg:'Sécurité, appartenance',pos:'Accomplissement, reconnaissance',
  nP:'Ce qui te fait avancer : te sentir en sécurité et à ta place parmi les tiens.',pP:'Ce qui te fait avancer : réaliser, réussir, voir le résultat de tes efforts.',
  nA:'Écris ce qui te donnerait un sentiment de sécurité dans ta vie actuelle, puis un petit pas vers ça.',pA:'Note trois choses que tu as accomplies ce mois-ci, même petites, avant de viser la suivante.'}];
const METH=[{k:'astro',n:'Astrologie occidentale',s:'ton thème astral',w:.25,c:'var(--astro)'},{k:'bazi',n:'BaZi',s:'ton BaZi',w:.15,c:'var(--bazi)'},{k:'zod',n:'Zodiaque chinois',s:'ton signe chinois',w:.15,c:'var(--zod)'},{k:'num',n:'Numérologie',s:'ta numérologie',w:.1,c:'var(--num)'}];
function vec(){const o={};return {add(t,x,l){if(!x)return;const e=o[t]||(o[t]={v:0,src:[]});e.v+=x;e.src.push([l,x])},out(){for(const k in o)o[k].v=Math.max(-1,Math.min(1,o[k].v));return o}}}
const addT=(V,T,f,l)=>{for(const k in T)V.add(k,T[k]*f,l)};
const A_EL=[{ini:.6,soc:.4,aff:.4},{org:.5,per:.5,cur:-.3},{cur:.5,soc:.4,dec:-.3},{sen:.6,dec:.5,soc:-.3}];
const A_MO=[{ini:.4,aff:.2},{per:.5,org:.2},{per:-.3,cur:.3}];
const A_SUN=[{ini:.4,aut:.2},{per:.3,sec:.2},{cur:.4,soc:.2},{sec:.4,mot:-.3},{aff:.4,mot:.3},{org:.4,dec:-.2},{coo:.4,soc:.2},{per:.3,sen:.3},{cur:.4,aut:.2},{mot:.4,org:.3},{aut:.4,cur:.2},{sen:.3,dec:.3}];
const A_MOON=[{ini:.2},{per:.2,org:.1},{aut:.3,dec:-.1},{sen:.3,sec:.3}];
const W_DM=[{cur:.4,ini:.3,coo:.2,org:.2},{soc:.5,ini:.4,sen:.3},{per:.4,coo:.4,mot:-.3,org:.2},{org:.5,aff:.4,dec:-.4,mot:.2},{dec:.5,sen:.3,soc:-.3,cur:.3}];
const N_T={1:{ini:.6,aff:.6,aut:.4},2:{coo:.6,sen:.4,aff:-.3},3:{soc:.5,cur:.3,per:-.2},4:{org:.6,per:.5,cur:-.2},5:{cur:.6,aut:.4,per:-.4},6:{coo:.5,sec:.3,mot:-.4},7:{soc:-.5,cur:.5,dec:-.3,aut:.3},8:{mot:.7,org:.4,aff:.4},9:{coo:.4,sen:.3,cur:.3},
 11:{coo:.5,sen:.5,dec:.4},22:{org:.5,per:.4,mot:.5},33:{coo:.6,sen:.4,sec:.2}};
const pct=x=>Math.round(x*100);
function astroVec(c){const V=vec(),S=ASTRO.SIGNS,sg=ASTRO.sg,EN=['feu','terre','air','eau'],ED=['de feu','de terre','d’air','d’eau'],MN=['cardinal','fixe','mutable'];
 c.el.forEach((x,e)=>{const d=(x-.25)*2.5;if(Math.abs(d)>=.1)addT(V,A_EL[e],d,d>0?`dominante ${EN[e]} (${pct(x)} %)`:`peu ${ED[e]} (${pct(x)} %)`)});
 c.mo.forEach((x,e)=>{const d=(x-1/3)*2.5;if(d>=.1)addT(V,A_MO[e],d,`mode ${MN[e]} (${pct(x)} %)`)});
 const sun=c.pls[0],moon=c.pls[1];addT(V,A_SUN[Math.floor(sun.lon/30)],1,`Soleil en ${sg(sun.lon).n}`);
 if(c.moonSure)addT(V,A_MOON[sg(moon.lon).el],1,`Lune en ${sg(moon.lon).n}`);
 if(c.ang)addT(V,A_SUN[Math.floor(c.ang.asc/30)],.5,`Ascendant ${sg(c.ang.asc).n}`);
 const ma=c.pls[4],ve=c.pls[3];if([0,4,7,8,9].includes(Math.floor(ma.lon/30)))V.add('aff',.2,`Mars en ${sg(ma.lon).n}`);
 if([1,6,11].includes(Math.floor(ve.lon/30)))V.add('coo',.2,`Vénus en ${sg(ve.lon).n}`);
 return V.out()}
function baziVec(N){const V=vec(),dm=N.st.dm,EN=WX.ELD.map(x=>x.n.toLowerCase()),yy=WX.YIN(N.P[2].s);
 addT(V,W_DM[dm],1,`élément maître ${EN[dm]} ${yy}`);
 addT(V,yy==='yang'?{ini:.2,soc:.1}:{sen:.2,ini:-.1},1,`maître ${yy}`);
 addT(V,N.st.strong?{aff:.3,aut:.2}:{coo:.2,sec:.2},1,N.st.strong?`maître bien soutenu (${pct(N.st.sup)} %)`:`maître peu soutenu (${pct(N.st.sup)} %)`);
 N.bal.forEach((x,e)=>{const d=(x-.2)*2.5;if(Math.abs(d)>=.15)addT(V,W_DM[e],d*.5,d>0?`beaucoup de ${EN[e]} (${pct(x)} %)`:`peu de ${EN[e]} (${pct(x)} %)`)});
 return V.out()}
function zodVec(z){const V=vec(),a=ZOD.ANI[z.a],e=WX.stemEl(z.s);addT(V,a.t,1,`année du ${a.n}`);addT(V,ZOD.ELT[e],1,`${ZOD.ELN[e]} de l’année`);return V.out()}
function numVec(o){const V=vec(),f=n=>N_T[n]||N_T[NUM.base(n)];addT(V,f(o.lp),1,`chemin de vie ${NUM.fmt(o.lp)}`);addT(V,f(o.ex),.6,`expression ${NUM.fmt(o.ex)}`);addT(V,f(o.so),.4,`nombre intime ${NUM.fmt(o.so)}`);return V.out()}
function cross(V,avail){return TRAITS.map(t=>{const ms=METH.filter(m=>avail.includes(m.k)).map(m=>{const e=V[m.k][t.k];return {m,v:e?e.v:0,src:e?e.src.slice().sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])):[]}});
 let nu=0,de=0;ms.forEach(x=>{const c=Math.min(1,Math.abs(x.v)/.4);nu+=x.m.w*c*x.v;de+=x.m.w*c});const score=de?nu/de:0,sg=Math.sign(score);
 const net=ms.filter(x=>Math.abs(x.v)>=.2),agree=net.filter(x=>Math.sign(x.v)===sg),opp=net.filter(x=>Math.sign(x.v)!==sg),s=x=>Math.min(1,Math.abs(x.v)/.5);
 const idx=Math.max(0,Math.round(100*(agree.reduce((a,x)=>a+s(x),0)-opp.reduce((a,x)=>a+s(x),0))/ms.length));
 const tension=opp.some(x=>Math.abs(x.v)>=.3)&&agree.some(x=>Math.abs(x.v)>=.3);
 return {t,ms,score,agree,opp,idx,tension,pos:score>=0}})}

