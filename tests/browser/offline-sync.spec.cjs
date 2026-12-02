'use strict';
const {test,expect}=require('@playwright/test');

test.beforeEach(async({page})=>{
 await page.goto('/tests/browser/fixtures/offline-sync.html');
 await page.evaluate(async()=>{
  await navigator.serviceWorker.register('/tests/browser/offline-fixture-sw.js');
  await navigator.serviceWorker.ready;
 });
 await page.reload();
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await page.evaluate(()=>localStorage.clear());
 await page.reload();
});

test('browser storage survives a real offline reload and completed sync retry remains idempotent',async({page,context})=>{
 const first=await page.evaluate(async()=>{
  const snapshot=window.makeCompletedSnapshot();
  localStorage.setItem('nexfit-pending-workout-snapshot',JSON.stringify(snapshot));
  localStorage.setItem('nexfit-test-backend-offline','true');
  const saved=window.NexfitWorkoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem('nexfit-pending-workout-snapshot'),'browser-test-athlete');
  const result=await window.NexfitWorkoutSyncCore.syncWorkoutSnapshot({saved,userId:'browser-test-athlete',db:window.createOfflineSyncTestAdapter(),isCurrent:()=>true,now:()=> '2026-12-01T10:45:00.000Z'});
  return {result,stored:localStorage.getItem('nexfit-pending-workout-snapshot')};
 });
 expect(first.result).toMatchObject({ok:false,reason:'session_upsert'});
 expect(first.stored).toBeTruthy();

 await context.setOffline(true);
 await page.reload({waitUntil:'domcontentloaded'});
 const restored=await page.evaluate(()=>({
  snapshot:window.NexfitWorkoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem('nexfit-pending-workout-snapshot'),'browser-test-athlete'),
  foreign:window.NexfitWorkoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem('nexfit-pending-workout-snapshot'),'another-athlete')
 }));
 expect(restored.snapshot.session.id).toBe('browser-test-session');
 expect(restored.snapshot.sessionSetLogs).toHaveLength(1);
 expect(restored.foreign).toBeNull();
 const browserOffline=await page.evaluate(()=>navigator.onLine===false);
 expect(browserOffline).toBe(true);
 await context.setOffline(false);

 const synced=await page.evaluate(async()=>{
  localStorage.setItem('nexfit-test-backend-offline','false');
  const saved=window.NexfitWorkoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem('nexfit-pending-workout-snapshot'),'browser-test-athlete');
  const db=window.createOfflineSyncTestAdapter();
  const first=await window.NexfitWorkoutSyncCore.syncWorkoutSnapshot({saved,userId:'browser-test-athlete',db,isCurrent:()=>true,now:()=> '2026-12-01T10:45:00.000Z'});
  const retry=await window.NexfitWorkoutSyncCore.syncWorkoutSnapshot({saved,userId:'browser-test-athlete',db,isCurrent:()=>true,now:()=> '2026-12-01T10:45:00.000Z'});
  const server=JSON.parse(localStorage.getItem('nexfit-test-server-state'));
  return {first,retry,sessionCount:Object.keys(server.sessions).length,logCount:Object.keys(server.logs).length,activityCount:Object.keys(server.activities).length};
 });
 expect(synced.first).toMatchObject({ok:true,completed:true});
 expect(synced.retry).toMatchObject({ok:true,completed:true});
 expect(synced.sessionCount).toBe(1);
 expect(synced.logCount).toBe(1);
 expect(synced.activityCount).toBe(1);
});

test('production service worker serves the cached NEXFIT shell after network loss',async({page,context})=>{
 await page.goto('/tests/browser/fixtures/offline-sync.html');
 await page.evaluate(async()=>{
  await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;
 });
 await page.goto('/');
 await expect(page).toHaveTitle(/NEXFIT/);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);
 await page.reload({waitUntil:'domcontentloaded'});
 await expect(page).toHaveTitle(/NEXFIT/);
 const cached=await page.evaluate(async()=>{
  const release=await (await fetch('/version.json')).json().catch(()=>null);
  const name=(await caches.keys()).find(key=>key.startsWith('nexfit-app-shell-'));
  if(!name)return {cache:false,index:false,syncCore:false};
  const cache=await caches.open(name);
  return {
   cache:true,
   index:!!await cache.match(new URL('/index.html',location.origin).href),
   syncCore:!!release&&!!await cache.match(new URL('/src/workouts/workout-sync-core.js?v='+release.build,location.origin).href)
  };
 });
 expect(cached).toEqual({cache:true,index:true,syncCore:true});
 await context.setOffline(false);
});

test('sync core lock helper serializes two real Chromium tabs on the same origin',async({browser})=>{
 const context=await browser.newContext();
 const tabA=await context.newPage(),tabB=await context.newPage();
 await Promise.all([
  tabA.goto('/tests/browser/fixtures/offline-sync.html'),
  tabB.goto('/tests/browser/fixtures/offline-sync.html')
 ]);
 await Promise.all([tabA.evaluate(()=>localStorage.removeItem('nexfit-browser-lock-events')),tabB.evaluate(()=>localStorage.removeItem('nexfit-browser-lock-events'))]);
 const key='nexfit-workout-sync:browser-two-tab-test';
 const first=tabA.evaluate(async(key)=>{
  await window.NexfitWorkoutSyncCore.withCrossContextLock(navigator.locks,key,async()=>{
   const events=JSON.parse(localStorage.getItem('nexfit-browser-lock-events')||'[]');
   events.push('tab-a-enter');localStorage.setItem('nexfit-browser-lock-events',JSON.stringify(events));
   await new Promise(resolve=>setTimeout(resolve,300));
   const latest=JSON.parse(localStorage.getItem('nexfit-browser-lock-events')||'[]');
   latest.push('tab-a-exit');localStorage.setItem('nexfit-browser-lock-events',JSON.stringify(latest));
  });
 },key);
 await expect.poll(()=>tabB.evaluate(()=>JSON.parse(localStorage.getItem('nexfit-browser-lock-events')||'[]'))).toEqual(['tab-a-enter']);
 const second=tabB.evaluate(async(key)=>{
  await window.NexfitWorkoutSyncCore.withCrossContextLock(navigator.locks,key,async()=>{
   const events=JSON.parse(localStorage.getItem('nexfit-browser-lock-events')||'[]');
   events.push('tab-b-enter');localStorage.setItem('nexfit-browser-lock-events',JSON.stringify(events));
   const latest=JSON.parse(localStorage.getItem('nexfit-browser-lock-events')||'[]');
   latest.push('tab-b-exit');localStorage.setItem('nexfit-browser-lock-events',JSON.stringify(latest));
  });
 },key);
 await Promise.all([first,second]);
 const events=await tabA.evaluate(()=>JSON.parse(localStorage.getItem('nexfit-browser-lock-events')||'[]'));
 expect(events).toEqual(['tab-a-enter','tab-a-exit','tab-b-enter','tab-b-exit']);
 await context.close();
});

test('two Chromium tabs serialize the real sync core and create one completed activity',async({browser})=>{
 const context=await browser.newContext();
 const tabA=await context.newPage(),tabB=await context.newPage();
 await Promise.all([
  tabA.goto('/tests/browser/fixtures/offline-sync.html'),
  tabB.goto('/tests/browser/fixtures/offline-sync.html')
 ]);
 await tabA.evaluate(()=>{
  localStorage.removeItem('nexfit-test-server-state');
  localStorage.setItem('nexfit-pending-workout-snapshot',JSON.stringify(window.makeCompletedSnapshot()));
 });
 const runSync=async page=>page.evaluate(async()=>{
  const userId='browser-test-athlete';
  const saved=window.NexfitWorkoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem('nexfit-pending-workout-snapshot'),userId);
  return window.NexfitWorkoutSyncCore.withCrossContextLock(navigator.locks,'nexfit-workout-sync:'+userId,()=>window.NexfitWorkoutSyncCore.syncWorkoutSnapshot({
   saved,userId,db:window.createOfflineSyncTestAdapter(),isCurrent:()=>true,now:()=> '2026-12-01T10:45:00.000Z'
  }));
 });
 const [first,second]=await Promise.all([runSync(tabA),runSync(tabB)]);
 expect(first).toMatchObject({ok:true,completed:true});
 expect(second).toMatchObject({ok:true,completed:true});
 const state=await tabA.evaluate(()=>JSON.parse(localStorage.getItem('nexfit-test-server-state')));
 expect(Object.keys(state.sessions)).toHaveLength(1);
 expect(Object.keys(state.logs)).toHaveLength(1);
 expect(Object.keys(state.activities)).toHaveLength(1);
 await context.close();
});

test('browser rejects a restored snapshot when the signed-in account changes',async({page})=>{
 const result=await page.evaluate(()=>{
  localStorage.setItem('nexfit-pending-workout-snapshot',JSON.stringify(window.makeCompletedSnapshot()));
  const raw=localStorage.getItem('nexfit-pending-workout-snapshot');
  return {
   owner:window.NexfitWorkoutSyncCore.parseOwnedSessionSnapshot(raw,'browser-test-athlete')?.userId,
   other:window.NexfitWorkoutSyncCore.parseOwnedSessionSnapshot(raw,'different-athlete')
  };
 });
 expect(result.owner).toBe('browser-test-athlete');
 expect(result.other).toBeNull();
});

test('two Chromium tabs preserve distinct offline cancellations in the real queue helpers',async({browser})=>{
 const context=await browser.newContext();
 const tabA=await context.newPage(),tabB=await context.newPage();
 await Promise.all([
  tabA.goto('/tests/browser/fixtures/offline-sync.html'),
  tabB.goto('/tests/browser/fixtures/offline-sync.html')
 ]);
 const userId='browser-test-athlete';
 const storageKey='nexfit-pending-workout-cancellations:'+userId;
 await tabA.evaluate(key=>localStorage.removeItem(key),storageKey);
 const enqueue=async(page,sessionId,queuedAt)=>page.evaluate(async({userId,storageKey,sessionId,queuedAt})=>{
  return window.NexfitWorkoutSyncCore.withCrossContextLock(
   navigator.locks,
   'nexfit-workout-cancellations:'+userId,
   async()=>{
    const pending=JSON.parse(localStorage.getItem(storageKey)||'[]');
    const queue=window.NexfitWorkoutSyncCore.queueCancellation(pending,sessionId,userId,queuedAt);
    await new Promise(resolve=>setTimeout(resolve,100));
    if(!queue)return false;
    localStorage.setItem(storageKey,JSON.stringify(queue));
    return true;
   }
  );
 },{userId,storageKey,sessionId,queuedAt});
 const ids=[
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222'
 ];
 const results=await Promise.all([
  enqueue(tabA,ids[0],'2026-12-01T10:45:00.000Z'),
  enqueue(tabB,ids[1],'2026-12-01T10:45:01.000Z')
 ]);
 expect(results).toEqual([true,true]);
 const queue=await tabA.evaluate(key=>JSON.parse(localStorage.getItem(key)||'[]'),storageKey);
 expect(queue.map(item=>item.sessionId).sort()).toEqual([...ids].sort());
 expect(queue.every(item=>item.userId===userId)).toBe(true);
 const normalized=await tabA.evaluate(({queue,userId})=>window.NexfitWorkoutSyncCore.parseOwnedCancellationQueue(queue,userId),{queue,userId});
 expect(normalized).toHaveLength(2);
 await context.close();
});

test('browser retries safely after partial server commits and an ambiguous activity response',async({page})=>{
 const result=await page.evaluate(async()=>{
  const run=async stage=>{
   localStorage.removeItem('nexfit-test-server-state');
   localStorage.removeItem('nexfit-test-backend-offline');
   localStorage.setItem('nexfit-pending-workout-snapshot',JSON.stringify(window.makeCompletedSnapshot()));
   localStorage.setItem('nexfit-test-fail-stage',stage);
   const userId='browser-test-athlete';
   const saved=window.NexfitWorkoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem('nexfit-pending-workout-snapshot'),userId);
   const sync=()=>window.NexfitWorkoutSyncCore.syncWorkoutSnapshot({
    saved,userId,db:window.createOfflineSyncTestAdapter(),isCurrent:()=>true,now:()=> '2026-12-01T10:45:00.000Z'
   });
   const first=await sync();
   const afterFirst=JSON.parse(localStorage.getItem('nexfit-test-server-state'));
   const retry=await sync();
   const repeated=await sync();
   const finalState=JSON.parse(localStorage.getItem('nexfit-test-server-state'));
   return {
    first,retry,repeated,
    afterFirst:{sessionCount:Object.keys(afterFirst.sessions).length,logCount:Object.keys(afterFirst.logs).length,activityCount:Object.keys(afterFirst.activities).length,sessionStatus:afterFirst.sessions['browser-test-session']?.status},
    final:{sessionCount:Object.keys(finalState.sessions).length,logCount:Object.keys(finalState.logs).length,activityCount:Object.keys(finalState.activities).length,sessionStatus:finalState.sessions['browser-test-session']?.status}
   };
  };
  return {
   setLogs:await run('set_logs_after_commit'),
   complete:await run('session_complete_after_commit'),
   activity:await run('activity_after_commit')
  };
 });
 expect(result.setLogs.first).toMatchObject({ok:false,reason:'set_log_upsert'});
 expect(result.setLogs.afterFirst).toMatchObject({sessionCount:1,logCount:1,activityCount:0});
 expect(result.setLogs.retry).toMatchObject({ok:true,completed:true});
 expect(result.setLogs.repeated).toMatchObject({ok:true,completed:true});
 expect(result.setLogs.final).toMatchObject({sessionCount:1,logCount:1,activityCount:1,sessionStatus:'completed'});

 expect(result.complete.first).toMatchObject({ok:false,reason:'session_complete'});
 expect(result.complete.afterFirst).toMatchObject({sessionCount:1,logCount:1,activityCount:0,sessionStatus:'completed'});
 expect(result.complete.retry).toMatchObject({ok:true,completed:true});
 expect(result.complete.repeated).toMatchObject({ok:true,completed:true});
 expect(result.complete.final).toMatchObject({sessionCount:1,logCount:1,activityCount:1,sessionStatus:'completed'});

 expect(result.activity.first).toMatchObject({ok:true,completed:true});
 expect(result.activity.retry).toMatchObject({ok:true,completed:true});
 expect(result.activity.repeated).toMatchObject({ok:true,completed:true});
 expect(result.activity.final).toMatchObject({sessionCount:1,logCount:1,activityCount:1,sessionStatus:'completed'});
});

test('two Chromium tabs do not lose a newly queued cancellation while another is removed',async({browser})=>{
 const context=await browser.newContext();
 const tabA=await context.newPage(),tabB=await context.newPage();
 await Promise.all([
  tabA.goto('/tests/browser/fixtures/offline-sync.html'),
  tabB.goto('/tests/browser/fixtures/offline-sync.html')
 ]);
 const userId='browser-test-athlete';
 const storageKey='nexfit-pending-workout-cancellations:'+userId;
 const lockName='nexfit-workout-cancellations:'+userId;
 const removedId='33333333-3333-4333-8333-333333333333';
 const addedId='44444444-4444-4444-8444-444444444444';
 await tabA.evaluate(({storageKey,userId,removedId})=>{
  localStorage.setItem(storageKey,JSON.stringify([{
   userId,sessionId:removedId,queuedAt:'2026-12-01T10:45:00.000Z'
  }]));
 },{storageKey,userId,removedId});
 const removeCompleted=tabA.evaluate(async({storageKey,userId,removedId,lockName})=>
  window.NexfitWorkoutSyncCore.withCrossContextLock(navigator.locks,lockName,async()=>{
   const pending=JSON.parse(localStorage.getItem(storageKey)||'[]');
   await new Promise(resolve=>setTimeout(resolve,100));
   const next=window.NexfitWorkoutSyncCore.removePendingCancellation(pending,removedId,userId);
   localStorage.setItem(storageKey,JSON.stringify(next));
   return true;
  }),{storageKey,userId,removedId,lockName});
 const enqueueNew=tabB.evaluate(async({storageKey,userId,addedId,lockName})=>
  window.NexfitWorkoutSyncCore.withCrossContextLock(navigator.locks,lockName,async()=>{
   const pending=JSON.parse(localStorage.getItem(storageKey)||'[]');
   const next=window.NexfitWorkoutSyncCore.queueCancellation(pending,addedId,userId,'2026-12-01T10:45:02.000Z');
   if(!next)return false;
   localStorage.setItem(storageKey,JSON.stringify(next));
   return true;
  }),{storageKey,userId,addedId,lockName});
 const [removed,enqueued]=await Promise.all([removeCompleted,enqueueNew]);
 expect(removed).toBe(true);
 expect(enqueued).toBe(true);
 const queue=await tabA.evaluate(key=>JSON.parse(localStorage.getItem(key)||'[]'),storageKey);
 expect(queue.map(item=>item.sessionId)).toEqual([addedId]);
 await context.close();
});
