"use strict";
// One possible pattern of emphasis for each course model. The words
// come from the lesson itself so the display and audio always agree.
const soundBeats=[
 'Sam new','brother Ben','coffee apple','breakfast seven','nearest bus','slowly',
 'friend film','lake Saturday','much many','cheaper faster','Tuesday nine','home book',
 'sales years led team','connection fails call back','agenda advance','report phone rang','meeting room','friend English',
 'longer reliable','staff extend hours','checked first sent panel','call later','Monday checked figures','dates avoided delay',
 'shifted evidence limited','debate grasp implications','team revised timeline','proceed confirm writing','records answer now','most reliability data',
 'exactly early','understand disappointment change mind','disagreement tone','know stranger closest friend','closing swear','halfway phone'
];
function rhythmLine(l){
 const beats=soundBeats[l.id].split(' ');
 return l.model.split(' ').map(word=>beats.includes(word.replace(/[.,?!]/g,''))?'<strong>'+esc(word)+'</strong>':esc(word)).join(' ')
}
function soundLesson(index){
 const l=lessons[index];
 return '<div class="tabs" aria-label="Niveau de pratique">'+levels.map((label,i)=>
  link('sounds/shadow-'+track(i)[0].id,label,l.lv===i?'on':'')).join('')+'</div>'+
  '<label>Situation<select id="soundChoice" onchange="go(\'sounds/shadow-\'+this.value)">'+
  track(l.lv).map(item=>opt(item.id,item.title,index)).join('')+'</select></label>'+
  '<div class="example"><div class="rhythm" lang="en">'+rhythmLine(l)+'</div>'+fr(l.tr)+'</div>'+
  '<p>Écoute une fois. Puis parle avec la voix en accentuant les mots en gras. Garde les petits mots légers et essaie de finir en même temps.</p>'
}
function soundContrast(index,side){
 const [a,b,x,y,note]=contrasts[index];
 const pair='sounds/pair-'+index+'-';
 return '<label>Paire de sons<select id="soundChoice" onchange="go(\'sounds/pair-\'+this.value+\'-0\')">'+
  contrasts.map(([first,second],i)=>opt(i,first+' / '+second,index)).join('')+'</select></label>'+
  '<div class="soundPair">'+[a,b].map((word,i)=>'<div>'+say(index===1?['I live here.','I leave here.'][i]:word,'',word)+'</div>').join('')+'</div>'+
  '<p>'+esc(note)+'</p>'+
  '<div class="earTest"><b>Quel mot entends-tu ?</b><div class="row wraprow">'+
  btn('listenContrast(this,'+index+')',ic('head')+'Écouter le tirage','btn audio').replace('<button','<button id="earPlay"')+
  [a,b].map((word,i)=>'<button type="button" class="btn earAnswer" onclick="answerContrast('+index+','+i+')" disabled lang="en">'+esc(word)+'</button>').join('')+
  '</div><div id="earResult" role="status"></div></div>'+
  '<div class="tabs" aria-label="Phrase à répéter">'+[a,b].map((word,i)=>link(pair+i,'Phrase · '+esc(word),side===i?'on':'')).join('')+'</div>'+
  '<div class="example rhythm" lang="en">'+esc(side?y:x)+'</div>'
}
// Keep the listening game in the current page only. Do not count a skip
// or an unavailable audio device as an incorrect answer.
function listenContrast(button,index){
 const choices=document.querySelectorAll('.earAnswer');
 const answer=Number(button.dataset.answer??Math.floor(Math.random()*2));
 button.dataset.answer=String(answer);
 // In isolation, "live" can also be pronounced like the adjective.
 button.dataset.text=index===1?['I live here.','I leave here.'][answer]:contrasts[index][answer];
 choices.forEach(b=>b.disabled=true);
 $('earResult').textContent='';
 speak(button,1,'','',{after:()=>{
  choices.forEach(b=>b.disabled=false);
  $('earResult').textContent='Choisis le mot entendu ou réécoute.'
 }})
}
function answerContrast(index,pick){
 const button=$('earPlay'),answer=Number(button.dataset.answer);
 if(![0,1].includes(answer))return;
 stopAudio();
 $('earResult').textContent=(answer===pick?'Bien entendu ! ':'Écoute encore la différence. ')+
  'Le mot était « '+contrasts[index][answer]+' ».';
 delete button.dataset.answer;
 button.innerHTML=ic('repeat')+'Nouveau tirage';
 document.querySelectorAll('.earAnswer').forEach(b=>b.disabled=true);
 button.focus()
}
function modelButton(model,label){
 return say(model,'',label).replace('<button','<button id="soundModel"')
}
function soundsView(part){
 const [mode,num,sideText]=String(part).split('-'),shadow=mode==='shadow';
 const index=shadow?limit(Number(num),lessons.length,track(S.lv)[0].id):limit(Number(num),contrasts.length);
 const side=sideText==='1'?1:0;
 const model=shadow?lessons[index].model:contrasts[index][2+side];
 const next=shadow?track(lessons[index].lv)[(index%6+1)%6].id:(index+1)%contrasts.length;
 return '<div class="narrow soundLab">'+pageHead('Sons et rythme','Entraîne ton oreille et compare ta voix au modèle, sans note.','lab','Ateliers')+
  '<div class="tabs">'+link('sounds','Sons proches',shadow?'':'on')+link('sounds/shadow','Shadowing',shadow?'on':'')+'</div>'+
  '<section class="panel pad stack"><h2>'+(shadow?'Parle avec le modèle':'Distingue les deux sons')+'</h2>'+
  (shadow?soundLesson(index):soundContrast(index,side))+
  '<div class="row wraprow">'+modelButton(model,'Modèle')+say(model,'','Au ralenti',.78)+'</div>'+
  '<div class="row wraprow">'+
  '<button type="button" class="btn primary" id="shadowPlay" data-text="'+esc(model)+'" onclick="speak(this,Number($(\'shadowRate\').value),\'\',\'\',{loop:true})">'+ic('repeat')+'Répéter 3 fois</button>'+
  '<select id="shadowRate" aria-label="Vitesse des trois passages" onchange="stopAudio()">'+
  '<option value="0.78">Au ralenti</option><option value="1">Vitesse normale</option></select></div>'+
  '<small>Parle en même temps que la voix à chaque passage. Une courte pause sépare les répétitions. Le micro reste éteint.</small>'+
  '<label>Voix pour cet essai<select id="voice" onchange="stopAudio()">'+voiceOptions()+'</select></label>'+
  '<small>'+(clipMap.has(model)?'Piste intégrée disponible.':'Cette phrase utilise une voix anglaise de ton appareil.')+
  ' Pour garder un choix, utilise '+link('settings/audio','Mon profil')+'.</small></section>'+
  '<section class="panel pad stack"><h2>Compare ta voix</h2>'+
  '<b lang="en">'+esc(model)+'</b>'+
  '<p>Redis la phrase seul, puis arrête le micro. Compare le rythme, les sons et la fin des mots.</p>'+
  btn('toggleMic()',ic('mic')+'M’enregistrer').replace('<button','<button id="mic"')+
  '<div id="recording"></div><small>Une minute maximum. L’audio reste ici, sans transcription ni analyse de ton accent. Il disparaît si tu changes de phrase ou quittes cet écran.</small></section>'+
  '<div class="between wraprow section">'+link('daily','Parler au quotidien')+
  link('sounds/'+(shadow?'shadow-':'pair-')+next,(shadow?'Situation suivante':'Paire suivante')+ic('go'),'btn')+'</div></div>'
}
function installComparison(box,audio){
 box.insertAdjacentHTML('beforeend','<div class="row wraprow">'+
  btn('compareRecording(this)',ic('play')+'Modèle puis ma voix','btn primary')+
  btn('replayRecording()',ic('repeat')+'Ma voix seule')+
  btn('eraseRecording()','Effacer','text')+'</div><small id="compareStatus" role="status"></small>');
 audio.onended=()=>{if(audio.isConnected)$('compareStatus').textContent='Réécoute terminée. Compare un seul point à la fois.'}
}
function replayRecording(){
 const audio=$('recording').querySelector('audio');
 if(!audio)return;
 stopAudio();audioMode('playback');
 audio.currentTime=0;
 $('compareStatus').textContent='Ta voix';
 audio.play().catch(()=>{
  if(audio.isConnected)$('compareStatus').textContent='Touche ▶ dans le lecteur pour écouter ta voix.'
 })
}
function compareRecording(button){
 const audio=$('recording').querySelector('audio');
 if(!audio)return;
 button.dataset.text=$('soundModel').dataset.text;
 $('compareStatus').textContent=button.classList.contains('playing')?'':'Écoute le modèle, puis ta voix.';
 speak(button,1,'','',{after:()=>{
  if(audio.isConnected&&!document.hidden)replayRecording()
 }})
}
function eraseRecording(){
 stopAudio();clearMic();$('mic').focus()
}
