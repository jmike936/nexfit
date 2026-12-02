/* NEXFIT | Pure helpers for looking up a workout's last execution. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutHistoryHelpers=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const workoutHistoryKey=(programId,kind,value)=>String(programId)+'|'+kind+'|'+String(value||'');
 const lastExecutionForWorkout=(programId,workout,lastExecution,sourceProgramId=null)=>{
  const programIds=[String(programId)];
  if(sourceProgramId&&String(sourceProgramId)!==String(programId))programIds.push(String(sourceProgramId));
  const identityId=String(workout.identity_id||'');
  if(identityId){
   for(const id of programIds){const date=lastExecution.get(workoutHistoryKey(id,'identity',identityId));if(date)return date}
   return null;
  }
  const legacyTitle=String(workout.title||'').trim().toLocaleLowerCase('pt-BR');
  if(!legacyTitle)return null;
  for(const id of programIds){const date=lastExecution.get(workoutHistoryKey(id,'legacy-title',legacyTitle));if(date)return date}
  return null;
 };
 const dateLabel=value=>{
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return '';
  const [year,month,day]=value.split('-');
  return day+'/'+month+'/'+year;
 };
 return Object.freeze({workoutHistoryKey,lastExecutionForWorkout,dateLabel});
});
