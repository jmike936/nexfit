'use strict';
const CACHE='nexfit-browser-offline-fixture-v1';
const PRECACHE=[
 '/tests/browser/fixtures/offline-sync.html',
 '/src/workouts/workout-sync-core.js'
];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PRECACHE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
});
