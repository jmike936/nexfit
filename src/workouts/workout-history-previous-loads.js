/* NEXFIT | Compare one workout exercise with its previous completed session. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutHistoryPreviousLoads=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildPreviousLoadRows(exercise,previousLogs,currentLogs){
  const plans=Array.isArray(exercise?.sets)?exercise.sets:[];
  const index=logs=>new Map((Array.isArray(logs)?logs:[]).filter(log=>String(log?.exercise_id??'')===String(exercise?.id??'')&&Number.isInteger(Number(log?.set_number))&&Number(log.set_number)>0).map(log=>[Number(log.set_number),log]));
  const previous=index(previousLogs),current=index(currentLogs);
  return plans.map((plan,i)=>{
   const setNumber=i+1,prior=previous.get(setNumber)||null,now=current.get(setNumber)||null;
   const validLoad=log=>log&&log.load_kg!==null&&log.load_kg!==undefined&&Number.isFinite(Number(log.load_kg))&&Number(log.load_kg)>=0;
   const deltaKg=validLoad(prior)&&validLoad(now)?Number((Number(now.load_kg)-Number(prior.load_kg)).toFixed(2)):null;
   return Object.freeze({setNumber,previous:prior,current:now,deltaKg});
  });
 }
 return Object.freeze({buildPreviousLoadRows});
});
