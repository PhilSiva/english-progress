"use strict";
// Only exercise ids, progress and completion dates belong in backups.
const missions=new Map();
function missionSet(section,data){
 for(const block of data.trim().split('\n\n')){
  const [head,...lines]=block.split('\n'),[id,level,title,brief,skill]=head.split('|');
  missions.set(id,{section,id,lv:levels.indexOf(level),title,brief,skill,
   turns:lines.map(line=>{const [ask,hint,model,tr]=line.split('|');return {ask,hint,model,tr}})})
 }
}
const missionNames={business:'Anglais professionnel',immersion:'Immersion du jour',advanced:'Parcours avancé'};
function mergeMissions(profile,raw){
 for(const [id,v] of Object.entries(raw||{})){
  const m=missions.get(id);
  if(!m||!Number.isSafeInteger(v?.at)||v.at<0||!Number.isInteger(v.step)||v.step<0||v.step>=m.turns.length||!Array.isArray(v.days))continue;
  const dates=v.days.filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d);
  profile.missions??={};
  const old=profile.missions[id];
  // Un cycle se termine au dernier tour. Les versions antérieures comptent
  // au moins un cycle par journée achevée, sans inventer d'ordre entre appareils.
  const next={at:v.at,step:v.step,days:[...new Set(dates)].sort()};
  if(Number.isSafeInteger(v.cycle)&&v.cycle>=0)next.cycle=v.cycle;
  if(Number.isSafeInteger(v.clock)&&v.clock>0)next.clock=v.clock;
  if(m.delay&&v.step&&calendarDate(v.started))next.started=v.started;
  if(!old){profile.missions[id]=next;continue}
  const cycles=m=>m.cycle??m.days.length;
  const delta=cycles(next)-cycles(old)||Number(!!next.started)-Number(!!old.started)||next.step-old.step||compareStamp(next,old)||
   (next.started||'').localeCompare(old.started||'');
  const days=[...new Set([...old.days,...next.days])].sort();
  const cycle=Math.max(cycles(old),cycles(next));
  const winner={...(delta>0?next:old),days};
  if(old.cycle!==undefined||next.cycle!==undefined||days.length!==cycle)winner.cycle=cycle;
  profile.missions[id]=winner
 }
}
function missionList(section,lv){
 return [...missions.values()].filter(m=>m.section===section&&(lv===undefined||lv===m.lv))
}
function missionStatus(m){
 const v=S.missions?.[m.id],step=objectives.step(m);
 if(m.delay&&!objectives.completed(m.lv,m.delay)&&!step)return 'Bilan à faire · J+'+m.delay;
 return step?'Reprendre · '+(step+1)+' / '+m.turns.length:v?.days.length?'Terminé · '+skillDate(v.days.at(-1)):m.turns.length+' tours'
}
function missionRow(m){
 return rowLink('mission/'+m.id,m.section==='business'?'bag':'chat',m.lv,esc(m.title),levels[m.lv]+' · '+missionStatus(m))
}
function missionCatalogue(section){ 
 const more=section==='business'?link('raf','9 situations de finance et gestion en ONG','btn primary'):section==='raf'?link('business','Anglais professionnel'):'';
 return pageHead(missionNames[section],'Entraîne-toi avec des situations fictives. Les réponses restent hors note.','lab','Ateliers')+more+
  '<div class="panel list">'+missionList(section).map(missionRow).join('')+'</div>'
}
let mailParts=[];
function missionView(id){
 const m=missions.get(id);
 if(!m)return labs();
 if(!objectives.available(m))return pageHead('Rappel à J+'+m.delay,'Termine les étapes précédentes puis attends l’échéance du bilan.','goals/'+m.lv,'Mes objectifs');
 const i=objectives.step(m),t=m.turns[i];
 const back=m.section==='goals'?'goals/'+m.lv:m.section==='advanced'?'advanced/'+m.lv:m.section;
 return '<div class="narrow">'+pageHead(m.title,m.brief,back,missionNames[m.section])+
  '<section class="panel pad stack missionBox"><div class="between">'+pill(levels[m.lv]+' · '+esc(m.skill))+'<b>'+(i+1)+' / '+m.turns.length+'</b></div>'+meter(i+1,m.turns.length)+
  (m.text?fold('Lire le dossier · '+levels[m.lv],'<p lang="en">'+esc(m.text)+'</p>'+say(m.text,'','Écouter le dossier')):'')+
  '<div class="bubble"><h2 lang="en">'+esc(t.ask)+'</h2><div class="row wraprow">'+say(t.ask,'','Écouter')+say(t.ask,'','Au ralenti',.78)+'</div></div>'+
  '<p>'+esc(t.hint)+'</p><label>Ta réponse en anglais<textarea id="missionText" rows="'+(id==='email'?6:3)+'" maxlength="2400" placeholder="Your turn…" lang="en" spellcheck="false" oninput="document.getElementById(\'missionReview\').innerHTML=\'\'"></textarea></label>'+
  '<div class="row wraprow">'+btn('missionReview()','Relire ma réponse')+btn('toggleMic()',ic('mic')+'M’enregistrer').replace('<button','<button id="mic"')+'</div>'+
  '<div id="recording"></div><div id="missionReview" role="status"></div>'+
  (id==='email'&&i===2?'<button class="text" onclick="previewMail()">Assembler mon courriel</button><div id="mailPreview"></div>':'')+
  fold('Voir une réponse possible','<p lang="en">'+esc(t.model)+'</p><p>'+esc(t.tr)+'</p>'+modelButton(t.model,'Écouter le modèle'))+
  '<small>Réponds à voix haute ou par écrit. Texte et audio restent temporaires. Le micro enregistre jusqu’à 60 secondes, sans transcription. Seule ta progression est conservée.</small>'+
  btn("missionNext('"+id+"',"+i+",this)",i+1===m.turns.length?'Terminer la situation':'J’ai répondu · suite'+ic('go'),'btn primary')+'</section></div>'
}
function previewMail(){
 const body=[...mailParts,$('missionText').value.trim()].filter(Boolean).join('\n\n');
 $('mailPreview').innerHTML='<label>Version à relire et à copier avant de terminer<textarea rows="8" lang="en">'+esc(body)+'</textarea></label><small>Seules les parties écrites depuis l’ouverture de la page sont disponibles.</small>'
}
function missionReview(){
 const text=$('missionText').value.trim();
 if(!text)return $('missionText').focus();
 const result=languageCheck(text);
 $('missionReview').innerHTML='<div class="notice">'+(result.notes.length?notesHTML(result.notes)+'<p lang="en">'+esc(result.corrected)+'</p>':'Aucune erreur repérée par les règles locales. Vérifie le sens avec le modèle.')+'<small>Relecture partielle · hors note</small></div>'
}
function missionNext(id,i,button){
 const m=missions.get(id),old=S.missions,prev=old?.[id],date=day();
 if(!m||page!=='mission'||part!==id||i!==objectives.step(m)||button.disabled)return;
 if(!objectives.available(m))return toast('Ce bilan n’est pas encore disponible.');
 if(stopSaving)return toast('Sauvegarde suspendue. Ta réponse reste à l’écran.');
 button.disabled=true;
 const step=(i+1)%m.turns.length,days=new Set(prev?.days||[]),hadDay=!!S.log[date];
 if(!step)days.add(date);
 const cycle=(prev?.cycle??prev?.days.length??0)+Number(!step);
 const next={...nextStamp(prev),step,cycle,days:[...days].sort()};
 if(m.delay&&step)next.started=i?prev.started:date;
 S.missions={...old,[id]:next};
 stat();
 if(!save()){
  if(old)S.missions=old;else delete S.missions;
  if(!hadDay)delete S.log[date];
  button.disabled=false;return toast('Progression non enregistrée. Réessaie.')
 }
 if(id==='email'){
  if(step)mailParts[i]=$('missionText').value.trim();
  else mailParts=[];
 }
 if(step)route();
 else {go(m.section==='goals'?'goals/'+m.lv:m.section==='advanced'?'advanced/'+m.lv:m.section);toast('Situation terminée · '+m.title)}
}
missionSet('business',`
meeting|B1|Animer une réunion|Tu as 15 minutes pour décider de la date de lancement avec deux collègues.|Animation
What do we need to decide today?|Ouvre la séance et fixe l’objectif.|Thanks for joining. We have fifteen minutes to agree on a launch date.|Merci d’être là. Nous avons quinze minutes pour choisir la date de lancement.
Can we talk about the new logo first?|Recentre l’échange avec tact et propose un autre moment.|Could we come back to the logo tomorrow? Let’s settle the date first.|Pourrions-nous reparler du logo demain ? Fixons d’abord la date.
So, what happens next?|Confirme le 12 mai et confie une action à Sam.|We’ve agreed on 12 May. Sam, could you notify the team today?|Nous avons retenu le 12 mai. Sam, peux-tu en informer l’équipe aujourd’hui ?

report|B2|Présenter un rapport financier|Chiffre d’affaires trimestriel de 120 000 € contre 100 000 € au trimestre précédent. Charges de 108 000 € dont 8 000 € exceptionnels.|Résultats
How did revenue change this quarter?|Compare les deux montants et annonce la variation en pourcentage.|Revenue rose by twenty per cent, from €100,000 to €120,000.|Le chiffre d’affaires a augmenté de 20 %, passant de 100 000 à 120 000 €.
What does that leave after expenses?|Calcule l’écart et distingue-le d’un solde de trésorerie.|After €108,000 in expenses, that leaves €12,000. That figure is not our cash balance.|Après 108 000 € de charges, il reste 12 000 €. Ce chiffre ne correspond pas à notre solde de trésorerie.
Can we expect the same costs next quarter?|Isole le coût ponctuel et reste prudent sur la prévision.|The total includes an €8,000 one-off cost. We still need to check next quarter’s prices.|Le total inclut une charge ponctuelle de 8 000 €. Nous devons encore vérifier les prix du trimestre prochain.

budget|B1|Expliquer un budget|Projet de 50 000 € dont 30 000 € de personnel, 15 000 € de matériel et une réserve de 5 000 €.|Budget
Where will the money go?|Présente les trois postes.|We’ve set aside €30,000 for staff, €15,000 for equipment and €5,000 for contingencies.|Nous avons prévu 30 000 € pour le personnel, 15 000 € pour le matériel et 5 000 € pour les imprévus.
The equipment quote is €2,000 higher. What would you do?|Explique l’effet sur la réserve si l’écart est accepté.|If we cover the difference from the reserve, we’ll have €3,000 left.|Si nous couvrons l’écart avec la réserve, il restera 3 000 €.
Who needs to approve the change?|Demande un accord écrit avant la commande.|Could the project lead approve the change in writing before we place the order?|La responsable du projet pourrait-elle approuver le changement par écrit avant la commande ?

email|B1|Rédiger un courriel de suivi|Une livraison est retardée. Rédige ton message à Alex en trois parties. Utilise des données fictives.|Courriel
What subject line will get Alex’s attention?|Annonce une nouvelle date de livraison dans l’objet.|Revised delivery date for the June order|Nouvelle date de livraison pour la commande de juin
How will you explain the delay?|Salue Alex, excuse-toi et précise la cause.|Dear Alex, I’m sorry for the delay. A part arrived later than expected.|Bonjour Alex, je suis désolé pour le retard. Une pièce est arrivée plus tard que prévu.
What do you need Alex to confirm?|Propose jeudi et termine poliment.|Could you confirm whether Thursday works for you? Best regards, Sam|Peux-tu me confirmer si jeudi te convient ? Bien cordialement, Sam

pitch|B2|Défendre un projet devant des partenaires|Propose un atelier pilote pour 40 personnes avec une enveloppe de 4 000 €.|Partenariat
Why should we fund a pilot?|Formule le besoin et l’intérêt d’un essai limité.|A pilot would let us test the training with forty learners before expanding it.|Un pilote nous permettrait de tester la formation avec quarante personnes avant de l’étendre.
How much would that cost per learner?|Donne un coût unitaire et précise ton hypothèse.|At full attendance, the cost would be €100 per learner.|Si tout le monde participe, le coût serait de 100 € par personne.
How will you measure impact?|Propose une mesure avant et après et un délai de suivi.|We’ll compare practical tasks before and after training, then follow up in six weeks.|Nous comparerons des tâches pratiques avant et après la formation, puis nous ferons un suivi dans six semaines.

deal|B2|Négocier un contrat|Tu peux réduire le prix de 5 % en échange d’un engagement de deux ans.|Négociation
Could you cut the price by ten per cent?|Demande quelle contrainte motive la demande.|Could you tell me which budget constraint is driving that request?|Pourriez-vous préciser quelle contrainte budgétaire motive cette demande ?
Our annual budget is fixed. Can you meet us halfway?|Pose ta condition pour les 5 %.|We could offer five per cent off provided you commit to two years.|Nous pourrions proposer une remise de 5 % si vous vous engagez pour deux ans.
Could we have that in writing today?|Récapitule les deux termes et fixe une heure.|I’ll send the revised two-year offer with the five per cent discount by four.|J’enverrai l’offre révisée sur deux ans avec la remise de 5 % avant seize heures.

objection|C1|Répondre aux objections|Un partenaire craint que la nouvelle procédure ralentisse son équipe.|Diplomatie
This will take too much time.|Reconnais la préoccupation et pose une question ouverte.|I see why that worries you. Which step looks most time-consuming?|Je comprends votre inquiétude. Quelle étape vous semble la plus longue ?
We already enter this data elsewhere.|Reformule sans promettre un résultat que tu ignores.|If I understand you correctly, duplicate entry is the main concern. We need to check what can be reused.|Si je comprends bien, la double saisie est le problème principal. Nous devons vérifier ce qui peut être réutilisé.
Why should we take the risk?|Propose un essai réversible avec un critère d’arrêt.|Let’s test it with one team and revert if processing time increases.|Testons la procédure avec une équipe et revenons en arrière si le traitement prend plus de temps.

interview|B2|Passer un entretien international|Tu postules à un poste de coordination. Prépare un exemple fictif de coopération à distance.|Entretien
Tell us about a challenge you faced across time zones.|Expose la situation et ta responsabilité.|I coordinated three offices. We kept missing handovers because our working hours barely overlapped.|Je coordonnais trois bureaux. Les passages de relais échouaient car nos horaires se chevauchaient à peine.
What did you personally change?|Décris une action concrète à la première personne.|I introduced a shared handover log and agreed on one daily deadline with each office.|J’ai mis en place un registre partagé et convenu d’une échéance quotidienne avec chaque bureau.
What was the outcome, and what would you do differently?|Donne un résultat mesurable et une leçon.|Late handovers fell from six to two a week. Next time, I’d involve local teams earlier.|Les retards sont passés de six à deux par semaine. La prochaine fois, j’impliquerais les équipes locales plus tôt.
`);
