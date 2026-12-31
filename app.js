"use strict";
const icons={
home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
path:'M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM18 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8.5 5.5h8a3.25 3.25 0 0 1 0 6.5h-9a3.25 3.25 0 0 0 0 6.5h8',
lab:'M3 4h7v7H3zM14 14h7v7h-7zM3 15h7v6H3zM17.5 2v9M13 6.5h9',
book:'M12 6c-3-2-6-2-10-2v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2zM12 6v15',
progress:'M4 20V12m5 8V5m5 15v-9m5 9V3',
user:'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM4 21a8 6 0 0 1 16 0',
right:'m9 5 7 7-7 7',go:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',down:'m6 9 6 6 6-6',
clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 2',
check:'m4 12 5 5L20 6',star:'M6 4Q6 3 7 3h10q1 0 1 1v17l-6-4-6 4z',
close:'M5 5l14 14M19 5 5 19',head:'M3 15v-3a9 9 0 1 1 18 0v3M3 14a1 1 0 0 1 1-1h3v8H5q-2 0-2-2zM21 14a1 1 0 0 0-1-1h-3v8h2q2 0 2-2z',
chat:'M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8a3 3 0 0 1-3 3h-6l-6 4v-4a3 3 0 0 1-3-3zM8 9h8m-8 4h5',
mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 1 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-3 0h6',
stop:'M5 5h14v14H5z',audio:'M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
bag:'M3 6h18v14H3zM8 6V3h8v3M3 11q9 4 18 0M12 12v3',
pen:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
cards:'M7 4h13v16H7zM3 7v14M10 9h7m-7 4h5',
target:'M21 12a9 9 0 1 1-9-9M16.5 12a4.5 4.5 0 1 1-4.5-4.5m0 4.5 9-9m-4-1-1 6 6-1',
repeat:'M20 4v6h-6M4 20v-6h6M5 9a8 8 0 0 1 13-3l2 4M4 14l2 4a8 8 0 0 0 13-3',
plus:'M12 4v16M4 12h16',checklist:'M9 5h11M9 12h11M9 19h11M3 4l1 1 2-2M3 11l1 1 2-2M3 18l1 1 2-2',
save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',play:'M7 4 20 12 7 20z',
cal:'M3 5h18v16H3zM8 3v4M16 3v4M3 10h18M8 15h2m4 0h2',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',spark:'M12 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9ZM19 2v5m-2.5-2.5h5'
};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true"><path d="${icons[n]||icons.spark}"/></svg>`;
const nav=[['home','Accueil','home'],['path','Parcours','path'],['lab','Ateliers','lab'],['library','Lexique','book'],['progress','Progrès','progress']];
const link=(to,text,css='text')=>`<a class="${css}" href="#${to}">${text}</a>`;
const btn=(action,text,css='btn')=>`<button type="button" class="${css}" onclick="${esc(action)}">${text}</button>`;
const pill=t=>`<span class="pill">${t}</span>`;
const fold=(label,content)=>content?`<details><summary>${esc(label)}</summary><div>${content}</div></details>`:'';
const fr=(text,label='Voir la traduction')=>text?fold(label,esc(text)):'';
const say=(text,id='',label='Écouter',rate=1)=>`<button class="btn audio" type="button" data-text="${esc(text)}" data-id="${esc(id)}" onclick="speak(this,${rate})">${ic('audio')}${label}</button>`;
const meter=(i,n)=>`<div class="meter"><span style="width:${Math.min(100,i*100/(n||1))}%"></span></div>`;
const opt=(val,title,current)=>`<option value="${esc(val)}" ${val==current?'selected':''}>${esc(title)}</option>`;
const options=(list,i)=>list.map((x,j)=>opt(j,x,i)).join('');
const themes=(idx=S.field)=>options(fields.map(f=>f.name),idx);
const bar=(title,extra='')=>`<div class="between section"><h2>${title}</h2>${extra}</div>`;
const pageHead=(title,sub='',parent='',label='Retour')=>`${parent?link(parent,ic('back')+label,'back'):''}<div class="pagehead"><h1>${esc(title)}</h1>${sub?'<p>'+esc(sub)+'</p>':''}</div>`;
const tile=(ico,c)=>`<span class="tile color${c}">${ic(ico)}</span>`;
const line=(ico,n,t,s)=>`${tile(ico,n)}<span class="grow"><b>${esc(t)}</b><small>${esc(s)}</small></span>${ic('right')}`;
const rowLink=(target,ico,c,t,s)=>link(target,line(ico,c,t,s),'line');
const rowButton=(action,ico,c,t,s)=>btn(action,line(ico,c,t,s),'line');
function activity(){
 let start=-((new Date().getDay()+6)%7),dates=Array.from({length:7},(_,i)=>day(start+i)),num=dates.filter(k=>S.log[k]).length;
 return `<section class="panel week"><div class="between"><h2>${link('weekly','Ma semaine')}</h2>${link('weekly',ic('go')+'<span class="sr">Bilan hebdomadaire</span>','circle')}</div>
 <div class="days">${dates.map((d,i)=>`<div class="${S.log[d]?'studied ':''}${d===day()?'today':''}"><span>${'LMMJVSD'[i]}</span><b>${S.log[d]?ic('check'):Number(d.slice(-2))}</b></div>`).join('')}</div>
 <div class="between small"><span>Objectif hebdomadaire</span><b>${num} / ${S.goal} jours</b></div>${meter(num,S.goal)}
 <div class="between metrics">${link('review',ic('repeat')+'<span><b>'+(due().length+correctionQueue().length)+'</b> à revoir</span>','text')}${link('library/master',ic('star')+'<span><b>'+learned().length+'</b> acquis</span>','text')}</div></section>`
}
const studio=[
 ['coach','Coach local','Relecture et reformulation','pen'],
 ['immersion','Immersion du jour','Une écoute et un défi à relever','head'],
 ['business','Anglais professionnel','8 situations et 9 dossiers de gestion','bag'],
 ['teacher','Ma prof Léonie','Conversation avec ChatGPT et bilans','chat'],
 ['teacher/meeting','Anglais en situation réelle','7 simulations avec Léonie','target'],
 ['advanced','Parcours avancé','Défis de nuance et de précision · C1 et C2','book'],
 ['daily','Parler au quotidien','Réagir et relancer','mic'],['write','Rédaction','Écrire et améliorer un texte','pen'],
 ['listen','Écoute','Comprendre un message','head'],['sounds','Sons et rythme','Comparer ma voix et répéter en même temps','head'],['dialog','Conversation','Parler et progresser','chat'],['grammar','Grammaire','36 notions et révisions personnalisées','book'],['interview','Entretien','Simuler un recrutement','bag'],
 ['sort','Phrases','Remettre les mots en ordre','pen'],['verbs','Verbes',verbs.length+' verbes et leurs formes','cards'],['oral','Prononciation','Écouter et se réécouter','mic'],['dict','Dictée','Écrire ce que tu entends','head'],
 ['read','Lecture','Lire et comprendre','book'],['quiz','Quiz','Retrouver les bons mots','checklist'],['cards','Flashcards','Mémoriser avec des cartes','cards'],['review','Révisions','Retrouver tes difficultés','repeat']
];
function home(){
 const f=fields[S.field];
 const g=plannedSession(),resume=g===S.guided||g===S.paused[sessionId(g)],exam=!resume&&countDone(S.lv)===12&&!S.tests[S.lv];
 const l=lessons[g.unit],r=g.round;
 const done=!resume&&S.guided?.finished&&S.guided.date===day();
 const showPlan=g.jour&&!exam&&!done;
 const duration=showPlan?(g.jour.keys.length?'≈ 20 min':'≈ 15 min'):'10 à 15 min';
 const title=exam?'Bilan du niveau '+levels[S.lv]:done?'Séance terminée !':l.title;
 const date=new Intl.DateTimeFormat('fr-FR',{weekday:'long',month:'long',day:'numeric'}).format(new Date());
 const action=resume?'Reprendre ma séance':exam?'Passer le bilan':done?'Continuer à apprendre':'Commencer ma séance';
 let fieldIntro=f.id?f.scene:'Choisir un domaine';
 return `<div class="welcome between"><div><h1>Bonjour${S.name?', '+esc(S.name):''} !</h1><p class="date">${date}</p></div>
 <div class="rightlinks">${!S.placed?link('placement',ic('target')+'Évaluer mon niveau','text'):''}${link('settings',ic('bag')+f.name+ic('down'),'btn')}</div></div>
 ${planner.welcome()}
 <div class="topgrid"><section class="hero"><div class="heroCopy"><div class="eyebrow"><span></span>${exam?'Évaluation':done?'Objectif du jour atteint':'Séance du jour'}</div>
 <h2>${title}</h2><div class="row info">${ic('clock')} ${exam?'10 questions':duration} <em></em> ${levels[l.lv]} · ${exam?'Bilan':resume?(dayCorrections(g).length?'Révisions':'Activité '+(g.at+1)+' sur '+g.steps.length):done?'Pratique libre':r===2?'Consolidation':'Leçon '+(l.id%6+1)+' sur 6'}</div>
 ${btn(exam?'startExam()':'guided()',action+ic('go'),'btn mint')}</div></section>${activity()}${showPlan?programme(g):''}</div>
 ${!showPlan?speakingFinish(completedDay()):''}
 ${showPlan?priorityNotice(g):''}
 ${diagnosticPanel()}
 ${showPlan&&dayCorrections(g).length===correctionQueue().length?'':correctionLink(true)}
 ${bar('Ateliers de pratique',link('lab','Tous les ateliers'+ic('go')))}${studioCards(6)}${dailySuggestion()}
 <div class="lower"><section>${bar('Mon parcours',link('path','Voir le parcours'+ic('go')))}
 <div class="panel pad"><div class="row">${tile('path',1)}<div class="grow"><b>${levels[S.lv]} · ${levelNames[S.lv]}</b><small>${countDone(S.lv)} / 12 étapes validées</small></div>${link('path',ic('right')+'<span class="sr">Choisir une leçon</span>','circle')}</div>${meter(countDone(S.lv),12)}
 <p>${goals[S.lv]}.</p></div></section>
 <section>${bar('Anglais par domaine',link('fields','13 thèmes'+ic('go')))}
 <div class="panel list">${rowLink(f.id?'dialog/'+f.id:'fields','bag',3,fieldIntro,f.id?f.name:'Du quotidien au monde professionnel') }${rowLink('library/field','cards',0,'Vocabulaire ciblé',f.name)}</div></section></div>`
}
function pathView(i){
 let lv=limit(Number(i),levels.length,S.lv),n=countDone(lv);
 return pageHead('Mon parcours','Choisis un niveau à explorer ou fais le test d’orientation.')+`<div class="between wraprow">
 <div class="tabs">${levels.map((s,j)=>link('path/'+j,s+(S.tests[j]?' ✓':''),lv===j?'on':'')).join('')}</div>${link('placement','Évaluer mon niveau '+ic('go'))}</div>
 <section class="panel pad pathbox"><div class="between wraprow"><div><h2>${levels[lv]} · ${levelNames[lv]}</h2><p>${goals[lv]}.</p></div>
 ${lv===S.lv?pill('Niveau actuel'):btn('useLevel('+lv+')','Choisir ce niveau','btn primary')}</div>${meter(n,12)}<small>${n} / 12 étapes validées</small></section>
 <div class="panel list">${track(lv).map((l,i)=>`<div class="lesson"><div class="row grow"><span class="num">${i+1}</span><div><b>${l.title}</b><small>${l.topic}</small></div></div><div class="row">${[0,1].map(r=>btn('guided('+l.id+','+r+')',(S.done[l.id+'_'+r]?ic('check'):'')+(r?'Pratiquer':'Découvrir'),S.done[l.id+'_'+r]?'btn good':'btn')).join('')}</div></div>`).join('')}</div>
 <section class="panel pad"><h2>Bilan ${levels[lv]}</h2><p>Valide les deux étapes de chaque leçon avec au moins 70 % de bonnes réponses. Le bilan propose ensuite 10 questions. Avec 8 bonnes réponses, ${lv===levels.length-1?'tu passes en consolidation C2':'tu peux passer au niveau '+levels[lv+1]}.</p>
 ${n===12?btn('startExam('+lv+')',S.tests[lv]?'Refaire le bilan':'Passer le bilan','btn primary'):pill((12-n)+' étape(s) restante(s)')}
 <small>Ces repères servent à organiser tes séances. Ils ne certifient pas un niveau de langue.</small></section>${lv>=4?'<div class="panel list">'+rowLink('advanced/'+lv,'book',lv,'Parcours avancé · '+levels[lv],'Six situations pour passer de la règle à la pratique')+'</div>':''}${pausedList()}`
}
function useLevel(lv){
 if(S.lv!==lv){S.lv=lv;pauseGuided()}S.placed=true;save();go('home')
}
function settings(){
 return `<div class="narrow">${pageHead('Mon profil','Ces préférences restent sur cet appareil.','home','Accueil')}
 ${profilePanel()}
 <form class="panel pad stack" onsubmit="saveProfile(event)">
 <label>Prénom ou pseudo (facultatif)<input name="name" maxlength="25" value="${esc(S.name)}" autocomplete="off" placeholder="Ton prénom"></label>
 <label>Niveau de travail<select name="level">${options(levels.map((x,i)=>x+' · '+levelNames[i]),S.lv)}</select></label>
 ${link('placement','Je ne connais pas mon niveau '+ic('go'))}
 <label>Domaine de pratique<select name="field">${themes()}</select></label>
 ${planner.durationSelect()}
 <label>Objectif par semaine<select name="goal">${[3,5,7].map(g=>opt(g,g+' jours',S.goal)).join('')}</select></label>
 <small>Changer de niveau ou de domaine met la séance en pause. Retrouve-la dans Parcours.</small>
 <label class="row"><input type="checkbox" name="dark" style="width:auto" ${S.dark?'checked':''}> Mode sombre</label>
  <section class="voicePanel" id="audioPrefs">
 <h2>Voix et prononciation</h2>
 <label>Voix de lecture<select id="voice" name="voice" onchange="stopAudio()">${voiceOptions()}</select></label>
 <small>Les ${clipMap.size} extraits de la voix claire sont en anglais américain. Pour les nouveaux mots, les textes personnels et le C2, l’application privilégie une voix anglaise locale. Les voix de qualité améliorée sont proposées en premier parmi les voix locales disponibles.</small>
 <p lang="en">Hello, nice to meet you.</p>
 <div class="row wraprow">${say('Hello, nice to meet you.','','Tester la voix')}${say('Hello, nice to meet you.','','Au ralenti',.78)}</div>
 <label>Essayer un mot anglais<input id="voiceSample" lang="en" value="tempting" maxlength="100" autocomplete="off" autocapitalize="none" spellcheck="false" oninput="stopAudio()" onkeydown="if(event.key==='Enter'){event.preventDefault();$('samplePlay').click()}"></label>
 <div class="row wraprow"><button id="samplePlay" type="button" class="btn audio" onclick="testReading(this)">${ic('audio')}Tester un nouveau mot</button></div>
 <small>Ce test utilise la synthèse vocale, même si le mot a une piste intégrée. Le mot saisi reste hors de ton profil.</small>
 <small>Sur iPhone, active le mode sonnerie et monte le volume pendant la lecture. Essaie une voix locale britannique ou américaine si ton appareil la propose. Pour vérifier le fonctionnement hors ligne, refais le test en mode avion.</small>
 </section>
 <button class="btn primary">Enregistrer mes choix</button>
 <h2>Écoute hors connexion</h2><small>Les nouvelles pistes se chargent à la demande. Pour les écouter sans Internet, télécharge la voix claire une fois sur cet appareil, même si tu avais déjà enregistré l’ancienne voix.</small>
 ${audioLibrary.panel()}
 ${btn('downloadAudio(this)',ic('save')+'Télécharger les pistes · '+audioSize()+' Mo')}</form>${link('backup','Sauvegarde et confidentialité '+ic('go'))}</div>`
}
function progress(i){
 const period=[0,7,30,90].includes(Number(i))?Number(i):30;
 let dates=period?Array.from({length:period},(_,i)=>S.log[day(-i)]).filter(Boolean):Object.values(S.log),sum=k=>dates.reduce((a,d)=>a+d[k],0);
 let scores=badges.map(b=>[b,...dates.reduce(([a,c],d)=>[a+(d.scores[b]?.[0]||0),c+(d.scores[b]?.[1]||0)],[0,0])]);
 return pageHead('Mes progrès',period?'Les '+period+' derniers jours sur cet appareil.':'Toutes tes activités enregistrées.')+link('weekly','Bilan hebdomadaire '+ic('go'),'btn')+link('goals','Objectifs et bilans J+7 / J+30','btn')+planner.actions()+trendView(period)+`<div class="numbers">${[[dates.length,'Jours actifs'],[sum('sessions'),'Séances terminées'],[sum('talk'),'Réponses libres']].map(([n,t])=>'<div class="panel pad"><strong>'+n+'</strong><small>'+t+'</small></div>').join('')}</div>
 <div class="lower"><div><section class="panel pad"><h2>Mes résultats</h2>${scores.map(([b,n,t])=>`<div class="result"><div class="between"><b>${b}</b><span>${t?n+' / '+t+' · '+Math.round(n/t*100)+' %':'À découvrir'}</span></div>${meter(n,t)}</div>`).join('')}<small>Résultats des exercices corrigés, hors test d’orientation. L’oral libre reste en autoévaluation.</small></section></div><div>
 <div class="panel list">${rowLink('review','repeat',3,'À reprendre',due().length+' fiches dues · '+Object.keys(S.mistakes).length+' exercices à revoir')}${rowLink('library/master','star',1,'Mes acquis',learned().length+' fiches maîtrisées sur '+Object.keys(S.records).length+' travaillées depuis le début')}${rowLink('path','path',0,'Parcours '+levels[S.lv],countDone(S.lv)+' / 12 étapes validées')}${rowLink('backup','save',2,'Sauvegarde','Synchroniser le PC et l’iPhone, exporter ou importer')}</div>
 <div class="panel pad"><h2>Comment ça marche ?</h2><p>Une fiche réussie revient après 1, 3, 7, 14, 30 puis 60 jours. À partir de quatre réussites espacées, elle entre dans tes acquis. Une erreur la remet en révision.</p></div></div></div>`
}
function backupView(){
 if(stopSaving)return '<div class="narrow">'+pageHead('Sauvegarde','Récupération locale','progress','Mes progrès')+(invalidSelection===null?recoveryPanel():'')+profilePanel()+'</div>';
 return `<div class="narrow">${pageHead('Sauvegarde',window.epCloud?'Espace privé · compte connecté':'Vérifie la dernière sauvegarde de ton profil.','progress','Mes progrès')}
 ${profilePanel()}
 <section class="panel pad stack"><h2>État de la sauvegarde</h2><p id="capacityInfo"></p><strong role="status" id="capacityAlert"></strong></section>
 ${window.epCloud?window.epCloud.panel():progressSync.panel()}
 <section class="panel pad stack"><h2>Garder une copie</h2><p>Exporte tes données avant de changer d’appareil, d’effacer les données du navigateur ou de réinstaller l’application. Conserve le fichier JSON pour toi.</p>${btn('backup()',ic('save')+'Exporter mes données','btn primary')}<label>Importer une sauvegarde, y compris de la version précédente<input type="file" accept=".json,application/json" data-import="replace"></label>
 <label>Fusionner avec une autre copie du même profil<input type="file" accept=".json,application/json" data-import="merge"></label><small>Les nouvelles activités distinctes s’additionnent une seule fois. Pour les anciens totaux du même jour, seul le maximum est conservé. Les préférences locales restent prioritaires.</small>
 ${window.epCloud?'':'<label>Ouvrir une sauvegarde dans un nouveau profil<input type="file" accept=".json,application/json" data-import="separate"></label>'}
 <small>Si tu importes une copie de l’ancienne version, tes fiches et tes révisions sont reprises. Les enregistrements au micro restent temporaires et ne sont pas inclus.</small></section><section class="panel pad stack"><h2>Copies de secours locales</h2><p>La première modification de la journée garde une copie précédente. Un import garde aussi une copie avant remplacement. Ces copies restent dans ce navigateur. Exporte régulièrement un fichier à part.</p>${safetyControls()}${rescueLinks()}</section></div>`
}
let libQuery='',libFilter='',libCat='',libMax=24;
function toggleStar(id,el){
 const old=S.stars,on=old.includes(id);
 S.stars=on?old.filter(k=>k!==id):old.concat(id);
 if(!save()){S.stars=old;return toast('Favori non enregistré. Vérifie le stockage ou l’onglet actif.')}
 el.classList.toggle('saved',!on);el.setAttribute('aria-pressed',String(!on));
 if(libFilter==='star'&&page==='library')relist()
}
const fav=id=>`<button class="circle ${S.stars.includes(id)?'saved':''}" aria-label="Favori" aria-pressed="${S.stars.includes(id)}" onclick="toggleStar('${id}',this)">${ic('star')}</button>`;
function addWord(e){
 e.preventDefault();let f=new FormData(e.target),get=k=>String(f.get(k)).trim();
 if(!get('term')||!get('definition')||!get('example'))return toast('Complète les trois champs obligatoires.');
 S.custom.push({id:'u'+Date.now(),cat:'Personnel',term:get('term'),definition:get('definition'),definitionFr:get('definitionFr'),example:get('example'),exampleFr:get('exampleFr')});save();go('library/mine');toast('Fiche ajoutée.')
}
function addView(){return `<div class="narrow">${pageHead('Nouvelle fiche','','library','Lexique')}<form class="panel pad stack" onsubmit="addWord(event)">${[['term','Mot ou expression'],['definition','Définition anglaise'],['definitionFr','Définition française (facultatif)'],['example','Phrase en anglais'],['exampleFr','Traduction (facultatif)']].map(([k,t])=>`<label>${t}<input ${k.endsWith('Fr')?'':'required'} name="${k}" maxlength="${k==='term'?100:500}"></label>`).join('')}<button class="btn primary">Ajouter</button></form></div>`}
function domains(){
 return pageHead('Anglais par domaine','Choisis le thème de tes séances. Les autres situations restent accessibles dans les ateliers.','lab','Ateliers')+'<div class="domainlist">'+fields.map(f=>btn('useDomain('+f.id+')',line(f.id===S.field?'check':'bag',f.id%6,f.name,f.scene),'line panel '+(S.field===f.id?'selected':''))).join('')+'</div>'
}
function useDomain(i){if(S.field!==i)pauseGuided();S.field=i;save();go('home');toast('Thème sélectionné · '+fields[i].name)}
let page,part;
function go(to){
 if(location.hash==='#'+to)route();else location.hash=to;
}
function route(){
 if(pendingPractice)return blockedPractice();
 cancelLocalCoach();
 document.documentElement.classList.toggle('night',S.dark);
 stopAudio();clearMic();[page,part]=location.hash.slice(1).split('/');
 if(page!=='leonie')targetedCard=null;
 if(page!=='mission'||part!=='email')mailParts=[];
 if(!page)page='home';
 if(page==='home')progressSync.home();
 trackPractice();
 if(page==='run'&&!run&&S.guided&&(!S.guided.finished||(completedDay()&&S.guided.at===S.guided.steps.length))){
  try{if(sessionStorage.getItem(scopedKey('ep-resume'))==='yes'){const g=S.guided;run={...g,title:lessons[g.unit].title,parent:'home',type:'guided',errors:g.errors||[]}}}catch{}
 }
 if(page!=='run')resetPractice();
 const routes={goals:objectives.view,raf:()=>missionCatalogue('raf'),advanced:advancedView,coach:coachView,weekly:weeklyView,immersion:immersionView,mission:missionView,business:()=>missionCatalogue('business'),teacher:teacherView,sounds:soundsView,daily:dailyView,scene:sceneView,write:writingList,compose:composeView,notebook:journalView,home,path:pathView,lab:labs,library,settings,progress,backup:backupView,fields:domains,add:addView};
 const fn=Object.hasOwn(routes,page)?routes[page]:practiceView;
 let selected=page==='run'?run?.parent?.split('/')[0]:page;
 if(selected==='goals'||selected==='weekly'||selected==='skill'||selected==='notebook'||selected==='diagnostic')selected='progress';
 if(!['home','path','progress','library','backup','settings','add'].includes(selected))selected='lab';
 if(selected==='backup')selected='progress';if(selected==='add')selected='library';
 $('nav').innerHTML=nav.map(([p,t,ico])=>`<a href="#${p}" ${p===selected?'aria-current="page"':''}>${ic(ico)}${t}</a>`).join('');
 $('profile').innerHTML=themeButton()+link('settings','<b>'+levels[S.lv]+'</b>'+ic('down'),'level')+link('settings',(S.name?esc(Array.from(S.name)[0].toUpperCase()):ic('user'))+'<span class="sr">Mon profil</span>','avatar');
 if(!fullVocabulary&&!['home','backup','settings','lab','progress','path','goals','coach'].includes(page)){
  awaitingVocabulary=true;
  $('app').innerHTML='<section class="panel pad"><p role="status">Chargement des exemples du lexique… Si le réseau est interrompu, recharge la page une fois reconnecté.</p>'+link('home','Accueil')+'</section>';
  return
 }
 awaitingVocabulary=false;
 $('app').innerHTML=fn(part);if(page==='backup')updateCapacity();if(page==='teacher')prepareTeacher();if(page==='library')relist();window.epCloud?.paint();if($('bank'))tokens();
 document.title=($('app').querySelector('h1')?.textContent||'Accueil')+' · SivaProgress';window.scrollTo(0,0);$('app').focus({preventScroll:true});
 if(page==='settings')audioLibrary.inspect();
 if(page==='settings'&&part==='audio')$('audioPrefs')?.scrollIntoView()
}
function init(){
 readState();if(!window.epCloud)progressSync.init();window.addEventListener('hashchange',route);route();
 for(const event of ['click','input','visibilitychange'])document.addEventListener(event,()=>trackPractice(),true);
 if(window.speechSynthesis)window.speechSynthesis.addEventListener?.('voiceschanged',()=>{if($('voice'))$('voice').innerHTML=voiceOptions($('voice').value)});
 window.addEventListener('pageshow',event=>{if(event.persisted&&page==='home')route()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&page==='home')route()});
 if(!window.epCloud&&'serviceWorker'in navigator){
  const workers=navigator.serviceWorker,label=$('cacheState');
  let sequence=0;
  function check(){
   const worker=workers.controller,n=++sequence;
   label.textContent='cache v51 non confirmé';
   if(!worker?.postMessage)return;
   const channel=new MessageChannel();
   const timeout=setTimeout(()=>channel.port1.close(),30000);
   channel.port1.onmessage=event=>{
    clearTimeout(timeout);channel.port1.close();
    if(n!==sequence||worker!==workers.controller)return;
    const result=event.data;
    label.textContent=result?.cache==='english-progress-5101'&&result.complete===true?'cache v51 prêt':'cache incomplet · reconnecte-toi puis recharge'
   };
   worker.postMessage({type:'verify-core',repair:navigator.onLine!==false},[channel.port2])
  }
  workers.addEventListener('message',event=>{
   if(event.source!==workers.controller||event.data?.type!=='core-incomplete'||event.data.cache!=='english-progress-5101')return;
   ++sequence;
   label.textContent='cache incomplet · vérifie l’espace disponible puis recharge pour réessayer'
  });
  workers.addEventListener('controllerchange',check);
  window.addEventListener('online',check);window.addEventListener('offline',check);
  window.addEventListener('pageshow',check);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  workers.register('./sw.js',{updateViaCache:'none'}).then(()=>workers.ready).then(check).catch(check)
 }
}
