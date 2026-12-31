"use strict";
// Derived from the current profile only. A level with too little evidence
// cannot displace an established benchmark in a different level.
function diagnosticSkills(rows=skillRows(30),course=S.lv){
 const today=day();
 return skillList.map(skill=>{
  const history=rows.filter(r=>r.id===skill.id);
  const bands=levels.map((_,lv)=>{
   const group=history.filter(r=>r.lv===lv);
   if(!skill.self){
    const score=skillScore(group);
    return {lv,n:score.n,enough:score.n>=5,met:score.solid,
     detail:score.n?score.ok+' / '+score.n+' · '+score.pct+' %':''}
   }
   // One self-report per local date and level, never passed to skillScore.
   const recent=group.slice(0,3),n=recent.length;
   const independent=recent.filter(r=>r.value===3).length;
   return {lv,n,enough:n===3,met:n===3&&independent>=2,
    detail:independent+' jour'+(independent>1?'s':'')+' en autonomie sur '+n}
  });
  const best=bands.findLast(b=>b.met);
  // Test the next level in order. Without a benchmark, work down from
  // the last attempted level, never inferring success at the level below.
  let target=best?Math.min(best.lv+1,levels.length-1):history[0]?.lv??course;
  const initial=bands[target];
  if(!best)while(target>0&&bands[target].enough)target--;
  const band=bands[target],missing=(skill.self?3:5)-band.n;
  const weak=initial.enough&&!initial.met;
  let reason;
  if(target<initial.lv)reason='Le niveau '+levels[initial.lv]+' reste à consolider. Essaie '+levels[target]+' pour situer tes acquis.';
  else if(weak)reason='Reprends les points difficiles en '+levels[target]+'.';
  else if(band.met)reason='Entretiens tes acquis en C2.';
  else if(skill.self&&history.some(r=>r.lv===target&&r.date===today))reason='Reviens un autre jour pour compléter ton autoévaluation en '+levels[target]+'.';
  else if(skill.self)reason='Évalue ton autonomie en '+levels[target]+' sur '+missing+' jour'+(missing>1?'s différents':' de plus')+'.';
  else reason='Encore '+missing+' question'+(missing>1?'s différentes':' différente')+' en '+levels[target]+'.';
  return {skill,bands,best,initial,target,weak,reason,last:history[0]?.date||'',
   today:history.filter(r=>r.date===today).length}
 })
}
function diagnosticPriority(items){
 // Prefer an observed difficulty, then an unfinished check. Rotate ties
 // by last practice. A completed daily check needs no further prompting.
 const rank=d=>d.weak?0:!d.best&&d.last?1:!d.best?2:3;
 return items.filter(d=>d.today<(d.skill.self?1:5))
  .sort((a,b)=>rank(a)-rank(b)||a.last.localeCompare(b.last))[0]
}
function diagnosticAction(d){
 const {skill,target}=d;
 const label=(skill.self?'Faire le défi':'5 questions')+' · '+levels[target]+'<span class="sr"> · '+skill.name+'</span>'+ic('go');
 return skill.self?link(skillURL(skill.id,30,target)+'-defi',label,'btn'):
  btn("startSkill('"+skill.id+"',"+target+",30,true)",label)
}
function diagnosticPanel(){
 const d=diagnosticPriority(diagnosticSkills());
 const intro=d?'<div class="grow"><small>Complément du jour · facultatif</small><b>'+d.skill.name+'</b>'+
  '<p>'+d.reason+'</p></div>'+diagnosticAction(d):'<b>Tu as travaillé les six compétences aujourd’hui.</b>';
 return '<section class="panel pad between wraprow dailyCheck">'+intro+
  link('diagnostic','Mon diagnostic '+ic('right'))+'</section>'
}
function diagnosticCard(d,i){
 const {skill,bands,best,initial,weak}=d;
 const status=best?(skill.self?'Autonomie déclarée · ':'Niveau estimé · ')+levels[best.lv]:
  weak?'À consolider · '+levels[initial.lv]:'Observations insuffisantes';
 const evidence=bands.filter(b=>b.n).map(b=>'<li><b>'+levels[b.lv]+'</b><span>'+b.detail+'</span>'+
  '<small>'+(!b.enough?'À compléter':b.met?(skill.self?'Autonomie déclarée':'Objectif atteint'):'À consolider')+'</small></li>');
 return '<section class="panel pad stack diagnosis" data-skill="'+skill.id+'">'+
  '<div class="row">'+tile(skill.icon,i)+'<h2>'+skill.name+'</h2></div>'+
  pill(status)+(evidence.length?'<ul>'+evidence.join('')+'</ul>':
  '<p>'+(skill.self?'Aucune autoévaluation récente.':'Aucune réponse récente avec un niveau connu.')+'</p>')+
  (skill.id==='word'?vocabularyCoverage(d.target):'')+
  (skill.id==='gap'?link('grammar','Travailler mes notions '+ic('right')):'')+'<div class="nextCheck"><small>'+d.reason+'</small><div class="between wraprow">'+diagnosticAction(d)+
  link(skillURL(skill.id,30,best?.lv??initial.lv),'Détail<span class="sr"> · '+skill.name+'</span> '+ic('right'))+'</div></div></section>'
}
function diagnosticView(){
 const items=diagnosticSkills();
 const today=day();
 const report=(S.tutor||[]).filter(r=>r.date<=today).reverse().sort((a,b)=>b.date.localeCompare(a.date))[0];
 const context='Parcours '+levels[S.lv]+' · '+countDone(S.lv)+' / 12 étapes validées'+
  (report?' · Pratique avec Léonie en '+report.niveau+' le '+skillDate(report.date):'');
 return pageHead('Mon diagnostic',context,'progress','Mes progrès')+
  '<p>Ces repères portent sur les 30 derniers jours. Ils ne changent ni ton parcours ni tes acquis.</p>'+
  fold('Comment lire mes résultats ?',
   '<p>Pour les exercices corrigés, on retient le niveau le plus élevé où tu atteins 80 % sur au moins cinq questions différentes. Seule ta dernière réponse à chaque question compte. Une écoute avec le texte affiché est exclue.</p>'+
   '<p>En expression, tu indiques toi-même ton autonomie. Un repère apparaît si tu déclares avoir travaillé en autonomie au moins deux des trois derniers jours évalués au même niveau. Ce ressenti reste hors note. L’application ne mesure pas ton accent.</p>'+
   '<p>Le test d’orientation aide à choisir un parcours. Les bilans de Léonie décrivent ta pratique. Aucun des deux ne compte dans ces estimations, qui ne certifient aucun niveau.</p>')+
  bar('Exercices corrigés')+'<div class="diagnosisGrid">'+items.map((d,i)=>d.skill.self?'':diagnosticCard(d,i)).join('')+'</div>'+
  bar('Expression · autoévaluation hors note')+'<div class="diagnosisGrid">'+items.map((d,i)=>d.skill.self?diagnosticCard(d,i):'').join('')+'</div>'
}
