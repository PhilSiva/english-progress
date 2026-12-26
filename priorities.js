"use strict";
// All rankings are derived from this profile. No text or counters are copied into storage.
function exerciseTopic(code){
 const [kind,id,n]=code.split(':'),lesson=lessons[id];
 if(kind==='gap'&&lesson)return {key:'gap:'+id,title:lesson.topic,lv:lesson.lv};
 if((kind==='listen'||kind==='read')&&lesson)
  return {key:code,title:(kind==='listen'?'Écoute':'Lecture')+' · '+lesson.title,lv:lesson.lv};
 if(kind==='verb'&&verbs[id])return {key:code,title:verbs[id][0]+(n==='1'?' · prétérit':' · participe passé')};
 const label={word:'Vocabulaire',sort:'Ordre des mots',dict:'Dictée'}[kind];
 const w=label&&by(id);
 if(w)return {key:code,title:label+' · '+w.term,lv:w.lv}
}
// Only group unambiguous changes. Other corrections must match as a whole.
function correctionTopic(before,after){
 const a=correctionText(before),b=correctionText(after);
 if(!a||!b||a===b)return null;
 const x=a.split(' '),y=b.split(' ');
 let i=0;
 while(i<x.length&&x[i]===y[i])i++;
 while(x.length>i&&y.length>i&&x.at(-1)===y.at(-1)){x.pop();y.pop()}
 const from=x.slice(i).join(' '),to=y.slice(i).join(' ');
 if((from==='a'&&to==='an')||(from==='an'&&to==='a'))return exerciseTopic('gap:2:0');
 if((from==='much'&&to==='many')||(from==='many'&&to==='much'))return exerciseTopic('gap:8:0');
 if(from==='all days'&&to==='every day')return {key:'frequency',title:'Fréquence · every day'};
 if(["did","didn't"].includes(x[i-1])&&/^[a-z]+$/.test(from)&&/^[a-z]+$/.test(to)&&
    verbs.some(v=>v[0]===to&&v[1].split(' / ').includes(from)))
  return {key:'did',title:'Did et la base verbale'};
 return {key:JSON.stringify([a,b]),title:'Léonie · '+a}
}
function recurringTopics(queue=correctionQueue(),rows=skillRows(30)){
 const groups=new Map(),latest=new Map(),failures=new Map();
 const today=day(),start=day(-29);
 function group(topic){
  if(!groups.has(topic.key))groups.set(topic.key,{...topic,exercises:[],reports:new Set(),cards:[],attempts:0,last:''});
  return groups.get(topic.key)
 }
 // The daily skill history can include an attempt already counted by the journal.
 for(const r of rows){
  if(r.id==='speak'||r.id==='write')continue;
  if(!latest.has(r.code))latest.set(r.code,r);
  if(!r.value)failures.set(r.code,(failures.get(r.code)||0)+1)
 }
 for(const code of new Set([...Object.keys(S.mistakes),...failures.keys()])){
  const topic=exerciseTopic(code);
  if(!topic)continue;
  const j=S.journal[code],r=latest.get(code);
  const journalDate=j?.date||'';
  const active=!!S.mistakes[code]&&journalDate>=start&&journalDate<=today;
  if(!active&&(!r||r.value||journalDate>=r.date))continue;
  if(r?.value===1&&r.date>=journalDate)continue;
  // A word recognition clip and a text quiz share a code in older exports.
  const ref=skillRef(code);
  const compatible=!ref||ref.skill.label===j?.label||j?.label==='Exercice';
  const count=Math.max(active&&compatible?j.count:0,failures.get(code)||0);
  if(!count)continue;
  const date=active&&journalDate>(r?.date||'')?journalDate:r.date;
  const g=group(topic);
  g.attempts+=count;g.exercises.push({code,count,date});
  if(date>g.last)g.last=date
 }
 for(const report of S.tutor||[]){
  if(report.date<start||report.date>today)continue;
  for(const [before,after] of report.corrections){
   const topic=correctionTopic(before,after);
   if(!topic)continue;
   const g=group(topic);
   g.reports.add(report.id);
   if(report.date>g.last)g.last=report.date
  }
 }
 for(const c of queue){
  const topic=correctionTopic(c.before,c.after);
  const g=topic&&groups.get(topic.key);
  if(g?.reports.size)g.cards.push(c.key)
 }
 const result=[];
 for(const g of groups.values()){
  g.count=g.attempts+g.reports.size;
  if(g.count<2||(!g.exercises.length&&!g.cards.length))continue;
  g.exercises.sort((a,b)=>b.count-a.count||b.date.localeCompare(a.date));
  result.push(g)
 }
 return result.sort((a,b)=>b.count-a.count||b.last.localeCompare(a.last)||a.key.localeCompare(b.key))
}
// A separate skills check can supersede a past miss without changing the notebook.
function dailyMistakes(rows){
 const recent=new Map();
 for(const r of rows)if(!recent.has(r.code))recent.set(r.code,r);
 return sortedMistakes().filter(code=>{
  const r=recent.get(code);
  return !r?.value||r.date<(S.journal[code]?.date||'')
 })
}
function priorityCards(queue,topics){
 const rank=new Map();
 topics.forEach((g,i)=>g.cards.forEach(key=>rank.set(key,i)));
 return queue.slice().sort((a,b)=>(rank.get(a.key)??topics.length)-(rank.get(b.key)??topics.length))
}
// Keep the selected report reference out of the URL and the saved profile.
let targetedCard=null;
function reviewPriority(key){
 targetedCard=key;go('leonie')
}
function reviewQueue(inSession){
 if(inSession)return dayCorrections(S.guided);
 const queue=correctionQueue();
 if(!targetedCard)return queue;
 return queue.sort((a,b)=>Number(b.key===targetedCard)-Number(a.key===targetedCard))
}
function targetedPractice(code){
 const [kind,id,n]=code.split(':');
 const steps=kind==='gap'?['rule:'+id,code,'gap:'+id+':'+(n==='0'?1:0)]:[code];
 drill(steps,'Entraînement ciblé','notebook')
}
function priorityLabel(g){
 const parts=[];
 if(g.attempts)parts.push(g.attempts+' erreur'+(g.attempts>1?'s':'')+' en exercice');
 if(g.reports.size)parts.push(g.reports.size+' bilan'+(g.reports.size>1?'s':'')+' de Léonie');
 return parts.join(' · ')
}
function priorityNotice(g){
 if(!g?.jour||g.finished)return '';
 const active=recurringTopics().filter(t=>t.exercises.some(e=>g.steps.includes(e.code))||t.cards.some(k=>g.jour.keys.includes(k)));
 if(!active.length)return '';
 const n=active.length;
 return '<div class="panel list">'+rowLink('notebook','target',3,n===1?'Une difficulté récurrente ciblée':n+' difficultés récurrentes ciblées',
  'Cette séance reprend tes points faibles · Voir le détail')+'</div>'
}
function priorityPanel(){
 const items=recurringTopics();
 const intro='<h2>Mes difficultés récurrentes</h2><p>Deux observations au minimum, dont une sur les 30 derniers jours. Seuls les exercices à reprendre et les corrections dues sont proposés.</p>'+
  fold('Comment sont choisies mes priorités ?', '<p>Pour chaque exercice, on retient le plus grand des deux nombres entre le cumul du carnet et les jours d’erreur récents. Une difficulté compte une fois par bilan de Léonie. Tes autoévaluations restent à part.</p>');
 if(!items.length)return '<section class="panel pad">'+intro+'<p>Aucune difficulté répétée à travailler pour le moment.</p></section>';
 return '<section class="panel pad stack">'+intro+items.map(g=>{
  const ex=g.exercises[0];
  const action='<div class="row wraprow">'+(ex?btn("targetedPractice('"+ex.code+"')",ex.code.startsWith('gap:')?'Règle et exercices':'Exercice ciblé','btn'):'')+
   (g.cards.length?btn("reviewPriority('"+g.cards[0]+"')",'Réviser avec Léonie','btn'):'')+'</div>';
  return '<div class="between wraprow priorityItem"><div class="grow"><b>'+esc(g.title)+'</b><small>'+priorityLabel(g)+' · '+skillDate(g.last)+'</small></div>'+action+'</div>'
 }).join('')+'</section>'
}
