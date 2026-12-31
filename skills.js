"use strict";
// Keep exercise evidence separate from course completion and from self-assessments.
const skillList=[
 {id:'read',name:'Compréhension écrite',icon:'book',label:'Lecture',route:'read'},
 {id:'listen',name:'Compréhension orale',icon:'head',label:'Écoute',route:'listen'},
 {id:'speak',name:'Expression orale',icon:'mic',route:'daily',self:true},
 {id:'write',name:'Expression écrite',icon:'pen',route:'write',self:true},
 {id:'gap',name:'Grammaire',icon:'checklist',label:'Grammaire',route:'grammar'},
 {id:'word',name:'Vocabulaire',icon:'cards',label:'Vocabulaire',route:'quiz'}
];
const skillWords=new Map(words.filter(w=>Number.isInteger(w.lv)).map(w=>[w.id,w.lv]));
const skillRatings=['','À retravailler','Avec de l’aide','En autonomie'];
function skillRef(code){
 const [id,item]=code.split(':'),skill=skillList.find(s=>s.id===id);
 if(!skill)return null;
 if(skill.self)return /^(speak|write):[0-5]$/.test(code)?{skill,lv:Number(item)}:null;
 if(id==='word')return code==='word:'+item&&skillWords.has(item)?{skill,lv:skillWords.get(item)}:null;
 if(!/^(?:(?:read|listen):\d+|gap:\d+:[0-4])$/.test(code)||!lessons[item])return null;
 return {skill,lv:lessons[item].lv}
}
// One result per question and local day. Merging the same export twice is harmless.
function mergeSkillHistory(profile,history){
 if(!history||typeof history!=='object')return;
 for(const [date,rows] of Object.entries(history)){
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
     new Date(date).toISOString().slice(0,10)!==date||!rows||typeof rows!=='object')continue;
  for(const [code,entry] of Object.entries(rows)){
   const ref=skillRef(code);
   if(!ref||!Number.isSafeInteger(entry?.at)||entry.at<0||
      !(ref.skill.self?[1,2,3]:[0,1]).includes(entry.value))continue;
   const existing=profile.skillHistory?.[date]?.[code];
   const next={value:entry.value,at:entry.at};
   if(progressId(entry.eventId))next.eventId=entry.eventId;
   if(Number.isSafeInteger(entry.clock)&&entry.clock>0)next.clock=entry.clock;
   if(existing){
    const diff=compareStamp(existing,next)||existing.value-next.value||
     (existing.eventId||'').localeCompare(next.eventId||'');
    if(diff>=0)continue
   }
   profile.skillHistory??={};
   profile.skillHistory[date]??={};
   profile.skillHistory[date][code]=next
  }
 }
}
function recordSkill(code,value,label,answer=null,defer=false){
 const ref=skillRef(code);
 if(stopSaving||!ref||!(ref.skill.self?[1,2,3]:[0,1]).includes(value)||
    (!ref.skill.self&&ref.skill.label!==label))return false;
 const date=day(),old=S.skillHistory;
 let previous=old?.[date]?.[code];
 if(ref.skill.self)for(const rows of Object.values(old||{})){
  const row=rows[code];
  if(row&&(!previous||compareStamp(row,previous)>0))previous=row
 }
 const stamp=answer||nextStamp(previous);
 const rows={...old?.[date],[code]:{value,...stamp}};
 S.skillHistory={...old,[date]:rows};
 if(defer||save())return true;
 if(old)S.skillHistory=old;else delete S.skillHistory;
 return false
}
function skillRows(period,previous=false){
 const start=period?day(1-period*(previous?2:1)):'',end=day(previous?-period:0),rows=[];
 for(const [date,items] of Object.entries(S.skillHistory||{})){
  if(date<start||date>end)continue;
  for(const [code,r] of Object.entries(items)){
   const ref=skillRef(code);
   if(ref)rows.push({code,date,id:ref.skill.id,lv:ref.lv,...r})
  }
 }
 return rows.sort((a,b)=>compareStamp(b,a)||b.value-a.value||b.date.localeCompare(a.date)||a.code.localeCompare(b.code))
}
function skillScore(rows){
 const latest=new Map();
 for(const r of rows)if(!latest.has(r.code))latest.set(r.code,r.value);
 const n=latest.size,ok=[...latest.values()].reduce((a,b)=>a+b,0);
 return {n,ok,pct:n?Math.round(100*ok/n):null,solid:n>=5&&ok*5>=4*n}
}
// A revision at a lower level should not hide earlier, better-supported results.
function bestSkillLevel(rows){
 return levels.findLastIndex((_,lv)=>skillScore(rows.filter(r=>r.lv===lv)).solid)
}
function skillURL(id,period,lv){
 return 'skill/'+id+'-'+period+(lv===undefined?'':'-'+lv)
}
function skillDate(date){
 return new Date(date+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})
}
function skillTrend(skill,rows,previous,lv){
 const past=previous.filter(r=>r.id===skill.id&&r.lv===lv);
 if(!past.length||!rows.length)return '';
 if(skill.self)return 'Période précédente · '+skillRatings[past[0].value];
 const a=skillScore(rows),b=skillScore(past);
 if(Math.min(a.n,b.n)<5)return '';
 const delta=a.pct-b.pct;
 return (delta===0?'Stable':(delta>0?'+':'')+delta+' point'+(Math.abs(delta)>1?'s':''))+' à niveau égal'
}
function skillDashboard(period){
 const all=skillRows(period),past=period?skillRows(period,true):[];
 return '<section class="skillBoard" aria-labelledby="skillsHeading"><h2 id="skillsHeading">Mes six compétences</h2>'+
  '<div class="between wraprow skillIntro"><p>Ouvre une compétence pour suivre son évolution.</p>'+
  link('diagnostic','Mon diagnostic · 30 jours '+ic('go'),'btn primary')+'</div>'+
  '<div class="skillGrid">'+skillList.map((s,i)=>{
   const rows=all.filter(r=>r.id===s.id);
   const lv=rows[0]?.lv,group=rows.filter(r=>r.lv===lv);
   const score=s.self?null:skillScore(group);
   const title=!rows.length?'À évaluer':s.self?skillRatings[group[0].value]:
    score.n<5?'En cours':score.solid?'Objectif atteint':'À consolider';
   const best=s.self?-1:bestSkillLevel(rows);
   const detail=s.self?'Autoévaluation':rows.length?score.ok+' / '+score.n+' · '+score.pct+' %':'5 questions';
   const trend=skillTrend(s,group,past,lv);
   return link(skillURL(s.id,period),'<div class="row">'+tile(s.icon,i)+'<h3>'+s.name+'</h3>'+ic('right')+'</div>'+
    '<div class="row">'+(rows.length?pill(levels[lv]):'')+'<b>'+title+'</b></div>'+
    '<small>'+detail+(trend?' · '+trend:'')+'</small>'+
    (best>=0&&best!==lv?'<small>Objectif atteint en '+levels[best]+'</small>':''),'panel skillCard')
  }).join('')+'</div><small>Dernier niveau travaillé sur la période. Les anciens scores sans niveau restent dans Mes résultats.</small></section>'
}
function skillQuestions(id,lv,period=30){
 const latest=new Map();
 for(const r of skillRows(period))if(r.id===id&&r.lv===lv&&!latest.has(r.code))latest.set(r.code,r.value);
 // Complete the sample first, then revisit misses. Reserve the third gap for the exam.
 const rank=code=>latest.get(code)??(latest.size<5?-1:0.5);
 const pool=id==='word'?words.filter(w=>w.lv===lv&&lexicalSense(w)).map(w=>'word:'+w.id):
  track(lv).flatMap(l=>id==='gap'?[0,1,3].map(i=>'gap:'+l.id+':'+i):[id+':'+l.id]);
 return shuffle(pool).sort((a,b)=>rank(a)-rank(b)).slice(0,5)
}
function startSkill(id,lv,period,diagnostic=false){
 const skill=skillList.find(s=>s.id===id);
 if(!skill||skill.self||!levels[lv])return;
 drill(skillQuestions(id,lv,period),skill.name+' · '+levels[lv],diagnostic?'diagnostic':skillURL(id,period,lv),'skill',{lv})
}
function saveSelfSkill(id,lv,period,rating,diagnostic=false){
 if(id==='write'&&!$('skillDraft').value.trim()){toast('Rédige ta réponse avant de faire le point.');$('skillDraft').focus();return}
 if(!recordSkill(id+':'+lv,rating))return toast('Autoévaluation non enregistrée. Vérifie le stockage.');
 go(diagnostic?'diagnostic':skillURL(id,period,lv));toast('Autoévaluation enregistrée pour aujourd’hui.')
}
function selfSkillTask(s,lv,period,diagnostic=false){
 const oral=s.id==='speak',l=track(lv)[Number(day().slice(-2))%6];
 const task=oral?l.task:writingPrompts[l.id];
 const criteria=[
  'Donne une information simple dans une phrase complète.',
  'Ajoute un détail et relie deux idées avec « and », « but » ou « because ».',
  'Développe ta réponse avec une raison et un exemple concret.',
  'Compare deux possibilités et explique ta préférence.',
  'Nuance ton avis et adapte ton registre à ton interlocuteur.',
  'Exprime une réserve avec précision et reformule une idée ambiguë.'
 ];
 return '<section class="panel pad stack"><h2>Défi du jour · '+levels[lv]+'</h2><p>'+esc(task)+'</p>'+
  (oral?'<p>Réponds à voix haute. Peux-tu développer ta réponse sans lire un modèle ni traduire chaque mot ?</p>':
   '<label>Ton brouillon en anglais<textarea id="skillDraft" lang="en" rows="4" maxlength="3000"></textarea></label><p>As-tu traité chaque point avec un ton adapté et des phrases bien reliées ?</p>')+
  '<p><b>Repère '+levels[lv]+'</b> · '+criteria[lv]+'</p>'+
  '<small>Seul ton ressenti est enregistré. '+(oral?'Le micro reste éteint.':'Le brouillon disparaît en quittant cette page ou en validant.')+' Aucun effet sur tes notes.</small>'+
  '<fieldset class="skillRating"><legend>Comment as-tu réalisé cette tâche ?</legend>'+
  [1,2,3].map(n=>btn("saveSelfSkill('"+s.id+"',"+lv+","+period+","+n+","+diagnostic+")",skillRatings[n])).join('')+'</fieldset></section>'
}
function skillActivity(s,period){
 const start=period?day(1-period):'',inPeriod=d=>d>=start&&d<=day();
 if(s.id==='write')return S.portfolio.filter(t=>inPeriod(t.date)).length+' versions enregistrées dans l’atelier de rédaction. Les dictées et phrases à remettre en ordre restent des exercices guidés.';
 if(s.id==='speak'){
  const reports=(S.tutor||[]).filter(r=>inPeriod(r.date)).sort((a,b)=>b.date.localeCompare(a.date));
  const scenesDone=Object.values(S.fluency).filter(f=>f.runs&&inPeriod(f.date)).length;
  return scenesDone+' scènes pratiquées. '+(reports.length?reports.length+' bilan(s) de Léonie importé(s) · dernier niveau de pratique '+reports[0].niveau+'. ':'')+'Les dialogues et bilans ne mesurent pas ton accent.'
 }
 const [ok,n]=Object.entries(S.log).filter(([d])=>inPeriod(d)).reduce(([a,b],[,v])=>{
  const pair=v.scores[s.label]||[0,0];return [a+pair[0],b+pair[1]]
 },[0,0]);
 return (n?ok+' / '+n+' réponses correctes':'Aucune réponse notée')+' en atelier ou en séance, tous niveaux confondus. Les bilans de compétence sont suivis séparément.'
}
function skillHistoryView(s,rows,period){
 const dates=new Map();
 for(const r of rows){
  const k=r.date+':'+r.lv;
  if(!dates.has(k))dates.set(k,[]);
  dates.get(k).push(r)
 }
 const lines=[...dates.values()].map(group=>{
  const r=group[0],score=s.self?null:skillScore(group);
  return '<li><span>'+skillDate(r.date)+'</span>'+pill(levels[r.lv])+'<strong>'+(s.self?skillRatings[r.value]:score.ok+' / '+score.n+' · '+score.pct+' %')+'</strong></li>'
 });
 return '<section class="panel pad"><h2>Évolution · '+(period?period+' jours':'tout l’historique')+'</h2>'+
  (lines.length?'<ol class="skillLog">'+lines.slice(0,7).join('')+'</ol>'+
   (lines.length>7?fold('Voir les dates précédentes','<ol class="skillLog">'+lines.slice(7).join('')+'</ol>'):''):
   '<p>Ton premier résultat apparaîtra ici.</p>')+'</section>'
}
function vocabularyCoverage(lv){
 const group=words.filter(w=>w.lv===lv);
 const n=group.filter(w=>lexicalSense(w)).length;
 return '<small>Vocabulaire · '+levels[lv]+' · '+n+' fiches évaluables sur '+group.length+'. Les '+(group.length-n)+' autres restent disponibles hors note. Seules les réponses notées comptent dans le bilan.</small>'
}
function skillView(part){
 const [id,periodText,levelText,mode]=String(part).split('-');
 const s=skillList.find(item=>item.id===id);
 if(!s)return progress();
 const period=['7','30','90','0'].includes(periodText)?Number(periodText):30;
 const rows=skillRows(period).filter(r=>r.id===id);
 const lv=limit(Number(levelText),levels.length,rows[0]?.lv??S.lv);
 if(s.self&&mode==='defi')return '<div class="narrow skills">'+
  pageHead(s.name,'Autoévaluation hors note','diagnostic','Mon diagnostic')+
  selfSkillTask(s,lv,period,true)+link(skillURL(id,period,lv),'Choisir un autre niveau '+ic('go'))+'</div>';
 const group=rows.filter(r=>r.lv===lv);
 const score=s.self?null:skillScore(group);
 const trend=period?skillTrend(s,group,skillRows(period,true),lv):'';
 const best=s.self?-1:bestSkillLevel(rows);
 const message=s.self?(group.length?skillRatings[group[0].value]+' · '+skillDate(group[0].date):'Aucune autoévaluation à ce niveau.'):
  score.n<5?(score.n===4?'Encore une question différente':'Encore '+(5-score.n)+' questions distinctes')+' pour établir un repère.':
  score.solid?(lv===5?'Objectif atteint · consolide ton C2.':'Objectif atteint · essaie le niveau '+levels[lv+1]+'.'):'À consolider · entraîne-toi encore à ce niveau.';
 const explanation=s.self?'Tu évalues ton autonomie sur une tâche de ce niveau. Seul le dernier ressenti de chaque jour et niveau est retenu.':
  'Objectif indicatif de 80 % sur au moins cinq questions distinctes du niveau. Dernière réponse par question sur la période, hors orientation. Aucun changement de parcours.';
 return '<div class="narrow skills">'+pageHead(s.name,'Choisis le niveau à essayer, indépendamment de ton parcours.','progress/'+period,'Mes progrès')+
  '<div class="tabs">'+levels.map((l,i)=>link(skillURL(id,period,i),l,i===lv?'on':'')).join('')+'</div>'+
  '<section class="panel pad stack"><div class="between wraprow"><h2>'+levels[lv]+' · '+(period?period+' jours':'Tout')+'</h2>'+pill(s.self?'Autoévaluation':'Exercices notés')+'</div>'+
  (!s.self&&score.n?'<div><b>'+score.ok+' / '+score.n+' · '+score.pct+' %</b>'+meter(score.ok,score.n)+'</div>':'')+
  '<b>'+message+'</b>'+(trend?'<p>'+trend+(s.self?'':' par rapport aux '+period+' jours précédents')+'</p>':'')+
  (best>=0?'<p>Niveau le plus élevé où tu as atteint l’objectif sur cette période · '+levels[best]+'.</p>':'')+
  '<small>'+explanation+'</small>'+(id==='word'?vocabularyCoverage(lv):'')+
  (s.self?'':btn("startSkill('"+id+"',"+lv+","+period+")",'Faire le bilan · 5 questions '+ic('go'),'btn primary'))+
  '</section>'+(s.self?selfSkillTask(s,lv,period):'')+
  skillHistoryView(s,rows,period)+
  '<section class="panel pad stack"><h2>Pratique sur la période</h2><p>'+skillActivity(s,period)+'</p>'+
  link(s.route+'/'+lv,'Ouvrir l’atelier '+ic('go'))+'</section>'+link('diagnostic','Mon diagnostic · 30 jours '+ic('go'))+'</div>'
}
