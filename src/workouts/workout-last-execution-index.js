/* NEXFIT | Last execution index keyed by stable workout identity. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutLastExecutionIndex=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildLastExecutionIndex(history,activityDateBySession,historicalSubworkouts,workoutHistoryKey){
  const historicalById=new Map((historicalSubworkouts||[]).map(item=>[String(item.id),{
   identityId:String(item.identity_id||''),
   title:String(item.title||'').trim().toLocaleLowerCase('pt-BR')
  }]));
  const lastExecution=new Map();
  for(const item of history||[]){
   const date=activityDateBySession.get(item.id),historical=historicalById.get(String(item.subworkout_id));
   if(!item.subworkout_id||!historical||!date)continue;
   const keys=[];
   if(historical.identityId){
    keys.push(workoutHistoryKey(item.program_id,'identity',historical.identityId));
   }else if(historical.title){
    keys.push(workoutHistoryKey(item.program_id,'legacy-title',historical.title));
   }
   for(const key of keys){
    const previous=lastExecution.get(key);
    if(!previous||date>previous)lastExecution.set(key,date);
   }
  }
  return lastExecution;
 }
 return Object.freeze({buildLastExecutionIndex});
});
