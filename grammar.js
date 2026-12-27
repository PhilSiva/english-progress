"use strict";
function grammarQuestion(l,n){
 const g=l.gaps[n]||grammarExamples.get(l.id)[Number(n)-3];
 return {label:'Grammaire',ask:g.q,opts:g.opts,why:g.why||l.rule,model:g.example,tr:g.fr,
  writing:g.prompt,accept:g.accept}
}
function grammarInput(q){
 return '<form id="choices" class="stack" onsubmit="event.preventDefault();grammarCheck(this.elements.entry.value)">'+
  '<label>'+esc(q.writing)+'<input required name="entry" lang="en" maxlength="160" placeholder="Écris la partie manquante" autocomplete="off" autocapitalize="none" spellcheck="false"></label>'+
  '<div id="grammarHelp" role="status"></div><div class="row wraprow"><button class="btn primary">Vérifier</button>'+btn('grammarChoices()','Voir les choix')+'</div></form>'
}
function grammarChoices(){
 if(!question?.writing||question.answered)return;
 question.writing='';refresh();$('choices').querySelector('button').focus()
}
function grammarCheck(value){
 const q=question;
 if(!q?.writing||q.answered)return;
 const clean=s=>s.trim().toLowerCase().replace(/’/g,"'").replace(/[.?!]+$/,'').replace(/\s+/g,' ');
 const entry=clean(value);
 const matches=x=>entry===clean(x)||entry===clean(q.ask.replace('___',x).replace(/ ['’]/g,"'"));
 if(q.accept.some(matches))return finishAnswer(true);
 if(q.opts.slice(1).some(matches))return finishAnswer(false);
 $('grammarHelp').textContent='Je ne reconnais pas cette forme. Rien n’est compté. Vérifie ta réponse ou affiche les choix.'
}
// Only the last attempt per item is evidence. A topic may have several unresolved items.
function grammarTopics(lv,rows=skillRows(30),groups=recurringTopics(correctionQueue(),rows)){
 const latest=new Map();
 for(const r of rows)if(r.id==='gap'&&!latest.has(r.code))latest.set(r.code,r);
 const pending=dailyMistakes(rows).filter(c=>c.startsWith('gap:')&&S.journal[c]?.date>=day(-29)&&S.journal[c].date<=day());
 const list=lessons.filter(l=>l.lv<=lv).map(l=>{
  const key='gap:'+l.id,prefix=key+':',group=groups.find(g=>g.key===key&&g.exercises.length);
  const answers=[...latest.values()].filter(r=>r.code.startsWith(prefix));
  const misses=[...new Set([...(group?.exercises.map(e=>e.code)||[]),...answers.filter(r=>!r.value).map(r=>r.code),...pending.filter(c=>c.startsWith(prefix))])];
  const n=answers.length,ok=answers.filter(r=>r.value).length;
  const date=answers[0]?.date||S.journal[misses[0]]?.date||'';
  const label=group?'Difficulté récurrente':misses.length?'À reprendre':!n?'À découvrir':ok<3?'En pratique':'À entretenir';
  const priority=group?0:misses.length?1:l.lv<lv?6:!n?3:ok<3?2:4;
  const order=[0,1,3,4].map(i=>prefix+i).sort((a,b)=>(latest.get(a)?.at||0)-(latest.get(b)?.at||0));
  return {l,group,misses,ok,n,date,label,priority,order}
 });
 return list.sort((a,b)=>a.priority-b.priority||(a.group?groups.indexOf(a.group)-groups.indexOf(b.group):0)||
  (a.misses.length?b.date.localeCompare(a.date):a.date.localeCompare(b.date))||a.l.id-b.l.id)
}
function grammarSteps(t){
 const prefix='gap:'+t.l.id+':';
 const picks=[...new Set([...t.misses,...t.order])];
 const start=picks[0],write=prefix+'4';
 const middle=picks.find(c=>c!==start&&c!==write&&(!c.endsWith(':2')||t.misses.includes(c)));
 const last=start===write?picks.find(c=>c!==start&&c!==middle):write;
 return ['rule:'+t.l.id,start,middle,last]
}
function grammarStart(id,lv){
 const t=grammarTopics(lv).find(t=>t.l.id===id);
 if(!t)return;
 drill(grammarSteps(t),levels[t.l.lv]+' · '+t.l.topic,'grammar/'+lv,'grammar',{lv})
}
function grammarMix(lv){
 const items=grammarTopics(lv).filter(t=>t.l.lv===lv);
 drill(items.slice(0,5).map(t=>t.misses[0]||t.order[0]),'Révision variée · '+levels[lv],'grammar/'+lv,'grammar',{lv})
}
function grammarView(lv){
 const items=grammarTopics(lv),top=items[0],l=top.l;
 const here=items.filter(t=>t.l.lv===lv).sort((a,b)=>a.l.id-b.l.id);
 const reason=top.group?'Cette difficulté revient dans tes exercices. Reprends la règle puis essaie un autre exemple.':
  top.misses.length?'Une réponse reste à corriger. Reprends-la avant de continuer.':
  top.n?'Essaie une autre phrase pour vérifier que tu sais réutiliser la règle.':'Découvre la règle, puis applique-la dans trois phrases.';
 const start=id=>'grammarStart('+id+','+lv+')';
 return pageHead('Grammaire','Parcours '+levels[S.lv]+' · Choisis un niveau de pratique sans changer ton parcours.','lab','Ateliers')+
  '<div class="tabs grammarTabs">'+levels.map((s,j)=>link('grammar/'+j,s,lv===j?'on':'')).join('')+'</div>'+
  '<section class="panel pad grammarPick"><div>'+pill('Pour toi · '+levels[l.lv]+' · '+top.label)+'<h2>'+esc(l.topic)+'</h2><p>'+reason+'</p></div>'+
  btn(start(l.id),'Pratiquer'+ic('go'),'btn primary')+'</section>'+
  '<div class="between section wraprow"><h2>Les six notions · '+levels[lv]+'</h2>'+btn('grammarMix('+lv+')','Révision variée · 5 questions')+'</div>'+
  '<div class="panel list">'+here.map(t=>rowButton(start(t.l.id),'book',t.l.id%6,t.l.topic,t.label+(t.n?' · '+t.ok+' / '+t.n+' réussies':'')+' · '+t.l.title)).join('')+'</div>'+
  '<p>Résultats sur 30 jours · dernière réponse par exercice. Les révisions peuvent reprendre une difficulté d’un niveau précédent. Ces exercices comptent dans tes résultats sans valider une étape.</p>'+link('diagnostic','Mon diagnostic '+ic('right'))
}
