"use strict";
// Recognition is separate from the private playback recorder. Never start either on page load.
let listening=null,questionVersion=0;
function dictStatus(s){if($('dictStatus'))$('dictStatus').textContent=s}
function stopDictation(cancel=false){
 const session=listening;if(!session)return;
 if(cancel){session.finish('');try{session.api.abort()}catch{};return}
 if(session.stopping)return;
 session.stopping=true;dictStatus('Fin de la dictée…');
 try{session.api.stop()}catch{session.finish()}
 if(session===listening)session.closing=setTimeout(()=>{if(listening===session)stopDictation(true)},1800)
}
const keyboardHelp='Touche la zone de réponse, choisis le clavier anglais, puis le micro du clavier. Tu peux aussi écrire.';
function typeInstead(){
 stopDictation(true);stopAudio();$('reply').focus();dictStatus(keyboardHelp)
}
function dictate(){
 if(listening){stopDictation();return}
 if(rec?.state==='recording'){toast('Arrête ton enregistrement avant de dicter.');return}
 stopAudio();document.querySelectorAll('#recording audio').forEach(a=>a.pause());
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!API){typeInstead();return}
 let api;
 try{api=new API()}catch{typeInstead();return}
 const box=$('reply'),button=$('dictate'),base=box.value.trim(),state=listening={api};
 const active=()=>listening===state&&box.isConnected;
 let captured='',finished=false;
 function finish(why){
  if(finished||listening!==state)return;
  finished=true;listening=null;clearTimeout(state.silent);clearTimeout(state.max);clearTimeout(state.closing);
  button.innerHTML=ic('mic')+(box.value.trim()?'Continuer la dictée':'Dicter en anglais');button.classList.remove('danger');button.setAttribute('aria-pressed','false');
  box.readOnly=false;
  if(why!==undefined)dictStatus(why);
  else dictStatus(captured?'Relis le texte puis touche « Corriger ma réponse ».':'Je n’ai reçu aucun mot. '+keyboardHelp)
 }
 state.finish=finish;api.lang='en-US';api.interimResults=true;api.continuous=false;api.maxAlternatives=1;
 api.onresult=e=>{
  if(!active())return;
  let words=Array.from(e.results,r=>r[0].transcript.trim()).join(' ').trim();
  if(!words)return;
  clearTimeout(state.silent);captured=words;box.value=(base+' '+words).trim().slice(0,1000);box.scrollTop=box.scrollHeight;
  invalidate();dictStatus('Dictée en cours. Touche « Terminer » quand tu as fini.')
 };
 api.onstart=()=>{if(active())dictStatus('Je t’écoute. Parle en anglais.')};
 api.onerror=e=>{if(active())finish(({'not-allowed':'Micro ou reconnaissance vocale non autorisés.','service-not-allowed':'Service vocal indisponible.','audio-capture':'Micro indisponible.',network:'Connexion vocale interrompue.','no-speech':'Aucune parole détectée.'}[e.error]||'La dictée s’est interrompue.')+' '+keyboardHelp)};
 api.onend=()=>{if(active())finish()};
 button.textContent='Terminer';button.classList.add('danger');button.setAttribute('aria-pressed','true');box.readOnly=true;
 dictStatus('Autorise le micro et la reconnaissance vocale si ton navigateur le demande.');
 state.silent=setTimeout(()=>{if(active()&&!captured){stopDictation(true);dictStatus('La dictée ne répond pas. '+keyboardHelp)}},11500);
 state.max=setTimeout(()=>{if(active())stopDictation()},60000);
 try{audioMode('auto');api.start()}catch{finish('La dictée est indisponible. '+keyboardHelp)}
}
function invalidate(){
 questionVersion++;
 if($('model')){$('model').hidden=true;$('model').innerHTML=''}
}
function feedbackInput(){
 const [kind,id]=qparts();
 if(kind==='talk'){
  const line=run.lines[run.at];
  return {kind,ask:line[0],target:line[2],tr:line[3],tip:run.type==='job'?line[4]:line[5],field:Number(run.parent.split('/')[1])}
 }
 const w=kind==='oral'?by(id):null,l=lessons[id];
 return {kind,ask:w?'Repeat the sentence':l.task,target:w?w.example:l.model,tr:w?w.exampleFr:l.tr,tip:w?'Reprends les mots de la phrase.':l.task,field:S.field}
}
function editable(text){
 return text.replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
}
function languageCheck(raw){
 let corrected=editable(raw),notes=[];
 function fix(re,replacement,rule){
  let before=corrected,hit=before.match(re);
  corrected=before.replace(re,replacement);
  if(hit&&before!==corrected)notes.push(rule)
 }
 fix(/\bi\b/g,'I','Le pronom « I » prend toujours une majuscule.');
 fix(/\bI am agree\b/gi,'I agree','« Agree » est déjà un verbe. Dis « I agree ».');
 
 fix(/\bI have (\d+) years? old\b/gi,"I am $1 years old",'En anglais, on donne son âge avec « be ».');
 fix(/\bI (?:is|are)\b/gi,'I am','Avec « I », le verbe « be » au présent devient « am ».');
 fix(/\b(I|we|you|they) has\b/gi,'$1 have','Après I, we, you et they, utilise « have ».');
 fix(/\b(He|She|It) have\b/gi,'$1 has','Après he, she et it, utilise « has ».');
 fix(/\b(He|She|It) don\x27t\b/gi,"$1 doesn't",'Après he, she et it, utilise « doesn’t ».');
 fix(/\b(he|she|it) (work|manage|check|help|live|take)\b/gi,'$1 $2s','Au présent simple, ajoute un s avec he, she ou it.');
 fix(/\b(we|they|you) is\b/gi,'$1 are','Avec we, they et you, utilise « are ».');
 fix(/\b(he|she|it) are\b/gi,'$1 is','Avec he, she et it, utilise « is ».');
 fix(/\bI(?: am|'m) (work|manage|handle|speak|live|check|want|need|know|have|like|enjoy)\b/gi,'I $1','Pour une habitude, utilise le présent simple, par exemple « I work ».');
 fix(/\bI (works|checks|manages|handles|likes|enjoys|lives)\b/gi,x=>x.slice(0,-1),'Avec « I », le verbe au présent simple ne prend pas de s.');
 fix(/\bI (?:work|am working) (.{1,55}?) since (\d{4})\b/gi,"I have been working $1 since $2",'Pour une activité commencée dans le passé et toujours en cours, essaie « I have been working … since … ».');
 fix(/\bsince ((?:one|two|three|four|five|six|seven|eight|nine|ten|\d+) (?:years?|months?|days?|weeks?))\b/gi,'for $1','Pour une durée utilise « for ». Réserve « since » au point de départ.');
 fix(/\bI(?: am|'m) (accountant|auditor|engineer|assistant|administrator|intern|analyst)\b/gi,'I am an $1','Un métier au singulier demande souvent un article. Devant ce son voyelle, utilise « an ».');
 fix(/\bI(?: am|'m) (cashier|lawyer|teacher|driver|student|manager|nurse|doctor|developer|logistician)\b/gi,'I am a $1','Pour nommer ce métier au singulier, ajoute « a ».');
 fix(/\b(?:a|an) (accountant|auditor|engineer|assistant|administrator|intern|analyst)\b/gi,'an $1','Utilise « an » devant un son voyelle.');
 fix(/\bI (?:have|had) (?:went|did|saw|took)\b/gi,x=>x.replace(/\w+$/,v=>({went:'gone',did:'done',saw:'seen',took:'taken'})[v.toLowerCase()]),'Après have ou had, emploie le participe passé.');
 fix(/\bI (?:did not|didn't) (went|did|saw|took|worked|checked)\b/gi,(_,v)=>"I didn't "+({went:'go',did:'do',saw:'see',took:'take',worked:'work',checked:'check'})[v.toLowerCase()],'Après « didn’t », reprends la base verbale.');
 fix(/\b(can|could|should|must|would|will) to (do|check|go|help|work|send|call|be|manage|speak)\b/gi,'$1 $2','Après un verbe modal, utilise le verbe sans « to ».');
 fix(/\binterested (?:by|on|for)\b/gi,'interested in','La tournure habituelle est « interested in ».');
 fix(/\bresponsible (?:of|to manage)\b/gi,x=>/manage/i.test(x)?'responsible for managing':'responsible for','Utilise « responsible for » suivi d’un nom ou d’un verbe en -ing.');
 fix(/\bI (want|would like|need) (work|learn|join|become|apply|improve|help)\b/gi,'I $1 to $2','Avant ce verbe, ajoute « to ».');
 fix(/\bdiscuss about\b/gi,'discuss','« Discuss » prend un complément direct, sans « about ».');
 fix(/\b(informations|advices|equipments)\b/gi,x=>x.slice(0,-1),'Information, advice et equipment sont indénombrables en anglais courant.');
 fix(/\b(\d+|two|three|four|five|six|seven|eight|nine|ten) year of experience\b/gi,(full,n)=>+n===1?full:n+' years of experience','Utilise « years » au pluriel après plusieurs années.');
 corrected=corrected.charAt(0).toUpperCase()+corrected.slice(1);
 return {corrected,notes:[...new Set(notes)]}
}
const fieldClues=[
 [/enjoy|like|love|learn/,/because|so that|helps|reason/,'Précise ce qui te plaît et pourquoi.'],
 [/count|check|review|reconcil|verif|compar|trace|audit|investigat/,/report|supervisor|manager|inform|record|escalat|notif|discrep|difference/,'Explique comment tu vérifies l’écart et à qui tu le signales.'],
 [/deadlin|urgent|priorit|rank|schedule/,/communicat|inform|tell|explain|update|discuss|agree/,'Dis comment tu classes les demandes et informes tes collègues.'],
 [/check|confirm|contact|call|track|find out/,/notify|inform|update|let .* know|reschedule|plan|tell/,'Indique comment tu confirmes la date et préviens l’équipe.'],
 [/plain|simple|simplif|example|everyday|explain/,/underst|check|question|confirm|feedback/,'Donne un exemple et vérifie la compréhension du client.'],
 [/ask|listen|welcome|speak|greet/,/guide|direct|show|take|accompany|help|desk/,'Précise comment tu écoutes et orientes la personne.'],
 [/adapt|different|model|level|assess|task/,/support|challenge|extra|group|help|adjust/,'Donne un exemple de soutien adapté au niveau.'],
 [/simple|plain|jargon|avoid|explain/,/show|demonstrat|step|example|check|try/,'Ajoute une démonstration ou une vérification.'],
 [/listen|sorry|apologi|understand|acknowledg/,/solution|solve|offer|suggest|replace|refund/,'Montre comment tu écoutes et proposes une solution.'],
 [/room|availability|available|check/,/offer|store|luggage|bag|wait|help/,'Évoque la disponibilité et une option pour patienter.'],
 [/consult|ask|invite|meet|discuss|listen/,/plan|priorit|decid|decision|together|goal/,'Montre comment les partenaires participent à la décision.'],
 [/compare|change|drawing|show|design/,/impact|time|schedule|cost|effect|delay|deadline/,'Explique le changement et son effet concret.'],
 [/record|track|compar|measur|note/,/harvest|figure|field|time|yield|season|date/,'Indique les chiffres que tu compares et sur quelle période.']
];
function localFeedback(text,task){
 let {notes,corrected}=languageCheck(text),raw=norm(text),v=norm(corrected),ws=v.split(' '),heading='À préciser',msg=task.tip,good=false;
 const match=norm(task.target)===raw;
 const fn=(ok,yes,no)=>{good=!!ok;msg=good?yes:no;heading=good?'Réponse dans le sujet':'Réponse à compléter'};
 if(task.kind==='oral'){
  const expand=s=>norm(s).replace(/\bim\b/g,'i am').replace(/\bdont\b/g,'do not').replace(/\bcant\b/g,'cannot').replace(/\bive\b/g,'i have').split(' ');
  const pool=expand(text),missing=[];
  for(const item of expand(task.target)){
   let i=pool.indexOf(item);if(i<0)missing.push(item);else pool.splice(i,1)
  }
  good=expand(task.target).join(' ')===expand(text).join(' ');heading=good?'Phrase retrouvée':'Nouvel essai';
  msg=good?'Les mots reconnus suivent le modèle.':(missing.length?'Mots à reprendre — '+missing.slice(0,10).join(', ')+'. ':'')+(pool.length?'Mots en plus — '+pool.slice(0,8).join(', ')+'.':'')||'Vérifie l’ordre des mots.';
  msg+=' La reconnaissance de mots ne mesure pas ton accent.';corrected=task.target;
 }else if(match){good=true;heading='Réponse dans le sujet';msg='Tu as repris l’exemple. Essaie de le reformuler en gardant le sens.'}
 else if(/\b(je suis|je travaille|je mappelle|je pense|bonjour|parce que|mon nom|je vais|je peux)\b/.test(v)){msg='Ta phrase semble en français. Passe au clavier anglais et réessaie. '+task.tip}
 else if(new Set(ws).size<2&&!/^(yes|no|\d+|one|two|three|four|five|six|seven|eight|nine|ten|tomorrow)$/.test(v)){msg='Donne une idée complète en anglais. '+task.tip}
 else if(run.type==='job'&&!run.aiTurn){
  const j=run.at;
  if(j===0){
   const identity=/\b(i am|im|my name is|i work|i have|ive|i enjoy)\b/.test(v);
   const role=/\b(work|working|experience|years|responsible|manage|support|assist|student|studying|enjoy|speciali\w*|skills|finance|cashier|accountant|teacher|developer|engineer|lawyer|doctor|nurse|administrator|logistics|assistant|manager|officer|handle|help|check|prepare|coordinate)\b/.test(v);
   fn(identity&&role&&ws.length>=6,'Tu parles de ton profil. Cite aussi une tâche précise liée au poste.',identity?'Ajoute une phrase sur ton travail ou une compétence. Commence par « I work in… » ou « I can… ».':'Commence par te présenter en anglais. Par exemple, « I am a… » puis indique ce que tu fais.')
  }else if(j===1){
   fn(/\b(interest\w*|want|enjoy|like|because|motiv\w*|passion\w*|opportun\w*|attract\w*)\b/.test(v)&&/\b(team|role|skills?|experience|field|positions?|job|work|help|apply|company|contribute|improve|learn|support)\b/.test(v)&&ws.length>=7,'Tu relies ta motivation au poste. Renforce ta réponse par un exemple.','Explique ce qui te motive, puis relie une compétence à une tâche du poste. Essaie « I am interested in this role because… ».')
  }else if(j===2){
   const [a,b,hint]=fieldClues[task.field];
   fn(a.test(v)&&b.test(v)&&ws.length>=6,'Tu abordes les deux points attendus. Ajoute un exemple si possible.',hint)
  }else if(j===3){
   let todo=[];if(!/when|problem|challenge|mistake|delay|error|deadline|issue|difficult|missing|late|once|last |wrong|failed|unexpected|shortage|discrepancy/.test(v))todo.push('la difficulté');
   if(!/\b(i|we) (\w+ed|spoke|did|took|made|met|went|found|wrote|sent|ran|set|gave|led|had|split|built)\b/.test(v))todo.push('ton action au passé');
   if(!/result|finally|as a result|in the end|saved|improved|reduced|completed|finished|resolved|on time|avoided|solved|able to|success|met the deadline/.test(v))todo.push('le résultat');
   fn(!todo.length,'La situation, l’action et le résultat sont repérables.','Je n’ai pas repéré '+todo.join(' et ')+'. Utilise « When… I… As a result… ».')
  }else fn(/^(what|where|when|how|who|is|are|could|would|can|do|will|may)\b/.test(v)&&/team|position|job|role|responsibil|start|challenge|priorit|success|schedule|train|work|next steps|recruit|project|task|expect/.test(v),'Tu poses une question sur le poste.','Demande un détail sur le poste. Commence par « What would… » ou « Could you tell me… ».')
 }else{
  let keys=norm(task.target).split(' ').filter(w=>w.length>3&&!/^(have|this|from|with|there|would|will|they|your|that|about|then|could|should)$/.test(w));
  let hits=[...new Set(keys.filter(w=>ws.includes(w)))];
  const ask=norm(task.ask),number=/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|none)\b/.test(v),time=/\b(tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|afternoon|at|after|before|when|soon|next|week|days?|weeks?|tonight|month|hours?)\b/.test(v);
  if(/^how many/.test(ask))fn(number,'Tu indiques une quantité. Précise l’unité si nécessaire.','La question « How many » demande un nombre. Ajoute-le à ta réponse.');
  else if(/^when/.test(ask))fn(time,'Tu précises le moment.','Donne un moment ou une condition, par exemple « tomorrow morning ».');
  else if(/whats your name/.test(ask))fn(/\b(my name is|i am|im|call me) \w+/.test(v),'Tu te présentes en anglais.','Utilise « My name is… » avec un prénom fictif.');
  else if(/^(can|do|does|has|is|are|would) /.test(ask)&&/^(yes|no|of course|sure)\b/.test(v))fn(ws.length>2,'Tu donnes une réponse développée. Vérifie le sens avec l’exemple.','Ajoute un détail après « yes » ou « no ».');
  else if(hits.length&&ws.length>=3){heading='Éléments repérés';msg='Tu as employé « '+hits.slice(0,3).join(', ')+' ». Vérifie que ta phrase répond bien à la consigne. '+task.tip}
  else msg='Je ne peux pas confirmer le sens de cette formulation. '+task.tip+' Compare ton idée avec l’exemple.'
 }
 return {heading,msg,corrected,notes,good}
}
function voicePrompt(){
 const fi=Number(run?.parent?.split('/')[1]??part),f=fields[limit(fi,fields.length,S.field)],job=run?run.type==='job':page==='interview';
 const start=run&&!end()&&qparts()[0]==='talk'&&!run.aiTurn?' Commence par cette question en anglais « '+run.lines[run.at][0]+' ».' :'';
 return 'Je pratique l’anglais au niveau '+levels[S.lv]+'. '+(job?'Joue le rôle d’un recruteur pour un entretien fictif en '+f.name+'.':'Simule une conversation naturelle en anglais sur le thème « '+f.scene+' ».')+start+' Une seule question à la fois. Attends ma réponse. Réagis à ce que je dis, puis explique brièvement en français ce qui répond ou non à la question. Corrige mes erreurs, fais-moi répéter une reformulation naturelle en anglais, puis pose une question liée à ma réponse. Utilise des exemples fictifs. Après cinq échanges, résume mes points forts et propose deux exercices.'
}
function voiceOption(){
 return '<details id="voiceOption"><summary>Conversation libre avec ChatGPT</summary><p>Copie cette consigne, colle-la dans un nouveau chat et lance le mode vocal dans ChatGPT. La consigne contient ton niveau et la situation, sans tes réponses.</p><textarea readonly aria-label="Consigne pour ChatGPT" rows="4">'+esc(voicePrompt())+'</textarea><div class="row wraprow">'+btn('copyPrompt(this)','Copier la consigne')+'<a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" class="text">Ouvrir ChatGPT</a></div></details>'
}
async function copyPrompt(el){
 let field=el.closest('details').querySelector('textarea');
 try{await navigator.clipboard.writeText(field.value);el.textContent='Consigne copiée'}catch{field.focus();field.select();toast('Copie le texte sélectionné.')}
}
function speechBox(){
 const can=window.SpeechRecognition||window.webkitSpeechRecognition;
 return `<div class="stack">
 <div class="voiceEntry">${can?btn('dictate()',ic('mic')+'Dicter en anglais','btn primary').replace('<button','<button id="dictate" aria-pressed="false"'):''}${btn('typeInstead()',can?'Micro du clavier':'Dicter avec le clavier','btn')}</div>
 <small class="voice-tip">${can?'La dictée du navigateur peut transmettre ta voix à son service vocal. Utilise des exemples fictifs.':'Active le clavier anglais et touche son micro pour dicter.'}</small>
 <div id="dictStatus" role="status"></div>
 <textarea maxlength="1000" lang="en" id="reply" oninput="invalidate()" aria-label="Ta réponse" placeholder="Dicte ou écris ta réponse en anglais…" rows="3" spellcheck="false" autocorrect="off"></textarea>
 ${btn('correctMine()','Corriger ma réponse','btn primary')}
 ${window.epCloud?.ai&&qparts()[0]==='talk'?'<small>Option IA payante. Seul le texte de cet échange est envoyé à OpenAI quand tu touches ce bouton.</small>'+btn('askCoach(this)','Répondre avec l’IA','btn'):''}
 <small>Le correcteur intégré vérifie certaines formulations et les éléments attendus. Il peut manquer des erreurs ou des synonymes.</small>
 <details id="audioOnly"><summary>Enregistrer pour me réécouter</summary><div class="row wraprow">${btn('stopDictation(true);toggleMic()',ic('mic')+'M’enregistrer','btn').replace('<button','<button id="mic"')}<small>60 s · enregistrement temporaire sans transcription</small></div><div id="recording"></div></details>
 <div class="between wraprow">${btn('exampleOnly()','Voir un exemple','text')}${btn('spokenNext(false)','Passer','text')}</div>
 <div id="model" aria-live="polite" hidden></div></div>`
}
function exampleHTML(task){return '<div class="example"><small>Une réponse possible</small><p lang="en">'+esc(task.target)+'</p>'+fr(task.tr)+say(task.target,'','Écouter l’exemple')+'</div>'}
function showFeedback(html){
 let el=$('model');el.innerHTML=html;el.hidden=false;el.scrollIntoView({block:'start'})
}
function exampleOnly(){stopDictation(true);stopAudio();invalidate();showFeedback(exampleHTML(feedbackInput())+btn('retryResponse()','Répondre à mon tour','text'))}
function retryResponse(){stopAudio();invalidate();$('reply').focus();$('reply').select()}
function nextActions(){
 const next=run.at+1===run.steps.length?'Terminer':run.type==='job'||run.type==='dialog'?'Écouter la suite':'Continuer';
 return '<div class="row wraprow">'+btn('spokenNext(true)',next,'btn primary')+btn('retryResponse()','Reformuler')+'</div>'
}
function getReply(){
 if(rec?.state==='recording'){toast('Arrête ton enregistrement avant de continuer.');return}
 if(listening){stopDictation();toast('Vérifie la transcription puis relance la correction.');return}
 const v=$('reply').value.trim();
 if(!norm(v)){dictStatus('Dicte ou écris une réponse en anglais pour obtenir une correction. Le bouton de réécoute ne transcrit pas ta voix.');$('reply').focus();return}
 stopAudio();invalidate();return v
}
function correctMine(){
 const v=getReply();if(!v)return;
 dictStatus('');
 const task=feedbackInput(),c=localFeedback(v,task),edited=c.corrected!==editable(v);
 const notes=c.notes.length?'<ul>'+c.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':task.kind!=='oral'?'<small>Aucune erreur reconnue par les règles disponibles.</small>':'';
 const phrase=task.kind==='oral'?'Phrase à répéter':edited?'Reformulation proposée':'Ta phrase';
 showFeedback(`<div class="coach ${c.good?'':'review'}"><h3>${esc(c.heading)}</h3><p>${esc(c.msg)}</p>${notes}<p><b>${phrase}</b></p><p class="rewrite" lang="en">${esc(c.corrected)}</p>${say(c.corrected,'',edited?'Écouter la reformulation':'Écouter la phrase')}</div>`+(task.kind==='oral'?'':exampleHTML(task))+nextActions())
}
async function askCoach(el){
 if(!window.epCloud?.ai)return;
 const v=getReply();if(!v)return;
 const check=questionVersion,task=feedbackInput();el.disabled=true;el.textContent='Réponse en cours…';
 try{
  const response=await fetch('/api/coach',{method:'POST',headers:{'Content-Type':'application/json','X-English-Progress':'v1'},body:JSON.stringify({level:levels[S.lv],context:run.title,question:task.ask,answer:v,previous:run.aiTurn?.previous||[]})});
  if(check!==questionVersion||!el.isConnected)return;
  if(!response.ok)throw Error();
  const x=await response.json();if(check!==questionVersion||!el.isConnected)return;
  run.pending={...x,previous:[...(run.aiTurn?.previous||[]),[task.ask.slice(0,260),v.slice(0,450)]].slice(-3)};
  showFeedback('<div class="coach"><h3>Retour du coach IA</h3><p>'+esc(x.feedback)+'</p><p class="rewrite" lang="en">'+esc(x.correction)+'</p>'+say(x.correction,'','Écouter la correction')+'</div><div class="coach"><p lang="en">'+esc(x.next)+'</p>'+fr(x.translation)+say(x.next,'','Écouter la relance')+'</div><div class="row wraprow">'+btn('followCoach()','Répondre à la relance','btn primary')+btn('retryResponse()','Reformuler')+btn('spokenNext(true)','Suite du parcours','text')+'</div>')
 }catch{if(check===questionVersion&&el.isConnected){correctMine();toast('IA indisponible. Voici le retour du correcteur intégré.')}}finally{el.disabled=false;el.textContent='Répondre avec l’IA'}
}
function followCoach(){
 const x=run.pending;if(!x)return;resetItem();run.aiTurn=x;run.lines[run.at]=[x.next,x.translation,'Could you rephrase the question, please?','Pourriez-vous reformuler la question ?','Réponds à la relance avec un exemple.'];refresh()
}
