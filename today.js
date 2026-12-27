"use strict";
// Keep the normal guided session as the single source of progress. Only the
// references needed for today's warm-up and speaking activity are extra.
function readDayPlan(data,g){
 if(!data||!Array.isArray(data.keys)||data.keys.length>3||
   !data.keys.every(k=>typeof k==='string'&&/^[A-Z0-9-]{6,40}:[0-2]$/.test(k))||
   !Number.isInteger(data.scene)||scenes[data.scene]?.lv!==lessons[g.unit].lv||
   !Number.isInteger(data.focus)||!lessons[data.focus]||!g.steps.includes('rule:'+data.focus))return null;
 return {keys:[...new Set(data.keys)],focus:data.focus,scene:data.scene}
}
function personalPlan(l,round){
 const queue=correctionQueue(),rows=skillRows(30),topics=recurringTopics(queue,rows);
 const priorities=topics.filter(t=>t.exercises.length&&(t.lv??l.lv)<=l.lv)
  .map(t=>t.exercises[0].code).slice(0,2);
 const pending=dailyMistakes(rows);
 // Keep recurring work first. Within the normal retries, favour the
 // skill and level where enough different answers show a difficulty.
 const needs=diagnosticSkills(rows,l.lv).filter(d=>!d.skill.self);
 const targeted=pending.filter(code=>{
  const ref=skillRef(code);
  const band=ref&&needs.find(d=>d.skill===ref.skill)?.bands[ref.lv];
  return band?.enough&&!band.met&&ref.lv<=l.lv
 });
 const g=plan(l,round,true,[...new Set([...priorities,...targeted,...pending])]);
 // The current lesson stays in the programme even when an earlier topic needs work.
 const gaps=pending.filter(k=>k.startsWith('gap:')&&lessons[k.split(':')[1]]?.lv<=l.lv)
  .sort((a,b)=>(S.journal[b]?.date||'').localeCompare(S.journal[a]?.date||''));
 const topic=grammarTopics(l.lv,rows,topics)[0];
 const retry=priorities.find(k=>k.startsWith('gap:'))||topic.misses[0]||gaps[0],focus=retry?Number(retry.split(':')[1]):l.id;
 // Change only a fresh plan, never a started or paused attempt.
 const base='gap:'+l.id+':'+(round?1:0);
 const solved=c=>rows.find(r=>r.code===c)?.value===1;
 if(!retry&&solved(base)){
  const next=['gap:'+l.id+':3','gap:'+l.id+':4'].find(c=>!solved(c));
  if(next)g.steps[g.steps.indexOf(base)]=next
 }
 const vocabulary=g.steps.filter(k=>/^(card|word):/.test(k));
 const practice=g.steps.filter(k=>!/^(card|word|rule):/.test(k));
 const grammar=retry?['rule:'+focus,retry]:[];
 g.steps=[...new Set([...vocabulary,...grammar,'rule:'+l.id,...practice])];
 g.jour={keys:priorityCards(queue,topics).slice(0,3).map(c=>c.key),focus,scene:suggestedScene(l.lv).id};
 return g
}
function plannedSession(){
 if(S.guided&&!S.guided.finished)return S.guided;
 const [l,r]=nextLesson();
 return S.paused[l.id+'_'+r]||personalPlan(l,r)
}
function dayCorrections(g){
 if(!g?.jour||g.at!==0||g.checked||g.finished||!g.jour.keys.length)return [];
 // A correction already worked since the start stays out even after midnight.
 const queue=correctionQueue();
 return g.jour.keys.map(k=>queue.find(c=>c.key===k)).filter(c=>c&&(!c.record||c.due<=g.date))
}
function dayStage(g){
 if(dayCorrections(g).length)return 'Révisions';
 if(g.finished)return 'Conversation';
 return /^(card|word):/.test(g.steps[g.at])?'Vocabulaire':'Grammaire et pratique'
}
function programme(g){
 if(!g?.jour)return '';
 const {keys,focus,scene}=g.jour;
 const pending=dayCorrections(g).length,cards=g.steps.filter(k=>k.startsWith('card:')).length;
 const blocks=[];
 if(keys.length)blocks.push(['Révisions',pending?pending+' correction'+(pending>1?'s':'')+' de Léonie':'Corrections revues']);
 blocks.push(['Vocabulaire',cards+' fiches · '+fields[S.field].name],
  ['Grammaire et pratique',(focus===g.unit?'':'À revoir · ')+lessons[focus].topic],
  ['Conversation',scenes[scene].title]);
 const current=blocks.findIndex(b=>b[0]===dayStage(g));
 return '<ol class="panel programme" aria-label="Programme du jour">'+blocks.map(([label,detail],i)=>
  '<li'+(i===current?' aria-current="step"':'')+'><span class="number">'+(i<current?ic('check'):i+1)+'</span><div><b>'+label+'</b><small>'+esc(detail)+'</small></div></li>'
 ).join('')+'</ol>'
}
function completedDay(){
 const g=S.guided;
 return g?.jour&&g.finished&&g.date===day()?g:null
}
function speakingFinish(g){
 if(!g?.jour)return '';
 const scene=scenes[g.jour.scene];
 return '<section class="panel pad stack dayOral">'+pill('Oral facultatif · 5 min')+
  '<h2>'+esc(scene.title)+'</h2><p>Essaie de réutiliser le point travaillé aujourd’hui · '+esc(lessons[g.jour.focus].topic)+'.</p>'+
  '<div class="row wraprow">'+link('teacher/jour','Préparer avec Léonie '+ic('go'),'btn primary')+
  btn('startScene('+scene.id+',false)','Pratiquer ici')+'</div>'+
  '<small>La consigne pour ChatGPT reste à envoyer par tes soins. La scène locale fonctionne aussi hors connexion.</small></section>'
}
