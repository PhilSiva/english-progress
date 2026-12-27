const CACHE='english-progress-45';
const CORE=['./','./index.html','./words.js','./course.js?v=17','./tracks.js?v=16','./sounds.js?v=16','./engine.js?v=45','./app.js?v=45','./practice.js?v=39','./coach.js?v=44','./advanced.js?v=20','./learning.js?v=41','./everyday.js?v=45','./vocabulary-data.js?v=38','./vocabulary.js?v=38','./pronunciation.js?v=37','./workshop.js?v=33','./corrections.js?v=33','./teacher.js?v=45','./today.js?v=39','./skills.js?v=39','./diagnostic.js?v=39','./priorities.js?v=33','./simulations.js?v=45','./grammar-data.js?v=39','./grammar.js?v=39','./missions.js?v=45','./immersion.js?v=41','./weekly.js?v=42','./design.js?v=43','./local-coach.js?v=44','./advanced-practice.js?v=45','./sync.js?v=45','./manifest.json?v=45','./style.css?v=45','./london.svg','./icon.svg?v=45','./apple-touch-icon.png?v=45','./icon-192.png?v=45','./icon-512.png?v=45','./DMSans_400Regular.ttf','./DMSans_700Bold.ttf'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 let c=await caches.open(CACHE);
 await c.addAll(CORE.map(url=>new Request(url,{cache:'reload'})));

 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(/^english-progress-\d+$/.test(k)||k==='ep-v8')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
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
  let c=await caches.open(CACHE);
  if(req.mode==='navigate'&&['','index.html'].includes(new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length)))return (await c.match('./index.html'))||fetch(req);
  return (await c.match(req))||fetch(req)
 })());
});
