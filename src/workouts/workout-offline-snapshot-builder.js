/* NEXFIT | Builds offline workout cards and their local snapshots. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutOfflineSnapshotBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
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
 return Object.freeze({buildWorkoutOfflineSnapshots});
});
