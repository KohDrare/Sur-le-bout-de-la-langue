/* La répétition : la télé et les quatre téléphones dans une seule page, pour tout essayer avec un seul vrai téléphone.
   Chaque cadre est la vraie page du site. Ils se parlent par les mêmes relais que le soir du jeu. */
{
const NOMS=['Le Jnoun','Nateh','Carlo'],el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const salle=document.getElementById('salle'),memoire='essai-tele:sbl-tv';
const lire=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
/* chaque répétition repart de zéro, avec les questions modifiées pour la vraie soirée */
for(const m of [localStorage,sessionStorage])for(const k of Object.keys(m))if(k.startsWith('essai-'))m.removeItem(k);
localStorage.setItem(memoire,JSON.stringify({retouches:lire('sbl-tv').retouches||{}}));

/* les cadres : la télé en 1280 × 720, les téléphones à leur vraie taille, réduits pour tenir à l'écran */
const cadres=[{id:'tele',titre:'La télé',l:1280,h:720},{id:'hote',titre:'Régie du présentateur',l:390,h:800},...NOMS.map((n,i)=>({id:'joueur'+i,i,titre:n,l:390,h:660}))];
const voile=el('div','voile');voile.hidden=true;voile.onclick=()=>agrandir(null);let grand=null;
for(const c of cadres){c.boite=el('section','cadre');const h=el('h2');c.plus=el('button','','⤢');c.plus.title='Agrandir';c.plus.setAttribute('aria-label','Agrandir : '+c.titre);c.plus.hidden=c.id==='hote';c.plus.onclick=()=>agrandir(grand===c?null:c);h.append(el('span','',c.titre),c.plus);c.vue=el('div','vue');c.boite.append(h,c.vue);salle.append(c.boite)}
salle.append(voile);
function agrandir(c){grand=c;voile.hidden=!c;for(const x of cadres){x.boite.classList.toggle('grand',x===c);x.plus.textContent=x===c?'Réduire':'⤢';x.plus.setAttribute('aria-label',(x===c?'Réduire : ':'Agrandir : ')+x.titre);x.plus.title=x===c?'Réduire':'Agrandir'}ranger()}
addEventListener('keydown',e=>{if(e.key==='Escape')agrandir(null)});
function poser(c,x,y,k){Object.assign(c.boite.style,{left:x+'px',top:y+'px',width:c.l*k+'px',height:c.h*k+32+'px'});c.k=k;echelle(c)}
const echelle=c=>{const f=c.vue.querySelector('iframe');if(f)Object.assign(f.style,{width:c.l+'px',height:c.h+'px',transform:`scale(${c.k})`})};
function ranger(){const L=salle.clientWidth-32,H=salle.clientHeight-14,T=32,g=16,[tele,hote,...js]=cadres;if(L<=0)return;
 const kh=Math.min((H-T)/hote.h,L*.27/hote.l),G=L-hote.l*kh-g*1.5;
 const kt=Math.min(G/tele.l,(H-2*T-g)*.58/tele.h),bas=T+tele.h*kt+g,kj=Math.min((H-bas-T)/js[0].h,(G-2*g)/3/js[0].l);
 const large=Math.max(tele.l*kt,3*js[0].l*kj+2*g),x0=16+(L-large-g*1.5-hote.l*kh)/2,e=Math.min(60,(large-3*js[0].l*kj)/2),d=(large-3*js[0].l*kj-2*e)/2;
 poser(tele,x0+(large-tele.l*kt)/2,0,kt);js.forEach((c,i)=>poser(c,x0+d+i*(js[0].l*kj+e),bas,kj));poser(hote,x0+large+g*1.5,0,kh);
 if(grand){const k=Math.min(L/grand.l,(H-T)/grand.h);poser(grand,16+(L-grand.l*k)/2,0,k)}}
new ResizeObserver(ranger).observe(salle);

const ouvrir=(c,adresse)=>{const f=el('iframe');f.title=c.titre;f.allow="autoplay; fullscreen 'none'";f.src=adresse;c.vue.replaceChildren(f);echelle(c)};
ouvrir(cadres[0],'index.html?essai=tele');

/* une régie invisible, juste pour libérer la place d'un joueur quand il change d'appareil */
let code='',jeton='',vrai='',R=null;
const liberer=async i=>{const c=code;if(!R)R=Reseau({code,jeton,canaux:['hote>tous'],recu(){}});const r=await R;await new Promise(f=>setTimeout(f,1200));if(c===code)r.sur('hote>tv',{t:'liberer',i})};
const place=i=>lire(memoire).places?.[i];

function qr(t){const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;const b=el('div');b.innerHTML=`<svg viewBox="-3 -3 ${n+6} ${n+6}" shape-rendering="crispEdges" role="img" aria-label="QR code à scanner"><path fill="#fff" d="M-3 -3h${n+6}v${n+6}h-${n+6}z"/><path fill="#2a0508" d="${d}"/></svg>`;return b.firstChild}
const base=location.href.replace(/[^/]*([?#].*)?$/,'');
/* simuler : la vraie page dans un cadre, déjà assise à sa place */
function simuler(c){if(c.id==='hote')return ouvrir(c,`hote.html?essai=hote#${code}.${jeton}`);
 localStorage.setItem(`essai-${c.id}:sbl-joueur`,JSON.stringify({id:alea(12),perso:c.i,code}));ouvrir(c,`joueur.html?essai=${c.id}#${code}`)}
function scanner(c){const d=el('div','scan');c.etat=el('p');c.etat.setAttribute('role','status');d.append(qr(c.id==='hote'?`${base}hote.html#${code}.${jeton}`:`${base}joueur.html#${code}`),c.etat);c.vue.replaceChildren(d);dire(c)}
const dire=c=>{const t=c.id==='hote'?'Scanne : ton téléphone devient la régie':place(c.i)?.id?'Ton téléphone est connecté':`Scanne, puis touche « ${c.titre} »`;if(c.etat.textContent!==t)c.etat.textContent=t};
async function installer(c,change){const v=vrai===c.id;c.boite.classList.toggle('vrai',v);const n=c.tour=(c.tour||0)+1;
 if(v)scanner(c);else if(!change||c.id==='hote')return simuler(c);else c.vue.replaceChildren(el('div','scan','Un instant…'));
 if(change&&c.id!=='hote'&&place(c.i)?.id){await liberer(c.i);for(let k=0;k<40&&place(c.i)?.id&&c.tour===n;k++)await new Promise(f=>setTimeout(f,150))}
 if(!v&&c.tour===n)simuler(c)}

for(const [v,t] of [['','Aucun, tout simuler'],['hote','Présentateur'],...NOMS.map((n,i)=>['joueur'+i,n])]){const l=el('label'),r=el('input');r.type='radio';r.name='role';r.value=v;r.checked=!v;r.onchange=()=>{const avant=vrai;vrai=v;if(code)for(const c of cadres.slice(1))if(c.id===avant||c.id===v)installer(c,true)};l.append(r,el('span','',t));document.getElementById('roles').append(l)}
document.getElementById('zero').onclick=()=>location.reload();

/* la télé choisit le code. « Nouvelle émission » en donne un autre : tout le monde suit */
setInterval(()=>{const t=lire(memoire);if(t.code&&t.jeton&&t.code!==code){code=t.code;jeton=t.jeton;R?.then(r=>r.fin());R=null;cadres.slice(1).forEach(c=>installer(c))}
 const c=cadres.find(x=>x.id===vrai);if(c?.etat&&code)dire(c)},400);
}
