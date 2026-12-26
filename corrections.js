"use strict";
// Derive exercises from saved reports, including reports imported before v29.
// Only the schedule is persisted. Each reference belongs to one report and row.
const correctionDays=[1,1,3,7,14,30,60];
function correctionText(text){
 return text.normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").trim().replace(/[.!?…]+$/u,'').replace(/\s+/g,' ').trim()
}
function mergeCorrectionDates(profile,source){
 if(!source||typeof source!=='object')return;
 for(const report of profile.tutor||[])report.corrections.forEach((_,i)=>{
  const key=report.id+':'+i,r=source[key];
  if(!r||!Number.isInteger(r.stage)||r.stage<0||r.stage>=correctionDays.length||
     !Number.isSafeInteger(r.at)||r.at<0||typeof r.due!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.due)||
     !Number.isFinite(Date.parse(r.due))||new Date(r.due).toISOString().slice(0,10)!==r.due)return;
  const old=profile.correctionDates?.[key];
  if(!old||old.at<r.at){
   profile.correctionDates??={};
   profile.correctionDates[key]={stage:r.stage,at:r.at,due:r.due}
  }
 })
}
function correctionDeck(){
 const deck=new Map();
 for(const report of S.tutor||[])report.corrections.forEach(([before,after,rule],i)=>{
  const pair=JSON.stringify([correctionText(before),correctionText(after)]);
  if(before===after||!correctionText(after))return;
  const key=report.id+':'+i,record=S.correctionDates?.[key],existing=deck.get(pair);
  if(!existing||(record?.at??-1)>(existing.record?.at??-1)){
   deck.set(pair,{key,before,after,rule,topic:report.sujet,level:report.niveau,record,due:record?.due||report.date})
  }
 });
 return [...deck.values()].sort((a,b)=>a.due.localeCompare(b.due))
}
function correctionQueue(deck=correctionDeck()){
 const today=day();
 return deck.filter(c=>!c.record||c.due<=today)
}
function correctionForConversation(){
 const deck=correctionDeck();
 return deck.find(c=>c.record?.stage===0)||correctionQueue(deck)[0]
}
function correctionDate(d){
 return new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'})
}
function correctionLink(onlyDue=false){
 const deck=correctionDeck(),n=correctionQueue(deck).length;
 if(!deck.length||(!n&&onlyDue))return '';
 const message=n?n+' exercice'+(n>1?'s':'')+' à faire aujourd’hui':'À jour · prochaine révision le '+correctionDate(deck[0].due);
 return '<div class="panel list">'+rowLink('leonie','repeat',3,'Réviser avec Léonie',message)+'</div>'
}
// Hide the changed words for the first encounter, then ask for the full sentence.
function correctionTask(c){
 const a=c.before.split(/\s+/),b=c.after.split(/\s+/);
 let start=0,end=b.length;
 if(!c.record?.stage){
  while(start<Math.min(a.length,b.length)&&a[start]===b[start])start++;
  while(end>start&&a.length-b.length+end>start&&a[a.length-b.length+end-1]===b[end-1])end--
 }
 if(start===end||(!start&&end===b.length))return {answer:c.after};
 return {answer:b.slice(start,end).join(' '),gap:[...b.slice(0,start),'____',...b.slice(end)].join(' ')}
}
function scheduleCorrection(key,ok,inSession=false){
 const current=reviewQueue(inSession)[0];
 if(!current||current.key!==key||stopSaving)return null;
 const stage=ok?Math.min(correctionDays.length-1,(current.record?.stage||0)+1):0;
 const record={stage,at:Date.now(),due:day(correctionDays[stage])};
 const old=S.correctionDates;
 S.correctionDates={...old,[key]:record};
 if(save())return record;
 if(old)S.correctionDates=old;else delete S.correctionDates;
 return null
}
function correctionView(inSession=false){
 const queue=reviewQueue(inSession),c=queue[0];
 const head='<div class="narrow tutor">'+(inSession?
  pageHead('Révisions avec Léonie','Avant la leçon, reprends tes corrections du jour. Elles restent hors note.','home','Enregistrer et quitter'):
  pageHead('Réviser avec Léonie','Les corrections de tes conversations reviennent à intervalles espacés, sans modifier tes notes.','review','Mes révisions'));
 if(!c){
  const deck=correctionDeck();
  return head+'<section class="panel pad stack"><h2>'+(deck.length?'Tu es à jour !':'Pas encore de correction')+'</h2><p>'+
   (deck.length?'Prochaine révision le '+correctionDate(deck[0].due)+'.':'Les exercices apparaissent dès qu’un bilan contient des corrections.')+'</p>'+
   link('teacher','Préparer une conversation avec Léonie')+link('home','Retour à l’accueil','btn primary')+'</section></div>'
 }
 const task=correctionTask(c);
 return head+'<section class="panel pad stack"><div class="between wraprow">'+pill(c.level)+'<small>'+queue.length+' à faire · '+(c.record?'Révision':'Nouvelle correction')+'</small></div>'+
  '<small>'+esc(c.topic)+'</small><h2>'+(task.gap?'Complète la phrase':'Reformule en anglais')+'</h2>'+
  '<div class="example"><small>Ta formulation</small><p>'+esc(c.before)+'</p></div>'+
  (task.gap?'<p class="rewrite" lang="en">'+esc(task.gap)+'</p>':'')+
  '<form class="stack" id="correctionForm" data-key="'+esc(c.key)+'" onsubmit="event.preventDefault();checkCorrection(false)">'+
  '<label>'+(task.gap?'Mot ou groupe de mots manquant':'Version proposée par Léonie')+
  '<textarea id="correctionAnswer" rows="2" maxlength="400" lang="en" autocorrect="off" spellcheck="false" required></textarea></label>'+
  '<button class="btn primary" type="submit">Vérifier ma réponse</button>'+btn('checkCorrection(true)','Voir la réponse','text')+'</form>'+
  '<div id="correctionFeedback" tabindex="-1" aria-live="polite"></div></section></div>'
}
function checkCorrection(reveal){
 const inSession=run?.type==='guided'&&!!run.jour;
 const form=$('correctionForm'),box=$('correctionFeedback'),c=reviewQueue(inSession)[0];
 if(!form||!c||form.dataset.key!==c.key)return;
 const input=$('correctionAnswer'),answer=input.value.trim();
 if(!reveal&&!answer){input.focus();return}
 const ok=!reveal&&[correctionTask(c).answer,c.after].some(t=>correctionText(t)===correctionText(answer));
 const result=scheduleCorrection(c.key,ok,inSession);
 if(!result){toast('Révision non enregistrée. Vérifie le stockage avant de réessayer.');return}
 const left=(inSession?dayCorrections(S.guided):correctionQueue()).length;
 form.remove();
 box.innerHTML='<div class="stack"><h2>'+(ok?'Bien joué !':reveal?'À retravailler':'Compare les deux formulations')+'</h2>'+
  (!ok&&answer?'<div><small>Ta réponse</small><p lang="en">'+esc(answer)+'</p></div>':'')+
  '<div class="example"><small>Version de Léonie</small><p lang="en" class="rewrite">'+esc(c.after)+'</p><p>'+esc(c.rule)+'</p></div>'+
  say(c.after,'','Écouter la phrase')+
  (!ok&&!reveal?'<small>Une autre formulation peut convenir. Cet exercice vérifie la version du bilan.</small>':'')+
  '<p>'+(ok?'Prochaine révision le '+correctionDate(result.due)+'.':'On reprend cette correction demain.')+'</p>'+
  btn(inSession?'refresh()':"go('leonie')",left?'Continuer · '+left+' à faire':inSession?'Passer au vocabulaire':'Terminer','btn primary')+'</div>';
 box.focus()
}
