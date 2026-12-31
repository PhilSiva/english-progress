"use strict";
const planner=(()=>{
 const durations=[5,10,15,20];
 const specs={
  immersion:['listen',10],business:['speak',15,2],daily:['speak',5],interview:['speak',15],dialog:['speak',10],advanced:['read',20,4],
  teacher:['speak',20],'teacher/meeting':['speak',15],listen:['listen',5],sounds:['listen',5],oral:['speak',5],dict:['listen',10],
  grammar:['gap',10],write:['write',15],read:['read',5],sort:['write',5],coach:['write',5],quiz:['word',5],cards:['word',5],verbs:['gap',10],review:['word',10]
 };
 function preferences(to,from){
  if(to.minutes===undefined&&durations.includes(from.minutes))to.minutes=from.minutes;
  if(to.favouriteLabs===undefined&&Array.isArray(from.favouriteLabs))to.favouriteLabs=[...new Set(from.favouriteLabs.filter(k=>typeof k==='string'&&Object.hasOwn(specs,k)))];
 }
 function choice(title,id,values){
  return '<label>'+title+'<select id="'+id+'">'+values.map(([v,t])=>opt(v,t,'')).join('')+'</select></label>'
 }
 const durationSelect=()=>'<label>Temps disponible<select name="minutes" id="minutes">'+opt(0,'Sans rappel',S.minutes||0)+durations.map(n=>opt(n,n+' min',S.minutes)).join('')+'</select></label>';
 function welcome(){
  if(stopSaving||loadedProgress!=null||loadedLegacy!=null||S.profileId||S.placed||S.guided||Object.keys(S.log).length)return '';
  return '<section class="panel pad stack setup"><h2>Par où veux-tu commencer ?</h2><div class="planGrid"><label>Domaine de départ<select id="firstField">'+themes()+'</select></label>'+durationSelect()+
   '<label>Niveau de départ<select id="firstLevel">'+options(levels,S.lv)+'</select></label></div><div class="row wraprow">'+
   ['Débuter en A1','Choisir ce niveau','Passer le test'].map((t,i)=>'<button type="button" class="btn" data-begin="'+i+'">'+t+'</button>').join('')+'</div></section>'
 }
 function weakness(){
  const rows=skillRows(30).filter(r=>r.lv===S.lv);
  return skillList.filter(s=>!s.self).map(s=>({...s,...skillScore(rows.filter(r=>r.id===s.id))}))
   .filter(s=>s.ok<s.n).sort((a,b)=>a.pct-b.pct||b.n-a.n)[0]
 }
 function recommendation(){
  const w=weakness();
  return w?link(w.route,'À renforcer · '+w.name+' · '+w.ok+'/'+w.n+' sur les derniers exercices distincts','btn'):''
 }
 function actions(){
  const focus=weakness(),delay=objectives.stage(S.lv);
  const pending=Object.keys(S.mistakes).map(exerciseTopic).filter(Boolean).slice(0,3);
  const picks=[['home',S.guided&&!S.guided.finished?'Reprendre la séance':'Ouvrir le programme du jour'],
   [due().length||pending.length?'review':'grammar',due().length||pending.length?'Revoir les difficultés':'Pratiquer une notion'],
   delay.delay&&!delay.waiting?['mission/'+delay.id,'Reprendre le bilan J+'+delay.delay]:focus?[focus.route,'Renforcer · '+focus.name]:['goals/'+S.lv,'Essayer un transfert']];
  return '<section class="panel pad stack"><h2>Mes trois prochaines actions</h2>'+picks.map(([to,t],i)=>link(to,(i+1)+'. '+t)).join('')+
   (pending.length?'<small>À revoir · '+pending.map(p=>esc(p.title)).join(' · ')+'</small>':'')+'</section>'
 }
 function filters(){
  return recommendation()+'<div class="planGrid" id="studioFilters">'+
   choice('Niveau visé','studioLevel',[['','Tous'],...levels.map((l,i)=>[String(i),l])])+
   choice('Temps disponible','studioTime',[['','Sans limite'],...durations.map(n=>[n,n+' min maximum'])])+
   choice('Compétence','studioSkill',[['','Toutes'],...skillList.map(s=>[s.id,s.name])])+
   '<label><input type="checkbox" id="studioStars"> Mes favoris uniquement</label></div>'
 }
 function matches(key,lv,time,skill,star){
  const [target,n,min=0]=specs[key];
  return (lv===''||Number(lv)>=min)&&(!time||n<=Number(time))&&(!skill||skill===target)&&(!star||S.favouriteLabs?.includes(key))
 }
 function item(key,card){
  const [,minutes,min=0]=specs[key];
  return '<div class="studioChoice" data-lab="'+key+'">'+card+'<label><input type="checkbox" data-star="'+key+'" '+(S.favouriteLabs?.includes(key)?'checked':'')+'> Favori · '+minutes+' min · '+levels[min]+'–C2</label></div>'
 }
 function filter(){
  const q=norm($('studioSearch').value);
  let n=0;
  for(const el of document.querySelectorAll('[data-lab]')){
   el.hidden=!norm(el.querySelector('a').textContent).includes(q)||!matches(el.dataset.lab,$('studioLevel').value,$('studioTime').value,$('studioSkill').value,$('studioStars').checked);
   if(!el.hidden)n++
  }
  for(const section of document.querySelectorAll('.workshops section'))section.hidden=!section.querySelector('[data-lab]:not([hidden])');
  $('studioMatch').textContent=n?n+' atelier'+(n===1?'':'s'):'Aucun atelier trouvé. Élargis tes filtres.'
 }
 document.addEventListener('input',e=>{if(e.target?.id==='studioSearch')filter()});
 document.addEventListener('change',e=>{
  const el=e.target,key=el?.dataset?.star;
  if(key&&Object.hasOwn(specs,key)){
   const prev=S.favouriteLabs,set=new Set(prev);
   if(el.checked)set.add(key);else set.delete(key);
   S.favouriteLabs=[...set];
   if(!save()){if(prev)S.favouriteLabs=prev;else delete S.favouriteLabs;el.checked=!el.checked}
   filter()
  }else if(el?.closest?.('#studioFilters'))filter()
 });
 document.addEventListener('click',e=>{
  const start=e.target?.dataset?.begin;
  if(start===undefined||!welcome())return;
  const original=S;
  S=clean(S);S.lv=start==='1'?Number($('firstLevel').value):0;
  S.field=Number($('firstField').value);S.placed=start!=='2';
  const n=Number($('minutes').value);if(durations.includes(n))S.minutes=n;
  if(!save()){S=original;return}
  if(start==='2')go('placement');else route()
 });
 // La durée est un repère de travail actif, jamais un raccourci de validation.
 function timer(){
  if(!S.minutes||run?.type!=='guided')return '';
  const seconds=S.guided?(S.guided.activeSeconds||0):(S.time[day()]||0);
  return '<p id="pace" class="notice" role="status">'+(seconds>=S.minutes*60?
    'Objectif de temps atteint. Tu peux continuer ou enregistrer et quitter.':Math.floor(seconds/60)+' / '+S.minutes+' min actives sur cette tentative · estimation')+'</p>'
 }
 return {preferences,durationSelect,welcome,actions,filters,item,matches,weakness,timer,reset:()=>{previousAction=null}}
})();
