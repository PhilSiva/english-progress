function sessionId(g){return g.unit+'_'+g.round}
function pauseGuided(){
 const g=S.guided;
 if(g&&!g.finished&&(g.at||g.checked||g.jour))S.paused[sessionId(g)]=g;
 S.guided=null
}
function resumeGuided(id,round){
 const slot=id+'_'+round;
 const g=S.paused[slot];
 if(!g)return;
 pauseGuided();S.guided=g;delete S.paused[slot];save();guided()
}
function pausedList(){
 const items=Object.values(S.paused);
 return !items.length?'':bar('Séances en pause')+'<div class="panel list">'+items.map(g=>{
  const l=lessons[g.unit];
  return rowButton('resumeGuided('+g.unit+','+g.round+')','play',1,levels[l.lv]+' · '+l.title,'Reprendre à l’activité '+(g.at+1)+' sur '+g.steps.length)
 }).join('')+'</div>'
}
function cleanExtras(s,raw,validCode,parseGuided){
 mergeSkillHistory(s,raw.skillHistory);
 mergeMissions(s,raw.missions);
 if(raw.tutor!==undefined)s.tutor=mergeReports([],raw.tutor);
 mergeCorrectionDates(s,raw.correctionDates);
 s.time={};
 for(const [d,n] of Object.entries(raw.time||{}))if(/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(n)&&n>=0)s.time[d]=Math.min(n,86400);
 s.paused={};
 for(const item of Object.values(raw.paused||{})){
  const g=parseGuided(item);
  if(g&&!g.finished&&(!s.guided||sessionId(g)!==sessionId(s.guided)))s.paused[sessionId(g)]=g
 }
 s.journal={};
 for(const [k,v] of Object.entries(raw.journal||{})){
  if(validCode(k)&&v&&Number.isSafeInteger(v.count)&&v.count>0)
   s.journal[k]={count:v.count,date:String(v.date||'').slice(0,10),label:badges.includes(v.label)?v.label:'Exercice'}
 }
 s.fluency={};
 for(const [k,v] of Object.entries(raw.fluency||{})){
  if(!/^\d+$/.test(k)||!scenes[k]||!v)continue;
  s.fluency[k]={runs:limit(v.runs,1e7),rating:limit(v.rating,4),date:String(v.date||'').slice(0,10)}
 }
 s.portfolio=Array.isArray(raw.portfolio)?raw.portfolio.filter(v=>v&&Number.isInteger(v.lesson)&&lessons[v.lesson]&&typeof v.text==='string').map(v=>({lesson:v.lesson,text:v.text.slice(0,3000),date:String(v.date||'').slice(0,10)})):[];
 s.dark=!!raw.dark;
 s.lastExam={};
 for(let i=0;i<levels.length;i++){
  if(Array.isArray(raw.lastExam?.[i]))s.lastExam[i]=raw.lastExam[i].filter(validCode).slice(0,10)
 }
}
function sortedMistakes(){
 return Object.keys(S.mistakes).sort((a,b)=>(S.journal[b]?.count||0)-(S.journal[a]?.count||0))
}
function saveSafetyCopy(name){
 const previous=localStorage.getItem(key) || localStorage.getItem(oldKey);
 if(!previous)return;
 const slot=key+'-'+name;
 if(name==='daily'&&localStorage.getItem(slot+'-date')===day())return;
 localStorage.setItem(slot,previous);
 localStorage.setItem(slot+'-date',day())
}
function safetyControls(){
 try{
  return ['before-sync','before-import','daily'].map(name=>{
   const slot=key+'-'+name;
   if(!localStorage.getItem(slot))return '';
   const label={'before-sync':'Avant synchronisation','before-import':'Avant import',daily:'Copie quotidienne'}[name];
   return btn("restoreLocal('"+name+"')",label+' · '+esc(localStorage.getItem(slot+'-date')||''))
  }).join('')
 }catch{return ''}
}
function restoreLocal(name){
 const text=localStorage.getItem(key+'-'+name);
 if(text)restore(new Blob([text]))
}
function rememberAnswer(label,ok){
 if(run.type!=='guided')return;
 const g=S.guided;
 g.checked={at:g.at,code:code(),ok:!!ok,label};
 if(!ok)g.errors=run.errors.slice()
}
function checkedAnswer(g){
 if(!g.checked||g.checked.at!==g.at||g.checked.code!==code())return '';
 const q=makeQuestion(...qparts()),ok=g.checked.ok;
 question={...q,answered:true};
 return pill(esc(g.checked.label))+'<h2>'+esc(q.ask)+'</h2><div class="notice '+(ok?'good':'bad')+'"><b>'+(ok?'Bonne réponse !':'Réponse attendue')+'</b><p>'+esc(q.opts?.[0]||q.accept?.join(' / '))+'</p><p>'+esc(q.why||q.tr||'')+'</p></div><small>Réponse déjà enregistrée. Tu peux continuer.</small>'+nextBtn('',"advance("+Number(ok)+")")
}

// Only advance a shared attempt when the recorded answers form a common prefix.
function extendsAttempt(current,next){
 if(current.finished||!current.attemptId||current.attemptId!==next.attemptId)return false;
 if(JSON.stringify(current.steps)!==JSON.stringify(next.steps))return false;
 if(JSON.stringify(current.jour)!==JSON.stringify(next.jour))return false;
 if(next.at<current.at||next.results.length!==next.at||current.results.length!==current.at)return false;
 if(!current.results.every((answer,i)=>answer===next.results[i]))return false;
 if(next.finished&&next.at!==next.steps.length)return false;
 if(next.at===current.at)return !current.checked&&!!next.checked;
 return !current.checked||next.results[current.at]===Number(current.checked.ok)
}
function mergeAttempt(result,g){
 if(!g)return;
 const id=sessionId(g);
 const active=result.guided&&sessionId(result.guided)===id;
 const local=active?result.guided:result.paused[id];
 if(local&&!extendsAttempt(local,g))return;
 if(active)result.guided=g;
 else if(!g.finished)result.paused[id]=g;
 else delete result.paused[id]
}
// Two exports may contain the same session. Never add aggregate counters blindly.
function combineBackup(local,incoming){
 const result=clean(JSON.parse(JSON.stringify(local)));
 mergeSkillHistory(result,incoming.skillHistory);
 mergeMissions(result,incoming.missions);
 if(incoming.tutor)result.tutor=mergeReports(result.tutor||[],incoming.tutor);
 mergeCorrectionDates(result,incoming.correctionDates);
 for(const [d,n] of Object.entries(incoming.time))result.time[d]=Math.max(result.time[d]||0,n);
 for(const item of incoming.custom){
  const old=result.custom.find(w=>w.id===item.id);
  if(!old)result.custom.push(item);
  else if(JSON.stringify(old)!==JSON.stringify(item))throw Error('conflict')
 }
 for(const [id,r] of Object.entries(incoming.records)){
  const old=result.records[id];
  if(!old||r.last>old.last)result.records[id]=r
 }
 result.stars=[...new Set([...result.stars,...incoming.stars])];
 for(const section of ['done','tests','mistakes'])Object.assign(result[section],incoming[section]);
 for(const [d,v] of Object.entries(incoming.log)){
  const previous=result.log[d];
  if(!previous){result.log[d]=v;continue}
  for(const k of ['talk','sessions'])previous[k]=Math.max(previous[k],v[k]);
  for(const [label,pair] of Object.entries(v.scores)){
   if(!previous.scores[label]||pair[1]>previous.scores[label][1])previous.scores[label]=pair
  }
 }
 for(const [id,j] of Object.entries(incoming.journal)){
  const old=result.journal[id];
  if(!old||old.count<j.count)result.journal[id]=j
 }
 for(const [id,v] of Object.entries(incoming.fluency)){
  const old=result.fluency[id];
  if(!old||old.date<v.date)result.fluency[id]=v
 }
 for(const g of [incoming.guided,...Object.values(incoming.paused)])mergeAttempt(result,g);
 const seen=new Set(result.portfolio.map(v=>JSON.stringify(v)));
 for(const v of incoming.portfolio){
  const k=JSON.stringify(v);
  if(!seen.has(k)){result.portfolio.push(v);seen.add(k)}
 }
 return clean(result)
}

// Estimate only active practice time. Background and long idle gaps are ignored.
let previousAction=null,unsavedSeconds=0;
function trackPractice(now=Date.now()){
 const practising=!document.hidden&&((page==='run'&&run&&!end())||page==='compose'||page==='mission'||page==='immersion'||page==='sounds'||(page==='leonie'&&!!$('correctionForm')));
 if(practising&&previousAction!==null){
  const elapsed=(now-previousAction)/1000;
  if(elapsed>0&&elapsed<=90){
   const d=day();
   S.time[d]=Math.min(86400,(S.time[d]||0)+elapsed);
   unsavedSeconds+=elapsed
  }
 }
 previousAction=practising?now:null;
 if(unsavedSeconds>=30||(!practising&&unsavedSeconds>0)){save();unsavedSeconds=0}
}
function durationText(period){
 const start=period?day(1-period):'';
 const seconds=Math.floor(Object.entries(S.time).reduce((sum,[d,n])=>sum+(d>=start&&d<=day()?n:0),0));
 return seconds<60?seconds+' s':Math.floor(seconds/60)+' min'
}
