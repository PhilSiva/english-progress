"use strict";
// These keys belong to the conversation picker, never to the saved scene IDs.
const simulations=[
 {id:'meeting',title:'Réunion d’équipe',work:true,
  role:'La responsable du projet',context:'Ton équipe attend des chiffres jeudi. Tu ne les auras que vendredi.',
  goal:'Explique le retard, propose une solution et fais confirmer la nouvelle échéance.',
  opening:['Is the report ready?','Where do we stand on Thursday’s report?'],
  hint:['The figures will be ready on Friday.','Les chiffres seront prêts vendredi.'],
  twist:'La direction demande tout de même un premier résultat jeudi matin.'},
 {id:'interview',title:'Entretien d’embauche',work:true,
  role:'La recruteuse',context:'Tu postules à un poste de coordination. Tu as déjà organisé une activité en équipe.',
  goal:'Présente une qualité, illustre-la par un exemple et pose une question sur le poste.',
  opening:['What are you good at?','What makes you a good fit for this role?'],
  hint:['I’m good at planning.','Je sais bien organiser les choses.'],
  twist:'Le poste implique aussi de former une personne dès la première semaine.'},
 {id:'report',title:'Présentation d’un rapport',work:true,
  role:'La directrice du service',context:'Ton équipe a traité 50 demandes en mai et 60 en juin. L’objectif de juin était de 65.',
  goal:'Compare les deux mois, explique l’écart avec la cible et recommande une action.',
  opening:['How many requests did we handle in June?','What stands out in the June figures?'],
  hint:['We handled ten more requests than in May.','Nous avons traité dix demandes de plus qu’en mai.'],
  twist:'L’équipe avait une personne de plus en juin. Demande si la comparaison reste pertinente.'},
 {id:'travel',title:'Voyage',role:'Une agente à la gare',
  context:'Ton train est annulé. Tu dois arriver à Londres avant 18 h et tu as déjà un billet.',
  goal:'Explique ta contrainte, vérifie le prix et confirme un autre trajet.',
  opening:['Where do you need to go?','Your train has been cancelled. When do you need to arrive?'],
  hint:['I need to be in London by six.','Je dois être à Londres au plus tard à 18 h.'],
  twist:'La seule liaison directe arrive à 19 h. Une correspondance permet d’arriver à temps.'},
 {id:'life',title:'Conversation quotidienne'},
 {id:'negotiate',title:'Négociation',work:true,
  role:'Une fournisseuse',context:'Tu commandes 20 chaises à 55 £ chacune. Ton budget total est de 1 000 £.',
  goal:'Fais une contre-offre, propose une concession et confirme le montant final.',
  opening:['Is £55 per chair OK?','How does our quote of £55 per chair sound?'],
  hint:['Could you do £50 per chair?','Pourriez-vous proposer 50 £ par chaise ?'],
  twist:'Tu peux accepter une remise si le client vient chercher les chaises.'},
 {id:'speech',title:'Prise de parole en public',work:true,
  role:'L’animatrice puis un membre du public',context:'Tu proposes un atelier gratuit le samedi pour aider les nouveaux arrivants.',
  goal:'Présente ton idée, donne un exemple utile puis invite le public à participer.',
  opening:['What is your idea?','You have the floor. How would your workshop help newcomers?'],
  hint:['I’d like to start a free workshop.','J’aimerais lancer un atelier gratuit.'],
  twist:'Une personne ne peut jamais venir le samedi. Demande une solution inclusive.'}
];
const simulationLevels=[
 'Utilise des mots courants et des questions très courtes. Accepte quelques mots et aide-moi à former une phrase.',
 'Demande une précision simple sur un lieu, une heure ou une raison. Laisse-moi relier deux phrases courtes.',
 'Fais-moi expliquer une décision, la justifier et poser une question en retour.',
 'Fais-moi comparer deux options et répondre à une objection avec tact.',
 'Demande une recommandation nuancée puis une reformulation pour un interlocuteur différent.',
 'Introduis une ambiguïté implicite et fais-moi la lever en adaptant finement le registre.'
];
const simulationSkills={
 speak:'Laisse-moi développer une réponse spontanée puis relancer la conversation.',
 listen:'En vocal, donne oralement un détail important que je devrai reformuler. En texte, fais plutôt reformuler ton message sans prétendre mesurer mon écoute.',
 read:'Montre un court message écrit lié à la scène et demande ce que j’en retiens. Si je ne vois pas le texte, passe au dialogue.',
 write:'Invite-moi à rédiger une courte confirmation écrite vers la fin. Si je reste en vocal, propose une reformulation orale.',
 gap:'Crée une occasion naturelle d’utiliser le point de grammaire demandé puis de le réutiliser autrement.',
 word:'Fais-moi décrire un élément précis de la situation puis réutiliser un mot utile dans un autre contexte.'
};
function simulationFor(id,lv,session){
 const item=simulations.find(s=>s.id===id);
 if(!item)return null;
 if(id!=='life')return {...item,question:item.opening[lv<2?0:1]};
 const scene=session&&lessons[session.unit].lv===lv?scenes[session.jour.scene]:suggestedScene(lv);
 const word=by('life'+scene.id);
 return {...item,role:'Mon interlocutrice dans la scène « '+scene.title+' »',context:scene.title,
  goal:scene.goal+'. '+scene.rows[0][1],question:scene.rows[0][0],hint:[word.example,word.exampleFr],
  twist:'Adapte cette réplique à mes réponses · '+scene.rows.at(-1)[0],scene:scene.id}
}
// Suggest a task, without sending a score, self-rating or profile history.
function simulationSkill(lv,rows=skillRows(30)){
 const recent=rows.filter(r=>r.lv===lv);
 const candidates=skillList.filter(s=>!s.self).map(s=>({id:s.id,...skillScore(recent.filter(r=>r.id===s.id))}));
 const weak=candidates.filter(s=>s.n>=5&&!s.solid).sort((a,b)=>a.pct-b.pct)[0];
 if(weak)return weak.id;
 return skillList.find(s=>s.self&&recent.find(r=>r.id===s.id)?.value===1)?.id||'speak'
}
function simulationFocus(lv){
 const priority=recurringTopics().find(t=>t.key.startsWith('gap:')&&t.exercises.length&&t.lv<=lv);
 return priority?.title||teacherFocus(lv)
}
function conversationPriority(){
 const queue=correctionQueue();
 const key=recurringTopics(queue).find(t=>t.cards.length)?.cards[0];
 return queue.find(c=>c.key===key)||correctionForConversation()
}
function simulationPrompt(s,lv,skill,twist,domain){
 return ['Simulation SivaProgress · '+s.title+'. Ton rôle, Léonie · '+s.role+'.',
  'Ma situation fictive · '+s.context+' Mon objectif · '+s.goal,
  ...(s.work&&domain?['Adapte le vocabulaire au domaine « '+domain+' » en gardant ces faits.']:[]),
  'Ouvre directement par « '+s.question+' » puis réagis à mes réponses, une question à la fois. Ne joue pas mes répliques. Utilise des détails fictifs.',
  simulationLevels[lv],simulationSkills[skill],
  twist?'Après ma deuxième réponse, introduis cet imprévu sans l’annoncer à l’avance · '+s.twist+' Laisse-moi trouver une solution.':
   'Guide-moi par étapes sans ajouter de complication. Si je bloque, donne un indice avant tout exemple.',
  'Après environ cinq échanges, conclus la scène. Dis brièvement en français ce que j’ai réussi par rapport à mon objectif et ce qui reste à essayer. Propose alors « Tu veux ton bilan SivaProgress ? » et attends ma réponse.',
  'Si j’accepte, utilise le format ep 1 habituel, indique « '+s.title+' » dans sujet et donne un défi concret dans objectif. Aucune note.'].join('\n')
}
function simulationPanel(s,lv){
 const recommended=simulationSkill(lv);
 return `<section class="mission stack" aria-labelledby="missionTitle">
 <small>Ta mission · ${levels[lv]}</small><h3 id="missionTitle">${esc(s.context)}</h3>
 <p>${esc(s.goal)}</p><small>Rôle de Léonie · ${esc(s.role)}</small>
 <div class="opening"><small>Première réplique de Léonie</small><b lang="en">${esc(s.question)}</b>${say(s.question,'','Écouter')}</div>
 ${fold('Une expression pour m’aider','<b lang="en">'+esc(s.hint[0])+'</b><p>'+esc(s.hint[1])+'</p>'+say(s.hint[0]))}
 ${s.scene===undefined?'':link('scene/'+s.scene,'Répéter la scène hors ligne '+ic('go'),'text')}
 </section>
 <div class="missionChoices">
 <label>Déroulement<select id="simMode" onchange="setTeacherPrompt()">${opt('guide','Avec des indices','guide')+opt('twist','Avec un imprévu','guide')}</select></label>
 <label>Compétence à travailler<select id="simSkill" onchange="setTeacherPrompt()">${skillList.map(k=>opt(k.id,k.name,recommended)).join('')}</select></label>
 </div>
 <small>Suggestion pour ce niveau · ${esc(skillList.find(k=>k.id===recommended).name)}. Tes scores et tes autoévaluations restent sur cet appareil.</small>
 ${s.work&&S.field?'<label class="row"><input id="simDomain" type="checkbox" onchange="setTeacherPrompt()">Adapter à mon domaine · '+esc(fields[S.field].name)+'</label>':''}`
}
