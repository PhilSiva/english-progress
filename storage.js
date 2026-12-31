"use strict";
const syncByteLimit=950000,localEstimate=5*1024*1024;
let storageFailure=false,copyWarning='',previousAlert='';
function storageNotice(message){
 if($('warning'))$('warning').textContent=message
}
function utf8Size(text){
 if(typeof TextEncoder!=='undefined')return new TextEncoder().encode(text).byteLength;
 // Environnements de test sans API de navigateur.
 let n=0;
 for(const c of text){const p=c.codePointAt(0);n+=p<128?1:p<2048?2:p<65536?3:4}
 return n
}
function capacityBand(bytes,limit){
 return bytes>limit?'dépassé':bytes===limit?'atteint':bytes>=limit*.9?'critique':bytes>=limit*.7?'vigilance':'normal'
}
function localFootprint(){
 let bytes=0;
 for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i);
  bytes+=2*(k.length+(localStorage.getItem(k)||'').length)
 }
 return bytes
}
function capacityInfo(stored,remote){
 const bytes=utf8Size(remote),band=capacityBand(bytes,syncByteLimit);
 const here=localFootprint(),local=capacityBand(here,localEstimate);
 const saved=!storageFailure&&currentStorage()&&stored===loadedProgress;
 const info=(saved?'Enregistré ici. ':!loadedProgress&&!storageFailure?'Aucune sauvegarde locale de cette version. ':'Modifications non enregistrées ici. ')+
  (progressSync.matches(remote)?'Dernière copie synchronisée identique.':'Synchronisation de cette version non confirmée.');
 const detail='Taille à synchroniser · '+bytes.toLocaleString('fr-FR')+' / 950 000 octets UTF-8 ('+Math.floor(bytes*100/syncByteLimit)+' %). '+
  'Stockage du site, copies incluses · environ '+(here/1048576).toFixed(2).replace('.',',')+' Mio. Le quota réel dépend du navigateur.';
 const alert=[copyWarning,band==='normal'?'':band==='dépassé'?'Synchronisation suspendue au-delà de 950 000 octets. Exporte tes progrès.':
  'Seuil de synchronisation · '+band+'. Exporte tes progrès.',
  local==='normal'?'':'Stockage local proche ou au-delà du repère indicatif de 5 Mio. Exporte tes profils avant de libérer de la place.'].filter(Boolean).join(' ');
 return {info,detail,alert}
}
function updateCapacity(){
 if(stopSaving)return;
 try{
  const stored=JSON.stringify(S);
  const {info,detail,alert}=capacityInfo(stored,progressSync.snapshot(S));
  if($('capacityInfo'))$('capacityInfo').textContent=info+' '+detail;
  if($('capacityAlert'))$('capacityAlert').textContent=alert;
  if(!storageFailure){
   if(alert)storageNotice(alert);
   else if(previousAlert&&$('warning')?.textContent===previousAlert)storageNotice('');
   previousAlert=alert
  }
 }catch{storageNotice('Capacité indisponible. Exporte tes progrès avant de quitter.')}
}
function recoveryPanel(){
 return '<section class="panel pad stack"><h2>Récupérer tes progrès</h2>'+
 '<p>Le profil actuel est illisible ou incompatible. Les écritures et la synchronisation sont suspendues. Conserve une copie brute avant de continuer.</p>'+
 btn('downloadDamaged()','Exporter la copie brute','btn primary')+
 '<label>Rétablir ce profil avec une copie saine<input type="file" accept=".json,application/json" data-import="replace"></label>'+
 '<label>Ouvrir une copie dans un nouveau profil sans connexion<input type="file" accept=".json,application/json" data-import="separate"></label>'+
 '<p>Si le stockage est plein, exporte la copie brute et réessaie sur un autre navigateur avec ton fichier sain. N’efface pas les données du site.</p>'+
 safetyControls()+rescueLinks()+'</section>'
}
function downloadProgress(text,prefix='SivaProgress-',extension='.json'){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([text],{type:extension==='.json'?'application/json':'text/plain'}));
 a.download=prefix+day()+extension;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function storageProblem(){
 storageFailure=true;
 storageNotice('Écriture impossible. Exporte la copie de secours dans Sauvegarde avant de quitter. Ne vide pas le stockage du site.')
}

// Les contrôles partagent une seule entrée. Aucun nom de fichier ne devient du code.
document.addEventListener('change',event=>{
 const input=event.target,mode=input?.dataset?.import;
 if(input?.type!=='file'||!['replace','merge','separate'].includes(mode))return;
 const file=input.files[0];input.value='';
 if(file)restore(file,mode==='merge',mode==='separate')
});
document.addEventListener('click',event=>{
 const data=event.target?.dataset;
 if(data?.common)commonCopy(data.common,data.restore==='yes')
});
