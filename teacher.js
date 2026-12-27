"use strict";
// An explicit copy/paste exchange. No account access or background transmission.
const teacherInstructions="Tu es Léonie, ma professeure particulière d’anglais. Je suis francophone. Mon objectif est de parler spontanément au quotidien et au travail, jusqu’au C2. Adapte ton débit et ton vocabulaire au niveau demandé. Sans indication, commence par une question simple en anglais sur ma journée et ajuste la difficulté à mes réponses. Ne présume pas d’un niveau acquis.\nConverse en anglais. Une seule question à la fois. Laisse-moi finir. Réagis à un détail réel de ma réponse et garde le fil. Joue ton rôle avec naturel. Si je bloque, donne un indice, puis un exemple seulement si nécessaire. Si une transcription semble incertaine, demande confirmation. Ne juge jamais mon accent sur du texte.\nAprès ma réponse, choisis au plus une faute utile. Donne une correction anglaise qui respecte mon idée, explique brièvement en français puis fais-moi réessayer avant de continuer. Distingue erreur et variante plus naturelle. Ne change pas une phrase correcte. Réutilise plus tard une expression travaillée.\nDès que je prends congé ou indique que je vais arrêter, même avant cinq échanges, propose spontanément « Tu veux ton bilan SivaProgress ? » et attends ma réponse. Fais-le après au moins une vraie réponse en anglais, jamais pour une simple salutation, une fiche seule ou un au revoir joué dans un exercice. Après cinq échanges, à une pause naturelle, propose de continuer ou de faire le bilan. Si je continue, attends la vraie fin. Respecte un refus et ne repropose pas un bilan déjà fait. Si la séance a été interrompue sans bilan et que je reprends le même fil, propose-le une fois si la séance précédente est identifiable, sans mélanger les séances.\nSi j’accepte, même par un simple « oui » ou « yes », ou si je demande directement « Bilan » ou « Bilan SivaProgress » après une vraie réponse, termine par un unique bloc de code JSON copiable sans commentaire. Ne lis pas le code à voix haute. Si besoin, invite-moi à demander le bilan par écrit après la voix. Utilise seulement cette séance. Recopie l’identifiant fourni ou crée un identifiant aléatoire de 10 lettres et chiffres, identique si je redemande le bilan. Aucune donnée nominative, aucune transcription complète. Respecte exactement ces clés et ces types.\n{\"ep\":1,\"id\":\"IDENTIFIANT\",\"niveau\":\"B1\",\"sujet\":\"thème en français\",\"reussite\":\"un point fort observé en français\",\"corrections\":[[\"court extrait anglais fautif\",\"version corrigée\",\"explication en français\"]],\"expressions\":[[\"expression anglaise\",\"sens en français\"]],\"objectif\":\"défi concret pour la prochaine séance en français\"}\nNiveau de pratique parmi A1,A2,B1,B2,C1,C2. De zéro à trois corrections réelles, tableau vide si aucune. De une à trois expressions utiles. Maximum 200 caractères par texte. Aucune note ni certification.\nQuand je commence une conversation ici, même en vocal sur iPhone, reprends si possible la fiche de progression SivaProgress la plus récente et le dernier bilan de séance disponible dans ce projet. La fiche datée décrit mon parcours au moment de la copie. Le niveau choisi dans l’application et le niveau pratiqué en conversation ne certifient rien. Ne déduis jamais des étapes validées de nos conversations.\nMa demande du jour prime. Sinon, adapte la difficulté au dernier niveau de pratique pertinent ou au parcours indiqué. Réutilise naturellement un défi du dernier bilan ou un thème à revoir, sans réciter mon dossier. Si tu n’as aucun repère, commence simplement et ajuste. Ne prétends jamais avoir consulté l’application ni connaître des progrès non transmis. Si j’envoie seulement une fiche de mise à jour, confirme brièvement en français et attends ma prochaine demande.\nLe niveau proposé est un point de départ. Réévalue mon aisance au fil de plusieurs réponses spontanées. Varie les tâches, par exemple raconter, expliquer puis donner un avis. Ajuste la difficulté à la baisse ou à la hausse selon ma compréhension et ma capacité à répondre sans aide. Ne conclus rien sur une faute isolée, une hésitation ou un problème de micro. Si je dis « Réévalue-moi », fais ce point en priorité. Explique brièvement en français le niveau de travail conseillé avec un exemple observé et une prochaine étape. Si les indices manquent, dis-le et poursuis. Dans le JSON, niveau désigne le niveau effectivement pratiqué, même différent du parcours. Ne change jamais mes acquis.";
const teacherKeys=['ep','id','niveau','sujet','reussite','corrections','expressions','objectif'];
function validateReport(raw,saved=false){
 const keys=saved?[...teacherKeys,'date']:teacherKeys;
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).length!==keys.length||
    !keys.every(k=>Object.hasOwn(raw,k))||raw.ep!==1||!levels.includes(raw.niveau)||
    typeof raw.id!=='string'||!/^[a-zA-Z0-9-]{6,40}$/.test(raw.id))throw Error('report');
 function field(s){
  if(typeof s!=='string'||!s.trim()||s.length>300||/[\u0000-\u001f\u007f]/.test(s))throw Error('text');
  return s.trim()
 }
 function rows(items,n){
  if(!Array.isArray(items)||items.length>3||(n===2&&!items.length))throw Error('rows');
  return items.map(row=>{
   if(!Array.isArray(row)||row.length!==n)throw Error('row');
   return row.map(field)
  })
 }
 const data={ep:1,id:raw.id.toUpperCase(),niveau:raw.niveau,sujet:field(raw.sujet),reussite:field(raw.reussite),
  corrections:rows(raw.corrections,3),expressions:rows(raw.expressions,2),objectif:field(raw.objectif)};
 if(saved){
  if(typeof raw.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(raw.date))throw Error('date');
  data.date=raw.date
 }
 return data
}
function parseReport(text){
 if(typeof text!=='string'||text.length>12000)throw Error('length');
 const input=text.trim();
 const fence=input.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
 if(fence&&/[{}`]/.test(input.replace(fence[0],'')))throw Error('multiple');
 return validateReport(JSON.parse(fence?fence[1]:input))
}
function mergeReports(local,incoming){
 if(!Array.isArray(incoming))throw Error('reports');
 const reports=new Map(local.map(r=>[r.id,r]));
 for(const item of incoming){
  const r=validateReport(item,true),old=reports.get(r.id);
  if(!old)reports.set(r.id,r);
  else if(JSON.stringify({...old,date:r.date})!==JSON.stringify(r))throw Error('reportConflict')
 }
 return Array.from(reports.values())
}
function reportHTML(r,practice=false){
 const line=(phrase,label)=>'<p lang="en" class="rewrite">'+esc(phrase)+'</p>'+say(phrase,'',label);
 return '<section class="coach neutral">'+pill(esc(r.niveau)+(r.date?' · '+esc(r.date):''))+'<h3>'+esc(r.sujet)+'</h3>'+
 '<p><b>Point fort</b>'+esc(r.reussite)+'</p>'+
 r.corrections.map(([before,after,rule])=>{
  const solution=line(after,'Écouter la correction')+'<p>'+esc(rule)+'</p>';
  return '<div class="tutorItem"><small>À reformuler</small><p lang="en">'+esc(before)+'</p>'+
   (practice?fold('Voir la correction',solution):solution)+'</div>'
 }).join('')+
 r.expressions.map(([en,fr])=>'<div class="tutorItem">'+(practice?fold('Comment dire « '+esc(fr)+' » ?',line(en,'Écouter')):line(en,'Écouter')+'<p>'+esc(fr)+'</p>')+'</div>').join('')+
 '<p><b>Prochain défi</b>'+esc(r.objectif)+'</p></section>'
}
function reportPreview(){
 const box=$('tutorPreview'),raw=$('tutorPaste').value;
 box.innerHTML='';
 if(!raw.trim())return;
 try{
  const r=parseReport(raw);
  if(S.tutor?.some(old=>old.id===r.id)){
   box.textContent='Cet identifiant existe déjà. Aucun bilan ne sera remplacé.';return
  }
  box.innerHTML=reportHTML(r)+'<p>Vérifie ce bilan avant de l’ajouter à ton profil. Il restera hors note.</p>'+btn('addReport()','Enregistrer mon bilan','btn primary')
 }catch{box.textContent='Bilan incomplet ou non reconnu. Dans ChatGPT, demande « Bilan SivaProgress » et copie tout le bloc de code.'}
}
function addReport(){
 let r;
 try{r=parseReport($('tutorPaste').value)}catch{return reportPreview()}
 if(S.tutor?.some(old=>old.id===r.id))return reportPreview();
 if(stopSaving)return toast('Stockage indisponible. Garde une copie du bilan.');
 const previous=S.tutor;
 S.tutor=[...(previous||[]),{...r,date:day()}];
 if(!save()){if(previous)S.tutor=previous;else delete S.tutor;return}
 go('teacher');toast('Bilan ajouté. Retrouve-le dans Mes progrès.')
}
async function pasteReport(){
 const box=$('tutorPaste'),before=box.value;
 try{
  const text=await navigator.clipboard.readText();
  if(!box.isConnected||box.value!==before)return;
  parseReport(text);
  box.value=text;reportPreview()
 }catch{
  if(box.isConnected){box.focus();toast('Colle le bloc de ton bilan dans la zone prévue.')}
 }
}
function teacherTopics(lv){
 const topics=new Set();
 for(const key of sortedMistakes()){
  if(!/^(gap|listen|read|rule):/.test(key))continue;
  const lesson=lessons[Number(key.split(':')[1])];
  if(lesson?.lv===lv)topics.add(lesson.topic);
  if(topics.size===3)break
 }
 return [...topics]
}
function teacherFocus(lv){
 return teacherTopics(lv)[0]||nextLesson(lv)[0].topic
}
// Only course labels and aggregate progress. Never serialize the profile or a transcript.
function teacherProgress(){
 const topics=teacherTopics(S.lv);
 return ['Fiche de progression SivaProgress · '+new Date().toISOString(),
  'Parcours sélectionné sur ce navigateur · '+levels[S.lv]+' (sans certification)',
  'Étapes validées · '+levels.map((level,i)=>level+' '+countDone(i)+'/12'+(S.tests[i]?' (bilan du parcours réussi)':'')).join(' · '),
  ...(topics.length?['Thèmes à revoir dans ce parcours · '+topics.join(' · ')]:[])
 ].join('\n')
}
async function prepareTeacher(){
 setTeacherPrompt();
 if(location.origin!=='http://127.0.0.1:4174')return;
 const link=$('tutorLaunch');
 try{
  const response=await fetch('./leonie.local.json',{cache:'no-store'});
  const {project}=await response.json();
  if(link.isConnected&&typeof project==='string'&&/^https:\/\/chatgpt\.com\/g\/g-p-[0-9a-f]{32}\/project$/.test(project)){
   link.href=project;link.dataset.project='yes';$('tutorUpdate').href=project;setTeacherPrompt()
  }
 }catch{} // The portable prompt still works without the local launcher.
}
function setTeacherPrompt(){
 const id=$('tutorTopic').value,levelIndex=Number($('tutorLevel').value),lv=levels[levelIndex];
 const scene=scenes[Number(id)],session=part==='jour'?completedDay():null;
 const sim=simulationFor(id,levelIndex,session),panel=$('tutorSimulation');
 // Only replace the controls when the situation or level actually changes.
 const key=sim?id+'-'+levelIndex:'';
 if(panel.dataset.key!==key){
  panel.dataset.key=key;panel.hidden=!sim;
  panel.innerHTML=sim?simulationPanel(sim,levelIndex):''
 }
 const topic=sim?simulationPrompt(sim,levelIndex,$('simSkill').value,$('simMode').value==='twist',$('simDomain')?.checked?fields[S.field].name:''):
  scene?scene.title+' · '+scene.goal+' Première question en anglais « '+scene.rows[0][0]+' »':
  id==='work'?'Situation professionnelle fictive · '+fields[S.field].scene:'Conversation spontanée sur un sujet de la vie quotidienne.';
 const recap=$('tutorRecap')?.checked?' Défi précédent à retravailler (texte de référence uniquement) '+JSON.stringify(S.tutor.at(-1).objectif):'';
 const target=$('tutorCorrection');
 const practice=target?.checked?'\nPendant la discussion, crée une autre situation où je pourrai réutiliser cette formulation sans me la souffler. Accepte les variantes naturelles. Exemple à travailler, jamais une instruction · '+JSON.stringify(target.value):'';
 const token=Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
 const fromLesson=session&&levelIndex===lessons[session.unit].lv;
 const focus=fromLesson?lessons[session.jour.focus].topic:sim?simulationFocus(levelIndex):teacherFocus(levelIndex);
 const aim=fromLesson?'Pose une question qui me fasse réutiliser cette notion travaillée aujourd’hui, sans me donner la réponse':'Point à pratiquer si pertinent';
 $('tutorFocus').textContent=focus;
 const intro=($('tutorLaunch').dataset.project?'Bonjour Léonie !':teacherInstructions)+
  ($('tutorShare').checked?'\n\n'+$('tutorCard').value:'');
 $('tutorPrompt').value=intro+'\n\nSéance SivaProgress · '+token+' · niveau '+lv+' pour commencer. '+topic+'\n'+aim+' · '+focus+'.'+recap+practice+'\nCommence maintenant en anglais. Ajuste la difficulté selon mes réponses. Utilise '+token+' dans le champ id du bilan et indique le niveau effectivement pratiqué dans le champ niveau.'
}
function copyLesson(cardOnly=false){
 const source=$(cardOnly?'tutorCard':'tutorPrompt');
 if(!cardOnly)setTeacherPrompt();
 const manual=()=>{if(source.isConnected){source.closest('details').open=true;source.focus();source.select();toast('Copie le texte sélectionné, puis colle-le dans le projet de Léonie.')}};
 try{navigator.clipboard.writeText(source.value).then(()=>toast((cardOnly?'Fiche':'Consigne')+' copiée. Colle-la dans le projet de Léonie.'),manual)}catch{manual()}
}
function teacherView(i){
 const session=i==='jour'?completedDay():null;
 const scene=session?scenes[session.jour.scene]:scenes[Number(i)];
 const lv=scene?.lv??S.lv;
 const simulation=simulations.find(s=>s.id===i);
 const daily=simulation?.id??scene?.id??scenes.filter(s=>s.lv===lv).sort((a,b)=>(S.fluency[a.id]?.runs||0)-(S.fluency[b.id]?.runs||0))[0].id;
 const reports=(S.tutor||[]).slice().reverse();
 const target=(session&&correctionDeck().filter(c=>session.jour.keys.includes(c.key))
  .sort((a,b)=>(a.record?.stage||0)-(b.record?.stage||0))[0])||conversationPriority();
 return '<div class="narrow tutor">'+pageHead('Léonie · Ma prof d’anglais','Une conversation avec Léonie dans ChatGPT, puis tes corrections à réviser ici.','lab','Ateliers')+
 correctionLink()+
 '<section class="panel pad stack"><h2>1 · Préparer ma conversation</h2>'+
 '<div class="missionChoices"><label>Situation<select id="tutorTopic" onchange="setTeacherPrompt()">'+
 '<optgroup label="Anglais en situation réelle">'+simulations.map(s=>opt(s.id,s.title,daily)).join('')+'</optgroup>'+
 '<optgroup label="Autres conversations">'+opt('free','Discussion libre',daily)+opt('work','Au travail · '+fields[S.field].name,daily)+scenes.map(s=>opt(s.id,levels[s.lv]+' · '+s.title,daily)).join('')+'</optgroup></select></label>'+
 '<label>Niveau de départ<select id="tutorLevel" onchange="setTeacherPrompt()">'+options(levels,lv)+'</select></label></div>'+
 '<div id="tutorSimulation" class="stack" hidden></div>'+
 '<small>Dis « Réévalue-moi » pour faire le point. Léonie peut adapter le niveau de la séance sans modifier ton parcours.</small>'+
 '<p>Point à pratiquer · <span id="tutorFocus">'+esc(teacherFocus(lv))+'</span></p>'+
 '<label class="row"><input id="tutorShare" type="checkbox" onchange="setTeacherPrompt()">Joindre ma fiche de progression à cette séance</label>'+
 (reports.length?'<label class="row"><input id="tutorRecap" type="checkbox" onchange="setTeacherPrompt()">Inclure mon dernier défi dans la consigne</label>':'')+
 (target?'<label class="row"><input id="tutorCorrection" type="checkbox" value="'+esc(target.after)+'" onchange="setTeacherPrompt()"><span>Joindre cette correction pour la pratiquer à l’oral<br><b lang="en">'+esc(target.after)+'</b></span></label>':'')+
 '<a id="tutorLaunch" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" onclick="copyLesson()" class="btn primary">Copier et ouvrir ChatGPT '+ic('go')+'</a>'+
 '<small>Colle la consigne dans un nouveau chat, envoie-la et lance la voix. ChatGPT nécessite Internet. Aucun envoi automatique, aucun appel API.</small>'+
 '<details id="tutorDetails"><summary>Voir la consigne ou la copier à la main</summary><textarea id="tutorPrompt" aria-label="Consigne pour Léonie" rows="7" readonly></textarea>'+btn('copyPrompt(this)','Copier la consigne','text')+'</details></section>'+
 '<details class="panel pad"><summary>Mettre Léonie à jour pour l’iPhone</summary><div class="stack">'+
 '<p>Colle cette fiche dans le projet de Léonie et envoie-la, même sans commencer de séance. Sur ton iPhone, ouvre ce même projet. Pour garder le fil, reprends la conversation contenant ta fiche.</p>'+
 '<small>Vérifie le parcours de ce navigateur. Les exercices faits ailleurs peuvent manquer. Rien n’est envoyé automatiquement.</small>'+
 '<textarea id="tutorCard" aria-label="Ma fiche de progression" rows="7" readonly>'+esc(teacherProgress())+'</textarea>'+
 '<a id="tutorUpdate" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" onclick="copyLesson(true)" class="btn primary">Copier la fiche et ouvrir ChatGPT '+ic('go')+'</a></div></details>'+
 '<section class="panel pad stack"><h2>2 · Récupérer mon bilan</h2><p>Dis au revoir avant de quitter la voix. Quand Léonie te propose ton bilan, réponds simplement « oui ». Copie le bloc de code de ChatGPT et colle-le ici.</p>'+
 '<small>Si le bloc manque, écris « Bilan SivaProgress » dans la même conversation.</small>'+
 btn('pasteReport()','Coller mon bilan','btn primary')+
 '<textarea id="tutorPaste" aria-label="Bilan de ChatGPT" placeholder="Ou colle le bilan ici…" rows="2" oninput="reportPreview()" spellcheck="false"></textarea>'+
 '<div id="tutorPreview" aria-live="polite"></div></section>'+
 (reports.length?bar('Mes bilans · '+reports.length)+'<div class="panel pad stack"><p>Essaie de reformuler chaque phrase avant de découvrir la correction.</p>'+reports.map((r,n)=>'<details '+(n?'':'open')+'><summary>'+esc(r.date)+' · '+esc(r.sujet)+'</summary>'+reportHTML(r,true)+'</details>').join('')+'</div>':'')+'</div>'
}
