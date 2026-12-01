/* NEXFIT | Pure helpers for looking up a workout's last execution. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutHistoryHelpers=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const workoutHistoryKey=(programId,kind,value)=>String(programId)+'|'+kind+'|'+String(value||'');
 const lastExecutionForWorkout=(programId,workout,lastExecution)=>{
  const identityId=String(workout.identity_id||'');
  if(identityId)return lastExecution.get(workoutHistoryKey(programId,'identity',identityId))||null;
  const legacyTitle=String(workout.title||'').trim().toLocaleLowerCase('pt-BR');
  return legacyTitle?lastExecution.get(workoutHistoryKey(programId,'legacy-title',legacyTitle))||null:null;
 };
 const dateLabel=value=>{
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return '';
  const [year,month,day]=value.split('-');
  return day+'/'+month+'/'+year;
 };
 return Object.freeze({workoutHistoryKey,lastExecutionForWorkout,dateLabel});
});
