"use strict";
const writingPrompts=`Écris un petit message pour te présenter à un nouveau voisin. Indique un loisir et pose une question.
Présente deux membres de ta famille à un correspondant. Donne un détail sur chacun.
Écris à un ami qui commande pour toi au café. Précise ta boisson, ton fruit et remercie-le.
Décris ta routine du matin à un ami qui vient dormir chez toi. Ajoute une heure.
Envoie des indications pour aller de la gare à ta maison. Mentionne deux repères.
Demande à un correspondant de répéter un mot et de parler moins vite.
Raconte ton dernier dimanche. Décris deux événements et ta réaction.
Invite un ami pour ce week-end. Donne un lieu, une heure et une autre possibilité.
Écris à une boutique pour vérifier le prix et la disponibilité de plusieurs produits.
Aide un ami à choisir entre le train et le bus. Compare le coût et le temps de trajet.
Propose un rendez-vous. Demande une confirmation et suggère un autre créneau.
Rassure quelqu’un qui t’attend. Décris où tu es et explique ton retard.
Raconte une expérience bénévole. Distingue ce qui continue de ce que tu as accompli l’an dernier.
Écris au groupe pour prévoir une solution en cas de panne pendant un appel vidéo.
Envoie à un collègue trois conseils pour sa première réunion. Explique pourquoi chacun est utile.
Raconte un incident de voyage. Décris ce que tu faisais et ce qui t’a interrompu.
Écris à un hôtel pour demander deux renseignements en utilisant des questions indirectes.
Décris une personne qui t’inspire. Donne un exemple précis de ce qu’elle t’a appris.
Défends une initiative de quartier. Reconnais une objection et réponds-y.
Imagine comment tu organiserais une année libre avec un budget différent.
Explique à un nouveau bénévole comment les demandes sont reçues, triées et traitées.
Résume un échange pour une personne absente. Distingue faits, promesses et suggestions.
Fais le point sur une collecte de fonds. Indique ce qui sera prêt lundi.
Analyse une erreur lors d’un voyage et explique comment tu aurais pu l’éviter.
Résume deux hypothèses sur une baisse de fréquentation. Indique les limites des preuves.
Écris un récit dans lequel le point de vue du groupe ne change qu’après un débat.
Rédige une note de synthèse après une consultation. Explique le désaccord et la décision.
Accepte un partenariat sous deux conditions. Demande une confirmation écrite.
Relie une ancienne décision à un problème actuel. Imagine une autre issue.
Défends la qualité des données face à une contrainte de délai. Hiérarchise les priorités.
Rédige une critique de spectacle en utilisant la litote. Puis reformule une phrase sans ironie.
Refuse une invitation importante avec tact. Reconnais la déception et propose un autre moment.
Écris à un proche pour dissiper un malentendu. Distingue le fond, le ton et ton intention.
Raconte un hasard décisif en retardant la révélation de ses conséquences. Utilise une inversion.
Confronte deux versions d’un souvenir familial. Attribue chaque témoignage et nuance ta conclusion.
Rédige une médiation sur le bruit en ville. Reformule les priorités des deux parties et propose un compromis de repli.`.split('\n');
function writingList(i){
 const lv=limit(Number(i),levels.length,S.lv);
 return pageHead('Rédaction','Travaille une première version, puis relis-la et réécris-la.','lab','Ateliers')+levelTabs('write',lv)+
 '<div class="panel list">'+track(lv).map(l=>rowLink('compose/'+l.id,'pen',l.id%6,l.title,writingPrompts[l.id])).join('')+'</div>'+
 bar('Mes textes · '+S.portfolio.length)+'<div class="panel list">'+(S.portfolio.slice().reverse().map((v,i)=>rowButton('openDraft('+(S.portfolio.length-1-i)+')','book',1,lessons[v.lesson].title+' · '+v.date,v.text.slice(0,70))).join('')||'<p class="pad">Les versions que tu enregistres apparaissent ici.</p>')+'</div>'
}
let draft=null;
function openDraft(i){draft=S.portfolio[i];go('compose/'+draft.lesson)}
function composeView(i){
 const l=lessons[limit(Number(i),lessons.length,0)],initial=draft?.lesson===l.id?draft.text:'';
 draft=null;
 return `<div class="narrow">${pageHead(l.title,writingPrompts[l.id],'write/'+l.lv,'Rédaction')}
 <section class="panel pad stack">${pill(levels[l.lv]+' · objectif indicatif de '+[20,40,70,110,160,220][l.lv]+' mots')}
 <label>Mon texte<textarea rows="9" lang="en" id="essay" maxlength="3000" placeholder="Write here…" oninput="countWords()">${esc(initial)}</textarea></label>
 <small id="wordCount">${initial.trim()?initial.trim().split(/\s+/).length:0} mot(s)</small>
 <div class="row wraprow">${btn('reviewDraft()','Relire mon texte','btn primary') }${btn('saveDraft('+l.id+')','Garder cette version')}</div>
 <small>Seules les versions enregistrées sont conservées dans ton navigateur et tes exports. Utilise des exemples fictifs.</small>
 <div id="draftReview" aria-live="polite"></div>
 ${fold('Point de langue · '+l.topic,'<p>'+esc(l.rule)+'</p>'+exampleHTML({target:l.model,tr:l.tr}))}
 <p>Ai-je répondu à chaque partie de la consigne ? Mon ton convient-il à la personne qui me lira ?</p></section></div>`
}
function countWords(){
 const v=$('essay').value.trim();
 $('wordCount').textContent=(v?v.split(/\s+/).length:0)+' mot(s)';$('draftReview').innerHTML=''
}
function reviewDraft(){
 const v=$('essay').value.trim();if(!v)return toast('Écris d’abord ton texte.');
 const c=languageCheck(v);
 $('draftReview').innerHTML='<div class="coach neutral">'+(c.notes.length?notesHTML(c.notes)+'<p>Proposition à vérifier</p><p lang="en">'+esc(c.corrected)+'</p>':'Aucune erreur reconnue. Vérifie aussi le sens et les enchaînements.')+'<small>Relecture partielle, sans note.</small></div>'
}
function saveDraft(id){
 const text=$('essay').value.trim();if(!text)return toast('Écris d’abord ton texte.');
 if(S.portfolio.some(x=>x.lesson===id&&x.text===text))return toast('Cette version est déjà dans tes textes.');
 S.portfolio.push({lesson:id,text,date:day()});
 if(save())toast('Version enregistrée. Tu peux la retravailler.');else S.portfolio.pop()
}
function journalView(){
 const codes=Object.keys(S.journal).sort((a,b)=>Number(!!S.mistakes[b])-Number(!!S.mistakes[a])||S.journal[b].count-S.journal[a].count);
 return `<div class="narrow">${pageHead('Carnet des erreurs','Les exercices notés sont classés par fréquence. Les réponses libres restent hors note.','progress','Mes progrès')}
 ${link('review','Ouvrir mes révisions','btn primary')}
 ${priorityPanel()}
 <div class="panel list">${codes.map(k=>{
  const e=S.journal[k], q=makeQuestion(...k.split(':'));
  const solution=q.opts?.[0]||q.accept?.join(' / ')||q.model;
  return '<section class="pad stack">'+pill(esc(e.label)+' · '+e.count+' erreur(s) · '+esc(e.date))+'<b>'+esc(q.ask)+'</b>'+fold('Solution et explication',esc(solution)+'<p>'+esc(q.why||q.tr||'')+'</p>')+btn("drill(['"+k+"'],'Deuxième essai','notebook')",S.mistakes[k]?'Réessayer':'Déjà réussi · refaire','text')+'</section>'
 }).join('')||'<p class="pad">Tes prochaines erreurs apparaîtront ici. Tes anciennes révisions restent disponibles.</p>'}</div></div>`
}
function suggestedScene(lv){
 return scenes.filter(s=>s.lv===lv).sort((a,b)=>{
  const x=S.fluency[a.id],y=S.fluency[b.id];
  return (x?.rating||0)-(y?.rating||0)||(x?.runs||0)-(y?.runs||0)
 })[0]
}
function dailySuggestion(){
 const best=suggestedScene(S.lv),miss=sortedMistakes().length;
 return `<section class="panel list dailyPlan">${rowLink('scene/'+best.id,'chat',1,'À dire aujourd’hui · '+best.title,levels[S.lv]+' · '+best.goal)}
 ${miss?rowLink('notebook','repeat',3,'Reprendre mes difficultés',miss+' exercice(s) en attente'):''}</section>`
}
function trendView(period){
 const days=Object.keys(S.log).filter(d=>d<=day()).sort().reverse();
 let streak=0;
 if(days[0]===day()||days[0]===day(-1)){
  const start=days[0]===day()?0:1;
  while(days[streak]===day(-start-streak))streak++;
 }
 let chart='';
 for(let n=6;n>=0;n--){
  const d=day(-n),v=S.log[d],count=v?Object.values(v.scores).reduce((sum,p)=>sum+p[1],v.talk):0;
  chart+='<div><b>'+count+'</b><span style="height:'+Math.min(58,4+count*3)+'px"></span><small>'+d.slice(8)+'</small></div>'
 }
 return `<div class="tabs periods">${[7,30,90,0].map(n=>link('progress/'+n,n?n+' j':'Tout',period===n?'on':'')).join('')}</div>
 ${skillDashboard(period)}
 <div class="panel pad stack"><h2>${durationText(period)} de pratique estimée</h2><small>Sur la période choisie, hors pauses de plus de 90 secondes.</small><b>${streak} jour(s) de suite</b>
 <small>Réponses libres et exercices notés sur les sept derniers jours</small><div class="trend">${chart}</div>
 ${link('notebook','Carnet des erreurs '+ic('go'))}
 ${link('teacher','Ma prof Léonie · '+(S.tutor?.length||0)+' bilan(s) '+ic('go'))}
 ${link('daily','Conversations · '+Object.keys(S.fluency).length+' scènes essayées sur '+scenes.length)}
 ${link('write','Mes textes · '+S.portfolio.length)}</div>`
}
