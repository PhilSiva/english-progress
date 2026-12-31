"use strict";
// Recognition is separate from the private playback recorder. Never start either on page load.
let listening=null,questionVersion=0;
function dictStatus(s){if($('dictStatus'))$('dictStatus').textContent=s}
// Only opt into local recognition after an explicit choice. Never start the mic
// from a download callback, or retry a failed local request using the network.
let localVoice=false;
const recognitionAPI=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
function localVoiceControl(){
 const API=recognitionAPI();
 if(!API?.available||!('processLocally' in API.prototype))return '';
 return '<button type="button" id="voiceMode" class="text" onclick="chooseVoiceMode(this)">'+
  (localVoice?'Dictée locale active · Désactiver':'Essayer la dictée hors connexion')+'</button>'
}
async function chooseVoiceMode(button){
 if(listening||pendingMic||rec?.state==='recording')return toast('Termine d’abord la prise de parole.');
 if(localVoice){
  localVoice=false;button.textContent='Essayer la dictée hors connexion';
  dictStatus('Dictée locale désactivée. Le navigateur peut transmettre ta voix à son service vocal.');return
 }
 const API=recognitionAPI(),options={langs:['en-US'],processLocally:true};
 const installing=button.dataset.install==='yes';
 button.disabled=true;
 dictStatus(installing?'Téléchargement de l’anglais en cours…':'Vérification de la dictée anglaise sur cet appareil…');
 try{
  const status=installing?(await API.install(options)?'available':'failed'):await API.available(options);
  if(!button.isConnected)return;
  delete button.dataset.install;
  button.textContent='Essayer la dictée hors connexion';
  if(status==='available'){
   localVoice=true;button.textContent='Dictée locale active · Désactiver';
   dictStatus('Dictée anglaise locale prête pour cet onglet. Appuie sur le bouton du micro pour commencer.')
  }else if(status==='downloadable'&&API.install){
   button.dataset.install='yes';button.textContent='Télécharger le module anglais';
   dictStatus('Le navigateur propose un module anglais pour dicter sans réseau. Son téléchargement nécessite Internet.')
  }else if(status==='downloading')dictStatus('Le navigateur télécharge déjà le module anglais. Réessaie dans un instant.');
  else dictStatus('Dictée locale indisponible. Tu peux t’enregistrer pour te réécouter ou utiliser le clavier.')
 }catch{
  if(button.isConnected)dictStatus('Impossible d’activer la dictée locale. Tu peux t’enregistrer ou utiliser le clavier.')
 }finally{button.disabled=false}
}
function stopDictation(cancel=false){
 const session=listening;if(!session)return;
 if(cancel){session.finish('Dictée interrompue. '+($('reply')?.value.trim()?'Relis le texte avant de poursuivre.':keyboardHelp));try{session.api.abort()}catch{};return}
 if(session.stopping)return;
 session.stopping=true;dictStatus('Fin de la dictée…');
 try{session.api.stop()}catch{session.finish()}
 if(session===listening)session.closing=setTimeout(()=>{if(listening===session)stopDictation(true)},1800)
}
const keyboardHelp='Touche la zone de réponse, choisis le clavier anglais, puis le micro du clavier. Tu peux aussi écrire.';
function typeInstead(){
 stopDictation(true);stopAudio();$('reply').focus();dictStatus(keyboardHelp)
}
function dictate(advanceOnEnd=false,review=false){
 if(listening){stopDictation();return}
 if($('voiceMode')?.disabled)return toast('Attends la fin de la vérification de la dictée locale.');
 if(document.hidden)return;
 if(pendingMic)clearMic();
 if(rec?.state==='recording'){toast('Arrête ton enregistrement avant de dicter.');return}
 stopAudio();document.querySelectorAll('#recording audio').forEach(a=>a.pause());
 const API=recognitionAPI();
 if(!API){typeInstead();return}
 let api;
 try{
  api=new API();
  if(localVoice){
   if(!('processLocally' in api))throw Error();
   api.processLocally=true;
   if(!api.processLocally)throw Error()
  }
 }catch{typeInstead();return}
 const box=$('reply'),button=$(review?'reviewVoice':advanceOnEnd?'quickVoice':'dictate');
 const base=review?'':box.value.trim(),state=listening={api,advanceOnEnd};
 if(review){
  $('transcript').open=true;
  invalidate();
  button.scrollIntoView?.({block:'nearest'})
 }
 const active=()=>listening===state&&box.isConnected;
 let captured='',finished=false,alternatives=[];
 function finish(why){
  if(finished||listening!==state)return;
  finished=true;listening=null;clearTimeout(state.silent);clearTimeout(state.max);clearTimeout(state.closing);
  button.classList.remove('danger');button.setAttribute('aria-pressed','false');
  box.readOnly=false;syncVoiceButtons();
  if(why===undefined&&norm(captured)&&state.final&&run?.type==='daily'&&box.isConnected&&!document.hidden){
   if(state.advanceOnEnd){nextExchange(0);return}
   if(review){
    dictStatus('Vérifie les mots reconnus. Tu peux modifier le texte ou redire ta réponse.');
    checkExchange(alternatives);return
   }
  }
  if(why!==undefined)dictStatus(why);
  else dictStatus(captured?'Relis le texte avant de poursuivre.':'Je n’ai reçu aucun mot. '+keyboardHelp)
 }
 state.finish=finish;api.lang='en-US';api.interimResults=true;api.continuous=review;api.maxAlternatives=review?3:1;
 api.onresult=e=>{
  if(!active())return;
  const results=Array.from(e.results);
  const parts=results.map(r=>r[0].transcript.trim());
  const words=parts.join(' ').trim();
  state.final=!!words&&results.every(r=>r.isFinal)&&words.length<=1000;
  if(!words)return;
  if(review&&state.final){
   // Offer real alternatives returned by the recogniser, never guessed words.
   alternatives=[];
   for(let i=results.length-1;i>=0&&alternatives.length<2;i--){
    for(const alt of Array.from(results[i]).slice(1)){
     const candidate=parts.map((part,j)=>j===i?alt.transcript.trim():part).join(' ').trim();
     if(candidate.length<=1000&&norm(candidate)&&norm(candidate)!==norm(words)&&!alternatives.includes(candidate))alternatives.push(candidate);
     if(alternatives.length===2)break
    }
   }
  }
  clearTimeout(state.silent);captured=words;box.value=(base+' '+words).trim().slice(0,1000);box.scrollTop=box.scrollHeight;
  invalidate();dictStatus(review?'Je t’écoute. Appuie sur « J’ai fini » pour vérifier ta phrase.':'Dictée en cours. Touche « Terminer » quand tu as fini.')
 };
 api.onstart=()=>{if(active())dictStatus(review?'Parle en anglais, puis appuie sur « J’ai fini ». Tu as une minute.':'Je t’écoute. Parle en anglais.')};
 api.onerror=e=>{
  if(!active())return;
  if(e.error==='network'||e.error==='service-not-allowed'||e.error==='language-not-supported'){
   const reason=localVoice?'La dictée locale est indisponible.':'Le service de dictée du navigateur est indisponible.';
   const help=$('quickVoice')?'Pour tester le micro, clique sur « M’enregistrer », parle puis clique sur « Arrêter ». Réécoute-toi et choisis la suite ou réponds au clavier.':'Utilise « Enregistrer pour me réécouter » ou réponds au clavier.';
   finish(reason+' '+(captured?'Relis le texte avant de poursuivre. ': '')+help);return
  }
  finish(({'not-allowed':'Micro ou reconnaissance vocale non autorisés.','audio-capture':'Micro indisponible.','no-speech':'Aucune parole détectée.'}[e.error]||'La dictée s’est interrompue.')+' '+keyboardHelp)
 };
 api.onend=()=>{if(active())finish()};
 button.textContent=review?'J’ai fini · Vérifier':'Terminer';button.classList.add('danger');button.setAttribute('aria-pressed','true');box.readOnly=true;
 dictStatus('Autorise le micro et la reconnaissance vocale si ton navigateur le demande.');
 state.silent=setTimeout(()=>{if(active()&&!captured){stopDictation(true);dictStatus('La dictée ne répond pas. '+keyboardHelp)}},11500);
 state.max=setTimeout(()=>{if(active())stopDictation()},60000);
 try{audioMode('auto');api.start()}catch{finish('La dictée est indisponible. '+keyboardHelp)}
}
function syncVoiceButtons(){
 if(listening||!$('reply'))return;
 const filled=$('reply').value.trim();
 if($('reviewVoice'))$('reviewVoice').innerHTML=ic('mic')+(filled?'Redire ma réponse':'Parler et vérifier');
 if($('quickVoice'))$('quickVoice').innerHTML=ic('mic')+(filled?'Continuer avec mon texte':'Parler et enchaîner');
 if($('dictate'))$('dictate').innerHTML=ic('mic')+(filled?'Continuer la dictée':'Dicter en anglais')
}
function invalidate(){
 syncVoiceButtons();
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
 return {kind,coach:l?.coach,ask:w?'Repeat the sentence':l.task,target:w?w.example:l.model,tr:w?w.exampleFr:l.tr,tip:w?'Reprends les mots de la phrase.':l.task,field:S.field}
}
function editable(text){
 return text.replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
}
const pastBase={
 stayed:'stay',visited:'visit',watched:'watch',played:'play',travelled:'travel',traveled:'travel',
 enjoyed:'enjoy',wanted:'want',liked:'like',had:'have',made:'make',met:'meet',came:'come',ate:'eat',
 bought:'buy',got:'get',left:'leave',felt:'feel',spent:'spend',drank:'drink',slept:'sleep',drove:'drive',
 ran:'run',went:'go',saw:'see',took:'take',did:'do',worked:'work',checked:'check'
};
const pastClue='(?:last weekend|yesterday|last night|last Saturday|last Sunday)';
const datedEnding=' ((?:(?:at home|home|in town|away|there|to the beach|to the coast|to London|my parents|my friends|a film|a movie) )?)('+pastClue+')\\b';
const datedAction=new RegExp("\\b(I|we|they|you)(?: have|'ve) (gone|seen|done|taken|been|stayed|visited|played|watched|worked|met|had|spent|travelled|traveled)"+datedEnding,'gi');
const simplePast={go:'went',stay:'stayed',visit:'visited',watch:'watched',play:'played',work:'worked',travel:'travelled',see:'saw',meet:'met',spend:'spent',have:'had',take:'took',eat:'ate',come:'came'};
const pastStory=new RegExp('(^|[.!?] |(?:yes|no),? )('+pastClue+'),? (I|we|they|you) ('+Object.keys(simplePast).join('|')+')\\b','gi');
const datedPresent=new RegExp('\\b(I|we|they|you) ('+Object.keys(simplePast).join('|')+')'+datedEnding,'gi');
function languageCheck(raw,conversation=false){
 let corrected=editable(raw),notes=[];
 function fix(re,replacement,rule){
  let before=corrected,hit=before.match(re);
  corrected=before.replace(re,replacement);
  if(hit&&before!==corrected)notes.push(rule)
 }
 // Traiter le contexte avant les substitutions mot à mot.
 const alternatives=[];
 fix(/\b(I|we|they|you|she|he) (?:have|has) (finished|sent|gone) (the report|the invoices|to work) (yesterday|last week)(?=[.!?]|$)/gi,
  (_,who,verb,object,when)=>who+' '+(verb.toLowerCase()==='gone'?'went':verb)+' '+object+' '+when,'Une action terminée hier ou la semaine passée se raconte au prétérit.');
 fix(/\b(I|we|you|they)(?: have|'ve) (went|gone|saw|seen|took|taken|did|done) ((?:(?:to work|home|to school|the report|the bus|the figures|my homework) )?(?:yesterday|last (?:night|week|month|year)))(?=[.!?]|$)/gi,
  (_,subject,verb,tail)=>subject+' '+({gone:'went',seen:'saw',taken:'took',done:'did'}[verb.toLowerCase()]||verb)+' '+tail,
  'Le moment est terminé et daté. Utilise le prétérit sans « have ».');
 fix(/\bI(?: am|'m) (working|living|studying) (here|there|in [\w-]+|at this school|for this organisation) since ((?:one|two|three|four|five|six|seven|eight|nine|ten|\d+) (?:years?|months?|weeks?|days?))(?=[.!?,]|$)/gi,
  'I have been $1 $2 for $3','Si cela continue aujourd’hui, indique l’activité en cours avec « have been » et la durée avec « for ».');
 fix(/\b(He|She|It) is (working|living|studying) (here|there|in this office|at this school) since ((?:one|two|three|four|five|six|seven|eight|nine|ten|\d+) (?:years?|months?|weeks?|days?))(?=[.!?,]|$)/gi,
  '$1 has been $2 $3 for $4','Si cela continue, utilise « has been » et la durée avec « for ».');
 fix(/^If I would receive (the money|the funds),? I will (pay|send|transfer) ([^.!?]+)([.!?]?)$/i,
  'If I receive $1, I will $2 $3$4','Pour cette condition future, utilise le présent après « if ».');
 fix(/^If I would have (more time|enough time|more money),? I will (read|travel|study|help|call|work)([^.!?]*)([.!?]?)$/i,
  (_,thing,verb,rest,end)=>{
   alternatives.push('If I have '+thing+', I will '+verb+rest+end);
   return 'If I had '+thing+', I would '+verb+rest+end
  },'Parles-tu d’une hypothèse ou d’une possibilité réelle ? Pour une hypothèse, utilise « if + passé » puis « would ».');
 if(alternatives.length)notes.push('Si cette possibilité est réelle, tu peux aussi dire « '+alternatives[0]+' ».');
 fix(/\b(He|She|They) said (me|us|him|her|them) that\b/gi,'$1 told $2 that','Pour rapporter des propos à quelqu’un, utilise « told » suivi de la personne ou « said to ».');
 fix(/\b(he|she|they) asked (me|us) where (was|is) (the (?:office|station|bank|file))(?=[.!]|$)/gi,'$1 asked $2 where $4 $3','Dans une question rapportée, place le sujet avant le verbe.');
 fix(/\b(a hour|an university|an European)\b/g,x=>x==='a hour'?'an hour':'a '+x.slice(3),'Choisis a ou an selon le premier son du mot.');
 fix(/\b(I|we|they|you) (?:did|made) a (decision|mistake|research(?=$|[.!?,]| (?:on|into|about)\b))\b/gi,
  (_,who,noun)=>who+(noun.toLowerCase()==='research'?' did some research':' made a '+noun),
  'Dis « make a decision », « make a mistake » ou « do some research ».');
 if(conversation){
  // Speech recognition chooses casing. Do not count its lower-case "i" as a spoken mistake.
  corrected=corrected.replace(/\bi\b/g,'I');
  fix(/^(I|he|she|it) were (at home|away|there|in town|tired|busy)\b/i,
   '$1 was $2','Au passé, avec ce sujet, emploie « was » dans ce récit.');
  fix(/\b(we|they|you) was\b/gi,'$1 were','Au passé, utilise « were » avec we, they et you.');
  fix(/\b(did not|didn't) ([a-z]+)\b/gi,
   (phrase,aux,v)=>Object.hasOwn(pastBase,v.toLowerCase())?aux+' '+pastBase[v.toLowerCase()]:phrase,'« Didn’t » marque déjà le passé. Le verbe qui suit reprend sa forme de base.');
  fix(/\b(I|we|they|you|he|she) (goed|wented|buyed|comed|eated|taked|maked|drived)\b/gi,
   (_,who,v)=>who+' '+({goed:'went',wented:'went',buyed:'bought',comed:'came',eated:'ate',taked:'took',maked:'made',drived:'drove'})[v.toLowerCase()],'Ce verbe est irrégulier au passé. Écoute la forme proposée et répète-la.');
  const pastTip='Pour raconter une action terminée avec « last weekend » ou « yesterday », emploie le prétérit.';
  fix(datedAction,(_,who,v,details,when)=>{
   const past={gone:'went',seen:'saw',done:'did',taken:'took',been:/^to /i.test(details)?'went':who==='I'?'was':'were'};
   return who+' '+(past[v.toLowerCase()]||v)+' '+details+when
  },pastTip);
  fix(pastStory,(_,start,when,who,v)=>start+when+', '+who+' '+simplePast[v.toLowerCase()],pastTip);
  fix(datedPresent,
   (_,who,v,details,when)=>who+' '+simplePast[v.toLowerCase()]+' '+details+when,pastTip);
  fix(/\b(go|goes|going|went|come|came|return|returned) to home(?=[.?!,]|$| (?:last|yesterday|after|and|with|at|because|by|on|to|for)\b)/gi,'$1 home','Pour dire « rentrer chez soi », dis « go home » ou « come home », sans « to ».');
  fix(/\b(stay|stayed|staying) (?:in|at the) home(?=[.?!,]|$| (?:last|yesterday|and|with|because|all|on)\b)/gi,'$1 at home','Pour dire que tu es resté chez toi, dis « stayed at home » ou « stayed home ».');
  fix(/\b(I|we|they|you) (want|wanted|need|needed|decided|would like) (go|stay|visit|watch|see|meet|buy|eat|travel|try|spend|play|take)\b/gi,'$1 $2 to $3','Avant le second verbe, ajoute « to », par exemple « I wanted to go ».');
 }
 fix(/\bi\b/g,'I','Le pronom « I » prend toujours une majuscule.');
 fix(/\bI am agree\b/gi,'I agree','« Agree » est déjà un verbe. Dis « I agree ».');
 
 fix(/\bI have (\d+) years? old\b/gi,"I am $1 years old",'En anglais, on donne son âge avec « be ».');
 fix(/\bI (?:is|are)\b/gi,'I am','Avec « I », le verbe « be » au présent devient « am ».');
 fix(/\b(I|we|you|they) has\b/gi,'$1 have','Après I, we, you et they, utilise « have ».');
 fix(/\b(He|She|It) have\b/gi,(phrase,who,offset,input)=>{ 
  const prefix=input.slice(0,offset);
  if(/\b(?:does|did|should|would|will|could|can|may|might|must|let)\s+$/i.test(prefix))return phrase;
  // Un complément ou une incise peut séparer la demande de son sujet.
  const clause=prefix.split(/[.!?;]/).at(-1);
  if(/\bthat\b/i.test(clause)&&/\b(?:essential|vital|important|necessary|crucial|imperative|mandatory|advisable|(?:stipulat|propos|urg)(?:e|es|ed|ing)|(?:recommend|suggest|insist|demand|request|require|order)(?:s|ed|d|ing)?|recommendation|requirement|proposal)\b[\s\S]*\bthat\b/i.test(clause))return phrase;
  if(/\b(?:essential|vital|important|necessary|crucial|imperative|mandatory|advisable|recommend(?:s|ed)?|suggest(?:s|ed)?|insist(?:s|ed)?|demand(?:s|ed)?|request(?:s|ed)?|require(?:s|d)?|propos(?:e|es|ed)|recommendation|requirement|proposal)\s+(?:that\s+)?$/i.test(prefix))return phrase;
  return who+' has'
 },'Après he, she et it, utilise « has ».');
 fix(/\b(He|She|It) don\x27t\b/gi,"$1 doesn't",'Après he, she et it, utilise « doesn’t ».');
 fix(/\b(doesn't|does not) (likes|works|plays|needs|wants|speaks|knows)\b/gi,(_,aux,v)=>aux+' '+v.slice(0,-1),'Après does not, le verbe reste à la forme de base.');
 fix(/(^|[.!?]\s+)(he|she|it) (go|do)(?= (?:to|home|the|my|our|his|her)\b)/gi,'$1$2 $3es','Au présent simple, go et do prennent -es à la troisième personne du singulier.');
 fix(/\b(look|looking|looks) forward to (hear|meet|see|work|speak)(?= (?:from|you|with|to|him|her|them)\b)/gi,'$1 forward to $2ing','Dans look forward to, to est une préposition. Le verbe suivant prend -ing.');
 fix(/\b(I|we|they|you) (?:did not|didn't) (bought|sent|met|wrote|left)\b/gi,(_,person,v)=>person+" didn't "+({bought:'buy',sent:'send',met:'meet',wrote:'write',left:'leave'})[v.toLowerCase()],'Did porte le passé. Utilise la base verbale.');
 fix(/(^|[.!?]\s+|(?:and|but|because|so) )(he|she|it) (work|manage|check|help|live|take)\b/gi,'$1$2 $3s','Au présent simple, ajoute un s avec he, she ou it.');
 fix(/\b(we|they|you) is\b/gi,'$1 are','Avec we, they et you, utilise « are ».');
 fix(/\b(he|she|it) are\b/gi,'$1 is','Avec he, she et it, utilise « is ».');
 fix(/\bI(?: am|'m) (work|manage|handle|speak|live|check|want|need|know|have|like|enjoy)\b/gi,'I $1','Pour une habitude, utilise le présent simple, par exemple « I work ».');
 fix(/\bI (works|checks|manages|handles|likes|enjoys|lives)\b/gi,x=>x.slice(0,-1),'Avec « I », le verbe au présent simple ne prend pas de s.');
 fix(/\bI (?:work|am working) (.{1,55}?) since (\d{4})\b/gi,"I have been working $1 since $2",'Pour une activité commencée dans le passé et toujours en cours, essaie « I have been working … since … ».');
 fix(/\bsince ((?:one|two|three|four|five|six|seven|eight|nine|ten|\d+) (?:years?|months?|days?|weeks?))\b(?! (?:ago|before|earlier|after)\b)/gi,'for $1','Pour une durée utilise « for ». Réserve « since » au point de départ.');
 fix(/\bI(?: am|'m) (accountant|auditor|engineer|assistant(?! to\b)|administrator|intern|analyst)\b/gi,'I am an $1','Un métier au singulier demande souvent un article. Devant ce son voyelle, utilise « an ».');
 fix(/\bI(?: am|'m) (cashier|lawyer|teacher|driver|student|manager|nurse|doctor|developer|logistician)\b/gi,'I am a $1','Pour nommer ce métier au singulier, ajoute « a ».');
 fix(/\b(?:a|an) (accountant|auditor|engineer|assistant|administrator|intern|analyst)\b/gi,'an $1','Utilise « an » devant un son voyelle.');
 fix(/\bI (?:have|had) (?:went|did|saw|took)\b/gi,x=>x.replace(/\w+$/,v=>({went:'gone',did:'done',saw:'seen',took:'taken'})[v.toLowerCase()]),'Après have ou had, emploie le participe passé.');
 fix(/\bI (?:did not|didn't) (went|did|saw|took|worked|checked)\b/gi,(_,v)=>"I didn't "+({went:'go',did:'do',saw:'see',took:'take',worked:'work',checked:'check'})[v.toLowerCase()],'Après « didn’t », reprends la base verbale.');
 fix(/\b(can|could|should|must|would|will) to (do|check|go|help|work|send|call|be|manage|speak)\b/gi,'$1 $2','Après un verbe modal, utilise le verbe sans « to ».');
 fix(/\binterested (?:by|on|for(?= (?:learning|studying|working|joining|applying|attending|taking|the position|the job|this opportunity|this role)\b))\b/gi,'interested in','La tournure habituelle est « interested in ».');
 fix(/\bresponsible (?:of|to manage)\b/gi,x=>/manage/i.test(x)?'responsible for managing':'responsible for','Utilise « responsible for » suivi d’un nom ou d’un verbe en -ing.');
 fix(/\bI (want|would like|need) (work|learn|join|become|apply|improve|help)\b/gi,'I $1 to $2','Avant ce verbe, ajoute « to ».');
 fix(/\b(discuss|discussed|discussing|discusses) about (?=the |a |our |this |my |your )/gi,'$1 ','« Discuss » prend un complément direct, sans « about ».');
 fix(/\b(informations|advices|equipments)\b/gi,x=>x.slice(0,-1),'Information, advice et equipment sont indénombrables en anglais courant.');
 fix(/\b(\d+|two|three|four|five|six|seven|eight|nine|ten) year of experience\b/gi,(full,n)=>+n===1?full:n+' years of experience','Utilise « years » au pluriel après plusieurs années.');
 corrected=corrected.charAt(0).toUpperCase()+corrected.slice(1);
 return {corrected,notes:[...new Set(notes)],...(alternatives.length?{alternatives}:{})}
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
// Only complete advice patterns with a compatible action and object are conclusive.
// Keep the original answer distinct from a possible repair and from stylistic tips.
const adviceVerbs={
 print:'printing',check:'checking',read:'reading',review:'reviewing',prepare:'preparing',
 send:'sending',share:'sharing',bring:'bringing',confirm:'confirming',arrive:'arriving',
 test:'testing',book:'booking',reserve:'reserving',write:'writing',make:'making',
 create:'creating',draft:'drafting',think:'thinking',come:'coming',get:'getting',set:'setting',invite:'inviting',ask:'asking',look:'looking',go:'going',plan:'planning',
 charge:'charging',take:'taking',organize:'organizing',organise:'organising',join:'joining',
 save:'saving',download:'downloading',distribute:'distributing',remind:'reminding',
 be:'being',do:'doing',have:'having',eat:'eating',play:'playing',watch:'watching'
};
const adviceForms=new Map();
for(const [base,ing] of Object.entries(adviceVerbs)){
 for(const form of [base,ing,base==='have'?'has':base+(/(?:ch|s|o)$/.test(base)?'es':'s')])adviceForms.set(form,base)
}
const meetingActions=[
 /^(?:print(?: out)?|check|read|review|prepare|send|share|bring|save|download|distribute|organise|organize|take) (?:(?:a copy|some copies|copies) of )?(?:the|your|our) (?:meeting )?(?:agenda|program(?:me)?|schedule|documents?|report|presentation|slides|notes|handouts|materials|files|brief|minutes|minutes of the last meeting)$/,
 /^(?:send|distribute) (?:the|your|our) (?:meeting )?(?:agenda|program(?:me)?|documents|slides|report) to (?:everyone|the team|all participants|the participants)$/,
 /^share (?:the|your|our) (?:meeting )?(?:agenda|program(?:me)?|documents|slides|report) with (?:everyone|the team|all participants|the participants)$/,
 /^(?:print|prepare|write|send|bring|create|draft|make|set) (?:an agenda|a meeting agenda|a program(?:me)?|a report|a copy of the agenda)$/,
 /^(?:print|prepare|bring|review|read|check) (?:all |some |the relevant |the necessary )?(?:documents|slides|notes|handouts|materials)$/,
 /^(?:look (?:at|over)|go (?:over|through)) (?:the|your|our) (?:meeting )?(?:agenda|program(?:me)?|documents|notes|slides|report)$/,
 /^(?:prepare|write(?: down)?|make|plan|review|think of) (?:(?:your|some|a few|the|our) )?(?:questions|notes|talking points|key points|ideas|objectives|goals)$/,
 /^(?:make|prepare|write) a list of (?:questions|topics|points to discuss)$/,
 /^(?:check|confirm) (?:the|your) (?:meeting )?(?:time|date|location|venue|room|link|invitation|details|attendance|time and place|date and time)$/,
 /^(?:check|test|set up) (?:the|your|our) (?:equipment|projector|microphone|mic|camera|sound|audio|video|internet connection|connection|laptop|meeting room)$/,
 /^(?:book|reserve|prepare|set up) (?:a|the) (?:meeting |conference )?room$/,
 /^(?:arrive|join|be|get there|come) (?:(?:a few|five|ten|fifteen|[2-9]|[1-9]\d) minutes )?early$/,
 /^(?:be|arrive|join) on time$/,
 /^(?:invite|remind) (?:everyone|the team|the participants|all participants|the attendees)$/,
 /^(?:send (?:a reminder|the invitations|the meeting link)(?: to (?:everyone|the team|the participants))?|share the meeting link(?: with (?:everyone|the team|the participants))?)$/,
 /^(?:bring|take) (?:a notebook|a pen|a pen and paper|your laptop|your notes|your badge)$/,
 /^(?:send out the agenda|prepare the room|prepare a short presentation|prepare a few questions to ask|prepare what you want to say|charge your laptop|take notes|set (?:clear )?(?:goals|objectives)|prepare a presentation|review the previous minutes|prepare for the meeting)$/
];
function meetingAdvice(check){
 let {corrected,notes}=check;
 const suggestions=[];
 function repair(re,replacement,note){
  const next=corrected.replace(re,replacement);
  if(next!==corrected){notes.push(note);corrected=next}
 }
 repair(/\b(should|could|must|can|would) (?:to )?([a-z]+)\b/gi,(full,modal,verb)=>{
  const base=adviceForms.get(verb.toLowerCase());
  return base&&full.toLowerCase()!==modal.toLowerCase()+' '+base?modal+' '+base:full
 },'Après un verbe modal comme « should », utilise la base verbale, sans « to », « -s » ni « -ing ».');
 repair(/\b(I (?:recommend|suggest)) (?:to )?([a-z]+)\b/i,(full,intro,verb)=>{
  const base=adviceForms.get(verb.toLowerCase());
  return base&&full.toLowerCase()!==intro.toLowerCase()+' '+adviceVerbs[base]?intro+' '+adviceVerbs[base]:full
 },'Pour conseiller une action directement après « recommend » ou « suggest », utilise la forme en -ing.');
 repair(/\b(print|read|review|check|send|share|bring|prepare) (agenda|program(?:me)?)(?=[.!]?$| (?:before|in advance|beforehand)\b)/i,'$1 the $2','Ajoute un déterminant devant ce nom singulier, par exemple « the ».');
 repair(/\b(should|could|must|can) (printed|checked|reviewed|prepared|arrived|sent|brought|tested)\b/i,(_,modal,verb)=>{
  const forms={printed:'print',checked:'check',reviewed:'review',prepared:'prepare',arrived:'arrive',sent:'send',brought:'bring',tested:'test'};
  return modal+' '+forms[verb.toLowerCase()]
 },'Après un verbe modal, utilise la base verbale sans marque du passé.');
 const answer=corrected.toLowerCase().replace(/[.!]$/,'')
  .replace(/^(why don't you|how about|what about) (.*)\?$/,'$1 $2');
 const before='before (?:the|a|our|your) meeting(?: starts| begins)?';
 let action=answer.replace(new RegExp('^(?:'+before+'|in advance|beforehand),? '),'')
   .replace(new RegExp(' (?:'+before+'|in advance|beforehand|ahead of time)$'),'');
 let recommended=true;
 const ing=action.match(/^(?:i (?:would )?(?:recommend|suggest)|i'd (?:recommend|suggest)|how about|what about) ([a-z]+)( .*)?$/);
 if(ing&&adviceForms.has(ing[1])){
  const base=adviceForms.get(ing[1]);
  action=adviceVerbs[base]===ing[1]?base+(ing[2]||''):''
 }else{
  const intro=/^(?:(?:i think |maybe |perhaps )?(?:you|we) (?:should|could|must|can|ought to|need to|have to|had better)|you'd better|i (?:recommend|suggest) (?:that )?(?:you|we)(?: should)?|i (?:would )?advise you to|i'd advise you to|it(?:'s| is) (?:a good idea|best|important|advisable) to|it would be (?:a good idea|best) to|my advice is to|why don't you|make sure (?:you|to)|remember to|don't forget to|please) /;
  if(/^(?:i|you|we) (?:usually |always |will )?/.test(action)&&!intro.test(action)){
   recommended=false;action=action.replace(/^(?:i|you|we) (?:usually |always |will )?/,'')
  }else action=action.replace(intro,'')
 }
 const wrongTime=/ (?:after|during) (?:the|a|our|your) meeting$/;
 const mistimed=wrongTime.test(action);
 action=action.replace(wrongTime,'');
 const known=phrase=>meetingActions.some(re=>re.test(phrase));
 // Accept a coordinated pair only when both actions independently fit the task.
 const pair=action.split(' and ');
 const combined=!ing&&pair.length===2&&pair.every(known);
 const relevant=known(action)||combined;
 const unrelated=/^(?:play (?:football|tennis|video games)|watch (?:tv|a movie)|eat (?:a pizza|pizza)|print the (?:menu|tv guide))$/.test(action);
 let relevance='unknown',msg='Je ne peux pas confirmer si ce conseil prépare la réunion. Compare ton idée avec l’exemple.';
 if(relevant&&mistimed){
  relevance='no';msg='La consigne porte sur ce qui se passe avant la réunion. Essaie « before the meeting ».'
 }else if(relevant&&recommended){
  relevance='yes';msg=combined?'Tu proposes deux actions pour préparer la réunion. Une seule suffit ici.':'Tu proposes une action pour préparer la réunion.';
  if(/\bprogram(?:me)?\b/.test(action))suggestions.push('« Program » ou « programme » peut convenir. Pour désigner précisément l’ordre du jour, préfère « agenda ».')
 }else if(relevant){
  relevance='no';msg='Tu décris une action. Transforme-la en conseil, par exemple avec « You should… ».'
 }else if(unrelated){
  relevance='no';msg='Le lien avec la préparation de la réunion manque. Explique ce que cette action permet de préparer.'
 }
 const grammar=notes.length?'error':relevant||unrelated?'recognized':'unknown';
 return freeResult({corrected,notes,suggestions,grammar,relevance,msg})
}
function freeResult({corrected,notes,suggestions=[],grammar,relevance,msg}){
 const status=grammar==='error'?'error':relevance==='no'?'offTopic':
  grammar==='recognized'&&relevance==='yes'?'accepted':'neutral';
 const heading={error:'Forme à corriger',offTopic:'Consigne à revoir',accepted:'Réponse dans le sujet',neutral:'Réponse non évaluée'}[status];
 return {status,heading,msg,corrected,notes,suggestions,grammar,relevance,good:status==='accepted'}
}
// One full-sentence pattern per stable course ID. The meeting task has its own evaluator.
const replyPatterns=[
 /^(?:hello|hi|hey)[,!]? (?:i'm|i am|my name is) (?:alex|sam|emma|james|jo|tom|anna|mia|ben|phil|lisa|bob|lee|maya|max|paul|sara)(?:[.!] (?:i'm new here|nice to meet you))?$/, // 0
 /^this is my (?:sister|mother|aunt|daughter|wife)\. (?:her name is|she's called) (?:sara|maya|anna|lisa|mary|jo|sarah|emma)$|^this is my (?:brother|father|son|uncle|husband)\. (?:his name is|he's called) (?:ben|tom|james|paul|alex|joe)$/, // 1
 /^(?:can|could|may) i (?:please )?(?:have|get) (?:a cup of tea|a coffee|a tea|a glass of water|some (?:tea|water|coffee|juice)|tea|coffee|water|an orange juice) and (?:an apple|a banana|an orange|a pear|a peach)(?:,? please)?$/, // 2
 /^(?:(?:every morning|in the morning),? )?i (?:usually |always |often )?(?:have breakfast|eat breakfast|brush my teeth|go for a walk|take a shower|drink coffee|make coffee|go to work|get up|wake up)(?: (?:at (?:six|seven|eight|nine|[1-9])|every morning|in the morning))?$/, // 3
 /^(?:excuse me,? )?(?:where is the (?:nearest|closest) bus stop|where's the nearest bus stop|(?:could|can) you tell me where the nearest bus stop is)(?:,? please)?$/, // 4
 /^(?:can|could|would) you (?:please )?(?:speak|talk) (?:a (?:little|bit) )?(?:more slowly|slower)(?:,? please)?$/, // 5
 /^i (?:went shopping|went for a walk|visited a friend|cooked dinner|played football) and (?:then )?(?:i |we )?(?:watched (?:a film|a movie|tv)|went home|had lunch|read a book|went for a walk) yesterday$|^yesterday,? i (?:went shopping|visited (?:a friend|my parents)|cooked dinner|played football|went for a walk) and (?:then )?(?:i |we )?(?:watched (?:a film|a movie|tv)|went home|had lunch|read a book|went for a walk)$/, // 6
 /^(?:i'm going to|i plan to|i'll|we're going to) (?:visit (?:my parents|my family|a friend|the lake)|play football|go (?:hiking|swimming|shopping)|stay (?:at )?home|see my friends) (?:this weekend|on saturday|on sunday)$/, // 7
 /^how much (?:is (?:a|one) bottle|does (?:a|one) bottle cost)\? how many (?:bottles )?(?:do you have|are available|are left)$/, // 8
 /^the (bus|train) is (?:cheaper,? but the (?!\1\b)(?:bus|train) is (?:faster|slower)|faster,? but the (?!\1\b)(?:bus|train) is (?:cheaper|more expensive)|slower,? but the (?!\1\b)(?:bus|train) is cheaper)$/, // 9
 /^(?:can we meet|shall we meet|are you (?:free|available)|let's meet|could we meet) (?:on )?tuesday at (?:nine|9(?::00)?)(?: (?:am|a\.m|o'clock))?$/, // 10
 /^(?:i'm|i am) (?:at home|at work|in the kitchen|at the park|on the bus) and (?:i'm|i am) (?:reading (?:a book|the news)|cooking|working|studying|watching tv|listening to music)$/, // 11
 /^i(?:'ve| have) worked in (?:finance|sales|education|retail) for (?:two|three|five|ten) years\. last year i (?:led a team|changed jobs|trained new staff|managed a project)$/, // 12
 /^if (?:the connection (?:fails|drops)|we lose (?:the )?connection|the internet goes down),? (?:i'll|i will|we can) (?:call you(?: back)?|use (?:my phone|mobile data)|reconnect|try again)$/, // 13
 null,
 /^i was (?:cooking|driving|working|reading|watching tv|having dinner|writing a report) when (?:my phone rang|the phone rang|you called|she called|i got a call)$/, // 15
 /^(?:excuse me,? )?(?:could|can|would) you (?:please )?(?:tell me|show me) (?:where the (?:meeting|conference) room is|how to get to the meeting room)(?:,? please)?$/, // 16
 /^my (?:friend|teacher|sister|brother|neighbour|tutor) (?:helps me (?:learn|practise|practice) english|speaks english with me|corrects my mistakes)(?: (?:every day|after school|on weekends))?$/, // 17
 /^although (?:it costs more|it takes longer|it is expensive),? (?:this (?:approach|solution)|it) is (?:safer|more reliable|more effective|worth it)$/, // 18
 /^if (?:i|we) had more (?:money|time|staff|resources),? (?:i|we) would (?:hire more (?:people|staff)|expand the team|improve the service|extend our opening hours|offer more classes)$/, // 19
 /^(?:first,? )?(?:the )?(?:files|documents) are (?:checked|reviewed|sorted)\. (?:then,? they are|they are then) (?:sent to the panel|archived|approved|filed)$/, // 20
 /^(?:my colleague|she|he) (?:promised to call (?:me )?back later|said (?:he|she) would call (?:me )?back later)$/, // 21
 /^(?:by monday,? (?:we|i) will have (?:finished the report|checked the figures|completed the project)|(?:we|i) will have (?:finished the report|checked the figures|completed the project) by monday)$/, // 22
 /^if (?:we|i) had (?:checked the (?:dates|figures|data)|read the instructions),? (?:we|i) (?:could|would|might) have avoided (?:the|this) (?:mistake|error|delay)$/, // 23
 /^(?:the (?:drop|fall|decline) in sales (?:might|may|could) be due to (?:higher prices|weaker demand|seasonal factors)|sales (?:may|might|could) have fallen because of (?:higher prices|lower demand))$/, // 24
 /^only after (?:a|the) (?:debate|discussion) did (?:we|the group|they) (?:understand|grasp|realise) (?:the implications|the problem|what was at stake)$/, // 25
 /^(?:after consulting|having consulted) (?:the team|our partners|the community),? we (?:changed the plan|revised the timeline|postponed the launch|agreed to proceed)$/, // 26
 /^(?:i|we) (?:accept|can agree|can proceed|will proceed) (?:provided (?:that )?you confirm (?:it|the terms) in writing|subject to written confirmation)$/, // 27
 /^if we had (?:kept the records|planned ahead|acted sooner),? we (?:wouldn't be in this position now|would know the answer now|would have more time now)$/, // 28
 /^(?:our|my) (?:top |main )?priority is (?:data quality|the quality of the data|the reliability of the data)$|^what matters most is (?:data quality|the quality of the data)$/, // 29
 /^(?:well,? )?(?:you're|you are) not exactly (?:early|on time|ahead of schedule),? are you$|^better late than never,? (?:eh|right)$/, // 30
 /^(?:i understand (?:you're disappointed|your disappointment),? but|much as i understand your disappointment,?) (?:i can't change my mind|my decision stands|i won't change my mind)$/, // 31
 /^it (?:wasn't|was not) (?:so much the disagreement as|the disagreement but) (?:your|the) tone that (?:hurt|upset) me$/, // 32
 /^little did i know (?:that )?(?:she|he|this stranger|that stranger) would (?:change my life|become my best friend|become my closest friend)$/, // 33
 /^(?:apparently,? the shop is closing|i hear the shop is closing|the shop is said to be closing),? but (?:i'm not sure|i wouldn't swear to it|that hasn't been confirmed)$/, // 34
 /^we could (?:meet halfway|split the cost|meet on saturday)\. failing that,? (?:let's|we could|we can) (?:talk on the phone|meet online|postpone it)$/, // 35
];
function localFeedback(text,task){
 let {notes,corrected}=languageCheck(text),msg=task.tip;
 const v=norm(corrected),ws=v.split(' ');
 if(task.kind==='say'&&task.coach==='meetingAdvice')return meetingAdvice({corrected,notes});
 const literal=s=>editable(s||'').toLowerCase().replace(/[.!?]$/,'');
 const match=literal(task.target)===literal(text);
 if(task.kind==='say'&&!match){
  const lesson=lessons.find(l=>l.task===task.ask&&l.model===task.target);
  const value=literal(text);
  if(lesson&&replyPatterns[lesson.id]?.test(value)){
   return freeResult({corrected,notes,grammar:notes.length?'error':'recognized',relevance:'yes',msg:'Ta formulation répond à la consigne. Essaie maintenant de la dire sans lire.'})
  }
 }
 // Clues in open-ended conversations help the learner but do not prove correctness.
 const fn=(ok,yes,no)=>{msg=ok?'Indice à vérifier — '+yes:no};
 if(task.kind==='oral'){
  const expand=s=>norm(s).replace(/\bim\b/g,'i am').replace(/\bdont\b/g,'do not').replace(/\bcant\b/g,'cannot').replace(/\bive\b/g,'i have').split(' ');
  const pool=expand(text),missing=[];
  for(const item of expand(task.target)){
   let i=pool.indexOf(item);if(i<0)missing.push(item);else pool.splice(i,1)
  }
  const good=expand(task.target).join(' ')===expand(text).join(' ');
  const heading=good?'Phrase retrouvée':'Nouvel essai';
  msg=good?'Les mots reconnus suivent le modèle.':(missing.length?'Mots à reprendre — '+missing.slice(0,10).join(', ')+'. ':'')+(pool.length?'Mots en plus — '+pool.slice(0,8).join(', ')+'.':'')||'Vérifie l’ordre des mots.';
  msg+=' La reconnaissance de mots ne mesure pas ton accent.';corrected=task.target;
  return {heading,msg,corrected,notes,good}
 }
 if(match){msg='Tu as repris l’exemple. Essaie de le reformuler en gardant le sens.'}
 else if(/\b(je suis|je travaille|je mappelle|je pense|bonjour|parce que|mon nom|je vais|je peux)\b/.test(v)){msg='Ta phrase semble en français. Passe au clavier anglais et réessaie. '+task.tip}
 else if(new Set(ws).size<2&&!/^(yes|no|\d+|one|two|three|four|five|six|seven|eight|nine|ten|tomorrow)$/.test(v)){msg='Donne une idée complète en anglais. '+task.tip}
 else if(run?.type==='job'&&!run.aiTurn){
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
  else if(hits.length&&ws.length>=3){msg='Tu as employé « '+hits.slice(0,3).join(', ')+' ». Vérifie que ta phrase répond bien à la consigne. '+task.tip}
  else msg='Je ne peux pas confirmer le sens de cette formulation. '+task.tip+' Compare ton idée avec l’exemple.'
 }
 return freeResult({corrected,notes,msg,grammar:notes.length?'error':match?'recognized':'unknown',relevance:match?'yes':'unknown'})
}
function voicePrompt(){
 const fi=Number(run?.parent?.split('/')[1]??part),f=fields[limit(fi,fields.length,S.field)],job=run?run.type==='job':page==='interview';
 const start=run&&!end()&&qparts()[0]==='talk'&&!run.aiTurn?' Commence par cette question en anglais « '+run.lines[run.at][0]+' ».' :'';
 return 'Je pratique l’anglais au niveau '+levels[S.lv]+'. '+(job?'Joue le rôle d’un recruteur pour un entretien fictif en '+f.name+'.':'Simule une conversation naturelle en anglais sur le thème « '+f.scene+' ».')+start+' Une seule question à la fois. Attends ma réponse. Réagis à ce que je dis, puis explique brièvement en français ce qui répond ou non à la question. Corrige mes erreurs, fais-moi répéter une reformulation naturelle en anglais, puis pose une question liée à ma réponse. Utilise des exemples fictifs. Après cinq échanges, résume mes points forts et propose deux exercices.'
}
function voiceOption(){
 return '<details id="voiceOption"><summary>Option externe · conversation libre avec ChatGPT</summary><p>Copie cette consigne, colle-la dans un nouveau chat et lance le mode vocal dans ChatGPT. La consigne contient ton niveau et la situation, sans tes réponses.</p><textarea readonly aria-label="Consigne pour ChatGPT" rows="4">'+esc(voicePrompt())+'</textarea><div class="row wraprow">'+btn('copyPrompt(this)','Copier la consigne')+'<a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" class="text">Ouvrir ChatGPT</a></div></details>'
}
async function copyPrompt(el){
 let field=el.closest('details').querySelector('textarea');
 try{await navigator.clipboard.writeText(field.value);el.textContent='Consigne copiée'}catch{field.focus();field.select();toast('Copie le texte sélectionné.')}
}
function speechBox(){
 const can=window.SpeechRecognition||window.webkitSpeechRecognition;
 return `<div class="stack">
 <div class="voiceEntry">${can?btn('dictate()',ic('mic')+'Dicter en anglais','btn primary').replace('<button','<button id="dictate" aria-pressed="false"'):''}${btn('typeInstead()',can?'Micro du clavier':'Dicter avec le clavier','btn')}</div>
 <small class="voice-tip">${can?'Hors mode local, le navigateur peut transmettre ta voix à son service vocal. Utilise des exemples fictifs.':'Active le clavier anglais et touche son micro pour dicter.'}</small>
 <div id="dictStatus" role="status"></div>
 ${localVoiceControl()}
 <textarea maxlength="1000" lang="en" id="reply" oninput="invalidate()" aria-label="Ta réponse" placeholder="Dicte ou écris ta réponse en anglais…" rows="3" spellcheck="false" autocorrect="off"></textarea>
 ${btn('correctMine()','Corriger ma réponse','btn primary')}
 ${window.epCloud?.ai&&qparts()[0]==='talk'?'<small>Option IA payante. Seul le texte de cet échange est envoyé à OpenAI quand tu touches ce bouton.</small>'+btn('askCoach(this)','Répondre avec l’IA','btn'):''}
 <small>Le correcteur local reconnaît certaines formulations. Il peut manquer des erreurs ou des synonymes. Les réponses libres ne sont pas notées.</small>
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
 if(listening){
  listening.advanceOnEnd=false;
  stopDictation();toast('Vérifie la transcription puis relance la correction.');return
 }
 const v=$('reply').value.trim();
 if(!norm(v)){dictStatus('Dicte ou écris une réponse en anglais pour obtenir une correction. Le bouton de réécoute ne transcrit pas ta voix.');$('reply').focus();return}
 stopAudio();invalidate();return v
}
function notesHTML(notes){return notes.length?'<ul>'+notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':''}
function freeFeedbackHTML(c){
 const grammar={recognized:'Construction reconnue.',error:'Vérifie les points ci-dessous.',unknown:'Aucune erreur repérée, mais la construction reste à vérifier.'};
 const notes=notesHTML(c.notes);
 const vocabulary=c.suggestions.map(t=>'<p><b>Vocabulaire (facultatif)</b> '+esc(t)+'</p>').join('');
 const neutral=c.status==='neutral'?'<p>Tu peux continuer sans effet sur ta note ni sur ta maîtrise.</p>':'';
 return '<p><b>Grammaire</b> '+grammar[c.grammar]+'</p>'+notes+
  '<p><b>Consigne</b> '+esc(c.msg)+'</p>'+vocabulary+neutral
}
function correctMine(){
 const v=getReply();if(!v)return;
 dictStatus('');
 const task=feedbackInput(),c=localFeedback(v,task),edited=c.corrected!==editable(v);
 const details=task.kind==='oral'?'<p>'+esc(c.msg)+'</p>'+notesHTML(c.notes):freeFeedbackHTML(c);
 const tone=c.good?'':c.status==='neutral'?'neutral':'review';
 const phrase=task.kind==='oral'?'Phrase à répéter':edited?'Reformulation proposée':'Ta phrase';
 showFeedback(`<div class="coach ${tone}"><h3>${esc(c.heading)}</h3>${details}<p><b>${phrase}</b></p><p class="rewrite" lang="en">${esc(c.corrected)}</p>${say(c.corrected,'',edited?'Écouter la reformulation':'Écouter la phrase')}</div>`+(task.kind==='oral'?'':exampleHTML(task))+nextActions())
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
