"use strict";
function weekStats(offset=0){
 const dow=(new Date().getDay()+6)%7;
 const dates=Array.from({length:7},(_,i)=>day(i-dow-offset*7));
 const current=dates.slice(0,offset?7:dow+1);
 const rows=skillRows(0).filter(r=>current.includes(r.date));
 let attempts=0,correct=0,sessions=0,seconds=0,talk=0,active=0,activities=0;
 const days=dates.map(date=>{
  const log=S.log[date],future=!current.includes(date);
  if(future)return {date,future};
  const time=S.time[date]||0;
  sessions+=log?.sessions||0;talk+=log?.talk||0;seconds+=time;
  if(log)active++;
  for(const [ok,n] of Object.values(log?.scores||{})){correct+=ok;attempts+=n}
  const tasks=Object.values(S.missions||{}).filter(m=>m.days.includes(date)).length;
  activities+=tasks;
  return {date,active:!!log,time,tasks}
 });
 const previous=dates.slice(0,current.length).map((_,i)=>day(i-dow-(offset+1)*7));
 const previousActive=previous.filter(d=>S.log[d]).length;
 const skills=skillList.map(s=>{
  const items=rows.filter(r=>r.id===s.id),lv=items[0]?.lv;
  const group=items.filter(r=>r.lv===lv);
  const result=s.self?null:skillScore(group);
  return {s,lv,result,text:!group.length?'Aucune observation':levels[lv]+' · '+(s.self?'Autoévaluation · '+skillRatings[group[0].value]:result.ok+' / '+result.n+' réussies')}
 });
 return {days,active,seconds,attempts,correct,previousActive,skills,sessions,talk,activities}
}
function weeklyView(p){
 const offset=limit(Number(p),53),w=weekStats(offset),start=w.days[0].date,end=w.days[6].date;
 const peak=Math.max(60,...w.days.map(d=>d.time||0)),diff=w.active-w.previousActive;
 const stats=[[w.active+' / '+S.goal,'Jours actifs'],[w.seconds<60?Math.floor(w.seconds)+' s':Math.round(w.seconds/60)+' min','Temps estimé'],[w.sessions,'Séances terminées'],[w.attempts?w.correct+' / '+w.attempts:'—','Réponses notées réussies'],[w.talk,'Réponses libres'],[w.activities,'Situations terminées']];
 const topics=recurringTopics(),cards=due(),corrections=correctionQueue(),total=cards.length+corrections.length;
 const focus=topics[0],d=diagnosticPriority(diagnosticSkills());
 const next=total?rowLink('review','repeat',3,'Revoir les échéances',cards.length+' fiches · '+corrections.length+' corrections de Léonie'):
  focus?rowLink('notebook','target',3,'Reprendre une difficulté',esc(focus.title)):
  d?rowLink('diagnostic','target',3,d.skill.name,d.reason):rowLink('immersion','head',2,'Immersion du jour','Écoute et conversation');
 return pageHead('Bilan hebdomadaire','Du '+skillDate(start)+' au '+skillDate(end),'progress','Mes progrès')+
  '<div class="between wraprow weekNav">'+(offset<52?link('weekly/'+(offset+1),ic('back')+'Précédente','btn'):'')+
  (offset?link('weekly','Cette semaine','text')+link('weekly/'+(offset-1),'Suivante'+ic('right'),'btn'):'')+'</div>'+
  '<div class="lower weekReport"><div class="panel pad stack"><h2>Ton rythme</h2><div class="weekBars">'+w.days.map((v,i)=>
   '<div class="'+(v.active?'active':'')+'"><small>'+('LMMJVSD'[i])+' '+Number(v.date.slice(-2))+'</small><div><i style="height:'+(v.future?0:Math.max(v.active?5:0,100*v.time/peak))+'%"></i></div><b>'+(v.future?'—':v.time>=60?Math.round(v.time/60)+'′':v.time?Math.floor(v.time)+'s':v.active?'✓':'·')+'</b></div>').join('')+
  '</div><small>Temps de pratique estimé par jour. Une coche indique une activité sans durée mesurée.</small>'+
  '<p>'+(diff?(diff>0?'+':'')+diff+' jour'+(Math.abs(diff)>1?'s':'')+' d’activité':'Même nombre de jours actifs')+' par rapport aux mêmes jours de la semaine précédente.</p></div>'+
  '<section class="panel pad weekFacts">'+stats.map(([val,label])=>'<div><b>'+val+'</b><small>'+label+'</small></div>').join('')+'</section></div>'+
  bar('Tes six compétences')+'<div class="panel list">'+w.skills.map(({s,lv,text},i)=>rowLink(s.route+(lv==null?'':'/'+lv),s.icon,i,s.name,esc(text))).join('')+'</div>'+
  '<p>Dernier niveau pratiqué dans la semaine par compétence. Seule la dernière réponse par question compte ici. Les autoévaluations restent hors note.</p>'+
  bar('Tes priorités aujourd’hui')+'<div class="panel list">'+next+
  rowLink('notebook','book',1,'Difficultés récurrentes',topics.length+' à travailler · 30 derniers jours')+
  rowLink('library/master','star',2,'Mots et expressions acquis',learned().length+' actuellement · palier 4 ou plus')+
  rowLink('diagnostic','checklist',4,'Diagnostic des six compétences','Sur les 30 derniers jours')+'</div>'
}
