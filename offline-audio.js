"use strict";
const audioLibrary=(()=>{
 const mb=n=>(n/1e6).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Mo';
 let busy=false,cancel=false,revision=0;
 function plan(value){
  if(value==='all')return packSizes.map((_,i)=>i);
  const lv=Number(value);
  const phrases=lessons.filter(l=>l.lv===lv).flatMap(l=>[l.text,l.model,...l.gaps.map(g=>g.example)]);
  const cards=vocabularyByLevel[lv]||[];
  return [...new Set([...phrases,...cards.map(w=>w.example),...cards.map(w=>w.term)]
    .map(t=>clipMap.get(t)?.[0]).filter(Number.isInteger))]
 }
 function panel(){
  return '<label>Voix claire à conserver<select id="audioScope"><option value="all">Toutes les pistes</option>'+
   levels.map((l,i)=>opt(i,l+(plan(i).length?' · pistes disponibles':' · voix locale uniquement'),-1)).join('')+'</select></label>'+
   '<small>Les lots peuvent couvrir plusieurs niveaux. La reprise conserve les lots complets. Une interruption reprend au début du lot en cours.</small>'+
   '<p id="audioSpace" role="status"></p><progress id="audioBytes" aria-label="Octets enregistrés" value="0" max="1"></progress>'+
   '<button type="button" class="btn" id="pauseAudio" hidden>Mettre en pause après ce lot</button>'+
   '<button type="button" class="btn" id="keepAudio">Télécharger ou reprendre la sélection</button>'+
   fold('Comparer les voix locales US et UK · B1 à C2',[
    'Could you follow up on this request?', 'We need to account for the shortfall.',
    'The evidence falls short of what we expected.', 'That conclusion is open to interpretation.'
   ].map((s,i)=>'<p lang="en">'+levels[i+2]+' · '+s+'</p><div class="row wraprow">'+
    ['US','GB'].map(k=>'<button type="button" class="btn audio" data-accent="'+k+'" data-text="'+esc(s)+'">'+(k==='GB'?'UK':k)+'</button>').join('')+'</div>').join('')+
    '<small>Voix locales installées uniquement. La réécoute ne mesure pas ton accent.</small>')
 }
 const bytes=list=>list.reduce((total,i)=>total+packSizes[i],0);
 async function inspect(){
  const rev=++revision,selector=$('audioScope'),status=$('audioSpace'),meter=$('audioBytes'),go=$('keepAudio');
  if(!selector||busy)return;
  const list=plan(selector.value),total=bytes(list);
  go.disabled=true;meter.max=total||1;meter.value=0;
  if(!total){status.textContent='Aucun extrait intégré pour ce niveau. Essaie une voix locale.';return}
  status.textContent='Vérification des lots…';
  let saved=0,space='';
  try{
   const cache=await caches.open(clipsCache);
   for(const i of list){
    if(rev!==revision)return;
    const item=await cache.match(packPath(i));
    if(item&&(await item.arrayBuffer()).byteLength===packSizes[i])saved+=packSizes[i]
   }
   try{
    const est=await navigator.storage.estimate();
    if(Number.isFinite(est.quota-est.usage))space=' · Espace disponible estimé pour ce site '+mb(est.quota-est.usage)
   }catch{}
  }catch{space=' · Cache indisponible ou incomplet'}
  if(rev!==revision)return;
  meter.value=saved;
  status.textContent=mb(saved)+' sur '+mb(total)+' enregistrés · Reste '+mb(total-saved)+space;
  go.disabled=saved===total
 }
 async function download(button,value){
  if(busy)return;
  const list=plan(value);
  if(!list.length)return;
  const original=button.textContent,selector=$('audioScope'),pause=$('pauseAudio'),meter=$('audioBytes');
  busy=true;cancel=false;revision++;
  button.disabled=true;selector.disabled=true;pause.hidden=false;
  const total=bytes(list);meter.max=total;meter.value=0;
  try{
   let done=0;
   for(const i of list){
    if(cancel||!button.isConnected)break;
    await loadPack(i,true);done+=packSizes[i];
    meter.value=done;button.textContent=mb(done)+' / '+mb(total);
    if($('audioSpace'))$('audioSpace').textContent='Enregistré · '+button.textContent
   }
   if(done===total){
    button.textContent=value==='all'?clipMap.size+' pistes enregistrées sur cet appareil':'Sélection enregistrée';
    toast('Pistes disponibles hors connexion.')
   }else{button.textContent=original;toast('Téléchargement en pause.')}
  }catch{button.textContent=original;toast('Vérifie la connexion et l’espace libre, puis reprends les lots manquants.')}
  finally{
   busy=false;button.disabled=false;selector.disabled=false;pause.hidden=true;
   if(button.id==='keepAudio')button.textContent=original;
   inspect()
  }
 }
 document.addEventListener('change',e=>{if(e.target?.id==='audioScope')inspect()});
 document.addEventListener('click',e=>{
  const el=e.target;
  if(el?.id==='pauseAudio')cancel=true;
  if(el?.id==='keepAudio')download(el,$('audioScope').value);
  if(['GB','US'].includes(el?.dataset?.accent)){
   const id='local-'+el.dataset.accent;
   if(!readingVoice(id,deviceChoices()))return toast('Cette voix locale n’est pas installée.');
   speak(el,1,id)
  }
 });
 return {panel,plan,inspect,download}
})();
