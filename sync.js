"use strict";
// Only public Firebase web app settings belong here. No admin credentials.
const progressSync=(()=>{
 const config={projectId:'',apiKey:''};
 let accountKey,ownerKey,checkpointKey,configKey,uncertainKey,provisional=null;
 let account=null,token='',expires=0,timer,busy=false,pending=false,retries=0;
 let message='',lastLocal=null,initialConfig;

 function configured(){
  return /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(config.projectId)&&/^[\w-]{30,80}$/.test(config.apiKey)
 }
 function status(value){
  message=value;
  if($('syncStatus'))$('syncStatus').textContent=value
 }
 function panel(){
  const intro='<section class="panel pad stack"><h2>Synchroniser le PC et l’iPhone</h2>';
  if(!configured())return intro+'<p>Pour la première connexion, prépare ton projet Firebase Spark et son compte SivaProgress.</p>'+
   fold('Configurer Firebase','<p>Active la connexion par e-mail et configure Cloud Firestore avec les règles privées de SivaProgress. Dans les paramètres du projet, copie ces deux valeurs de ton application Web.</p><a class="text" href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer">Console Firebase '+ic('go')+'</a>'+
   '<form class="stack" onsubmit="event.preventDefault();progressSync.setup(this)">'+
   '<label>Identifiant du projet (projectId)<input name="project" required pattern="[a-z][a-z0-9\\-]{4,28}[a-z0-9]" autocapitalize="none" spellcheck="false"></label>'+
   '<label>Clé Web publique (apiKey)<input name="webkey" required pattern="[a-zA-Z0-9_\\-]{30,80}" autocapitalize="none" spellcheck="false"></label>'+
   '<button class="btn primary" type="submit">Utiliser ce projet</button></form>')+'<p id="syncStatus" role="status">'+esc(message)+'</p></section>';
  const feedback='<p id="syncStatus" role="status">'+esc(message)+'</p>';
  if(account)return intro+'<p>Connecté avec '+esc(account.email)+'</p>'+feedback+
   '<div class="row wraprow">'+btn('progressSync.now()','Synchroniser maintenant','btn primary')+
   (message===errors.rescue?btn('progressSync.exportPoint()','Exporter le point commun'):'')+btn('progressSync.logout()','Déconnecter cet appareil')+'</div>'+
   '<small>La déconnexion garde les progrès de ce profil sur cet appareil.</small></section>';
  return intro+'<p>Connecte le même compte sur tes deux appareils. Firebase recevra tes progrès, fiches, rédactions et bilans de Léonie. Tes enregistrements audio restent temporaires.</p>'+
   '<form class="stack" onsubmit="event.preventDefault();progressSync.login(this)">'+
   '<label>Adresse e-mail<input type="email" name="email" autocomplete="username" required></label>'+
   '<label>Mot de passe SivaProgress<input type="password" name="password" autocomplete="current-password" required></label>'+
   '<label class="row"><input style="width:auto" type="checkbox" required>Activer la synchronisation automatique de mon profil avec Firebase sur cet appareil</label>'+
   '<button class="btn primary" type="submit">Me connecter</button></form>'+feedback+
   '<small>Projet · '+esc(config.projectId)+'</small>'+
   (localStorage.getItem(ownerKey)||localStorage.getItem(uncertainKey)?'':btn('progressSync.resetConfig()','Changer de projet','text'))+'</section>'
 }
 function snapshot(profile){
  const {voice,dark,...data}=clean(profile);
  return JSON.stringify(data)
 }
 function owner(user){return config.projectId+'/'+user.uid}
 function reservedElsewhere(user){
  return profileSlots().some(slot=>slot!==profileSlot&&['ep-firebase-owner-v1','ep-firebase-unconfirmed-v1']
   .some(base=>localStorage.getItem(scopedKey(base,slot))===owner(user)))
 }
 function attached(user){
  if(!activeStorage()||user!==account)return false;
  const bound=localStorage.getItem(ownerKey),saved=localStorage.getItem(accountKey);
  if(user===provisional){
   if(localStorage.getItem(configKey)!==initialConfig)return false;
   const uncertain=localStorage.getItem(uncertainKey);
   return !bound&&!saved&&(!uncertain||uncertain===owner(user))&&!reservedElsewhere(user)
  }
  return bound===owner(user)&&saved===JSON.stringify(user)
 }
 function matches(data){
  try{return !!account&&!provisional&&attached(account)&&savedPoint(account)?.data===data}catch{return false}
 }
 function missingHistory(previous,next){
  // Comparer les reliquats sans laisser des événements récents masquer une perte.
  // Les erreurs résolues et les préférences sont modifiables, pas des acquis.
  for(const field of ['done','tests']){
   if(Object.keys(previous[field]).some(k=>previous[field][k]&&!next[field][k]))return true
  }
  const reports=new Set(next.tutor?.map(r=>r.id));
  if(previous.tutor?.some(r=>!reports.has(r.id)))return true;
  const before=legacyTotals(previous),after=legacyTotals(next);
  for(const [date,row] of Object.entries(before.log)){
   const current=after.log[date];
   if(row.sessions>(current?.sessions||0)||row.talk>(current?.talk||0))return true;
   for(const [label,[right,total]] of Object.entries(row.scores)){
    const [ok,n]=current?.scores[label]||[0,0];
    if(right>ok||total-right>n-ok)return true
   }
  }
  return Object.entries(before.journal).some(([code,row])=>row.count>(after.journal[code]?.count||0))
 }
 function protectPoint(user,raw,base,local,remote,data){
  // Une fusion après retour en arrière peut remplacer l'unique copie saine.
  // Les échanges ordinaires qui prolongent la même histoire restent légers.
  const stable=()=>{
   if(!attached(user)||!currentStorage()||localStorage.getItem(checkpointKey)!==raw)throw Error('stale')
  };
  stable();
  if(!base||base===data)return stable;
  const previous=readBackup(JSON.parse(base)),next=JSON.parse(data);
  if(!sameProfile(previous,next))throw Error('identity');
  const divergent=local!==remote?.data&&local!==base&&remote?.data!==base;
  const missing=Object.entries(previous.events||{}).some(([id,event])=>
   JSON.stringify(next.events?.[id])!==JSON.stringify(event));
  if(!divergent&&!missing&&!missingHistory(previous,next))return stable;
  const prefix=key+'-common-';
  let dest;
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(k?.startsWith(prefix)&&progressId(k.slice(prefix.length))&&localStorage.getItem(k)===base){dest=k;break}
  }
  if(!dest){
   dest=prefix+newProgressId();
   if(localStorage.getItem(dest)!=null)throw Error('stale');
   try{localStorage.setItem(dest,base)}catch{throw Error('rescue')}
  }
  const verify=()=>{
   stable();
   if(localStorage.getItem(dest)!==base)throw Error('rescue')
  };
  verify();return verify
 }
 function checkpoint(user,data){
  localStorage.setItem(checkpointKey,JSON.stringify({owner:owner(user),data,at:Date.now()}))
 }
 function savedPoint(user){
  const point=JSON.parse(localStorage.getItem(checkpointKey)||'null');
  return point?.owner===owner(user)?point:null
 }
 function lastStatus(user){
  const point=savedPoint(user);
  return point?'Dernière synchronisation le '+new Date(point.at).toLocaleString('fr-FR'):'Première synchronisation en attente.'
 }
 async function request(url,options){
  const response=await fetch(url,{...options,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});
  const body=await response.json();
  if(!response.ok){
   const e=Error(body.error?.status||String(response.status));
   e.refused=response.status>=400&&response.status<500&&response.status!==408;
   throw e
  }
  return body
 }
 async function authenticate(user){
  if(token&&expires>Date.now())return;
  const body=new URLSearchParams({grant_type:'refresh_token',refresh_token:user.refresh});
  const auth=await request('https://securetoken.googleapis.com/v1/token?key='+config.apiKey,{method:'POST',body});
  if(!attached(user)||auth.user_id!==user.uid||!auth.id_token)throw Error('account');
  user.refresh=auth.refresh_token||user.refresh;
  localStorage.setItem(accountKey,JSON.stringify(user));
  token=auth.id_token;expires=Date.now()+3300000
 }
 function documents(){
  return 'projects/'+config.projectId+'/databases/(default)/documents'
 }
 function endpoint(user){
  return 'https://firestore.googleapis.com/v1/'+documents()+(user?'/progress/'+encodeURIComponent(user.uid):':commit')
 }
 async function readRemote(user){
  try{
   const doc=await request(endpoint(user),{headers:{Authorization:'Bearer '+token}});
   const raw=JSON.parse(doc.fields.profile.stringValue);
   if(raw?.version!==2||typeof doc.updateTime!=='string'||!doc.updateTime||doc.fields.schema?.integerValue!=='1')throw Error('format');
   readBackup(raw);
   const data=snapshot(raw);
   if(data!==doc.fields.profile.stringValue)throw Error('format');
   return {data,version:doc.updateTime}
  }catch(e){
   if(e.message==='NOT_FOUND')return null;
   throw e
  }
 }
 async function writeRemote(user,remote,data){
  if(utf8Size(data)>syncByteLimit)throw Error('size');
  const currentDocument=remote?{updateTime:remote.version}:{exists:false};
  const update={name:documents()+'/progress/'+user.uid,fields:{schema:{integerValue:'1'},profile:{stringValue:data}}};
  // Une coupure après envoi n'est pas la preuve d'un refus. Réserver uniquement
  // l'UID à revérifier, sans stocker de jeton, jusqu'à la prochaine lecture.
  if(provisional===user)localStorage.setItem(uncertainKey,owner(user));
  try{
   const result=await request(endpoint(),{
    method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({writes:[{update,currentDocument}]})
   });
   if(result?.writeResults?.length!==1||!result.writeResults[0]?.updateTime)throw Error('uncertain')
  }catch(e){
   if(provisional!==user||!attached(user))throw e;
   if(e.refused){localStorage.removeItem(uncertainKey);throw e}
   let checked;
   try{checked=await readRemote(user)}catch{throw Error('uncertain')}
   if(!attached(user))throw Error('stale');
   if(checked?.data!==data){
    if(checked?.version===remote?.version)localStorage.removeItem(uncertainKey);
    throw Error('uncertain')
   }
  }
 }
 function ensureCurrent(user,local){
  if(stopSaving||storageFailure||!currentStorage()||!attached(user)||localStorage.getItem(key)!==lastLocal)throw Error('stale');
  if(snapshot(S)!==local)throw Error('changed')
 }
 function choose(local,remote,base,manual){
  const here=JSON.parse(local),other=remote&&JSON.parse(remote.data);
  const common=base&&JSON.parse(base);
  const empty=local===snapshot({records:{},custom:[]})&&!base&&!loadedProgress&&!loadedLegacy;
  if(!remote&&base)throw Error('missing');
  // Seul le point commun du même UID permet de rattacher deux migrations
  // indépendantes. Après migration, aucun changement d'identité n'est permis.
  if(common?.profileId&&[here,other].some(p=>p?.profileId!==common.profileId))throw Error('identity');
  if(other&&!empty&&!sameProfile(here,other)){
   if(!common||common.profileId||!sameProfile(common,here)||!sameProfile(common,other))throw Error('identity')
  }
  const id=other?.profileId||here.profileId||newProgressId();
  if(profileInUse(id))throw Error('identity');
  const identified=p=>snapshot({...p,profileId:id});
  const current=identified(here);
  if(!remote)return current;
  const incoming=identified(other),previous=common&&identified(common);
  if(current===incoming||previous===incoming)return current;
  if(empty||current===previous)return incoming;
  if(!manual||page!=='backup')throw Error('diverged');
  const merged=combineBackup(clean(JSON.parse(current)),clean(JSON.parse(incoming)));
  const who=other.name||'sans prénom';
  const counts=Object.keys(other.done).length+' étapes et '+(other.tutor?.length||0)+' bilans de Léonie';
  if(!confirm('Profil Firebase « '+who+' » · '+counts+'. Est-ce bien le même profil ? Fusionner les deux copies et synchroniser le résultat ? Les préférences et les séances en conflit de cet appareil auront priorité. Seuls les anciens compteurs sans identifiant restent au maximum.'))throw Error('diverged');
  return snapshot(merged)
 }
 function applyLocal(data){
  const next=clean({...JSON.parse(data),voice:S.voice,dark:S.dark});
  saveSafetyCopy('before-sync');
  const stored=JSON.stringify(next);
  writeProgress(stored,false,next.profileId);storageFailure=false;
  lastLocal=stored;S=next;
  resetPractice();route()
 }
 async function exchange(user,manual){
  const local=snapshot(S);
  ensureCurrent(user,local);
  await authenticate(user);
  ensureCurrent(user,local);
  const remote=await readRemote(user);
  ensureCurrent(user,local);
  if(provisional===user&&localStorage.getItem(uncertainKey)&&!remote)localStorage.removeItem(uncertainKey);
  const raw=localStorage.getItem(checkpointKey);
  const point=savedPoint(user);
  if(raw!=null&&(!point||typeof point.data!=='string'||!point.data))throw Error('identity');
  const base=point?.data;
  const data=choose(local,remote,base,manual);
  if(data!==local&&!['backup','home','progress','lab'].includes(page))throw Error('later');
  if(data!==remote?.data&&utf8Size(data)>syncByteLimit)throw Error('size');
  ensureCurrent(user,local);
  const verify=protectPoint(user,raw,base,local,remote,data);
  const first=user===provisional;
  if(!first&&data!==local)applyLocal(data);
  ensureCurrent(user,first?local:data);
  verify();
  if(data!==remote?.data)await writeRemote(user,remote,data);
  verify();
  if(!attached(user)||!currentStorage())throw Error('stale');
  if(first){
   ensureCurrent(user,local);
   if(data!==local)applyLocal(data);
   ensureCurrent(user,data);
   // Ne lier qu'après confirmation de l'échange. Un échec d'écriture locale
   // ne doit pas laisser une session partielle.
   const oldPoint=localStorage.getItem(checkpointKey);
   try{
    checkpoint(user,data);
    localStorage.setItem(accountKey,JSON.stringify(user));
    localStorage.setItem(ownerKey,owner(user))
   }catch(e){
    if(localStorage.getItem(accountKey)===JSON.stringify(user))localStorage.removeItem(accountKey);
    if(oldPoint==null)localStorage.removeItem(checkpointKey);else localStorage.setItem(checkpointKey,oldPoint);
    throw e
   }
   provisional=null;localStorage.removeItem(uncertainKey);
   route()
  }else checkpoint(user,data);
  if(snapshot(S)!==data)pending=true;
  status(lastStatus(user));updateCapacity()
 }
 const errors={
  rescue:'Point commun non sauvegardé. Synchronisation suspendue. Exporte tes progrès et le dernier point commun avant de réessayer.',
  uncertain:'Envoi non confirmé. Reconnecte le même compte pour vérifier la copie avant tout nouvel envoi.',
  identity:'Profils différents. Synchronisation suspendue. Ouvre le profil associé à cette sauvegarde.',
  eventConflict:'Activités incompatibles avec le même identifiant. Fusion suspendue.',
  diverged:'Deux copies ont évolué. Ouvre Sauvegarde et choisis Synchroniser maintenant pour vérifier la fusion.',
  missing:'La copie distante est introuvable. Synchronisation suspendue pour protéger tes données.',
  stale:'Le profil a changé dans un autre onglet. Recharge la page avant de continuer.',
  later:'Des progrès sont disponibles. Reviens à l’accueil pour les récupérer.',
  changed:'Modifications en cours. Nouvel essai dans quelques secondes.',
  format:'Format de la copie distante incompatible. Vérifie la version sur les deux appareils.',
  size:'Profil trop volumineux. Exporte une copie dans Sauvegarde.',
  conflict:'Deux fiches personnelles différentes portent le même identifiant. Fusion suspendue.',
  reportConflict:'Deux bilans différents portent le même identifiant. Fusion suspendue.',
  PERMISSION_DENIED:'Accès refusé. Vérifie le compte et les règles privées Firestore.',
  RESOURCE_EXHAUSTED:'Quota Firebase atteint. Réessaie plus tard.',
  UNAUTHENTICATED:'Session expirée. Déconnecte cet appareil puis reconnecte-toi.',
  '400':'Connexion expirée ou configuration invalide. Vérifie la connexion au compte.',
  QuotaExceededError:'Stockage local insuffisant. Exporte une copie de tes données.'
 };
 async function sync(manual=false){
  if(!account||stopSaving||storageFailure||!activeStorage())return;
  if(busy){pending=true;return}
  clearTimeout(timer);
  if(navigator.onLine===false){status('Hors connexion. Reprise au retour d’Internet.');return}
  const user=account;
  busy=true;status('Synchronisation en cours…');
  try{
   await exchange(user,manual);retries=0
  }catch(e){
   if(user!==account)return;
   if(e.message==='diverged'&&page!=='backup')toast('Deux copies à fusionner. Ouvre Progrès puis Sauvegarde.');
   if(e.message==='UNAUTHENTICATED')token='';
   if(['ABORTED','FAILED_PRECONDITION','ALREADY_EXISTS','changed'].includes(e.message)&&retries++<3){
    pending=true;status('La copie a changé. Nouvelle vérification en cours.')
   }else{
    status(errors[e.message]||errors[e.name]||'Synchronisation interrompue. Vérifie ta connexion et réessaie.')
   }
  }finally{
   if(message===errors.rescue&&page==='backup')route();
   busy=false;
   if(pending){pending=false;schedule()}
  }
 }
 function schedule(){
  if(!account||provisional||stopSaving||storageFailure)return;
  clearTimeout(timer);
  timer=setTimeout(()=>sync(),1800)
 }
 async function login(form){
  if(!configured()||busy||account||stopSaving||storageFailure||!currentStorage())return;
  if(navigator.onLine===false)return status('Hors connexion. Réessaie au retour d’Internet.');
  busy=true;status('Connexion…');
  const fields=form.elements;
  const body=JSON.stringify({email:fields.email.value.trim(),password:fields.password.value,returnSecureToken:true});
  fields.password.value='';
  try{
   const auth=await request('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+config.apiKey,{
    method:'POST',headers:{'Content-Type':'application/json'},body
   });
   if(!form.isConnected||account||stopSaving||!currentStorage()||localStorage.getItem(accountKey)||
     localStorage.getItem(configKey)!==initialConfig)return status(errors.stale);
   const user={uid:auth.localId,refresh:auth.refreshToken,email:auth.email,project:config.projectId};
   if(!user.uid||!user.refresh||!auth.idToken)throw Error('account');
   const previous=localStorage.getItem(ownerKey);
   if(previous&&previous!==owner(user))return status('Ce profil est associé à un autre compte. Ouvre un autre profil local.');
   if(reservedElsewhere(user))return status('Ce compte est déjà associé à un autre profil sur cet appareil.');
   if(previous){
    localStorage.setItem(accountKey,JSON.stringify(user))
   }else{
    const uncertain=localStorage.getItem(uncertainKey);
    if(uncertain&&uncertain!==owner(user))return status(errors.uncertain);
    provisional=user
   }
   account=user;token=auth.idToken;expires=Date.now()+3300000;
   if(provisional){
    try{await exchange(user,true)}
    catch(e){
     if(account===user){
      provisional=null;account=null;token='';expires=0;pending=false;
      status(errors[e.message]||errors[e.name]||'Première connexion interrompue. Vérifie ta connexion puis réessaie.');
      route()
     }
    }
    return
   }
   route()
  }catch{
   status('Connexion impossible. Vérifie ton adresse, ton mot de passe SivaProgress et ta connexion Internet.')
  }finally{busy=false}
  if(account)await sync(true)
 }
 function logout(){
  clearTimeout(timer);
  if(account&&account!==provisional&&attached(account))localStorage.removeItem(accountKey);
  provisional=null;account=null;token='';expires=0;pending=false;
  status('Appareil déconnecté.')
 }
 function setup(form){
  try{
   const projectId=form.elements.project.value.trim(),apiKey=form.elements.webkey.value.trim();
   localStorage.setItem(configKey,JSON.stringify({projectId,apiKey}));
   location.reload()
  }catch{status('Stockage local indisponible.')}
 }
 function init(){
  accountKey=scopedKey('ep-firebase-session-v1');
  ownerKey=scopedKey('ep-firebase-owner-v1');
  checkpointKey=scopedKey('ep-firebase-checkpoint-v1');
  configKey=scopedKey('ep-firebase-config');
  uncertainKey=scopedKey('ep-firebase-unconfirmed-v1');
  if(stopSaving)return;
  try{
   initialConfig=localStorage.getItem(configKey);
   if(!configured()){
    const savedConfig=JSON.parse(initialConfig||'null');
    if(!savedConfig)return;
    config.projectId=savedConfig.projectId;config.apiKey=savedConfig.apiKey;
    if(!configured())return
   }
   lastLocal=localStorage.getItem(key);
   const saved=JSON.parse(localStorage.getItem(accountKey)||'null');
   if(saved?.project===config.projectId&&localStorage.getItem(ownerKey)===owner(saved)){
    account=saved;status(lastStatus(saved));schedule()
   }
  }catch{status('Impossible de lire les paramètres de synchronisation.');return}
  window.addEventListener('online',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()})
 }
 function changed(stored){
  lastLocal=stored;updateCapacity();schedule()
 }
 function canSave(){
  const connected=account?attached(account)&&localStorage.getItem(key)===lastLocal:!localStorage.getItem(accountKey);
  if(connected&&currentStorage())return true;
  $('warning').textContent='Un autre onglet a modifié le profil ou la connexion. Recharge cette page avant de continuer.';
  return false
 }
 function afterRecovery(stored){
  clearTimeout(timer);pending=false;account=null;provisional=null;token='';expires=0;
  // Le propriétaire validé reste affecté à cet emplacement. Aucun envoi automatique.
  for(const k of ['ep-firebase-session-v1','ep-firebase-checkpoint-v1'])localStorage.removeItem?.(scopedKey(k));
  lastLocal=stored;init();status('Récupération locale. Reconnecte-toi après vérification.')
 }
 return {exportPoint:()=>{
   if(!account||!attached(account)||!currentStorage())return;
   const data=savedPoint(account)?.data;
   if(data&&sameProfile(readBackup(JSON.parse(data)),S))downloadProgress(data,'SivaProgress-point-commun-')
  },panel,init,login,changed,setup,canSave,canRestore:()=>!busy&&canSave(),snapshot,matches,afterRecovery,now:()=>sync(true),logout:()=>{logout();route()},
  resetConfig:()=>{if(!busy&&!localStorage.getItem(ownerKey)&&!localStorage.getItem(uncertainKey)){localStorage.removeItem(configKey);location.reload()}},
  beforeRestore:()=>{if(account)logout();localStorage.removeItem?.(scopedKey('ep-firebase-checkpoint-v1'))},
  home:()=>{if(account&&message===errors.later)schedule()}}
})();
