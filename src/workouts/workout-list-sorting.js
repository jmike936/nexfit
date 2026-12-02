/* NEXFIT | Stable workout list ordering by execution history. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutListSorting=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function sortWorkoutsByLastExecution(workouts,lastExecution,lastExecutionForWorkout){
  return workouts.sort((a,b)=>{
   const da=lastExecutionForWorkout(a.program.id,a.workout,lastExecution,a.program.source_program_id),db=lastExecutionForWorkout(b.program.id,b.workout,lastExecution,b.program.source_program_id);
   if(!da&&db)return -1;
   if(da&&!db)return 1;
   if(da&&db){const diff=da.localeCompare(db);if(diff)return diff}
   return String(a.workout.title||'Treino').localeCompare(String(b.workout.title||'Treino'),'pt-BR',{sensitivity:'base'});
  });
 }
 return Object.freeze({sortWorkoutsByLastExecution});
});
