const CACHE='english-progress-14';
const CORE=['./','./index.html','./words.js','./course.js?v=14','./tracks.js?v=14','./sounds.js?v=14','./engine.js?v=14','./app.js?v=14','./practice.js?v=14','./coach.js?v=14','./manifest.json','./style.css?v=14','./london.svg','./icon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./DMSans_400Regular.ttf','./DMSans_700Bold.ttf'];
const AUDIO=Array.from({length:36},(_,i)=>'./audio-v2/ep'+i+'.mp3');
self.addEventListener('install',e=>e.waitUntil((async()=>{
 let c=await caches.open(CACHE);
 await c.addAll(CORE.map(url=>new Request(url,{cache:'reload'})));
 await Promise.allSettled(AUDIO.map(a=>c.add(a)));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(/^english-progress-\d+$/.test(k)||k==='ep-v8')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const direct=new Map([["0-14959-42858",0],["0-74343-33767",1],["0-124479-33140",2],["0-176183-28595",3],["0-217699-27184",4],["0-263133-35961",5],["0-315463-33610",6],["0-367323-34080",7],["0-419340-32200",8],["1-21698-45209",9],["1-86725-41760",10],["1-143130-40977",11],["1-198596-43171",12],["1-270362-48343",13],["1-338836-40036",14],["1-392734-46933",15],["2-0-44738",16],["2-59697-37999",17],["2-115946-52732",18],["2-193825-45836",19],["2-263397-48657",20],["2-333752-45052",21],["2-392822-50381",22],["3-22012-48657",23],["3-92994-46462",24],["3-161625-57120",25],["3-241070-58374",26],["3-323023-56807",27],["3-402782-48657",28],["4-24206-61979",29],["8-21698-16996",30],["8-63684-15899",31],["8-106454-18407",32],["8-162546-17467",33],["4-194032-16369",34],["4-105846-17623",35],["4-138741-11354",36],["4-162860-17310",37],["4-326555-21228",38],["4-234294-14489",39],["4-261704-14959",40],["4-296010-10884",41],["5-15272-18720",42],["4-376534-18407",43],["4-404571-13862",44],["4-429944-17467",45],["5-140584-18877",46],["5-64624-12608",47],["5-88429-13391",48],["5-111920-15899",49],["5-282981-22482",50],["5-181316-20915",51],["5-217190-11667",52],["5-246324-19974",53],["5-417855-19974",54],["5-332490-13862",55],["5-359900-13862",56],["5-388721-15429",57],["6-95396-23109",58],["6-0-16996",59],["6-35560-11511",60],["6-60149-14959",61],["6-233090-22169",62],["6-140987-15899",63],["6-170434-18250",64],["6-201135-15429",65],["6-367337-19034",66],["6-277584-21071",67],["6-314711-18094",68],["6-345883-11197",69],["7-59052-21071",70],["6-412928-18877",71],["7-0-14332",72],["7-26156-15429",73],["7-194396-20758",74],["7-104643-14959",75],["7-133464-14489",76],["7-163695-12921",77],["7-315947-20915",78],["7-238576-14018",79],["7-262694-14959",80],["7-289164-14175",81],["7-429192-18564",82],["7-359971-10884",83],["7-383463-13391",84],["7-406484-12608",85],["0-0-14959",86]].map(([loc,n])=>[n,loc]));
async function fragment(loc){
 if(!loc)return;
 const [i,offset,size]=loc.split('-').map(Number);
 if(i>29||size>500000||size<1||offset>500000)return;
 const path='./ep-audio-'+i+'.bin?v=1',c=await caches.open('ep-clips-v1');
 let res=await c.match(path);
 if(!res){
   res=await fetch(path);
   if(!res.ok)return;
   try{await c.put(path,res.clone())}catch{}
 }
 const data=await res.arrayBuffer();if(offset+size>data.byteLength)return;
 return new Response(data.slice(offset,offset+size),{headers:{'Content-Type':'audio/mpeg','Content-Length':String(size),'Accept-Ranges':'bytes'}})
}
async function media(request){
 const cache=await caches.open(CACHE);let response=await cache.match(request.url);
 const file=new URL(request.url).pathname.split('/').pop(),loc=file.match(/^ep-clip-(\d+-\d+-\d+)\.mp3$/)?.[1];
 if(loc)response=await fragment(loc);
 else if(!response){
  try{response=await fetch(request.url);if(response.status===200)try{await cache.put(request.url,response.clone())}catch{}}catch{}
  if(!response?.ok)response=await fragment(direct.get(Number(file.match(/^ep-voice-(\d+)\.mp3$/)?.[1])));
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
