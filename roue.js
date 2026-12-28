/* La roue : le cylindre, le tapis et les règles des mises, partagés par la télé, la régie et les joueurs.
   13 cases, de 0 à 12. Le zéro fait perdre toutes les mises sauf celles posées sur lui, et tout le monde croque. */
/* Numéro de version : à augmenter à chaque mise à jour, ici et dans les « ?v= » des trois pages.
   Un téléphone resté sur une vieille page se recharge tout seul, et la régie dit quand c'est le PC qui est en retard. */
const VERSION=4;
const aJour=v=>{if(!(v>VERSION))return;try{if(sessionStorage.getItem('sbl-v')==v)return;sessionStorage.setItem('sbl-v',v)}catch{return}location.reload()};
const ROUGES=[1,3,5,8,10,12],CYLINDRE=[0,8,11,3,6,12,9,1,4,10,7,5,2],JETONS=['#2f7dff','#19a463','#ff7a1a'];
const couleur=n=>n===0?'zero':ROUGES.includes(n)?'rouge':'noir';
/* case : [libellé, ce qu'elle rend pour 1 point misé, numéros gagnants] */
const CASES={};
for(let n=0;n<13;n++)CASES['n'+n]=[String(n),12,x=>x===n];
Object.assign(CASES,{t1:['1 à 4',3,x=>x>0&&x<5],t2:['5 à 8',3,x=>x>4&&x<9],t3:['9 à 12',3,x=>x>8],rouge:['Rouge',2,x=>couleur(x)==='rouge'],pair:['Pair',2,x=>x>0&&x%2===0],bas:['1 à 6',2,x=>x>0&&x<7],noir:['Noir',2,x=>couleur(x)==='noir'],impair:['Impair',2,x=>x%2===1],haut:['7 à 12',2,x=>x>6]});
const nomCase=c=>c[0]==='n'&&c!=='noir'?'le '+CASES[c][0]:CASES[c][0].toLowerCase();
const total=m=>Object.values(m||{}).reduce((a,b)=>a+b,0);
/* sans point, on joue un seul jeton : perdu, c'est une bouchée au lieu d'un point */
const bourse=(score,out)=>out?0:score>0?score:1;
const miseValable=(m,max)=>!!m&&typeof m==='object'&&!Array.isArray(m)&&Object.entries(m).every(([c,v])=>Object.hasOwn(CASES,c)&&Number.isInteger(v)&&v>0)&&total(m)<=max;
/* {mise, d : points gagnés ou perdus, croque} */
const bilanMise=(m,score,res)=>{const t=total(m),r=Object.entries(m||{}).reduce((a,[c,v])=>a+(CASES[c][2](res)?v*CASES[c][1]:0),0),sec=score<=0;return {mise:t,d:sec?Math.max(0,r-t):r-t,croque:res===0||sec&&t>0&&!r}};
const pts=n=>`${n} point${Math.abs(n)>1?'s':''}`;

/* Le tapis. Avec « toucher », les cases sont des boutons. */
function Tapis(racine,toucher){const C={};racine.classList.add('tapis');racine.replaceChildren();
 for(const c of ['n0','n1','n2','n3','n4','t1','n5','n6','n7','n8','t2','n9','n10','n11','n12','t3','rouge','pair','bas','noir','impair','haut']){const [nom,x]=CASES[c],b=document.createElement(toucher?'button':'div'),s=document.createElement('span'),k=document.createElement('small'),j=document.createElement('em');
  const num=c[0]==='n'&&c!=='noir';b.className='case c-'+c+(num?' num '+couleur(+c.slice(1)):'');s.textContent=c==='n0'&&toucher?'0':nom;k.textContent='×'+x;b.append(s,k,j);if(toucher){b.type='button';b.onclick=()=>toucher(c)}C[c]=b;racine.append(b)}
 return {C,jetons(f){for(const c in C)C[c].lastChild.replaceChildren(...f(c))},
  gagne(res){for(const c in C){const g=res!==null&&CASES[c][2](res);C[c].classList.toggle('ok',g);C[c].classList.toggle('ko',res!==null&&!g)}}}}
const pion=(i,v)=>{const e=document.createElement('i');e.className='jeton';e.style.setProperty('--c',JETONS[i]);e.textContent=v;return e};

/* Le panneau de mise d'un joueur. « envoyer » reçoit toutes ses mises à chaque changement. */
function Panneau(racine,envoyer){const el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
 const reste=el('p','reste'),tap=el('div'),bas=el('div','valeurs');racine.replaceChildren(reste,tap,bas);
 let P={i:0,max:0,sec:false,ouvert:false},m={},v=1;
 const pose=c=>{const l=P.max-total(m);if(!P.ouvert)return;if(l<=0){if(P.max===1){m={[c]:1};return change()}navigator.vibrate?.(60);return}m[c]=(m[c]||0)+Math.min(l,v==='tout'?l:v);change()},T=Tapis(tap,pose);
 const change=()=>{navigator.vibrate?.(20);peindre();envoyer({...m})};
 const B=[[1,'1'],[2,'2'],[5,'5'],['tout','Tapis']].map(([x,t])=>{const b=el('button','val');b.type='button';b.textContent=t;b.onclick=()=>{v=x;peindre()};bas.append(b);return [x,b]}),ef=el('button','val efface');ef.type='button';ef.textContent='Effacer';ef.onclick=()=>{m={};change()};bas.append(ef);
 function peindre(){const l=P.max-total(m);reste.textContent=!P.max||!P.ouvert?'':P.sec?'Plus de points : ton jeton vaut une bouchée. Perdu, tu croques.':l?`Il te reste ${pts(l)} à miser`:'Tu as tout misé';
  for(const [x,b] of B){b.hidden=P.sec;b.disabled=!P.ouvert||x!=='tout'&&x>P.max;b.setAttribute('aria-pressed',v===x)}ef.disabled=!P.ouvert||!total(m);bas.hidden=!P.ouvert;
  T.jetons(c=>m[c]?[pion(P.i,m[c])]:[]);for(const c in T.C)T.C[c].disabled=!P.ouvert}
 return {maj(p){P={...P,...p};if(p.mises)m={...p.mises};if(v!=='tout'&&v>P.max)v=1;T.gagne(p.res??null);peindre()},get mises(){return {...m}}}}

/* Le cylindre et sa bille */
function Cylindre(racine){const N=13,A=360/N,pt=(r,a)=>{a=(a-90)*Math.PI/180;return (r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2)};
 const part=(r1,r2,a,b)=>`M${pt(r2,a)}A${r2} ${r2} 0 0 1 ${pt(r2,b)}L${pt(r1,b)}A${r1} ${r1} 0 0 0 ${pt(r1,a)}Z`,F={rouge:'url(#rR)',noir:'url(#rN)',zero:'url(#rZ)'};
 racine.innerHTML=`<svg viewBox="-100 -100 200 200" aria-hidden="true"><defs>
<linearGradient id="rO" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".28" stop-color="#ffc22e"/><stop offset=".55" stop-color="#a85d0a"/><stop offset=".78" stop-color="#ffd65a"/><stop offset="1" stop-color="#8d4a06"/></linearGradient>
<radialGradient id="rP" gradientUnits="userSpaceOnUse" r="92"><stop offset=".86" stop-color="#2c0508"/><stop offset=".94" stop-color="#8d0f19"/><stop offset="1" stop-color="#3a070c"/></radialGradient>
<radialGradient id="rR" gradientUnits="userSpaceOnUse" r="79"><stop offset=".55" stop-color="#8d0f19"/><stop offset="1" stop-color="#f0333d"/></radialGradient>
<radialGradient id="rN" gradientUnits="userSpaceOnUse" r="79"><stop offset=".55" stop-color="#0c0304"/><stop offset="1" stop-color="#33171a"/></radialGradient>
<radialGradient id="rZ" gradientUnits="userSpaceOnUse" r="79"><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ffe07a"/></radialGradient>
<radialGradient id="rC"><stop offset="0" stop-color="#8d0f19"/><stop offset=".8" stop-color="#3a070c"/><stop offset="1" stop-color="#1c0205"/></radialGradient>
<radialGradient id="rB" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f3e7d6"/><stop offset="1" stop-color="#a89482"/></radialGradient></defs>
<circle r="99" fill="url(#rO)"/><circle r="93" fill="url(#rP)"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M0 -89l1.8 3.6 -1.8 3.6 -1.8 -3.6z" fill="url(#rO)" transform="rotate(${i*45+22.5})"/>`).join('')}
<g class="tourne"><circle r="80.5" fill="url(#rO)"/>${CYLINDRE.map((n,k)=>`<path d="${part(47,79,(k-.5)*A,(k+.5)*A)}" fill="${F[couleur(n)]}" stroke="#ffd65a" stroke-width=".9"/><text transform="rotate(${k*A}) translate(0 -66)" text-anchor="middle" fill="${n?'#fff3e2':'#5c060d'}">${n}</text>`).join('')}<circle r="59" fill="none" stroke="#ffd65a" stroke-width=".6" opacity=".7"/><circle r="47.5" fill="url(#rO)"/></g>
<circle r="44.5" fill="url(#rC)"/><circle class="bille" r="3.6" fill="url(#rB)" stroke="#0006" stroke-width=".5"/></svg><span><img src="img/langue-5.webp" alt=""></span><b></b>`;
 const g=racine.querySelector('.tourne'),b=racine.querySelector('.bille'),num=racine.querySelector('b');
 let W=0,rel=0,ray=0,lance=null,av=0,raf=0,cran=0;const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function pas(t){raf=requestAnimationFrame(pas);const dt=Math.min(.05,(t-av)/1000||0);av=t;let vit=14;
  if(lance){const q=Math.min(1,(performance.now()-lance.t)/lance.d),f=1-(1-q)**3;vit=14+75*(1-q);rel=lance.but-360*11*(1-f);
   if(q<.6)ray=86;else{const z=(q-.6)/.4,s=Math.min(1,z*2.4);ray=86-33*s*s+Math.abs(Math.sin(z*Math.PI*4))*11*(1-z)**2*(z>.41?1:0)}
   const c=Math.floor(rel/A+.5);if(q>.25&&c!==cran){cran=c;lance.tic(q)}if(q>=1)lance=null}
  if(!calme)W=(W+vit*dt)%360;place()}
 function place(){g.setAttribute('transform',`rotate(${W})`);b.style.display=ray?'':'none';b.setAttribute('transform',`rotate(${W+rel}) translate(0 ${-ray})`)}
 return {marche(o){if(o&&!raf){av=performance.now();raf=requestAnimationFrame(pas)}if(!o){cancelAnimationFrame(raf);raf=0;lance=null}},
  vide(){lance=null;ray=0;num.textContent='';racine.className=''},
  lancer(res,d,tic){num.textContent='';racine.className='';lance={but:CYLINDRE.indexOf(res)*A,d,t:performance.now(),tic}},
  montre(res){lance=null;rel=CYLINDRE.indexOf(res)*A;ray=53;place();num.textContent=res;racine.className='fini '+couleur(res)}}}
