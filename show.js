{
const $=i=>document.getElementById(i),CLE='sbl-tv';
const lire=()=>{try{return JSON.parse(localStorage.getItem(CLE))||{}}catch{return {}}};
const memo=lire();
/* trois places : {id,nom} quand un téléphone est assis dessus */
let places=memo.places||[null,null,null],code=memo.code||alea(5),jeton=memo.jeton||alea(12),hoteVu=!!memo.hoteVu,retouches=memo.retouches||{};
const nomDe=i=>places[i]?.nom||PERSOS[i].nom;let noms=[0,1,2].map(nomDe);
/* les photos des proches, envoyées par la régie : gardées sur ce PC seulement */
let photos={};try{photos=JSON.parse(localStorage.getItem('sbl-photos'))||{}}catch{}
const image=Q=>Q.img||photos[Q.perso]||'';
const qs=n=>NIVEAUX[n].rafale||NIVEAUX[n].chasse||NIVEAUX[n].rire?QUESTIONS[n]:NIVEAUX[n].portraits?QUESTIONS[n].filter(image):QUESTIONS[n].map((q,i)=>({...q,...(retouches[n+'-'+i]?{note:'',...retouches[n+'-'+i]}:{})})).filter(q=>q.q.trim()&&(!q.perso||image(q)));
const neuf=()=>({scene:'titre',niv:0,qi:0,etape:'lue',reste:20,buzz:-1,rates:[],scores:[0,0,0],out:-1,info:'',votes:[null,null,null],justes:[],trouve:[],duree:0,vies:[],arret:-1,alerte:-1,vus:0,grande:false});
/* une manche rafale : pas de buzzer, chacun répond sur son téléphone */
const rafale=()=>!E.roue&&E.scene==='question'&&!!NIVEAUX[E.niv].rafale,TEMPSR=10;
let E={...neuf(),...memo.partie},pile=[],arme='',muet=false,tic=0,compte=0;
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify({places,code,jeton,hoteVu,retouches,partie:E}))}catch{}};

/* ---- Les sons, fabriqués par la page */
let A,sortie;
const son=()=>{if(!A){A=new (window.AudioContext||webkitAudioContext)();sortie=A.createGain();const c=A.createDynamicsCompressor();sortie.connect(c).connect(A.destination)}if(A.state==='suspended')A.resume();sortie.gain.value=muet?0:.8};
function note(f,t,d,{type='sine',v=.3,vers,att=.008}={}){const o=A.createOscillator(),g=A.createGain(),x=A.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,x);if(vers)o.frequency.exponentialRampToValueAtTime(vers,x+d);g.gain.setValueAtTime(0,x);g.gain.linearRampToValueAtTime(v,x+att);g.gain.exponentialRampToValueAtTime(.0008,x+d);o.connect(g).connect(sortie);o.start(x);o.stop(x+d+.05)}
function bruit(t,d,{v=.3,f=1200,vers,q=.7,type='bandpass',monte=.01}={}){const n=A.sampleRate*d|0,b=A.createBuffer(1,n,A.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain(),x=A.currentTime+t;s.buffer=b;l.type=type;l.Q.value=q;l.frequency.setValueAtTime(f,x);if(vers)l.frequency.exponentialRampToValueAtTime(vers,x+d);g.gain.setValueAtTime(.0008,x);g.gain.exponentialRampToValueAtTime(v,x+monte);g.gain.exponentialRampToValueAtTime(.0008,x+d);s.connect(l).connect(g).connect(sortie);s.start(x)}
const boum=(t=0)=>{note(120,t,1.3,{v:.8,vers:32});bruit(t,.5,{v:.4,f:300,type:'lowpass'})};
const accord=(l,t,d,v=.12)=>l.forEach(f=>{note(f,t,d,{type:'sawtooth',v});note(f*1.006,t,d,{type:'sawtooth',v:v*.7})});
const bravo=(d=2.4)=>{for(let i=0;i<d*42;i++)bruit(Math.random()*d*.85,.05,{v:.05+Math.random()*.13,f:900+Math.random()*2200,q:1.2})};
const SONS={
 generique(){bruit(0,1.5,{v:.35,f:200,vers:5000,monte:1.35});boum(1.5);[[1.5,[220,277,330]],[1.9,[247,311,370]],[2.3,[330,415,494]]].forEach(([t,a],i)=>accord(a,t,i>1?2:.36));bravo(4);[1.5,1.7,1.9,2.1,2.3,2.7,3.1,3.5].forEach((t,i)=>{note(55*[1,1,1.12,1.12,1.5,1.5,1.5,1.5][i],t,.35,{type:'sawtooth',v:.2});note(100,t,.2,{v:.6,vers:40})})},
 niveau(n){bruit(0,1,{v:.3,f:180,vers:3500+n*900,monte:.9});note(70,0,1,{type:'sawtooth',v:.16,vers:140+n*35});boum(1);accord([110,131,165].map(f=>f*(1+n*.06)),1,1.5,.11)},
 croque(){for(let i=0;i<4;i++)bruit(i*.13,.09,{v:.6,f:2600-i*300,q:.8});note(980,.62,.5,{v:.22})},
 choix(n){note(330*2**(Math.min(n,4)*2/12),0,.3,{type:'triangle',v:.3})},
 question(){[523,784,1047].forEach((f,i)=>note(f,i*.09,.5,{type:'triangle',v:.26}))},
 buzz(i){if(i===0){note(1760,0,1.1,{v:.35});note(2640,0,.7,{v:.18});note(1760,.16,1.1,{v:.3})}else if(i===1){accord([233,294],0,.55,.26)}else{note(820,0,.15,{type:'square',v:.2,vers:380});note(900,.19,.2,{type:'square',v:.2,vers:360})}},
 bon(){[523,659,784,1047].forEach((f,i)=>note(f,i*.08,.55,{type:'triangle',v:.32}));accord([262,330,392],.32,.9,.07);bravo(1.7)},
 faux(){note(155,0,.75,{type:'sawtooth',v:.34,vers:110});note(147,0,.75,{type:'square',v:.2,vers:104});bruit(.5,.9,{v:.16,f:900,vers:300,type:'lowpass'})},
 faux2(){[330,294,247,196].forEach((f,i)=>note(f,i*.2,.35,{type:'sawtooth',v:.16}))},
 balai(){bruit(0,.75,{v:.42,f:260,vers:3200,q:.6,monte:.4});note(90,.3,.5,{v:.4,vers:45})},
 lumiere(){note(60,0,.35,{type:'square',v:.12});bruit(0,.12,{v:.3,f:3000})},
 tic(u){const n=20-E.reste,b=[110,110,131,110,104,104,123,104][n%8];note(62,0,.22,{v:.55,vers:40});note(62,.5,.2,{v:.4,vers:40});for(let i=0;i<(u?8:4);i++){const p=u?.125:.25;note(b*[1,2,3,2][i%4],i*p,p*.9,{type:'sawtooth',v:u?.075:.05});bruit(i*p,.03,{v:u?.1:.05,f:7000,type:'highpass'})}if(u)accord([b*2,b*2.4],0,.9,.03);note(u?1500:900,0,.07,{type:'square',v:u?.16:.07})},
 decompte(n){boum();note(n>1?523:784,0,.34,{type:'square',v:.2});note(n>1?262:392,0,.5,{type:'triangle',v:.4});note(55,0,.5,{v:.7,vers:38})},
 top(){boum();[523,784,1047,1568].forEach(f=>note(f,0,1.1,{type:'sawtooth',v:.13}));note(1047,0,1,{type:'square',v:.16});bruit(0,.9,{v:.4,f:600,vers:5000,q:.6});bravo(1.2)},
 halte(){for(let i=0;i<2;i++){note(880,i*.24,.2,{type:'square',v:.22});note(660,i*.24+.12,.13,{type:'square',v:.2})}},
 alarme(){boum();for(const f of [92,97,184,233,311])note(f,0,1.35,{type:'sawtooth',v:.24,att:.004});note(466,0,1.35,{type:'square',v:.14});bruit(0,1.3,{v:.3,f:260,q:.6});for(let i=0;i<3;i++)note(740,i*.45,.42,{type:'sawtooth',v:.17,vers:1180})},
 perte(sorti){bruit(0,.35,{v:.6,f:3200,vers:160,q:.6});note(620,0,.55,{type:'square',v:.24,vers:70});boum(.12);if(sorti)[392,370,349,262].forEach((f,i)=>note(f,.45+i*.26,i>2?1.1:.24,{type:'sawtooth',v:.17}))},
 enfer(){boum();[98,147,196,233].forEach(f=>note(f,0,2.6,{type:'sawtooth',v:.15}));bruit(0,2.6,{v:.4,f:300,vers:1400,q:.5,monte:.8});[196,233,294,392].forEach((f,i)=>note(f,.7+i*.16,.9,{type:'sawtooth',v:.14}));boum(1.35)},
 gong(){note(98,0,2,{v:.6});note(147,0,1.6,{v:.28});note(233,0,1.1,{v:.14})},
 lait(){for(let i=0;i<5;i++)note(280+i*45,i*.13,.12,{v:.4,vers:560+i*50})},
 dehors(){[392,370,349].forEach((f,i)=>note(f,i*.34,.32,{type:'sawtooth',v:.18}));note(330,1.02,1.4,{type:'sawtooth',v:.2,vers:220})},
 revele(){note(660,0,.2,{type:'triangle',v:.25});note(990,.11,.6,{type:'triangle',v:.25})},
 mises(){boum();[523,659,784,1047,1319].forEach((f,i)=>note(f,.1+i*.09,.5,{type:'triangle',v:.24}));accord([262,330,392],.55,1,.07)},
 jeton(){note(2300,0,.06,{type:'triangle',v:.3});note(3100,.05,.09,{type:'triangle',v:.22})},
 roule(d){bruit(0,d*.75,{v:.2,f:520,vers:210,q:.9,monte:.4});note(65,0,d*.6,{type:'sawtooth',v:.05,vers:50})},
 cran(q){note(1500+Math.random()*500,0,.035,{type:'square',v:.05+q*.12});bruit(0,.03,{v:.16,f:4200})},
 jackpot(){boum();[523,659,784,1047,1319,1568].forEach((f,i)=>note(f,i*.07,.5,{type:'triangle',v:.28}));for(let i=0;i<14;i++)note(1800+Math.random()*1600,.4+i*.07,.12,{type:'triangle',v:.13});bravo(3)},
 victoire(){boum();[[0,[262,330,392]],[.24,[262,330,392]],[.4,[294,370,440]],[.75,[392,494,587]]].forEach(([t,a],i)=>accord(a,t,i>2?2.4:.24,.13));bravo(5)}};
const joue=(n,x)=>{try{son();SONS[n](x)}catch{}
 const P=PLATEAU,f={bon(){ACTEURS.jouer(E.buzz,'bon');P.joie(1);P.teinte(.45,.28,.06);anime($('eclair'),'va')},faux(){ACTEURS.jouer(E.rates[E.rates.length-1],'feu');P.teinte(1.1,-.1,-.1)},gong(){if(E.scene==='question')ACTEURS.tous('feu',E.out);P.teinte(1,-.1,-.1)},buzz(){P.teinte(.4,.3,.15)},croque(){ACTEURS.tous('croque',E.out);P.joie(.55)},lait(){ACTEURS.jouer(x,'lait')},alarme(){P.teinte(1.6,-.25,-.25)},enfer(){P.teinte(1.2,.1,-.2);P.joie(2.4)},top(){P.joie(1.2);anime($('eclair'),'va')},victoire(){P.joie(2.2);anime($('eclair'),'va')}}[n];f?.()};

/* ---- L'affichage */
const txt=(i,t)=>$(i).textContent=t;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const visage=i=>{const v=el('img','face');v.src=`img/perso-${PERSOS[i].id}-visage.webp`;v.alt='';return v};
function scores(){$('scores').replaceChildren(...noms.map((n,i)=>{const d=el('div','j'+(E.buzz===i?' main':'')+(E.justes.includes(i)?' main':'')+(E.rates.includes(i)?' rate':'')+(E.etape==='vote'&&E.votes[i]!==null?' vote':'')+(E.out===i?' out':''));d.append(visage(i),el('span','',n),el('b','',E.scores[i]));return d}))}
const duree=()=>E.etape==='chasse'||E.etape==='rire';
function chrono(){const c=$('rond');c.hidden=E.etape==='reponse'||E.etape==='depart';c.style.setProperty('--p',E.reste*(rafale()?100/TEMPSR:5)+'%');c.className=E.etape==='chrono'&&E.reste<=5||E.etape==='vote'&&E.reste<=3?'fin':'';txt('chrono',duree()?`${E.duree/60|0}:${String(E.duree%60).padStart(2,'0')}`:E.reste);$('chrono').classList.toggle('long',duree());if(duree())c.style.setProperty('--p','100%')}
function ajuster(){const b=$('bandeau'),h=$('tv').clientHeight,w=$('tv').clientWidth;let f=Math.min(h*.054,w*.056)*(rafale()||NIVEAUX[E.niv].portraits?1.9:1);b.style.fontSize=f+'px';while(f>12&&b.offsetHeight>f*1.12*2.3&&f>h*.042){f*=.95;b.style.fontSize=f+'px'}}
function barre(t,l,c){const d=el('div','barre or '+(c||'')+(t.length>22?' long':'')),i=el('div');if(l)i.append(el('b','',l));i.append(el('span','',t));d.append(i);return d}
/* ---- La réalisation : caméra, lumières et écrans géants */
const PUP=[[463,480],[672,490],[884,480]],LARGE={cx:.5,cy:.47,zoom:1.04,lum:1,foyer:0},pupitre=(i,z=1.78)=>({cx:PUP[i][0]/1344,cy:PUP[i][1]/756+.01/z,zoom:z,lum:.95,foyer:1,fx:PUP[i][0],fy:PUP[i][1]});
const JEU={cx:.5,cy:.64,zoom:1.36,foyer:0};
function realiser(){const P=PLATEAU;if(!allume){P.B.chaud=.3;ACTEURS.scene({sc:'titre',etape:'',entree:true});P.vers(LARGE,1.2);return P.ecran('Ce soir','En direct',[1,2,3])}if(E.roue){P.vers({...LARGE,cy:.42,zoom:1.12,lum:.4},2);return P.ecran('La roue',E.roue.phase==='resultat'?'Le '+E.roue.res:'Faites vos jeux',E.scores.map((s,i)=>E.out===i?'✕':s))}const n=E.niv,N=NIVEAUX[n],titre=E.scene==='titre';P.B.chaud=titre?.3:E.scene==='podium'?2.2:n;let g='Ce soir',d='En direct';ACTEURS.scene({sc:E.scene,etape:E.scene==='question'?(E.etape==='vote'?'chrono':E.etape):'',buzz:E.buzz,rates:E.scene==='question'?E.rates:[],out:E.out,reste:rafale()?E.reste*20/TEMPSR:E.reste,niv:n,entree:titre&&(!tic||!calme&&!arrives)});
 if(titre){if(!tic)P.vers(LARGE,1.2)}
 else if(E.scene==='niveau'){if(compte>0)P.vers({cx:.5,cy:.3,zoom:1.5,lum:.55,foyer:0},1.6);else P.vers({cx:.5,cy:.585,zoom:1.75,lum:1,foyer:0},4);g='Niveau '+(n+1);d=N.nom}
 else if(E.scene==='question'){const Q=qs(n)[E.qi];g='Niveau '+(n+1);d=N.nom;
  if(E.etape==='depart'){P.vers({cx:.5,cy:.42,zoom:1.1+(5-E.reste)*.16,lum:.55,foyer:0},3);g=d=String(E.reste)}
  else if(N.rire&&E.etape==='reponse'&&gagnantR()>=0){P.vers({...LARGE,cy:.42,zoom:1.12,lum:.6},2);g=d='Bravo'}
  else if(E.etape==='buzz'){P.vers(pupitre(E.buzz),4.5);g=d=noms[E.buzz]}
  else if(E.etape==='reponse'){P.vers({...JEU,lum:1},3);if(E.buzz>=0)g=d='Bravo '+noms[E.buzz];else if(rafale())g=d=Q.r}
  else if(E.etape==='temps'){P.vers({...JEU,lum:.85},3);g=d='Trop tard'}
  else P.vers({...JEU,zoom:JEU.zoom+(E.etape==='chrono'?(20-E.reste)*.005:0),lum:E.etape==='chrono'?.8:.95},1.5)}
 else if(E.scene==='sortie'){if(E.out>=0){P.vers({...pupitre(E.out,1.7),lum:.9},1.3);g='Éliminé';d=noms[E.out]}else{P.vers({...LARGE,lum:.6},1.5);g='Égalité';d='Rattrapage'}}
 else {P.vers({...LARGE,cy:.42,zoom:1.1},1.2);const o=[0,1,2].sort((a,b)=>(a===E.out)-(b===E.out)||E.scores[b]-E.scores[a]);g=d=E.scores[o[0]]===E.scores[o[1]]?'Égalité':noms[o[0]]}
 P.ecran(g,d,titre?places.map((p,i)=>p?p.nom.slice(0,7).toUpperCase():i+1):E.scores.map((s,i)=>E.out===i?'✕':s))}
/* ---- Changement de séquence : la langue balaie l'écran */
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;let vu='titre',balai=0,vueQ='',barres='';
const anime=(e,c)=>{e.classList.remove(c);e.offsetWidth;e.classList.add(c)};
function montrer(){garder();diffuser();if(balai)return;const c=E.roue?'roue':E.scene+(E.scene==='niveau'?E.niv:'');if(!allume){vu=c;return dessiner()}
 if(c!==vu&&!calme){vu=c;joue('balai');anime($('langueT'),'va');balai=setTimeout(()=>{balai=0;dessiner()},470);return}vu=c;dessiner()}
function dessiner(){
 for(const s of ['titre','niveau','question','sortie','podium'])$(s).hidden=!!E.roue||(allume?E.scene:'titre')!==s;
 if(!allume){$('logo').className='';salon();return realiser()}
 $('roue').hidden=!E.roue;cyl.marche(!!E.roue);if(E.roue){$('depart').hidden=$('alarme').hidden=true;vuDepart='';dessineRoue();return realiser()}
 const N=NIVEAUX[E.niv];
 if(E.scene==='titre'){if(!tic)$('logo').className='';salon()}else arrives=true;
 if(E.scene==='niveau'){const im='img/langue-'+(E.niv+1)+'.webp';if($('grande').getAttribute('src')!==im)$('grande').src=im;txt('nNum',`Niveau ${E.niv+1}`);txt('nNom',N.nom);txt('nBouchee',N.bouchee);txt('nManche',N.manche||'');$('nManche').hidden=!N.manche;$('niveau').className='sc'+(compte>0?'':' mange');txt('croque',compte>0?`On croque dans ${Math.min(5,compte)}`:'Croquez !')}
 if(E.scene==='question'){const Q=qs(E.niv)[E.qi];if(!Q){E.scene='titre';return montrer()}const fini=E.etape==='reponse',ch=Q.choix||[],cle=E.niv+'-'+E.qi;
  txt('cat',Q.cat);$('jauge').replaceChildren(el('span','',N.nom),...NIVEAUX.map((_,i)=>el('i',i<=E.niv?'ok':'')));
  txt('bandeau',Q.q.replace(/ ([?!:»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'));if(vueQ!==cle){vueQ=cle;anime($('qBande'),'va')}
  const cl=cle+fini+Q.r+ch;if(barres!==cl){barres=cl;$('choix').className=ch.length?'deux'+(ch.length>2?' quatre':'')+(NIVEAUX[E.niv].rafale?' duel':''):'une';$('choix').replaceChildren(...(ch.length?ch.map((c,i)=>barre(c,NIVEAUX[E.niv].rafale?'':'ABCD'[i],fini?(c===Q.r?'bon':'non'):'')):fini&&Q.r?[barre(Q.r,'','bon')]:[]))}
  if(ch.length)[...$('choix').children].forEach((b,i)=>b.classList.toggle('cache',E.etape==='enonce'&&i>=E.vus));
  txt('info',[E.info,fini&&Q.note].filter(Boolean).join(' · '));scores();chrono();ajuster();
  galerie(fini&&Q.imgs||[],cle);$('question').classList.toggle('avecPhoto',!!Q.montree);$('question').classList.toggle('devoile',!!Q.cadre&&fini);if(N.rire)visages();else cartes(N.chasse);departs();if(Q.cadre)return portrait(Q,fini,cle),realiser();
  const ph=$('photo'),im=(fini||Q.montree)&&image(Q)||'';ph.classList.toggle('souvenir',!!Q.montree);ph.classList.toggle('grande',!!Q.montree&&!!E.grande);if(ph.classList.contains('cadre')){ph.className='or';$('photoI').style='';$('photoI').parentNode.style='';ph.hidden=true;ph.dataset.src=''}if((ph.dataset.src||'')!==im){ph.dataset.src=im;ph.hidden=true;if(im){const v=$('photoI');v.onload=()=>{if(ph.dataset.src===im){ph.hidden=false;anime(ph,'va')}};v.onerror=()=>ph.hidden=true;v.alt=Q.q;v.src=im}}}
 else{vueQ='';departs()}
 if(E.scene==='sortie')dessineSortie();
 if(E.scene==='podium')dessinePodium();
 realiser();
}
/* La chasse aux photos : une carte par photo cachée, elle s'allume quand quelqu'un la rapporte */
/* la photo souvenir porte déjà le nom du personnage : si le joueur est renommé, on montre juste sa tête */
const photoDe=i=>`img/photo-${PERSOS[i].id}.webp`;let vuCartes='';
function cartes(n){const c=$('cartes');c.hidden=!n;if(!n){vuCartes='';return}const avant=vuCartes?JSON.parse(vuCartes):null,k=JSON.stringify([E.trouve,noms]);if(k===vuCartes)return;vuCartes=k;
 c.replaceChildren(...Array.from({length:n},(_,i)=>{const q=E.trouve[i],d=el('div','carteP or'+(q!=null?' vue':'')+(q!=null&&avant&&avant[0][i]!==q?' va':'')),f=el('div'),v=noms[i]===PERSOS[i].nom?el('img','tof'):visage(i),t=v.className==='tof';if(t){v.src=photoDe(i);v.alt=noms[i]}else v.className='seul';f.append(v);if(q!=null||!t)f.append(el('b','',q!=null?`${noms[q]} +${valeurPhoto(i,q)}`:noms[i]));d.append(f);return d}))}
/* Interdit de rire : les trois joueurs et le présentateur (numéro 3), deux vies chacun. N'importe qui buzze s'il voit quelqu'un rire :
   tout s'arrête, puis la régie dit qui a craqué. */
const nomR=i=>i<3?noms[i]:'Le présentateur',idR=i=>i<3?PERSOS[i].id:'presentateur',libre=()=>E.alerte===-1;
const teteR=i=>{const v=el('img','face seul');v.src=`img/perso-${idR(i)}-visage.webp`;v.alt='';return v};
/* E.alerte : -1 rien, 0 à 3 l'alarme sonne pour quelqu'un, -2 la dernière vie vient de tomber et on attend le gagnant */
const gagnantR=()=>{const v=E.vies.map((x,i)=>x?i:-1).filter(i=>i>=0);return E.etape==='reponse'&&v.length===1?v[0]:-1};
let attente=0;const patiente=(f,ms)=>{clearTimeout(attente);attente=setTimeout(f,ms)};
function visages(){const c=$('cartes'),g=gagnantR();c.hidden=g>=0;alarme();vainqueur(g);const avant=vuCartes?JSON.parse(vuCartes):null,k=JSON.stringify([E.vies,noms,E.arret,E.etape]);if(k===vuCartes)return;vuCartes=k;
 const max=NIVEAUX[E.niv].rire;c.replaceChildren(...[0,1,2,3].map(i=>{const n=E.vies[i]??max,perdu=avant&&avant[0][i]>n,d=el('div','carteP rire or'+(n?' vue':'')+(perdu?' touche':'')),f=el('div'),w=el('div','vies');
  for(let j=0;j<max;j++){const b=el('span'),x=el('img',j<n?'':'perdue');x.src='img/vie.webp';x.alt='';b.append(x);if(perdu&&j===n){const y=el('img','chute');y.src='img/vie.webp';y.alt='';b.append(y,...Array.from({length:9},(_,q)=>{const e=el('i','braise');e.style.setProperty('--a',q*40+'deg');return e}))}w.append(b)}
  w.setAttribute('aria-label',`${n} vie${n>1?'s':''}`);f.append(teteR(i),w,el('b','',n?(i<3?noms[i]:'Présentateur'):'Sorti'));d.append(f);return d}));c.classList.toggle('arret',E.arret>=0)}
/* le grand décompte avant une manche */
let vuDepart='';
function departs(){if(E.scene!=='question'||!NIVEAUX[E.niv].rire){$('alarme').hidden=true;vuAlarme=-1;vainqueur(-1)}const d=$('depart'),on=E.scene==='question'&&E.etape==='depart';d.hidden=!on;if(!on){vuDepart='';return}const k=String(E.reste);if(k===vuDepart)return;vuDepart=k;txt('departN',k);txt('departT',NIVEAUX[E.niv].manche||'');anime($('departN'),'va');anime($('departO'),'va')}
function partir(){stop();E.etape='depart';E.reste=NIVEAUX[E.niv].depart;joue('decompte',E.reste);tic=setInterval(()=>{E.reste--;if(E.reste<=0)go();else{joue('decompte',E.reste);montrer()}},1000)}
function go(){stop();E.reste=20;E.duree=0;joue('top');if(NIVEAUX[E.niv].rire)rireOn();else chasser();montrer()}
/* l'alarme rouge, avec la tête de celui qui a craqué */
let vuAlarme=-1;
function alarme(){const a=$('alarme'),i=E.etape==='rire'?E.alerte:-1;a.hidden=i<0;if(i<0){vuAlarme=-1;return}if(i===vuAlarme)return;vuAlarme=i;$('alarmeT').replaceChildren(teteR(i));txt('alarmeN',`${nomR(i)} a ri !`);anime(a,'va')}
/* l'écran du gagnant : son personnage en grand, chacun avec son mouvement */
let vuG=-1;
function vainqueur(g){const v=$('vainqueur');v.hidden=g<0;$('question').classList.toggle('fete',g>=0);if(g<0){vuG=-1;return}if(g===vuG)return;vuG=g;const f=el('div','fig heros');f.dataset.p=idR(g);
 for(const z of ['corps','main','tete']){if(z==='main'&&idR(g)==='jnoun')continue;const x=el('img',z);x.src=`img/perso-${idR(g)}-${z}.webp`;x.alt='';f.append(x)}if(idR(g)==='carlo')f.append(el('i','lunettes'));
 $('vFig').replaceChildren(f);v.className=g<3?'':'enfer';txt('vNom',g<3?noms[g]:'Présentateur');txt('vTexte',g<3?`n’a pas craqué · +${pts(POINTS_RIRE)}`:'n’a pas craqué. Tout le monde trempe dans la sauce !');anime(v,'va');pluie($('vPluie'),()=>vuG===g&&!$('vainqueur').hidden&&!$('question').hidden,g===3)}
function rireOn(){stop();E.etape='rire';tic=setInterval(()=>{if(E.arret<0&&libre()){E.duree++;montrer()}},1000)}
function denoncer(i){if(E.etape!=='rire'||E.arret>=0||!libre())return;E.arret=i;E.info=`${noms[i]} a vu quelqu’un rire !`;joue('halte');montrer()}
/* d'abord l'alarme, puis la vie tombe */
function aRi(i){if(E.roue||E.etape!=='rire'||!libre()||!(E.vies[i]>0))return;retenir();E.arret=-1;E.alerte=i;E.info='';joue('alarme');patiente(craquer,calme?900:1700);montrer()}
function craquer(){clearTimeout(attente);const i=E.alerte;if(E.etape!=='rire'||i<0)return;E.vies=E.vies.map((v,j)=>j===i?v-1:v);const n=E.vies[i],fini=E.vies.filter(Boolean).length===1;E.alerte=fini?-2:-1;E.info=n?`${nomR(i)} a ri. Plus qu’une vie !`:`${nomR(i)} est sorti !`;if(i<3)ACTEURS.jouer(i,'feu');joue('perte',!n);if(fini)patiente(couronner,2300);montrer()}
function couronner(){clearTimeout(attente);if(E.etape!=='rire'||E.alerte!==-2)return;finRire(E.vies.findIndex(Boolean));montrer()}
/* après un rechargement en pleine alarme, on reprend au bon endroit */
const reprendreR=()=>{rireOn();if(E.alerte>=0)craquer();else if(E.alerte===-2)couronner()};
function finRire(g){stop();clearTimeout(attente);E.etape='reponse';E.reste=20;E.arret=-1;E.alerte=-1;E.rates=[0,1,2].filter(i=>i!==g);
 if(g<0){E.rates=[];E.info='La manche s’arrête là.';joue('gong')}
 else if(g<3){E.scores[g]+=POINTS_RIRE;E.info='';joue('victoire');ACTEURS.jouer(g,'bon')}
 else{E.info='';joue('enfer');ACTEURS.tous('feu',-1)}}
const enRire=()=>E.scene==='question'&&E.etape==='rire';
function chasser(){stop();E.etape='chasse';tic=setInterval(()=>{E.duree++;E.reste=20-E.duree%8;joue('tic',E.trouve.filter(x=>x!=null).length===NIVEAUX[E.niv].chasse-1);montrer()},1000)}
function trouver(i,p){const n=NIVEAUX[E.niv].chasse;if(E.roue||E.etape!=='chasse'||!(i>=0&&i<n)||![0,1,2].includes(p)||E.trouve[i]!=null)return;retenir();E.trouve=Array.from({length:n},(_,j)=>j===i?p:E.trouve[j]??null);const v=valeurPhoto(i,p);E.scores[p]+=v;E.info=i===p?`${noms[p]} trouve sa propre photo : ${v} points`:`${noms[p]} rapporte la photo de ${noms[i]} : ${v} points`;joue('jackpot');ACTEURS.jouer(p,'bon');anime($('eclair'),'va');if(E.trouve.every(x=>x!=null))finChasse();montrer()}
function finChasse(){stop();E.etape='reponse';E.reste=20;E.rates=[0,1,2].filter(p=>!E.trouve.includes(p));E.info=E.rates.length?`${liste(E.rates)} ${E.rates.length>1?'n’ont rien trouvé et reprennent':'n’a rien trouvé et reprend'} une bouchée`:'Tout le monde en a rapporté une. Personne ne croque.';E.rates.forEach(p=>ACTEURS.jouer(p,'feu'))}
/* « Qui est-ce ? » : le haut du crâne d'abord, puis le cadre s'ouvre sur toute la photo */
let vuPortrait='',vueP=null;
function portrait(Q,ouvert,cle){const ph=$('photo'),v=$('photoI'),src=image(Q);vueP=[Q,ouvert];
 if(vuPortrait!==cle||ph.dataset.src!==src){vuPortrait=cle;ph.dataset.src=src;ph.hidden=true;ph.className='or cadre';v.alt=ouvert?Q.r:'Le haut d’un crâne';v.onerror=()=>ph.hidden=true;v.onload=()=>{if(ph.dataset.src!==src)return;ph.hidden=false;cadrer();anime(ph,'va');ph.offsetWidth;setTimeout(()=>ph.classList.add('glisse'),60)};v.src=src}
 else{v.alt=ouvert?Q.r:'Le haut d’un crâne';cadrer()}}
function cadrer(){const ph=$('photo'),v=$('photoI');if(!vueP||!v.naturalWidth||!ph.classList.contains('cadre'))return;const [Q,ouvert]=vueP,W=$('tv').clientWidth,H=$('tv').clientHeight,[a,b,c,d]=ouvert?[0,0,1,1]:Q.cadre,r=v.naturalWidth/v.naturalHeight*(c-a)/(d-b),h=Math.min(H*(ouvert?.67:.5),W*.8/r),w=h*r,L=w/(c-a),T=h/(d-b);
 Object.assign(v.parentNode.style,{width:w+'px',height:h+'px'});Object.assign(v.style,{width:L+'px',height:T+'px',left:-a*L+'px',top:-b*T+'px'})}
function dessineSortie(){const m=Math.min(...E.scores),ex=[0,1,2].filter(i=>E.scores[i]===m);$('egal').replaceChildren();
 if(E.out<0&&ex.length>1){txt('sNom','Égalité en bas du classement');txt('sTexte','Une question de rattrapage, à toi de l’inventer. Qui est éliminé ?');$('egal').append(...ex.map(i=>{const b=el('button','',noms[i]);b.onclick=()=>{retenir();sortir(i)};return b}))}
 else{if(E.out<0)E.out=ex[0];txt('sNom',`${noms[E.out]} est éliminé`);txt('sTexte','Mais il se venge : c’est lui qui prépare la dernière bouchée des deux finalistes.')}}
const sortir=i=>{E.out=i;joue('dehors');montrer()};
function dessinePodium(){const o=[0,1,2].sort((a,b)=>(a===E.out)-(b===E.out)||E.scores[b]-E.scores[a]),nul=E.scores[o[0]]===E.scores[o[1]];
 txt('pNom',nul?`Égalité ! Mort subite entre ${noms[o[0]]} et ${noms[o[1]]}`:`${noms[o[0]]} l’avait sur le bout de la langue`);
 $('marches').replaceChildren(...[[o[1],nul?23:16,nul?'or1':'arg'],[o[0],23,'or1'],[o[2],9,'bro']].map(([i,h,k])=>{const m=el('div','m'),f=el('div','fig '+k),b=el('div','marche',E.scores[i]);for(const z of ['corps','main','tete']){if(z==='main'&&PERSOS[i].id==='jnoun')continue;const v=el('img',z);v.src=`img/perso-${PERSOS[i].id}-${z}.webp`;v.alt='';f.append(v)}f.dataset.p=PERSOS[i].id;b.style.height=h+'cqh';b.prepend(el('small','',noms[i]));m.append(f,b);return m}));if(!nul)pluie()}
let anim=0;function pluie(c=$('pluie'),tant=()=>E.scene==='podium',langues=false){cancelAnimationFrame(anim);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const vie=new Image();vie.src='img/vie.webp';const x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,C=['#fff3e2','#ff4a1c','#ffcf24','#ff9a1f'],P=Array.from({length:170},(_,i)=>({x:Math.random()*W,y:-Math.random()*H,v:2+Math.random()*4,s:6+Math.random()*9,a:Math.random()*6,c:C[i%4]}));
 const pas=()=>{if(!tant())return x.clearRect(0,0,W,H);x.clearRect(0,0,W,H);for(const p of P){p.y+=p.v;p.a+=.06;if(p.y>H)p.y=-20;x.save();x.translate(p.x+Math.sin(p.a)*18,p.y);x.rotate(langues?p.a*.35:p.a);if(langues){if(vie.complete&&vie.naturalWidth){const q=p.s*4.6;if(p.s>10)x.drawImage(vie,-q*.37,-q/2,q*.74,q)}}else{x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2)}x.restore()}anim=requestAnimationFrame(pas)};pas()}

/* ---- La roue : l'hôte la lance quand il veut, le jeu reprend ensuite où il en était */
const cyl=Cylindre($('cylindre')),tapis=Tapis($('rTapis'));let finTour=0;const DUREE=calme?1500:7500;
const finRoue=()=>{clearTimeout(finTour);finTour=0;cyl.vide()},peutRoue=()=>allume&&!enFilm()&&!E.roue&&libre()&&!(E.scene==='titre'&&tic);
const max=i=>bourse(E.scores[i],E.out===i);
function ouvrirRoue(){if(!peutRoue())return;retenir();stop();arme='';finRoue();E.roue={num:Date.now(),phase:'mises',mises:[{},{},{}],res:null,bilan:null};joue('mises');montrer()}
function miser(i,m){const r=E.roue;if(r?.phase!=='mises'||!miseValable(m,max(i)))return;const plus=total(m)>total(r.mises[i]);r.mises[i]=m;if(plus)joue('jeton');montrer()}
function lancerRoue(){const r=E.roue;if(r?.phase!=='mises')return;r.phase='tourne';let x;do x=crypto.getRandomValues(new Uint8Array(1))[0];while(x>=252);r.res=x%9;
 cyl.lancer(r.res,DUREE,q=>joue('cran',q));joue('roule',DUREE/1000);montrer();const n=r.num;clearTimeout(finTour);finTour=setTimeout(()=>{if(E.roue?.num===n&&E.roue.phase==='tourne')payer()},DUREE+250)}
function payer(){const r=E.roue;r.bilan=r.mises.map((m,i)=>E.out===i?null:bilanMise(m,E.scores[i],r.res));r.bilan.forEach((b,i)=>{if(b)E.scores[i]+=b.d});r.phase='resultat';
 if(r.bilan.some(b=>b?.d>0)){joue('jackpot');anime($('eclair'),'va')}else joue(r.res?'faux2':'gong');montrer()}
function fermerRoue(){if(!E.roue||E.roue.phase==='tourne')return;if(E.roue.phase==='mises'){pile.pop()}E.roue=null;finRoue();if(E.scene==='question'&&E.etape==='chrono')tourner();else if(E.scene==='question'&&E.etape==='vote')minuter();else if(E.scene==='question'&&E.etape==='chasse')chasser();else if(enRire())rireOn();else if(E.scene==='question'&&E.etape==='depart')partir();else if(E.scene==='niveau'&&compte>0)compter();montrer()}
const avanceRoue=()=>E.roue.phase==='mises'?lancerRoue():fermerRoue();
function dessineRoue(){const r=E.roue,f=r.phase==='resultat';$('roue').className='sc '+r.phase;
 txt('rNom',r.phase==='mises'?'Faites vos jeux':r.phase==='tourne'?'Rien ne va plus':r.res?`Le ${r.res}, ${couleur(r.res)}`:'Zéro !');if(f)cyl.montre(r.res);
 tapis.jetons(c=>r.mises.flatMap((m,i)=>m[c]?[pion(i,m[c])]:[]));tapis.gagne(f?r.res:null);
 $('rJoueurs').replaceChildren(...noms.map((n,i)=>{const b=r.bilan?.[i],t=total(r.mises[i]),sec=max(i)===1&&E.scores[i]<=0,d=el('div','j'+(E.out===i?' out':'')+(b?.d>0?' main':'')),s=el('span','',n);d.style.setProperty('--c',JETONS[i]);
  s.append(el('small','',E.out===i?'éliminé':b?[b.d?(b.d>0?'+':'−')+pts(Math.abs(b.d)):b.mise&&!b.croque?'rend sa mise':b.mise||r.res===0?'':'n’a rien misé',b.croque?'croque !':''].filter(Boolean).join(', '):t?(sec?'joue une bouchée':'mise '+pts(t)):r.phase==='mises'?'réfléchit…':'n’a rien misé'));d.append(visage(i),s,el('b','',E.scores[i]));return d}))}

addEventListener('resize',()=>{if(E.scene==='question'){ajuster();cadrer()}});document.fonts?.ready.then(()=>{if(E.scene==='question')ajuster();realiser()});document.fonts?.load?.('20px "Bowlby One"').then(realiser,()=>{});
/* ---- L'ouverture : noir, les projecteurs s'allument, la caméra recule, le titre frappe */
let arrives=true;
function ouverture(){if(calme)return;arrives=false;realiser();const P=PLATEAU,l=$('logo'),d=Date.now(),ok=()=>E.scene==='titre'&&tic;l.classList.remove('pan');l.classList.add('cache');P.saute({cx:.502,cy:.23,zoom:3.6,lum:0,foyer:0});P.vers({lum:.5,zoom:3},1.6);
 setTimeout(()=>{if(!ok())return;P.vers({...LARGE,zoom:1.02},3.2);P.joie(1.3);anime($('eclair'),'va');l.classList.remove('cache');l.classList.add('pan')},1500);setTimeout(()=>{arrives=true;if(ok()){ACTEURS.arrivee();l.classList.add('haut')}},2250);setTimeout(()=>{if(ok())P.vers({cx:.5,cy:.56,zoom:1.3},1.6)},2500)}
/* ---- Le jeu */
const retenir=()=>{pile.push(JSON.stringify(E));if(pile.length>60)pile.shift()};
const stop=()=>{clearInterval(tic);clearTimeout(tic);tic=0};
function tourner(){stop();E.etape='chrono';tic=setInterval(()=>{E.reste--;if(E.reste<=0){stop();E.reste=0;E.grande=false;joue('gong');E.info='Temps écoulé ! Tout le monde reprend une bouchée.';E.etape='temps'}else joue('tic',E.reste<=5);montrer()},1000)}
const reserve={};
// Plusieurs images avec la réponse, une par une. Une image qui ne charge pas disparaît, les autres restent.
const precharger=n=>{for(const q of QUESTIONS[n])for(const u of [q.img,...(q.imgs||[]).map(x=>x[1])])if(u&&!reserve[u])(reserve[u]=new Image()).src=u};
let vuPhotos='';
function galerie(l,cle){const c=l.length?cle:'';if(vuPhotos===c)return;vuPhotos=c;const g=$('photos');g.hidden=!l.length;g.replaceChildren(...l.map(([nom,src,zoom,cadrage],i)=>{const f=el('figure','or'),d=el('div'),v=new Image();f.style.animationDelay=i*.45+'s';v.alt=nom;v.onerror=()=>f.remove();v.src=src;if(zoom)v.style.cssText=`object-position:${cadrage||'50% 50%'};transform:scale(${zoom})`;const w=el('span');w.append(v);d.append(w,el('figcaption','',nom));f.append(d);return f}))}
function niveau(n){stop();preparerIntro(n);precharger(n);E={...E,scene:'niveau',niv:n,qi:0,buzz:-1,rates:[],info:''};joue('niveau',n);compte=6;compter();montrer()}
function compter(){stop();tic=setInterval(()=>{compte--;if(compte<=0){stop();joue('croque')}else if(compte<=3)joue('tic',true);montrer()},1000)}
function poser(i){stop();E={...E,scene:'question',qi:i,etape:'lue',reste:20,buzz:-1,rates:[],info:'',votes:[null,null,null],justes:[],grande:false};joue('question');
 if(rafale()){E.etape='vote';E.reste=TEMPSR;E.info='Réponds sur ton téléphone';minuter()}else if(NIVEAUX[E.niv].portraits)tourner();else if(qs(E.niv)[i].choix?.length){E.etape='enonce';E.vus=0}else if(NIVEAUX[E.niv].chasse){E.trouve=[];E.duree=0;E.info='Rapporte tes photos au présentateur';partir()}else if(NIVEAUX[E.niv].rire){E.vies=Array(4).fill(NIVEAUX[E.niv].rire);E.arret=E.alerte=-1;E.duree=0;E.info='Quelqu’un rit ? Buzze !';partir()}montrer()}
/* l'hôte affiche les propositions une par une, à son rythme : personne ne buzze avant la dernière */
const enoncer=n=>{const c=qs(E.niv)[E.qi]?.choix?.length||0;E.vus=Math.min(c,n);joue('choix',E.vus);if(E.vus>=c)E.etape='lue';montrer()};
/* une photo montrée dès la question peut remplir l'écran. Elle se réduit seule dès qu'il y a autre chose à voir */
const agrandissable=()=>{const Q=!E.roue&&E.scene==='question'&&qs(E.niv)[E.qi];return !!(Q&&Q.montree&&image(Q))};
const grandePhoto=v=>{if(!agrandissable())return;E.grande=v;montrer()};
const enEnonce=()=>E.scene==='question'&&E.etape==='enonce';
function minuter(){stop();tic=setInterval(()=>{E.reste--;if(E.reste<=0)return reveler();joue('tic',E.reste<=3);montrer()},1000)}
/* la rafale : un vote par personne, la réponse tombe quand tout le monde a répondu ou à la fin du temps */
const jouent=()=>[0,1,2].filter(i=>E.out!==i&&(places[i]?.id||E.votes[i]!==null));
const liste=l=>l.map(i=>noms[i]).join(', ').replace(/, ([^,]*)$/,' et $1');
function voter(i,v){if(!rafale()||E.etape!=='vote'||E.out===i||E.votes[i]!==null||![0,1].includes(v))return;E.votes=E.votes.map((x,j)=>j===i?v:x);try{son();note(700+i*160,0,.16,{type:'triangle',v:.3})}catch{}montrer();
 const c=E.niv+'-'+E.qi,l=[0,1,2].filter(j=>E.out!==j&&places[j]?.id);if(l.length&&l.every(j=>E.votes[j]!==null))setTimeout(()=>{if(rafale()&&E.etape==='vote'&&c===E.niv+'-'+E.qi)reveler()},650)}
function reveler(garde){stop();if(!garde)retenir();E.reste=Math.max(0,E.reste);const Q=qs(E.niv)[E.qi],b=Q.choix.indexOf(Q.r),l=jouent();E.etape='reponse';E.justes=l.filter(i=>E.votes[i]===b);E.rates=l.filter(i=>E.votes[i]!==b);E.scores=E.scores.map((s,i)=>s+(E.justes.includes(i)?1:0));
 E.info=!l.length?'':!E.rates.length?'Personne ne croque':!E.justes.length?'Tout le monde croque':`${liste(E.rates)} ${E.rates.length>1?'reprennent':'reprend'} une bouchée`;
 joue(E.justes.length||!l.length?'bon':'faux');E.justes.forEach(i=>ACTEURS.jouer(i,'bon'));E.rates.forEach(i=>ACTEURS.jouer(i,'feu'));montrer()}
function apres(){if(E.qi+1<qs(E.niv).length)return poser(E.qi+1);if(E.niv<4)return niveau(E.niv+1);E.scene='podium';joue('victoire');montrer()}
/* ---- La bande-annonce : elle passe avant l'ouverture, « suite » la saute */
let filme=false,vuFilm=false;const film=$('film');
function lancerFilm(){filme=true;son();film.hidden=false;film.muted=muet;film.currentTime=0;montrer();film.play().catch(finFilm)}
function finFilm(){if(!filme)return;filme=false;film.pause();film.hidden=true;anime($('eclair'),'va');vuFilm=true;suite()}
film.onended=finFilm;film.onerror=()=>{film.dataset.absent=1;finFilm()};
/* ---- L'intro de manche : le présentateur l'explique en cinq secondes, « suite » la passe */
let intro=false;const filmM=$('filmM');
const commencer=()=>qs(E.niv).length?poser(0):(E.scene='question',E.qi=0,apres());
function preparerIntro(n){const f=NIVEAUX[n].intro;fermerIntro();if(f&&filmM.getAttribute('src')!==f){delete filmM.dataset.absent;filmM.src=f;filmM.preload='auto';filmM.load()}}
function lancerIntro(){const N=NIVEAUX[E.niv];if(!N.intro)return commencer();preparerIntro(E.niv);if(filmM.dataset.absent)return commencer();
 intro=true;son();txt('iNum',`Manche ${E.niv+1}`);txt('iNom',N.manche||N.titre||N.nom);filmM.muted=muet;filmM.currentTime=0;$('intro').hidden=false;anime($('iTitre'),'va');anime($('eclair'),'va');montrer();filmM.play().catch(finIntro)}
function fermerIntro(){if(!intro)return;intro=false;filmM.pause();$('intro').hidden=true}
function finIntro(){if(!intro)return;fermerIntro();anime($('eclair'),'va');commencer()}
filmM.onended=finIntro;filmM.onerror=()=>{if(!filmM.getAttribute('src'))return;filmM.dataset.absent=1;finIntro()};
const enFilm=()=>filme||intro;
function suite(sans){
 if(filme)return finFilm();
 if(intro)return finIntro();
 if(E.roue)return avanceRoue();
 if(E.scene==='titre'&&!tic){if(!vuFilm&&sans!==true&&!film.dataset.absent)return lancerFilm();vuFilm=false}
 if(E.scene==='podium')return;retenir();arme='';E.grande=false;
 if(E.scene==='titre'){if(tic){stop();return niveau(0)}E=neuf();joue('generique');$('titre').classList.add('part');ouverture();tic=setTimeout(()=>{tic=0;if(E.scene==='titre')niveau(0)},5200);if(calme)realiser();diffuser();return}
 if(E.scene==='niveau'){if(compte>0){compte=0;stop();joue('croque');return montrer()}return lancerIntro()}
 if(E.scene==='sortie')return E.out<0?0:niveau(4);
 if(E.etape==='vote')return reveler(true);
 if(E.etape==='depart'){go();return}
 if(E.etape==='rire'){if(!libre()){pile.pop();return}if(E.arret>=0){E.arret=-1;E.info='Fausse alerte. On reprend.'}else{retenir();finRire(-1)}return montrer()}
 if(E.etape==='chasse'){finChasse();joue('gong');return montrer()}
 if(E.etape==='enonce')return enoncer(E.vus+1);
 if(E.etape==='lue'){tourner();return montrer()}
 if(E.etape!=='reponse'){stop();E.etape='reponse';E.buzz=-1;E.info='';joue('revele');return montrer()}
 apres()}
function buzzer(i){if(E.roue||E.scene!=='question'||E.etape==='reponse'||E.etape==='temps'||E.etape==='vote'||E.etape==='enonce'||duree()||E.etape==='depart'||E.buzz>=0||E.rates.includes(i)||E.out===i)return;retenir();stop();E.grande=false;E.buzz=i;E.etape='buzz';E.info=`${noms[i]}, on t’écoute`;joue('buzz',i);montrer()}
function juger(ok,offre){if(E.roue||E.buzz<0)return;retenir();E.grande=false;const i=E.buzz;if(ok){if(!offre)E.scores[i]++;E.etape='reponse';E.info=offre?`${noms[i]} offre une bouchée à quelqu’un`:`Un point pour ${noms[i]}`;joue('bon')}
 else{E.rates=[...E.rates,i];E.buzz=-1;E.etape='lue';E.info=`${noms[i]} reprend une bouchée`;joue('faux');if([0,1,2].every(j=>E.rates.includes(j)||E.out===j)){E.etape='temps';E.info='Personne ne l’a. Tout le monde reprend une bouchée.';ACTEURS.tous('feu',E.out)}else if(NIVEAUX[E.niv].portraits)tourner()}montrer()}
function viser(i){if(E.roue)return;if(arme){retenir();const l=arme==='lait';E.scores[i]+=l?-2:1;if(l)joue('lait',i);E.info=l?`${noms[i]} a bu du lait : 2 points en moins`:'';arme='';return montrer()}buzzer(i)}
function annuler(){if(!pile.length)return;stop();clearTimeout(attente);fermerIntro();finRoue();E=JSON.parse(pile.pop());E.grande=false;if(E.etape==='chrono')E.etape='lue';compte=0;if(rafale()&&E.etape==='vote'){E.votes=[null,null,null];E.reste=TEMPSR;minuter()}if(E.scene==='question'&&E.etape==='chasse')chasser();if(enRire())rireOn();if(E.scene==='question'&&E.etape==='depart')partir();$('logo').className='';montrer()}

const plein=()=>{const r=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();r?.catch?.(()=>{})};
const couper=()=>{muet=!muet;film.muted=filmM.muted=muet;if(sortie)sortie.gain.value=muet?0:.8;diffuser()};
const recommencer=()=>{finRoue();fermerIntro();if(filme){filme=false;film.pause();film.hidden=true}retenir();stop();E=neuf();montrer()};
const points=(i,d)=>{retenir();E.scores[i]+=d;if(d===-2){joue('lait',i);E.info=`${noms[i]} a bu du lait : 2 points en moins`}montrer()};

/* ---- Nouvelle émission : nouveau code, personne à bord, aucun point. Les questions modifiées et les photos restent. */
function toutNeuf(){const v=R;finRoue();fermerIntro();if(filme){filme=false;film.pause();film.hidden=true}stop();clearTimeout(balai);balai=0;
 if(v){v.dire('jeu>tous',{t:'fin'});v.dire('hote>tous',{t:'fin'});setTimeout(()=>v.fin(),900)}
 code=alea(5);jeton=alea(12);places=[null,null,null];noms=[0,1,2].map(nomDe);hoteVu=montreHote=vuFilm=false;E=neuf();pile=[];arme='';compte=hoteA=0;course=[];vuA.fill(0);verA.fill(0);vueQ=barres=vuPortrait=vuCartes='';arrives=true;brancher();montrer()}

/* ---- Le salon : les gens rejoignent en scannant */
const base=location.href.replace(/[^/]*([?#].*)?$/,''),adresse={joueur:()=>base+'joueur.html#'+code,hote:()=>base+'hote.html#'+code+'.'+jeton};
let allume=false,montreHote=false,qrVu='';
function qr(t){if(qrVu===t)return;qrVu=t;const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;$('qr').innerHTML=`<svg viewBox="-3 -3 ${n+6} ${n+6}" shape-rendering="crispEdges" role="img" aria-label="QR code à scanner"><path fill="#fff" d="M-3 -3h${n+6}v${n+6}h-${n+6}z"/><path fill="#2a0508" d="${d}"/></svg>`}
function salon(){const h=!hoteVu||montreHote,t=$('titre');t.classList.toggle('eteint',!allume);if(!tic)t.classList.remove('part');qr(h?adresse.hote():adresse.joueur());$('carte').className=h?'or hote':'or';
 txt('carteT',h?'Présentateur, scanne ici':'Scanne pour jouer');txt('carteS',h?'Ton téléphone, ta régie':'Ton téléphone, ton buzzer');$('code').hidden=h;txt('code',code);$('places').hidden=h; // les prénoms seulement : les têtes attendent la bande-annonce
 $('places').replaceChildren(...places.map((p,i)=>{const d=el('div','j'+(p?' la':'')+(p&&!enLigne(i)?' rate':''));d.append(el('span','',p?p.nom:PERSOS[i].nom),el('b','',p?'✓':'?'));return d}))}
const vuA=[0,0,0],verA=[0,0,0];let hoteA=0;const enLigne=i=>!!places[i]&&Date.now()-vuA[i]<14000;

/* ---- Ce que voient les téléphones */
let R=null;
const libelle=()=>E.roue?{mises:'Rien ne va plus, on lance',tourne:'Ça tourne…',resultat:'Reprendre l’émission'}[E.roue.phase]:E.scene==='titre'?(filme?'Passer la bande-annonce':tic?'Passer le générique':'Lancer l’émission'):E.scene==='niveau'?(intro?'Passer l’intro':compte>0?'Croquer maintenant':'Lancer la manche'):E.scene==='sortie'?'Lancer la finale':E.scene==='question'?{enonce:'Afficher la proposition '+'ABCD'[E.vus],lue:'Lancer le chrono',chrono:'Montrer la réponse',vote:'Montrer la réponse',chasse:'Arrêter la chasse',depart:'Partir sans attendre',rire:E.arret>=0?'Fausse alerte':'Arrêter la manche',temps:'Montrer la réponse',reponse:E.qi+1<qs(E.niv).length?'Question suivante':E.niv<4?'Niveau suivant':'Voir le podium'}[E.etape]||'':'';
const moment=()=>[E.roue?E.roue.num+E.roue.phase:'',E.scene,E.niv,E.qi,E.etape,E.vus,E.buzz,tic&&E.scene==='titre'?1:0,filme?1:0,intro?1:0,E.scene==='niveau'&&compte>0?1:0].join();
function diffuser(){if(!R)return;const c={v:VERSION,scene:E.scene,niv:E.niv,etape:E.etape,buzz:E.buzz,rates:E.rates,scores:E.scores,out:E.out,noms,ids:places.map(p=>p?.id||''),part:E.scene==='titre'&&(!!tic||filme),film:filme,intro,compte:E.scene==='niveau'?compte:0,raf:rafale()?{cle:E.niv+'-'+E.qi,choix:qs(E.niv)[E.qi]?.choix,a:E.votes.map(v=>v!==null),justes:E.justes}:null,dep:!E.roue&&E.scene==='question'&&E.etape==='depart'?E.reste:0,rire:!E.roue&&E.scene==='question'&&NIVEAUX[E.niv].rire?{vies:E.vies,arret:E.arret,alerte:E.alerte}:null,chasse:!E.roue&&E.scene==='question'&&NIVEAUX[E.niv].chasse?Array.from({length:NIVEAUX[E.niv].chasse},(_,i)=>E.trouve[i]??null):null,roue:E.roue?{...E.roue,seq:undefined,res:E.roue.phase==='resultat'?E.roue.res:null}:null,h:Date.now()};
 const Q=E.scene==='question'?qs(E.niv)[E.qi]:null,s=E.scene==='question'?qs(E.niv)[E.qi+1]:E.scene==='niveau'?qs(E.niv)[0]:null,m=Math.min(...E.scores);
 R.dire('jeu>tous',{t:'etat',...c});
 R.dire('hote>tous',{t:'etat',...c,Q,suivante:s?.q||'',reste:E.reste,info:E.info,manque:manque(),photos:Object.keys(photos),recue,vieux:places.map((p,i)=>!!p?.id&&enLigne(i)&&verA[i]!==VERSION),grande:agrandissable()?!!E.grande:null,num:E.qi+1,total:qs(E.niv).length,suite:libelle(),moment:moment(),muet,allume,ligne:places.map((_,i)=>enLigne(i)),annule:pile.length>0,ex:E.scene==='sortie'&&E.out<0?[0,1,2].filter(i=>E.scores[i]===m):[]})}
const renommer=()=>{noms=[0,1,2].map(nomDe);montrer()};

/* ---- Les buzz : on attend un court instant et on garde le premier qui a appuyé, pas le premier message arrivé */
let course=[];
function recuBuzz(i,t){const n=Date.now();t=Math.min(n,Math.max(n-1200,t||n));
 if(E.roue)return;
 if(E.scene==='titre'){if(!tic&&!filme&&allume){joue('buzz',i);ACTEURS.jouer(i,'bon');const d=$('places').children[i];if(d)anime(d,'main')}return}
 if(enRire())return denoncer(i);
 if(E.scene==='question'&&E.etape==='chasse'){joue('buzz',i);E.info=`${noms[i]} en a une !`;return montrer()}
 if(E.scene!=='question'||!['lue','chrono'].includes(E.etape)||E.rates.includes(i)||E.out===i)return;
 course.push([t,i]);if(course.length===1)setTimeout(()=>{const g=course.sort((a,b)=>a[0]-b[0])[0][1];course=[];buzzer(g)},160)}
let recue='';const clesPhotos=()=>[...QUESTIONS.flat().map(q=>q.perso)].filter(Boolean);
const manque=()=>QUESTIONS.flat().filter(q=>q.perso&&!photos[q.perso]).map(q=>q.perso);
function recuPhoto(o){if(!clesPhotos().includes(o.cle)||!/^data:image\/jpeg;base64,[\w+/=]+$/.test(o.data||'')||o.data.length>500000)return;const la=E.scene==='question'?qs(E.niv)[E.qi]:null;photos[o.cle]=o.data;try{localStorage.setItem('sbl-photos',JSON.stringify(photos))}catch{}
 if(la&&NIVEAUX[E.niv].portraits)E.qi=Math.max(0,qs(E.niv).indexOf(la));vuPortrait=vuCartes='';recue=o.cle;montrer();recue=''}
const ORDRES={grande(o){grandePhoto(!!o.v)},tout(o){if(!E.roue&&enEnonce()&&o.moment===moment()){retenir();E.grande=false;enoncer(9)}},photo:recuPhoto,trouve(o){trouver(o.i,o.p)},ri(o){aRi(o.i)},roue:ouvrirRoue,fermer(o){if(o.moment===moment())fermerRoue()},mise(o){if(o.num===E.roue?.num&&!enLigne(o.i))miser(o.i,o.mises)},suite(o){if(o.moment===moment())suite()},sansfilm(){if(E.scene==='titre'&&!tic&&!filme&&allume)suite(true)},bon(){juger(true)},offre(){juger(true,true)},faux(){juger(false)},buzz(o){buzzer(o.i)},vote(o){voter(o.i,o.v)},points(o){points(o.i,o.d)},annuler,son:couper,nouvelle:recommencer,zero:toutNeuf,
 sortir(o){if(E.scene==='sortie'&&E.out<0){retenir();sortir(o.i)}},liberer(o){places[o.i]=null;renommer()},nom(o){const n=String(o.nom||'').trim().slice(0,14);if(!n)return;places[o.i]={id:places[o.i]?.id||'',nom:n};renommer()},
 niveau(o){retenir();niveau(o.n)},questions(){R.dire('hote>tous',{t:'questions',retouches})},retouches(o){retouches=o.retouches||{};montrer();R.dire('hote>tous',{t:'questions',retouches})}};
function recu(canal,o){
 if(canal==='hote>tv'){const neufH=!hoteVu||Date.now()-hoteA>14000;hoteA=Date.now();if(!hoteVu){hoteVu=true;montreHote=false;montrer()}if(o.t==='coucou'){if(neufH||o.neuf)diffuser();return}if(E.roue&&['bon','offre','faux','buzz','points','vote','sortir','niveau','sansfilm'].includes(o.t))return;ORDRES[o.t]?.(o);return}
 const i=places.findIndex(p=>p&&p.id&&p.id===o.id);
 if(o.t==='heure'){R.dire('jeu>tous',{t:'heure',id:o.id,a:o.a,tv:Date.now()});if(i>=0){const a=enLigne(i)&&verA[i]===o.v;vuA[i]=Date.now();verA[i]=o.v;if(!a)montrer()}return}
 if(o.t==='rejoindre'){const k=o.perso;if(!Number.isInteger(k)||!PERSOS[k])return;
  if(places[k]?.id&&places[k].id!==o.id&&enLigne(k)){R.dire('jeu>tous',{t:'pris',id:o.id,nom:PERSOS[k].nom});return}
  if(i>=0&&i!==k)places[i]=null;const n=places[k]?.nom||PERSOS[k].nom;
  const nouveau=!places[k];places[k]={id:o.id,nom:n};vuA[k]=Date.now();if(nouveau&&allume&&E.scene==='titre'){joue('revele');PLATEAU.joie(.5)}renommer();return}
 if(i<0)return;vuA[i]=Date.now();if(o.t==='buzz')recuBuzz(i,o.h);if(o.t==='vote'&&o.cle===E.niv+'-'+E.qi)voter(i,o.v);if(o.t==='mise'&&E.roue&&o.num===E.roue.num){const q=E.roue.seq||=[0,0,0];if(o.n>q[i]){q[i]=o.n;miser(i,o.mises)}}if(o.t==='partir'){places[i]=null;renommer()}}
let ligne=0;function brancher(){const l=++ligne;R=null;$('reseau').hidden=false;Reseau({code,jeton,canaux:['jeu>tv','hote>tv'],recu(c,o){if(l===ligne)recu(c,o)},etat(n){if(l!==ligne)return;$('reseau').hidden=n>0;if(n)diffuser()}}).then(x=>{if(l!==ligne)return x.fin();R=x;diffuser()})}
brancher();setInterval(()=>{diffuser();if(E.scene==='titre'&&!tic&&!filme)salon()},4000);

/* s'il reste une émission sur ce PC, on choisit : en commencer une nouvelle, ou reprendre celle-là */
const reste=hoteVu||places.some(Boolean)||E.scene!=='titre';
const allumer=()=>{allume=true;son();plein();navigator.wakeLock?.request('screen').catch(()=>{});$('allume').hidden=true;if(E.scene==='question'&&E.etape==='chasse')chasser();if(enRire())reprendreR();if(E.scene==='question'&&E.etape==='depart')partir();PLATEAU.saute({lum:0,zoom:1.6});joue('niveau',1);anime($('eclair'),'va');montrer()};
$('lancer').onclick=()=>{if(reste)toutNeuf();allumer()};$('reprise').onclick=allumer;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&allume)navigator.wakeLock?.request('screen').catch(()=>{})});
/* touches de secours, si un téléphone lâche */
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;if(!allume){if(!reste&&(e.key===' '||e.key==='Enter')){e.preventDefault();$('lancer').click()}return}const n=/^(?:Digit|Numpad)([123])$/.exec(e.code),m=/^(?:Digit|Numpad)([1-6])$/.exec(e.code),k=e.key.toLowerCase();
 if(m&&!arme&&!filme&&allume&&rafale()&&E.etape==='vote'){e.preventDefault();return voter((m[1]-1)%3,m[1]>3?1:0)}
 if(m&&m[1]<5&&!arme&&!E.roue&&!filme&&enRire()){e.preventDefault();return aRi(m[1]-1)}
 if(n&&!arme&&!E.roue&&!filme&&E.scene==='question'&&E.etape==='chasse'){e.preventDefault();return trouver(Array.from({length:NIVEAUX[E.niv].chasse},(_,i)=>E.trouve[i]??null).indexOf(null),n[1]-1)}
 if(n){e.preventDefault();return enFilm()?0:viser(n[1]-1)}const f={' ':suite,v:()=>juger(true),b:()=>juger(true,true),x:()=>juger(false),l:()=>arme='lait','+':()=>arme='plus',r:ouvrirRoue,p:()=>grandePhoto(!E.grande),z:annuler,f:plein,s:couper,h:()=>{montreHote=!montreHote;if(E.scene==='titre')salon()}}[k];if(f){e.preventDefault();document.activeElement?.blur?.();if(!enFilm()||[suite,plein,couper].includes(f)||intro&&f===annuler)f()}});
if(E.roue)E.roue=null;E.out=-1;if(E.scene==='sortie')E.scene='podium';if(E.etape==='chrono')E.etape='lue';precharger(E.niv);[0,1,2].forEach(i=>(reserve[photoDe(i)]=new Image()).src=photoDe(i));for(const z of ['corps','main','tete','visage'])(reserve[z]=new Image()).src=`img/perso-presentateur-${z}.webp`;txt('lancer',reste?'Nouvelle émission':'Allumer le plateau');$('reprise').hidden=!reste;txt('repriseOu',E.scene==='titre'?'Au salon':E.scene==='podium'?'Au podium':`Manche ${E.niv+1}, scores ${E.scores.join(' · ')}`);montrer();
}
