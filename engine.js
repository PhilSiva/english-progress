"use strict";
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function shuffle(input){let a=[...input];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function day(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')}
const limit=(v,n,d=0)=>Number.isInteger(v)&&v>=0&&v<n?v:d;
let toastTimer;
function toast(t){$('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',4500)}
let key='english-progress-v2',oldKey='english-progress-v1';
const badges=['Vocabulaire','Grammaire','Écoute','Écriture','Verbes','Dialogue','Lecture'];
function clean(raw){
 if(!raw||!raw.records||typeof raw.records!=='object'||Array.isArray(raw.records)||!Array.isArray(raw.custom))throw Error('format');
 let s={version:2,custom:[],records:{},lv:limit(raw.lv,levels.length,Object.keys(raw.records).length?2:0),field:limit(raw.field,fields.length),name:typeof raw.name==='string'?raw.name.slice(0,25):'',goal:[3,5,7].includes(raw.goal)?raw.goal:5,done:{},tests:{},stars:[],log:{},mistakes:{},guided:null,voice:typeof raw.voice==='string'?raw.voice:'recorded',placed:!!raw.placed};
 let ids=new Set(words.map(x=>x.id));
 for(let c of raw.custom){
  if(!c||typeof c.id!=='string'||!/^u\d{1,18}$/.test(c.id)||ids.has(c.id)||!['term','definition','example'].every(k=>typeof c[k]==='string'&&c[k].trim()))throw Error('custom');
  s.custom.push({id:c.id,term:c.term,definition:c.definition,example:c.example,definitionFr:String(c.definitionFr||''),exampleFr:String(c.exampleFr||''),cat:'Personnel'});ids.add(c.id)
 }
 for(let [k,r] of Object.entries(raw.records)){
  if(!ids.has(k)||!r||!Number.isFinite(r.due)||limit(r.stage,7,-1)<0)throw Error('progress');
  s.records[k]={stage:r.stage,due:r.due,last:String(r.last||'')};
  if(r.at!==undefined||r.eventId!==undefined){
   if(!progressTime(r.at)||!progressId(r.eventId))throw Error('activity');
   Object.assign(s.records[k],{at:r.at,eventId:r.eventId});
   if(Number.isSafeInteger(r.clock)&&r.clock>0)s.records[k].clock=r.clock
  }
 }
 if(Array.isArray(raw.stars))s.stars=[...new Set(raw.stars.filter(id=>ids.has(id)))];
 for(let i=0;i<lessons.length;i++)for(let round=0;round<2;round++){
  let k=i+'_'+round;if(raw.done?.[k])s.done[k]=true;
 }
 for(let i=0;i<levels.length;i++)if(raw.tests?.[i]===true)s.tests[i]=true;
 for(let [k,v] of Object.entries(raw.log||{})){
  if(!/^\d{4}-\d\d-\d\d$/.test(k)||!v)continue;
  let data=s.log[k]={sessions:limit(v.sessions,1e7),talk:limit(v.talk,1e7),scores:{}};
  for(let b of badges){let pair=v.scores?.[b];if(pair&&limit(pair[0],1e7,-1)>=0&&limit(pair[1],1e7,-1)>=pair[0])data.scores[b]=[pair[0],pair[1]]}
 }
 for(let k of Object.keys(raw.mistakes||{}))if(validCode(k))s.mistakes[k]=true;
 function parseGuided(g){
 if(g&&Array.isArray(g.steps)&&g.steps.length>0&&g.steps.length<40&&g.steps.every(validCode)&&limit(g.unit,lessons.length,-1)>=0&&limit(g.round,3,-1)>=0&&limit(g.at,g.steps.length+1,-1)>=0){
  const result={steps:g.steps,at:g.at,unit:g.unit,round:g.round,date:String(g.date),results:Array.isArray(g.results)?g.results.filter(x=>[0,1,null].includes(x)).slice(0,g.at):[],finished:!!g.finished}
  if(typeof g.attemptId==='string'&&/^[a-f0-9]{32}$/.test(g.attemptId))result.attemptId=g.attemptId;
  if(Number.isFinite(g.activeSeconds)&&g.activeSeconds>=0)result.activeSeconds=g.activeSeconds;
  const today=readDayPlan(g.jour,result);
  if(today)result.jour=today;
  const c=g.checked;
  if(c&&c.at===g.at&&c.code===g.steps[g.at]&&typeof c.ok==='boolean'&&badges.includes(c.label))result.checked={at:c.at,code:c.code,ok:c.ok,label:c.label};
  if(Array.isArray(g.errors))result.errors=g.errors.filter(x=>x&&validCode(x.code)).slice(0,40).map(x=>({code:x.code,prompt:String(x.prompt||''),correct:String(x.correct||''),why:String(x.why||'')}));
  return result
 }
 return null
 }
 s.guided=parseGuided(raw.guided);
 cleanExtras(s,raw,validCode,parseGuided);
 cleanActivity(s,raw,validCode);
 return s;
 function validCode(c){
  if(typeof c!=='string'||!/^[a-z]+:[a-zA-Z0-9_]+(?::[0-4])?$/.test(c))return false;
  let [type,id,a]=c.split(':');
  if(['card','word','dict','sort','oral'].includes(type))return ids.has(id)&&a===undefined;
  if(['listen','read','say','gap','rule'].includes(type))return /^\d+$/.test(id)&&!!lessons[id]&&(type==='gap'?/^[0-4]$/.test(a):a===undefined);
  return type==='verb'&&/^\d+$/.test(id)&&!!verbs[id]&&/^[12]$/.test(a)
 }
}
let S,stopSaving=false;
function readState(){
 try{
  selectStorage();
  let data=loadedProgress,legacy=loadedLegacy;
  S=readBackup(JSON.parse(data??legacy??'{"records":{},"custom":[]}'));
  stopSaving=false;storageFailure=false;
  if(!data)S.voice=localStorage.getItem(scopedKey('ep-voice-pref-v2'))||S.voice;
 }catch{S=clean({records:{},custom:[]});stopSaving=true;$('warning').textContent='Profil incompatible ou endommagé. Sauvegarde suspendue. Ouvre Sauvegarde pour exporter la copie brute ou récupérer tes progrès.'}
}
function save(){
 if(stopSaving||pendingPractice)return false;
 try{
  if(!progressSync.canSave())return false;
  try{saveSafetyCopy('daily');copyWarning=''}catch{copyWarning='Copie quotidienne indisponible. Exporte tes progrès.'}
  S.profileId??=newProgressId();
  const stored=JSON.stringify(S);
  writeProgress(stored);
  if(storageFailure)$('warning').textContent='';
  storageFailure=false;
  progressSync.changed(stored);
  window.epCloud?.changed();return true
 }catch{storageProblem();return false}
}
function backup(){
 if(pendingPractice)return downloadProgress(JSON.stringify(pendingPractice.state),'SivaProgress-en-attente-');
 if(stopSaving)return downloadDamaged();
 if(!S.profileId)save();
 downloadProgress(JSON.stringify(S))
}
async function restore(f,merge=false,separate=false,localCopy=false){
 if(!f||pendingPractice)return;
 try{
  if(f.size>8000000&&!confirm('Ce fichier dépasse 8 Mo. Son ouverture peut utiliser beaucoup de mémoire. Continuer ?'))return;
  const original=S,initial=loadedProgress;
  let data=readBackup(JSON.parse(await f.text()));
  if(original!==S||initial!==loadedProgress||!currentStorage())throw Error('stale');
  if(stopSaving){
   if(merge)return toast('Fusion suspendue. Rétablis d’abord le profil.');
   return recoverProfile(data,separate,localCopy)
  }
  if(!progressSync.canRestore())throw Error('stale');
  if(separate){
   data.profileId??=newProgressId();
   if(data.profileId===S.profileId||profileInUse(data.profileId))throw Error('identity');
   if(confirm('Ouvrir cette sauvegarde dans un profil séparé, sans connexion ?'))addProfile(data);
   return
  }
  const fresh=!loadedProgress&&!loadedLegacy&&!localStorage.getItem(scopedKey('ep-firebase-owner-v1'));
  if(!fresh||merge)requireProfile(S,data);
  if(data.profileId&&profileInUse(data.profileId))throw Error('identity');
  const legacy=!data.profileId&&!fresh?'Ancienne sauvegarde sans identifiant. Confirme que cette copie est bien à toi. ':'';
  data.profileId??=S.profileId||newProgressId();
  const guard=restoreGuard(data);
  if(merge){
   data=combineBackup(S,data);
   if(!confirm(guard.notice+legacy+'Fusionner ces deux copies du même profil ? Les préférences et la séance de cet appareil restent prioritaires.'))return
  }else if(!confirm(guard.notice+legacy+'Remplacer ce profil par cette sauvegarde ('+Object.keys(data.records).length+' fiches travaillées) ?'))return;
  const stored=JSON.stringify(data);
  guard.commit(stored);
  storageFailure=false;progressSync.beforeRestore();
  stopSaving=false;S=data;$('warning').textContent='';progressSync.changed(stored);window.epCloud?.changed();resetPractice();go('progress');toast('Sauvegarde restaurée.')
 }catch(e){
  if(e.message==='quota'||e.name==='QuotaExceededError'){
   storageNotice('Espace insuffisant. Exporte une copie de secours avant de réessayer. Ne vide pas les données du site.');
   return toast('Espace insuffisant. Profil inchangé.')
  }
  if(e.message==='identity')return toast('Autre profil. Ouvre le profil correspondant ou importe la copie séparément.');
  if(e.message==='stale')return toast('Profil modifié. Recharge la page avant de réessayer.');
  if(['conflict','eventConflict','reportConflict'].includes(e.message))return toast('Même identifiant pour deux contenus différents. Aucune donnée modifiée.');
  toast('Import impossible. Vérifie le fichier JSON et l’espace disponible.')
 }
}
const all=()=>words.concat(S.custom),by=id=>vocabularyById.get(id)||S.custom.find(w=>w.id===id);
const learned=()=>all().filter(w=>S.records[w.id]?.stage>=4);
const due=()=>all().filter(w=>S.records[w.id]?.due<=Date.now()).sort((a,b)=>S.records[a.id].due-S.records[b.id].due);
const track=(lv=S.lv)=>lessons.filter(l=>l.lv===lv);
const countDone=lv=>track(lv).reduce((n,l)=>n+Number(!!S.done[l.id+'_0'])+Number(!!S.done[l.id+'_1']),0);
function nextLesson(lv=S.lv){
 for(let l of track(lv))for(let round of [0,1])if(!S.done[l.id+'_'+round])return [l,round];
 let days=Object.values(S.log).reduce((n,v)=>n+v.sessions,0);return [track(lv)[days%6],2]
}
const stat=()=>S.log[day()]??={sessions:0,talk:0,scores:{}};
function recordResult(code,label,ok){
 return recordActivity('score',[label,Number(ok),code])
}
function rate(id,ok,practice=false,answer=null){
 let prev=S.records[id],stage=ok?Math.min(6,(prev?.stage||0)+1):0;
 if(ok&&(prev?.last===day()||prev?.due>Date.now())&&prev?.stage>0)return;
 if(ok&&practice&&prev?.stage===0&&prev.last===day())return;
 const stamp=answer||{...nextStamp(prev),eventId:newProgressId()};
 S.records[id]={stage,due:stamp.at+(ok?[0,1,3,7,14,30,60][stage]*86400000:60000),last:day(),...stamp};
}
const relevant=()=>all().filter(w=>w.lv===undefined||w.lv<=S.lv&&(w.field==null||w.field===S.field));
function plan(l,round,personal=false,candidates=sortedMistakes()){
 const lv=l.lv;
 const reviews=due().slice(0,4).map(w=>w.id),theme=words.filter(w=>w.field===S.field&&w.lv<=lv).sort((a,b)=>b.lv-a.lv);
 const unseen=a=>a.filter(w=>!S.records[w.id]);
 const add=unseen(theme)[0]||(personal?theme[Number(day().replaceAll('-',''))%theme.length]:shuffle(theme)[0]);
 const pool=unseen(all().filter(w=>w.lv===undefined||w.lv<=lv&&(w.field==null||w.field===S.field))).filter(w=>w.unit==null&&w.id!==add?.id).sort((a,b)=>(b.lv??lv)-(a.lv??lv));
 // Introduire une nouvelle fiche du niveau sans allonger la séance quotidienne.
 if(personal&&!add?.kind){
  const discovery=pool.findIndex(w=>w.kind&&w.lv===lv);
  if(discovery>0)pool.unshift(...pool.splice(discovery,1))
 }
 let used=[...new Set([...reviews,...l.gaps.slice(0,2).map(g=>g.wid),add?.id,...pool.slice(0,round?2:1).map(w=>w.id)].filter(Boolean))];
 let examples=l.gaps.map(g=>g.wid), steps=used.map(id=>'card:'+id);
 const retries=candidates.filter(c=>{
  const topic=exerciseTopic(c);
  return topic&&(topic.lv??lv)<=lv
 });
 steps.push(...retries.slice(0,2));
 if(round===0)steps.push('rule:'+l.id,'gap:'+l.id+':0','sort:'+examples[1],'listen:'+l.id,'say:'+l.id);
 else{
  let idx=(l.id%6+lv*12)%verbs.length;
  steps.push('gap:'+l.id+':1','dict:'+examples[0],'verb:'+idx+':'+(l.id%2+1),'read:'+l.id,'oral:'+add.id);
 }
 steps.push(...[...new Set([add.id,examples[round===0?0:1],reviews[0]||used.at(-1)])].map(id=>'word:'+id));
 return {steps:[...new Set(steps)],unit:l.id,round,at:0,date:day(),results:[],finished:false}
}
function finishLesson(g,persist=true){
 let scores=g.results.filter(v=>v!==null),ok=scores.filter(Boolean).length>=Math.ceil(scores.length*.7)&&scores.length>0;
 if(ok&&g.round<2)S.done[g.unit+'_'+g.round]=true;
 if(!g.finished)recordActivity('sessions',[],g.attemptId);
 g.finished=true;g.date=day();if(persist)return save()
}
function saveProfile(e){
 e.preventDefault();let f=new FormData(e.target),lv=Number(f.get('level')),fi=Number(f.get('field'));
 if(S.lv!==lv||S.field!==fi)pauseGuided();
 if(f.has('minutes')){
  const minutes=Number(f.get('minutes'));
  if([5,10,15,20].includes(minutes))S.minutes=minutes;else delete S.minutes
 }
 S.dark=f.get('dark')==='on';
 S.name=String(f.get('name')).trim().slice(0,25);S.lv=lv;S.field=fi;S.goal=Number(f.get('goal'));S.placed=true;S.voice=String(f.get('voice'));save();go('home');toast('Ton parcours est prêt.')
}
let player,serial=0,speech,rec,stream,recordUrl,recordTimer,micId=0;
const enhancedVoice=v=>/premium|enhanced|natural|neural|siri|améliorée|haute qualité/i.test(v.name);
const rank=v=>(v.localService?20:0)+(enhancedVoice(v)?12:0)+(/en[-_]US/i.test(v.lang)?1:0);
function voices(){
 try{return window.speechSynthesis.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>rank(b)-rank(a))}
 catch{return []}
}
function deviceChoices(){
 const vs=voices();
 return vs.map(v=>{
  const id=v.voiceURI&&vs.filter(x=>x.voiceURI===v.voiceURI).length===1?v.voiceURI:JSON.stringify([v.voiceURI,v.name,v.lang]);
  return {id,v}
 })
}
const clearVoice=id=>!id||id==='offline'||id==='recorded';
function readingVoice(key,choices){
 const local=choices.filter(x=>x.v.localService);
 if(key==='device'||clearVoice(key))return local[0];
 if(key==='local-US'||key==='local-GB')return local.find(x=>x.v.lang.replace('_','-').toUpperCase()==='EN-'+key.slice(-2));
 return choices.find(x=>x.id===key)
}
function voiceOptions(sel=S.voice){
 const choices=[['offline','Voix claire · anglais américain'],['device','Voix de l’appareil · automatique']];
 const list=deviceChoices();
 for(const [key,label] of [['local-GB','Anglais britannique'],['local-US','Anglais américain']]){
  const pick=readingVoice(key,list);
  if(pick)choices.push([key,label+' · '+pick.v.name+(enhancedVoice(pick.v)?' · qualité améliorée':'')+' · local'])
 }
 for(const {id,v} of list)choices.push([id,v.name+' · '+v.lang+(v.localService?' · local':' · réseau possible')]);
 if(clearVoice(sel))sel='offline';
 if(!choices.some(([id])=>id===sel))choices.push([sel,'Voix choisie · en attente']);
 return choices.map(([v,t])=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(t)}</option>`).join('')
}
function audioMode(type){
 try{if(navigator.audioSession&&navigator.audioSession.type!==type)navigator.audioSession.type=type}catch{}
}
const clipsCache='ep-clarity-v1',packs=new Map();
const packPath=i=>'./ep-clear-pack-'+i+'.bin';
const audioSize=()=>Math.ceil(packSizes.reduce((n,x)=>n+x,0)/1000000);
async function loadPack(i,permanent=false){
 if(packs.has(i)&&!permanent)return packs.get(i);
 let cache,buf;
 const path=packPath(i);
 try{
  cache=await caches.open(clipsCache);
  buf=await (await cache.match(path))?.arrayBuffer()
 }catch{if(permanent&&!cache)throw Error('storage')}
 if(buf?.byteLength!==packSizes[i]){
  const res=await fetch(path,{cache:'reload'});
  if(!res.ok)throw Error('missing');
  buf=await res.arrayBuffer();if(buf.byteLength!==packSizes[i])throw Error('size');
  if(cache){try{await cache.put(path,new Response(buf))}catch{if(permanent)throw Error('storage')}}
 }
 if(packs.size>4)packs.delete(packs.keys().next().value);packs.set(i,buf);
 return buf
}
function downloadAudio(el){return audioLibrary.download(el,'all')}
function mp3Source(text){
 const num=directFiles.get(text),loc=clipMap.get(text);
 if(num!==undefined)return './ep-clear-'+num+'.mp3';
 if(loc&&!window.epCloud&&navigator.serviceWorker?.controller)return './ep-clear-clip-'+loc.join('-')+'.mp3';
 return ''
}
let audioUrl,playBox,audioTimer,repeatTimer;
function stopAudio(except=null){
 serial++;clearTimeout(audioTimer);clearTimeout(repeatTimer);
 document.querySelectorAll('#recording audio').forEach(el=>{if(el!==except)el.pause()});
 if(player){player.onplaying=player.onended=player.onerror=player.onpause=null;player.pause();player.removeAttribute('src');player.load();player.remove();player=null}
 if(playBox){playBox.remove();playBox=null}
 if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}
 if(speech){
  speech.onstart=speech.onend=speech.onerror=null;
  try{window.speechSynthesis.cancel()}catch{}
 }
 speech=null;document.querySelectorAll('.playing').forEach(el=>el.classList.remove('playing'))
}
function testReading(button){
 const text=$('voiceSample').value.trim();
 if(!text){$('voiceSample').focus();return toast('Saisis un mot anglais à écouter.')}
 button.dataset.text=text;
 speak(button)
}
function speak(btn,rate=1,force='',reason='',options={}){
 const text=btn.dataset.text||by(btn.dataset.id)?.term;
 if(!text)return;
 if(rec?.state==='recording'){toast('Arrête d’abord ton enregistrement.');return}
 if(pendingMic)clearMic();
 if(typeof stopDictation==='function')stopDictation(true);
 const was=btn.classList.contains('playing');stopAudio();if(was&&!force)return;
 audioMode('playback');
 const selected=$('voice')?.value||S.voice,voice=force||selected,token=serial;
 // Both sides of a blind pair use the same source, even if just one has a clip.
 const loc=btn.id==='samplePlay'||btn.id==='earPlay'?null:clipMap.get(text),file=loc?mp3Source(text):'';
 const canSpeak=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
 const box=playBox=document.createElement('div');box.className='audio-box';
 const anchor=btn.parentNode.matches('.row,.vrow')?btn.parentNode:btn;anchor.after(box);
 const status=document.createElement('small');status.setAttribute('role','status');box.append(status);
 const valid=()=>token===serial&&btn.isConnected;
 const turn=options.turn||1;
 const message=s=>{if(valid())status.textContent=(options.loop?'Passage '+turn+' / 3 · ':'')+reason+s};
 const end=()=>{if(token===serial){clearTimeout(audioTimer);btn.classList.remove('playing')}};
 let completed=false;
 function finish(label){
  if(!valid())return;
  end();message(label+' · lecture terminée');
  if(completed)return;
  completed=true;
  if(options.loop&&turn<3){
   message('Respire, puis suis le même rythme.');
   btn.classList.add('playing');
   repeatTimer=setTimeout(()=>{
    if(!valid()||document.hidden)return;
    btn.classList.remove('playing');
    speak(btn,rate,force,'',{...options,turn:turn+1})
   },1200)
  }else options.after?.()
 }
 function action(label,fn){
  let b=document.createElement('button');b.type='button';b.className='text';b.textContent=label;b.onclick=fn;box.append(b)
 }
 const also=(label,type)=>action(label,()=>speak(btn,rate,type,'',{after:options.after}));
 function keep(id){
  if(id===selected||(clearVoice(id)&&clearVoice(selected)))return;
  action('Garder cette voix',e=>{
   const previous=S.voice;
   S.voice=id;
   if(save()){if($('voice'))$('voice').value=id;e.currentTarget.remove();toast('Voix enregistrée sur cet appareil.')}
   else{S.voice=previous;toast('Voix non enregistrée. Vérifie le stockage.')}
  })
 }
 function hint(url){
  if(!url)return;
  box.querySelector('a')?.remove();
  const a=document.createElement('a');a.href=url;a.rel='noopener';a.target='_blank';a.className='text';a.textContent='Ouvrir le MP3';box.append(a)
 }
 const error=msg=>{if(!valid())return;end();message(msg)};
 btn.classList.add('playing');
 if(options.loop)action('Arrêter la série',()=>{stopAudio();btn.focus()});
 function native(url){
  if(!valid())return;
  let p=player=document.createElement('audio');p.controls=true;p.preload='auto';p.setAttribute('playsinline','');p.setAttribute('aria-label','Lecteur du message');p.className='manualAudio';box.prepend(p);
  hint(url);message('Voix claire · chargement…');
  const retry=()=>error('Touche ▶ dans le lecteur ou ouvre le MP3.');
  p.onplaying=()=>{if(!valid())return;clearTimeout(audioTimer);btn.classList.add('playing');message(rate<1?'Voix claire · lecture ralentie':'Voix claire · lecture en cours')};
  p.onpause=()=>{end();message('Voix claire · pause')};
  p.onended=()=>finish('Voix claire');
  p.onerror=()=>{
   if(!valid()||player!==p)return;
   if(loc&&url===file){p.onended=p.onplaying=p.onerror=p.onpause=null;p.remove();player=null;packed()}
   else error('Piste indisponible. Vérifie la connexion ou choisis une autre voix.')
  };
  p.src=url;p.defaultPlaybackRate=rate;p.playbackRate=rate;
  if('preservesPitch' in p)p.preservesPitch=true;
  if('webkitPreservesPitch' in p)p.webkitPreservesPitch=true;
  audioTimer=setTimeout(()=>{if(p===player&&p.currentTime===0)retry()},6500);
  try{p.play()?.catch(e=>{if(player===p&&e.name!=='AbortError'&&e.name!=='NotSupportedError')retry()})}catch{retry()}
 }
 async function packed(){
  try{
   clearTimeout(audioTimer);message('Préparation de la voix claire…');
   const [i,from,size]=loc,buf=packs.get(i)||await loadPack(i);
   if(!valid())return;
   audioUrl=URL.createObjectURL(new Blob([new Uint8Array(buf,from,size)],{type:'audio/mpeg'}));native(audioUrl)
  }catch{error('Piste indisponible. Connecte-toi puis télécharge les pistes dans Mon profil.')}
 }
 if(loc&&clearVoice(voice)){
  if(file)native(file);else packed();
  if(canSpeak)also('Voix de l’appareil',clearVoice(selected)?'device':selected);
  keep('offline');return
 }
 if(loc)also('Écouter la voix claire','offline');
 const list=deviceChoices(),key=clearVoice(voice)?'device':voice;
 const choice=readingVoice(key,list),v=choice?.v;
 const local=list.filter(x=>x.v.localService);
 if(local.length>(v?.localService?1:0))also('Essayer une autre voix locale',local[(local.indexOf(choice)+1)%local.length].id);
 if(!loc){
  if(!options.twice&&text.length<=100)action('Écouter deux fois',()=>speak(btn,.85,key,'',{twice:true,after:options.after}));
  action('Son absent ?',e=>{
   const help=document.createElement('small');
   help.textContent='Sur iPhone, active le mode sonnerie et monte le volume pendant la lecture. Vérifie aussi la sortie Bluetooth. Essaie une autre voix anglaise dans Mon profil.';
   e.currentTarget.replaceWith(help)
  })
 }
 const name=v?.name||'Voix de l’appareil';
 let u,started=0;
 function speechError(problem='La voix ne démarre pas.'){
  if(!valid())return;
  if(u){
   u.onstart=u.onend=u.onerror=null;speech=null;
   try{window.speechSynthesis.cancel()}catch{}
  }
  if(loc&&!force&&!$('voice'))return speak(btn,rate,'offline',problem+' ',options);
  if(!loc&&u&&v?.localService&&local.length>1&&!options.retried){
   const alternate=local.find(x=>x.v!==v);
   return speak(btn,rate,alternate.id,'Nouvel essai local. ',{...options,retried:true})
  }
  error(problem+(loc?' Touche « Écouter la voix claire ».':' Choisis une voix anglaise dans Mon profil.'))
 }
 if(!canSpeak)return speechError('Synthèse indisponible.');
 if(key!=='device'&&!v){
  if(!loc&&local.length&&!force)return speak(btn,rate,'device','Voix indisponible. ',options);
  return speechError('La voix choisie est indisponible.')
 }
 // An empty list is common on a first tap. Never hand an unknown service
 // a personal phrase automatically when the device cannot confirm locality.
 if(!v?.localService&&!options.consent){
  end();
  message('Aucune voix locale confirmée pour ce choix. Le navigateur peut transmettre ce texte à son service vocal.');
  action(options.loop?'Autoriser pour ces trois passages':'Autoriser pour cette lecture',()=>speak(btn,rate,key,'',{...options,consent:true}));
  action('Revérifier les voix locales',()=>speak(btn,rate,'device','',options));
  return
 }
 try{
  const repeated=text.replace(/[.!?]+$/,'')+'. '+text;
  u=speech=new SpeechSynthesisUtterance(options.twice?repeated:text);
  if(v)u.voice=v;u.lang=(v?.lang||'en-US').replace('_','-');u.rate=rate;u.volume=1;
  message(name+' · préparation…');
  u.onstart=()=>{
   if(!valid()||speech!==u)return;
   started=Date.now();clearTimeout(audioTimer);message(name+' · lecture en cours');
   keep(key);
   audioTimer=setTimeout(()=>speechError('Lecture interrompue.'),Math.max(15000,u.text.length*220/rate))
  };
  u.onend=()=>{
   if(!valid()||speech!==u)return;
   if(!started||Date.now()-started<Math.min(900,text.length*15))return speechError();
   speech=null;finish(name)
  };
  u.onerror=()=>{if(speech===u)speechError('La voix ne répond pas.')};
  audioTimer=setTimeout(()=>speechError(),4000);
  if(window.speechSynthesis.paused)window.speechSynthesis.resume();
  window.speechSynthesis.speak(u)
 }catch{speechError()}
}
let pendingMic=false;
function stopCapture(){
 if(rec?.state==='recording')rec.stop();
 stream?.getTracks().forEach(t=>t.stop());stream=null
}
function clearMic(){
 if(typeof stopDictation==="function")stopDictation(true);
 document.querySelectorAll('#recording audio').forEach(a=>a.pause());
 micId++;clearTimeout(recordTimer);
 if(pendingMic||rec||recordUrl){
  const btn=$('mic'),box=$('recording');
  if(btn){btn.disabled=false;btn.classList.remove('danger');btn.innerHTML=ic('mic')+'M’enregistrer'}
  if(box)box.innerHTML=''
 }
 pendingMic=false;stopCapture();rec=null;
 if(recordUrl)URL.revokeObjectURL(recordUrl);recordUrl=null;
}
async function toggleMic(){
 if(rec?.state==='recording'){stopCapture();return}
 if(document.hidden||pendingMic)return;
 stopAudio();clearMic();const token=micId,btn=$('mic'),box=$('recording');box.innerHTML='';btn.disabled=true;
 pendingMic=true;
 try{
  audioMode('auto');
  const input=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==micId||document.hidden){input.getTracks().forEach(t=>t.stop());return}
  stream=input;const r=rec=new MediaRecorder(input),chunks=[];
  r.onerror=()=>{if(token===micId){clearMic();btn.textContent='Réessayer';box.textContent='Enregistrement interrompu. Tu peux aussi répondre par écrit.'}};
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  r.onstop=()=>{
   input.getTracks().forEach(t=>t.stop());if(token!==micId)return;clearTimeout(recordTimer);
   stream=null;rec=null;
   btn.innerHTML=ic('mic')+'Réenregistrer';btn.classList.remove('danger');
   if(!chunks.length){box.textContent='Aucun son enregistré. Réessaie ou réponds à voix haute.';return}
   recordUrl=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||chunks[0].type}));
   audioMode('playback');
   box.innerHTML='<audio controls playsinline aria-label="Ma réponse" src="'+recordUrl+'"></audio>';
   const audio=box.querySelector('audio');
   audio.onplay=()=>{if(player||speech||playBox)stopAudio(audio)};
   if($('soundModel'))installComparison(box,audio);
  };
  r.start();btn.innerHTML=ic('stop')+'Arrêter';btn.classList.add('danger');recordTimer=setTimeout(()=>{if(rec===r)stopCapture()},60000)
 }catch{
  if(token!==micId)return;
  clearMic();box.textContent='Micro indisponible. Tu peux répondre à voix haute sans enregistrer ou utiliser le clavier.'
 }finally{if(token===micId){pendingMic=false;btn.disabled=false}}
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)return;
 stopAudio();stopDictation(true);
 document.querySelectorAll('#recording audio').forEach(a=>a.pause());
 // Invalidate an unresolved permission even if the page returns before it settles.
 if(pendingMic)clearMic();else stopCapture()
});
window.addEventListener('pagehide',()=>{clearMic();stopAudio()});
