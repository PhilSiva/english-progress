"use strict";
// Chargé après les fiches historiques, avant les index des compétences.
const vocabularyTypes={word:'Mot',expression:'Expression',particle:'Verbe à particule'};
for(const [num,term,lv,kind,domain] of vocabularyIndex){
 const field=domain===0&&kind==='word'?undefined:domain;
 words.push({id:'v38_'+num,term,lv,kind,field,cat:field===undefined?'Vocabulaire courant':fields[field].name})
}
const vocabularyById=new Map(words.map(w=>[w.id,w]));
const vocabularyByLevel=levels.map((_,lv)=>words.filter(w=>w.lv===lv));
const vocabularyKind=w=>w.kind||(w.cat==='Phrasal verbs'?'particle':/\s/.test(w.term)?'expression':'word');
const vocabularyNear=w=>w.id.startsWith('u')?'':vocabularySynonyms.get(w.term.toLowerCase())||'';
const vocabularySearch=new WeakMap();
let fullVocabulary=false,awaitingVocabulary=false;
function fillVocabulary(){
 if(vocabularyDetails.length!==vocabularyIndex.length)throw Error('lexique incomplet');
 for(const [num,definitionFr,example,exampleFr,credit,pos] of vocabularyDetails){
  const w=vocabularyById.get('v38_'+num);
  if(!w||example.slice(pos,pos+w.term.length).toLowerCase()!==w.term.toLowerCase())throw Error('index lexique');
  const definition=example.slice(0,pos)+'___'+example.slice(pos+w.term.length);
  Object.assign(w,{definition,definitionFr,example,exampleFr,credit,pos})
 }
 fullVocabulary=true;
 if(awaitingVocabulary){awaitingVocabulary=false;route()}
 else if(typeof page!=='undefined'&&page==='settings')audioLibrary.inspect()
}
// Les tests sans navigateur exécutent les scripts dans l’ordre du fichier HTML.
if(typeof vocabularyDetails!=='undefined')fillVocabulary();
function vocabularyText(w){
 if(!vocabularySearch.has(w))vocabularySearch.set(w,norm([w.term,vocabularyNear(w),w.definition,w.definitionFr,w.example,w.exampleFr].join(' ')));
 return vocabularySearch.get(w)
}
function vocabularySource(w){
 if(!w?.credit)return '';
 const [en,author,frId,translator]=w.credit;
 const ref=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(title)+'</a>';
 const sentence=(id,name)=>ref('https://tatoeba.org/fr/sentences/show/'+encodeURIComponent(id),name+' #'+id);
 return fold('Sources de l’exemple','Tatoeba · '+sentence(en,author)+' / '+sentence(frId,translator)+' · '+ref('https://www.manythings.org/anki/','ManyThings')+' · '+ref('https://creativecommons.org/licenses/by/2.0/fr/','CC BY 2.0 FR'))
}
function meaning(w){
 const gloss=lexicalSense(w);
 const sense=gloss?'<p lang="en">'+esc(gloss)+'</p>':'<small>Sens à déduire du contexte</small>';
 const near=vocabularyNear(w);
 const example=w.kind?esc(w.example.slice(0,w.pos))+'<strong>'+esc(w.example.slice(w.pos,w.pos+w.term.length))+'</strong>'+esc(w.example.slice(w.pos+w.term.length)):esc(w.example);
 return sense+(near?'<p>Sens proche · <b lang="en">'+esc(near)+'</b> · selon le contexte</p>':'')+
  '<div class="example"><div lang="en">'+example+'</div>'+say(w.example,'','Écouter la phrase')+'</div>'+
  (S.hideFrench?'':fr(w.definitionFr,'Sens en français')+fr(w.exampleFr,'Traduction de l’exemple'))+vocabularySource(w)
}
// Les fiches du corpus qui partagent une phrase à trou fournissent des variantes attestées.
const clozeGroups=new Map();
function clozeAnswers(w){
 if(!w?.kind||!fullVocabulary)return [];
 if(!clozeGroups.size)for(const card of words){
  if(!card.kind)continue;
  const frame=card.definition.toLowerCase().replace(/\s+/g,' ').trim();
  if(!clozeGroups.has(frame))clozeGroups.set(frame,[]);
  clozeGroups.get(frame).push(card.term)
 }
 return clozeGroups.get(w.definition.toLowerCase().replace(/\s+/g,' ').trim())||[]
}
function vocabularyChoices(w,audio){
 const excluded=new Set([norm(w.term),norm(vocabularyNear(w))]),meaningFr=norm(w.definitionFr||'');
 const opts=[w.term];
 const pool=audio?words.filter(a=>clipMap.has(a.term)):vocabularyByLevel[w.lv]||words;
 const take=list=>{
  const remaining=[...list];
  while(remaining.length){
   const index=Math.floor(Math.random()*remaining.length),a=remaining[index];
   remaining[index]=remaining.at(-1);remaining.pop();
   const term=norm(a.term);
   if(excluded.has(term)||norm(vocabularyNear(a))===norm(w.term)||meaningFr&&norm(a.definitionFr)===meaningFr)continue;
   opts.push(a.term);excluded.add(term);
   if(opts.length===4)break
  }
 };
 take(pool);
 if(opts.length<4)take(words);
 return opts
}

let libKind='',libLevel='',libDomain='';
function filteredWords(){
 const query=norm(libQuery),now=Date.now(),stars=new Set(S.stars);
 const set=all().filter(w=>{
  if(libCat&&w.cat!==libCat||libLevel&&levels[w.lv]!==libLevel)return false;
  if(libDomain&&String(w.field??'general')!==libDomain)return false;
  if(libKind&&(libKind==='near'?!vocabularyNear(w):vocabularyKind(w)!==libKind))return false;
  const record=S.records[w.id];
  if(libFilter==='extra'&&!w.id.startsWith('v38_')||libFilter==='field'&&w.field!==S.field||libFilter==='star'&&!stars.has(w.id)||
     libFilter==='master'&&!(record?.stage>=4)||libFilter==='mine'&&!w.id.startsWith('u')||
     libFilter==='new'&&record||libFilter==='due'&&!(record?.due<=now))return false;
  return !query||vocabularyText(w).includes(query)
 });
 if(!query)return set;
 const exact=[],similar=[],other=[];
 for(const w of set){
  if(norm(w.term)===query)exact.push(w);
  else if(norm(vocabularyNear(w))===query||norm(w.definitionFr||'')===query)similar.push(w);
  else other.push(w)
 }
 return exact.concat(similar,other)
}
function vocabularySeries(set){
 const now=Date.now(),query=norm(libQuery),rank=w=>{
  const r=S.records[w.id];
  if(r?.due<=now)return -1;
  if(query&&norm(w.term)===query)return 0;
  if(r)return 100;
  const lv=w.lv??S.lv;
  return 1+(lv>S.lv?30:0)+Math.abs(S.lv-lv)*3+(w.field===S.field?0:w.field==null?1:2)
 };
 // Varier les phrases à compléter à priorité égale, sans déplacer les révisions.
 const frames=new Map();
 return set.map(w=>{
  const priority=rank(w),key=priority+'|'+w.definition;
  const repeat=w.kind&&priority>0?frames.get(key)||0:0;
  if(w.kind)frames.set(key,repeat+1);
  return {w,priority,repeat,date:S.records[w.id]?.due||0}
 }).sort((a,b)=>a.priority-b.priority||a.date-b.date||a.repeat-b.repeat).slice(0,10).map(item=>item.w)
}
function vocabularyDrill(mode){
 const set=filteredWords(),series=mode==='all'?set:vocabularySeries(set);
 drill(series.map(w=>(mode==='quiz'?'word:':'card:')+w.id),mode==='quiz'?'Quiz du lexique':'Mes fiches','library')
}
function library(i){
 libFilter=levels.includes(i)?'':i||'';libLevel=levels.includes(i)?i:'';
 libKind=libDomain=libCat=libQuery='';libMax=24;
 const select=(label,key,list,current='')=>'<select aria-label="'+label+'" data-filter="'+key+'">'+list.map(([v,t])=>opt(v,t,current)).join('')+'</select>';
 const categories=[...new Set(all().map(w=>w.cat))].sort((a,b)=>a.localeCompare(b,'fr'));
 return pageHead('Mon lexique',words.length.toLocaleString('fr-FR')+' mots et expressions · '+learned().length+' acquis · '+due().length+' à revoir')+
  '<label><input type="checkbox" id="hideFrench" '+(S.hideFrench?'checked':'')+'> Masquer le français des fiches et du quiz de vocabulaire</label>'+
  '<div class="filters vocabularyFilters"><input type="search" aria-label="Recherche" placeholder="Mot, synonyme ou phrase en anglais ou en français…" id="lexiconSearch">'+
  select('Sélection','libFilter',[['','Tout le lexique'],['extra','Nouvelles fiches'],['field',fields[S.field].name],['due','À revoir'],['new','À découvrir'],['star','Favoris'],['mine','Mes ajouts'],['master','Mes acquis']],libFilter)+
  select('Niveau','libLevel',[['','Tous niveaux'],...levels.map(l=>[l,l])],libLevel)+
  select('Type de fiche','libKind',[['','Tous les types'],['word','Mots'],['expression','Expressions'],['particle','Verbes à particule'],['near','Avec synonyme']])+
  select('Thème','libDomain',[['','Thème'],['general','Sans thème'],...fields.map(f=>[String(f.id),f.name])])+
  select('Catégorie','libCat',[['','Catégorie'],...categories.map(c=>[c,c])])+'</div>'+
  '<div class="between section wraprow"><b id="match" role="status"></b>'+link('add',ic('plus')+'Ajouter une fiche','text')+'</div>'+
  '<section id="deck" class="panel pad vocabularyDeck"><div><h2 id="seriesSize"></h2><small>Révisions dues en premier, puis découvertes selon ton niveau et ton thème. Les niveaux sont indicatifs.</small></div>'+
  '<div class="row wraprow">'+btn("vocabularyDrill('cards')",'Flashcards','btn primary')+btn("vocabularyDrill('quiz')",'Quiz')+
  '<button class="text" id="allCards" onclick="vocabularyDrill(\'all\')">Toutes les cartes</button></div></section>'+
  '<div id="results"></div><button class="btn" id="more" data-more="lexicon">Afficher plus</button>'
}
function relist(){
 const set=filteredWords(),count=n=>n+(n===1?' fiche':' fiches');
 $('match').textContent=count(set.length);$('deck').hidden=!set.length;
 $('seriesSize').textContent='Série de '+count(Math.min(set.length,10));$('allCards').hidden=set.length<=10;
 $('results').innerHTML=set.length?set.slice(0,libMax).map(w=>
  `<article class="panel pad"><div class="between">${pill(esc((levels[w.lv]?levels[w.lv]+' · ':'')+w.cat))}${fav(w.id)}</div><h2 lang="en">${esc(w.term)}</h2><small>${vocabularyTypes[vocabularyKind(w)]}</small>${meaning(w)}${say(w.term,w.id,'Écouter le mot')}</article>`
 ).join(''):'<p>Aucune fiche dans cette sélection. Essaie un autre filtre.</p>';
 $('more').hidden=set.length<=libMax
}

document.addEventListener('input',event=>{
 if(event.target?.id==='lexiconSearch'){libQuery=event.target.value;libMax=24;relist()}
});
document.addEventListener('click',event=>{
 if(event.target?.dataset?.more==='lexicon'){libMax+=24;relist()}
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el?.dataset?.filter){
  switch(el.dataset.filter){
   case 'libFilter':libFilter=el.value;break;
   case 'libLevel':libLevel=el.value;break;
   case 'libKind':libKind=el.value;break;
   case 'libDomain':libDomain=el.value;break;
   case 'libCat':libCat=el.value;break;
   default:return
  }
  libMax=24;relist();return
 }
 if(el?.id!=='hideFrench')return;
 const old=S.hideFrench;
 S.hideFrench=el.checked;
 if(!save()){
  if(old===undefined)delete S.hideFrench;else S.hideFrench=old;
  el.checked=!!old;return
 }
 relist()
});
