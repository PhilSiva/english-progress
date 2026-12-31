"use strict";
// L'emplacement historique reste sans suffixe, y compris pour Firebase et les copies.
const selectedProfileKey='ep-selected-profile';
let profileSlot='',loadedProgress,loadedLegacy,profileChanging=false;
const scopedKey=(base,slot=profileSlot)=>slot?base+'-profile-'+slot:base;
function profileSlots(){
 const slots=[''];
 for(let i=0;i<localStorage.length;i++){
  const match=/^english-progress-v2-profile-([a-f0-9]{32})$/.exec(localStorage.key(i));
  if(match)slots.push(match[1])
 }
 return slots
}
let invalidSelection=null;
function selectionTarget(slot){
 if(invalidSelection===null||!profileSlots().includes(slot))return;
 const raw=localStorage.getItem(scopedKey('english-progress-v2',slot))??(!slot?localStorage.getItem('english-progress-v1'):null);
 if(!raw)return;
 try{
  const data=readBackup(JSON.parse(raw)),ids=knownProfileIds(slot);
  if(ids.length>1||data.profileId&&profileSlots().some(other=>other!==slot&&knownProfileIds(other).includes(data.profileId)))return;
  return {raw,name:data.name}
 }catch{return}
}
function repairSelection(slot){
 const target=selectionTarget(slot),bad=invalidSelection;
 if(!target||!stopSaving||!confirm('Ouvrir '+(target.name||'ce profil')+' ? Seul le choix du profil actif sera modifié.'))return;
 if(localStorage.getItem(selectedProfileKey)!==bad||selectionTarget(slot)?.raw!==target.raw||
   progressId(bad)&&localStorage.getItem(scopedKey('english-progress-v2',bad))!=null)throw Error('stale');
 localStorage.setItem(selectedProfileKey,slot);
 profileChanging=true;location.reload()
}
function selectStorage(){
 invalidSelection=null;
 const slot=localStorage.getItem(selectedProfileKey)||'';
 if(slot&&(!progressId(slot)||localStorage.getItem(scopedKey('english-progress-v2',slot))==null)){
  invalidSelection=slot;loadedProgress=loadedLegacy=undefined;
  throw Error('identity')
 }
 profileSlot=slot;
 key=scopedKey('english-progress-v2');oldKey=scopedKey('english-progress-v1');
 loadedProgress=localStorage.getItem(key);
 loadedLegacy=localStorage.getItem(oldKey)
}
function activeStorage(){
 return !profileChanging&&(localStorage.getItem(selectedProfileKey)||'')===profileSlot
}
function currentStorage(){
 return activeStorage()&&localStorage.getItem(key)===loadedProgress&&
   (loadedProgress!=null||localStorage.getItem(oldKey)===loadedLegacy)
}
function writeProgress(stored,recovery=false,id=S.profileId){
 if(!currentStorage())throw Error('stale');
 const original=loadedProgress||loadedLegacy;
 if(!recovery&&original&&!localStorage.getItem(key+'-before-migration')){
  let previous;
  try{previous=JSON.parse(original)}catch{}
  if(!previous?.profileId)saveSafetyCopy('before-migration')
 }
 localStorage.setItem(key,stored);
 loadedProgress=stored;
 // Indice indépendant du JSON pour les restaurations après corruption.
 try{
  if(progressId(id)&&localStorage.getItem(key+'-identity')!==id)localStorage.setItem(key+'-identity',id)
 }catch{storageNotice('Repère de récupération indisponible. Exporte une copie.')}
}
function parseStored(text){
 try{return JSON.parse(text)}catch{return null}
}
function knownProfileIds(slot){
 const base=scopedKey('english-progress-v2',slot);
 const profile=parseStored(localStorage.getItem(base));
 const point=parseStored(localStorage.getItem(scopedKey('ep-firebase-checkpoint-v1',slot)));
 return [...new Set([profile?.profileId,localStorage.getItem(base+'-identity'),parseStored(point?.data)?.profileId].filter(progressId))]
}
function profileInUse(id){
 return profileSlots().some(slot=>slot!==profileSlot&&knownProfileIds(slot).includes(id))
}
function sameProfile(a,b){
 if(a.profileId&&b.profileId)return a.profileId===b.profileId;
 // Avant la v46, aucun identifiant ne permet de prouver la propriété.
 const name=s=>String(s.name||'').trim().normalize('NFC').toLowerCase();
 return name(a)===name(b)
}
function profilePanel(){
 if(window.epCloud)return '';
 try{
  if(invalidSelection!==null){
   const choices=profileSlots().map(slot=>{
    const target=selectionTarget(slot);
    return target?btn("openProfile('"+slot+"')",'Ouvrir '+(slot?'le profil '+slot.slice(0,6):'le profil principal')+' · '+esc(target.name||'sans prénom')):''
   }).join('');
   return '<section class="panel pad stack"><h2>Choix du profil indisponible</h2><p>Choisis une copie locale lisible. Aucun profil ne sera créé, déplacé ou fusionné.</p>'+(choices||'Aucun profil lisible ici. Conserve les données du site.')+'</section>'
  }
  const options=profileSlots().map(slot=>{
   let name;
   try{name=JSON.parse(localStorage.getItem(scopedKey('english-progress-v2',slot))||
    localStorage.getItem(scopedKey('english-progress-v1',slot))||'{}').name}catch{}
   const label=slot?'Profil '+slot.slice(0,6):'Profil principal';
   return opt(slot,name?String(name).slice(0,25)+' · '+label:label,profileSlot)
  });
  return '<section class="panel pad stack"><h2>Profils sur cet appareil</h2>'+
   '<label>Profil actif<select id="profileChoice" style="min-width:0;max-width:100%">'+options.join('')+'</select></label>'+
   (options.length>1?btn("openProfile($('profileChoice').value)",'Ouvrir ce profil'):'')+
   '<small>Chaque profil garde ses progrès et sa connexion. Toute personne utilisant ce navigateur peut ouvrir les profils. Un changement recharge la page et laisse de côté les saisies non enregistrées.</small>'+
   fold('Créer un profil','<form class="stack" onsubmit="event.preventDefault();createProfile(this.elements.alias.value)">'+
    '<label>Prénom ou pseudo<input name="alias" required maxlength="25" autocomplete="off"></label>'+
    '<button class="btn" type="submit">Créer et ouvrir</button></form>')+'</section>'
 }catch{return ''}
}
function openProfile(slot,alreadySaved=false){
 try{
  if(invalidSelection!==null)return repairSelection(slot);
  if(slot===profileSlot)return;
  if(!currentStorage()||!profileSlots().includes(slot))throw Error('stale');
  if(!alreadySaved&&!stopSaving&&!save())return;
  localStorage.setItem(selectedProfileKey,slot);
  profileChanging=true;
  location.reload()
 }catch{toast('Changement impossible. Vérifie le stockage et recharge cette page.')}
}
function createProfile(alias){
 const name=alias.trim().slice(0,25);
 if(!name||stopSaving)return;
 try{
  const profileId=newProgressId();
  addProfile(clean({records:{},custom:[],name,profileId}))
 }catch{toast('Création impossible. Vérifie le stockage local.')}
}
function addProfile(data){
 if(!currentStorage()||profileInUse(data.profileId)||data.profileId===S.profileId)throw Error('identity');
 if(!stopSaving&&!save())return;
 const slot=newProgressId();
 const target=scopedKey('english-progress-v2',slot);
 if(localStorage.getItem(target)!==null&&localStorage.getItem(target)!==undefined)throw Error('identity');
 localStorage.setItem(target,JSON.stringify(data));
 try{localStorage.setItem(target+'-identity',data.profileId)}catch{storageNotice('Repère indisponible. Exporte les progrès.')}
 openProfile(slot,true)
}
function requireProfile(local,incoming){
 if(!sameProfile(local,incoming))throw Error('identity')
}
function savedFieldsPreserved(raw,saved){
 if(raw===saved)return true;
 if(!raw||!saved||typeof raw!=='object'||typeof saved!=='object'||Array.isArray(raw)!==Array.isArray(saved))return false;
 if(Array.isArray(raw)&&raw.length!==saved.length)return false;
 return Object.keys(raw).every(k=>Object.hasOwn(saved,k)&&savedFieldsPreserved(raw[k],saved[k]))
}
function calendarDate(d){
 return typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
}
function readBackup(raw){
 if(!raw||raw.version!==undefined&&![1,2].includes(raw.version))throw Error('format');
 const data=clean(raw);
 // Seuls le numéro de version et les champs absents peuvent évoluer sans accord.
 const {version,...fields}=raw;
 if(!savedFieldsPreserved(fields,data))throw Error('format');
 for(const section of [data.log,data.time,data.skillHistory||{}]){
  if(!Object.keys(section).every(calendarDate))throw Error('date')
 }
 for(const r of Object.values(data.records)){
  if(!progressTime(r.due)||r.last!==''&&!calendarDate(r.last)||r.at!==undefined&&(!r.last||r.at>r.due))throw Error('date')
 }
 for(const row of [...data.portfolio,...(data.tutor||[]),...Object.values(data.journal),...Object.values(data.fluency)]){
  if(!calendarDate(row.date))throw Error('date')
 }
 for(const g of [data.guided,...Object.values(data.paused)])if(g&&!calendarDate(g.date))throw Error('date');
 for(const rows of Object.values(data.skillHistory||{})){
  for(const [code,row] of Object.entries(rows)){
   if(!progressTime(row.at))throw Error('date');
   if(row.eventId){
    const event=data.events?.[row.eventId];
    if(!event||event[5]!==code||event[0]!==row.at||event[4]!==row.value||(event[6]||0)!==(row.clock||0))throw Error('activity')
   }
  }
 }
 for(const v of [...Object.values(data.missions||{}),...Object.values(data.correctionDates||{})]){
  if(!progressTime(v.at))throw Error('date')
 }
 if(raw.events!==undefined){
  for(const [id,review] of Object.entries(data.records)){
   const event=data.events[review.eventId];
   if(event&&(event[5]!=='word:'+id||event[0]!==review.at||!!event[4]!==!!review.stage))throw Error('activity')
  }
  if(raw.activityAt!==data.activityAt)throw Error('activity');
  for(const [code,event] of lastAnswers(data))if(!event[4]&&!data.mistakes[code])throw Error('activity')
 }
 return data
}

// Ne jamais comparer la copie saine à l'état temporaire vide de readState().
function recoverProfile(data,separate,localCopy){
 const raw=loadedProgress??loadedLegacy;
 if(typeof raw!=='string'||!currentStorage())throw Error('stale');
 const ids=knownProfileIds(profileSlot),old=parseStored(raw);
 const owner=localStorage.getItem(scopedKey('ep-firebase-owner-v1'));
 if(data.profileId&&profileInUse(data.profileId))throw Error('identity');
 if(separate){
  if(ids.includes(data.profileId))throw Error('identity');
  data.profileId??=newProgressId();
  if(confirm('Ouvrir la copie dans un nouveau profil sans connexion ? Le profil endommagé restera intact.'))addProfile(data);
  return
 }
 if(ids.length>1||owner&&!ids.length)throw Error('identity');
 if(data.profileId&&ids.length&&data.profileId!==ids[0])throw Error('identity');
 if(!data.profileId||!ids.length){
  if(!localCopy&&old?.name&&!sameProfile({name:old.name},data))throw Error('identity');
  if(!data.profileId&&ids.length&&!localCopy&&!old?.name)throw Error('identity')
 }
 if(!ids.length&&!old?.name&&!localCopy)throw Error('identity');
 const verified=ids.includes(data.profileId);
 data.profileId??=ids[0]||newProgressId();
 const guard=restoreGuard(data,raw);
 if(!confirm(guard.notice+(verified?'':'Vérifie que la copie est bien à toi. ')+
  'Rétablir le profil « '+(data.name||'sans prénom')+' » ? La version illisible sera mise de côté. Aucune fusion. La synchronisation restera désactivée.'))return;
 const stored=JSON.stringify(data);
 guard.commit(stored);
 S=data;stopSaving=false;storageFailure=false;
 progressSync.afterRecovery(stored);
 $('warning').textContent='';resetPractice();go('backup');toast('Profil rétabli. Vérifie tes progrès avant toute reconnexion.')
}
// Capturer les références avant confirmation. Une métadonnée cassée ne vaut jamais preuve d'identité.
function restoreGuard(data,damaged){
 const keys=['owner-v1','checkpoint-v1','session-v1','unconfirmed-v1','config'].map(k=>scopedKey('ep-firebase-'+k));
 keys.push(key+'-identity',selectedProfileKey);
 const saved=keys.map(k=>localStorage.getItem(k)),[owner,raw]=saved;
 const stable=()=>currentStorage()&&keys.every((k,i)=>localStorage.getItem(k)===saved[i]);
 const copies=[],suffix=newProgressId();
 let notice='';
 if(damaged!==undefined)copies.push([key+'-damaged-'+suffix,damaged]);
 if(raw!=null){
  const point=parseStored(raw);
  if(point?.owner&&owner&&point.owner!==owner)throw Error('identity');
  const known=[saved[5],parseStored(loadedProgress)?.profileId,parseStored(point?.data)?.profileId].filter(progressId);
  if(known.some(id=>id!==data.profileId))throw Error('identity');
  let verified=false;
  try{verified=!!owner&&point.owner===owner&&typeof point.data==='string'&&readBackup(JSON.parse(point.data)).profileId===data.profileId}catch{}
  if(verified){
   copies.push([key+'-common-'+suffix,point.data]);
   notice='Le dernier point commun sera conservé dans les copies de secours. '
  }else{
   if(![saved[5],parseStored(loadedProgress)?.profileId].includes(data.profileId))throw Error('identity');
   copies.push([key+'-badpoint-'+suffix,raw]);
   notice='Point commun illisible. Sa copie brute sera conservée séparément. '
  }
 }
 function commit(stored){
  if(!stable()||profileInUse(data.profileId))throw Error('stale');
  if(copies.some(([k])=>localStorage.getItem(k)!=null))throw Error('copy');
  const written=[];
  try{
   for(const [k,text] of copies){
    localStorage.setItem(k,text);written.push([k,text]);
    if(localStorage.getItem(k)!==text)throw Error('copy')
   }
   if(damaged===undefined)saveSafetyCopy('before-import');
   if(!stable())throw Error('stale');
   writeProgress(stored,damaged!==undefined,data.profileId)
  }catch(e){
   if(stable())for(const [k,text] of written)if(localStorage.getItem(k)===text)localStorage.removeItem(k);
   throw Error(e.message==='stale'?'stale':'quota')
  }
 }
 return {notice,commit}
}
function commonCopy(id,apply=false){
 if(!progressId(id)||!currentStorage())return;
 const text=localStorage.getItem(key+'-common-'+id);
 if(!text)return;
 if(apply)return restore(new Blob([text]),false,false,true);
 downloadProgress(text,'SivaProgress-point-commun-')
}
function rescueLinks(){
 try{
  let links='';
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i),prefix=key+'-damaged-';
   const id=k.slice((key+'-common-').length);
   if(k.startsWith(key+'-common-')&&progressId(id)){
    links+='<button type="button" class="btn" data-common="'+id+'">Exporter le dernier point commun · '+id.slice(-6)+'</button>'+
     '<button type="button" class="btn" data-common="'+id+'" data-restore="yes">Rétablir ce point commun · '+id.slice(-6)+'</button>'
   }
   const bad=k.slice((key+'-badpoint-').length);
   if(k.startsWith(key+'-badpoint-')&&progressId(bad))links+=btn("downloadBadPoint('"+bad+"')",'Exporter le point illisible · '+bad.slice(-6));
   if(k.startsWith(prefix)&&progressId(k.slice(prefix.length)))links+=btn("downloadDamaged('"+k.slice(prefix.length)+"')",'Exporter la copie endommagée · '+k.slice(-6))
  }
  return links
 }catch{return ''}
}
function downloadBadPoint(id){
 if(!progressId(id)||!currentStorage())return;
 const text=localStorage.getItem(key+'-badpoint-'+id);
 if(text!=null)downloadProgress(text,'SivaProgress-point-brut-','.txt')
}
function downloadDamaged(id){
 const raw=id?localStorage.getItem(key+'-damaged-'+id):loadedProgress??loadedLegacy;
 if(typeof raw==='string')downloadProgress(raw,'SivaProgress-secours-brut-','.txt')
}
