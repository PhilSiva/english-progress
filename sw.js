const CACHE='english-progress-12';
const CORE=['./','./index.html','./words.js','./course.js?v=12','./tracks.js?v=12','./sounds.js?v=12','./engine.js?v=12','./app.js?v=12','./practice.js?v=12','./manifest.json','./style.css?v=12','./london.svg','./icon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./DMSans_400Regular.ttf','./DMSans_700Bold.ttf'];
const AUDIO=Array.from({length:36},(_,i)=>'./audio-v2/ep'+i+'.mp3');
self.addEventListener('install',e=>e.waitUntil((async()=>{
 let c=await caches.open(CACHE);
 await c.addAll(CORE.map(url=>new Request(url,{cache:'reload'})));
 await Promise.allSettled(AUDIO.map(a=>c.add(a)));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(/^english-progress-\d+$/.test(k)||k==='ep-v8')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function media(request){
 const cache=await caches.open(CACHE);let response=await cache.match(request.url);
 if(!response){try{response=await fetch(request.url);if(response.ok&&response.status===200)await cache.put(request.url,response.clone())}catch{return Response.error()}}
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
 if(/\/audio-v2\/ep\d+\.mp3$/.test(new URL(req.url).pathname)){e.respondWith(media(req));return}
 e.respondWith((async()=>{
  let c=await caches.open(CACHE);
  if(req.mode==='navigate'&&['','index.html'].includes(new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length)))return (await c.match('./index.html'))||fetch(req);
  return (await c.match(req))||fetch(req)
 })());
});
