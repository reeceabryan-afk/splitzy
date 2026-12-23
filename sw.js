// Only cache our single-page game. Never cache leaderboard requests.
const scopeURL=self.registration.scope
const name='splitzy-game-v1'
async function update(request){
  const page=await fetch(request,{cache:'no-cache'})
  if(!page.ok || page.redirected || !(await page.clone().text()).includes('name="splitzy-bundle"'))throw Error('Game unavailable')
  try{await (await caches.open(name)).put(scopeURL,page.clone())}catch{}
  return page
}
self.addEventListener('install',e=>e.waitUntil(update(scopeURL).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  url.search=''
  if(e.request.mode!=='navigate'|| ![scopeURL,scopeURL+'index.html'].includes(url.href))return
  const network=update(e.request)
  e.waitUntil(network.catch(()=>{}))
  e.respondWith((async()=>{
    const saved=await caches.match(scopeURL,{cacheName:name}).catch(()=>null)
    if(!saved)return network
    return Promise.race([network.catch(()=>saved),new Promise(resolve=>setTimeout(()=>resolve(saved),2300))])
  })())
})
