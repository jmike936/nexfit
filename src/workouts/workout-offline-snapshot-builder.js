/* NEXFIT | Builds offline workout cards and their local snapshots. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutOfflineSnapshotBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function activePersonalForkSourceIds(programs,userId){
  const owner=String(userId||'');
  if(!owner)return new Set();
  return new Set((Array.isArray(programs)?programs:[])
   .filter(program=>String(program?.athlete_id||'')===owner&&String(program?.created_by||'')===owner&&program?.source_program_id&&program.status==='active')
   .map(program=>String(program.source_program_id)));
 }
 function isPersonalForkSourceProgram(program,userId,hiddenSourceIds){
  const owner=String(userId||'');
  return !!owner&&!!program&&String(program.athlete_id||'')===owner&&String(program.created_by||'')!==owner&&!program.source_program_id&&hiddenSourceIds.has(String(program.id));
 }
 function filterProgramsForPersonalForks(programs,userId){
  const rows=Array.isArray(programs)?programs:[];
  const hiddenSourceIds=activePersonalForkSourceIds(rows,userId);
  return rows.filter(program=>!isPersonalForkSourceProgram(program,userId,hiddenSourceIds));
 }
 function filterOfflineSnapshotsForPersonalForks(snapshots,programs,userId){
  const rows=Array.isArray(snapshots)?snapshots:[];
  const hiddenSourceIds=activePersonalForkSourceIds(programs,userId);
  return rows.filter(snapshot=>!isPersonalForkSourceProgram(snapshot?.program,userId,hiddenSourceIds));
 }
 function buildWorkoutOfflineSnapshots(programs,workoutsByVersion,versionById,existingSnapshots){
  const workouts=[];
  let offlineSnapshots=Array.isArray(existingSnapshots)?existingSnapshots:[];
  for(const program of programs){
   const versionRow=versionById.get(String(program.current_version_id));
   if(!versionRow)continue;
   const programWorkouts=workoutsByVersion.get(String(program.current_version_id))||[];
   const cachedSubworkouts=programWorkouts.map(workout=>Object.fromEntries(Object.entries(workout).filter(([key])=>key!=='training_exercises')));
   for(const workout of programWorkouts){
    const exercises=workout.training_exercises||[];
    workouts.push({program,workout,exercises});
    const snapshot={program,version:versionRow,subworkouts:cachedSubworkouts,subworkout:{id:workout.id,title:workout.title,description:workout.description,position:workout.position},exercises};
    offlineSnapshots=offlineSnapshots.filter(item=>String(item.subworkout?.id)!==String(workout.id));
    offlineSnapshots.push(snapshot);
   }
  }
  return {workouts,offlineSnapshots};
 }
 return Object.freeze({activePersonalForkSourceIds,filterProgramsForPersonalForks,filterOfflineSnapshotsForPersonalForks,buildWorkoutOfflineSnapshots});
});
