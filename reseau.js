/* La liaison entre le PC et les téléphones.
   Les messages passent par des relais publics et gratuits (MQTT), en double pour la sécurité.
   Tout est chiffré avec le code de la partie : les relais ne peuvent rien lire. */
const RELAIS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const alea=(n,a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789')=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>a[v%a.length]).join('');
async function Reseau({code,jeton='',canaux,recu,etat=()=>{}}){
 const enc=new TextEncoder(),dec=new TextDecoder(),hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
 const salle='sbl/'+hex(await crypto.subtle.digest('SHA-256',enc.encode('salle '+code))).slice(0,20)+'/';
 const cle=async s=>crypto.subtle.deriveKey({name:'PBKDF2',salt:enc.encode('sur le bout de la langue'),iterations:60000,hash:'SHA-256'},await crypto.subtle.importKey('raw',enc.encode(s),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const K={jeu:await cle(code),hote:jeton?await cle(code+'.'+jeton):null},cleDe=c=>c.startsWith('hote')?K.hote:K.jeu;
 let locaux=null;try{locaux=JSON.parse(localStorage.getItem('sbl-relais'))}catch{}
 const vus=new Set(),attente=new Map();let clients=[];
 const signale=()=>etat(clients.filter(c=>c.connected).length);
 const envoie=async(canal,o)=>{const k=cleDe(canal);if(!k)return;const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(JSON.stringify(o)))),m=new Uint8Array(12+d.length);m.set(iv);m.set(d,12);for(const c of clients)if(c.connected)c.publish(salle+canal,m)};
 const dire=(canal,o)=>envoie(canal,{...o,_:alea(10)});
 /* renvoie le message jusqu'à ce que le PC confirme l'avoir reçu */
 const sur=(canal,o)=>{const m={...o,_:alea(10),ok:1};let n=0;const go=()=>{envoie(canal,m);if(++n<7)attente.set(m._,setTimeout(go,350+n*150));else attente.delete(m._)};go()};
 const lit=async(sujet,b)=>{const canal=sujet.slice(salle.length),k=cleDe(canal);if(!k)return;let o;try{b=new Uint8Array(b);o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))))}catch{return}
  if(o.recu){clearTimeout(attente.get(o.recu));attente.delete(o.recu);return}
  if(o.ok)dire(canal.replace('>tv','>tous'),{recu:o._});
  if(vus.has(o._))return;vus.add(o._);if(vus.size>600)vus.delete(vus.values().next().value);recu(canal,o)};
 clients=(locaux||RELAIS).map(u=>{const c=mqtt.connect(u,{clientId:'sbl-'+alea(12),keepalive:20,reconnectPeriod:1500,connectTimeout:8000,clean:true});c.on('connect',()=>{c.subscribe(canaux.map(x=>salle+x));signale()});c.on('close',signale);c.on('error',()=>{});c.on('message',lit);return c});
 addEventListener('online',()=>clients.forEach(c=>c.connected||c.reconnect()));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)clients.forEach(c=>c.connected||c.reconnect())});
 return {dire,sur,fin(){clients.forEach(c=>c.end(true))}}}
