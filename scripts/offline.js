import { readdirSync, writeFileSync } from 'node:fs'
const files = [
  './',
  ...readdirSync('dist', { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => '.' + f.parentPath.slice(4) + '/' + f.name),
]
writeFileSync(
  'dist/sw.js',
  `
const key='slime-v1-${Date.now()}'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('slime-v1-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreVary:true})).then(hit=>hit||fetch(e.request))))
`,
)
