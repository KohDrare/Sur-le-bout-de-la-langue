/* Les trois joueurs : pantins dessinés derrière leur pupitre, avec une animation de buzz chacun. */
const PERSOS=[{id:'jnoun',nom:'Le Jnoun'},{id:'nateh',nom:'Nateh'},{id:'carlo',nom:'Carlo'}];
const ACTEURS=(()=>{
const EC=2.2,X0=360,Y0=190,LA=624,HA=430,TAU=Math.PI*2;            // zone du plateau redessinée, en unités du décor (1344 x 756)
const c=document.createElement('canvas');c.width=LA*EC|0;c.height=HA*EC|0;const x=c.getContext('2d'),t=document.createElement('canvas');t.width=563;t.height=470;const tx=t.getContext('2d');
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* repères dans l'image d'origine (1024 x 1536) */
const D=[{px:470,cou:[505,470],bouche:[503,362,48],yeux:[[452,257,28],[553,257,28]],oreilles:[[372,320],[640,320]],peau:'#dda083'},
{px:671,cou:[508,530],bouche:[508,436,68],yeux:[[432,297,34],[572,294,34]],oreilles:[[335,370],[675,370]],main:[398,800],peau:'#d99a68'},
{px:873,cou:[535,520],bouche:[523,410,58],yeux:[[427,275,34],[566,257,34]],oreilles:[[335,360],[690,325]],main:[395,690],peau:'#cf8a55'}];
const PIED=592,T=270/1536,K=.55;                                       // taille d'un personnage : 270 unités de haut
D.forEach((d,i)=>{for(const k of ['corps','tete','main']){if(k==='main'&&!d.main)continue;const im=new Image();im.src=`img/perso-${PERSOS[i].id}-${k}.webp`;d[k+'I']=im}});
const A=D.map((_,i)=>({n:'',t0:0,base:'repos',vers:0,chaud:0,clin:2+i}));let P=[],mtn=0,av=0,presse=0;
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),e2=v=>1-(1-lim(v))**3,rebond=v=>{v=lim(v);return 1-Math.pow(2,-9*v)*Math.cos(v*13)},R=(a,b)=>a+Math.random()*(b-a);
const jouer=(i,n,delai=0)=>{if(i<0||i>2)return;A[i].n=n;A[i].t0=mtn+delai;A[i].vu={}};
const part=o=>{if(P.length<260&&!calme)P.push({v:0,...o})};
const une=(a,k,u,f)=>{if(u>=0&&!a.vu[k]){a.vu[k]=1;f()}};
/* un nuage, une étincelle, une étoile */
const nuage=(X,Y,n,cl,f=1,av=0)=>{for(let j=0;j<n;j++)part({g:'nuage',x:X+R(-22,22),y:Y+R(-16,16),vx:R(-40,40)*f,vy:R(-70,-8)*f,r:R(8,19),d:R(.5,1.1),c:cl,av})};
const eclats=(X,Y,n,cl)=>{for(let j=0;j<n;j++){const a=R(0,TAU),v=R(50,170);part({g:'etoile',x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,gr:190,r:R(3,7),d:R(.6,1.2),c:cl[j%cl.length],av:1})}};
const lueur=(X,Y,r,cl)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,cl);g.addColorStop(1,cl.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)};
const branche=(X,Y,r,a)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle='#fff';x.beginPath();for(let j=0;j<8;j++){const q=j%2?r*.13:r;x.lineTo(Math.cos(j*TAU/8)*q,Math.sin(j*TAU/8)*q)}x.fill();x.restore()};

function pose(i,dt){const a=A[i],d=D[i],u=mtn-a.t0,s=mtn+i*1.7;
 const p={x:0,y:0,sx:1,sy:1+Math.sin(s*2.1)*.008,r:0,tr:Math.sin(s*1.1)*.035,ty:Math.sin(s*2.1)*2,ts:1,m:Math.sin(s*1.6)*.06,rouge:a.chaud*.3,bouche:0,feu:0,on:1,yeux:0,lun:-1,ec:0,lait:-1};
 const X=d.px,Yt=PIED-(1536-d.bouche[1])*T;
 if(a.base==='chrono'){p.tr+=Math.sin(s*(3+presse*7))*(.03+presse*.05);p.y-=Math.abs(Math.sin(s*(3+presse*7)))*presse*4;p.x+=Math.sin(s*31)*presse*.9}
 if(a.base==='ecoute'){p.tr+=a.vers*.13}
 if(a.base==='triste'){p.tr+=.1;p.ty+=10}
 if(a.base==='absent')p.on=0;
 if(u<0)return p;
 switch(a.n){
 case 'entree':{const q=rebond(u/.9);p.y=(1-q)*190;p.sy*=1+Math.sin(lim(u/.9)*9)*.06*(1-lim(u/.9));une(a,'n',u,()=>nuage(X,470,9,'255,190,90'));if(u>1.1)a.n='';break}
 case 'buzz':
  if(i===0){ /* Le Jnoun : il part en fumée et ressort comme un génie */
   une(a,'f',u,()=>nuage(X,430,26,'70,150,255',1.1,1));
   if(u<.3){const q=u/.3;p.sx=1-q*.85;p.sy=1+q*.3;p.on=1-q*q}
   else if(u<1.15){const q=(u-.3)/.85,z=rebond(q);p.y=(1-e2(q*1.3))*170-14*lim(z)-(z-lim(z))*30;p.sx=Math.max(.12,Math.abs(Math.cos((1-e2(q))*TAU*1.5)));p.sy=1+(1-e2(q))*.16;p.on=lim(q*6);une(a,'g',u-.42,()=>nuage(X,460,22,'60,120,255',1.3))}
   else{p.y=-14+Math.sin(u*2.6)*5;p.r=Math.sin(u*2)*.035;p.tr=Math.sin(u*2+.8)*.07}
   p.yeux=lim((u-.5)*3)*(.75+.25*Math.sin(u*11));p.ec=lim((u-.3)*2);
   if(u>.3&&Math.random()<dt*22)part({g:'nuage',x:X+R(-34,34),y:488,vx:R(-14,14),vy:R(-52,-22),r:R(7,14),d:R(.7,1.3),c:Math.random()<.5?'80,170,255':'50,90,230'});
  }else if(i===1){ /* Nateh : salto vrillé, shaka et sourire qui brille */
   if(u<.18)p.sy=1-u/.18*.16;
   else if(u<.95){const q=(u-.18)/.77;p.y=-Math.sin(q*Math.PI)*36;p.sx=Math.cos(e2(q)*TAU*2);if(Math.abs(p.sx)<.08)p.sx=.08;p.sy=1.05}
   else{const q=u-.95;p.sy=1-Math.exp(-q*9)*Math.cos(q*26)*.15;const w=q%1.8,g=w<1?Math.sin(w*Math.PI):0;p.m=Math.sin(u*27)*.34*g;p.tr=-.07*g+Math.sin(u*3)*.04;p.r=Math.sin(u*3)*.02;p.ondes=w<1.1?w/1.1:-1;const b=(q-.25)%1.8;p.brille=q>.25&&b<.6?Math.sin(b/.6*Math.PI):0;une(a,'e',q,()=>eclats(X,430,16,['#ffd34d','#fff3b0','#ff9a1f']))}
  }else{ /* Carlo : les lunettes tombent du ciel, il hoche la tête */
   p.r=-.09*e2(u/.4);p.x=-4*e2(u/.4);p.lun=lim((u-.25)/.75);const q=u-1;
   if(q<0)p.tr=.05*e2(u/.5);else{une(a,'c',q,()=>eclats(X-4,372,14,['#fff','#ffd34d','#ff7a3a']));const h=Math.max(0,Math.sin(q*TAU*1.05));p.ty+=h*9;p.tr=-.05+h*.09;p.y=h*3;p.brille=q%1.9<.55?Math.sin(q%1.9/.55*Math.PI):0}
   p.m=Math.sin(u*6.5)*.2;p.lignes=lim(1.2-u*.55);
  }break;
 case 'bon':{const q=u/.52,j=Math.floor(q),h=j<4?Math.sin((q%1)*Math.PI)*(34-j*7):0;p.y=-h;p.sy=1+(h>4?.05:-.05*Math.exp(-(q%1)*9));p.tr=Math.sin(u*11)*.11*lim(2.6-u);p.m=Math.sin(u*20)*.3*lim(2.4-u);p.r=Math.sin(q*Math.PI)*.05*lim(2.2-u);une(a,'e',u,()=>eclats(X,400,30,['#ffd34d','#fff3b0','#ff9a1f','#ff4a3a']));une(a,'e2',u-.55,()=>eclats(X,390,18,['#ffd34d','#fff']));if(u>2.6)a.n='';break}
 case 'feu':{const q=lim(u/.35),z=lim((3-u)/.5),k=q*z;p.rouge=Math.max(p.rouge,k*.85);p.bouche=k;p.x=Math.sin(u*47)*1.8*k;p.tr=Math.sin(u*9)*.09*k;p.ty-=6*k;p.y=-Math.abs(Math.sin(u*9))*7*k;p.m=Math.sin(u*25)*.25*k;p.feu=k;
  if(k>.4&&Math.random()<dt*34){const o=d.oreilles[Math.random()<.5?0:1],g=o===d.oreilles[0]?-1:1;part({g:'nuage',x:X+(o[0]-512)*T,y:PIED-(1536-o[1])*T+p.y,vx:g*R(50,95),vy:R(-34,-8),r:R(4,8),d:R(.4,.75),c:'255,245,235',av:1})}if(u>3)a.n='';break}
 case 'croque':{const k=lim((1.7-u)/.3);const m=Math.sin(u*22);p.ts=1+m*.03*k;p.ty+=m*4*k;p.bouche=k*Math.max(0,m)*.45;p.tr=Math.sin(u*5)*.04;p.rouge=Math.max(p.rouge,lim((u-.6)*.8)*(.2+a.chaud*.6));if(u>1.7){a.n=a.fort?'feu':'';a.t0=mtn;a.vu={}}break}
 case 'lait':p.lait=lim(u/.4)*lim((2-u)/.35);p.tr=-.13*p.lait;p.ty-=5*p.lait;if(u>2)a.n='';break;
 case 'dehors':{const q=u-.75;p.rouge=.3;if(q<0){p.x=Math.sin(u*52)*2.4;p.y=-lim(u*4)*14;p.m=Math.sin(u*40)*.4}else{p.y=-14+q*q*620;p.r=q*2.2;p.sx=1-q*.2;une(a,'t',q,()=>nuage(X,470,24,'255,120,50',1.2,1));if(q>.75){a.n='';a.base='absent';p.on=0}}break}
 }return p}

function image(d,k){const m=d[k+'I'];return m&&m.complete&&m.naturalWidth?m:null}
function tete(d,p,i){const m=image(d,'tete');if(!m)return null;tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='source-over';tx.clearRect(0,0,563,470);tx.drawImage(m,0,0);tx.scale(K,K);
 const [bx,by,bl]=d.bouche;tx.globalCompositeOperation='source-atop';
 if(p.rouge>.02){const g=tx.createRadialGradient(bx,by-60,20,bx,by-60,215);g.addColorStop(0,`rgba(255,22,0,${p.rouge*.62})`);g.addColorStop(1,'rgba(255,22,0,0)');tx.fillStyle=g;tx.fillRect(0,0,1024,850)}
 const f=(mtn+i*1.3)%(3.4+i*.7);if(f<.13&&!p.yeux&&p.lun<.9)for(const [X,Y,r] of d.yeux){tx.fillStyle=d.peau;tx.beginPath();tx.ellipse(X,Y,r*1.06,r*.74,0,0,TAU);tx.fill();tx.strokeStyle='#2a1510';tx.lineWidth=5;tx.beginPath();tx.arc(X,Y-r*.5,r*1.15,Math.PI*.25,Math.PI*.75);tx.stroke()}
 if(p.yeux>.02){tx.globalCompositeOperation='lighter';for(const [X,Y,r] of d.yeux){const g=tx.createRadialGradient(X,Y,0,X,Y,r*2.6);g.addColorStop(0,`rgba(190,245,255,${p.yeux})`);g.addColorStop(.3,`rgba(40,170,255,${p.yeux*.8})`);g.addColorStop(1,'rgba(20,90,255,0)');tx.fillStyle=g;tx.fillRect(X-r*3,Y-r*3,r*6,r*6)}}
 tx.globalCompositeOperation='source-over';
 if(p.bouche>.04){const b=p.bouche,h=bl*1.05*b;tx.fillStyle='#43060a';tx.strokeStyle='#8e2a22';tx.lineWidth=7;tx.beginPath();tx.ellipse(bx,by+h*.35,bl*.86,h+5,0,0,TAU);tx.fill();tx.stroke();tx.save();tx.clip();tx.fillStyle='#fff6ea';tx.fillRect(bx-bl,by-h*.85,bl*2,h*.42);tx.restore();
  if(p.feu>.1){const L=bl*1.55*p.feu,ag=Math.sin(mtn*17)*7,g=tx.createLinearGradient(0,by,0,by+L);g.addColorStop(0,'#c41a28');g.addColorStop(1,'#ff5a55');tx.fillStyle=g;tx.beginPath();tx.moveTo(bx-bl*.45,by+h*.2);tx.quadraticCurveTo(bx-bl*.55+ag,by+L*1.25,bx+ag,by+L*1.25);tx.quadraticCurveTo(bx+bl*.55+ag,by+L*1.25,bx+bl*.45,by+h*.2);tx.fill();tx.strokeStyle='#a5101f';tx.lineWidth=4;tx.beginPath();tx.moveTo(bx,by+h*.35);tx.lineTo(bx+ag*.7,by+L*.95);tx.stroke()}}
 if(p.lun>=0){const [[ax,ay,r],[cx,cy]]=d.yeux,an=Math.atan2(cy-ay,cx-ax),y=-(1-p.lun)*430;tx.save();tx.translate((ax+cx)/2,(ay+cy)/2+y+4);tx.rotate(an+(1-p.lun)*1.2);tx.fillStyle='#0b0b10';tx.fillRect(-128,-27,256,11);for(const s of [-1,1]){tx.beginPath();tx.roundRect(s*70-54,-27,108,62,[8,8,30,30]);tx.fill();const g=tx.createLinearGradient(s*70-40,-20,s*70+30,30);g.addColorStop(0,'rgba(255,170,90,.75)');g.addColorStop(.45,'rgba(150,30,60,.35)');g.addColorStop(1,'rgba(10,10,20,0)');tx.fillStyle=g;tx.beginPath();tx.roundRect(s*70-46,-20,92,48,[5,5,24,24]);tx.fill();tx.fillStyle='#0b0b10'}tx.restore()}
 return t}

function perso(i,p){const d=D[i],co=image(d,'corps');if(!co||!p.on)return;x.save();x.globalAlpha=lim(p.on);
 x.translate(d.px+p.x,PIED+p.y);x.rotate(p.r);x.scale(p.sx*T/K,p.sy*T/K);x.translate(-512*K,-1536*K);
 x.drawImage(co,0,0);
 const mi=image(d,'main');if(mi){const [mx,my]=d.main;x.save();x.translate(mx*K,my*K);x.rotate(p.m);x.translate(-mx*K,-my*K);x.drawImage(mi,0,0);x.restore()}
 const te=tete(d,p,i);if(te){const [kx,ky]=d.cou;x.translate(kx*K,(ky+p.ty)*K);x.rotate(p.tr);x.scale(p.ts,2-p.ts);x.translate(-kx*K,-ky*K);x.drawImage(te,0,0)}
 p.mat=x.getTransform();x.restore()}
const lieu=(p,X,Y)=>{const m=p.mat;if(!m)return [0,0];const a=X*K,b=Y*K;return [(m.a*a+m.c*b+m.e)/EC+X0,(m.b*a+m.d*b+m.f)/EC+Y0]};
function particules(dt,av){for(let j=P.length;j--;){const q=P[j];if((q.av||0)!==av)continue;q.v+=dt;if(q.v>q.d){P.splice(j,1);continue}q.vy+=(q.gr||0)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const k=1-q.v/q.d;
 if(q.g==='nuage'){const r=q.r*(1.5-k*.8);x.globalAlpha=k*.55;lueur(q.x,q.y,r*1.5,`rgba(${q.c},1)`)}
 else if(q.g==='flamme'){x.globalCompositeOperation='lighter';x.globalAlpha=k*.8;lueur(q.x,q.y,q.r*(.6+(1-k)*1.5),k>.6?'rgba(255,220,110,1)':k>.3?'rgba(255,130,20,1)':'rgba(220,40,10,1)');x.globalCompositeOperation='source-over'}
 else{x.globalAlpha=lim(k*2);x.fillStyle=q.c;x.save();x.translate(q.x,q.y);x.rotate(q.v*6);x.beginPath();for(let m=0;m<10;m++){const r=m%2?q.r*.45:q.r;x.lineTo(Math.sin(m*TAU/10)*r,-Math.cos(m*TAU/10)*r)}x.fill();x.restore()}}x.globalAlpha=1}
/* la silhouette des pupitres, pour que les joueurs restent derrière */
const PA=[[631,722],[645,712],[684,709],[686,697],[694,691],[705,689],[716,691],[724,697],[727,709],[770,709],[779,717],[765,865],[776,868],[775,882],[712,897],[640,889],[640,876],[650,870]],PU=[PA,[[937,742],[950,722],[985,720],[987,708],[995,702],[1006,700],[1018,702],[1027,708],[1030,720],[1064,722],[1079,742],[1062,900],[1067,908],[1067,922],[948,922],[948,908],[956,900]],PA.map(([a,b])=>[2016-a,b])];
function dessiner(ms){const n=ms/1000,dt=Math.min(.06,Math.max(0,n-av));av=n;mtn+=calme?dt*0:dt;if(calme)mtn=n;
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(EC,0,0,EC,-X0*EC,-Y0*EC);
 const S=D.map((_,i)=>pose(i,dt));particules(dt,0);
 S.forEach((p,i)=>{const X=D[i].px;if(p.ec){x.globalCompositeOperation='lighter';lueur(X,430,105,`rgba(40,120,255,${.42*p.ec})`);x.globalCompositeOperation='source-over'}
  if(p.lignes>0){x.strokeStyle=`rgba(255,215,140,${p.lignes*.6})`;x.lineWidth=2.4;for(let j=0;j<18;j++){const a=j*TAU/18+.1,r=74+((mtn*150+j*37)%60);x.beginPath();x.moveTo(X+Math.cos(a)*r,390+Math.sin(a)*r);x.lineTo(X+Math.cos(a)*(r+26),390+Math.sin(a)*(r+26));x.stroke()}}
  perso(i,p)});
 x.globalCompositeOperation='destination-out';x.fillStyle='#000';for(const q of PU){x.beginPath();q.forEach(([a,b])=>x.lineTo(a/1.5,b/1.5));x.fill()}x.fillRect(X0,604,LA,60);x.globalCompositeOperation='source-over';
 S.forEach((p,i)=>{const d=D[i];if(!p.mat)return;
  if(p.feu>.3){const [X,Y]=lieu(p,d.bouche[0],d.bouche[1]+30);for(let j=0;j<2;j++)if(Math.random()<dt*24)part({g:'flamme',x:X+R(-3,3),y:Y+4,vx:R(-55,55),vy:R(45,95),gr:-190,r:R(4,8),d:R(.35,.65),av:1})}
  if(p.ondes>=0&&d.main){const [X,Y]=lieu(p,450,760);x.lineWidth=2.6;for(let j=0;j<3;j++){const q=p.ondes-j*.16;if(q<0||q>1)continue;x.strokeStyle=`rgba(255,215,90,${(1-q)*.9})`;for(const s of [0,Math.PI]){x.beginPath();x.arc(X,Y,12+q*42,s-.75,s+.75);x.stroke()}}}
  if(p.brille>0){const [X,Y]=i===1?lieu(p,545,430):lieu(p,600,235);x.globalCompositeOperation='lighter';lueur(X,Y,26*p.brille,'rgba(255,240,200,.9)');x.globalCompositeOperation='source-over';branche(X,Y,25*p.brille,mtn*1.2)}
  if(p.lait>0){const [X,Y]=lieu(p,d.bouche[0],d.bouche[1]);x.save();x.translate(X+3,Y+(1-p.lait)*60+3);x.rotate(-.5*p.lait);x.fillStyle='rgba(235,245,255,.45)';x.beginPath();x.roundRect(-9,-2,18,27,3);x.fill();x.fillStyle='#fff';x.beginPath();x.roundRect(-7.5,4,15,19.5,2.5);x.fill();x.restore()}});
 particules(dt,1);return c}
return {X0,Y0,LA,HA,c,A,jouer,tous(n,hors=-1){A.forEach((a,i)=>{if(i!==hors&&a.base!=='absent')jouer(i,n,i*.09)})},dessiner,
 /* appelée à chaque changement de l'écran : dit à chacun comment se tenir */
 scene({sc,etape,buzz,rates=[],out=-1,reste=20,niv=0,entree}){presse=etape==='chrono'?lim((20-reste)/20):0;
  A.forEach((a,i)=>{a.chaud=sc==='titre'?0:niv/4;a.fort=niv>2;
   if(i===out){if(sc==='sortie'){if(a.base!=='absent'&&a.n!=='dehors')jouer(i,'dehors',.55)}else if(a.n!=='dehors'){a.base='absent';a.n=''}return}
   if(a.base==='absent'&&!entree&&sc!=='podium'){a.base='repos';if(a.n==='dehors')a.n=''}
   if(entree||sc==='podium'){a.base='absent';a.n='';return}
   if(a.n==='dehors')a.n='';
   if(etape==='buzz'&&buzz===i){a.base='parle';if(a.n!=='buzz')jouer(i,'buzz')}
   else{if(a.n==='buzz')a.n='';a.base=etape==='buzz'?'ecoute':etape==='chrono'?'chrono':rates.includes(i)&&etape!=='reponse'?'triste':'repos';a.vers=Math.sign(buzz-i)}})},
 arrivee(){A.forEach((a,i)=>{a.base='repos';jouer(i,'entree',i*.28)})}}
})();
