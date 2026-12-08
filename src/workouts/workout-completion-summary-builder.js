/* NEXFIT | Pure builder for a completed workout session summary. */
(function(root,factory){
 const loadCore=typeof module==='object'&&module.exports?require('../wellness/session-load-core.js'):null;
 const api=factory(typeof globalThis!=='undefined'?globalThis:null,loadCore);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutCompletionSummaryBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(root,loadCore){
 'use strict';
 function buildWorkoutCompletionSummary({workoutTitle,finishedAt,startedAt,totalSets,sessionSetLogs=[],sessionExerciseRows=[],progress=[],personalRecords=[],synced,sessionRpe=null}){
  const completedLogs=sessionSetLogs.filter(row=>Number(row.duration_seconds)>0||Number(row.reps_completed)>0);
  const completedSets=completedLogs.length;
  const completedExercises=progress.filter(item=>item.status==='done').length;
  const totalVolumeKg=completedLogs.reduce((sum,row)=>{
   const reps=Number(row.reps_completed),load=Number(row.load_kg);
   return reps>0&&load>0?sum+(reps*load):sum;
  },0);
  const totalTimedSeconds=completedLogs.reduce((sum,row)=>sum+Math.max(0,Number(row.duration_seconds)||0),0);
  const exerciseSummaries=sessionExerciseRows.map(exercise=>{
   const logs=completedLogs.filter(row=>String(row.exercise_id)===String(exercise.id));
   if(!logs.length)return null;
   const volume=logs.reduce((sum,row)=>{
    const reps=Number(row.reps_completed),load=Number(row.load_kg);
    return reps>0&&load>0?sum+(reps*load):sum;
   },0);
   const loads=logs.map(row=>Number(row.load_kg)).filter(value=>Number.isFinite(value)&&value>0);
   return {
    exerciseId:exercise.id,
    exerciseName:exercise.name||'Exercício',
    completedSets:logs.length,
    totalSets:(exercise.sets||[]).length,
    totalVolumeKg:Math.round(volume*100)/100,
    totalTimedSeconds:logs.reduce((sum,row)=>sum+Math.max(0,Number(row.duration_seconds)||0),0),
    bestLoadKg:loads.length?Math.max(...loads):0
   };
  }).filter(Boolean);
  const elapsedMs=new Date(finishedAt).getTime()-new Date(startedAt||finishedAt).getTime();
  const durationSeconds=Number.isFinite(elapsedMs)?Math.max(0,Math.round(elapsedMs/1000)):0;
  const core=loadCore||root?.NexfitSessionLoadCore;
  let validSessionRpe=null,sessionLoad=null;
  if(core&&sessionRpe!==null&&sessionRpe!==undefined&&durationSeconds>0){
   try{const calculated=core.calculateSessionLoad({rpe:sessionRpe,durationSeconds});validSessionRpe=calculated.rpe;sessionLoad=Math.round(calculated.load*10)/10}catch{}
  }
  return {
   workoutTitle,
   startedAt:startedAt||finishedAt,
   finishedAt,
   durationSeconds,
   sessionRpe:validSessionRpe,sessionLoad,
   completedSets,totalSets,completedExercises,totalExercises:progress.length,
   skippedExercises:progress.filter(item=>item.status!=='done').length,
   allExercisesDone:progress.length>0&&progress.every(item=>item.status==='done'),
   totalVolumeKg:Math.round(totalVolumeKg*100)/100,
   totalTimedSeconds,
   exerciseSummaries,
   personalRecords,
   synced:!!synced
  };
 }
 return Object.freeze({buildWorkoutCompletionSummary});
});
