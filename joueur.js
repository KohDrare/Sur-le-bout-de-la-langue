{
const $=i=>document.getElementById(i),app=$('app'),CLE='sbl-joueur';
let M={};try{M=JSON.parse(localStorage.getItem(CLE))||{}}catch{}
M.id||=alea(12);const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(M))}catch{}};
const propre=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),lien=propre(location.hash.slice(1).split('.')[0]);
let R=null,S=null,moi=-1,ecart=0,rtt=1e9,dernier=0,avant='',A,tv=0;
$('code').value=lien||M.code||'';$('lCode').hidden=lien.length===5;
/* chacun touche son prénom. On ne montre pas les personnages ici : ils sont révélés à la télé */
const qui=()=>[...$('qui').querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',M.perso===i));
PERSOS.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p.nom;b.onclick=()=>{M.perso=i;qui();entrer()};$('qui').append(b)});
const mot=t=>$('mot').textContent=t;

/* petits retours : vibration et son dans le téléphone */
const vibre=x=>{try{navigator.vibrate?.(x)}catch{}};
const bip=(f,d=.12,v=.25)=>{try{const o=A.createOscillator(),g=A.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+d);o.connect(g).connect(A.destination);o.start();o.stop(A.currentTime+d)}catch{}};
const veille=()=>navigator.wakeLock?.request('screen').catch(()=>{});
const flash=()=>{app.classList.remove('flash');app.offsetWidth;app.classList.add('flash')};

async function entrer(){M.code=lien||propre($('code').value);if(M.code.length!==5)return mot('Tape d’abord les 5 caractères du code.');garde();mot('Je cherche la partie…');
 try{A||=new (window.AudioContext||webkitAudioContext)();A.resume()}catch{}veille();
 if(R&&R.code!==M.code){R.fin();R=null}
 if(!R){const code=M.code;R=await Reseau({code,canaux:['jeu>tous'],recu,etat:n=>{$('reseau').hidden=n>0||$('form').hidden;if(n)salut()}});R.code=code}
 salut();setTimeout(()=>{if(moi<0&&$('mot').textContent.startsWith('Je cherche'))mot('Pas de réponse. Vérifie le code et que la télé est allumée.')},7000)}
const salut=()=>{if(!R||!Number.isInteger(M.perso))return;R.sur('jeu>tv',{t:'rejoindre',id:M.id,perso:M.perso});heure()};
const heure=()=>R?.dire('jeu>tv',{t:'heure',v:VERSION,id:M.id,a:Date.now()});
setInterval(()=>{if(moi>=0)heure();if(R&&tv)$('reseau').hidden=Date.now()-tv<13000},4000);

function recu(_,o){tv=Date.now();
 if(o.t==='heure'){if(o.id!==M.id)return;const n=Date.now(),d=n-o.a;if(d<rtt*1.2){rtt=Math.min(rtt,d);ecart=o.tv-(o.a+d/2)}return}
 if(o.t==='pris'){if(o.id===M.id)mot(`${o.nom} est déjà pris. Si c’est toi, réessaie dans 15 secondes.`);return}
 if(o.t==='fin'){R?.fin();R=null;S=null;moi=-1;tv=0;$('reseau').hidden=true;$('jeu').hidden=true;$('entree').hidden=false;$('form').hidden=true;app.className='joueur';return mot('Nouvelle émission. Scanne le nouveau QR sur la télé.')}
 if(o.t!=='etat'||S&&o.h<S.h)return;S=o;aJour(o.v);const etais=moi;moi=o.ids.indexOf(M.id);if(moi<0&&etais>=0){mot('Tu n’es plus dans la partie.');$('entree').hidden=false;$('jeu').hidden=true;return}if(moi>=0)peindre()}

/* la roue : le buzzer laisse la place au tapis */
let vuDep=0,honte=false,phase='',envoi=0,nMise=0;
const envoyer=()=>{envoi=Date.now();nMise=Math.max(nMise+1,envoi);if(S?.roue&&R)R.sur('jeu>tv',{t:'mise',id:M.id,num:S.roue.num,n:nMise,mises:panneau.mises})};
let groupe=0;const panneau=Panneau($('casino'),()=>{envoi=Date.now();clearTimeout(groupe);groupe=setTimeout(envoyer,120);bip(1500,.05,.12)});
const pareil=(a,b)=>{const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>a[x]===b[x])};
function peindreRoue(){const r=S.roue,out=S.out===moi,p=r.num+r.phase,neuf=p!==phase,b=r.bilan?.[moi],o={i:moi,ouvert:r.phase==='mises'&&!out,res:r.res};phase=p;
 $('casino').classList.toggle('sorti',out);
 if(r.phase!=='resultat'){o.max=bourse(S.scores[moi],out);o.sec=!out&&S.scores[moi]<=0}
 if(neuf){if(r.phase==='mises')clearTimeout(groupe);o.mises=r.mises[moi]}
 else if(r.phase==='mises'&&Date.now()-envoi>2500&&!pareil(panneau.mises,r.mises[moi]))envoyer();
 panneau.maj(o);let t=r.phase==='mises'?'Faites vos jeux':'Rien ne va plus';
 if(b)t=b.d>0?'+'+pts(b.d)+'\u00a0!':b.d<0?'−'+pts(-b.d):b.mise&&!b.croque?'Tu rends ta mise':b.croque?'Croque !':'Tu n’as rien misé';
 if(b&&b.croque&&b.d)t+=' Et tu croques.';if(out)t=r.phase==='mises'?'Éliminé. Regarde-les tout perdre.':'Regarde la télé';
 $('dit').textContent=t;app.className='joueur joue '+(b?.d>0?'main':'');avant='';
 if(neuf){if(r.phase==='mises'){vibre([60,40,60]);flash()}else if(b?.d>0){vibre([80,50,160]);bip(880,.25);flash()}else if(b&&(b.d<0||b.croque)){vibre(400);bip(130,.4)}}}
/* la rafale : deux gros boutons à la place du buzzer */
let choisi=null,cleV='',envoiV=0;
[...$('duel').children].forEach((b,v)=>b.onclick=()=>{if(choisi!==null||S?.etape!=='vote'||!S.raf)return;choisi=v;vibre(60);bip([1200,300,620][moi],.16);R.sur('jeu>tv',{t:'vote',id:M.id,v,cle:S.raf.cle});envoiV=Date.now();peindre()});
function peindre(){$('duel').hidden=true;$('casino').hidden=!S.roue;$('buzzer').hidden=!!S.roue;document.querySelector('#jeu footer').hidden=!!S.roue;
 if(S.roue){$('entree').hidden=true;$('jeu').hidden=false;$('moi').textContent=S.noms[moi];$('pts').textContent=S.scores[moi];return peindreRoue()}phase='';
 $('entree').hidden=true;$('jeu').hidden=false;$('moi').textContent=S.noms[moi];$('pts').textContent=S.scores[moi];
 const q=S.scene==='question',ouvert=q&&['lue','chrono'].includes(S.etape)&&!S.rates.includes(moi)&&S.out!==moi;let c='attend',t='Regarde la télé';
 if(S.scene==='titre'){c=S.part?'attend':'pret';t=S.part?'Ça commence !':'Teste ton buzzer'}
 else if(S.out===moi&&S.scene!=='podium')t='Éliminé. Prépare leur bouchée !';
 else if(S.scene==='niveau')t=S.intro?'Écoute le présentateur':S.compte>0?`On croque dans ${Math.min(5,S.compte)}`:'Croque !';
 else if(q&&S.etape==='enonce')t='Attends les propositions…';
 else if(ouvert){c='pret';t='Buzze !'}
 else if(q&&S.buzz===moi){c='main';t=S.etape==='reponse'?'Bravo !':'À toi !'}
 else if(q&&S.etape==='buzz')t=`${S.noms[S.buzz]} a la main`;
 else if(q&&S.rates.includes(moi)&&S.etape!=='reponse')t='Raté, une bouchée !';
 else if(q&&S.etape==='temps')t='Trop tard, une bouchée !';
 else if(S.scene==='sortie')t=S.out<0?'Égalité…':'Tu es en finale !';
 else if(S.scene==='podium'){const r=[0,1,2].sort((a,b)=>(a===S.out)-(b===S.out)||S.scores[b]-S.scores[a]);const nul=S.scores[r[0]]===S.scores[r[1]];if(nul&&S.out!==moi)t='Mort subite !';else if(r[0]===moi){c='main';t='Tu as gagné !'}else t=r[1]===moi?'Deuxième':'Troisième'}
 if(!S.raf||S.etape==='vote'&&(S.raf.cle!==cleV||!S.raf.a[moi]&&Date.now()-envoiV>2500)){choisi=null;cleV=S.raf?S.raf.cle:''}
 const vote=S.raf&&S.etape==='vote'&&S.out!==moi,fait=choisi!==null||S.raf?.a[moi];$('duel').hidden=!vote;$('buzzer').hidden=!!vote;
 if(vote){c='attend';t=fait?'C’est noté':'Réponds !';[...$('duel').children].forEach((b,i)=>{b.textContent=S.raf.choix[i];b.disabled=!!fait;b.setAttribute('aria-pressed',choisi===i)})}
 else if(S.raf&&S.etape==='reponse'&&S.out!==moi){if(S.raf.justes.includes(moi)){c='main';t='Bien vu !'}else t='Raté, une bouchée !'}
 if(S.dep){c='attend';t=String(S.dep)}
 else if(S.rire){const v=S.rire.vies[moi],a=S.rire.alerte;if(S.etape==='rire'&&a>=0){c='attend';t=a===moi?'TU AS RI !':`${a<3?S.noms[a]:'Le présentateur'} a ri !`}else if(S.etape==='rire'){c=S.rire.arret>=0?'attend':'pret';t=S.rire.arret>=0?'Arrêt ! Qui a ri ?':v?`Reste de marbre. ${v} vie${v>1?'s':''}`:'Sorti. Surveille-les !'}else{const g=S.rire.vies.filter(Boolean).length===1?S.rire.vies.findIndex(Boolean):-1;c=g===moi?'main':'attend';t=g===moi?'Tu n’as pas craqué !':g===3?'Trempe dans la sauce !':g<0?'Fini !':`${S.noms[g]} gagne`}}
 if(S.chasse&&!S.dep){const k=S.chasse.filter(p=>p===moi).length;if(S.etape==='chasse'){c='pret';t=k?`${k} trouvée${k>1?'s':''}. Continue !`:'Ta photo : 5. Une autre : 2.'}else{c=k?'main':'attend';t=k?`${k} photo${k>1?'s':''} !`:'Raté, une bouchée !'}}
 $('dit').textContent=t;app.className='joueur '+c+(S.dep?' depart':'')+(S.rire&&S.rire.alerte===moi?' honte':'');if(S.dep&&S.dep!==vuDep)vibre(S.dep>1?60:[80,40,220]);vuDep=S.dep;if(S.rire&&S.rire.alerte===moi&&!honte)vibre([500,80,500]);honte=!!S.rire&&S.rire.alerte===moi;
 const n=c+t;if(n!==avant){if(c==='main'){vibre([80,50,160]);bip(880,.25);flash()}else if(t.startsWith('Raté')){vibre(400);bip(130,.4)}else if(t==='Buzze !'&&!avant.includes('Buzze'))vibre(30);avant=n}}

function buzz(){if(S?.roue)return;const n=Date.now();if(n-dernier<350||moi<0||!R)return;dernier=n;$('buzzer').classList.add('bas');setTimeout(()=>$('buzzer').classList.remove('bas'),160);
 if(!app.classList.contains('pret'))return vibre(15);vibre(60);bip([1200,300,620][moi],.16);flash();R.sur('jeu>tv',{t:'buzz',id:M.id,h:Math.round(n+ecart)})}
$('buzzer').addEventListener('pointerdown',e=>{e.preventDefault();buzz()});
/* certains téléphones Android et les petites télécommandes à selfie envoient une vraie touche */
addEventListener('keydown',e=>{if($('jeu').hidden||S?.roue||e.repeat)return;if(['AudioVolumeUp','AudioVolumeDown','VolumeUp','VolumeDown','Enter',' '].includes(e.key)&&!e.target.closest('footer')){e.preventDefault();buzz()}});
addEventListener('contextmenu',e=>e.preventDefault());

/* secouer ou frapper le téléphone */
let secoue=false,g=null;
const choc=e=>{const a=e.acceleration,b=e.accelerationIncludingGravity;let f;if(a&&a.x!==null)f=Math.hypot(a.x,a.y,a.z);else if(b&&b.x!==null){const v=[b.x,b.y,b.z];f=g?Math.hypot(...v.map((x,i)=>x-g[i])):0;g=g?g.map((x,i)=>x*.8+v[i]*.2):v}else return;if(f>17)buzz()};
$('secoue').onclick=async()=>{if(secoue){secoue=false;removeEventListener('devicemotion',choc)}else{try{if(window.DeviceMotionEvent?.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')throw 0;if(!window.DeviceMotionEvent)throw 0;secoue=true;addEventListener('devicemotion',choc)}catch{$('secoue').textContent='Mouvement refusé par le téléphone';return}}$('secoue').setAttribute('aria-pressed',secoue);$('secoue').textContent=secoue?'Secoue pour buzzer : activé':'Buzzer en secouant'};
$('partir').onclick=()=>{if($('partir').textContent==='Quitter'){$('partir').textContent='Sûr ?';setTimeout(()=>$('partir').textContent='Quitter',2500);return}R.sur('jeu>tv',{t:'partir',id:M.id});$('partir').textContent='Quitter'};
$('form').onsubmit=e=>{e.preventDefault();document.activeElement?.blur()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&moi>=0){veille();salut()}});
addEventListener('hashchange',()=>location.reload());
qui();if(Number.isInteger(M.perso)&&M.code&&M.code===lien)entrer();
}
