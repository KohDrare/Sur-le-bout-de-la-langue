/* La répétition (test.html) ouvre la télé et les téléphones dans des cadres, sur le même navigateur.
   Avec « ?essai=nom » dans l'adresse, chaque cadre a sa propre mémoire : rien ne se mélange, et l'émission enregistrée pour la vraie soirée n'est pas touchée.
   Seules les photos des proches restent communes. Sans « ?essai », ce fichier ne fait rien. */
{const m=/[?&]essai=(\w+)/.exec(location.search);
if(m)for(const nom of ['localStorage','sessionStorage'])try{const vrai=window[nom],cle=k=>k==='sbl-photos'||k==='sbl-relais'?k:'essai-'+m[1]+':'+k;
 Object.defineProperty(window,nom,{configurable:true,value:{getItem:k=>vrai.getItem(cle(k)),setItem:(k,v)=>vrai.setItem(cle(k),v),removeItem:k=>vrai.removeItem(cle(k))}})}catch{}}
