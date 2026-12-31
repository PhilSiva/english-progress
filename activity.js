"use strict";
// Les compteurs restent lisibles en v2. Chaque nouvelle activité porte un ID.
// [instant, jour local, type] ou [instant, jour local, 'score', libellé, réussite, exercice].
function newProgressId(){
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 return Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
}
const progressId=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value);
const progressTime=value=>Number.isSafeInteger(value)&&value>=0&&value<=8640000000000000;
// Une horloge qui recule après une réponse déjà observée ouvre une nouvelle
// séquence pour cet exercice. Aucun ordre réel n'est déduit entre appareils isolés.
function compareStamp(a,b){
 return (a.clock||0)-(b.clock||0)||a.at-b.at
}
function nextStamp(previous,now=Date.now()){
 const reset=previous?.at>now+5000;
 const clock=(previous?.clock||0)+Number(reset);
 const at=reset?now:Math.max(now,(previous?.at??-1)+1);
 return clock?{at,clock}:{at}
}
function scoreStamp(event){
 return {at:event[0],clock:event[6]||0}
}
function compareEvents(a,b){
 return compareStamp(scoreStamp(a),scoreStamp(b))||(a[4]||0)-(b[4]||0)||a[1].localeCompare(b[1])||
  ((a[3]||'')===(b[3]||'')?0:(a[3]||'')>(b[3]||'')?1:-1)
}
const answerIndex=new WeakMap();
function lastAnswers(s){
 if(!answerIndex.has(s)){
  const last=new Map();
  for(const event of Object.values(s.events||{})){
   const code=event[5],prev=last.get(code);
   if(code&&(!prev||compareEvents(event,prev)>0))last.set(code,event)
  }
  answerIndex.set(s,last)
 }
 return answerIndex.get(s)
}
function applyActivity(s,[,date,kind,label,ok,code],delta){
 const row=s.log[date]??={sessions:0,talk:0,scores:{}};
 if(kind!=='score'){
  row[kind]+=delta;
  if(row[kind]<0)throw Error('activity');
  return
 }
 const score=row.scores[label]??=[0,0];
 score[0]+=delta*ok;score[1]+=delta;
 if(score[0]<0||score[1]<score[0])throw Error('activity');
 if(!code||ok)return;
 const j=s.journal[code]??={count:0,date,label};
 j.count+=delta;
 if(j.count<0)throw Error('activity');
 if(delta>0&&date>=j.date){j.date=date;j.label=label}
}
function recordActivity(kind,details=[],id=newProgressId()){
 const events=S.events??={};
 if(Object.hasOwn(events,id))return;
 const [,ok,code]=details;
 const latest=lastAnswers(S),prev=latest.get(code);
 let previous=prev&&scoreStamp(prev);
 if(code){
  const row=S.skillHistory?.[day()]?.[code],review=code.startsWith('word:')&&S.records[code.slice(5)];
  for(const other of [row,review])if(other?.at!==undefined&&(!previous||compareStamp(other,previous)>0))previous=other
 }
 if(code&&!prev&&S.journal[code]&&!S.legacyReview?.[code]){
  S.legacyReview??={};
  S.legacyReview[code]={date:S.journal[code].date,resolved:!S.mistakes[code]}
 }
 const stamp=nextStamp(previous);
 S.activityAt=Math.max(S.activityAt||0,stamp.at);
 const event=events[id]=[stamp.at,day(),kind,...details];
 if(stamp.clock)event.push(stamp.clock);
 applyActivity(S,event,1);
 if(code){
  latest.set(code,event);
  const evidence=S.legacyReview?.[code];
  if(evidence&&ok)evidence.resolved=true;
  if(ok)delete S.mistakes[code];else S.mistakes[code]=true
 }
 return {...stamp,eventId:id}
}
function cleanActivity(s,raw,validCode){
 if(raw.profileId!==undefined){
  if(!progressId(raw.profileId))throw Error('identity');
  s.profileId=raw.profileId
 }
 if(raw.legacyReview!==undefined){
  s.legacyReview={};
  for(const [code,v] of Object.entries(raw.legacyReview)){
   if(!validCode(code)||!calendarDate(v?.date)||typeof v.resolved!=='boolean'||!s.journal[code]||v.date>s.journal[code].date)throw Error('activity');
   s.legacyReview[code]={date:v.date,resolved:v.resolved}
  }
 }
 if(raw.events===undefined)return;
 if(!raw.events||typeof raw.events!=='object'||Array.isArray(raw.events))throw Error('activity');
 s.events={};s.activityAt=0;
 for(const [id,event] of Object.entries(raw.events)){
  if(!progressId(id)||!Array.isArray(event))throw Error('activity');
  const [at,date,kind,label,ok,code]=event;
  if(!progressTime(at)||typeof date!=='string'||!Object.hasOwn(s.log,date)||
    !Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('activity');
  if(kind==='score'){
   if(!(event.length===6||event.length===7&&code&&Number.isSafeInteger(event[6])&&event[6]>0)||!badges.includes(label)||![0,1].includes(ok)||
      !(validCode(code)||(code===null&&label==='Dialogue')))throw Error('activity')
  }else if(!['sessions','talk'].includes(kind)||event.length!==3)throw Error('activity');
  s.events[id]=event.slice();s.activityAt=Math.max(s.activityAt,at)
 }
 // Refuser un journal qui revendique davantage d'événements que ses totaux.
 legacyTotals(s)
}
function legacyTotals(s){
 const totals=JSON.parse(JSON.stringify({log:s.log,journal:s.journal}));
 for(const event of Object.values(s.events||{}))applyActivity(totals,event,-1);
 return totals
}
function mergeActivity(result,incoming){
 // Retrancher la partie identifiée AVANT de prendre le maximum historique.
 const a=legacyTotals(result),b=legacyTotals(incoming);
 // Joindre les traces héritées séparément du journal rejoué. Une résolution
 // explicite du même reliquat l'emporte. Ne jamais l'inférer du résultat intermédiaire.
 const evidence={};
 for(const [state,totals] of [[result,a],[incoming,b]]){
  for(const [code,row] of Object.entries(totals.journal)){
   if(!row.count)continue;
   const trace=state.legacyReview?.[code]||{date:row.date,resolved:!state.mistakes[code]};
   const old=evidence[code];
   if(!old||trace.date>old.date||trace.date===old.date&&trace.resolved)evidence[code]={...trace}
  }
 }
 if(Object.keys(evidence).length)result.legacyReview=evidence;
 for(const [d,v] of Object.entries(b.log)){
  const previous=a.log[d];
  if(!previous){a.log[d]=v;continue}
  for(const k of ['talk','sessions'])previous[k]=Math.max(previous[k],v[k]);
  for(const [label,pair] of Object.entries(v.scores)){
   const old=previous.scores[label];
   if(!old||pair[1]>old[1]||pair[1]===old[1]&&pair[0]>old[0])previous.scores[label]=pair
  }
 }
 for(const [code,j] of Object.entries(b.journal)){
  const old=a.journal[code];
  if(!old)a.journal[code]=j;
  else{
   old.count=Math.max(old.count,j.count);
   if(j.date>old.date||j.date===old.date&&j.label>old.label){old.date=j.date;old.label=j.label}
  }
 }
 result.log=a.log;result.journal=a.journal;
 Object.assign(result.mistakes,incoming.mistakes);
 // Sans événement moderne, garder le dernier constat daté. À date égale,
 // la résolution connue du même exercice prévaut, sans créer de réussite.
 for(const [code,trace] of Object.entries(evidence)){
  if(trace.resolved)delete result.mistakes[code];else result.mistakes[code]=true
 }
 if(!result.events&&!incoming.events)return;
 const events=result.events??={};
 for(const [id,event] of Object.entries(incoming.events||{})){
  const old=events[id];
  if(!old)events[id]=event;
  else if(old[2]==='sessions'&&event[2]==='sessions'){
   // Une seule fin pour une tentative reprise hors ligne sur deux appareils.
   if(event[0]<old[0]||event[0]===old[0]&&event[1]<old[1])events[id]=event
  }else if(JSON.stringify(old)!==JSON.stringify(event))throw Error('eventConflict')
 }
 const last=new Map();
 for(const event of Object.values(events).sort(compareEvents)){
  applyActivity(result,event,1);
  if(event[5])last.set(event[5],event)
 }
 for(const [code,[,date,,,ok]] of last){
  const trace=evidence[code];
  if(ok&&!(trace&&!trace.resolved&&trace.date>date))delete result.mistakes[code];
  else result.mistakes[code]=true
 }
}
function newerReview(old,next){
 if(!old)return true;
 if(old.at!==undefined&&next.at!==undefined){
  const diff=compareStamp(next,old);
  if(diff)return diff>0;
  return next.stage>old.stage||next.stage===old.stage&&next.eventId>old.eventId
 }
 if(old.last!==next.last)return next.last>old.last;
 if((old.at===undefined)!==(next.at===undefined))return next.at!==undefined;
 if(old.at===undefined){
  // En v45, le délai était fixe à chaque stade. Ne déduire l'heure que
  // lorsque les deux échéances reconstituent bien la journée annoncée.
  const time=r=>r.due-[60000,86400000,259200000,604800000,1209600000,2592000000,5184000000][r.stage];
  const matches=r=>{
   const d=new Date(time(r));
   return [d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')===r.last
  };
  if(matches(old)&&matches(next)&&time(next)!==time(old))return time(next)>time(old);
  return next.stage>old.stage||next.stage===old.stage&&next.due>old.due
 }
}
