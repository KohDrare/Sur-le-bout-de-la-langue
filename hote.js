{
const $=i=>document.getElementById(i),CLE='sbl-hote',txt=(i,t)=>$(i).textContent=t||'';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},bt=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
let [code,jeton]=location.hash.slice(1).split('.');try{if(code&&jeton)localStorage.setItem(CLE,code+'.'+jeton);else [code,jeton]=(localStorage.getItem(CLE)||'').split('.')}catch{}
let R=null,S=null,tv=0,retouches={},veutEditer=false,bloque=0;
const ordre=(t,o={})=>{navigator.vibrate?.(20);R?.sur('hote>tv',{t,...o})},veille=()=>navigator.wakeLock?.request('screen').catch(()=>{});
const coucou=neuf=>R?.dire('hote>tv',{t:'coucou',neuf});
const menu=(t,l)=>{txt('mT',t);$('mCorps').replaceChildren(...l.map(([x,f,c])=>bt(c||'plat',x,()=>{$('menu').close();f()})));$('menu').showModal()};
$('mNon').onclick=()=>$('menu').close();$('eNon').onclick=()=>$('editeur').close();

function recu(_,o){tv=Date.now();if(o.t==='questions'){retouches=o.retouches||{};if(veutEditer){veutEditer=false;editer()}return}if(o.t!=='etat'||S&&o.h<S.h)return;S=o;aJour(o.v);peindre()}
const dire=(t,x)=>{txt('mT',t);$('mCorps').replaceChildren(el('p','',x));$('menu').showModal()};
let empreinte='',numMise=0,pourQui=0;
/* un joueur sans téléphone : l'hôte pose ses jetons pour lui */
const panneau=Panneau($('miCorps'),mises=>R?.sur('hote>tv',{t:'mise',i:pourQui,num:numMise,mises}));$('miNon').onclick=()=>$('mises').close();
function miserPour(i){pourQui=i;numMise=S.roue.num;txt('miT',S.noms[i]+' mise');panneau.maj({i,max:bourse(S.scores[i],false),sec:S.scores[i]<=0,ouvert:true,mises:S.roue.mises[i]});$('mises').showModal()}
function peindre(){$('vide').hidden=true;$('regie').hidden=false;const r=S.roue,q=!r&&S.scene==='question',Q=r?null:S.Q;
 txt('temps',q&&['lue','chrono','vote'].includes(S.etape)?S.reste:'');
 const e=JSON.stringify({...S,h:0,reste:0,_:0});if(e===empreinte)return;empreinte=e;
 txt('ou',r?'La roue':S.scene==='titre'?'Salon':S.scene==='podium'?'Podium':S.scene==='sortie'?'Élimination':`Niveau ${S.niv+1}, ${NIVEAUX[S.niv].nom}`+(q?` · ${S.num}/${S.total}`:''));
 txt('cat',Q?.cat);txt('rep',Q&&'Réponse : '+Q.r);txt('note',Q?.note);$('choix').replaceChildren(...(Q?.choix||[]).map((c,i)=>el('li','',(S.raf?'':'ABCD'[i]+'. ')+c)));
 const la=S.ids.filter(x=>x).length;
 txt('q',Q?Q.q:r?(r.phase==='mises'?'Les joueurs misent sur leur téléphone. Lance quand tout le monde a posé ses jetons.':r.phase==='tourne'?'La bille tourne…':r.res?`C’est le ${r.res}, ${couleur(r.res)}.`:'Zéro ! Tout le monde croque.'):S.scene==='titre'?(S.film?'La bande-annonce passe':S.part?'Le générique tourne':!S.allume?'Clique sur « Allumer le plateau » sur le PC':la===3?'Tout le monde est là':`${la} joueur${la>1?'s':''} sur 3. Ils scannent le QR sur la télé.`):S.scene==='niveau'?(NIVEAUX[S.niv].manche?NIVEAUX[S.niv].manche+' Ils répondent tous sur leur téléphone. ':'')+`Bouchée : ${NIVEAUX[S.niv].bouchee}`:S.scene==='sortie'?(S.out<0?'Égalité en bas du classement. Pose une question de rattrapage et choisis qui sort.':`${S.noms[S.out]} est éliminé et prépare la dernière bouchée.`):'La partie est finie');
 const A=$('action');A.replaceChildren();
 if(q&&S.etape==='buzz'){const d=el('div','deux');d.append(bt('gros','Bon',()=>ordre('bon')),bt('gros faux','Faux',()=>ordre('faux')));A.append(el('h2','',S.noms[S.buzz]+' a buzzé'),d,bt('offre','Bon, mais il offre une bouchée',()=>ordre('offre')))}
 else if(!r&&S.ex.length)A.append(...S.ex.map(i=>bt('gros',S.noms[i]+' est éliminé',()=>ordre('sortir',{i}))));
 else if(!r&&S.scene==='podium')A.append(bt('gros','Nouvelle partie',()=>ordre('nouvelle')));
 else{const m=S.moment,b=bt('gros',S.suite,()=>{if(bloque===m)return;bloque=m;setTimeout(()=>bloque=0,900);ordre('suite',{moment:m})});b.disabled=!S.allume||r?.phase==='tourne';A.append(b);if(r?.phase==='mises')A.append(bt('offre','Fermer la roue sans jouer',()=>ordre('fermer',{moment:m})))}
 if($('mises').open&&(r?.phase!=='mises'||r.num!==numMise))$('mises').close();
 $('joueurs').replaceChildren(...S.noms.map((n,i)=>{const d=el('div','p'+(S.buzz===i?' a':'')+(S.out===i?' o':'')),b=bt('n',n,()=>menu(n,[...(r?.phase==='mises'&&S.out!==i&&!S.ligne[i]?[['Miser à sa place',()=>miserPour(i)]]:[]),...(q&&['lue','chrono'].includes(S.etape)&&S.out!==i&&!S.rates.includes(i)?[['Buzzer à sa place',()=>ordre('buzz',{i})]]:[]),...(S.raf&&S.etape==='vote'&&S.out!==i&&!S.raf.a[i]?S.raf.choix.map((x,v)=>['Répondre '+x+' à sa place',()=>ordre('vote',{i,v})]):[]),['Changer son nom',()=>{const v=prompt('Son nom',n);if(v)ordre('nom',{i,nom:v})}],['Libérer sa place',()=>ordre('liberer',{i})]]));
  const bi=r?.bilan?.[i],ti=total(r?.mises[i]);b.append(el('small','',r&&S.out!==i?(bi?[bi.d?(bi.d>0?'+':'−')+pts(Math.abs(bi.d)):bi.mise&&!bi.croque?'rend sa mise':'',bi.croque?'croque':''].filter(Boolean).join(', ')||'n’a rien misé':ti?Object.entries(r.mises[i]).map(([c,v])=>`${v} sur ${nomCase(c)}`).join(', '):S.vieux?.[i]?'page à recharger':S.ligne[i]?'n’a pas encore misé':'sans téléphone, touche ici pour miser'):!S.ids[i]?'sans téléphone':S.vieux?.[i]?'page à recharger':S.ligne[i]?(S.raf?.a[i]&&S.etape==='vote'?'a répondu':S.rates.includes(i)?'a raté celle-ci':'connecté'):'déconnecté'));
  const c=(x,k,dd,l)=>{const z=bt(k,x,()=>ordre('points',{i,d:dd}));z.setAttribute('aria-label',l+' '+n);z.disabled=!!r;return z};d.append(b,c('Lait','c l',-2,'Lait, 2 points en moins pour'),c('−','c',-1,'Un point en moins pour'),el('b','',S.scores[i]),c('+','c',1,'Un point en plus pour'));return d}));
 const an=bt('plat','Annuler',()=>ordre('annuler'));an.disabled=!S.annule;
 const ro=bt('plat laroue','Lancer la roue',()=>{const non=S.v!==VERSION?['La page du PC est une ancienne version. Recharge-la, puis clique sur « Reprendre l’émission ».']:!S.allume?['Clique d’abord sur « Allumer le plateau » ou « Reprendre l’émission » sur le PC.']:S.film?['Passe la bande-annonce d’abord.']:S.part?['Attends la fin du générique, ou passe-le.']:null;if(non)return dire('La roue attend',non[0]);ordre('roue')});ro.hidden=!!r;
 $('outils').replaceChildren(ro,an,bt('plat',S.muet?'Son coupé':'Son',()=>ordre('son')),bt('plat','Plus',()=>menu('Plus',[...(S.scene==='titre'&&!S.part&&S.allume?[['Lancer sans la bande-annonce',()=>ordre('sansfilm')]]:[]),['Modifier les questions',()=>{veutEditer=true;ordre('questions')}],...(r?[]:[['Aller à un niveau',()=>menu('Aller à un niveau',NIVEAUX.map((x,n)=>[`${n+1}. ${x.manche||x.nom}`,()=>ordre('niveau',{n})]))]]),['Recommencer la partie à zéro',()=>menu('Tout remettre à zéro ?',[['Oui, on recommence',()=>ordre('nouvelle'),'gros']])]])));
 txt('suivante',!r&&S.suivante&&'Ensuite : '+S.suivante)}

/* les questions, modifiables depuis le canapé */
function editer(){const c=$('eCorps');c.replaceChildren();const ch=(id,l,v,t='input')=>{const w=el('label','',l),x=el(t);x.id=id;x.value=v||'';w.append(x);return w};
 QUESTIONS.forEach((l,n)=>{if(NIVEAUX[n].rafale)return;c.append(el('h3','',`Niveau ${n+1}, ${NIVEAUX[n].nom}`));l.forEach((q0,i)=>{const q={...q0,...(retouches[n+'-'+i]||{})},k=`q${n}-${i}-`,d=el('details'),w=el('div'),s=el('select');s.id=k+'cat';for(const x of ['Culture du vide','Culture générale','Brainrot','Dossier'])s.append(new Option(x,x,false,x===q.cat));const ls=el('label','','Catégorie');ls.append(s);
  w.append(ls,ch(k+'q','Question (vide : elle est sautée)',q.q,'textarea'),ch(k+'r','Réponse',q.r),ch(k+'a','Choix A (facultatif)',q.choix?.[0]),ch(k+'b','Choix B (facultatif)',q.choix?.[1]),ch(k+'c','Choix C (facultatif)',q.choix?.[2]),ch(k+'d','Choix D (facultatif)',q.choix?.[3]),ch(k+'n','Anecdote (facultatif)',q.note));d.append(el('summary','',(q.cat==='Dossier'?'Dossier : ':'')+(q.q||'vide')),w);c.append(d)})});$('editeur').showModal()}
$('eOk').onclick=()=>{const T={};let faute='';QUESTIONS.forEach((l,n)=>NIVEAUX[n].rafale||l.forEach((q,i)=>{const v=x=>$(`q${n}-${i}-${x}`).value.trim(),l4=['a','b','c','d'].map(v).filter(Boolean),m={cat:v('cat'),q:v('q'),r:v('r'),choix:l4.length>1?l4:null,note:v('n')};if(m.q&&!m.r)faute=`Il manque la réponse de « ${m.q} »`;else if(m.q&&m.choix&&!m.choix.includes(m.r))faute=`La réponse de « ${m.q} » doit être écrite exactement comme un des choix`;if(m.cat!==q.cat||m.q!==q.q||m.r!==q.r||m.note!==(q.note||'')||JSON.stringify(m.choix)!==JSON.stringify(q.choix||null))T[n+'-'+i]=m}));if(faute)return alert(faute);retouches=T;ordre('retouches',{retouches:T});$('editeur').close()};
setInterval(()=>{coucou();if(tv)$('reseau').hidden=Date.now()-tv<13000},4000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){veille();coucou(true)}});addEventListener('pointerdown',veille,{once:true});
if(code&&jeton){txt('vide','Je cherche la télé…');Reseau({code,jeton,canaux:['hote>tous'],recu,etat:n=>{$('reseau').hidden=n>0;if(n)coucou(true)}}).then(x=>{R=x;coucou(true)})}
}
