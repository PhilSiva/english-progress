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
 let s={version:2,custom:[],records:{},lv:limit(raw.lv,5,Object.keys(raw.records).length?2:0),field:limit(raw.field,fields.length),name:typeof raw.name==='string'?raw.name.slice(0,25):'',goal:[3,5,7].includes(raw.goal)?raw.goal:5,done:{},tests:{},stars:[],log:{},mistakes:{},guided:null,voice:typeof raw.voice==='string'?raw.voice:'recorded',placed:!!raw.placed};
 let ids=new Set(words.map(x=>x.id));
 for(let c of raw.custom){
  if(!c||!/^u\d{1,18}$/.test(c.id)||ids.has(c.id)||!['term','definition','example'].every(k=>typeof c[k]==='string'&&c[k].trim()))throw Error('custom');
  s.custom.push({id:c.id,term:c.term,definition:c.definition,example:c.example,definitionFr:String(c.definitionFr||''),exampleFr:String(c.exampleFr||''),cat:'Personnel'});ids.add(c.id)
 }
 for(let [k,r] of Object.entries(raw.records)){
  if(!ids.has(k)||!r||!Number.isFinite(r.due)||limit(r.stage,7,-1)<0)throw Error('progress');
  s.records[k]={stage:r.stage,due:r.due,last:String(r.last||'')};
 }
 if(Array.isArray(raw.stars))s.stars=[...new Set(raw.stars.filter(id=>ids.has(id)))];
 for(let i=0;i<lessons.length;i++)for(let round=0;round<2;round++){
  let k=i+'_'+round;if(raw.done?.[k])s.done[k]=true;
 }
 for(let i=0;i<levels.length;i++)if(raw.tests?.[i]===true)s.tests[i]=true;
 for(let [k,v] of Object.entries(raw.log||{})){
  if(!/^\d{4}-\d\d-\d\d$/.test(k)||!v)continue;
  let data=s.log[k]={sessions:limit(v.sessions,10000),talk:limit(v.talk,10000),scores:{}};
  for(let b of badges){let pair=v.scores?.[b];if(pair&&limit(pair[0],1e7,-1)>=0&&limit(pair[1],1e7,-1)>=pair[0])data.scores[b]=[pair[0],pair[1]]}
 }
 for(let k of Object.keys(raw.mistakes||{}))if(validCode(k))s.mistakes[k]=true;
 let g=raw.guided;
 if(g&&Array.isArray(g.steps)&&g.steps.length>0&&g.steps.length<40&&g.steps.every(validCode)&&limit(g.unit,30,-1)>=0&&limit(g.round,3,-1)>=0&&limit(g.at,g.steps.length+1,-1)>=0){
  s.guided={steps:g.steps,at:g.at,unit:g.unit,round:g.round,date:String(g.date),results:Array.isArray(g.results)?g.results.filter(x=>[0,1,null].includes(x)).slice(0,g.at):[],finished:!!g.finished}
 }
 return s;
 function validCode(c){
  if(typeof c!=='string')return false;
  let [type,id,a]=c.split(':');
  if(['card','word','dict','sort','oral'].includes(type))return ids.has(id);
  if(['listen','read','say','gap','rule'].includes(type))return /^\d+$/.test(id)&&!!lessons[id]&&(type!=='gap'||/^[012]$/.test(a));
  return type==='verb'&&/^\d+$/.test(id)&&!!verbs[id]&&/^[12]$/.test(a)
 }
}
let S,stopSaving=false;
function readState(){
 try{
  let data=localStorage.getItem(key),legacy=localStorage.getItem(oldKey);
  S=clean(JSON.parse(data||legacy||'{"records":{},"custom":[]}'));
  if(!data)S.voice=localStorage.getItem('ep-voice-pref-v2')||'recorded';
 }catch{S=clean({records:{},custom:[]});stopSaving=true;$('warning').textContent='Données locales inaccessibles. La sauvegarde est suspendue pour protéger tes acquis. Vérifie le stockage ou importe une copie.'}
}
function save(){
 if(stopSaving)return false;
 try{localStorage.setItem(key,JSON.stringify(S));window.epCloud?.changed();return true}catch{$('warning').textContent='Le stockage est indisponible. Exporte ta progression avant de quitter.';return false}
}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='English-Progress-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function restore(f){
 if(!f)return;
 try{
  if(f.size>8000000)throw Error('size');
  let data=clean(JSON.parse(await f.text()));
  if(!confirm('Remplacer les données de ce navigateur par cette sauvegarde ('+Object.keys(data.records).length+' fiches travaillées) ?'))return;
  localStorage.setItem(key,JSON.stringify(data));stopSaving=false;S=data;window.epCloud?.changed();$('warning').textContent='';resetPractice();go('progress');toast('Sauvegarde restaurée.')
 }catch{toast('Import impossible. Vérifie le fichier JSON et l’espace disponible.')}
}
const all=()=>words.concat(S.custom),by=id=>words.find(w=>w.id===id)||S.custom.find(w=>w.id===id);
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
 let row=stat().scores[label]??=[0,0];row[0]+=Number(ok);row[1]++;
 if(ok)delete S.mistakes[code];else S.mistakes[code]=true;
}
function rate(id,ok,practice=false){
 let prev=S.records[id],stage=ok?Math.min(6,(prev?.stage||0)+1):0;
 if(ok&&(prev?.last===day()||prev?.due>Date.now())&&prev?.stage>0)return;
 if(ok&&practice&&prev?.stage===0&&prev.last===day())return;
 S.records[id]={stage,due:Date.now()+(ok?[0,1,3,7,14,30,60][stage]*86400000:60000),last:day()};
}
const relevant=()=>all().filter(w=>w.lv===undefined||w.lv<=S.lv&&(w.field==null||w.field===S.field));
function plan(l,round){
 const lv=l.lv;
 const reviews=due().slice(0,4).map(w=>w.id),theme=words.filter(w=>w.field===S.field&&w.lv<=lv).sort((a,b)=>b.lv-a.lv);
 const unseen=a=>a.filter(w=>!S.records[w.id]);
 let add=unseen(theme)[0]||shuffle(theme)[0],pool=unseen(all().filter(w=>w.lv===undefined||w.lv<=lv&&(w.field==null||w.field===S.field))).filter(w=>w.unit==null&&w.id!==add?.id).sort((a,b)=>(b.lv??lv)-(a.lv??lv));
 let used=[...new Set([...reviews,...l.gaps.slice(0,2).map(g=>g.wid),add?.id,...pool.slice(0,round?2:1).map(w=>w.id)].filter(Boolean))];
 let examples=l.gaps.map(g=>g.wid), steps=used.map(id=>'card:'+id);
 if(round!==0)steps.push(...shuffle(Object.keys(S.mistakes)).filter(c=>{let [t,id]=c.split(':');return !['card','rule','say','oral'].includes(t)&&(by(id)?.lv??lessons[id]?.lv??lv)<=lv}).slice(0,2));
 if(round===0)steps.push('rule:'+l.id,'gap:'+l.id+':0','sort:'+examples[1],'listen:'+l.id,'say:'+l.id);
 else{
  let idx=(l.id%6+lv*12)%verbs.length;
  steps.push('gap:'+l.id+':1','dict:'+examples[0],'verb:'+idx+':'+(l.id%2+1),'read:'+l.id,'oral:'+add.id);
 }
 steps.push(...[...new Set([add.id,examples[round===0?0:1],reviews[0]||used.at(-1)])].map(id=>'word:'+id));
 return {steps:[...new Set(steps)],unit:l.id,round,at:0,date:day(),results:[],finished:false}
}
function finishLesson(g){
 let scores=g.results.filter(v=>v!==null),ok=scores.filter(Boolean).length>=Math.ceil(scores.length*.7)&&scores.length>0;
 if(ok&&g.round<2)S.done[g.unit+'_'+g.round]=true;
 stat().sessions++;g.finished=true;g.date=day();save()
}
function saveProfile(e){
 e.preventDefault();let f=new FormData(e.target),lv=Number(f.get('level')),fi=Number(f.get('field'));
 if(S.lv!==lv||S.field!==fi)S.guided=null;
 S.name=String(f.get('name')).trim().slice(0,25);S.lv=lv;S.field=fi;S.goal=Number(f.get('goal'));S.placed=true;S.voice=String(f.get('voice'));save();go('home');toast('Ton parcours est prêt.')
}
let player,serial=0,speech,rec,stream,recordUrl,recordTimer,micId=0;
function voices(){return window.speechSynthesis?.getVoices().filter(v=>/^en[-_]|^en$/i.test(v.lang)).sort((a,b)=>rank(b)-rank(a))||[]}
const rank=v=>(/premium|enhanced|natural|neural|siri/i.test(v.name)?12:0)+(v.localService?3:0)+(/en-US/i.test(v.lang)?1:0);
function voiceOptions(sel=S.voice){
 let choices=[['recorded','Automatique · pistes en priorité'],['offline','Pistes intégrées · synthèse vocale'],['device','Meilleure voix anglaise disponible'],...voices().map(v=>[v.voiceURI,v.name+' · '+v.lang])];
 return choices.map(([v,t])=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(t)}</option>`).join('')
}
const clipsCache='ep-clips-v1',packs=new Map();
const packPath=i=>'./ep-audio-'+i+'.bin?v=1';
const audioSize=()=>Math.ceil(packSizes.reduce((n,x)=>n+x,0)/1000000);
async function loadPack(i,permanent=false){
 if(packs.has(i)&&!permanent)return packs.get(i);
 let cache;
 try{cache=await caches.open(clipsCache)}catch{if(permanent)throw Error('storage')}
 let path=packPath(i),saved=await cache?.match(path),res=saved||await fetch(path);
 if(!res.ok)throw Error('missing');
 let buf=await res.arrayBuffer();if(buf.byteLength!==packSizes[i])throw Error('size');
 if(!saved&&cache){try{await cache.put(path,new Response(buf))}catch{if(permanent)throw Error('storage')}}
 if(packs.size>4)packs.delete(packs.keys().next().value);packs.set(i,buf);
 return buf
}
async function downloadAudio(el){
 let original=el.textContent;el.disabled=true;
 try{
  for(let i=0;i<packSizes.length;i++){el.textContent='Enregistrement des pistes · '+(i+1)+' / '+packSizes.length;await loadPack(i,true)}
  el.textContent='Pistes enregistrées sur cet appareil';toast('Pistes disponibles hors connexion.')
 }catch{el.disabled=false;el.textContent=original;toast('Vérifie ta connexion et ton espace libre, puis relance le téléchargement.')}
}
const directFiles=new Map([["0-14959-42858",0],["0-74343-33767",1],["0-124479-33140",2],["0-176183-28595",3],["0-217699-27184",4],["0-263133-35961",5],["0-315463-33610",6],["0-367323-34080",7],["0-419340-32200",8],["1-21698-45209",9],["1-86725-41760",10],["1-143130-40977",11],["1-198596-43171",12],["1-270362-48343",13],["1-338836-40036",14],["1-392734-46933",15],["2-0-44738",16],["2-59697-37999",17],["2-115946-52732",18],["2-193825-45836",19],["2-263397-48657",20],["2-333752-45052",21],["2-392822-50381",22],["3-22012-48657",23],["3-92994-46462",24],["3-161625-57120",25],["3-241070-58374",26],["3-323023-56807",27],["3-402782-48657",28],["4-24206-61979",29],["8-21698-16996",30],["8-63684-15899",31],["8-106454-18407",32],["8-162546-17467",33],["4-194032-16369",34],["4-105846-17623",35],["4-138741-11354",36],["4-162860-17310",37],["4-326555-21228",38],["4-234294-14489",39],["4-261704-14959",40],["4-296010-10884",41],["5-15272-18720",42],["4-376534-18407",43],["4-404571-13862",44],["4-429944-17467",45],["5-140584-18877",46],["5-64624-12608",47],["5-88429-13391",48],["5-111920-15899",49],["5-282981-22482",50],["5-181316-20915",51],["5-217190-11667",52],["5-246324-19974",53],["5-417855-19974",54],["5-332490-13862",55],["5-359900-13862",56],["5-388721-15429",57],["6-95396-23109",58],["6-0-16996",59],["6-35560-11511",60],["6-60149-14959",61],["6-233090-22169",62],["6-140987-15899",63],["6-170434-18250",64],["6-201135-15429",65],["6-367337-19034",66],["6-277584-21071",67],["6-314711-18094",68],["6-345883-11197",69],["7-59052-21071",70],["6-412928-18877",71],["7-0-14332",72],["7-26156-15429",73],["7-194396-20758",74],["7-104643-14959",75],["7-133464-14489",76],["7-163695-12921",77],["7-315947-20915",78],["7-238576-14018",79],["7-262694-14959",80],["7-289164-14175",81],["7-429192-18564",82],["7-359971-10884",83],["7-383463-13391",84],["7-406484-12608",85],["0-0-14959",86]]);
function mp3Source(text,id){
 if(recorded(id))return './audio-v2/'+id+'.mp3';
 let loc=clipMap.get(text),num=loc&&directFiles.get(loc.join('-'));
 if(num!==undefined)return './ep-voice-'+num+'.mp3';
 if(loc&&navigator.serviceWorker?.controller&&location.hostname==='philsiva.github.io')return './ep-clip-'+loc.join('-')+'.mp3';
 return ''
}
let audioUrl,playBox,audioTimer;
function stopAudio(){
 serial++;clearTimeout(audioTimer);
 if(player){player.onplaying=player.onended=player.onerror=player.onpause=null;player.pause();player.removeAttribute('src');player.load();player.remove();player=null}
 if(playBox){playBox.remove();playBox=null}
 if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}
 if(speech&&window.speechSynthesis){speech.onend=speech.onerror=null;window.speechSynthesis.cancel()}
 speech=null;document.querySelectorAll('.playing').forEach(el=>el.classList.remove('playing'))
}
const recorded=id=>/^ep([0-9]|[12]\d|3[0-5])$/.test(id);
function speak(btn,rate=1,force=''){
 const id=btn.dataset.id,text=btn.dataset.text||by(id)?.term;
 if(!text)return;
 if(rec?.state==='recording'){toast('Arrête d’abord ton enregistrement.');return}
 if(typeof stopDictation==='function')stopDictation(true);
 document.querySelectorAll('#recording audio').forEach(el=>el.pause());
 const was=btn.classList.contains('playing');stopAudio();if(was&&!force)return;
 const voice=force||$('voice')?.value||S.voice,token=serial,loc=clipMap.get(text),file=mp3Source(text,id);
 let hasTrack=!!(loc||file),canSpeak=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
 const box=playBox=document.createElement('div');box.className='audio-box';
 const anchor=btn.parentNode.classList.contains('row')?btn.parentNode:btn;anchor.after(box);
 const status=document.createElement('small');status.setAttribute('role','status');box.append(status);
 const valid=()=>token===serial&&btn.isConnected;
 const message=s=>{if(valid())status.textContent=s};
 const end=()=>{if(token===serial){clearTimeout(audioTimer);btn.classList.remove('playing')}};
 const also=(label,type)=>{let b=document.createElement('button');b.type='button';b.className='text';b.textContent=label;b.onclick=()=>speak(btn,rate,type);box.append(b)};
 function hint(url){
  if(!url)return;
  const a=document.createElement('a');a.href=url;a.rel='noopener';a.target='_blank';a.className='text';a.textContent='Ouvrir le MP3';box.append(a)
 }
 const error=msg=>{if(!valid())return;end();message(msg);if($('soundhelp'))$('soundhelp').hidden=false};
 btn.classList.add('playing');
 let usingFile=hasTrack&&((!force&&file.startsWith('./ep-voice-')&&text!=='Hello, nice to meet you.')||voice==='offline'||voice==='recorded'||!canSpeak);
 function native(url){
  if(!valid())return;
  let p=player=document.createElement('audio');p.controls=true;p.preload='auto';p.setAttribute('playsinline','');p.setAttribute('aria-label','Lecteur du message');p.className='manualAudio';box.prepend(p);
  message('Chargement du son…');
  let retry=()=>error('Touche ▶ dans le lecteur. Si le son reste coupé, augmente le volume multimédia ou ouvre le MP3.');
  p.onplaying=()=>{if(!valid())return;clearTimeout(audioTimer);btn.classList.add('playing');message(rate<1?'Lecture ralentie':'Lecture en cours')};
  p.onpause=()=>{end();message('Lecture en pause')};
  p.onended=()=>{end();message('Lecture terminée')};
  p.onerror=()=>{if(!valid())return;if(loc&&url===file){p.onerror=p.onpause=null;p.remove();player=null;packed()}else error('Piste indisponible. Vérifie la connexion ou choisis une autre voix.')};
  p.src=url;p.defaultPlaybackRate=rate;p.playbackRate=rate;
  // Start on the original tap. No fetch, timer or speech callback precedes play for direct MP3s.
  audioTimer=setTimeout(()=>{if(p===player&&p.currentTime===0)retry()},6500);
  try{p.play()?.catch(e=>{if(player===p&&e.name!=='AbortError'&&e.name!=='NotSupportedError')retry()})}catch{retry()}
 }
 async function packed(){
  if(!loc)return error('Aucune piste pour cette phrase.');
  try{
   clearTimeout(audioTimer);message('Préparation de la piste…');
   const [i,from,size]=loc,buf=packs.get(i)||await loadPack(i);
   if(!valid())return;
   const url=audioUrl=URL.createObjectURL(new Blob([new Uint8Array(buf,from,size)],{type:'audio/mpeg'}));native(url);
   if(!file)hint(url)
  }catch{error('Le fichier est indisponible. Vérifie la connexion ou télécharge les pistes dans Mon profil.')}
 }
 if(usingFile){
  if(file){native(file);hint(file)}else packed();
  if(canSpeak)also('Voix de l’appareil','device');return
 }
 if(hasTrack){also('Lire la piste MP3','offline');if(file)hint(file)}
 if(!canSpeak){error('Aucune voix disponible pour ce texte.');return}
 let u;
 function speechError(){
  if(!valid()||speech!==u)return;
  if(hasTrack){speak(btn,rate,'offline');return}
  error('Voix indisponible pour ce texte. Essaie une autre voix anglaise dans Mon profil.')
 }
 try{
  let vs=voices(),v=vs.find(x=>x.voiceURI===voice)||vs[0];
  u=speech=new SpeechSynthesisUtterance(text);
  if(v)u.voice=v;u.lang=v?.lang||'en-US';u.rate=rate*.94;
  message('Préparation de la voix…');
  u.onstart=()=>{if(valid()){clearTimeout(audioTimer);message('Voix de l’appareil')}};
  u.onend=()=>{if(valid()){end();message('Lecture terminée')}};u.onerror=speechError;
  audioTimer=setTimeout(speechError,3500);
  window.speechSynthesis.resume();window.speechSynthesis.speak(u)
 }catch{if(!u)speech=null;if(hasTrack)speak(btn,rate,'offline');else error('La voix de l’appareil ne répond pas.')}
}
function clearMic(){
 if(typeof stopDictation==="function")stopDictation(true);
 micId++;clearTimeout(recordTimer);
 if(rec?.state==='recording')rec.stop();
 stream?.getTracks().forEach(t=>t.stop());stream=null;rec=null;
 if(recordUrl)URL.revokeObjectURL(recordUrl);recordUrl=null;
}
async function toggleMic(){
 if(rec?.state==='recording'){rec.stop();return}
 stopAudio();clearMic();const token=micId,btn=$('mic'),box=$('recording');box.innerHTML='';btn.disabled=true;
 try{
  const input=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==micId){input.getTracks().forEach(t=>t.stop());return}
  stream=input;const r=rec=new MediaRecorder(input),chunks=[];
  r.onerror=()=>{if(token===micId){clearMic();btn.textContent='Réessayer';box.textContent='Enregistrement interrompu. Tu peux aussi répondre par écrit.'}};
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  r.onstop=()=>{
   input.getTracks().forEach(t=>t.stop());if(token!==micId)return;clearTimeout(recordTimer);
   btn.innerHTML=ic('mic')+'Réenregistrer';btn.classList.remove('danger');
   if(!chunks.length){box.textContent='Aucun son enregistré. Réessaie ou réponds à voix haute.';return}
   recordUrl=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||chunks[0].type}));
   box.innerHTML='<audio controls playsinline aria-label="Ma réponse" src="'+recordUrl+'"></audio>';
  };
  r.start();btn.innerHTML=ic('stop')+'Arrêter';btn.classList.add('danger');recordTimer=setTimeout(()=>{if(r.state==='recording')r.stop()},60000)
 }catch{clearMic();box.textContent='Micro indisponible. Tu peux répondre à voix haute sans enregistrer ou utiliser le clavier.'}finally{btn.disabled=false}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAudio();stopDictation(true);if(rec?.state==='recording')rec.stop()}});
window.addEventListener('pagehide',()=>{clearMic();stopAudio()});
