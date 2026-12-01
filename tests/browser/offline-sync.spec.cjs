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
