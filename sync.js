"use strict";
// Only public Firebase web app settings belong here. No admin credentials.
const progressSync=(()=>{
 const config={projectId:'',apiKey:''};
 const accountKey='ep-firebase-session-v1';
 const ownerKey='ep-firebase-owner-v1';
 const checkpointKey='ep-firebase-checkpoint-v1';
 let account=null,token='',expires=0,timer,busy=false,pending=false,retries=0;
 let message='',lastLocal=null;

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
   btn('progressSync.logout()','Déconnecter cet appareil')+'</div>'+
   '<small>La déconnexion garde les progrès de ce profil sur cet appareil.</small></section>';
  return intro+'<p>Connecte le même compte sur tes deux appareils. Firebase recevra tes progrès, fiches, rédactions et bilans de Léonie. Tes enregistrements audio restent temporaires.</p>'+
   '<form class="stack" onsubmit="event.preventDefault();progressSync.login(this)">'+
   '<label>Adresse e-mail<input type="email" name="email" autocomplete="username" required></label>'+
   '<label>Mot de passe SivaProgress<input type="password" name="password" autocomplete="current-password" required></label>'+
   '<label class="row"><input style="width:auto" type="checkbox" required>Activer la synchronisation automatique de mon profil avec Firebase sur cet appareil</label>'+
   '<button class="btn primary" type="submit">Me connecter</button></form>'+feedback+
   '<small>Projet · '+esc(config.projectId)+'</small>'+
   (localStorage.getItem(ownerKey)?'':btn('progressSync.resetConfig()','Changer de projet','text'))+'</section>'
 }
 function snapshot(profile){
  const {voice,dark,...data}=clean(profile);
  return JSON.stringify(data)
 }
 function owner(user){return config.projectId+'/'+user.uid}
 function attached(user){
  return user===account&&localStorage.getItem(ownerKey)===owner(user)&&
   localStorage.getItem(accountKey)===JSON.stringify(user)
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
  if(!response.ok)throw Error(body.error?.status||String(response.status));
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
 function endpoint(user){
  return 'https://firestore.googleapis.com/v1/projects/'+config.projectId+'/databases/(default)/documents/progress/'+encodeURIComponent(user.uid)
 }
 async function readRemote(user){
  try{
   const doc=await request(endpoint(user),{headers:{Authorization:'Bearer '+token}});
   const raw=JSON.parse(doc.fields.profile.stringValue);
   if(raw?.version!==2||!doc.updateTime||doc.fields.schema?.integerValue!=='1')throw Error('format');
   const data=snapshot(raw);
   if(data!==doc.fields.profile.stringValue)throw Error('format');
   return {data,version:doc.updateTime}
  }catch(e){
   if(e.message==='NOT_FOUND')return null;
   throw e
  }
 }
 async function writeRemote(user,remote,data){
  if(new TextEncoder().encode(data).length>950000)throw Error('size');
  const condition=remote?'updateTime='+encodeURIComponent(remote.version):'exists=false';
  await request(endpoint(user)+'?currentDocument.'+condition,{
   method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify({fields:{schema:{integerValue:'1'},profile:{stringValue:data}}})
  })
 }
 function ensureCurrent(user,local){
  if(stopSaving||!attached(user)||localStorage.getItem(key)!==lastLocal)throw Error('stale');
  if(snapshot(S)!==local)throw Error('changed')
 }
 function choose(local,remote,base,manual){
  if(!remote){
   if(base)throw Error('missing');
   return local
  }
  if(local===remote.data||base===remote.data)return local;
  if(local===base||local===snapshot({records:{},custom:[]}))return remote.data;
  if(!manual||page!=='backup')throw Error('diverged');
  const other=JSON.parse(remote.data);
  const merged=combineBackup(S,clean(other));
  const who=other.name||'sans prénom';
  const counts=Object.keys(other.done).length+' étapes et '+(other.tutor?.length||0)+' bilans de Léonie';
  if(!confirm('Profil Firebase « '+who+' » · '+counts+'. Est-ce bien le même profil ? Fusionner les deux copies et synchroniser le résultat ? Les préférences et les séances en conflit de cet appareil auront priorité. Les compteurs du même jour sont conservés au maximum.'))throw Error('diverged');
  return snapshot(merged)
 }
 function applyLocal(data){
  const next=clean({...JSON.parse(data),voice:S.voice,dark:S.dark});
  saveSafetyCopy('before-sync');
  const stored=JSON.stringify(next);
  localStorage.setItem(key,stored);
  lastLocal=stored;S=next;
  resetPractice();route()
 }
 async function exchange(user,manual){
  const local=snapshot(S);
  ensureCurrent(user,local);
  await authenticate(user);
  const remote=await readRemote(user);
  ensureCurrent(user,local);
  const base=savedPoint(user)?.data;
  const data=choose(local,remote,base,manual);
  if(data!==local){
   if(!['backup','home','progress','lab'].includes(page))throw Error('later');
   applyLocal(data)
  }
  ensureCurrent(user,data);
  if(data!==remote?.data)await writeRemote(user,remote,data);
  if(!attached(user))return;
  checkpoint(user,data);
  if(snapshot(S)!==data)pending=true;
  status(lastStatus(user))
 }
 const errors={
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
  if(!account||stopSaving)return;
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
   busy=false;
   if(pending){pending=false;schedule()}
  }
 }
 function schedule(){
  if(!account||stopSaving)return;
  clearTimeout(timer);
  timer=setTimeout(()=>sync(),1800)
 }
 async function login(form){
  if(!configured()||busy||account||stopSaving)return;
  busy=true;status('Connexion…');
  const fields=form.elements;
  const body=JSON.stringify({email:fields.email.value.trim(),password:fields.password.value,returnSecureToken:true});
  fields.password.value='';
  try{
   const auth=await request('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+config.apiKey,{
    method:'POST',headers:{'Content-Type':'application/json'},body
   });
   if(!form.isConnected||account||stopSaving)return;
   const user={uid:auth.localId,refresh:auth.refreshToken,email:auth.email,project:config.projectId};
   if(!user.uid||!user.refresh||!auth.idToken)throw Error('account');
   const previous=localStorage.getItem(ownerKey);
   if(previous&&previous!==owner(user))return status('Ce navigateur est associé à un autre compte. Utilise un profil de navigateur distinct.');
   localStorage.setItem(ownerKey,owner(user));
   localStorage.setItem(accountKey,JSON.stringify(user));
   account=user;token=auth.idToken;expires=Date.now()+3300000;
   route()
  }catch{
   status('Connexion impossible. Vérifie ton adresse, ton mot de passe SivaProgress et ta connexion Internet.')
  }finally{busy=false}
  if(account)await sync(true)
 }
 function logout(){
  clearTimeout(timer);
  localStorage.removeItem(accountKey);
  account=null;token='';expires=0;pending=false;
  status('Appareil déconnecté.')
 }
 function setup(form){
  try{
   const projectId=form.elements.project.value.trim(),apiKey=form.elements.webkey.value.trim();
   localStorage.setItem('ep-firebase-config',JSON.stringify({projectId,apiKey}));
   location.reload()
  }catch{status('Stockage local indisponible.')}
 }
 function init(){
  if(stopSaving)return;
  try{
   if(!configured()){
    const savedConfig=JSON.parse(localStorage.getItem('ep-firebase-config')||'null');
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
  lastLocal=stored;schedule()
 }
 function canSave(){
  if(!account)return true;
  if(attached(account)&&localStorage.getItem(key)===lastLocal)return true;
  $('warning').textContent='Un autre onglet a modifié le profil ou la connexion. Recharge cette page avant de continuer.';
  return false
 }
 return {panel,init,login,changed,setup,canSave,now:()=>sync(true),logout:()=>{logout();route()},
  resetConfig:()=>{localStorage.removeItem('ep-firebase-config');location.reload()},
  beforeRestore:()=>{if(configured()){if(account)logout();localStorage.removeItem(checkpointKey)}},
  home:()=>{if(account&&message===errors.later)schedule()}}
})();
