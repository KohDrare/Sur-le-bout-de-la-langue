{
const $=i=>document.getElementById(i),app=$('app'),CLE='sbl-joueur';
let M={};try{M=JSON.parse(localStorage.getItem(CLE))||{}}catch{}
M.id||=alea(12);const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(M))}catch{}};
const propre=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),lien=propre(location.hash.slice(1).split('.')[0]);
let R=null,S=null,moi=-1,ecart=0,rtt=1e9,place,dernier=0,avant='',A,tv=0;
$('nom').value=M.nom||'';$('code').value=lien||M.code||'';$('lCode').hidden=lien.length===5;
/* chacun prend son personnage : il décide du pupitre et de l'animation du buzz */
const qui=()=>[...$('qui').querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',M.perso===i));
PERSOS.forEach((p,i)=>{const b=document.createElement('button'),im=new Image(),t=document.createElement('span');b.type='button';im.src=`img/perso-${p.id}-visage.webp`;im.alt='';t.textContent=p.nom;b.append(im,t);b.onclick=()=>{const v=$('nom').value.trim();M.perso=i;if(!v||PERSOS.some(q=>q.nom===v))$('nom').value=p.nom;qui()};$('qui').append(b)});qui();
const mot=t=>$('mot').textContent=t;

/* petits retours : vibration et son dans le téléphone */
const vibre=x=>{try{navigator.vibrate?.(x)}catch{}};
const bip=(f,d=.12,v=.25)=>{try{const o=A.createOscillator(),g=A.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+d);o.connect(g).connect(A.destination);o.start();o.stop(A.currentTime+d)}catch{}};
const veille=()=>navigator.wakeLock?.request('screen').catch(()=>{});
const flash=()=>{app.classList.remove('flash');app.offsetWidth;app.classList.add('flash')};

async function entrer(p){place=p;M.nom=$('nom').value.trim();M.code=lien||propre($('code').value);if(!Number.isInteger(M.perso))return mot('Choisis ton personnage.');if(!M.nom||M.code.length!==5)return mot('Il faut ton nom et les 5 caractères du code.');garde();mot('Je cherche la partie…');$('reprendre').replaceChildren();
 try{A||=new (window.AudioContext||webkitAudioContext)();A.resume()}catch{}veille();
 if(R&&R.code!==M.code){R.fin();R=null}
 if(!R){const code=M.code;R=await Reseau({code,canaux:['jeu>tous'],recu,etat:n=>{$('reseau').hidden=n>0;if(n)salut()}});R.code=code}
 salut();setTimeout(()=>{if(moi<0&&!$('reprendre').children.length)mot('Pas de réponse. Vérifie le code et que la télé est allumée.')},7000)}
const salut=()=>{if(!R||!M.nom)return;R.sur('jeu>tv',{t:'rejoindre',id:M.id,nom:M.nom,perso:M.perso,place});heure()};
const heure=()=>R?.dire('jeu>tv',{t:'heure',id:M.id,a:Date.now()});
setInterval(()=>{if(moi>=0)heure();if(R&&tv)$('reseau').hidden=Date.now()-tv<13000},4000);

function recu(_,o){tv=Date.now();
 if(o.t==='heure'){if(o.id!==M.id)return;const n=Date.now(),d=n-o.a;if(d<rtt*1.2){rtt=Math.min(rtt,d);ecart=o.tv-(o.a+d/2)}return}
 if(o.t==='plein'&&o.id===M.id){mot('Les 3 places sont prises.');$('reprendre').replaceChildren(...o.libres.map((n,i)=>{if(!n)return '';const b=document.createElement('button');b.textContent='Reprendre la place de '+n;b.onclick=()=>entrer(i);return b}));return}
 if(o.t!=='etat'||S&&o.h<S.h)return;S=o;const etais=moi;moi=o.ids.indexOf(M.id);if(moi<0&&etais>=0){mot('Tu n’es plus dans la partie.');$('entree').hidden=false;$('jeu').hidden=true;return}if(moi>=0){place=undefined;peindre()}}

function peindre(){$('entree').hidden=true;$('jeu').hidden=false;$('moi').textContent=S.noms[moi];$('pts').textContent=S.scores[moi];
 const q=S.scene==='question',ouvert=q&&['lue','chrono'].includes(S.etape)&&!S.rates.includes(moi)&&S.out!==moi;let c='attend',t='Regarde la télé';
 if(S.scene==='titre'){c=S.part?'attend':'pret';t=S.part?'Ça commence !':'Teste ton buzzer'}
 else if(S.out===moi&&S.scene!=='podium')t='Éliminé. Prépare leur bouchée !';
 else if(S.scene==='niveau')t=S.compte>0?`On croque dans ${Math.min(5,S.compte)}`:'Croque !';
 else if(ouvert){c='pret';t='Buzze !'}
 else if(q&&S.buzz===moi){c='main';t=S.etape==='reponse'?'Bravo !':'À toi !'}
 else if(q&&S.etape==='buzz')t=`${S.noms[S.buzz]} a la main`;
 else if(q&&S.rates.includes(moi)&&S.etape!=='reponse')t='Raté, une bouchée !';
 else if(q&&S.etape==='temps')t='Trop tard, une bouchée !';
 else if(S.scene==='sortie')t=S.out<0?'Égalité…':'Tu es en finale !';
 else if(S.scene==='podium'){const r=[0,1,2].sort((a,b)=>(a===S.out)-(b===S.out)||S.scores[b]-S.scores[a]);const nul=S.scores[r[0]]===S.scores[r[1]];if(nul&&S.out!==moi)t='Mort subite !';else if(r[0]===moi){c='main';t='Tu as gagné !'}else t=r[1]===moi?'Deuxième':'Troisième'}
 $('dit').textContent=t;app.className='joueur '+c;
 const n=c+t;if(n!==avant){if(c==='main'){vibre([80,50,160]);bip(880,.25);flash()}else if(t.startsWith('Raté')){vibre(400);bip(130,.4)}else if(t==='Buzze !'&&!avant.includes('Buzze'))vibre(30);avant=n}}

function buzz(){const n=Date.now();if(n-dernier<350||moi<0||!R)return;dernier=n;$('buzzer').classList.add('bas');setTimeout(()=>$('buzzer').classList.remove('bas'),160);
 if(!app.classList.contains('pret'))return vibre(15);vibre(60);bip([1200,300,620][moi],.16);flash();R.sur('jeu>tv',{t:'buzz',id:M.id,h:Math.round(n+ecart)})}
$('buzzer').addEventListener('pointerdown',e=>{e.preventDefault();buzz()});
/* certains téléphones Android et les petites télécommandes à selfie envoient une vraie touche */
addEventListener('keydown',e=>{if($('jeu').hidden||e.repeat)return;if(['AudioVolumeUp','AudioVolumeDown','VolumeUp','VolumeDown','Enter',' '].includes(e.key)&&!e.target.closest('footer')){e.preventDefault();buzz()}});
addEventListener('contextmenu',e=>e.preventDefault());

/* secouer ou frapper le téléphone */
let secoue=false,g=null;
const choc=e=>{const a=e.acceleration,b=e.accelerationIncludingGravity;let f;if(a&&a.x!==null)f=Math.hypot(a.x,a.y,a.z);else if(b&&b.x!==null){const v=[b.x,b.y,b.z];f=g?Math.hypot(...v.map((x,i)=>x-g[i])):0;g=g?g.map((x,i)=>x*.8+v[i]*.2):v}else return;if(f>17)buzz()};
$('secoue').onclick=async()=>{if(secoue){secoue=false;removeEventListener('devicemotion',choc)}else{try{if(window.DeviceMotionEvent?.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')throw 0;if(!window.DeviceMotionEvent)throw 0;secoue=true;addEventListener('devicemotion',choc)}catch{$('secoue').textContent='Mouvement refusé par le téléphone';return}}$('secoue').setAttribute('aria-pressed',secoue);$('secoue').textContent=secoue?'Secoue pour buzzer : activé':'Buzzer en secouant'};
$('partir').onclick=()=>{if($('partir').textContent==='Quitter'){$('partir').textContent='Sûr ?';setTimeout(()=>$('partir').textContent='Quitter',2500);return}R.sur('jeu>tv',{t:'partir',id:M.id});$('partir').textContent='Quitter'};
$('form').onsubmit=e=>{e.preventDefault();document.activeElement?.blur();entrer()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&moi>=0){veille();salut()}});
if(M.nom&&Number.isInteger(M.perso)&&M.code&&M.code===lien)entrer();
}
