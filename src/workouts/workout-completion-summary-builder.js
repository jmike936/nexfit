/* NEXFIT | Pure builder for a completed workout session summary. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutCompletionSummaryBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildWorkoutCompletionSummary({workoutTitle,finishedAt,startedAt,totalSets,sessionSetLogs,progress,personalRecords,synced}){
  const completedSets=sessionSetLogs.filter(row=>Number(row.duration_seconds)>0||Number(row.reps_completed)>0).length;
  const completedExercises=progress.filter(item=>item.status==='done').length;
  return {
   workoutTitle,
   finishedAt,
   durationSeconds:Math.max(0,Math.round((new Date(finishedAt).getTime()-new Date(startedAt||finishedAt).getTime())/1000)),
   completedSets,totalSets,completedExercises,totalExercises:progress.length,
   skippedExercises:progress.filter(item=>item.status!=='done').length,
   allExercisesDone:progress.length>0&&progress.every(item=>item.status==='done'),
   personalRecords,
   synced:!!synced
  };
 }
 return Object.freeze({buildWorkoutCompletionSummary});
});
