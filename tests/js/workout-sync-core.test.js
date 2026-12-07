const test = require('node:test');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const sync = require('../../src/workouts/workout-sync-core.js');

test('session snapshot is scoped to its owning account',()=>{
 const saved={userId:'athlete-a',sessionId:'session-1'};
 assert.equal(sync.isOwnedSessionSnapshot(saved,'athlete-a'),true);
 assert.equal(sync.isOwnedSessionSnapshot(saved,'athlete-b'),false);
 assert.equal(sync.isOwnedSessionSnapshot({...saved,userId:null},'athlete-a'),false);
 assert.equal(sync.isOwnedSessionSnapshot({...saved,sessionId:null},'athlete-a'),false);
});

test('session snapshot rejects malformed persisted structures before restoration',()=>{
 const base={userId:'athlete-a',sessionId:'session-1',session:{id:'session-1',athlete_id:'athlete-a'},sessionSetLogs:[],sessionExerciseRows:[],sessionLoads:{},sessionIndex:0,updatedAt:1763892000000};
 assert.equal(sync.isOwnedSessionSnapshot(base,'athlete-a'),true);
 for(const invalid of [
  {...base,session:[]},
  {...base,sessionSetLogs:{}},
  {...base,sessionExerciseRows:'invalid'},
  {...base,skippedSetKeys:{}},
  {...base,skippedExerciseIndices:'0'},
  {...base,subworkouts:{}},
  {...base,sessionLoads:[]},
  {...base,sessionIndex:-1},
  {...base,sessionIndex:1.5},
  {...base,updatedAt:NaN},
  {...base,updatedAt:-1},
  {...base,sessionSetLogs:[null]},
  {...base,sessionExerciseRows:[{id:'e1',sets:{}}]},
  {...base,sessionExerciseRows:[{id:'e1',sets:[null]}]},
  {...base,skippedSetKeys:[1]},
  {...base,skippedExerciseIndices:[-1]},
  {...base,subworkouts:[null]},
  {...base,sessionLoads:{'e1:1':{load:30}}},
  {...base,current:[]},
  {...base,version:'legacy'},
  {...base,rest:[]},
  {...base,exerciseTimer:'running'},
  []
 ])assert.equal(sync.isOwnedSessionSnapshot(invalid,'athlete-a'),false);
});

test('persisted snapshot parser safely rejects corrupt JSON and foreign ownership',()=>{
 const valid={userId:'athlete-a',sessionId:'session-1',session:{id:'session-1',athlete_id:'athlete-a'}};
 assert.deepEqual(sync.parseOwnedSessionSnapshot(JSON.stringify(valid),'athlete-a'),valid);
 assert.equal(sync.parseOwnedSessionSnapshot('{broken','athlete-a'),null);
 assert.equal(sync.parseOwnedSessionSnapshot('null','athlete-a'),null);
 assert.equal(sync.parseOwnedSessionSnapshot('[]','athlete-a'),null);
 assert.equal(sync.parseOwnedSessionSnapshot(JSON.stringify({...valid,userId:'athlete-b'}),'athlete-a'),null);
 assert.equal(sync.parseOwnedSessionSnapshot('', 'athlete-a'),null);
 assert.equal(sync.parseOwnedSessionSnapshot(null,'athlete-a'),null);
});

test('session snapshot rejects mismatched session identity and athlete ownership',()=>{
 const base={userId:'athlete-a',sessionId:'session-1',session:{id:'session-1',athlete_id:'athlete-a'}};
 assert.equal(sync.isOwnedSessionSnapshot(base,'athlete-a'),true);
 assert.equal(sync.isOwnedSessionSnapshot({...base,session:{...base.session,id:'session-2'}},'athlete-a'),false);
 assert.equal(sync.isOwnedSessionSnapshot({...base,session:{...base.session,athlete_id:'athlete-b'}},'athlete-a'),false);
 assert.equal(sync.isOwnedSessionSnapshot({...base,userId:'athlete-b'},'athlete-a'),false);
});

test('session payload builders reject mismatched snapshot identities',()=>{
 assert.throws(()=>sync.buildSessionPayload({id:'session-2'},{userId:'athlete-a',sessionId:'session-1'},'athlete-a'),/identidade inconsistente/);
 assert.throws(()=>sync.buildCompletedActivityPayload({pendingSession:{id:'session-2'},saved:{userId:'athlete-a',sessionId:'session-1'},userId:'athlete-a'}),/identidade inconsistente/);
});

test('server set logs win conflicts while local-only logs are retained',()=>{
 const server=[{exercise_id:'e1',set_number:1,reps_completed:10,load_kg:40}];
 const local=[
  {exercise_id:'e1',set_number:1,reps_completed:9,load_kg:35},
  {exercise_id:'e1',set_number:2,reps_completed:8,load_kg:35}
 ];
 const merged=sync.mergeSetLogs(server,local);
 assert.equal(merged.length,2);
 assert.equal(merged.find(x=>x.set_number===1).load_kg,40);
 assert.equal(merged.find(x=>x.set_number===2).load_kg,35);
 assert.deepEqual(sync.mergeSetLogs(merged,local),merged);
});

test('session and set-log payloads retain ownership and stable idempotency keys',()=>{
 const session=sync.buildSessionPayload({id:'s1',started_at:'2026-11-23T10:00:00Z'},{userId:'athlete-a',sessionId:'s1',programId:'p1',versionId:'v1',subworkoutId:'w1'},'athlete-a');
 assert.deepEqual(session,{id:'s1',athlete_id:'athlete-a',program_id:'p1',version_id:'v1',subworkout_id:'w1',started_at:'2026-11-23T10:00:00Z',status:'in_progress'});
 const rows=sync.buildSetLogPayloads('s1',[
  {exercise_id:'e1',set_number:1,reps_completed:12,load_kg:50},
  {exercise_id:'e2',set_number:2,reps_completed:0,load_kg:null,duration_seconds:35,notes:'skip',rir:2},
  {exercise_id:'e3',set_number:3,reps_completed:8,load_kg:40,rpe:8.5}
 ],'2026-11-23T10:05:00Z');
 assert.equal(rows.length,3);
 assert.equal(rows[0].session_id,'s1');
 assert.equal(rows[0].load_kg,50);
 assert.equal(rows[0].completed_at,'2026-11-23T10:05:00Z');
 assert.equal(rows[1].load_kg,null);
 assert.equal(rows[1].duration_seconds,35);
 assert.equal(rows[1].notes,'skip');
 assert.equal(rows[1].rir,2);
 assert.equal(rows[1].rpe,null);
 assert.equal(rows[2].rpe,8.5);
 assert.equal(rows[2].rir,null);
});

test('completed activity has a deterministic session marker and duration',()=>{
 const payload=sync.buildCompletedActivityPayload({
  pendingSession:{id:'s1',started_at:'2026-11-23T10:00:00Z'},
  saved:{userId:'athlete-a',sessionId:'s1',subworkoutId:'w1',subworkouts:[{id:'w1',title:'Treino A'}],current:{title:'Hipertrofia'}},
  userId:'athlete-a',finishedAt:'2026-11-23T10:42:00Z'
 });
 assert.equal(payload.id,'s1');
 assert.equal(payload.user_id,'athlete-a');
 assert.equal(payload.duration_minutes,42);
 assert.equal(payload.notes,'Hipertrofia · Treino A [NEXFIT_SESSION:s1]');
 assert.equal(payload.activity_date,'2026-11-23');
 assert.deepEqual(sync.buildCompletedActivityPayload({
  pendingSession:{id:'s1',started_at:'2026-11-23T10:00:00Z'},
  saved:{userId:'athlete-a',sessionId:'s1',subworkoutId:'w1',subworkouts:[{id:'w1',title:'Treino A'}],current:{title:'Hipertrofia'}},
  userId:'athlete-a',finishedAt:'2026-11-23T10:42:00Z'
 }),payload);
});

test('workout duration uses the recorded session start and finish, not the first and last set timestamps',()=>{
 const pendingSession={id:'s-duration',started_at:'2026-11-23T08:00:00.000Z',finished_at:'2026-11-23T14:17:00.000Z'};
 const logs=[
  {exercise_id:'e1',set_number:1,completed_at:'2026-11-23T10:05:00.000Z'},
  {exercise_id:'e1',set_number:2,completed_at:'2026-11-23T10:35:00.000Z'},
  {exercise_id:'e2',set_number:1,completed_at:'2026-11-23T11:05:00.000Z'},
  {exercise_id:'e2',set_number:2,completed_at:'2026-11-23T11:06:00.000Z',notes:'Série pulada pelo atleta'}
 ];
 assert.deepEqual(sync.resolveWorkoutActivityPeriod(pendingSession,logs),{
  startedAt:'2026-11-23T10:05:00.000Z',
  finishedAt:'2026-11-23T11:05:00.000Z'
 });
 const payload=sync.buildCompletedActivityPayload({
  pendingSession,
  saved:{userId:'athlete-a',sessionId:'s-duration',subworkoutId:'w1',subworkouts:[{id:'w1',title:'Treino A'}],current:{title:'Hipertrofia'},sessionSetLogs:logs},
  userId:'athlete-a',
  finishedAt:pendingSession.finished_at
 });
 assert.equal(payload.duration_minutes,60);
 assert.equal(payload.activity_date,'2026-11-23');
});
test('reported 18:01–18:49 workout keeps the full 48-minute session even when first set is logged at 18:40',()=>{
 const pendingSession={id:'s-reported-duration',started_at:'2026-12-02T18:01:00.000Z',finished_at:'2026-12-02T18:49:00.000Z'};
 const logs=[
  {exercise_id:'e1',set_number:1,completed_at:'2026-12-02T18:40:00.000Z'},
  {exercise_id:'e2',set_number:1,completed_at:'2026-12-02T18:49:00.000Z'}
 ];
 assert.deepEqual(sync.resolveWorkoutActivityPeriod(pendingSession,logs),{
  startedAt:'2026-12-02T18:01:00.000Z',
  finishedAt:'2026-12-02T18:49:00.000Z'
 });
 const payload=sync.buildCompletedActivityPayload({
  pendingSession,
  saved:{userId:'athlete-a',sessionId:'s-reported-duration',subworkoutId:'w1',subworkouts:[{id:'w1',title:'Treino A'}],current:{title:'Hipertrofia'},sessionSetLogs:logs},
  userId:'athlete-a',
  finishedAt:pendingSession.finished_at
 });
 assert.equal(payload.duration_minutes,48);
});
test('finish flow passes the actual completion timestamp before resolving session duration',()=>{
 const shell=fs.readFileSync('musculacao.js','utf8');
 const start=shell.indexOf('async function finishSession(){');
 const end=shell.indexOf('\n window.beginStrengthActivity',start);
 assert.ok(start>=0&&end>start);
 const body=shell.slice(start,end);
 const timestamp=body.indexOf('finishTimestamp=new Date().toISOString()');
 const resolve=body.indexOf("resolveWorkoutActivityPeriod({...session,status:'completed',finished_at:finishTimestamp},sessionSetLogs)");
 assert.ok(timestamp>=0,'completion timestamp must be captured during finalization');
 assert.ok(resolve>timestamp,'session bounds must be resolved with the actual completion timestamp');
 assert.match(body,/const finishedAt=activityPeriod\?\.finishedAt\|\|finishTimestamp/);
});
test('18:01–18:49 completion keeps 48 minutes when the last set was logged at 18:10',()=>{
 const pendingSession={id:'s-finish-clock',started_at:'2026-12-03T18:01:00.000Z',finished_at:'2026-12-03T18:49:00.000Z'};
 const logs=[{exercise_id:'e1',set_number:1,completed_at:'2026-12-03T18:10:00.000Z'}];
 assert.deepEqual(sync.resolveWorkoutActivityPeriod(pendingSession,logs),{
  startedAt:'2026-12-03T18:01:00.000Z',
  finishedAt:'2026-12-03T18:49:00.000Z'
 });
});
test('workout duration uses session bounds even with only one completed set timestamp',()=>{
 const pendingSession={id:'s-one',started_at:'2026-11-23T10:00:00.000Z',finished_at:'2026-11-23T10:42:00.000Z'};
 assert.deepEqual(sync.resolveWorkoutActivityPeriod(pendingSession,[{completed_at:'2026-11-23T10:30:00.000Z'}]),{
  startedAt:'2026-11-23T10:00:00.000Z',
  finishedAt:'2026-11-23T10:42:00.000Z'
 });
 const payload=sync.buildCompletedActivityPayload({
  pendingSession,
  saved:{userId:'athlete-a',sessionId:'s-one',subworkoutId:'w1',subworkouts:[{id:'w1',title:'Treino A'}],current:{title:'Hipertrofia'},sessionSetLogs:[{completed_at:'2026-11-23T10:30:00.000Z'}]},
  userId:'athlete-a'
 });
 assert.equal(payload.duration_minutes,42);
});
test('offline sync preserves the original session bounds when reconciling completed workouts',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter();
 saved.session.started_at='2026-11-23T08:00:00.000Z';
 saved.session.finished_at='2026-11-23T14:17:00.000Z';
 saved.sessionSetLogs=[
  {exercise_id:'exercise-1',set_number:1,reps_completed:10,load_kg:60,completed_at:'2026-11-23T10:05:00.000Z'},
  {exercise_id:'exercise-1',set_number:2,reps_completed:10,load_kg:60,completed_at:'2026-11-23T11:05:00.000Z'}
 ];
 const result=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(result.ok,true);
 assert.equal(db.state.sessions.get(saved.sessionId).started_at,'2026-11-23T10:05:00.000Z');
 assert.equal(db.state.sessions.get(saved.sessionId).finished_at,'2026-11-23T11:05:00.000Z');
 assert.equal(result.activityPayload.duration_minutes,60);
});
test('cancellation queue accepts only valid UUID sessions owned by the current account',()=>{
 const sessionA='95b1d343-ec80-421c-9d12-c68528deba21';
 const sessionB='bc45d0df-6cbc-434c-9a5f-f0d6da8a32ae';
 const timestamp='2026-11-30T10:00:00.000Z';
 const initial=[{userId:'athlete-a',sessionId:sessionA,queuedAt:timestamp}];
 const queued=sync.queueCancellation(initial,sessionA,'athlete-a','2026-11-30T10:01:00.000Z');
 assert.equal(queued.length,1);
 assert.equal(queued[0].queuedAt,timestamp);
 const extended=sync.queueCancellation(queued,sessionB,'athlete-a','2026-11-30T10:02:00.000Z');
 assert.equal(extended.length,2);
 assert.deepEqual(sync.queueCancellation(extended,sessionA,'athlete-b',timestamp),[{userId:'athlete-b',sessionId:sessionA,queuedAt:timestamp}]);
 assert.equal(sync.removePendingCancellation(extended,sessionA,'athlete-a').length,1);
 assert.equal(sync.queueCancellation([],null,'athlete-a'),null);
 assert.equal(sync.queueCancellation([],'not-a-uuid','athlete-a',timestamp),null);
});
test('persisted cancellation queue rejects malformed, foreign-account and duplicate entries',()=>{
 const sessionA='95b1d343-ec80-421c-9d12-c68528deba21';
 const sessionB='bc45d0df-6cbc-434c-9a5f-f0d6da8a32ae';
 const valid={userId:'athlete-a',sessionId:sessionA,queuedAt:'2026-11-30T10:00:00.000Z'};
 const parsed=sync.parseOwnedCancellationQueue([
  valid,valid,{...valid,userId:'athlete-b'},{...valid,sessionId:'malformed'},
  {...valid,queuedAt:'not-a-date'},
  {...valid,queuedAt:'2026-02-30T10:00:00.000Z'},
  {...valid,queuedAt:'2026-13-01T10:00:00.000Z'},
  {...valid,queuedAt:'2026-11-30T25:00:00.000Z'},null,[],
  {userId:'athlete-a',sessionId:sessionB,queuedAt:'2026-11-30T10:01:00.000Z'}
 ],'athlete-a');
 assert.deepEqual(parsed,[valid,{userId:'athlete-a',sessionId:sessionB,queuedAt:'2026-11-30T10:01:00.000Z'}]);
 assert.deepEqual(sync.parseOwnedCancellationQueue([valid],'athlete-b'),[]);
 assert.deepEqual(sync.parseOwnedCancellationQueue([valid],null),[]);
});

test('cross-context sync lock serializes independent coordinators when Web Locks is available',async()=>{
 const state={active:0,maxActive:0,calls:0};
 const locks={
  tail:Promise.resolve(),
  request(name,options,callback){
   assert.equal(name,'nexfit-workout-sync:athlete-a');
   assert.deepEqual(options,{mode:'exclusive'});
   const previous=this.tail;
   let release;
   this.tail=new Promise(resolve=>{release=resolve});
   return previous.then(async()=>{
    state.active++;state.calls++;state.maxActive=Math.max(state.maxActive,state.active);
    try{return await callback()}finally{state.active--;release()}
   });
  }
 };
 const tabA=sync.createSyncCoordinator(),tabB=sync.createSyncCoordinator();
 const run=(coordinator,label)=>coordinator.run('athlete-a',()=>sync.withCrossContextLock(locks,'nexfit-workout-sync:athlete-a',async()=>{
  await new Promise(resolve=>{setImmediate(resolve)});
  return label;
 }));
 const results=await Promise.all([run(tabA,'tab-a'),run(tabB,'tab-b')]);
 assert.deepEqual(results,['tab-a','tab-b']);
 assert.equal(state.calls,2);
 assert.equal(state.maxActive,1);
});

test('cancellation queue read-modify-write is serialized across independent tabs',async()=>{
 const state={tail:Promise.resolve(),values:new Map(),lockNames:[]};
 const locks={request(name,options,callback){
  state.lockNames.push(name);assert.deepEqual(options,{mode:'exclusive'});
  const previous=state.tail;let release;state.tail=new Promise(resolve=>{release=resolve});
  return previous.then(async()=>{try{return await callback()}finally{release()}});
 }};
 const key='nexfit-pending-workout-cancellations:athlete-a';
 const enqueue=sessionId=>sync.withCrossContextLock(locks,'nexfit-workout-cancellations:athlete-a',async()=>{
  const pending=JSON.parse(state.values.get(key)||'[]');
  await new Promise(resolve=>{setImmediate(resolve)});
  const next=sync.queueCancellation(pending,sessionId,'athlete-a','2026-11-30T10:00:00.000Z');
  state.values.set(key,JSON.stringify(next));
 });
 await Promise.all([
  enqueue('95b1d343-ec80-421c-9d12-c68528deba21'),
  enqueue('bc45d0df-6cbc-434c-9a5f-f0d6da8a32ae')
 ]);
 const stored=JSON.parse(state.values.get(key));
 assert.equal(stored.length,2);
 assert.deepEqual(new Set(stored.map(item=>item.sessionId)),new Set([
  '95b1d343-ec80-421c-9d12-c68528deba21',
  'bc45d0df-6cbc-434c-9a5f-f0d6da8a32ae'
 ]));
 assert.deepEqual(state.lockNames,[
  'nexfit-workout-cancellations:athlete-a',
  'nexfit-workout-cancellations:athlete-a'
 ]);
});

test('sync cleanup preserves a cancellation added while the server request is in flight',async()=>{
 const state={tail:Promise.resolve(),values:new Map()};
 const locks={request(name,options,callback){
  assert.equal(name,'nexfit-workout-cancellations:athlete-a');
  assert.deepEqual(options,{mode:'exclusive'});
  const previous=state.tail;let release;state.tail=new Promise(resolve=>{release=resolve});
  return previous.then(async()=>{try{return await callback()}finally{release()}});
 }};
 const key='nexfit-pending-workout-cancellations:athlete-a';
 const first='95b1d343-ec80-421c-9d12-c68528deba21';
 const second='bc45d0df-6cbc-434c-9a5f-f0d6da8a32ae';
 state.values.set(key,JSON.stringify(sync.queueCancellation([],first,'athlete-a','2026-11-30T10:00:00.000Z')));
 const syncSnapshot=await sync.withCrossContextLock(locks,'nexfit-workout-cancellations:athlete-a',()=>{
  return sync.parseOwnedCancellationQueue(JSON.parse(state.values.get(key)),'athlete-a');
 });
 assert.equal(syncSnapshot.length,1);
 // Another tab enqueues while the first cancellation is waiting for the server.
 await sync.withCrossContextLock(locks,'nexfit-workout-cancellations:athlete-a',()=>{
  const latest=JSON.parse(state.values.get(key));
  state.values.set(key,JSON.stringify(sync.queueCancellation(latest,second,'athlete-a','2026-11-30T10:01:00.000Z')));
 });
 // Completion must re-read the current queue, not write back the stale sync snapshot.
 const remaining=await sync.withCrossContextLock(locks,'nexfit-workout-cancellations:athlete-a',()=>{
  const latest=sync.parseOwnedCancellationQueue(JSON.parse(state.values.get(key)),'athlete-a');
  const updated=sync.removePendingCancellation(latest,first,'athlete-a');
  state.values.set(key,JSON.stringify(updated));return updated;
 });
 assert.deepEqual(remaining.map(item=>item.sessionId),[second]);
 assert.deepEqual(JSON.parse(state.values.get(key)).map(item=>item.sessionId),[second]);
});

test('cross-context sync lock falls back to local operation when Web Locks is unavailable',async()=>{
 let calls=0;
 const result=await sync.withCrossContextLock(null,'nexfit-workout-sync:athlete-a',async()=>++calls);
 assert.equal(result,1);
 assert.equal(calls,1);
});

test('cross-context sync lock validates its operation and key',async()=>{
 await assert.rejects(sync.withCrossContextLock(null,'key',null),/operação/);
 await assert.rejects(sync.withCrossContextLock(null,'',async()=>true),/chave/);
});

test('sync coordinator coalesces concurrent calls and allows retry after failure',async()=>{
 const coordinator=sync.createSyncCoordinator();
 let calls=0,release;
 const gate=new Promise(resolve=>{release=resolve});
 const first=coordinator.run('athlete-a',async()=>{calls++;await gate;return 'synced'});
 const second=coordinator.run('athlete-a',async()=>{calls++;return 'duplicate'});
 assert.equal(coordinator.has('athlete-a'),true);
 assert.equal(coordinator.size(),1);
 release();
 assert.equal(await first,'synced');
 assert.equal(await second,'synced');
 assert.equal(calls,1);
 assert.equal(coordinator.size(),0);
 await assert.rejects(coordinator.run('athlete-a',async()=>{throw new Error('offline') }),/offline/);
 assert.equal(coordinator.size(),0);
 assert.equal(await coordinator.run('athlete-a',async()=> 'retry-ok'),'retry-ok');
});


function makeSyncAdapter(options={}){
 const state={sessions:new Map(),logs:new Map(),activities:new Map(),calls:{session:0,logs:0,complete:0,lookup:0,insert:0,raceLookup:0}};
 let failLogOnce=!!options.failLogOnce;
 return {
  state,
  async upsertSession(payload){state.calls.session++;state.sessions.set(payload.id,{...state.sessions.get(payload.id),...payload});return {data:null,error:null}},
  async upsertSetLogs(rows){state.calls.logs++;if(failLogOnce){failLogOnce=false;return {data:null,error:new Error('temporary offline')}}for(const row of rows)state.logs.set(row.exercise_id+':'+row.set_number,row);return {data:null,error:null}},
  async completeSession(payload){state.calls.complete++;state.sessions.set(payload.id,{...state.sessions.get(payload.id),...payload});return {data:null,error:null}},
  async findActivityByMarker(userId,notes){state.calls.lookup++;if(options.hideInitialLookup)return {data:null,error:null};const found=[...state.activities.values()].find(x=>x.user_id===userId&&x.notes===notes);return {data:found?{id:found.id}:null,error:null}},
  async insertActivity(payload){state.calls.insert++;if(options.insertRace)return {data:null,error:new Error('duplicate race')};state.activities.set(payload.id,payload);return {data:{id:payload.id},error:null}},
  async findActivityByIdAndMarker(id,userId,notes){state.calls.raceLookup++;const found=state.activities.get(id);return {data:found&&found.user_id===userId&&found.notes===notes?{id:found.id}:null,error:null}}
 };
}
function completedSnapshot(){
 return {
  userId:'athlete-a',sessionId:'session-flow-1',programId:'program-1',versionId:'version-1',subworkoutId:'workout-1',
  session:{id:'session-flow-1',started_at:'2026-11-23T10:00:00Z',finished_at:'2026-11-23T10:45:00Z',status:'completed'},
  sessionSetLogs:[{exercise_id:'exercise-1',set_number:1,reps_completed:10,load_kg:60,completed_at:'2026-11-23T10:30:00Z'}],
  subworkouts:[{id:'workout-1',title:'Treino A'}],current:{title:'Hipertrofia'}
 };
}

test('sync refuses inconsistent snapshot identity before any database operation',async()=>{
 for(const mutate of [
  saved=>{saved.session.id='another-session'},
  saved=>{saved.session.athlete_id='athlete-b'}
 ]){
  const saved=completedSnapshot();mutate(saved);
  let calls=0;
  const db=new Proxy({}, {get(){return async()=>{calls++;return {data:null,error:null}}}});
  const result=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db});
  assert.deepEqual(result,{ok:false,reason:'invalid_snapshot'});
  assert.equal(calls,0);
 }
});

test('offline completion retry is idempotent and creates one activity',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter({failLogOnce:true}),isCurrent=()=>true;
 const first=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent,now:()=> '2026-11-23T10:45:00Z'});
 assert.equal(first.ok,false);
 assert.equal(first.reason,'set_log_upsert');
 assert.equal(db.state.sessions.size,1);
 assert.equal(db.state.logs.size,0);
 assert.equal(db.state.activities.size,0);

 const second=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent,now:()=> '2026-11-23T10:45:00Z'});
 assert.equal(second.ok,true);
 assert.equal(second.completed,true);
 assert.equal(db.state.sessions.size,1);
 assert.equal(db.state.logs.size,1);
 assert.equal(db.state.activities.size,1);
 assert.equal(second.activityPayload.duration_minutes,45);

 const third=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent,now:()=> '2026-11-23T10:45:00Z'});
 assert.equal(third.ok,true);
 assert.equal(db.state.activities.size,1);
 assert.equal(db.state.calls.insert,1);
});

test('completed sync reuses an existing activity marker instead of inserting a duplicate',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter();
 const expected=sync.buildCompletedActivityPayload({pendingSession:saved.session,saved,userId:'athlete-a',finishedAt:saved.session.finished_at});
 db.state.activities.set(expected.id,expected);
 const result=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(result.ok,true);
 assert.equal(result.activityId,expected.id);
 assert.equal(db.state.calls.insert,0);
 assert.equal(db.state.activities.size,1);
});

test('insert race is recovered by looking up the deterministic session marker',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter({insertRace:true,hideInitialLookup:true});
 const expected=sync.buildCompletedActivityPayload({pendingSession:saved.session,saved,userId:'athlete-a',finishedAt:saved.session.finished_at});
 db.state.activities.set(expected.id,expected);
 const result=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(result.ok,true);
 assert.equal(result.activityId,expected.id);
 assert.equal(db.state.calls.insert,1);
 assert.equal(db.state.calls.raceLookup,1);
});

test('account change during upload stops before set logs or activity writes',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter();
 let checks=0;
 const result=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>++checks===1});
 assert.equal(result.ok,false);
 assert.equal(result.reason,'account_changed');
 assert.equal(db.state.calls.session,1);
 assert.equal(db.state.calls.logs,0);
 assert.equal(db.state.calls.insert,0);
});

test('in-progress session sync does not create a completion activity',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter();
 saved.session.status='in_progress';saved.session.finished_at=null;
 const result=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(result.ok,true);
 assert.equal(result.completed,false);
 assert.equal(db.state.sessions.size,1);
 assert.equal(db.state.logs.size,1);
 assert.equal(db.state.activities.size,0);
});


test('two independent tabs racing to sync one completed session create only one activity',async()=>{
 const saved=completedSnapshot();
 const state={sessions:new Map(),logs:new Map(),activities:new Map()};
 let lookupCount=0,releaseLookups;
 const lookupBarrier=new Promise(resolve=>{releaseLookups=resolve});
 let insertCalls=0,duplicateInsertCalls=0;
 const db={
  async upsertSession(payload){state.sessions.set(payload.id,{...state.sessions.get(payload.id),...payload});return {error:null}},
  async upsertSetLogs(rows){for(const row of rows)state.logs.set(row.exercise_id+':'+row.set_number,row);return {error:null}},
  async completeSession(payload){state.sessions.set(payload.id,{...state.sessions.get(payload.id),...payload});return {error:null}},
  async findActivityByMarker(userId,notes){
   lookupCount++;if(lookupCount===2)releaseLookups();await lookupBarrier;
   const found=[...state.activities.values()].find(x=>x.user_id===userId&&x.notes===notes);
   return {data:found?{id:found.id}:null,error:null};
  },
  async insertActivity(payload){
   insertCalls++;
   if(state.activities.has(payload.id)){duplicateInsertCalls++;return {data:null,error:new Error('duplicate key')}}
   state.activities.set(payload.id,payload);return {data:{id:payload.id},error:null};
  },
  async findActivityByIdAndMarker(id,userId,notes){
   const found=state.activities.get(id);
   return {data:found&&found.user_id===userId&&found.notes===notes?{id:found.id}:null,error:null};
  }
 };
 // Separate coordinators represent separate tabs when Web Locks are unavailable.
 const tabA=sync.createSyncCoordinator(),tabB=sync.createSyncCoordinator();
 const run=coordinator=>coordinator.run('athlete-a',()=>sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true}));
 const [a,b]=await Promise.all([run(tabA),run(tabB)]);
 assert.equal(a.ok,true);
 assert.equal(b.ok,true);
 assert.equal(state.sessions.size,1);
 assert.equal(state.logs.size,1);
 assert.equal(state.activities.size,1);
 assert.equal(insertCalls,2);
 assert.equal(duplicateInsertCalls,1);
});


test('workout step guard only accepts the exact active plan item',()=>{
 const first={exerciseIndex:0,setIndex:0},second={exerciseIndex:0,setIndex:1},plan=[first,second];
 assert.equal(sync.isCurrentWorkoutStep(plan,0,first),true);
 assert.equal(sync.isCurrentWorkoutStep(plan,1,first),false);
 assert.equal(sync.isCurrentWorkoutStep(plan,0,{...first}),false);
 assert.equal(sync.isCurrentWorkoutStep(plan,-1,first),false);
 assert.equal(sync.isCurrentWorkoutStep(null,0,first),false);
});

test('rest transition callback advances at most once, even if timer and tap race',()=>{
 let advances=0;
 const advance=sync.createOnce(()=>{advances++;return 'advanced'});
 assert.equal(advance(),'advanced');
 assert.equal(advance(),false);
 assert.equal(advances,1);
});

test('rest transition can be safely ignored when its owning session is no longer active',()=>{
 let activeSession='session-a',advances=0;
 const advance=sync.createOnce(()=>activeSession==='session-a'?(advances++,'advanced'):false);
 activeSession='session-b';
 assert.equal(advance(),false);
 assert.equal(advance(),false);
 assert.equal(advances,0);
});


test('legacy set-log payloads default RPE and RIR to null',()=>{
 const [row]=sync.buildSetLogPayloads('s1',[{exercise_id:'e1',set_number:1,reps_completed:10,load_kg:20}]);
 assert.equal(row.rpe,null);
 assert.equal(row.rir,null);
});

test('account change during activity marker lookup stops before creating an activity',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter();
 let activeUser='athlete-a';
 db.findActivityByMarker=async()=>{db.state.calls.lookup++;activeUser='athlete-b';return {data:null,error:null}};
 const result=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>activeUser==='athlete-a'});
 assert.equal(result.ok,false);
 assert.equal(result.reason,'account_changed');
 assert.equal(db.state.calls.session,1);
 assert.equal(db.state.calls.logs,1);
 assert.equal(db.state.calls.complete,1);
 assert.equal(db.state.calls.lookup,1);
 assert.equal(db.state.calls.insert,0);
});

test('session completion and activity lookup failures never create a partial activity',async()=>{
 const saved=completedSnapshot();
 const completionDb=makeSyncAdapter();
 completionDb.completeSession=async()=>({error:new Error('completion failed')});
 const completion=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db:completionDb,isCurrent:()=>true});
 assert.equal(completion.ok,false);
 assert.equal(completion.reason,'session_complete');
 assert.equal(completionDb.state.calls.lookup,0);
 assert.equal(completionDb.state.calls.insert,0);

 const lookupDb=makeSyncAdapter();
 lookupDb.findActivityByMarker=async()=>({data:null,error:new Error('lookup failed')});
 const lookup=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db:lookupDb,isCurrent:()=>true});
 assert.equal(lookup.ok,false);
 assert.equal(lookup.reason,'activity_lookup');
 assert.equal(lookupDb.state.calls.complete,1);
 assert.equal(lookupDb.state.calls.insert,0);
});

test('completed sync can retry after an activity insert failure without duplicating session or set logs',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter();
 const originalInsert=db.insertActivity.bind(db);
 let failOnce=true;
 db.insertActivity=async payload=>{
  if(failOnce){failOnce=false;db.state.calls.insert++;return {data:null,error:new Error('temporary offline during activity insert')};}
  return originalInsert(payload);
 };
 const first=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(first.ok,false);
 assert.equal(first.reason,'activity_insert');
 assert.equal(db.state.sessions.size,1);
 assert.equal(db.state.logs.size,1);
 assert.equal(db.state.activities.size,0);
 const second=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(second.ok,true);
 assert.equal(second.completed,true);
 assert.equal(db.state.sessions.size,1);
 assert.equal(db.state.logs.size,1);
 assert.equal(db.state.activities.size,1);
 assert.equal(db.state.calls.insert,2);
 const third=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(third.ok,true);
 assert.equal(db.state.activities.size,1);
 assert.equal(db.state.calls.insert,2);
});

test('completed sync retry after set-log failure preserves already uploaded session and uses stable set identity',async()=>{
 const saved=completedSnapshot(),db=makeSyncAdapter({failLogOnce:true});
 const first=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(first.ok,false);
 assert.equal(first.reason,'set_log_upsert');
 assert.equal(db.state.sessions.size,1);
 assert.equal(db.state.logs.size,0);
 const second=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true});
 assert.equal(second.ok,true);
 assert.equal(db.state.sessions.size,1);
 assert.equal(db.state.logs.size,1);
 assert.equal(db.state.logs.get('exercise-1:1').load_kg,60);
 assert.equal(db.state.activities.size,1);
});

test('owned cancellation verifies session ownership before deleting set logs',async()=>{
 const calls=[];
 const result=await sync.cancelOwnedWorkoutSession({
  sessionId:'95b1d343-ec80-421c-9d12-c68528deba21',userId:'athlete-a',isCurrent:()=>true,
  db:{
   findOwnedSession:async(id,user)=>{calls.push(['lookup',id,user]);return {data:{id,athlete_id:user}}},
   deleteSetLogs:async id=>{calls.push(['logs',id]);return {error:null}},
   deleteSession:async(id,user)=>{calls.push(['session',id,user]);return {error:null}}
  }
 });
 assert.deepEqual(result,{ok:true,reason:'deleted'});
 assert.deepEqual(calls.map(x=>x[0]),['lookup','logs','session']);
});
test('owned cancellation refuses a mismatched lookup row before deleting logs',async()=>{
 const calls=[];
 const result=await sync.cancelOwnedWorkoutSession({
  sessionId:'95b1d343-ec80-421c-9d12-c68528deba21',userId:'athlete-a',isCurrent:()=>true,
  db:{
   findOwnedSession:async()=>({data:{id:'bc45d0df-6cbc-434c-9a5f-f0d6da8a32ae',athlete_id:'athlete-a'}}),
   deleteSetLogs:async()=>{calls.push('logs');return {}},
   deleteSession:async()=>{calls.push('session');return {}}
  }
 });
 assert.deepEqual(result,{ok:false,reason:'lookup-failed'});
 assert.deepEqual(calls,[]);
});
test('owned cancellation refuses a row explicitly belonging to another athlete',async()=>{
 const calls=[];
 const result=await sync.cancelOwnedWorkoutSession({
  sessionId:'95b1d343-ec80-421c-9d12-c68528deba21',userId:'athlete-a',isCurrent:()=>true,
  db:{
   findOwnedSession:async()=>({data:{id:'95b1d343-ec80-421c-9d12-c68528deba21',athlete_id:'athlete-b'}}),
   deleteSetLogs:async()=>{calls.push('logs');return {}},
   deleteSession:async()=>{calls.push('session');return {}}
  }
 });
 assert.deepEqual(result,{ok:false,reason:'lookup-failed'});
 assert.deepEqual(calls,[]);
});

test('owned cancellation never deletes logs when session is missing or not owned',async()=>{
 let deleted=false;
 const result=await sync.cancelOwnedWorkoutSession({
  sessionId:'95b1d343-ec80-421c-9d12-c68528deba21',userId:'athlete-a',isCurrent:()=>true,
  db:{findOwnedSession:async()=>({data:null}),deleteSetLogs:async()=>{deleted=true;return {}},deleteSession:async()=>({})}
 });
 assert.deepEqual(result,{ok:true,reason:'already-absent'});
 assert.equal(deleted,false);
});
test('owned cancellation stops before deleting logs when account changes during ownership lookup',async()=>{
 const calls=[];
 const result=await sync.cancelOwnedWorkoutSession({
  sessionId:'95b1d343-ec80-421c-9d12-c68528deba21',userId:'athlete-a',
  isCurrent:()=>calls.length===0,
  db:{findOwnedSession:async()=>{calls.push('lookup');return {data:{id:'95b1d343-ec80-421c-9d12-c68528deba21',athlete_id:'athlete-a'}}},deleteSetLogs:async()=>{calls.push('logs');return {}},deleteSession:async()=>{calls.push('session');return {}}}
 });
 assert.deepEqual(result,{ok:false,reason:'account-changed'});
 assert.deepEqual(calls,['lookup']);
});
test('owned cancellation preserves pending retry when account changes after set-log deletion',async()=>{
 const calls=[];let current=true;
 const result=await sync.cancelOwnedWorkoutSession({
  sessionId:'95b1d343-ec80-421c-9d12-c68528deba21',userId:'athlete-a',isCurrent:()=>current,
  db:{findOwnedSession:async()=>({data:{id:'95b1d343-ec80-421c-9d12-c68528deba21',athlete_id:'athlete-a'}}),deleteSetLogs:async()=>{calls.push('logs');current=false;return {}},deleteSession:async()=>{calls.push('session');return {}}}
 });
 assert.deepEqual(result,{ok:false,reason:'account-changed'});
 assert.deepEqual(calls,['logs']);
});
test('owned cancellation stops after set-log deletion errors',async()=>{
 let deletedSession=false;
 const result=await sync.cancelOwnedWorkoutSession({
  sessionId:'95b1d343-ec80-421c-9d12-c68528deba21',userId:'athlete-a',isCurrent:()=>true,
  db:{findOwnedSession:async()=>({data:{id:'95b1d343-ec80-421c-9d12-c68528deba21',athlete_id:'athlete-a'}}),deleteSetLogs:async()=>({error:new Error('denied')}),deleteSession:async()=>{deletedSession=true;return {}}}
 });
 assert.equal(result.ok,false);assert.equal(result.reason,'logs-delete-failed');assert.equal(deletedSession,false);
});

test('browser entry point loads the relocated sync core before musculacao and caches the new path', () => {
 const index = fs.readFileSync('index.html', 'utf8');
 const serviceWorker = fs.readFileSync('sw.js', 'utf8');
 const release = JSON.parse(fs.readFileSync('version.json', 'utf8'));
 const modulePath = './src/workouts/workout-sync-core.js?v=' + release.build;
 const strengthPath = './musculacao.js?v=' + release.build;
 assert.ok(index.indexOf('src="' + modulePath + '"') >= 0);
 assert.ok(index.indexOf('src="' + modulePath + '"') < index.indexOf('src="' + strengthPath + '"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.doesNotMatch(index, /src="\.\/workout-sync-core\.js/);
 assert.doesNotMatch(serviceWorker, /\.\/workout-sync-core\.js\?v=/);
 assert.equal(globalThis.NexfitWorkoutSyncCore, sync);
});


test('offline sync preserves valid VBT repetitions and explicit measurement source',()=>{
 const rows=sync.buildSetLogPayloads('s-vbt',[{exercise_id:'e1',set_number:1,reps_completed:3,load_kg:80,velocity_reps:[{rep_number:1,mean_velocity_mps:0.82,peak_velocity_mps:1.02},{rep_number:2,mean_velocity_mps:0.76,peak_velocity_mps:null}],velocity_source:'manual'}],'2026-12-06T12:00:00.000Z');
 assert.deepEqual(rows[0].velocity_reps,[{rep_number:1,mean_velocity_mps:0.82,peak_velocity_mps:1.02},{rep_number:2,mean_velocity_mps:0.76,peak_velocity_mps:null}]);
 assert.equal(rows[0].velocity_source,'manual');
});

test('owned offline snapshots reject invalid VBT payloads and keep legacy rows compatible',()=>{
 const base={userId:'athlete-a',sessionId:'session-vbt',session:{id:'session-vbt',athlete_id:'athlete-a'},sessionSetLogs:[]};
 assert.equal(sync.isOwnedSessionSnapshot(base,'athlete-a'),true);
 assert.equal(sync.isOwnedSessionSnapshot({...base,sessionSetLogs:[{exercise_id:'e1',set_number:1,velocity_reps:[{rep_number:1,mean_velocity_mps:0,peak_velocity_mps:null}],velocity_source:'manual'}]},'athlete-a'),false);
 assert.equal(sync.isOwnedSessionSnapshot({...base,sessionSetLogs:[{exercise_id:'e1',set_number:1,velocity_reps:[{rep_number:1,mean_velocity_mps:1,peak_velocity_mps:null}]}]},'athlete-a'),false);
 assert.equal(sync.isOwnedSessionSnapshot({...base,sessionSetLogs:[{exercise_id:'e1',set_number:1}]},'athlete-a'),true);
});


test('server set-log values win while local VBT measurements fill a missing server payload',()=>{
 const server=[{exercise_id:'e1',set_number:1,load_kg:50,velocity_reps:null,velocity_source:null}],local=[{exercise_id:'e1',set_number:1,load_kg:45,velocity_reps:[{rep_number:1,mean_velocity_mps:0.9,peak_velocity_mps:1.1}],velocity_source:'manual'}];
 const merged=sync.mergeSetLogs(server,local);
 assert.equal(merged[0].load_kg,50);assert.deepEqual(merged[0].velocity_reps,local[0].velocity_reps);assert.equal(merged[0].velocity_source,'manual');
});

test('offline snapshots validate saved VBT drafts without rejecting legacy snapshots',()=>{
 const base={userId:'athlete-a',sessionId:'s1',session:{id:'s1',athlete_id:'athlete-a'}};
 assert.equal(sync.isOwnedSessionSnapshot(base,'athlete-a'),true);
 assert.equal(sync.isOwnedSessionSnapshot({...base,sessionVelocityDrafts:{'e1:1':[{rep_number:1,mean_velocity_mps:'0,9',peak_velocity_mps:''}]}},'athlete-a'),true);
 assert.equal(sync.isOwnedSessionSnapshot({...base,sessionVelocityDrafts:{'e1:1':[{rep_number:1,mean_velocity_mps:0.9,peak_velocity_mps:''}]}},'athlete-a'),false);
 assert.equal(sync.isOwnedSessionSnapshot({...base,sessionVelocityDrafts:{'e1:1':[{rep_number:51,mean_velocity_mps:'0.9',peak_velocity_mps:''}]}},'athlete-a'),false);
});


test('session RPE is optional, bounded to integer 1–10, and included in completion persistence',async()=>{
 const base={userId:'athlete-a',sessionId:'session-rpe',session:{id:'session-rpe',athlete_id:'athlete-a',started_at:'2026-12-07T07:00:00.000Z',finished_at:'2026-12-07T07:45:00.000Z',status:'completed'},programId:'p1',versionId:'v1',subworkoutId:'w1'};
 assert.equal(sync.isOwnedSessionSnapshot(base,'athlete-a'),true);
 for(const value of [0,11,1.5,-1,'8',NaN])assert.equal(sync.isOwnedSessionSnapshot({...base,session:{...base.session,session_rpe:value}},'athlete-a'),false);
 for(const value of [1,5,10,null])assert.equal(sync.isOwnedSessionSnapshot({...base,session:{...base.session,session_rpe:value}},'athlete-a'),true);
 assert.equal(sync.buildSessionPayload(base.session,base,'athlete-a').session_rpe,undefined);
 assert.equal(sync.buildSessionPayload({...base.session,session_rpe:8},base,'athlete-a').session_rpe,8);
 let completedPayload=null;
 const db={upsertSession:async()=>({}),upsertSetLogs:async()=>({}),completeSession:async payload=>{completedPayload=payload;return{}},findActivityByMarker:async()=>({data:{id:'activity-1'}}),insertActivity:async()=>({data:{id:'activity-1'}}),findActivityByIdAndMarker:async()=>({data:{id:'activity-1'}})};
 const saved={...base,session:{...base.session,session_rpe:9},sessionSetLogs:[],subworkouts:[{id:'w1',title:'Treino A'}],current:{title:'Plano'}};
 const result=await sync.syncWorkoutSnapshot({saved,userId:'athlete-a',db,isCurrent:()=>true,now:()=> '2026-12-07T07:45:00.000Z'});
 assert.equal(result.ok,true);assert.equal(completedPayload.session_rpe,9);
});
