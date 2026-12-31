"use strict";
let run=null,reply='',spoken=false,shown=false,chosen=[],parts=[],question=null;
// Une réponse en attente conserve ses identifiants. Le réessai ne recalcule aucun score.
let pendingPractice=null;
function blockedPractice(){
 const stale=!currentStorage();
 $('app').inert=true;
 const warning=$('warning');
 warning.textContent=stale?'Onglet périmé. Exporte la réponse non enregistrée avant de recharger. Vérifie le profil actif avant de fusionner.':
  'Progression non enregistrée. Exporte une copie avant de quitter ou réessaie après avoir vérifié le stockage.';
 warning.insertAdjacentHTML?.('beforeend',' <button class="btn" type="button" id="exportPending">Exporter la copie en attente</button> '+
  (stale?'':'<button class="btn" type="button" id="retryPending">Réessayer l’enregistrement</button>'));
 $('exportPending')?.focus?.()
}
function savePractice(resume){
 if(save()){resume();return true}
 storageFailure=true;
 pendingPractice={state:S,resume,original:loadedProgress,slot:profileSlot};
 if(loadedProgress)S=readBackup(JSON.parse(loadedProgress));
 blockedPractice();return false
}
function retryPractice(){
 const item=pendingPractice;
 if(!item)return;
 if(item.slot!==profileSlot||loadedProgress!==item.original||!currentStorage())return blockedPractice();
 const previous=S;
 pendingPractice=null;S=item.state;
 if(!save()){
  S=previous;pendingPractice=item;storageFailure=true;return blockedPractice()
 }
 $('app').inert=false;
 $('warning').textContent='';
 if(page!=='run'||location.hash!=='#run'){
  if(typeof history!=='undefined')history.replaceState(null,'','#run');
  page='run'
 }
 item.resume()
}
document.addEventListener('click',e=>{
 if(!pendingPractice)return;
 if(e.target?.id==='retryPending')retryPractice();
 if(e.target?.id==='exportPending')backup()
});
window.addEventListener('beforeunload',e=>{
 if(pendingPractice){e.preventDefault();e.returnValue=''}
});
function resetPractice(){if(run)planner.reset();run=null;resetItem()}
function resetItem(){questionVersion++;if(run){run.aiTurn=null;run.pending=null}stopAudio();clearMic();reply='';spoken=false;shown=false;chosen=[];parts=[];question=null}
function openRun(data){resetItem();run=data;try{sessionStorage.setItem(scopedKey('ep-resume'),data.type==='guided'?'yes':'no')}catch{};go('run')}
function drill(steps,title,parent='lab',type='free',extra={}){
 if(!steps.length)return toast('Aucune activité dans cette sélection.');
 openRun({steps,title,parent,at:0,results:[],type,errors:[],...extra})
}
function guided(id,round){
 let g=S.guided,external=id!==undefined;
 if(!g||g.finished||external&&(g.unit!==id||g.round!==round)){
  const [l,r]=external?[lessons[id],round]:nextLesson();
  const previous=S.guided;
  const paused={...S.paused};
  pauseGuided();
  const slot=l.id+'_'+r;
  g=S.guided=S.paused[slot]||(external?plan(l,r):personalPlan(l,r));
  if(!g.attemptId&&globalThis.crypto?.getRandomValues){
   const bytes=crypto.getRandomValues(new Uint8Array(16));
   g.attemptId=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
  }
  delete S.paused[slot];
  if(!save()){
   S.guided=previous;S.paused=paused;return toast('Séance non enregistrée. Vérifie le stockage.')
  }
 }
 openRun({...g,title:lessons[g.unit].title,parent:external?'path/'+lessons[g.unit].lv:'home',type:'guided',errors:g.errors||[]})
}
function examPlan(lv){
 const ls=track(lv),last=S.lastExam[lv]||[];
 const fresh=(codes,n)=>shuffle(codes).sort((a,b)=>Number(last.includes(a))-Number(last.includes(b))).slice(0,n);
 const selected=shuffle(ls);
 const gaps=selected.slice(0,3).map(l=>fresh([0,1,2].map(i=>'gap:'+l.id+':'+i),1)[0]);
 // Cover every unit, and change the tasks given to a returning learner.
 const texts=selected.slice(3).map(l=>fresh(['read:'+l.id,'listen:'+l.id],1)[0]);
 if(texts.every(k=>k.split(':')[0]===texts[0].split(':')[0]))texts[2]=(texts[0].startsWith('read')?'listen:':'read:')+selected[5].id;
 const vocabulary=fresh(ls.flatMap(l=>l.gaps.map(g=>'word:'+g.wid)),3);
 const order=fresh(ls.flatMap(l=>l.gaps.map(g=>'sort:'+g.wid)),1);
 return shuffle([...gaps,...texts,...vocabulary,...order])
}
function startExam(lv=S.lv){
 if(countDone(lv)!==12)return;
 const steps=examPlan(lv);
 S.lastExam[lv]=steps.slice();save();
 drill(steps,'Bilan '+levels[lv],'path/'+lv,'exam',{lv})
}
function placementBlock(lv){
 const ls=shuffle(track(lv));
 return shuffle([
  ...placement.slice(lv*3,lv*3+3).map((_,i)=>'place:'+(lv*3+i)),
  'gap:'+ls[0].id+':0','gap:'+ls[1].id+':1',
  'read:'+ls[2].id,'word:'+ls[3].gaps[1].wid,'word:'+ls[4].gaps[0].wid
 ])
}
function startPlacement(){
 drill(placementBlock(0),'Test d’orientation','placement','placement',{lv:0})
}
function placementView(){
 return '<div class="narrow">'+pageHead('Test d’orientation','Trouve un point de départ de A1 à C2.','settings','Mon profil')+
 '<div class="panel pad stack">'+tile('target',1)+'<h2>8 à 48 questions</h2><p>Chaque série vérifie la grammaire, la lecture et le vocabulaire. Avec au moins 6 bonnes réponses sur 8, tu accèdes à la suivante. Tu peux choisir « Je ne sais pas ».</p><p>Ce repère ne mesure pas ton aisance orale et ne délivre pas de certification.</p>'+
 btn('startPlacement()','Commencer le test'+ic('go'),'btn primary')+link('settings','Choisir mon niveau moi-même')+
 link('diagnostic','Diagnostic des six compétences '+ic('go'))+'</div></div>'
}
function reviews(){
 const errors=sortedMistakes(),pending=due();
 return `<div class="narrow">${pageHead('Mes révisions','Les fiches difficiles reviennent plus souvent. Les exercices manqués restent ici jusqu’à leur réussite.','lab','Ateliers')}
 ${correctionLink()}
 <div class="panel list">${pending.length?rowButton("drill(due().map(w=>'card:'+w.id),'Fiches à revoir','review')",'repeat',3,'Réviser mes fiches',pending.length+' à revoir'):'<div class="pad">Tes fiches sont à jour.</div>'}
 ${errors.length?rowButton("drill(sortedMistakes(),'Deuxième essai','review')",'target',2,'Reprendre mes erreurs',errors.length+' exercices'):'<div class="pad">Aucune erreur en attente.</div>'}
 ${rowLink('cards','cards',1,'Pratiquer librement','Retrouver mes flashcards') }${rowLink('library/star','star',0,'Mes favoris',S.stars.length+' fiches')}</div>
 ${bar('À venir')}<div class="panel list">${all().filter(w=>S.records[w.id]?.due>Date.now()).sort((a,b)=>S.records[a.id].due-S.records[b.id].due).slice(0,6).map(w=>`<div class="between pad"><b>${esc(w.term)}</b><span>${new Date(S.records[w.id].due).toLocaleDateString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span></div>`).join('')||'<p class="pad">Tes futures révisions apparaîtront ici.</p>'}</div></div>`
}
function verbList(){
 return pageHead('Verbes','Entraîne-toi au prétérit et au participe passé.','lab','Ateliers')+`<div class="between wraprow"><input aria-label="Rechercher un verbe" type="search" oninput="verbSearch(this.value)" placeholder="Chercher un verbe…" style="max-width:330px">${btn('verbGame()','Exercice · 10 verbes'+ic('go'),'btn primary')}</div>
 <div class="panel vtable"><div class="vrow"><small>Base</small><small>Prétérit</small><small>Participe</small><small>Français</small></div>${verbs.map((v,i)=>`<div data-verb="${i}" class="vrow"><button class="text" data-text="${v[0]}" onclick="speak(this)">${ic('audio')}${v[0]}</button><div>${v[1]}</div><div>${v[2]}</div><div>${v[3]}</div></div>`).join('')}</div><p id="emptyverb" hidden>Aucun verbe trouvé.</p>`
}
function verbSearch(q){let n=0;document.querySelectorAll('[data-verb]').forEach(el=>{el.hidden=!norm(verbs[el.dataset.verb].join(' ')).includes(norm(q));if(!el.hidden)n++});$('emptyverb').hidden=n>0}
function verbGame(){
 let ids=Array.from(document.querySelectorAll('[data-verb]:not([hidden])'),el=>el.dataset.verb);
 drill(shuffle(ids).slice(0,10).map((i,j)=>'verb:'+i+':'+(j%2+1)),'Verbes en pratique','verbs')
}
function activeWords(lv){return all().filter(w=>w.lv===undefined||w.lv===lv&&(w.field===undefined||w.field===S.field))}
function group(type,lv,mode){
 let pool=mode==='audio'?words.filter(w=>clipMap.has(w.term)):mode==='theme'?words.filter(w=>w.field===S.field):mode==='all'?all():activeWords(lv);
 if(type==='sort')pool=pool.filter(w=>w.example.split(/\s+/).length<=22);
 drill(shuffle(pool).slice(0,10).map(w=>(type==='quiz'||mode==='audio'?'word':type==='cards'?'card':type)+':'+w.id),mode==='audio'?'Écoute des mots':studio.find(s=>s[0]===type)[1],type,mode==='audio'?'audio':'free')
}
function studioView(i){
 let lv=limit(Number(i),levels.length,S.lv),[kind,title,sub,ico]=studio.find(x=>x[0]===page);
 if(kind==='grammar')return grammarView(lv);
 let header=pageHead(title,sub+'.','lab','Ateliers')+(kind==='oral'||kind==='listen'?link('sounds','Sons et rythme · comparer ma voix','btn'):'');
 let tabs=`<div class="tabs">${levels.map((s,j)=>link(kind+'/'+j,s,lv===j?'on':'')).join('')}</div>`;
 if(['listen','read'].includes(kind)){
  return header+tabs+`<div class="panel list">${track(lv).map(l=>rowButton('single('+l.id+')',ico,l.id%6,l.title,kind==='read'?'Texte et question':'Audio et question')).join('')}</div>`+(kind==='listen'?`<div class="panel pad"><h2>Écoute des mots</h2><p>10 extraits parmi ${words.filter(w=>clipMap.has(w.term)).length} mots et expressions.</p>${btn("group('listen',0,'audio')",'Écouter les mots','btn primary')}</div>`:'')
 }
 return header+tabs+`<div class="panel list">${rowButton("group('"+kind+"',"+lv+",'level')",ico,1,'Sélection '+levels[lv],activeWords(lv).length+' fiches disponibles · 10 au maximum') }${rowButton("group('"+kind+"',"+lv+",'theme')",'bag',3,fields[S.field].name,'Tous niveaux · 10 fiches au maximum')}${rowButton("group('"+kind+"',"+lv+",'all')",'cards',2,'Toute la bibliothèque','10 fiches au hasard')}</div>`
}
function single(id){
 let l=lessons[id];drill([page+':'+id],l.title,page+'/'+l.lv)
}
function practiceView(i){
 if(page==='diagnostic')return diagnosticView();
 if(page==='skill')return skillView(i);
 if(page==='placement')return placementView();
 if(page==='review')return reviews();
 if(page==='leonie')return correctionView();
 if(page==='verbs')return verbList();
 if(page==='run')return run?exercise():`<div class="narrow">${pageHead('Reprendre la pratique')}<div class="panel pad"><p>Ta séance guidée se poursuit depuis l’accueil. Les ateliers libres peuvent être relancés à tout moment.</p>${link('home','Retour à l’accueil','btn primary')}</div></div>`;
 if(['dialog','interview'].includes(page))return talkSelect(i);
 if(studio.some(s=>s[0]===page))return studioView(i);
 return labs()
}
const jobSteps=[
 ["Could you introduce yourself briefly?","Pouvez-vous vous présenter brièvement ?","I'm Alex. I enjoy solving problems and working with others.","Je m’appelle Alex. J’aime résoudre des problèmes et travailler en équipe.","Présente ton profil en deux phrases."],
 ["Why are you interested in this role?","Pourquoi ce poste vous intéresse-t-il ?","It combines my interest in this field with the chance to work in a team.","Ce poste associe mon intérêt pour ce domaine et la possibilité de travailler en équipe.","Relie une compétence à une mission."],
 ["Tell me about a challenge you faced.","Parlez-moi d’une difficulté que vous avez rencontrée.","A deadline changed, so I divided the work into smaller tasks. We finished on time.","Une échéance a changé. J’ai réparti le travail en petites tâches. Nous avons terminé à temps.","Mentionne la situation, ton action et le résultat."],
 ["Do you have any questions for us?","Avez-vous des questions à nous poser ?","What would be my first priority in this role?","Quelle serait ma première priorité à ce poste ?","Pose une question sur le poste."]
];
function talkSelect(i){
 let f=fields[limit(Number(i),fields.length,S.field)],job=page==='interview';
 return `<div class="narrow">${job?'':link('daily','Parler au quotidien · 18 scènes','btn primary')}${pageHead(job?'Entretien d’embauche':'Conversation','Choisis une situation. Tu peux changer de thème pour cet atelier.','lab','Ateliers')}
 <label>Domaine<select onchange="go('${page}/'+this.value)">${themes(f.id)}</select></label>
 <div class="panel pad stack">${tile(job?'bag':'chat',job?3:1)}<h2>${job?'Entretien · '+f.name:f.scene}</h2><p>${job?'Réponds à cinq questions, dont une sur ton domaine. Dicte ta réponse et reçois un conseil à chaque étape.':'Joue une scène en trois échanges. Réponds avec tes mots ou choisis une réplique.'}</p>
 <small>Simulation guidée avec correction par règles. Utilise des informations fictives. Les réponses libres ne comptent pas dans la note.</small>
 ${btn('startTalk('+f.id+','+job+')' ,'Commencer la simulation'+ic('go'),'btn primary')}</div><div class="panel pad">${voiceOption()}</div></div>`
}
function startTalk(fi,job){
 let f=fields[fi],lines=job?[jobSteps[0],jobSteps[1],f.job,jobSteps[2],jobSteps[3]]:f.turns;
 drill(lines.map((_,i)=>'talk:'+i),job?'Entretien · '+f.name:f.scene,(job?'interview':'dialog')+'/'+fi,job?'job':'dialog',{lines,history:[]})
}
const code=()=>run.steps[run.at],qparts=()=>code().split(':'),end=()=>run.at===run.steps.length;
function refresh(){ $('app').innerHTML=exercise();if($('bank'))tokens();window.scrollTo(0,0);$('app').focus({preventScroll:true}) }
function soundHelp(){
 return '<div id="soundhelp" class="notice" hidden>Touche le lecteur ou ouvre le MP3. Tu peux aussi télécharger les pistes dans Mon profil. '+link('listen','Ouvrir l’atelier Écoute')+'</div>'
}
function exercise(){
 if(end())return run.type==='daily'?sceneSummary():summary();
 if(run.type==='guided'&&dayCorrections(S.guided).length)return correctionView(true);
 let [kind,id,n]=qparts(),w=by(id),l=lessons[id],cur=run.at+1;
 const head=`<div class="between"><a class="back" href="#${run.parent}">${ic('back')} ${run.type==='guided'?'Enregistrer et quitter':'Retour'}</a><b>${cur} / ${run.steps.length}</b></div>${meter(run.at,run.steps.length)}<h1 class="subh">${esc(run.title)}${run.type==='placement'?' · '+levels[run.lv]:''}</h1>`;
 let body='';
 if(run.type==='guided'&&S.guided.checked)body=checkedAnswer(S.guided);
 else if(kind==='card'){
  body=`<div class="between">${pill((S.records[id]?'Révision':'Découverte')+' · '+esc(w.cat))}${fav(id)}</div>
  <h2 class="bigword" lang="en">${esc(w.term)}</h2>${say(w.term,id)}
  ${shown?meaning(w)+`<div class="row wraprow">${btn('grade(false)',ic('repeat')+'À revoir')}${btn('grade(true)',ic('check')+'Je connais','btn primary')}</div>`:'<p>Essaie de retrouver le sens avant de retourner la carte.</p>'+btn('shown=true;refresh()','Voir la définition','btn primary')}`
 }else if(kind==='rule'){
  let a=l.gaps[0];body=`${pill('Grammaire')}<h2>${l.topic}</h2><p>${l.rule}</p><div class="example"><b lang="en">${a.example}</b>${fr(a.fr)}${say(a.example)}</div>${nextBtn('Mettre en pratique')}`
 }else if(kind==='exchange')body=exchange();
 else if(kind==='talk')body=talkBody();
 else if(['oral','say'].includes(kind)){
  let model=w?w.example:l.model,tr=w?w.exampleFr:l.tr;
  body=pill('Expression orale')+'<h2>'+esc(w?'Écoute et répète la phrase':l.task)+'</h2>'+(w?`<div class="example" lang="en">${esc(model)}</div>${modelButton(model,'Écouter')}${fr(tr)}`:'')+speechBox(model,tr);
 }else{
  if(!question)question=makeQuestion(kind,id,n);
  body=questionBody(question)
 }
 const phase=run.type==='guided'&&run.jour?'<small class="dayPhase">'+dayStage(S.guided)+'</small>':'';
 return `<div class="narrow exercise">${head}${phase}${planner.timer()}<div class="panel pad stack">${body}<div id="answer" aria-live="polite"></div></div></div>`
}
function nextBtn(text,action='advance(null)'){return btn(action,(text||(run.at+1===run.steps.length?'Terminer':'Continuer'))+ic('go'),'btn primary next')}
function grade(ok){if(pendingPractice)return;let id=qparts()[1];rate(id,ok);stat();advance(null)}
function advance(result){
 if(pendingPractice||end())return;
 const previous=run;
 run={...run,steps:run.steps.slice(),results:[...run.results,result],at:run.at+1};
 if(run.type==='placement'&&end()&&run.lv<levels.length-1&&run.results.slice(-8).filter(Boolean).length>=6){
  run.lv++;run.steps.push(...placementBlock(run.lv))
 }
 if(run.type==='guided'){
  let g=S.guided;delete g.checked;g.at=run.at;g.results=run.results;
  if(end())finishLesson(g,false);
 }
 if(end()&&run.type==='exam'&&run.results.filter(Boolean).length>=8)S.tests[run.lv]=true;
 const next=run;
 if(!savePractice(()=>{run=next;resetItem();refresh()}))run=previous
}
function makeQuestion(kind,id,n){
 let l=lessons[id],w=by(id);
 if(kind==='place'){let [ask,o,why]=placement[id];return {label:'Orientation',ask,opts:o.split('/'),why}}
 if(kind==='gap'){
  return grammarQuestion(l,n)
 }
 if(kind==='read')l=reading[id];
 if(kind==='listen'||kind==='read'){
  const audio=`<div class="row wraprow">${say(l.text,'','Écouter le message')}${say(l.text,'','Au ralenti',.78)}</div>`;
  const help=run?.type==='skill'?'':'<details ontoggle="if(this.open&&question)question.transcript=true"><summary>Afficher le texte</summary><div>'+esc(l.text)+'</div></details>';
  return {label:kind==='listen'?'Écoute':'Lecture',ask:l.prompt,opts:l.opts,model:l.text,tr:l.trans,before:kind==='read'?`<div class="example" lang="en">${esc(l.text)}</div>`:audio+help}
 }
 if(kind==='word'){
  const audio=run?.type==='audio',opts=vocabularyChoices(w,audio);
  const ask=audio?'Quel mot ou groupe de mots entends-tu ?':w.kind?w.definition:lexicalSense(w);
  const why=lexicalSense(w)||'Observe le sens du mot dans la phrase.';
  const variants=audio?[]:clozeAnswers(w);
  const cloze=!audio&&!!w.kind;
  const gloss=cloze?lexicalSense(w):'';
  return {label:audio?'Écoute':'Vocabulaire',ask,opts,variants,cloze,gloss,why,model:w.example,tr:S.hideFrench?null:w.exampleFr,wid:w.id,before:audio?say(w.term,w.id,'Écouter l’extrait'):S.hideFrench?'':fr(w.definitionFr,'Indice en français')}
 }
 if(kind==='verb'){
  let v=verbs[id],past=Number(n)===1;
  let accept=v[n].split(' / ');if(v[0]==='travel')accept.push('traveled');if(v[0]==='show'&&!past)accept.push('showed');
  return {label:'Verbes',ask:'Écris le '+(past?'prétérit':'participe passé')+' de « '+v[0]+' »'+(v[0]==='be'&&past?' (une forme suffit)':'')+'.',accept,why:v.slice(0,3).join(' · ')+' — '+v[3],before:say(v[0],'','Écouter le verbe')}
 }
 return {label:'Écriture',ask:kind==='sort'?'Remets les mots dans l’ordre.':'Écris la phrase que tu entends.',accept:[w.example],model:w.example,tr:w.exampleFr,before:kind==='dict'?`<div class="row wraprow">${say(w.example,'','Écouter la phrase')}${say(w.example,'','Au ralenti',.78)}</div>`+fr(w.exampleFr,'Indice en français'):fr(w.exampleFr,'Indice en français')}
}
function questionBody(q){
 const [kind]=qparts();
 let out=`${pill(q.label)}<h2>${esc(q.ask)}</h2>${q.before||''}${['dict','listen','word'].includes(kind)?soundHelp():''}`;
 if(q.cloze)out+=q.gloss?'<p>Retrouve le terme qui signifie « <span lang="en">'+esc(q.gloss)+'</span> ». Les autres formulations restent hors note.</p>':
  '<small>Entraînement hors note. Complète la phrase puis compare avec l’exemple.</small>';
 if(q.writing)return out+grammarInput(q);
 if(q.opts){
  if(!q.order)q.order=shuffle(q.opts.map((_,i)=>i));
  const skip=run.type==='skill'&&kind==='listen'?btn('advance(null)','Passer si le son est indisponible','text'):'';
  return out+`<div class="choices" id="choices">${q.order.map((v,i)=>btn('pick('+v+',this)',`<span>${'ABCD'[i]}</span>${esc(q.opts[v])}`,'choice')).join('')}${run.type==='placement'?btn('pick(-1,this)','Je ne sais pas','text'):skip}</div>`
 }
 if(kind==='sort'){
  parts=shuffle(q.model.split(/\s+/));if(parts.join(' ')===q.model)parts.push(parts.shift());
  return out+`<div id="choices"><div id="built" class="tokens">Touche un mot pour commencer</div><div class="tokens" id="bank"></div>${btn("checkText(chosen.map(i=>parts[i]).join(' '))",'Vérifier','btn primary')}</div>`
 }
 return out+`<form id="choices" class="stack" onsubmit="event.preventDefault();checkText(this.elements.entry.value)"><input name="entry" required aria-label="Réponse en anglais" placeholder="Ta réponse en anglais" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="600"><button class="btn primary">Vérifier</button>${kind==='dict'?btn('finishAnswer(false)','Afficher la solution','text')+btn('advance(null)','Passer si le son est indisponible','text'):''}</form>`
}
function tokens(){
 $('built').innerHTML=chosen.map((v,i)=>btn('chosen.splice('+i+',1);tokens()',esc(parts[v]),'btn soft')).join('')||'Touche un mot pour commencer';
 $('bank').innerHTML=parts.map((v,i)=>chosen.includes(i)?'':btn('chosen.push('+i+');tokens()',esc(v))).join('')
}
function pick(v,el){
 if(question.answered||pendingPractice)return;
 const valid=i=>i===0;
 const ok=valid(v);
 // Une phrase plausible ne démontre pas la connaissance d'un autre terme.
 if(question.cloze&&(!question.gloss||!ok)){
  question.answered=true;
  $('choices').querySelectorAll('button,input').forEach(b=>b.disabled=true);
  const hint=ok?'Tu as retrouvé la formulation de l’exemple.':question.variants.includes(question.opts[v])?
   'Cette formulation existe aussi, avec un autre sens. Compare avec le terme de la fiche.':
   'La phrase seule ne permet pas de noter cette proposition. Compare avec le modèle.';
  const word=by(question.wid);
  $('answer').innerHTML='<div class="notice"><b>Réponse hors note</b><p>'+hint+'</p><p lang="en">'+esc(question.model)+'</p>'+
    (S.hideFrench?'':fr(word.definitionFr,'Sens en français'))+say(question.model)+vocabularySource(word)+'</div>'+nextBtn();
  $('answer').scrollIntoView({block:'nearest'});
  return
 }
 if(run.type!=='placement'){
  el.classList.add(ok?'good':'bad');
  const buttons=$('choices').querySelectorAll('.choice');
  question.order.forEach((index,pos)=>{if(valid(index))buttons[pos]?.classList.add('good')})
 }
 finishAnswer(ok)
}
function checkText(value){
 if(!norm(value))return toast('Complète ta réponse.');
 if(qparts()[0]==='sort'&&chosen.length!==parts.length)return toast('Utilise tous les mots de la phrase.');
 finishAnswer(question.accept.some(x=>norm(x)===norm(value)))
}
function finishAnswer(ok){
 const q=question;if(pendingPractice||q.answered)return;q.answered=true;
 if(!ok)run.errors.push({code:code(),prompt:q.ask||q.model,correct:q.opts?.[0]||q.accept?.[0],why:q.why||q.tr||''});
 if(run.type==='placement'){advance(+ok);return}
 if(q.label==='Écoute'&&(q.transcript||document.querySelector('#app details[open]')))q.label='Lecture';
 let answer=null;
 if(run.type!=='skill'){
  rememberAnswer(q.label,ok);answer=recordResult(code(),q.label,ok);if(q.wid)rate(q.wid,ok,true,answer)
 }
 recordSkill(code(),Number(ok),q.label,answer,true);
 savePractice(()=>showAnswer(q,ok))
}
function showAnswer(q,ok){
 $('choices').querySelectorAll('button,input').forEach(b=>b.disabled=true);
 $('answer').innerHTML=`<div class="notice ${ok?'good':'bad'}"><b>${ok?'Bonne réponse !':'Réponse attendue · '+esc(q.opts?.[0]||q.accept?.join(' / '))}</b>${q.why?'<p>'+esc(q.why)+'</p>':''}${q.model?'<p lang="en">'+esc(q.model)+'</p>'+fr(q.tr)+say(q.model):''}</div>${nextBtn('',"advance("+Number(ok)+")")}`;
 if(['word','sort','dict'].includes(qparts()[0])){
  const word=by(qparts()[1]);
  const source=(!S.hideFrench?fr(word?.definitionFr,'Sens en français'):'')+vocabularySource(word);
  if(source)$('answer').innerHTML+=source
 }
 $('answer').scrollIntoView({block:'nearest'})
}
function spokenNext(practised){
 if(pendingPractice)return;
 stopDictation(true);
 const playNext=practised&&run.history&&run.at+1<run.steps.length;
 if(practised)recordActivity('talk');
 if(run.history)run.history.push(practised?$('reply').value.trim()||'Réponse orale':'Question passée');
 advance(null);if(playNext)$('app').querySelector('.bubble button.audio')?.click()
}
function talkBody(){
 let [ask,tr,model,mt,wrong,tip]=run.lines[run.at],job=run.type==='job';
 let out=`${pill((job?'Recruteur':'Dialogue')+' · '+(run.at+1)+' / '+run.lines.length)}<div class="bubble"><h2 lang="en">${esc(ask)}</h2>${say(ask)}${fr(tr)}</div><p>${esc(job?wrong:tip)}</p>`;
 if(job||run.aiTurn)return out+speechBox(model,mt);
 let opts=[model,wrong];
 return out+`<div id="choices" class="choices">${shuffle([0,1]).map(i=>btn('dialogAnswer('+i+',this)',esc(opts[i]),'choice')).join('')}</div><details id="own" open><summary>Répondre avec mes mots</summary>${speechBox(model,mt)}</details>`
}
function dialogAnswer(i,b){
 if(pendingPractice)return;
 let [ask,tr,model,mt,wrong,tip]=run.lines[run.at];run.history.push(i?wrong:model);
 $('choices').querySelectorAll('button').forEach(el=>el.disabled=true);$('own').hidden=true;clearMic();b.classList.add(i?'bad':'good');
 recordActivity('score',['Dialogue',Number(!i),null]);savePractice(()=>{
 $('answer').innerHTML=`<div class="notice ${i?'bad':'good'}"><b>${i?'Essaie cette réplique':'Bien répondu !'}</b><p>${esc(model)}</p>${fr(mt)}${say(model)}</div>${nextBtn('',"advance("+Number(!i)+")")}`;
 $('answer').scrollIntoView({block:'nearest'})
 })
}
function summary(){
 let answered=run.results.filter(v=>v!==null),right=answered.filter(Boolean).length,n=answered.length;
 let t='Atelier terminé',message='',actions='',extra='';
 if(run.type==='placement'){
  const lv=run.lv;
  extra='<div class="panel pad">'+levels.slice(0,lv+1).map((name,i)=>'<div class="between"><b>'+name+'</b><span>'+run.results.slice(i*8,i*8+8).filter(Boolean).length+' / 8</span></div>').join('')+'</div>';
  t='Niveau conseillé · '+levels[lv];message=goals[lv]+'. Ce point de départ est modifiable. Il ne certifie pas ton niveau oral.';
  actions=btn('useLevel('+lv+')','Choisir '+levels[lv],'btn primary')+link('settings','Autre niveau')+link('diagnostic','Diagnostic des six compétences')
 }else if(run.type==='skill'){
  t=run.title;
  message=(n<5?'Bilan incomplet. Les questions passées ne comptent pas.':right>=4?'Objectif atteint sur cette série.':'Revois les réponses avant de réessayer.')+' Ce bilan ne valide aucune étape du parcours.';
  if(run.steps[0]?.startsWith('word:'))message='Questions évaluées · '+n+' sur '+run.steps.length+' · Hors note · '+(run.results.length-n)+'. '+message;
  actions=link(run.parent,run.parent==='diagnostic'?'Revoir mon diagnostic':'Voir mon évolution','btn primary')
 }else if(run.type==='exam'){
  let ok=right>=8;t=ok?'Bilan réussi !':'Encore un peu de pratique';
  message=ok?(run.lv<levels.length-1?'Le parcours '+levels[run.lv+1]+' est prêt.':'Tu peux consolider ton C2 en changeant de domaine et en reprenant les activités difficiles.'):'Revois tes erreurs et retente le bilan. L’objectif est de 8 sur 10.';
  actions=ok?btn('useLevel('+Math.min(levels.length-1,run.lv+1)+')',run.lv<levels.length-1?'Passer en '+levels[run.lv+1]:'Consolider le C2','btn primary'):btn('startExam('+run.lv+')','Refaire le bilan','btn primary')
 }else if(run.type==='guided'){
  let ok=right>=Math.ceil(n*.7)&&n>0,lv=lessons[run.unit].lv;
  t=ok?'Étape validée !':'Étape à reprendre';
  message=(ok?'Tes révisions se préparent automatiquement.':'Reprends les exercices pour atteindre 70 %.')+' Les cartes et l’expression libre ne comptent pas dans la note.';
  actions=!ok?btn('guided('+run.unit+','+run.round+')','Reprendre cette étape','btn primary'):countDone(lv)===12&&!S.tests[lv]?btn('startExam('+lv+')','Passer le bilan','btn primary'):link('path/'+lv,'Voir le parcours','btn primary')
 }else if(run.type==='grammar'){
  const next=grammarTopics(run.lv)[0];
  t='Grammaire · '+levels[run.lv];message='Prochaine notion conseillée · '+levels[next.l.lv]+' · '+next.l.topic;
  actions=btn('grammarStart('+next.l.id+','+run.lv+')','Continuer à pratiquer','btn primary')
 }else if(run.history){
  t='Simulation terminée';message='Compare tes réponses aux exemples. Pour progresser, recommence en donnant un détail supplémentaire.';
  extra=run.history.map((a,i)=>`<div class="example"><b>${esc(run.lines[i][0])}</b><p>${esc(a)}</p>${fold('Réponse possible',esc(run.lines[i][2])+'<p>'+esc(run.lines[i][3])+'</p>')}</div>`).join('')
 }else message=run.steps.length+' activité(s) terminée(s).';
 if(run.errors.length)extra+=fold('Revoir mes erreurs ('+run.errors.length+')',run.errors.map(e=>`<div class="example">${esc(e.prompt)}<p><b>${esc(e.correct)}</b></p>${esc(e.why)}</div>`).join(''));
 const back=run.type==='skill'?link('progress','Mes progrès','btn'):link(run.parent,'Retour','btn');
 return `<div class="narrow">${pageHead(t)}${run.type==='guided'?speakingFinish(S.guided):''}<section class="panel pad stack">${tile('check',1)}${n?'<h2>'+right+' / '+n+' réponses correctes</h2>':''}<p>${esc(message)}</p><div class="row wraprow">${actions}${back}${link('home','Accueil')}</div>${extra}</section></div>`
}
