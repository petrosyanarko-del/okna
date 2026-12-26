const prefix='wp-ios-shell-',name=prefix+'8dd798bdb78c7e2b'
const base=self.registration.scope
const assets=['./','icon.png','manifest.webmanifest','vendor/xlsx.js','vendor/pdf.min.mjs','vendor/pdf.worker.min.mjs'].map(p=>new URL(p,base).href)
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(c=>c.addAll(assets.map(url=>new Request(url,{cache:'reload'}))))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==name)await caches.delete(old)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search=''
 const key=url.href===base+'index.html'?base:url.href
 if(assets.includes(key))event.respondWith(caches.open(name).then(async c=>(await c.match(key))||fetch(event.request)))
})
