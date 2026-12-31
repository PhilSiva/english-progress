const CACHE='english-progress-5101';
const CORE=['./','./index.html','./words.js','./course.js?v=17','./tracks.js?v=16','./sounds.js?v=16','./activity.js?v=50','./profiles.js?v=49','./storage.js?v=49','./engine.js?v=49','./app.js?v=5101','./practice.js?v=51','./coach.js?v=50','./advanced.js?v=20','./learning.js?v=50','./everyday.js?v=46','./vocabulary-index.js?v=48','./vocabulary-data.js?v=48','./vocabulary.js?v=49','./pronunciation.js?v=37','./workshop.js?v=33','./corrections.js?v=33','./teacher.js?v=45','./today.js?v=39','./skills.js?v=51','./diagnostic.js?v=51','./priorities.js?v=33','./simulations.js?v=45','./grammar-data.js?v=39','./grammar.js?v=39','./missions.js?v=5101','./immersion.js?v=41','./weekly.js?v=42','./design.js?v=48','./local-coach.js?v=50','./advanced-practice.js?v=51','./sync.js?v=51','./manifest.json?v=45','./style.css?v=48','./senses.js?v=50','./fieldwork.js?v=49','./objectives.js?v=50','./planning.js?v=49','./offline-audio.js?v=48','./london.svg','./icon.svg?v=45','./apple-touch-icon.png?v=45','./icon-192.png?v=45','./icon-512.png?v=45','./DMSans_400Regular.ttf','./DMSans_700Bold.ttf'];
const DIGESTS={"./":"2d2d59b48a3e9cc89b66e0b1545191506de62644086c3be5b18c96f1c52a9c90","./index.html":"2d2d59b48a3e9cc89b66e0b1545191506de62644086c3be5b18c96f1c52a9c90","./words.js":"c33e93a34b88b24800e937000384ed6e75044f994a7dee27b2671f316a853c1e","./course.js?v=17":"4664385ca877b6cebb3de7a778c90a2ce3d4f0c54f7b5ee8e69da5fe1f0b6219","./tracks.js?v=16":"deffc6814e1cf249578fc468f38f50dea9f7c87b6c6ec3efb5b380a93b045199","./sounds.js?v=16":"51392ba0259343aa11bb7562c36acb6b8d0378b23adfd120f7b0d966954d733a","./activity.js?v=50":"d175a878e00ba6490a22a0f71c76bb4702a0cbc17043a1123dd1562d5a5e9107","./profiles.js?v=49":"1e47c83160af3f1eb84e72b083562347b2af85f2223facd41def74885c91318a","./storage.js?v=49":"1b2a2c31cc731d61fad659e2d0039692b3ab7b297076fdd9a119da8d2bc60ab9","./engine.js?v=49":"2a3fb3dfd6a4da89b3d1120ca90aa724a78835702fa48cf688feda0d442be3dd","./app.js?v=5101":"7e7565011030acb5af59ddc48a255f6a8a2f4d587e525bba0475a146980bd048","./practice.js?v=51":"a0ce280f7ca58767c6b8986ce86382fc9484c239477a73cd386acf4f74f0c6e5","./coach.js?v=50":"08d460b4b3bede1bcf658788da90579b23e645f60835a4aace8f4ca27b995808","./advanced.js?v=20":"bb2593cd52427bdeb2ae1893470b275a15595aa7c1b40d40f8648fe470e65568","./learning.js?v=50":"2a7703d051d7e5695426bc651d8046c580359d70d5998fa1637f66df944b86c1","./everyday.js?v=46":"ab6966e159ac4bcd0432259a7556960b28cf7421273c42cdc07cff3b53a57924","./vocabulary-index.js?v=48":"5c6ef7e5ba93df22c03302dac225151263b0304f3c07b8b27919e3db228faaa4","./vocabulary-data.js?v=48":"7e196bc2984c7239b6cba004d8ae097ce6a1ee0dc098736395e4a0aeb11cf85a","./vocabulary.js?v=49":"b577ca0944815e3b9cfe62dbac366b6451afff672767d6d05da3cb57f3b8a4ca","./pronunciation.js?v=37":"56a67e9caf784fb51f6b5696121677aa598b133676603bdb3cfb7aa6c23880dd","./workshop.js?v=33":"a786f5c69208f3b85c548e34bc7b33c3f178e57f045f7deda72acb5a091086eb","./corrections.js?v=33":"168f82ecab5f157f80e92e9c51f5c22317cffb121a7ae86a4db9109e98b29e11","./teacher.js?v=45":"aec73078d2587815c839906471ca3d0fec571eec4e7c93138fb26b72f6ccb6a2","./today.js?v=39":"f6cc6727e7c213ed3c53da5b3bfcbe130280826bc51a5bb4d119307f087fba6e","./skills.js?v=51":"82e74f653fc148da5b6bc017c460048e5c52635dce2afb96e52a8f538058944a","./diagnostic.js?v=51":"1380c3f2b504be44f8522b11a08ced1706f82bcf85281a1c80a02991d9071a9a","./priorities.js?v=33":"bb3e18800af25c274df406b919cda06a817b16fd3bae5900346709f77b5f444f","./simulations.js?v=45":"214ec691816ea532c81c7bb8b94ae9a2fab25d89910d01ce17950d705a62dbba","./grammar-data.js?v=39":"9e7a2b61627ae3cd5f44d79f9ec037b529a71629d8d512287172c5133b73a441","./grammar.js?v=39":"006289a818f268abbb0e991f4d1021c6d13fd3808ecafe9ded809be730a53aed","./missions.js?v=5101":"08eb9540c4846d996e37fdfb0f816175fb0d21b2fb2e1959ae050f56b18778fd","./immersion.js?v=41":"09c796781ad5741194ee2f10a907c061b6ecefd074b90c4496868b5cde965356","./weekly.js?v=42":"be99e05eb31dba30960f6cafd5bd672087d4903d6ec9d073280d8226e307561b","./design.js?v=48":"02cfc1880ac0d4a9002bfdb870e04b1db33bcd8404df7b3454dc49c4dd396fe8","./local-coach.js?v=50":"c1cf115c03c07f688b1b6801839995930c870749d4b6ee9885934254e7f4fa26","./advanced-practice.js?v=51":"31522b5c3bb485df7562dcc36f30420057b72c36b275d08f2c062f632f204413","./sync.js?v=51":"c44ffd6b5ded0dd90a42b6fa9c93adedc01ec24199f0286cb9102a911693eec0","./manifest.json?v=45":"c30e9935476d4574e19f5dd0d713885c32ebed119fea6f58b072ae8246b10d2b","./style.css?v=48":"2b96d2f8eff0e8ef7cae95fda84faa9c3d25a0997b7ef70ae3d92855bbb6b22c","./senses.js?v=50":"34ac16f5988819456a80c58802894a94b0b672772c0475c6bf9825cf7d684ca1","./fieldwork.js?v=49":"a2b1536db8bc92b74b4c621bfc209714b38127c764628095b0841a528cf055f3","./objectives.js?v=50":"105b6944aabfe6048041a6f5dcde5fb8ce2dceae06f6703965425f0dbf036a6a","./planning.js?v=49":"efa4b745df62fbd90f47a0fc3d9d27c300d542a896a0e128266045c9c7ef0ee0","./offline-audio.js?v=48":"99695be86ddc8fef8bdf4828195fc4b12681508bf0e4f650827e6880e4e39929","./london.svg":"72f13af81ab77ad15213f1b06d868bc3dbe372198ac295f8b91bd4af79270632","./icon.svg?v=45":"31b4767612cad8a4a17aee2334635dfbc4119a68730851c3dab3d15b036923ab","./apple-touch-icon.png?v=45":"57e4deddac342bc135b8e7fcf6915362fb36f3a265ba19a9047b2f0369cc72ae","./icon-192.png?v=45":"fb808e81f0501f22eb7c11a2686b6f9be96e9ac849de159fd5c51cf12d38df71","./icon-512.png?v=45":"442aebfaa4fdd12ea0c4638580adcec6aa52ea831826a6473e8f76456d76fb2a","./DMSans_400Regular.ttf":"20ccb90498d8ca511bb0be31a74eccd5f29fbe1161852ef72781b703929e98ec","./DMSans_700Bold.ttf":"3764a2ce62fa95596c3315c1a0ca379e7cf827ed397c97fc036925b9b20b74dc"};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 let c=await caches.open(CACHE);
 await c.addAll(CORE.map(url=>new Request(url,{cache:'reload'})));

 if(!await verifyCore(c,false))throw Error('Cache incomplet');
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 if(!await verifyCore(await caches.open(CACHE),false))throw Error('Cache incomplet');
 // Ne retirer que les coquilles vides. Préserver le dernier cache utilisable.
 for(const name of await caches.keys())if(/^english-progress-\d+$/.test(name)&&name!==CACHE){
  const previous=await caches.open(name);
  if(previous.keys&&!(await previous.keys()).length)await caches.delete(name)
 }
 await self.clients.claim()
})()));
async function intact(url,response){
 if(!response||!response.ok||response.redirected)return false;
 const bytes=await response.clone().arrayBuffer();
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')===DIGESTS[url]
}
async function refill(cache,url){
 const response=await fetch(new Request(url,{cache:'reload'}));
 if(!await intact(url,response))throw Error('Ressource incompatible');
 // Une panne de stockage n'invalide pas une réponse réseau vérifiée.
 try{await cache.put(url,response.clone())}catch{
  try{
   for(const client of await self.clients.matchAll({type:'window'}))
    client.postMessage({type:'core-incomplete',cache:CACHE})
  }catch{}
 }
 return response
}
async function verifyCore(cache,repair){
 const checks=await Promise.all(CORE.map(async url=>{
  try{
   if(await intact(url,await cache.match(url)))return true;
   if(!repair)return false;
   await refill(cache,url);
   return await intact(url,await cache.match(url))
  }catch{return false}
 }));
 return checks.every(Boolean)
}
self.addEventListener('message',event=>{
 if(event.data?.type!=='verify-core'||!event.ports[0])return;
 event.waitUntil((async()=>{
  let complete=false;
  try{complete=await verifyCore(await caches.open(CACHE),event.data.repair)}catch{}
  event.ports[0].postMessage({cache:CACHE,complete})
 })())
});
// Keep the audio index identical to the reader and accept only known clip locations.
importScripts('./sounds.js?v=16');
const fragments=new Set([...clipMap.values()].map(loc=>loc.join('-')));
const direct=[...directFiles.keys()].map(text=>clipMap.get(text));
async function fragment(loc,cacheOnly=false){
 if(!loc||!fragments.has(loc))return;
 const [i,offset,size]=loc.split('-').map(Number);
 const path='./ep-clear-pack-'+i+'.bin';
 let data,c;
 try{
  c=await caches.open('ep-clarity-v1');
  data=await (await c.match(path))?.arrayBuffer()
 }catch{}
 if(data?.byteLength!==packSizes[i]){
  if(cacheOnly)return;
  const res=await fetch(path);
  if(!res.ok)return;
  data=await res.arrayBuffer();
  if(data.byteLength!==packSizes[i])return;
  try{await c?.put(path,new Response(data))}catch{}
 }
 return new Response(data.slice(offset,offset+size),{headers:{'Content-Type':'audio/mpeg','Content-Length':String(size),'Accept-Ranges':'bytes'}})
}
async function media(request){
 const file=new URL(request.url).pathname.split('/').pop();
 const loc=file.match(/^ep-clear-clip-(\d+-\d+-\d+)\.mp3$/)?.[1];
 const index=file.match(/^ep-clear-(\d+)\.mp3$/)?.[1];
 let response,cache;
 if(loc)response=await fragment(loc);
 else{
  try{cache=await caches.open(CACHE);response=await cache.match(request.url)}catch{}
  const key=direct[index]?.join('-');
  if(!response&&key)response=await fragment(key,true);
  if(!response){
   try{
    response=await fetch(request.url);
    if(response.status===200&&(!key||Number(response.headers.get('content-length'))===direct[index][2])){
     try{await cache?.put(request.url,response.clone())}catch{}
    }
   }catch{}
   if(!response?.ok&&key)response=await fragment(key)
  }
 }
 if(!response)return Response.error();
 let range=request.headers.get('range');
 if(!range||!response.ok)return response;
 const data=await response.arrayBuffer(),length=data.byteLength,match=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!match||(!match[1]&&!match[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
 let start=match[1]?Number(match[1]):Math.max(0,length-Number(match[2])),end=match[1]&&match[2]?Math.min(Number(match[2]),length-1):length-1;
 if(start>=length||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
 return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+length,'Accept-Ranges':'bytes'}});
}

self.addEventListener('fetch',e=>{
 let req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(/\.mp3$/.test(new URL(req.url).pathname)){e.respondWith(media(req));return}
 e.respondWith((async()=>{
  const url='./'+req.url.slice(self.registration.scope.length).split('#')[0];
  // Seules les deux navigations d'accueil ignorent les paramètres.
  const name=req.mode==='navigate'&&['./','./index.html'].includes(url.split('?')[0])?'./index.html':url;
  if(!CORE.includes(name))return fetch(req);
  let c;
  try{
   c=await caches.open(CACHE);
   const hit=await c.match(name);
   if(await intact(name,hit))return hit
  }catch{}
  return refill(c,name)
 })());
});
