"use strict";
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function shuffle(input){let a=[...input];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function day(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')}
const limit=(v,n,d=0)=>Number.isInteger(v)&&v>=0&&v<n?v:d;
let toastTimer;
function toast(t){$('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',4500)}
const key='english-progress-v2',oldKey='english-progress-v1';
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
 try{localStorage.setItem(key,JSON.stringify(S));return true}catch{$('warning').textContent='Le stockage est indisponible. Exporte ta progression avant de quitter.';return false}
}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='English-Progress-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function restore(f){
 if(!f)return;
 try{
  if(f.size>8000000)throw Error('size');
  let data=clean(JSON.parse(await f.text()));
  if(!confirm('Remplacer les données de ce navigateur par cette sauvegarde ('+Object.keys(data.records).length+' fiches travaillées) ?'))return;
  localStorage.setItem(key,JSON.stringify(data));stopSaving=false;S=data;$('warning').textContent='';resetPractice();go('progress');toast('Sauvegarde restaurée.')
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
 let choices=[['recorded','Automatique · appareil et pistes intégrées'],['offline','Pistes intégrées · synthèse vocale'],['device','Meilleure voix anglaise disponible'],...voices().map(v=>[v.voiceURI,v.name+' · '+v.lang])];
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
let audioUrl;
function stopAudio(){
 serial++;
 if(player){player.pause();player.remove();player=null}
 if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}
 if(speech&&window.speechSynthesis)window.speechSynthesis.cancel();
 speech=null;document.querySelectorAll('.playing').forEach(el=>el.classList.remove('playing'));
}
const recorded=id=>/^ep([0-9]|[12]\d|3[0-5])$/.test(id);
function speak(btn,rate=1){
 let id=btn.dataset.id,text=btn.dataset.text||by(id)?.term;
 if(!text)return;
 document.querySelectorAll('#recording audio').forEach(el=>el.pause());
 if(rec?.state==='recording'){toast('Arrête d’abord ton enregistrement.');return}
 let was=btn.classList.contains('playing');stopAudio();if(was)return;
 let voice=$('voice')?.value||S.voice,token=serial;
 btn.classList.add('playing');let end=()=>{if(token===serial)btn.classList.remove('playing')};
 let fail=()=>{if(token!==serial)return;end();
   if($('soundhelp'))$('soundhelp').hidden=false;
   toast('Vérifie la connexion ou choisis une autre voix dans Profil et audio.')};
 let triedBuilt=false,triedDevice=false;
 function device(){
  if(token!==serial)return;
  if(triedDevice||!window.speechSynthesis){if(!triedBuilt)builtin();else fail();return}
  triedDevice=true;
  function fallback(){if(token===serial){if(!triedBuilt)builtin();else fail()}}
  try{
   let vs=voices(),u=speech=new SpeechSynthesisUtterance(text),v=vs.find(x=>x.voiceURI===voice)||vs[0];
   if(v)u.voice=v;u.lang=v?.lang||'en-US';u.rate=rate*.94;u.onend=end;u.onerror=fallback;
   let started=false;u.onstart=()=>{started=true};
   window.speechSynthesis.resume();window.speechSynthesis.speak(u);
   setTimeout(()=>{if(token===serial&&!started&&!triedBuilt&&btn.classList.contains('playing')){u.onerror=null;u.onend=null;window.speechSynthesis.cancel();builtin()}},3500);
  }catch{fallback()}
 }
 async function builtin(){
  if(token!==serial||triedBuilt)return;
  triedBuilt=true;
  try{
   let url;
   if(recorded(id))url='./audio-v2/'+id+'.mp3';
   else{
    const loc=clipMap.get(text);if(!loc){device();return}
    const [i,from,size]=loc,buf=packs.get(i)||await loadPack(i);if(token!==serial)return;
    url=audioUrl=URL.createObjectURL(new Blob([new Uint8Array(buf,from,size)],{type:'audio/mpeg'}))
   }
   let p=player=new Audio(url);p.playbackRate=rate;p.onended=end;
   try{await p.play()}catch(e){
    if(token!==serial)return;
    if(e.name==='NotAllowedError'){
     end();p.controls=true;p.setAttribute('aria-label','Lecture manuelle');p.className='manualAudio';btn.after(p);
     toast('Utilise le lecteur affiché pour lancer le son.');return
    }
    device()
   }
  }catch{device()}
 }
 if(voice==='offline'||(voice==='recorded'&&(recorded(id)||!voices().length))||!window.speechSynthesis)builtin();
 else device()
}

function clearMic(){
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
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAudio();if(rec?.state==='recording')rec.stop()}});
window.addEventListener('pagehide',()=>{clearMic();stopAudio()});
