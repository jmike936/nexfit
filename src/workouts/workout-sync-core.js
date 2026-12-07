/* NEXFIT | Pure offline workout sync primitives (browser + Node tests). */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutSyncCore=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function logKey(row){return String(row.exercise_id)+':'+String(row.set_number)}
 function mergeSetLogs(serverLogs=[],localLogs=[]){
  const merged=new Map();
  for(const row of Array.isArray(serverLogs)?serverLogs:[]){
   if(row?.exercise_id==null||row?.set_number==null)continue;
   merged.set(logKey(row),row);
  }
  for(const row of Array.isArray(localLogs)?localLogs:[]){
   if(row?.exercise_id==null||row?.set_number==null)continue;
   const key=logKey(row),existing=merged.get(key);if(!existing){merged.set(key,row);continue}if((!Array.isArray(existing.velocity_reps)||!existing.velocity_reps.length)&&Array.isArray(row.velocity_reps)&&row.velocity_reps.length)merged.set(key,{...existing,velocity_reps:row.velocity_reps,velocity_source:row.velocity_source});
  }
  return [...merged.values()];
 }
 function isValidVelocityMeasurement(row){
  if(row.velocity_reps===undefined)return row.velocity_source===undefined||row.velocity_source===null;
  if(row.velocity_reps===null)return row.velocity_source===undefined||row.velocity_source===null;
  if(!Array.isArray(row.velocity_reps)||row.velocity_reps.length>50)return false;
  if(row.velocity_reps.length===0)return row.velocity_source===undefined||row.velocity_source===null;
  if(!['manual','bluetooth','camera'].includes(row.velocity_source))return false;
  const seen=new Set();
  for(const rep of row.velocity_reps){
   if(!rep||typeof rep!=='object'||Array.isArray(rep))return false;
   const number=rep.rep_number,mean=rep.mean_velocity_mps,peak=rep.peak_velocity_mps;
   if(!Number.isInteger(number)||number<1||number>50||seen.has(number))return false;
   if(typeof mean!=='number'||!Number.isFinite(mean)||mean<=0||mean>5)return false;
   if(peak!==null&&peak!==undefined&&(typeof peak!=='number'||!Number.isFinite(peak)||peak<=0||peak>6||peak<mean))return false;
   seen.add(number);
  }
  return true;
 }
 function isOwnedSessionSnapshot(saved,userId){
  if(!saved||typeof saved!=='object'||Array.isArray(saved)||!userId||saved.userId!==userId||typeof saved.sessionId!=='string'||!saved.sessionId.trim())return false;
  if(saved.session!==undefined&&saved.session!==null){
   if(typeof saved.session!=='object'||Array.isArray(saved.session)||saved.session.id!==saved.sessionId)return false;
   if(saved.session.athlete_id!=null&&saved.session.athlete_id!==userId)return false;
   if(saved.session.session_rpe!==undefined&&saved.session.session_rpe!==null&&(!Number.isInteger(saved.session.session_rpe)||saved.session.session_rpe<1||saved.session.session_rpe>10))return false;
  }
  for(const key of ['sessionSetLogs','sessionExerciseRows','skippedSetKeys','skippedExerciseIndices','subworkouts']){
   if(saved[key]!==undefined&&!Array.isArray(saved[key]))return false;
  }
  if(saved.sessionSetLogs?.some(row=>!row||typeof row!=='object'||Array.isArray(row)||!isValidVelocityMeasurement(row)))return false;
  if(saved.sessionExerciseRows?.some(row=>!row||typeof row!=='object'||Array.isArray(row)||(row.sets!==undefined&&(!Array.isArray(row.sets)||row.sets.some(set=>!set||typeof set!=='object'||Array.isArray(set))))))return false;
  if(saved.skippedSetKeys?.some(key=>typeof key!=='string'))return false;
  if(saved.skippedExerciseIndices?.some(index=>!Number.isInteger(index)||index<0))return false;
  if(saved.subworkouts?.some(row=>!row||typeof row!=='object'||Array.isArray(row)))return false;
  if(saved.sessionLoads!==undefined&&(!saved.sessionLoads||typeof saved.sessionLoads!=='object'||Array.isArray(saved.sessionLoads)||Object.values(saved.sessionLoads).some(value=>value!==null&&!['string','number'].includes(typeof value))))return false;
  if(saved.sessionVelocityDrafts!==undefined&&(!saved.sessionVelocityDrafts||typeof saved.sessionVelocityDrafts!=='object'||Array.isArray(saved.sessionVelocityDrafts)||Object.entries(saved.sessionVelocityDrafts).some(([key,rows])=>!key||!Array.isArray(rows)||rows.length>50||rows.some(row=>!row||typeof row!=='object'||Array.isArray(row)||!Number.isInteger(row.rep_number)||row.rep_number<1||row.rep_number>50||typeof row.mean_velocity_mps!=='string'||typeof row.peak_velocity_mps!=='string'))))return false;
  for(const key of ['current','version'])if(saved[key]!==undefined&&(!saved[key]||typeof saved[key]!=='object'||Array.isArray(saved[key])))return false;
  for(const key of ['rest','exerciseTimer'])if(saved[key]!==undefined&&saved[key]!==null&&(!saved[key]||typeof saved[key]!=='object'||Array.isArray(saved[key])))return false;
  if(saved.sessionIndex!==undefined&&(!Number.isInteger(saved.sessionIndex)||saved.sessionIndex<0))return false;
  if(saved.updatedAt!==undefined&&(!Number.isFinite(saved.updatedAt)||saved.updatedAt<0))return false;
  return true;
 }
 function parseOwnedSessionSnapshot(serialized,userId){
  if(typeof serialized!=='string'||!serialized.trim())return null;
  try{const saved=JSON.parse(serialized);return isOwnedSessionSnapshot(saved,userId)?saved:null}catch{return null}
 }
 function buildSessionPayload(session,saved,userId){
  if(!session?.id||!saved||!userId||saved.userId!==userId||saved.sessionId!==session.id||(session.athlete_id&&session.athlete_id!==userId))throw new Error('Dados insuficientes ou identidade inconsistente para sincronizar a sessão.');
  return {
   id:session.id,athlete_id:userId,program_id:saved.programId,
   version_id:saved.versionId,subworkout_id:saved.subworkoutId,
   started_at:session.started_at,status:'in_progress',...(session.session_rpe===undefined?{}:{session_rpe:session.session_rpe})
  };
 }
 function buildSetLogPayloads(sessionId,logs=[],fallbackCompletedAt){
  if(!sessionId)throw new Error('Sessão inválida para sincronizar séries.');
  return (Array.isArray(logs)?logs:[]).filter(row=>row?.exercise_id!=null&&row?.set_number!=null).map(row=>({
   session_id:sessionId,exercise_id:row.exercise_id,set_number:row.set_number,
   reps_completed:row.reps_completed,load_kg:row.load_kg??null,
   duration_seconds:row.duration_seconds??null,distance_m:row.distance_m??null,
   rpe:row.rpe??null,rir:row.rir??null,
   notes:row.notes??null,completed_at:row.completed_at||fallbackCompletedAt||new Date().toISOString(),...(Array.isArray(row.velocity_reps)&&row.velocity_reps.length?{velocity_reps:row.velocity_reps,velocity_source:row.velocity_source}: {})
  }));
 }
 function resolveWorkoutActivityPeriod(pendingSession,logs=[]){
  if(pendingSession?.status==='in_progress'&&!pendingSession?.finished_at)return null;
  const sessionStart=Date.parse(pendingSession?.started_at||'');
  const sessionFinish=Date.parse(pendingSession?.finished_at||'');
  const completed=(Array.isArray(logs)?logs:[])
   .filter(row=>row&&row.notes!=='Série pulada pelo atleta'&&row.completed_at&&Number.isFinite(Date.parse(row.completed_at)))
   .map(row=>Date.parse(row.completed_at)).sort((a,b)=>a-b);
  const idleBoundaryThreshold=60*60*1000;
  const firstSet=completed[0],lastSet=completed[completed.length-1];
  const hasSetRange=completed.length>=2&&lastSet>firstSet;
  const started=Number.isFinite(sessionStart)?(hasSetRange&&firstSet-sessionStart>idleBoundaryThreshold?firstSet:sessionStart):firstSet;
  const finished=Number.isFinite(sessionFinish)?(hasSetRange&&sessionFinish-lastSet>idleBoundaryThreshold?lastSet:sessionFinish):lastSet;
  if(!Number.isFinite(started)||!Number.isFinite(finished)||finished<=started)return null;
  return {startedAt:new Date(started).toISOString(),finishedAt:new Date(finished).toISOString()};
 }
 function buildCompletedActivityPayload({pendingSession,saved,userId,finishedAt}){
  if(!pendingSession?.id||!saved||!userId||saved.userId!==userId||saved.sessionId!==pendingSession.id||(pendingSession.athlete_id&&pendingSession.athlete_id!==userId))throw new Error('Dados insuficientes ou identidade inconsistente para criar a atividade.');
  const recordedAt=finishedAt||pendingSession.finished_at||new Date().toISOString();
  const period=resolveWorkoutActivityPeriod(pendingSession,saved.sessionSetLogs||[]);
  const completedAt=period?.finishedAt||recordedAt;
  const started=new Date(period?.startedAt||pendingSession.started_at||Date.now()),finished=new Date(completedAt);
  const minutes=Math.max(1,Math.round((finished.getTime()-started.getTime())/60000));
  const sub=(saved.subworkouts||[]).find(x=>x.id===saved.subworkoutId)||{title:'Treino'};
  const title=saved.current?.title||'Treino';
  const notes=title+' · '+(sub.title||'Treino')+' [NEXFIT_SESSION:'+pendingSession.id+']';
  const date=new Date(completedAt);
  const activityDate=date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
  return {id:pendingSession.id,user_id:userId,sport:'Musculação',activity_date:activityDate,duration_minutes:minutes,distance_km:null,notes};
 }
 function isValidCancellationSessionId(value){
  return typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
 }
 function isValidCancellationTimestamp(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value))return false;
  const parsed=Date.parse(value);
  return Number.isFinite(parsed)&&new Date(parsed).toISOString()===value;
 }
 function parseOwnedCancellationQueue(pending,userId){
  if(!Array.isArray(pending)||typeof userId!=='string'||!userId)return [];
  const seen=new Set(),valid=[];
  for(const item of pending){
   if(!item||typeof item!=='object'||Array.isArray(item)||item.userId!==userId||!isValidCancellationSessionId(item.sessionId))continue;
   if(!isValidCancellationTimestamp(item.queuedAt))continue;
   if(seen.has(item.sessionId))continue;
   seen.add(item.sessionId);valid.push({userId,sessionId:item.sessionId,queuedAt:item.queuedAt});
  }
  return valid;
 }
 function queueCancellation(pending,sessionId,userId,queuedAt){
  if(!isValidCancellationSessionId(sessionId)||typeof userId!=='string'||!userId)return null;
  const queue=parseOwnedCancellationQueue(pending,userId);
  if(!queue.some(item=>item.sessionId===sessionId)){
   const timestamp=queuedAt||new Date().toISOString();
   if(!isValidCancellationTimestamp(timestamp))return null;
   queue.push({userId,sessionId,queuedAt:timestamp});
  }
  return queue;
 }
 function removePendingCancellation(pending,sessionId,userId){
  return (Array.isArray(pending)?pending:[]).filter(item=>!(item?.sessionId===sessionId&&(!userId||item?.userId===userId)));
 }
 async function cancelOwnedWorkoutSession({sessionId,userId,db,isCurrent}={}){
  if(!isValidCancellationSessionId(sessionId)||typeof userId!=='string'||!userId||!db||typeof db.findOwnedSession!=='function'||typeof db.deleteSetLogs!=='function'||typeof db.deleteSession!=='function'||typeof isCurrent!=='function')return {ok:false,reason:'invalid'};
  if(!isCurrent())return {ok:false,reason:'account-changed'};
  let owned;
  try{owned=await db.findOwnedSession(sessionId,userId)}catch(error){return {ok:false,reason:'lookup-failed',error}}
  if(!isCurrent())return {ok:false,reason:'account-changed'};
  if(owned?.error)return {ok:false,reason:'lookup-failed',error:owned.error};
  if(!owned?.data)return {ok:true,reason:'already-absent'};
  if(owned.data.id!==sessionId||(owned.data.athlete_id!=null&&owned.data.athlete_id!==userId))return {ok:false,reason:'lookup-failed'};
  let logs;
  try{logs=await db.deleteSetLogs(sessionId)}catch(error){return {ok:false,reason:'logs-delete-failed',error}}
  if(logs?.error)return {ok:false,reason:'logs-delete-failed',error:logs.error};
  if(!isCurrent())return {ok:false,reason:'account-changed'};
  let removed;
  try{removed=await db.deleteSession(sessionId,userId)}catch(error){return {ok:false,reason:'session-delete-failed',error}}
  if(removed?.error)return {ok:false,reason:'session-delete-failed',error:removed.error};
  return {ok:true,reason:'deleted'};
 }
 function createOnce(operation){
  if(typeof operation!=='function')throw new Error('A transição exige uma operação válida.');
  let called=false;
  return (...args)=>{
   if(called)return false;
   called=true;
   return operation(...args);
  };
 }
 function isCurrentWorkoutStep(plan,index,item){
  return Array.isArray(plan)&&Number.isInteger(index)&&index>=0&&plan[index]===item;
 }
 async function withCrossContextLock(locks,key,operation){
  if(typeof operation!=='function')throw new Error('A operação de sincronização é obrigatória.');
  if(!key)throw new Error('A chave de sincronização é obrigatória.');
  if(typeof locks?.request==='function'){
   return locks.request(key,{mode:'exclusive'},async()=>operation());
  }
  return operation();
 }
 function createSyncCoordinator(){
  const pending=new Map();
  return {
   run(key,operation){
    if(!key||typeof operation!=='function')return Promise.reject(new Error('Chave e operação são obrigatórias.'));
    if(pending.has(key))return pending.get(key);
    const task=Promise.resolve().then(operation);
    const tracked=task.finally(()=>{if(pending.get(key)===tracked)pending.delete(key)});
    pending.set(key,tracked);
    return tracked;
   },
   has(key){return pending.has(key)},
   size(){return pending.size}
  };
 }
 async function syncWorkoutSnapshot({saved,userId,db,isCurrent=()=>true,now=()=>new Date().toISOString()}={}){
  if(!isOwnedSessionSnapshot(saved,userId)||!saved.session||!db)return {ok:false,reason:'invalid_snapshot'};
  const current=()=>typeof isCurrent!=='function'||isCurrent();
  if(!current())return {ok:false,reason:'account_changed'};
  const logs=saved.sessionSetLogs||[],period=resolveWorkoutActivityPeriod(saved.session,logs);
  const pendingSession=period?{...saved.session,started_at:period.startedAt,finished_at:period.finishedAt}:saved.session;
  const normalizedSaved=period?{...saved,session:pendingSession}:saved;
  const created=await db.upsertSession(buildSessionPayload(pendingSession,normalizedSaved,userId));
  if(created?.error)return {ok:false,reason:'session_upsert',error:created.error};
  if(!current())return {ok:false,reason:'account_changed'};
  const rows=buildSetLogPayloads(pendingSession.id,logs,now());
  if(rows.length){
   const savedLogs=await db.upsertSetLogs(rows);
   if(savedLogs?.error)return {ok:false,reason:'set_log_upsert',error:savedLogs.error};
   if(!current())return {ok:false,reason:'account_changed'};
  }
  if(!(pendingSession.status==='completed'||pendingSession.finished_at))return {ok:true,completed:false};
  const finishedAt=pendingSession.finished_at||now();
  const updated=await db.completeSession({id:pendingSession.id,athlete_id:userId,status:'completed',finished_at:finishedAt,...(pendingSession.session_rpe===undefined?{}:{session_rpe:pendingSession.session_rpe})});
  if(updated?.error)return {ok:false,reason:'session_complete',error:updated.error};
  if(!current())return {ok:false,reason:'account_changed'};
  const activityPayload=buildCompletedActivityPayload({pendingSession,saved:normalizedSaved,userId,finishedAt});
  const existing=await db.findActivityByMarker(userId,activityPayload.notes);
  if(existing?.error)return {ok:false,reason:'activity_lookup',error:existing.error};
  if(!current())return {ok:false,reason:'account_changed'};
  let activityId=existing?.data?.id;
  if(!activityId){
   const inserted=await db.insertActivity(activityPayload);
   if(!current())return {ok:false,reason:'account_changed'};
   if(inserted?.error){
    const raced=await db.findActivityByIdAndMarker(pendingSession.id,userId,activityPayload.notes);
    if(raced?.error||!raced?.data?.id)return {ok:false,reason:'activity_insert',error:inserted.error};
    if(!current())return {ok:false,reason:'account_changed'};
    activityId=raced.data.id;
   }else activityId=inserted?.data?.id;
  }
  if(!activityId)return {ok:false,reason:'activity_missing_id'};
  return {ok:true,completed:true,activityId,activityPayload};
 }
  return {mergeSetLogs,isValidVelocityMeasurement,isOwnedSessionSnapshot,parseOwnedSessionSnapshot,buildSessionPayload,buildSetLogPayloads,resolveWorkoutActivityPeriod,buildCompletedActivityPayload,isValidCancellationSessionId,isValidCancellationTimestamp,parseOwnedCancellationQueue,queueCancellation,removePendingCancellation,cancelOwnedWorkoutSession,createOnce,isCurrentWorkoutStep,createSyncCoordinator,withCrossContextLock,syncWorkoutSnapshot};
});
