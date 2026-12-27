"use strict";
const workshopArt={
 head:'<path d="M15 35v-7a17 17 0 0134 0v7" fill="none" stroke-width="5"/><path d="M16 30h6v17h-5a6 6 0 01-6-6v-5a6 6 0 015-6Zm32 0h-6v17h5a6 6 0 006-6v-5a6 6 0 00-5-6Z"/><path d="M28 34v6m4-11v16m4-13v9" fill="none"/>',
 bag:'<rect x="24" y="12" width="16" height="13" rx="3" fill="none" stroke-width="4"/><rect x="10" y="20" width="44" height="29" rx="6"/><path d="M10 30q22 12 44 0V22H10Z" fill="#fff8e7"/><rect x="29" y="32" width="6" height="8" rx="2"/>',
 chat:'<path d="M20 22h27q8 0 8 9v9q0 6-7 6v7l-11-7H20Z"/><path d="M17 11h20q8 0 8 8v11q0 7-8 7h-9l-12 8v-8q-8 0-8-8V19q0-8 9-8Z" fill="#fffdf2"/><path d="M17 21h19m-19 7h11"/>',
 pen:'<g transform="rotate(9 30 32)"><rect x="15" y="10" width="32" height="42" rx="4" fill="#fffdf2"/><path d="M22 19h17m-17 6h12m-12 6h6"/><path d="M28 44l2-10 18-19 7 7-19 19Z"/><path d="M44 19l7 7"/></g>',
 book:'<path d="M8 17h49v33H8Z"/><path d="M32 47Q23 41 11 43V11q13-1 21 6 8-7 21-6v32q-12-2-21 4Z" fill="#fffdf2"/><path d="M32 17v30M17 20l9 2m-9 5 9 2m12-7 9-2m-9 9 9-2"/><path d="M42 11v13l4-3 4 2V10Z"/>',
 target:'<circle cx="30" cy="33" r="21"/><circle cx="30" cy="33" r="14" fill="#fffdf2"/><circle cx="30" cy="33" r="6"/><path d="M30 33 48 15m-6 6V12l9-7v9l8 1-8 7Z"/>',
 mic:'<g transform="rotate(15 32 32)"><rect x="23" y="7" width="18" height="30" rx="9"/><path d="M16 27v2a16 16 0 0032 0v-2M32 46v8m-9 0h18M24 18h7m-7 6h7" fill="none" stroke-width="3"/></g>'
};
function studioArt(icon,i){
 const art=workshopArt[icon]||workshopArt[['book','pen','target'][i%3]];
 return '<svg class="studioArt" viewBox="0 0 68 62" aria-hidden="true"><path fill="currentColor" opacity=".28" d="M8 19Q17 0 37 4T62 28Q66 56 35 57T8 19"/><g fill="currentColor" stroke="#183451" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+art+'</g><path d="M56 5v10m-5-5h10M7 43v7m-3-3h6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>'
}
function studioCards(max=studio.length,items=studio){
 return '<div class="studio">'+items.slice(0,max).map(([to,title,sub,ico])=>{
  const tone=studio.findIndex(s=>s[0]===to)%6;
  return link(to,'<div class="between">'+studioArt(ico,tone)+ic('right')+'</div><b>'+esc(title)+'</b><small>'+esc(sub)+'</small>','panel studioitem tone'+tone)
 }).join('')+'</div>'
}
function filterStudios(value){
 const query=norm(value);
 let n=0;
 for(const el of document.querySelectorAll('.workshops .studioitem')){
  el.hidden=!norm(el.textContent).includes(query);
  if(!el.hidden)n++
 }
 for(const section of document.querySelectorAll('.workshops section'))section.hidden=!section.querySelector('.studioitem:not([hidden])');
 $('studioMatch').textContent=n?n+' atelier'+(n===1?'':'s'):'Aucun atelier trouvé. Essaie un autre mot.'
}
function labs(){
 const groups=[['En situation',['immersion','business','daily','interview','dialog','advanced']],
  ['Avec Léonie',['teacher','teacher/meeting']],
  ['Écouter et parler',['listen','sounds','oral','dict']],
  ['Lire et écrire',['grammar','write','read','sort','coach']],
  ['Mémoriser et réviser',['quiz','cards','verbs','review']]];
 return pageHead('Ateliers','Choisis une compétence à travailler à ton rythme.')+
  '<div class="workshops"><div class="between wraprow"><input type="search" aria-label="Rechercher un atelier" placeholder="Rechercher un atelier…" oninput="filterStudios(this.value)"><small id="studioMatch" role="status">'+studio.length+' ateliers</small></div>'+
  groups.map(([title,keys])=>'<section>'+bar(title)+studioCards(studio.length,keys.map(key=>studio.find(s=>s[0]===key)).filter(Boolean))+'</section>').join('')+'</div>'+
  bar('Personnaliser ma pratique')+'<div class="panel list">'+rowLink('fields','bag',3,'Explorer les 13 thèmes',fields[S.field].name)+rowLink('placement','target',1,'Test d’orientation','8 à 48 questions, de A1 à C2')+'</div>'
}
function themeButton(){
 return '<button class="circle themeSwitch" type="button" onclick="switchTheme(this)" aria-label="Mode sombre" aria-pressed="'+S.dark+'">'+ic(S.dark?'sun':'moon')+'</button>'
}
function switchTheme(button){
 const old=S.dark;
 S.dark=!old;
 if(!save()){S.dark=old;return toast('Le thème n’a pas pu être enregistré.')}
 document.documentElement.classList.toggle('night',S.dark);
 button.setAttribute('aria-pressed',String(S.dark));button.innerHTML=ic(S.dark?'sun':'moon');
 const choice=document.querySelector('input[name=dark]');if(choice)choice.checked=S.dark
}
icons.moon='M20 15a9 9 0 0 1-11-12A9.3 9.3 0 1 0 20 15Z';
icons.sun='M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2';
