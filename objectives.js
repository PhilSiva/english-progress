"use strict";
missionNames.goals='Objectifs et bilans différés';
const objectives=(()=>{
 // Ordre explicite, indépendant de l’ordre d’affichage du tableau des compétences.
 const skills=['read','listen','speak','write','gap','word'];
 const grid=[
 ['Lire une heure','Repérer un lieu','Se présenter','Confirmer un rendez-vous','Employer be','Dire les jours'],
 ['Suivre une consigne','Repérer un changement','Demander une précision','Décrire un trajet','Raconter au passé','Se déplacer'],
 ['Distinguer cause et effet','Repérer une priorité','Justifier un choix','Résumer une décision','Exprimer une condition','Planifier un projet'],
 ['Inférer une réserve','Repérer une objection','Défendre un compromis','Argumenter avec des chiffres','Nuancer une hypothèse','Employer un verbe à particule'],
 ['Comparer deux sources','Identifier un sous-entendu','Reformuler une critique','Adapter le registre','Rapporter des propos','Employer une locution idiomatique'],
 ['Évaluer les présupposés','Interpréter l’ironie','Médier un désaccord','Réfuter avec tact','Marquer la distance','Distinguer connotations et sens littéral']
 ];
 const cases=[
 ['Un rendez-vous','Meet me at the library on Monday at ten. Please bring a pen.','When and where?','At the library on Monday at ten.','À la bibliothèque lundi à dix heures.','Confirm a Tuesday meeting at a café.','See you at the café on Tuesday.','À mardi au café.'],
 ['Un changement','We usually meet outside the station. Yesterday the bus was late, so today please wait inside the café across the road.','Where should you wait today and why?','Inside the café. The bus was late yesterday.','Au café car le bus était en retard hier.','Tell a visitor to use a different entrance.','Please use the side door today.','Prends la porte latérale aujourd’hui.'],
 ['Une livraison','The first van broke down. A second van is available, but it can only carry half the order. The clinic needs the boxes today. The office can wait.','Which delivery would you prioritise and why?','I would serve the clinic first because the office can wait.','Je donnerais la priorité au centre de santé.','Explain how you would share a meeting room.','If both teams need the room, we can split the morning.','Les équipes peuvent se partager la matinée.'],
 ['Un succès à nuancer','When the library moved its evening classes online, attendance rose from forty to sixty within a month. The director called the experiment a success and suggested giving up the rented classroom. The coordinator sounded less certain. Several regulars had stopped coming, she said, and the new students mostly lived near the town centre. A short survey appeared to back up the director. Nearly everyone who completed it preferred an online class. Yet the link had been shared only in the online classroom. The building owner needs an answer by Friday, but is willing to let the library book one evening a week for a trial period.','Why might the survey overstate support? Use one detail.','Only online students saw the survey, so it may leave out those who lost access.','Le sondage a pu écarter les élèves privés d’accès.','A clinic wants to replace its phone line with an app. Propose a compromise.','Keep the line open twice a week while we find out who cannot use the app.','Gardons une permanence pendant que nous identifions les obstacles.'],
 ['Deux récits du même projet','The public briefing says the repair team cleared the backlog ahead of schedule. In a note to colleagues, the supervisor thanks the team for a remarkable effort and adds that the new definition of a closed case certainly did its share. Until March, a case stayed open until a resident confirmed that the repair worked. Since April, dispatching a technician has been enough. The finance lead points out that the change was agreed in advance and that no one has challenged the figures. A residents’ group, meanwhile, has been keeping a separate list of repeat visits. It has offered to share the list, provided individual addresses are removed. The board wants a single sentence for tomorrow’s newsletter.','What is the supervisor hinting at? Compare the two measures.','The figures may be accurate under the new rule, yet a visit no longer implies a successful repair.','Une visite suffit désormais sans preuve de réparation.','A school now counts enrolment instead of attendance. Draft a diplomatic note.','Enrolment has risen, although the change in measure rules out a direct comparison with attendance.','La hausse des inscriptions ne permet pas de comparaison directe.'],
 ['La portée d’un consensus','The chair described the vote as an endorsement of the plan. Technically, the committee had agreed only to let the consultation proceed. Nobody had voted against the motion. Two members whose districts would bear most of the cost had left to catch the last bus, after asking in vain for the vote to be brought forward. “A model of participation,” one of them wrote the next morning. The secretary, who had published the timetable a month earlier, replied that the meeting had been open to everyone. A local reporter asked whether the two members would have changed the outcome. The chair said that was beside the point. In the draft minutes, the words “without objection” had quietly become “with unanimous support”. The editor has room for a headline and a short qualification. She wants both sides to recognise their position without being given a veto over the wording.','Whose assumption does the irony challenge? Distinguish attendance, assent and the scope of the motion.','The remark questions whether formal access amounts to participation. Silence on consultation cannot establish unanimous support for the plan.','Une invitation ne prouve ni participation effective ni accord sur le fond.','Mediate a dispute over a pilot described as a permanent reform. Offer a neutral headline and a caveat.','Pilot cleared for launch. Any wider rollout remains subject to review.','Feu vert au projet pilote. Toute généralisation reste à examiner.']
 ];
 cases.forEach(([title,text,q,model,tr,transfer,answer,frText],lv)=>{
  const turns=[
   {ask:q,hint:'Justifie ta réponse avec les mots du texte.',model,tr},
   {ask:transfer,hint:'Change de contexte en gardant la même compétence.',model:answer,tr:frText},
   {ask:'Say it another way. What detail must stay the same?',hint:'Reformule puis compare avec le modèle. Plusieurs réponses sont possibles.',model:answer,tr:frText}
  ];
  for(const delay of [0,7,30]){
   const id='goal'+lv+'d'+delay;
   missions.set(id,{id,section:'goals',lv,title:title+(delay?' · J+'+delay:''),brief:'Lecture et transfert · hors note',skill:'Transfert',
    text,delay,turns:delay===30?[turns[1],{...turns[0],ask:'What evidence from the original message supports your answer?'},turns[2]]:
    delay===7?[{...turns[0],ask:'Recall the main point before checking the text. '+q},turns[2],turns[1]]:turns})
  }
 });
 // Ignorer les anciens passages prématurés sans effacer leurs dates.
 const dates=(lv,n)=>S.missions?.['goal'+lv+'d'+n]?.days||[];
 function firstValid(lv,delay){
  const first=dates(lv,0)[0];
  if(!first||first>day())return;
  if(!delay)return first;
  const prior=delay===30?firstValid(lv,7):first;
  if(!prior)return;
  return dates(lv,delay).find(date=>date<=day()&&date>prior&&Date.parse(date)-Date.parse(first)>=delay*86400000)
 }
 function completed(lv,delay){return !!firstValid(lv,delay)}
 function eligible(m,date){
  if(!m.delay)return true;
  const first=firstValid(m.lv,0),prior=m.delay===30?firstValid(m.lv,7):first;
  return !!(first&&prior&&date&&date<=day()&&date>prior&&Date.parse(date)-Date.parse(first)>=m.delay*86400000)
 }
 function available(m){return eligible(m,day())}
 function step(m){
  const progress=S.missions?.[m.id];
  // Avant v50 un tour ancien peut avoir été réalisé avant l'échéance.
  return progress?.step&&eligible(m,progress.started)?progress.step:0
 }
 function stage(lv){
  for(const delay of [0,7,30]){
   const id='goal'+lv+'d'+delay;
   if(!available(missions.get(id)))return {delay,waiting:true,id};
   if(!completed(lv,delay))return {delay,id}
  }
  return {done:true,id:'goal'+lv+'d0'}
 }
 function view(value){
  const lv=/^[0-5]$/.test(value)?Number(value):S.lv,rows=skillRows(30),step=stage(lv);
  const cards=skills.map((id,i)=>{
   const skill=skillList.find(s=>s.id===id),group=rows.filter(r=>r.lv===lv&&r.id===id);
   const score=skill.self?null:skillScore(group);
   const status=skill.self?'Déclaré · '+(skillRatings[group[0]?.value]||'à renseigner'):
    !score.n?'À découvrir':(score.solid?'Acquis observés':'À consolider')+' · '+score.ok+'/'+score.n;
   return rowLink(skillURL(id,30,lv),skill.icon,lv,grid[lv][i],skill.name+' · '+status)
  }).join('');
  return '<div class="narrow">'+pageHead(missionNames.goals,'30 jours · Les indicateurs par compétence ne certifient ni le niveau ni chaque objectif.','progress','Mes progrès')+
   '<div role="group" class="row wraprow" aria-label="Objectifs par niveau">'+levels.map((l,i)=>link('goals/'+i,l,'btn'+(lv===i?' primary':''))).join('')+'</div>'+
   '<div class="panel list">'+cards+'</div>'+bar('Transfert · '+levels[lv])+
   '<section class="panel pad stack"><p>Après le premier essai, reviens à J+7 puis J+30. Compare ta réponse au modèle sans modifier ta note.</p>'+
   (step.waiting?'<p>Prochain bilan à J+'+step.delay+' après le '+skillDate(S.missions['goal'+lv+'d0'].days[0])+(step.delay===30?' et au plus tôt le lendemain du bilan J+7':'')+'.</p>':step.done?'<p>Les deux rappels sont terminés.</p>':missionRow(missions.get(step.id)))+
   (step.delay||step.done?link('mission/goal'+lv+'d0','Revoir le dossier initial'):'')+'</section></div>'
 }
 return {view,stage,available,completed,step}
})();
