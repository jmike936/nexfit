/* NEXFIT | Pure workout set log and progress calculations. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutProgress=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function hasSetLog(exerciseId,setNumber,sessionSetLogs){
  return sessionSetLogs.some(x=>x.exercise_id===exerciseId&&Number(x.set_number)===Number(setNumber));
 }
 function exerciseProgress(index,sessionExerciseRows,sessionSetLogs,skippedSetKeys){
  const exercise=sessionExerciseRows[index],sets=exercise?.sets||[];
  const logForSet=setNumber=>sessionSetLogs.find(x=>x.exercise_id===exercise.id&&Number(x.set_number)===Number(setNumber));
  const done=sets.filter((set,i)=>{
   const row=logForSet(i+1);
   return row&&(set.mode&&set.mode!=='reps'?Number(row.duration_seconds)>0:Number(row.reps_completed)>0);
  }).length;
  const skipped=sets.filter((_,i)=>skippedSetKeys.has(exercise.id+':'+(i+1))||Number(logForSet(i+1)?.reps_completed)===0).length;
  const status=done===sets.length&&sets.length?'done':done?'partial':skipped===sets.length&&sets.length?'skipped':skipped?'partial':'pending';
  return {done,total:sets.length,skipped,status};
 }
 return Object.freeze({hasSetLog,exerciseProgress});
});
