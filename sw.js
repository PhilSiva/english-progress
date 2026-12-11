const CACHE='ep-v8';
const CORE=['./','./index.html','./words.js','./app.js','./manifest.json','./style.css','./icon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
const AUDIO=Array.from({length:36},(_,i)=>'./audio-v2/ep'+i+'.mp3');
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...CORE,...AUDIO])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^ep-v/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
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
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;if(/\/audio-v2\/ep\d+\.mp3$/.test(u.pathname)){e.respondWith(media(e.request));return}e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
