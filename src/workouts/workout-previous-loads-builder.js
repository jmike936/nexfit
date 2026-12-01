/* NEXFIT | Pure aggregation of previous exercise loads by rep scheme. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutPreviousLoadsBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildPreviousLoadsByExercise(logRows,nameById){
  const nextLoads={};
  for(const row of logRows){
   const identity=nameById.get(row.exercise_id),reps=Number(row.reps_completed),load=Number(row.load_kg);
   if(!identity||!Number.isFinite(reps)||reps<1||!Number.isFinite(load)||load<0)continue;
   if(!nextLoads[identity])nextLoads[identity]={};
   if(nextLoads[identity][reps]===undefined)nextLoads[identity][reps]=load;
  }
  return nextLoads;
 }
 return Object.freeze({buildPreviousLoadsByExercise});
});
