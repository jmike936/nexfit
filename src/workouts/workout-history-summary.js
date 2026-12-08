/* NEXFIT | Summary metrics for one completed workout history entry. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutHistorySummary=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildWorkoutHistorySummary(exercises,logs){
  const rows=Array.isArray(exercises)?exercises:[];
  const plannedSetCount=rows.reduce((sum,exercise)=>sum+(Array.isArray(exercise?.sets)?exercise.sets.length:0),0);
  const plannedByExercise=new Map(rows.map(row=>[String(row?.id??''),Array.isArray(row?.sets)?row.sets.length:0]).filter(([id])=>id));
  const uniqueLogs=new Map();
  for(const log of Array.isArray(logs)?logs:[]){
   const exerciseId=String(log?.exercise_id??''),setNumber=Number(log?.set_number);
   if(!plannedByExercise.has(exerciseId)||!Number.isInteger(setNumber)||setNumber<1||setNumber>plannedByExercise.get(exerciseId))continue;
   uniqueLogs.set(exerciseId+'_'+setNumber,log);
  }
  let volumeKg=0,volumeSetCount=0,timedSetCount=0;
  for(const log of uniqueLogs.values()){
   const duration=Number(log?.duration_seconds),reps=Number(log?.reps_completed),load=Number(log?.load_kg);
   if(Number.isFinite(duration)&&duration>0){timedSetCount++;continue}
   if(log?.reps_completed!==null&&log?.reps_completed!==undefined&&log?.load_kg!==null&&log?.load_kg!==undefined&&Number.isFinite(reps)&&reps>0&&Number.isFinite(load)&&load>=0){volumeKg+=reps*load;volumeSetCount++}
  }
  const completedSetCount=uniqueLogs.size,completionPercent=plannedSetCount?Math.round(completedSetCount/plannedSetCount*100):0;
  return Object.freeze({exerciseCount:rows.length,plannedSetCount,completedSetCount,completionPercent,volumeKg:Number(volumeKg.toFixed(2)),volumeSetCount,timedSetCount});
 }
 return Object.freeze({buildWorkoutHistorySummary});
});
